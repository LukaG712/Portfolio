import test from "node:test";
import assert from "node:assert/strict";
import { updateHeroPose, updateMaleniaPose } from "../src/animator.js";

function makeMockRig(nodeNames) {
  const nodes = {};
  const rest = {};
  for (const name of nodeNames) {
    nodes[name] = {
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1, set(x, y, z) { this.x = x; this.y = y; this.z = z; }, setScalar(s) { this.x = s; this.y = s; this.z = s; } },
      visible: true
    };
    rest[name] = {
      pos: { x: 0, y: 0, z: 0 },
      rot: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 }
    };
  }
  return { nodes, rest };
}

const HERO_NODES = ["Root", "Pelvis", "Torso", "JarHead", "ArmR", "ForearmR", "Uchigatana", "ArmL", "ForearmL", "RiversOfBlood", "Scabbards", "LegL", "ShinL", "LegR", "ShinR"];
const BOSS_NODES = ["Root", "Pelvis", "Torso", "Head", "Cape", "ArmL", "ForearmL", "ArmR", "ForearmR", "Katana", "WingsGroup", "WingL", "WingR", "LegL", "ShinL", "LegR", "ShinR"];

test("Hero animator drives katana wrist-flicks and scabbard bounce during Corpse Piler & sprint", () => {
  const rig = makeMockRig(HERO_NODES);

  // Sprint should bounce scabbards & counter-rotate pelvis
  for (let i = 0; i < 20; i++) {
    updateHeroPose(rig, { elapsed: i * 0.04, action: "IDLE", actionProgress: 0, isMoving: true, moveSpeed: 7.5, strafeDot: 0.4 }, 0.04);
  }
  assert.ok(Math.abs(rig.nodes.Scabbards.rotation.x) > 0.02 || Math.abs(rig.nodes.Scabbards.rotation.z) > 0.02,
    "Expected scabbards secondary motion while sprinting");

  // Corpse Piler should actively whip RiversOfBlood wrist pivot
  for (let i = 0; i < 12; i++) {
    updateHeroPose(rig, { elapsed: 2.0 + i * 0.04, action: "ABILITY", activeAbility: "corpse_piler", actionProgress: 0.38, isMoving: false }, 0.04);
  }
  assert.ok(Math.abs(rig.nodes.RiversOfBlood.rotation.x) > 0.1 || Math.abs(rig.nodes.RiversOfBlood.rotation.z) > 0.1,
    "Expected RiversOfBlood katana wrist-flick during Corpse Piler");
});

test("Malenia animator keeps Waterfowl torso rotation bounded (no violent multi-turn unwind) and animates Katana pivot", () => {
  const rig = makeMockRig(BOSS_NODES);

  // Simulate late-fight elapsed time (e.g. t = 65s) in Waterfowl flurry
  for (let i = 0; i < 15; i++) {
    updateMaleniaPose(rig, {
      elapsed: 65.0 + i * 0.03,
      aiState: "WATERFOWL",
      subPhase: "FLURRY",
      attackProgress: 0.45,
      flurryElapsed: i * 0.03,
      swingCount: 1,
      velY: 0,
      moveSpeed: 15,
      wingsVisible: true,
      wingsScale: 1
    }, 0.03);
  }
  assert.ok(Math.abs(rig.nodes.Torso.rotation.y) <= Math.PI * 2.2,
    `Waterfowl Torso rotation must stay wrapped within +-2pi, got ${rig.nodes.Torso.rotation.y}`);
  assert.ok(Math.abs(rig.nodes.Katana.rotation.x) > 0.05 || Math.abs(rig.nodes.Katana.rotation.z) > 0.05,
    "Expected Hand of Malenia Katana wrist-pivot articulation during Waterfowl");
  assert.ok(Math.abs(rig.nodes.WingL.rotation.y) > 0.05 && Math.sign(rig.nodes.WingL.rotation.y) === -Math.sign(rig.nodes.WingR.rotation.y),
    "Expected opposing symmetric butterfly flaps on WingL and WingR");
  assert.ok(rig.nodes.ShinR.rotation.x > 0.4, "Expected real 2-bone knee flex during Waterfowl");
});
