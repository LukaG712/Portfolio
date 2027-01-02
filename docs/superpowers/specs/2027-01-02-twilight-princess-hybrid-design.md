# Twilight Princess HD (Wii U) × Malenia Hybrid — Design Spec

**Date:** 2027-01-02  
**Target:** `websites/portfolio/boss/` (`gosseye.dev/boss/`)  
**Status:** Approved

---

## 1. Intent & Why

Transform the existing 3D Malenia (*Elden Ring*) browser bossfight so it **looks and feels like *The Legend of Zelda: Twilight Princess HD* (Wii U)** while preserving the iconic *Let Me Solo Her* vs. *Malenia* matchup, two-phase escalation, 5 Crimson Flasks, 3 abilities, and authentic *Elden Ring* `YOU DIED` death screen.

Portfolio visitors should immediately recognize **Twilight Princess HD's crisp Wii U art direction**—razor-sharp HD clarity (no muddy Wii vaseline blur), punchy sunlit golden-amber key light against deep twilight slate-teal shadows, gleaming metallic gold/bronze specular reflections, selective luminous bloom, and sharp floating geometric twilight embers—paired with *Twilight Princess*'s kinetic combat feel (Z-targeting cinematic letterbox framing, rotating target reticle with windup tells, crisp steel-on-steel deflects with hitstop, and a glowing Mortal Counter finisher).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Twilight Princess HD (Wii U) Visual Identity:** Re-grade lighting, HDR environment reflections, fog, sky dome, shallow water reflections, volumetric god-rays, and post-processing into **Wii U HD clarity**:
  - Clean, crisp visibility (lighter atmospheric fog so Elphael pillars, Haligtree roots, and gothic arches read sharply in HD; minimal film grain).
  - Rich **Golden Dusk Key + Deep Twilight Slate-Teal Shadows + Crisp Twilight-Cyan Rim Lighting** (Phase 1) shifting to **Corrupted Shadow-Violet & Scarlet Twilight** (Phase 2).
  - **Selective HD Bloom:** Higher bloom threshold so only true luminous elements (gold armor glints, glowing twilight embers, katana sparks, magic, Scarlet Aeonia) glow cleanly while stone, skin, and fabric stay sharp.
- **Signature Crisp Twilight Embers:** Add instanced sharp geometric diamond/square twilight particles rising smoothly across the arena alongside drifting petals.
- **Z-Targeting Lock-On System:** Default-ON during combat and toggleable with `Tab` (or `C`):
  - Smooth top/bottom **cinematic black letterbox bars** (`4.5vh`, retracted on `TITLE`, `DEFEAT`, `VICTORY`, or when unlocked).
  - Orbiting combat camera that keeps both hero and Malenia framed dramatically when locked, vs. freer directional chase camera when unlocked.
  - 3D world-space **rotating golden-amber Z-target reticle** hovering on Malenia, pulsing crimson-gold with a crisp spark during parriable attack windups.
- **Hidden-Skill Deflect & Mortal Counter (`Q`):**
  - Tight-window katana deflect (`0.26s` active parry window inside a `0.38s` stance, `12` stamina, `0.9s` cooldown on whiff, `0s` cooldown on success).
  - Deflecting Malenia's melee strikes negates 100% damage and lifesteal, refunds `18` stamina, inflicts `+45` poise, plays a crisp metallic steel-clang + golden chime, triggers `0.085s` hitstop + radial spark shockwave, and opens a **`1.8s` Mortal Counter window**.
  - Pressing `LMB` / `J` during the Mortal Counter window executes a lunging **Mortal Counter** slash (`260` dmg, `50` poise, `35` bleed, `0.095s` hitstop, brief FOV camera zoom-punch, luminous golden-teal sweep ribbon).
- **TP HD Impact Feel & Audio:** Add brief crisp white-gold emissive hit-flash on Malenia when struck, punchier hitstop on combo finishers/counters, glowing TP amber/teal combo sword ribbons, and WebAudio cues for Z-target snap, deflect steel-clang, and Mortal Counter.

### Non-Goals
- Re-modeling or replacing the 4 existing Blender `.glb` models (`hero.glb`, `malenia.glb`, `arena.glb`, `aeonia.glb`).
- Replacing Let Me Solo Her's 3 Elden Ring skills (`Corpse Piler`, `Chilling Mist`, `Bloodhound's Step`), 5 flasks, stamina/roll, or Phase 2 *Goddess of Rot* mechanics.
- Adding external network assets, CDNs, or fonts (strict `vercel.json` CSP `'self'` remains intact).

### Anti-Goals
- **Muddy/blurry GameCube/Wii bloom soup:** Avoid heavy low-threshold bloom haze or murky fog; keep Wii U *Twilight Princess HD*'s crisp, vibrant, sharp-edged readability.
- **Breaking or obscuring the `YOU DIED` / `DEMIGOD FELLED` screens:** Letterbox bars and lock-on reticle MUST hide immediately on `DEFEAT` and `VICTORY`.
- **Overpowered spam-parry:** Whiffing `Q` costs stamina and locks deflect for `0.9s` so spamming `Q` gets punished; ultimate AoE (`SCARLET_AEONIA` ground detonation) and Scarlet Rot puddle ticks cannot be deflected.

---

## 3. Approaches Considered

1. **Twilight Princess Visuals & Atmosphere Only:** Re-grade lighting, shaders, bloom, and embers; leave combat 100% unchanged. *Rejected:* Looks like TP but doesn't play or feel like TP.
2. **Twilight Princess HD (Wii U) Look + TP Combat Feel Hybrid *(Chosen)*:** Crisp Wii U HD Twilight Realm visual overhaul + Z-targeting (letterbox bars, orbiting camera, 3D reticle with parry tells) + `Q` Hidden-Skill Deflect & Mortal Counter + TP hit-flash/audio/sword ribbons, layered cleanly over Malenia + Let Me Solo Her. *Selected by user:* Maximizes portfolio wow-factor with pristine Wii U clarity while preserving Malenia's iconic identity.
3. **Full Twilight Princess Combat Rewrite:** Replace stamina/flasks/skills with Hearts, Shield Bash, Spin Attack, and Mortal Draw prompts. *Rejected:* Discards Let Me Solo Her's iconic kit and Soulsborne stakes.

---

## 4. Detailed Architecture & Module Changes

### 4.1 `boss/src/scene.js` — Wii U *Twilight Princess HD* Lighting, Selective Bloom, Reticle & Hit-Flash
- **Wii U HD Palette & Crisp Clarity:**
  - `toneMappingExposure = 1.24` (brighter, cleaner Wii U HD exposure so armor, clay pot, and stone relief pop sharply).
  - Phase 1 (**Crisp Golden-Teal Twilight HD**): Lighter crisp fog (`#17222b`, density `0.0145` so cathedral pillars & arches stay sharp!); Sky dome gradients from crisp warm dusk horizon (`#423424`) up to rich twilight indigo-teal zenith (`#10202c`) with sunlit golden zenith break; Hemisphere `#ffebc2` / `#1b313d` (`1.12`); Key directional `#ffe0a3` (`2.95`, 2048px soft shadows); Rim directional `#6ce0d8` (`2.05`, razor-crisp cool twilight-cyan edge highlight); Boss aura `#ffc466`; Subtle translucent god-rays `#ffe098` (`opacity ~0.042` — clean beams, not foggy wash).
  - Phase 2 (**Corrupted Shadow-Crimson Twilight HD**): Fog `#1a0d19` (density `0.0175`); Sky shifts to deep shadow-violet zenith & scarlet horizon; Hemisphere `#ff9a80` / `#1e0f24`; Key `#ff6e48`; Rim `#48e2d8` -> `#ff2c4d`; God-rays `#ff4c32`.
  - HDR Environment Map (`buildCathedralEnvMap`): Deep twilight indigo-teal sky (`#11212b`) with crisp high-contrast sunlit-gold (`#ffefc4`), warm-amber (`#ffaa55`), and twilight-turquoise (`#6be8de`) specular light cards; boost metallic `envMapIntensity` to `2.0` (`1.0` non-metal) for authentic Wii U HD material polish.
  - Water Shader (`WATER_FRAGMENT`): Crisp reflective twilight-teal shallow water (`vec3(0.032, 0.072, 0.088)` P1 -> `vec3(0.078, 0.022, 0.038)` P2) with sharper golden-amber / cyan specular glints and tighter concentric ripple rings.
  - Post-Processing (`UnrealBloomPass` + `CINEMATIC_GRADE_SHADER`):
    - **Selective Wii U HD Bloom:** `strength = 0.42` (P1) -> `0.66` (P2), `radius = 0.40`, `threshold = 0.78` — keeps characters and architecture crisp & HD while gold glints, twilight embers, katana trails, and magic bloom cleanly!
    - Clean HD color grading: subtle contrast S-curve + cool slate-teal shadows + warm sunlit-gold highlights, lighter vignette (`0.72` edge instead of dark `0.56`), and ultra-fine `0.004` dither (no murky grain).
- **3D Z-Targeting Reticle (`createZTargetReticle`):**
  - Crisp procedural Three.js `Group` composed of 4 inward-pointing sharp golden-amber chevrons + thin inner diamond ring (`depthTest: false`, `renderOrder: 999`, billboarded toward camera).
  - Smoothly hovers at `bossPos + (0, 1.55, 0)` with gentle TP rotation & breathing scale.
  - When `parryAlert` is true (Malenia's melee windup tell), the reticle snaps inward and flashes vivid crimson-gold (`#ff4828` / `#fff4b0`).
  - Hidden when unlocked or outside `FIGHT`.
- **Boss Hit-Flash (`flashBossHit(intensity)`):**
  - Decaying timer (`bossHitFlash`) that briefly boosts `emissive` / `emissiveIntensity` on Malenia's standard materials (`#fff0c2`, fading over `0.11s`) on landed player hits, and gently pulses amber when staggered.

### 4.2 `boss/src/vfx.js` — Twilight Realm Embers, Deflect Shockwave & TP Sword Trails
- **Instanced Twilight Embers (`160` instances):**
  - Small rotated diamond/square `PlaneGeometry(0.11, 0.11)` rising gently upward (`vy: 0.35..0.95`) with subtle sine drift and twinkle scale.
  - Color shifts between luminous **twilight amber-gold / pale turquoise** in Phase 1 and **shadow-cyan / scarlet ember** in Phase 2 (`AdditiveBlending`, `depthWrite: false`).
- **Deflect Shockwave (`spawnDeflectBurst(pos)`):**
  - Crisp expanding golden-white ring + `18` radial high-velocity metallic sparks + short vertical star-flash plane (pure *Twilight Princess* parry clash visual!).
- **Mortal Counter Ribbon:**
  - Wide dual-layered arc (`#ffe898` core + `#4ee6d6` twilight edge) with radial burst on impact.

### 4.3 `boss/src/combat-state.js` — Deflect & Mortal Counter State Machine (Pure / Unit-Tested)
- Add `DEFLECT_CONFIG`:
  - `stamina: 12`, `duration: 0.38`, `activeWindow: 0.26`, `whiffCooldown: 0.9`, `staminaRefund: 18`, `poiseDamage: 45`, `counterWindow: 1.8`.
- Add `MORTAL_COUNTER_CONFIG`:
  - `damage: 260`, `poise: 50`, `bleed: 35`, `duration: 0.56`, `hitWindow: [0.14, 0.42]`, `range: 5.0`.
- Player state additions:
  - `deflectWindow` (remaining active parry seconds), `deflectCooldown`, `counterWindow` (remaining Mortal Counter seconds), `isMortalCounter` (flag on current `ATTACK_L` swing), `stats.deflects`, `stats.counters`.
- `tryDeflect(state)`:
  - Allowed when `canPlayerAct(state)` (and optionally cancelable out of `ATTACK_L` recovery past 65% of swing for responsive TP feel! *Builder call: allow deflect from IDLE or late-recovery of ATTACK_L*), `deflectCooldown <= 0`, `stamina >= 12`.
  - Sets `action = "DEFLECT"`, `actionTimer = 0.38`, `deflectWindow = 0.26`, `deflectCooldown = 0.9`.
- `applyHitToPlayer(state, { damage, isRot, stagger, deflectable = true })`:
  - If `deflectable && !isRot && p.deflectWindow > 0`:
    - Returns `{ hit: false, deflected: true, bossStaggered }`!
    - Zero damage, zero boss lifesteal, `p.deflectWindow = 0`, `p.deflectCooldown = 0`, `p.action = "IDLE"`, `p.actionTimer = 0`, `p.iFrames = Math.max(p.iFrames, 0.32)`, `p.stamina = Math.min(maxStamina, p.stamina + 18)`, `p.counterWindow = 1.8`, `stats.deflects += 1`.
    - Adds `45` poise to boss (triggering stagger if `poise >= poiseMax`).
- `tryLightAttack(state)`:
  - If `p.counterWindow > 0`: consumes `counterWindow`, sets `isMortalCounter = true`, `action = "ATTACK_L"`, `duration = 0.56`, `staminaCost = 0` (free reward strike!), `stats.counters += 1`, returns `{ ok: true, mortalCounter: true, duration: 0.56 }`.
- `resetFight`: resets all new fields cleanly to `0` / `false`.

### 4.4 `boss/src/malenia-ai.js` — Parriable Attack Tells & Deflectable Flags
- Expose `parryAlert: boolean` on `getAnimInfo()` — `true` during the `~0.32s` telegraph window immediately preceding parriable melee impacts (`TRIPLE_SLASH`, `ROT_COMBO`, `THRUST`, `UPWARD_SLAM`, `DIVE_SLAM`, `WATERFOWL` flurry onset).
- Pass `deflectable: false` only on `SCARLET_AEONIA` ground bloom explosion (massive AoE flower detonation must be dodged/spaced); melee strikes and phantom lunges pass `deflectable: true`.

### 4.5 `boss/src/animator.js` — Deflect Guard & Mortal Counter Pose
- `DEFLECT`: Hero drops into a crisp diagonal twin-katana cross-guard stance (Cold Uchigatana raised forward across chest, Rivers of Blood braced low, knees bent).
- `ATTACK_L` with `isMortalCounter`: Dramatic leaping/lunging twilight draw-slash with full torso twist and dual-katana overhead-to-cross cleave.

### 4.6 `boss/src/audio.js` — Twilight Princess WebAudio Cues
- `z_target_on`: Crisp rising dual-sine/triangle fifth (`880 Hz -> 1320 Hz`, `70ms`, clean Zelda lock-on chirp).
- `z_target_off`: Soft descending tick (`660 Hz -> 440 Hz`, `55ms`).
- `deflect_clang`: Bright metallic inharmonic bell + high-Q bandpass noise burst + warm golden fifth harmonic (unmistakable sword-parry ring!).
- `mortal_counter`: Deep resonant twilight brass/chord swell + razor slash transient.

### 4.7 `boss/src/hud.js`, `boss/styles.css`, `boss/src/main.js` — Letterbox, Lock-On Toggle, Counter Prompt & Camera
- **Letterbox Bars (`.tp-letterbox`):** Two fixed black bars (`height: clamp(24px, 4.2vh, 38px)`, `z-index: 4`, underneath HUD controls at `z-index: 10`) that smoothly slide in via `transform: translateY(...)` whenever `combat.mode === "FIGHT" && zLocked` (and retract smoothly on unlock, `TITLE`, `DEFEAT`, `VICTORY`). When `body.tp-locked` is active, top HUD elements (`#hud-vitals`, `.hud-top-right`) shift smoothly downward by `18px` and bottom dock/hints shift upward by `16px` so nothing overlaps the black cinema framing.
- **Lock-On State (`zLocked`):** Starts `true` when entering the fog; toggled via `Tab` (calling `e.preventDefault()` to prevent browser focus jump) or `KeyC` (avoiding conflict with `Shift` dodge roll).
  - When `zLocked`: camera stays aligned behind hero toward Malenia (TP Z-target framing), hero faces Malenia smoothly while strafing, `zTargetReticle` is visible, letterbox bars active.
  - When unlocked: camera smoothly widens slightly (`fov 50`), hero turns toward movement vector, letterbox bars slide away, reticle hides.
- **Mortal Counter Prompt (`#tp-counter-prompt`):** Clean Zelda-styled glowing golden badge (`LMB · MORTAL COUNTER`) that pulses subtly above the boss HP bar only while `player.counterWindow > 0`.
- **HUD Dock & Hints:** Add a 5th compact action tile (`Q · Deflect`) to `.hud-abilities` (with its own cooldown veil & amber-teal highlight) and add `Q Deflect` + `Tab Lock-On` to the fading bottom-right hints & Title controls.
- **Camera Zoom-Punch:** Briefly dips camera FOV (`48 -> 41`, recovering smoothly) on successful Deflect and Mortal Counter for visceral *Twilight Princess* impact weight.
- **Victory Stats:** Include `Deflects` count in the `DEMIGOD FELLED` summary line.

---

## 5. Verification Plan
- **Automated Unit Tests (`boss/tests/twilight-combat.test.mjs`):**
  - `tryDeflect` consumes stamina, enforces whiff cooldown, rejects while rolling/healing.
  - Deflecting a parriable hit negates damage & boss lifesteal, refunds stamina, resets deflect cooldown, deals poise, and opens `1.8s` Mortal Counter window.
  - Non-deflectable attacks (`deflectable: false` / Scarlet Rot DoT) bypass deflect cleanly.
  - `tryLightAttack` during `counterWindow` triggers zero-stamina `Mortal Counter` with bonus damage/poise/bleed and consumes the window.
  - `resetFight` clears all deflect/counter timers and stats.
- **Build & Existing Suite:** `npm run build` and `npm run test:boss` must pass 100% with zero external scripts/fonts.
- **Live Browser Visual Verification (`http://localhost:3005/boss/` at `1280×800`):**
  - Verify Golden Twilight Realm aesthetic (amber haze, teal shadows, rising twilight embers, crisp rim lighting).
  - Verify Z-targeting letterbox bars + 3D golden reticle over Malenia, and `Tab` toggle cleanly hiding/showing both.
  - Verify `Q` Deflect slot, stance, and zero console/network errors.
  - Verify `YOU DIED` screen still retracts letterbox bars and looks spotless.
