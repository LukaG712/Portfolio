import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import {
  DEFLECT_CONFIG,
  MORTAL_COUNTER_CONFIG,
  createCombatState,
  resetFight,
  tryDeflect,
  tryLightAttack,
  tryRoll,
  applyHitToBoss,
  applyHitToPlayer,
  tickCombat
} from "../src/combat-state.js";
import { createVfxSystem } from "../src/vfx.js";

test("tryDeflect consumes stamina, opens 0.26s active deflect window, enforces 0.9s whiff cooldown, and allows late attack cancel", () => {
  const s = createCombatState();

  const ok = tryDeflect(s);
  assert.equal(ok.ok, true);
  assert.equal(s.player.action, "DEFLECT");
  assert.equal(s.player.stamina, 100 - DEFLECT_CONFIG.stamina);
  assert.equal(s.player.deflectWindow, DEFLECT_CONFIG.activeWindow);
  assert.equal(s.player.deflectCooldown, DEFLECT_CONFIG.whiffCooldown);

  // Cannot deflect while already deflecting
  assert.equal(tryDeflect(s).ok, false);

  // Let deflect stance finish (whiff) -> cooldown remains active
  tickCombat(s, 0.40);
  assert.equal(s.player.action, "IDLE");
  assert.equal(s.player.deflectWindow, 0);
  assert.ok(s.player.deflectCooldown > 0.4, "whiff cooldown should prevent spam");
  assert.equal(tryDeflect(s).reason, "cooldown");

  // Wait out cooldown, then verify deflect cannot interrupt ROLL
  tickCombat(s, 0.6);
  assert.equal(tryRoll(s).ok, true);
  assert.equal(tryDeflect(s).reason, "busy");
  tickCombat(s, 0.5);

  // Late recovery cancel out of ATTACK_L (>=65% progress) succeeds cleanly
  const atk = tryLightAttack(s);
  assert.equal(atk.ok, true);
  // Early swing cannot cancel
  tickCombat(s, atk.duration * 0.30);
  assert.equal(tryDeflect(s).reason, "busy");
  // Late recovery (>=65%) cancels into DEFLECT
  tickCombat(s, atk.duration * 0.42);
  const cancelRes = tryDeflect(s);
  assert.equal(cancelRes.ok, true);
  assert.equal(s.player.action, "DEFLECT");
  assert.equal(s.player.hitHasConnected, false);
});

test("deflecting a parriable melee hit negates damage & boss lifesteal, refunds stamina, resets cooldown, adds boss poise, and opens 1.8s Mortal Counter window", () => {
  const s = createCombatState();
  s.boss.hp = 1500;
  s.boss.poise = 60;

  assert.equal(tryDeflect(s).ok, true);
  const staminaAfterPress = s.player.stamina;

  const res = applyHitToPlayer(s, { damage: 195, rotBuildup: 25, lifestealRatio: 0.065, deflectable: true });
  assert.equal(res.hit, false);
  assert.equal(res.deflected, true);
  assert.equal(res.damageTaken, 0);
  assert.equal(res.bossHealed, 0);
  assert.equal(res.bossStaggered, true, "60 + 45 poise should break 100 poise");
  assert.equal(s.player.hp, 1000);
  assert.equal(s.boss.hp, 1500);
  assert.equal(s.player.deflectCooldown, 0, "successful deflect resets cooldown immediately");
  assert.equal(s.player.deflectWindow, 0);
  assert.equal(s.player.action, "IDLE");
  assert.equal(s.player.stamina, Math.min(100, staminaAfterPress + DEFLECT_CONFIG.staminaRefund));
  assert.equal(s.player.counterWindow, DEFLECT_CONFIG.counterWindow);
  assert.equal(s.stats.deflects, 1);
  assert.equal(s.boss.staggerTimer, 2.2);
});

test("non-deflectable attacks (Scarlet Aeonia bloom) bypass deflectWindow and hit normally", () => {
  const s = createCombatState();
  assert.equal(tryDeflect(s).ok, true);

  const res = applyHitToPlayer(s, { damage: 230, rotBuildup: 55, lifestealRatio: 0.06, deflectable: false });
  assert.equal(res.hit, true);
  assert.equal(res.deflected, false);
  assert.equal(res.damageTaken, 230);
  assert.equal(s.player.hp, 770);
  assert.equal(s.player.counterWindow, 0);
});

test("tryLightAttack during counterWindow performs a zero-stamina Mortal Counter and resetFight clears deflect/counter state", () => {
  const s = createCombatState();
  assert.equal(tryDeflect(s).ok, true);
  const def = applyHitToPlayer(s, { damage: 115, lifestealRatio: 0.045, deflectable: true });
  assert.equal(def.deflected, true);

  // Even at 0 stamina, Mortal Counter is a free reward strike!
  s.player.stamina = 0;
  const counter = tryLightAttack(s);
  assert.equal(counter.ok, true);
  assert.equal(counter.mortalCounter, true);
  assert.equal(counter.duration, MORTAL_COUNTER_CONFIG.duration);
  assert.equal(s.player.isMortalCounter, true);
  assert.equal(s.player.counterWindow, 0);
  assert.equal(s.stats.counters, 1);

  // resetFight clears everything
  resetFight(s, "FIGHT");
  assert.equal(s.player.deflectWindow, 0);
  assert.equal(s.player.deflectCooldown, 0);
  assert.equal(s.player.counterWindow, 0);
  assert.equal(s.player.isMortalCounter, false);
  assert.equal(s.stats.deflects, 0);
  assert.equal(s.stats.counters, 0);
});

test("Twilight Princess HD VFX (deflect burst & mortal counter arc) dispose transient resources cleanly", () => {
  const scene = new THREE.Scene();
  const aeonia = new THREE.Group();
  const vfx = createVfxSystem(scene, aeonia);

  vfx.spawnDeflectBurst(new THREE.Vector3(0, 1.2, 0));
  vfx.spawnMortalCounterArc(new THREE.Vector3(0, 0, 0), 0);

  let disposedCount = 0;
  scene.traverse((obj) => {
    if (obj.geometry && !obj.geometry.__counted && obj.geometry.type !== "PlaneGeometry" && obj.geometry.type !== "OctahedronGeometry") {
      obj.geometry.__counted = true;
      const orig = obj.geometry.dispose.bind(obj.geometry);
      obj.geometry.dispose = () => {
        disposedCount += 1;
        orig();
      };
    }
  });

  vfx.update(0.5, 1.0);
  assert.ok(disposedCount >= 2, `expected deflect/counter geometries to dispose cleanly, got ${disposedCount}`);
});

test("Review Focus wiring: Tab preventDefault, TP audio cues, parryAlert, and Scarlet Aeonia deflectable: false", () => {
  const srcDir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../src");
  const mainSrc = fs.readFileSync(path.join(srcDir, "main.js"), "utf8");
  const audioSrc = fs.readFileSync(path.join(srcDir, "audio.js"), "utf8");
  const aiSrc = fs.readFileSync(path.join(srcDir, "malenia-ai.js"), "utf8");

  assert.match(mainSrc, /\["Space",\s*"Tab"/, "Tab must be included in keydown preventDefault list");
  assert.match(mainSrc, /tp-locked/, "main.js must toggle body.tp-locked for letterbox bars");
  assert.match(audioSrc, /case "deflect_clang":/, "audio.js must synthesize deflect_clang");
  assert.match(audioSrc, /case "mortal_counter":/, "audio.js must synthesize mortal_counter");
  assert.match(audioSrc, /case "z_target_on":/, "audio.js must synthesize z_target_on");
  assert.match(aiSrc, /deflectable:\s*false/, "Scarlet Aeonia ground bloom must be non-deflectable");
  assert.match(aiSrc, /parryAlert:/, "malenia-ai must expose parryAlert for reticle flash");
});

test("Important #1: non-deflectable stagger/death hit clears deflectWindow so follow-up hits cannot phantom-deflect", () => {
  const s = createCombatState();
  assert.equal(tryDeflect(s).ok, true);
  assert.ok(s.player.deflectWindow > 0);

  // Scarlet Aeonia (deflectable: false) hits for 230 -> triggers STAGGER
  const aeoniaHit = applyHitToPlayer(s, { damage: 230, rotBuildup: 55, lifestealRatio: 0.06, deflectable: false });
  assert.equal(aeoniaHit.hit, true);
  assert.equal(s.player.action, "STAGGER");
  assert.equal(s.player.deflectWindow, 0, "STAGGER must clear remaining deflectWindow");

  // Immediate follow-up melee strike hits instead of phantom-deflecting
  const followUp = applyHitToPlayer(s, { damage: 115, lifestealRatio: 0.045, deflectable: true });
  assert.equal(followUp.deflected, false);
  assert.equal(followUp.hit, true);
});

test("Important #2: Phase 1 -> PHASE_TRANSITION clears stale deflectWindow, counterWindow, and isMortalCounter", () => {
  const s = createCombatState();
  assert.equal(tryDeflect(s).ok, true);
  applyHitToPlayer(s, { damage: 115, lifestealRatio: 0.045, deflectable: true });
  assert.ok(s.player.counterWindow > 0);
  const counter = tryLightAttack(s);
  assert.equal(counter.mortalCounter, true);
  assert.equal(s.player.isMortalCounter, true);

  // Leave a fresh counterWindow + isMortalCounter when Phase 1 dies
  s.player.counterWindow = 1.5;
  s.boss.hp = 50;
  const killP1 = applyHitToBoss(s, { damage: 260, poise: 50, bleed: 35 });
  assert.equal(killP1.phaseTransitionTriggered, true);
  assert.equal(s.mode, "PHASE_TRANSITION");
  assert.equal(s.player.deflectWindow, 0);
  assert.equal(s.player.deflectCooldown, 0);
  assert.equal(s.player.counterWindow, 0);
  assert.equal(s.player.isMortalCounter, false);
});

test("Malenia Phase 2 Goddess of Rot sheds P1 armor meshes when wingsVisible is true and restores them in Phase 1", async () => {
  const { updateMaleniaPose } = await import("../src/animator.js");
  const helm = { visible: true };
  const tunic = { visible: true };
  const capeMesh = { visible: true };
  const wingsGroup = { visible: false, scale: { x: 0.01, set(a) { this.x = a; }, setScalar(a) { this.x = a; } }, rotation: { x: 0 } };
  const wingL = { rotation: { x: 0, y: 0 } };
  const wingR = { rotation: { x: 0, y: 0 } };
  const rig = {
    nodes: { WingsGroup: wingsGroup, WingL: wingL, WingR: wingR },
    rest: {},
    p1ArmorMeshes: [helm, tunic, capeMesh]
  };

  updateMaleniaPose(rig, { elapsed: 1.0, aiState: "STALK", wingsVisible: true, wingsScale: 1.0 }, 0.016);
  assert.equal(wingsGroup.visible, true);
  assert.equal(helm.visible, false);
  assert.equal(tunic.visible, false);
  assert.equal(capeMesh.visible, false);

  updateMaleniaPose(rig, { elapsed: 2.0, aiState: "STALK", wingsVisible: false, wingsScale: 0.01 }, 0.016);
  assert.equal(wingsGroup.visible, false);
  assert.equal(helm.visible, true);
  assert.equal(tunic.visible, true);
  assert.equal(capeMesh.visible, true);
});
