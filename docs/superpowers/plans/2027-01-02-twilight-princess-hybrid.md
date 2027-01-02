# Twilight Princess HD (Wii U) × Malenia Hybrid Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform `/boss/` into a crisp Wii U *Twilight Princess HD* × *Malenia* hybrid with HD Golden-Teal Twilight Realm lighting/selective bloom, rising geometric twilight embers, Z-targeting (letterbox bars, orbiting camera, 3D reticle with parry tells), and `Q` Hidden-Skill Deflect → `LMB` Mortal Counter combat feel.

**Architecture:** Preserve the existing Blender `.glb` models, Let Me Solo Her's 3 skills + 5 flasks, Malenia's 2-phase moveset, and the authentic *Elden Ring* `YOU DIED` screen while layering Wii U HD rendering (`scene.js`, `vfx.js`), pure TDD deflect/counter state (`combat-state.js`), parriable windup tells (`malenia-ai.js`), deflect/counter poses (`animator.js`), TP WebAudio chimes (`audio.js`), and Z-target letterbox/HUD integration (`hud.js`, `styles.css`, `main.js`).

**Tech Stack:** Three.js (bundled via esbuild), WebAudio API, Node built-in test runner (`node --test`), strict `'self'` CSP.

**Spec:** `websites/portfolio/docs/superpowers/specs/2027-01-02-twilight-princess-hybrid-design.md`

## Global Constraints
- Zero external scripts, CDNs, or external fonts (`vercel.json` CSP `'self'`).
- Existing 4 Blender `.glb` models untouched; all 21 existing tests in `npm run test:boss` must continue passing.
- Authentic *Elden Ring* `YOU DIED` and `DEMIGOD FELLED` screens must stay clean (letterbox bars & 3D reticle hidden outside `FIGHT`).

## Review Focus
1. **Whiffing `Q` Deflect spam:** Must consume 12 stamina and enforce 0.9s cooldown so players cannot hold/mash `Q` for invulnerability.
2. **Non-deflectable attacks (Scarlet Aeonia ground bloom & Scarlet Rot DoT):** Must bypass `deflectWindow` cleanly and still hit normally.
3. **Deflect during late `ATTACK_L` recovery (≥65% progress):** Must cancel cleanly into `DEFLECT` without breaking combo or leaving `hitHasConnected` stale.
4. **Browser `Tab` key handling:** Must call `e.preventDefault()` so toggling Z-target never moves browser focus away from the arena.
5. **Letterbox clearance & cleanup on `DEFEAT`/`VICTORY`/`TITLE`:** `.tp-letterbox` bars and `body.tp-locked` must retract cleanly on death/victory/title so `YOU DIED` stays pure and full-bleed.

---

### Task 1: Pure Deflect & Mortal Counter Combat State (`combat-state.js` + TDD)

**Files:**
- Modify: `websites/portfolio/boss/src/combat-state.js`
- Create: `websites/portfolio/boss/tests/twilight-combat.test.mjs`

**Interfaces:**
- Produces: `DEFLECT_CONFIG`, `MORTAL_COUNTER_CONFIG`, `tryDeflect(state)`, updated `tryLightAttack(state)` (returning `{ ok, mortalCounter, comboStep, duration }`), updated `applyHitToPlayer(state, { damage, rotBuildup, lifestealRatio, deflectable })` (returning `{ hit, deflected, bossStaggered, ... }`), `player.deflectWindow`, `player.deflectCooldown`, `player.counterWindow`, `player.isMortalCounter`, `stats.deflects`, `stats.counters`.

- [ ] **Step 1: Write failing tests in `boss/tests/twilight-combat.test.mjs`** covering `tryDeflect` stamina/cooldown/late-attack-cancel, successful deflect (0 damage, 0 boss lifesteal, +18 stamina, +45 poise, 0 cooldown reset, 1.8s counter window), non-deflectable bypass (`deflectable: false`), zero-stamina `Mortal Counter` on `tryLightAttack` during `counterWindow`, and `resetFight` cleanup.
- [ ] **Step 2: Run `npm run test:boss`** and confirm new tests fail.
- [ ] **Step 3: Implement `DEFLECT_CONFIG`, `MORTAL_COUNTER_CONFIG`, `tryDeflect`, updated `applyHitToPlayer`, `tryLightAttack`, `tickCombat`, and `resetFight` in `boss/src/combat-state.js`.**
- [ ] **Step 4: Run `npm run test:boss`** and confirm all tests pass.

---

### Task 2: Wii U *Twilight Princess HD* Rendering, Reticle & Hit-Flash (`scene.js`, `vfx.js`)

**Files:**
- Modify: `websites/portfolio/boss/src/scene.js`
- Modify: `websites/portfolio/boss/src/vfx.js`

**Interfaces:**
- Produces (`scene.js`): Wii U HD lighting/fog/sky/water/selective-bloom/grade, `setZTargetState({ visible, bossPos, parryAlert })`, `flashBossHit(intensity)`, `setBossStaggerGlow(active)`.
- Produces (`vfx.js`): Instanced 160 rising geometric twilight diamond embers (updated in `vfx.update`), `spawnDeflectBurst(pos)`, `spawnMortalCounterArc(pos, yaw)`.

- [ ] **Step 1: Upgrade `scene.js` to Wii U *Twilight Princess HD* palette & shaders** (crisp golden dusk key + deep slate-teal shadows + cyan rim + selective bloom threshold `0.78` + crystal twilight-teal water + clean exposure `1.24` + minimal `0.004` dither).
- [ ] **Step 2: Add `createZTargetReticle()` and boss emissive hit-flash / stagger-glow helpers to `scene.js`** and wire them into `updateScene`.
- [ ] **Step 3: Add 160 instanced rising geometric twilight embers, `spawnDeflectBurst`, and `spawnMortalCounterArc` to `vfx.js`** (ensuring `disposeObject` cleans up all transient geometries/materials).

---

### Task 3: Parriable Tells, Hero Poses & TP Audio (`malenia-ai.js`, `animator.js`, `audio.js`)

**Files:**
- Modify: `websites/portfolio/boss/src/malenia-ai.js`
- Modify: `websites/portfolio/boss/src/animator.js`
- Modify: `websites/portfolio/boss/src/audio.js`

**Interfaces:**
- Produces (`malenia-ai.js`): `parryAlert` boolean on `getAnimInfo(combat)`, `deflectable: false` on `SCARLET_AEONIA` ground detonation.
- Produces (`animator.js`): `DEFLECT` cross-katana guard pose and `ATTACK_L` `isMortalCounter` leaping twilight cleave pose in `updateHeroPose`.
- Produces (`audio.js`): `z_target_on`, `z_target_off`, `deflect_clang`, `mortal_counter` cues in `play(cue)`.

- [ ] **Step 1: Compute `parryAlert` window (~0.32s before parriable melee strikes) and mark `SCARLET_AEONIA` detonation `deflectable: false` in `malenia-ai.js`.**
- [ ] **Step 2: Add `DEFLECT` and `isMortalCounter` hero animations in `animator.js`.**
- [ ] **Step 3: Add `z_target_on`, `z_target_off`, `deflect_clang`, and `mortal_counter` WebAudio cues in `audio.js`.**

---

### Task 4: Z-Targeting Camera, Letterbox Bars, HUD & Full Loop Wiring (`hud.js`, `styles.css`, `main.js`)

**Files:**
- Modify: `websites/portfolio/boss/src/hud.js`
- Modify: `websites/portfolio/boss/styles.css`
- Modify: `websites/portfolio/boss/src/main.js`

**Interfaces:**
- Consumes: Task 1–3 APIs.
- Produces: `.tp-letterbox-top` / `.tp-letterbox-bottom`, `#tp-counter-prompt`, `Q · Deflect` 5th dock tile, `Tab`/`C` Z-Target toggle with `e.preventDefault()`, FOV zoom-punch on deflect/counter, TP amber/teal combo ribbons, Victory deflect count.

- [ ] **Step 1: Add letterbox bars, `#tp-counter-prompt`, `Q · Deflect` dock tile, updated hints/controls, and Victory deflect stats in `hud.js` & `styles.css`** (keeping `YOU DIED` clean and retracting letterbox bars on `TITLE`/`DEFEAT`/`VICTORY`).
- [ ] **Step 2: Wire `Q` deflect, `Tab`/`C` Z-target toggle, camera lock/unlock framing + FOV zoom-punch, boss hit-flash, reticle update, and Mortal Counter execution in `main.js`.**
- [ ] **Step 3: Add structural/regression assertions in `boss/tests/twilight-combat.test.mjs`** for `parryAlert`, `audio` cues, and `vfx` disposal.
- [ ] **Step 4: Run `npm run build` and `npm run test:boss`** and confirm 100% pass.

---

### Task 5: Live Browser Visual & Functional Verification

- [ ] **Step 1: Verify live on `http://localhost:3005/boss/` at `1280×800`** via browser subagent:
  - Crisp Wii U *Twilight Princess HD* lighting, twilight-teal shadows, rising embers, Z-target letterbox bars + golden reticle, `Q` deflect tile & stance, `Tab` lock-on toggle, and clean `YOU DIED` screen (letterbox retracted) with 0 console/network errors.
- [ ] **Step 2: Inspect host-verified screenshot(s)** and fix any visual polish issues before reporting to user.
