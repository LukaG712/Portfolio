import test from "node:test";
import assert from "node:assert/strict";
import {
  ABILITY_DEFS,
  PHASE_CONFIG,
  createCombatState,
  resetFight,
  tryUseFlask,
  tryUseAbility,
  tryLightAttack,
  tryRoll,
  applyHitToBoss,
  applyHitToPlayer,
  tickCombat
} from "../src/combat-state.js";

test("Crimson Flask heals +450 HP clamped to max, consumes 1 of 5 charges, rejects spam or empty", () => {
  const s = createCombatState();
  s.player.hp = 400;
  const r1 = tryUseFlask(s);
  assert.equal(r1.ok, true);
  assert.equal(s.player.flasks, 4);
  assert.equal(s.player.hp, 850);
  assert.equal(s.player.action, "HEAL");

  // Rejects spam while already healing (Review Focus #2)
  const spam = tryUseFlask(s);
  assert.equal(spam.ok, false);
  assert.equal(s.player.flasks, 4);

  // Finish heal, drain all flasks, verify clamp and empty rejection
  tickCombat(s, 1.0, { inRotPuddle: false });
  assert.equal(s.player.action, "IDLE");
  s.player.hp = 950;
  tryUseFlask(s);
  assert.equal(s.player.hp, s.player.maxHp);
  for (let i = 0; i < 3; i++) {
    tickCombat(s, 1.0, { inRotPuddle: false });
    assert.equal(tryUseFlask(s).ok, true);
  }
  tickCombat(s, 1.0, { inRotPuddle: false });
  assert.equal(s.player.flasks, 0);
  assert.equal(tryUseFlask(s).ok, false);
});

test("3 player abilities respect stamina, cooldowns, and reject during roll/heal/cooldown", () => {
  const s = createCombatState();

  // Ability 1: Corpse Piler
  const a1 = tryUseAbility(s, "corpse_piler");
  assert.equal(a1.ok, true);
  assert.equal(s.player.cooldowns.corpse_piler, ABILITY_DEFS.corpse_piler.cooldown);
  assert.equal(s.player.stamina, 100 - ABILITY_DEFS.corpse_piler.stamina);

  // Rejects other abilities while busy in animation without spending stamina
  const stamBefore = s.player.stamina;
  const busy = tryUseAbility(s, "chilling_mist");
  assert.equal(busy.ok, false);
  assert.equal(s.player.stamina, stamBefore);

  // Finish animation, still on cooldown -> reject Corpse Piler
  tickCombat(s, 1.2, { inRotPuddle: false });
  assert.equal(tryUseAbility(s, "corpse_piler").ok, false);

  // Bloodhound's Step grants extended i-frames
  const bh = tryUseAbility(s, "bloodhound_step");
  assert.equal(bh.ok, true);
  assert.ok(s.player.iFrames >= 0.45, "Expected extended i-frames on Bloodhound's Step");
  const hitDuringStep = applyHitToPlayer(s, { damage: 220, rotBuildup: 30, lifestealRatio: 0.05 });
  assert.equal(hitDuringStep.hit, false);
  assert.equal(hitDuringStep.blockedByIFrames, true);

  // Chilling Mist succeeds once recovered with enough stamina
  tickCombat(s, 1.2, { inRotPuddle: false });
  const cm = tryUseAbility(s, "chilling_mist");
  assert.equal(cm.ok, true);
  assert.equal(s.player.cooldowns.chilling_mist, ABILITY_DEFS.chilling_mist.cooldown);

  // Rejects when stamina is insufficient
  tickCombat(s, 10.0, { inRotPuddle: false });
  s.player.stamina = 5;
  assert.equal(tryUseAbility(s, "corpse_piler").ok, false);
  assert.equal(s.player.stamina, 5);
});

test("Bleed and Frostbite procs trigger burst damage and Frostbite chills Malenia", () => {
  const s = createCombatState();
  const res1 = applyHitToBoss(s, { damage: 80, poise: 15, bleed: 60, frost: 60 });
  assert.equal(res1.bleedProc, false);
  assert.equal(res1.frostProc, false);

  const res2 = applyHitToBoss(s, { damage: 80, poise: 15, bleed: 50, frost: 50 });
  assert.equal(res2.bleedProc, true);
  assert.equal(res2.frostProc, true);
  assert.ok(res2.damageDealt > 350, `Expected Bleed+Frost burst damage, got ${res2.damageDealt}`);
  assert.ok(s.boss.chillTimer > 0, "Expected Frostbite to apply chill slow timer to Malenia");
});

test("Phase 1 0 HP triggers 4s invulnerable transition -> Phase 2 at 80% HP and +25% damage", () => {
  const s = createCombatState();
  const killP1 = applyHitToBoss(s, { damage: 9999, poise: 0, bleed: 0, frost: 0 });
  assert.equal(killP1.phaseTransitionTriggered, true);
  assert.equal(killP1.victory, false);
  assert.equal(s.mode, "PHASE_TRANSITION");
  assert.equal(s.boss.hp, 0);

  // Stale Phase 1 hitbox during transition cannot hurt player or heal boss (Review Focus #1 & #4)
  const staleHit = applyHitToPlayer(s, { damage: 500, rotBuildup: 50, lifestealRatio: 0.08 });
  assert.equal(staleHit.hit, false);
  assert.equal(s.player.hp, s.player.maxHp);
  assert.equal(s.boss.hp, 0);

  // Complete 4.0s transition -> Phase 2 Goddess of Rot
  tickCombat(s, 4.1, { inRotPuddle: false });
  assert.equal(s.mode, "FIGHT");
  assert.equal(s.boss.phase, 2);
  assert.equal(s.boss.name, PHASE_CONFIG[2].name);
  assert.equal(s.boss.maxHp, PHASE_CONFIG[2].maxHp);
  assert.equal(s.boss.hp, Math.round(PHASE_CONFIG[2].maxHp * 0.8));

  // Phase 2 deals +25% damage
  const p2Hit = applyHitToPlayer(s, { damage: 100, rotBuildup: 20, lifestealRatio: 0.05 });
  assert.equal(p2Hit.hit, true);
  assert.equal(p2Hit.damageTaken, 125);
});

test("Malenia lifesteal clamps to max HP and never resurrects a defeated boss", () => {
  const s = createCombatState();
  s.boss.hp = s.boss.maxHp - 10;
  const hit1 = applyHitToPlayer(s, { damage: 100, rotBuildup: 0, lifestealRatio: 0.1 });
  assert.equal(hit1.hit, true);
  assert.equal(s.boss.hp, s.boss.maxHp);

  // Reach Phase 2 and defeat her
  applyHitToBoss(s, { damage: 9999, poise: 0, bleed: 0, frost: 0 });
  tickCombat(s, 4.1, { inRotPuddle: false });
  const win = applyHitToBoss(s, { damage: 9999, poise: 0, bleed: 0, frost: 0 });
  assert.equal(win.victory, true);
  assert.equal(s.mode, "VICTORY");
  assert.equal(s.boss.hp, 0);

  // Lifesteal after victory does nothing
  const ghostHit = applyHitToPlayer(s, { damage: 100, rotBuildup: 0, lifestealRatio: 0.1 });
  assert.equal(ghostHit.hit, false);
  assert.equal(s.boss.hp, 0);
});

test("Scarlet Rot builds in puddle, triggers DoT at 100, decays cleanly outside, and resets to Phase 1 on death", () => {
  const s = createCombatState();
  // Move to Phase 2 first
  applyHitToBoss(s, { damage: 9999, poise: 0, bleed: 0, frost: 0 });
  tickCombat(s, 4.1, { inRotPuddle: false });
  assert.equal(s.boss.phase, 2);

  // Stand in Scarlet Rot puddle until rot triggers
  for (let i = 0; i < 40; i++) {
    tickCombat(s, 0.1, { inRotPuddle: true });
  }
  assert.ok(s.player.rotActiveTimer > 0, "Expected Scarlet Rot active DoT");
  assert.ok(s.player.hp < s.player.maxHp, "Expected Scarlet Rot DoT to reduce player HP");

  // Leave puddle -> buildup decays smoothly without going negative
  s.player.rotActiveTimer = 0;
  s.player.rotBuildup = 20;
  tickCombat(s, 5.0, { inRotPuddle: false });
  assert.equal(s.player.rotBuildup, 0);

  // Die in Phase 2 -> rapid double reset restores clean Phase 1 (Review Focus #3)
  applyHitToPlayer(s, { damage: 5000, rotBuildup: 0, lifestealRatio: 0 });
  assert.equal(s.mode, "DEFEAT");
  resetFight(s);
  resetFight(s);
  assert.equal(s.mode, "FIGHT");
  assert.equal(s.boss.phase, 1);
  assert.equal(s.boss.hp, PHASE_CONFIG[1].maxHp);
  assert.equal(s.player.hp, s.player.maxHp);
  assert.equal(s.player.flasks, 5);
  assert.equal(s.player.rotBuildup, 0);
  assert.equal(s.player.cooldowns.corpse_piler, 0);
});

test("Light attack combo chains 1->2->3 and roll consumes stamina with i-frames", () => {
  const s = createCombatState();
  assert.equal(tryLightAttack(s).ok, true);
  assert.equal(s.player.comboStep, 1);
  tickCombat(s, 0.45, { inRotPuddle: false });
  assert.equal(tryLightAttack(s).ok, true);
  assert.equal(s.player.comboStep, 2);
  tickCombat(s, 0.5, { inRotPuddle: false });
  assert.equal(tryRoll(s).ok, true);
  assert.ok(s.player.iFrames >= 0.3);
});
