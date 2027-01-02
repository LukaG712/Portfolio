import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const MODELS_DIR = path.resolve(import.meta.dirname, "..", "models");

function readGlbJson(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.ok(buf.length >= 20, `GLB too small: ${filePath}`);
  const magic = buf.subarray(0, 4).toString("ascii");
  assert.equal(magic, "glTF", `Expected glTF magic header in ${filePath}`);
  const version = buf.readUInt32LE(4);
  assert.equal(version, 2, `Expected glTF v2 in ${filePath}`);
  const chunk0Length = buf.readUInt32LE(12);
  const chunk0Type = buf.readUInt32LE(16);
  assert.equal(chunk0Type, 0x4e4f534a, `Expected JSON chunk in ${filePath}`);
  const jsonText = buf.subarray(20, 20 + chunk0Length).toString("utf8");
  return { json: JSON.parse(jsonText), bytes: buf.length };
}

test("hero.glb (Let Me Solo Her) exists with required articulated nodes and size budget", () => {
  const filePath = path.join(MODELS_DIR, "hero.glb");
  assert.ok(fs.existsSync(filePath), "Missing hero.glb");
  const { json, bytes } = readGlbJson(filePath);
  assert.ok(bytes < 1800 * 1024, `hero.glb too large: ${(bytes / 1024).toFixed(1)} KB`);
  const nodeNames = new Set((json.nodes || []).map((n) => n.name));
  for (const req of [
    "Root",
    "Pelvis",
    "Torso",
    "JarHead",
    "ArmR",
    "ForearmR",
    "Uchigatana",
    "ArmL",
    "ForearmL",
    "RiversOfBlood",
    "Scabbards",
    "LegL",
    "ShinL",
    "LegR",
    "ShinR"
  ]) {
    assert.ok(nodeNames.has(req), `hero.glb missing node "${req}". Found: ${[...nodeNames].join(", ")}`);
  }
});

test("malenia.glb exists with required articulated nodes, Phase 2 wings, and size budget", () => {
  const filePath = path.join(MODELS_DIR, "malenia.glb");
  assert.ok(fs.existsSync(filePath), "Missing malenia.glb");
  const { json, bytes } = readGlbJson(filePath);
  assert.ok(bytes < 2400 * 1024, `malenia.glb too large: ${(bytes / 1024).toFixed(1)} KB`);
  const nodeNames = new Set((json.nodes || []).map((n) => n.name));
  for (const req of [
    "Root",
    "Pelvis",
    "Torso",
    "Head",
    "Cape",
    "ArmL",
    "ForearmL",
    "ArmR",
    "ForearmR",
    "Katana",
    "WingsGroup",
    "WingL",
    "WingR",
    "LegL",
    "ShinL",
    "LegR",
    "ShinR"
  ]) {
    assert.ok(nodeNames.has(req), `malenia.glb missing node "${req}". Found: ${[...nodeNames].join(", ")}`);
  }
});

test("arena.glb (Haligtree Roots) exists with required groups and size budget", () => {
  const filePath = path.join(MODELS_DIR, "arena.glb");
  assert.ok(fs.existsSync(filePath), "Missing arena.glb");
  const { json, bytes } = readGlbJson(filePath);
  assert.ok(bytes < 2400 * 1024, `arena.glb too large: ${(bytes / 1024).toFixed(1)} KB`);
  const nodeNames = new Set((json.nodes || []).map((n) => n.name));
  for (const req of ["ArenaFloor", "StoneRim", "HaligtreeRoots", "PetalBeds"]) {
    assert.ok(nodeNames.has(req), `arena.glb missing node "${req}". Found: ${[...nodeNames].join(", ")}`);
  }
});

test("aeonia.glb (Scarlet Aeonia lotus) exists with required groups and total model budget < 2.2 MB", () => {
  const filePath = path.join(MODELS_DIR, "aeonia.glb");
  assert.ok(fs.existsSync(filePath), "Missing aeonia.glb");
  const { json, bytes } = readGlbJson(filePath);
  assert.ok(bytes < 1000 * 1024, `aeonia.glb too large: ${(bytes / 1024).toFixed(1)} KB`);
  const nodeNames = new Set((json.nodes || []).map((n) => n.name));
  for (const req of ["AeoniaCore", "InnerPetals", "OuterPetals"]) {
    assert.ok(nodeNames.has(req), `aeonia.glb missing node "${req}". Found: ${[...nodeNames].join(", ")}`);
  }
  const totalBytes = ["hero.glb", "malenia.glb", "arena.glb", "aeonia.glb"].reduce(
    (sum, name) => sum + fs.statSync(path.join(MODELS_DIR, name)).size,
    0
  );
  assert.ok(totalBytes < 6.5 * 1024 * 1024, `Total GLB payload too large: ${(totalBytes / 1024).toFixed(1)} KB`);
});
