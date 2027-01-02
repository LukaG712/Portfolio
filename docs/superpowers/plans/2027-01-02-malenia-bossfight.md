# Malenia Bossfight ("Let Me Solo Her") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a playable, two-phase third-person 3D Malenia (*Elden Ring*) bossfight starring "Let Me Solo Her" with custom Blender `.glb` models, healing flasks + 3 active abilities, procedural Web Audio, and a landing-page bottom-bar entry at `/boss/`.

**Architecture:** Author 4 stylized, hierarchically pivoted 3D assets (`hero.glb`, `malenia.glb`, `arena.glb`, `aeonia.glb`) directly in Blender and load them into a self-hosted Three.js WebGL app under `websites/portfolio/boss/`. Keep combat state, status procs, abilities, and phase transitions in a pure deterministic JS state module tested with `node --test`, while driving visuals, reflective water, slash ribbons, lock-on camera, and procedural Web Audio in modular Three.js subsystems bundled via `esbuild` in `build-static.js`.

**Tech Stack:** Blender (Blender Lab MCP -> `.glb`), Three.js + `GLTFLoader`, vanilla ES modules, `esbuild` (bundled via `websites/portfolio/build-static.js`), Web Audio API, Node.js (`node --test`).

**Spec:** [2027-01-02-malenia-bossfight-design.md](file:///c:/Users/gosse/Documents/workbench/websites/portfolio/docs/superpowers/specs/2027-01-02-malenia-bossfight-design.md)

## Global Constraints

- Strict CSP in `websites/portfolio/vercel.json`: `default-src 'self'; script-src 'self'; connect-src 'self'` — zero CDN scripts, remote audio, or external asset fetches.
- Both `websites/main/index.html` and `websites/portfolio/landing/index.html` must stay in sync with the bottom-bar `boss` link.
- Both `npm run build` (`build-static.js`) and `npm start` (`local-server.js`) must serve `/boss/` and `.glb` binaries cleanly.
- Target 60 FPS on integrated laptop GPUs (`devicePixelRatio` capped at `2`), total JS + `.glb` payload targeted under ~2.5 MB.
- Dying in Phase 1 or Phase 2 resets the entire fight back to Phase 1 (full HP, 5 Crimson Flasks, Phase 1 lighting & *Malenia, Blade of Miquella*).
- Source `.blend` files stay in `websites/portfolio/boss/blender/` and are excluded from `site/` build output.

## Review Focus

- **Phase transition invulnerability & stale hitboxes:** Triggering Phase 1 -> Phase 2 at 0 HP must immediately clear active Phase 1 hitboxes/lifesteal and make the player invulnerable during the 4s transformation so a lingering hit cannot kill the player mid-cutscene.
- **Ability & flask spam during animations or cooldowns:** Pressing Flask (`R`/`1`) or Abilities (`RMB`/`2`, `E`/`3`, `F`/`4`) while rolling, already healing, out of stamina, on cooldown, or with 0 flasks must be cleanly rejected without consuming charges or locking the player state machine.
- **Dying mid-Phase 2 or rapid Retry double-click:** Clicking Retry or pressing Enter multiple times on `YOU DIED` must cleanly reset Phase 2 wings, Scarlet Rot puddles, Phantom Spirits, Scarlet Rot meter, cooldowns, and Flasks back to Phase 1 exactly once without overlapping loops.
- **Lifesteal boundary safety:** Malenia's lifesteal on hit must clamp at her current phase max HP and must never heal her after she has reached 0 HP (preventing ghost resurrection).
- **AudioContext autoplay & mute persistence:** Procedural Web Audio must unlock cleanly on `ENTER THE FOG` without throwing if blocked or unsupported, and `M` mute toggle must silence both active drones and future SFX cleanly.

---

## File Structure

- Modify: `websites/portfolio/package.json` — add `three` devDependency + `test:boss` npm script.
- Modify: `websites/portfolio/build-static.js` — bundle `boss/src/main.js` -> `site/boss/game.js` with `esbuild`, copy `boss/index.html`, `boss/styles.css`, and `boss/models/*.glb` into `site/boss/`.
- Modify: `websites/portfolio/local-server.js` — add `.glb`/`.gltf`/`.bin` MIME types, `/boss` -> `/boss/` redirect, and unbuilt dev routing fallback.
- Modify: `websites/portfolio/vercel.json` — add `/boss` -> `/boss/` redirect and immutable cache header for `/boss/models/:path*`.
- Modify: `websites/main/index.html` and `websites/portfolio/landing/index.html` — add `<a href="/boss/">boss</a>` in `footer.social-links`.
- Create: `websites/portfolio/boss/blender/*.blend` — Blender source files for hero, Malenia, arena, and Aeonia flower.
- Create: `websites/portfolio/boss/models/{hero,malenia,arena,aeonia}.glb` — exported binary glTF 2.0 assets.
- Create: `websites/portfolio/boss/index.html` & `websites/portfolio/boss/styles.css` — full-viewport canvas shell, Fog Gate overlay, Elden Ring HUD, 4-slot Flask & Ability Dock, `YOU DIED` / `DEMIGOD FELLED` banners.
- Create: `websites/portfolio/boss/src/combat-state.js` — pure deterministic combat, stamina, flask, 3-ability, status proc (Bleed/Frostbite/Scarlet Rot), poise, and 2-phase state machine.
- Create: `websites/portfolio/boss/src/scene.js` — Three.js renderer, Haligtree lighting rig (Phase 1 dusk <-> Phase 2 crimson rot lerp), reflective water ripple shader, `.glb` asset loader.
- Create: `websites/portfolio/boss/src/animator.js` — hierarchical pivot pose blending for Let Me Solo Her and Malenia (including Phase 2 wing unfurl/flutter).
- Create: `websites/portfolio/boss/src/vfx.js` — procedural slash ribbons, ground telegraph rings/corridors, instanced drifting petals, hit sparks, lifesteal arcs, Bleed/Frost bursts, Scarlet Aeonia bloom + rot puddle, Phantom Spirit clones.
- Create: `websites/portfolio/boss/src/malenia-ai.js` — Phase 1 & Phase 2 attack choreography, telegraph timings, hitbox windows, Waterfowl Dance 3-flurry dome, Scarlet Aeonia divebomb, Phantom Spirits.
- Create: `websites/portfolio/boss/src/audio.js` — procedural Web Audio API soundscape & SFX synthesizer.
- Create: `websites/portfolio/boss/src/hud.js` — DOM HUD controller for HP/Stamina/Rot bars, 4-slot Ability & Flask Dock with live cooldown sweeps, boss trailing-yellow HP bar, overlays.
- Create: `websites/portfolio/boss/src/main.js` — entry point, input handling + 150ms input buffer, third-person lock-on spring camera with hitstop & shake, game loop wiring.
- Create: `websites/portfolio/boss/tests/{build,models,combat-state}.test.mjs` — automated Node tests verifying build output, `.glb` node contracts & budgets, and combat/ability/phase rules.

---

### Task 1: Build Pipeline, Three.js Dependency, Routing & Landing Page Entry

**Files:**
- Modify: `websites/portfolio/package.json`
- Modify: `websites/portfolio/build-static.js`
- Modify: `websites/portfolio/local-server.js`
- Modify: `websites/portfolio/vercel.json`
- Modify: `websites/main/index.html`
- Modify: `websites/portfolio/landing/index.html`
- Create: `websites/portfolio/boss/index.html` (minimal initial shell)
- Create: `websites/portfolio/boss/styles.css` (minimal initial shell)
- Create: `websites/portfolio/boss/src/main.js` (minimal initial boot stub)
- Test: `websites/portfolio/boss/tests/build.test.mjs`

**Interfaces:**
- Produces: `npm run build` outputs `site/boss/index.html`, `site/boss/styles.css`, `site/boss/game.js` (bundled with `esbuild` from `boss/src/main.js`), and copies any `boss/models/*.glb` into `site/boss/models/`; `local-server.js` serves `.glb` with `model/gltf-binary` and redirects `/boss` -> `/boss/`; both landing pages expose `<a href="/boss/">boss</a>` inside `footer.social-links`.

- [ ] **Step 1: Write failing build & landing-sync test**

Create `websites/portfolio/boss/tests/build.test.mjs` asserting:
1. `websites/main/index.html` and `websites/portfolio/landing/index.html` both contain `<a href="/boss/">boss</a>` inside `<footer class="social-links">`.
2. `websites/portfolio/vercel.json` redirects `/boss` -> `/boss/` and caches `/boss/models/:path*`.
3. `websites/portfolio/local-server.js` maps `.glb` -> `model/gltf-binary` and redirects `/boss`.
4. `websites/portfolio/site/boss/index.html`, `site/boss/styles.css`, and `site/boss/game.js` exist after `npm run build`, and `site/boss/index.html` loads `./game.js` with zero external `http(s)://` script tags.

- [ ] **Step 2: Run test to verify it fails**

Run (in `websites/portfolio`): `node --test boss/tests/build.test.mjs`
Expected: FAIL (missing boss link, missing build output, missing MIME/redirect config).

- [ ] **Step 3: Install `three` and wire build, server, Vercel config, and landing pages**

1. Run `npm install --save-dev three` in `websites/portfolio` and add `"test:boss": "node --test boss/tests/*.test.mjs"` to `package.json`.
2. Create initial `boss/index.html`, `boss/styles.css`, and `boss/src/main.js` stub importing `three` so `esbuild` verifies bundling end-to-end.
3. Update `build-static.js` to add `buildBossGame(esbuild)`: creates `site/boss/`, copies `boss/index.html`, `boss/styles.css`, and `boss/models/*.glb` (never `boss/blender/` or `boss/tests/`), and calls `esbuild.buildSync({ entryPoints: ["boss/src/main.js"], bundle: true, minify: true, format: "esm", target: "es2020", outfile: "site/boss/game.js" })`.
4. Update `local-server.js`: add `".glb": "model/gltf-binary"`, `".gltf": "model/gltf+json"`, `".bin": "application/octet-stream"`, `".mjs": "application/javascript; charset=utf-8"` to `MIME_TYPES`; add `"/boss"` to trailing-slash redirect array; ensure `/boss/` resolves cleanly when serving from `site/`.
5. Update `vercel.json`: add `{ "source": "/boss", "destination": "/boss/", "permanent": true }` and cache header for `/boss/models/:path*`.
6. Add `<a href="/boss/">boss</a>` inside `<footer class="social-links">` in both `websites/main/index.html` and `websites/portfolio/landing/index.html`.

- [ ] **Step 4: Run build and tests**

Run (in `websites/portfolio`): `npm run build; if ($?) { node --test boss/tests/build.test.mjs }`
Expected: Build succeeds, outputs `site/boss/game.js`, and all assertions in `build.test.mjs` PASS.

---

### Task 2: Blender 3D Models — Let Me Solo Her (`hero.glb`) & Malenia (`malenia.glb`)

**Files:**
- Create: `websites/portfolio/boss/blender/hero.blend`
- Create: `websites/portfolio/boss/blender/malenia.blend`
- Create: `websites/portfolio/boss/models/hero.glb`
- Create: `websites/portfolio/boss/models/malenia.glb`
- Test: `websites/portfolio/boss/tests/models.test.mjs`

**Interfaces:**
- Produces:
  - `hero.glb` (~1.78m tall, origin at feet, facing `+Z`, < 650 KB) with named hierarchy nodes: `Root`, `Pelvis`, `Torso`, `JarHead`, `ArmR`, `Uchigatana`, `ArmL`, `RiversOfBlood`, `Scabbards`, `LegL`, `LegR`.
  - `malenia.glb` (~2.55m tall, origin at feet, facing `+Z`, < 900 KB) with named hierarchy nodes: `Root`, `Pelvis`, `Torso`, `Head`, `Cape`, `ArmL`, `ArmR`, `Katana`, `WingsGroup`, `LegL`, `LegR`.

- [ ] **Step 1: Write failing glTF model contract test**

Create `websites/portfolio/boss/tests/models.test.mjs` with a lightweight `.glb` binary JSON-chunk parser (reads the 12-byte glTF header + JSON chunk) that verifies:
1. `boss/models/hero.glb` exists, is valid glTF 2.0 binary (`magic === "glTF"`), size < 650 KB, and contains every required node name (`Root`, `Pelvis`, `Torso`, `JarHead`, `ArmR`, `Uchigatana`, `ArmL`, `RiversOfBlood`, `Scabbards`, `LegL`, `LegR`).
2. `boss/models/malenia.glb` exists, is valid glTF 2.0 binary, size < 900 KB, and contains every required node name (`Root`, `Pelvis`, `Torso`, `Head`, `Cape`, `ArmL`, `ArmR`, `Katana`, `WingsGroup`, `LegL`, `LegR`).

- [ ] **Step 2: Run test to verify it fails**

Run (in `websites/portfolio`): `node --test boss/tests/models.test.mjs`
Expected: FAIL (model files do not exist yet).

- [ ] **Step 3: Author & visually verify `hero.glb` ("Let Me Solo Her") in Blender**

Using `blender_blender` (`execute_blender_code`, never calling `read_factory_settings()`):
1. Clear scene objects cleanly (without unloading MCP add-on), model stylized sculpted "Let Me Solo Her" (~1.78m): weathered ceramic jar helmet with rim collar and twin side ring handles (`JarHead`), lean athletic shirtless torso with subtle rib/shoulder definition (`Torso`), simple loincloth + twin black curved scabbards slung at left hip (`Pelvis`, `Scabbards`), articulated arms/barefoot legs (`ArmL`, `ArmR`, `LegL`, `LegR`), gleaming steel Cold Uchigatana with frost-tinted edge in right hand (`Uchigatana`), and curved dark-crimson blood-dripping Rivers of Blood katana in left hand (`RiversOfBlood`).
2. Apply clean Principled BSDF materials (weathered clay jar with subtle roughness variation, warm skin tone, hemp loincloth, polished steel + subtle ice sheen, crimson lacquer/blood metal).
3. Render a front-3/4 verification preview to artifact scratch via `render_viewport_to_path` / `render_thumbnail_to_path` and visually inspect via `read_file`; refine proportions/silhouette if needed.
4. Save `websites/portfolio/boss/blender/hero.blend` and export `websites/portfolio/boss/models/hero.glb` (apply transforms on meshes while keeping pivot origins at joints, Y-up glTF export).

- [ ] **Step 4: Author & visually verify `malenia.glb` in Blender**

Using `blender_blender`:
1. Clear scene objects cleanly, model towering stylized **Malenia** (~2.55m): winged bronze-gold Valkyrie helm covering her eyes with sculpted feathered side-wings and cascading flowing crimson hair (`Head`), regal dark-gold & scarlet layered tunic/skirt (`Torso`, `Pelvis`), sweeping tattered crimson cape (`Cape`), articulated golden prosthetic right arm (`ArmR`) gripping the ultra-long gleaming **Hand of Malenia** curved katana (`Katana`), draped left arm (`ArmL`), prosthetic right leg & greaves (`LegL`, `LegR`), and dramatic layered translucent-ember scarlet butterfly wings (`WingsGroup`) parented to `Torso` (kept as a clean named group so JS hides it in Phase 1 and unfurls it in Phase 2).
2. Render verification previews (with wings visible & hidden) and visually inspect via `read_file`; refine silhouette so she reads unmistakably as Malenia.
3. Save `websites/portfolio/boss/blender/malenia.blend` and export `websites/portfolio/boss/models/malenia.glb`.

- [ ] **Step 5: Run model contract test**

Run (in `websites/portfolio`): `node --test boss/tests/models.test.mjs`
Expected: PASS for `hero.glb` and `malenia.glb`.

---

### Task 3: Blender 3D Models — Haligtree Roots Arena (`arena.glb`) & Scarlet Aeonia (`aeonia.glb`)

**Files:**
- Create: `websites/portfolio/boss/blender/arena.blend`
- Create: `websites/portfolio/boss/blender/aeonia.blend`
- Create: `websites/portfolio/boss/models/arena.glb`
- Create: `websites/portfolio/boss/models/aeonia.glb`
- Modify: `websites/portfolio/boss/tests/models.test.mjs`

**Interfaces:**
- Produces:
  - `arena.glb` (circular chamber radius ~22m, < 850 KB) with named groups: `ArenaFloor`, `StoneRim`, `HaligtreeRoots`, `PetalBeds`.
  - `aeonia.glb` (origin at base, ~1 unit normalized scale for blooming animation, < 350 KB) with named groups: `AeoniaCore`, `InnerPetals`, `OuterPetals`.

- [ ] **Step 1: Extend `models.test.mjs` with failing assertions for `arena.glb`, `aeonia.glb`, and total payload budget**

Add assertions verifying `arena.glb` (< 850 KB, required nodes), `aeonia.glb` (< 350 KB, required nodes), and total size of all 4 `.glb` files < 2.2 MB.

- [ ] **Step 2: Run test to verify new assertions fail**

Run (in `websites/portfolio`): `node --test boss/tests/models.test.mjs`
Expected: FAIL (missing `arena.glb` and `aeonia.glb`).

- [ ] **Step 3: Author & visually verify `arena.glb` and `aeonia.glb` in Blender**

Using `blender_blender`:
1. Model `arena.glb`: sunken circular submerged stone floor (`ArenaFloor`, radius 22m at `y = -0.06` so Three.js shallow reflective water sits at `y = 0`), weathered carved stone ring border with broken monolith slabs & perimeter columns (`StoneRim`), dramatic towering gnarled **Haligtree root arches** curving up from the back alcove (`z = -18m`) and overhead around the chamber (`HaligtreeRoots`), and subtle sculpted amber/crimson petal mounds along the dry perimeter edges (`PetalBeds`). Render and visually verify via `read_file`, save `arena.blend`, export `arena.glb`.
2. Model `aeonia.glb`: sculptural multi-tier **Scarlet Aeonia** lotus blossom (`AeoniaCore` glowing golden-crimson stamen cluster, `InnerPetals` cupping upward, `OuterPetals` sweeping outward with curved crimson-gold shading). Render and visually verify via `read_file`, save `aeonia.blend`, export `aeonia.glb`.

- [ ] **Step 4: Run model contract test**

Run (in `websites/portfolio`): `node --test boss/tests/models.test.mjs`
Expected: All assertions PASS and total `.glb` payload is under 2.2 MB.

---

### Task 4: Pure Combat, Abilities, Status Procs & 2-Phase State Machine (`combat-state.js`)

**Files:**
- Create: `websites/portfolio/boss/src/combat-state.js`
- Create: `websites/portfolio/boss/tests/combat-state.test.mjs`

**Interfaces:**
- Produces `createCombatState()` returning state + pure transition functions:
  - `resetFight(state)` — resets player (HP 1000/1000, Stamina 100/100, 5 Crimson Flasks, 0 Scarlet Rot, all cooldowns 0) and Malenia back to Phase 1 (HP 2400/2400, Poise 0/100, Phase 1 *Blade of Miquella*).
  - `tryUseFlask(state)` -> `{ ok, reason? }` (requires `flasks > 0`, idle/move state; consumes 1 charge, heals +450 HP clamped to max, enters `HEAL` state for 0.75s).
  - `tryUseAbility(state, abilityId)` -> `{ ok, reason?, ability? }` for `"corpse_piler"` (6s CD, 28 stamina), `"chilling_mist"` (9s CD, 24 stamina), `"bloodhound_step"` (5s CD, 18 stamina, 0.48s i-frames).
  - `tryLightAttack(state)` / `tryRoll(state)` -> `{ ok, reason? }`.
  - `applyHitToBoss(state, { damage, poise, bleed, frost })` -> `{ damageDealt, bleedProc, frostProc, poiseBreak, phaseTransitionTriggered, victory }`.
  - `applyHitToPlayer(state, { damage, rotBuildup, lifestealRatio })` -> `{ hit, blockedByIFrames, damageTaken, bossHealed, rotProcced, playerDied }`.
  - `tickCombat(state, dt, { inRotPuddle })` -> updates cooldowns, stamina regen, chill slow timer, Scarlet Rot buildup/DoT/decay, Phase 1 -> Phase 2 4.0s transition completion (refilling boss to 80% of Phase 2 max = 1760/2200 HP), and trailing boss HP bar decay.

- [ ] **Step 1: Write failing unit tests covering core mechanics + all Review Focus edge cases**

Create `websites/portfolio/boss/tests/combat-state.test.mjs` testing:
1. Flask heal consumes 1 of 5 charges, restores +450 HP clamped to max, rejects when at 0 charges or while already rolling/healing (Review Focus #2).
2. Each of the 3 abilities (`corpse_piler`, `chilling_mist`, `bloodhound_step`) respects stamina cost, cooldown timer, and rejects activation during active roll/heal/cooldown without consuming stamina (Review Focus #2).
3. Bleed (`>= 100`) and Frostbite (`>= 100`) trigger burst bonus damage, reset meter (with escalating resistance), and Frostbite applies temporary chill slow to Malenia.
4. Reaching 0 HP in Phase 1 triggers `PHASE_TRANSITION` (4.0s), makes player invulnerable to any stale Phase 1 hitboxes during transition (Review Focus #1), and completes into Phase 2 at 80% HP (`1760/2200`) with `phase === 2` and `+25%` damage multiplier.
5. Malenia lifesteal heals on player hit, clamps to current phase max HP, and never heals when `boss.hp <= 0` or during `PHASE_TRANSITION` (Review Focus #4).
6. Standing in Scarlet Rot puddle builds rot to 100 -> applies Scarlet Rot DoT; leaving puddle decays rot buildup safely (never negative) and caps cleanly.
7. Player death in Phase 2 followed by `resetFight(state)` (even called twice rapidly) cleanly restores Phase 1, 5 flasks, 0 cooldowns, 0 rot, full HP (Review Focus #3).

- [ ] **Step 2: Run test to verify it fails**

Run (in `websites/portfolio`): `node --test boss/tests/combat-state.test.mjs`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `websites/portfolio/boss/src/combat-state.js`**

Implement all exported pure constants (`ABILITY_DEFS`, `PHASE_CONFIG`) and functions (`createCombatState`, `resetFight`, `tryUseFlask`, `tryUseAbility`, `tryLightAttack`, `tryRoll`, `applyHitToBoss`, `applyHitToPlayer`, `tickCombat`) with clean JSDoc types and zero browser/DOM globals.

- [ ] **Step 4: Run test suite**

Run (in `websites/portfolio`): `node --test boss/tests/combat-state.test.mjs`
Expected: All unit tests PASS.

---

### Task 5: 3D Scene, Reflective Water, Pose Animator & VFX (`scene.js`, `animator.js`, `vfx.js`)

**Files:**
- Create: `websites/portfolio/boss/src/scene.js`
- Create: `websites/portfolio/boss/src/animator.js`
- Create: `websites/portfolio/boss/src/vfx.js`

**Interfaces:**
- `scene.js` exports `initScene(canvas)` -> `Promise<{ renderer, scene, camera, arena, heroRig, maleniaRig, aeoniaMesh, setPhaseMood(t), addWaterRipple(x, z, strength), updateScene(dt, elapsed), resize() }>`.
- `animator.js` exports `updateHeroPose(heroRig, animState, dt)` and `updateMaleniaPose(maleniaRig, animState, dt)` driving smooth spring/lerp rotations on the named Blender pivot nodes (`JarHead`, `ArmR`, `ArmL`, `Torso`, `LegL`, `LegR`, `WingsGroup`, `Cape`, `Katana`).
- `vfx.js` exports `createVfxSystem(scene, aeoniaMesh)` returning `{ spawnSlashRibbon(opts), spawnTelegraphRing(opts), spawnTelegraphLine(opts), spawnHitSparks(pos, color, count), spawnStatusBurst(pos, type), spawnLifestealArc(from, to), spawnFrostCone(origin, dir), spawnBloodhoundAfterimage(pos, yaw), triggerAeoniaBloom(pos, duration), spawnPhantomClone(startPos, targetPos, delay), clearAll(), update(dt) }`.

- [ ] **Step 1: Implement `websites/portfolio/boss/src/scene.js`**

Set up Three.js `WebGLRenderer` (ACESFilmicToneMapping, soft shadows, DPR capped at `2`), exponential Haligtree fog, Phase 1 golden-amber dusk -> Phase 2 crimson rot lighting rig (`setPhaseMood(0..1)` smoothly lerps fog, hemisphere, key directional, rim spotlight, and water tint), custom shallow-water `ShaderMaterial` floor plane (`y = 0`) with 8 expanding ring-ripple uniforms (`addWaterRipple`), and `GLTFLoader` loading `./models/{arena,hero,malenia,aeonia}.glb` and extracting the named pivot map for each rig (hiding `WingsGroup` initially in Phase 1).

- [ ] **Step 2: Implement `websites/portfolio/boss/src/animator.js`**

Build clean hierarchical pose keyframing for:
- **Let Me Solo Her:** combat idle stance (dual katanas poised), directional sprint, 360° tuck dodge roll, Bloodhound's Step shadow lean, 3-hit alternating/cross dual-katana swings, Corpse Piler wide double-sweep, Chilling Mist low sweep, Crimson Flask drink pose, stagger & kneel death.
- **Malenia:** calm ominous stalk, lateral quickstep, triple slash chain, crouch-glint impale thrust, upward sweep & delayed slam, Waterfowl Dance aerial hover + spinning tornado flurries, stagger knee-drop, Phase 2 wing unfurl + breathing wing flap, Scarlet Aeonia mid-air lotus curl + divebomb, Phantom Spirits command hover, and defeat collapse.

- [ ] **Step 3: Implement `websites/portfolio/boss/src/vfx.js`**

Implement pooled, GC-friendly visual effects:
- Instanced drifting Haligtree petals (amber gold in Phase 1 -> glowing crimson scarlet in Phase 2, rising vortex during Phase Transition).
- Curved glowing slash ribbon arcs (silver steel, Rivers of Blood crimson twin-wave, frost cyan mist cone, scarlet rot trails).
- Crisp additive ground telegraphs (expanding danger rings for Waterfowl domes / Scarlet Aeonia / slam shockwaves, glowing lanes for Impale Thrust & Phantom Spirits).
- Crimson lifesteal energy stream, Bleed blood-splatter burst, Frostbite crystalline shatter burst, Bloodhound's Step translucent dark-gold shadow clones, blooming `aeonia.glb` with lingering bubbling Scarlet Rot puddle decal, and Phase 2 glowing translucent Phantom Spirit silhouettes.

- [ ] **Step 4: Verify clean esbuild bundle**

Run (in `websites/portfolio`): `npm run build`
Expected: Zero bundling errors.

---

### Task 6: Boss AI Choreography, Camera, Web Audio, HUD & Full Game Loop (`malenia-ai.js`, `audio.js`, `hud.js`, `main.js`, `index.html`, `styles.css`)

**Files:**
- Create: `websites/portfolio/boss/src/malenia-ai.js`
- Create: `websites/portfolio/boss/src/audio.js`
- Create: `websites/portfolio/boss/src/hud.js`
- Modify: `websites/portfolio/boss/src/main.js`
- Modify: `websites/portfolio/boss/index.html`
- Modify: `websites/portfolio/boss/styles.css`

**Interfaces:**
- `malenia-ai.js` exports `createMaleniaAI()` -> `{ reset(), update(dt, ctx) }` executing the full Phase 1 (*Stalk/Sidestep*, *Triple Slash*, *Impale Thrust*, *Upward Sweep & Delayed Slam*, *Waterfowl Dance* below 75% HP) and Phase 2 (*Scarlet Aeonia* opener + periodic, *Winged Dive Slam*, *Relentless Rot Combo*, *Phantom Spirits* below 60% HP, *Rot Waterfowl Dance*) movesets, emitting hit checks, ground telegraphs, water ripples, VFX, and audio cues.
- `audio.js` exports `createAudioEngine()` -> `{ unlock(), toggleMute(), isMuted(), setPhase(1 | 2), play(cueName) }` (pure Web Audio API, gracefully no-ops if unavailable, Review Focus #5).
- `hud.js` exports `createHud(rootEl, callbacks)` -> `{ render(state, aiInfo), showOverlay(mode, stats?), hideOverlay(), flashBanner(text, tone), setMuted(muted), showStatusProc(label) }`.

- [ ] **Step 1: Implement `websites/portfolio/boss/src/audio.js`**

Synthesize dark ambient Haligtree pad (warm D-minor drone in Phase 1 -> dissonant crimson harmonic swell in Phase 2), crisp katana whooshes, metallic clangs, Waterfowl Dance high-pitched steel chime telegraph + rapid shredding bursts, Corpse Piler blood-slash roar, Chilling Mist crystalline crackle, Bloodhound's Step smoky blink, Bleed/Frostbite deep burst, Scarlet Aeonia sub-bass bloom, Crimson Flask chime, and `YOU DIED` / `DEMIGOD FELLED` low bell tolls. Ensure `toggleMute()` mutes master gain immediately and `unlock()` handles locked/missing AudioContext safely.

- [ ] **Step 2: Implement `websites/portfolio/boss/src/malenia-ai.js`**

Choreograph every Phase 1 and Phase 2 attack with explicit phases (`WINDUP` -> `ACTIVE` -> `RECOVERY`), distance-aware selection, chill-slow scaling when Frostbitten, Waterfowl Dance 3-flurry dome tracking with fair dodge timing, Phase 1 -> Phase 2 4.0s dramatic transformation sequence (`"Wait..."` -> wing burst -> immediate Scarlet Aeonia), Scarlet Rot puddle tracking, and Phantom Spirit sequential clone lunges.

- [ ] **Step 3: Implement `websites/portfolio/boss/src/hud.js`, `index.html`, and `styles.css`**

Build the dark-fantasy Elden Ring HUD:
- Pre-fight **Fog Gate overlay** over live orbiting 3D camera (`MALENIA, BLADE OF MIQUELLA`, `ENTER THE FOG` button, compact controls + ability summary).
- Top-left: Player HP (crimson), Stamina (emerald), conditional Scarlet Rot meter.
- Bottom-left: **4-Slot Ability & Potion Dock** (`[R/1] Crimson Flask ×5`, `[RMB/2] Corpse Piler`, `[E/3] Chilling Mist`, `[F/4] Bloodhound's Step`) with custom crisp SVG icons, charge count badge, live cooldown fill overlay + numeric countdown, and ready-flash border.
- Bottom-center: Boss name (*Malenia, Blade of Miquella* -> *Malenia, Goddess of Rot*), deep crimson HP bar with trailing yellow damage drain & recent hit damage readout, plus floating Bleed / Frostbite / Stagger callout badges.
- Top-right: `←` return to `/` link + `M` audio mute toggle.
- Full-screen `YOU DIED` (single-click / `Enter` `TRY AGAIN` -> resets to Phase 1) and `DEMIGOD FELLED` (shows clear time, flasks used, hits taken + `FIGHT AGAIN` / `RETURN HOME`).
- Compact non-blocking mobile/touch notice if viewport is narrow/touch-only.

- [ ] **Step 4: Wire full game loop, input buffering, lock-on camera & combat in `websites/portfolio/boss/src/main.js`**

Connect `initScene`, `createCombatState`, `createMaleniaAI`, `createVfxSystem`, `createAudioEngine`, `createHud`, and `animator.js`:
- Camera: smooth over-the-shoulder lock-on framing Let Me Solo Her & Malenia, automatic zoom-out & upward pitch during Waterfowl Dance / Scarlet Aeonia / Phantom Spirits, hitstop (40–75ms), directional camera shake, and circular arena boundary clamp (`radius <= 20.2m`).
- Controls: `WASD` movement, `Space`/`Shift` roll, `LMB`/`J` light combo, `R`/`1` Crimson Flask, `RMB`/`2` Corpse Piler, `E`/`3` Chilling Mist, `F`/`4` Bloodhound's Step, `M` mute, `Enter` retry on death/victory, with 150ms input buffering.
- Ensure `resetAll()` idempotently cancels any active transition/puddles/clones/hitstop and resets everything cleanly to Phase 1 (Review Focus #3).

- [ ] **Step 5: Run full build and all automated tests**

Run (in `websites/portfolio`): `npm run build; if ($?) { npm run test:boss }`
Expected: Clean `site/boss/game.js` bundle, total `/boss/` payload under ~2.5 MB, and all tests PASS.

---

### Task 7: Live Browser Playtest & Visual Verification

**Files:**
- Verify: `http://localhost:3005/` -> `http://localhost:3005/boss/`

- [ ] **Step 1: Start local server and inspect in live browser**

Start `npm start` (`local-server.js` at `http://localhost:3005`) as a background daemon and use the `browser` subagent to verify:
1. Landing page `/` displays the clean bottom-bar `boss` link without breaking the 320px minimal layout.
2. Clicking `boss` opens `/boss/` with zero console errors, zero CSP violations, and zero 404s.
3. Fog Gate renders live 3D Haligtree chamber with Malenia & Let Me Solo Her clearly visible; capture screenshot.
4. Clicking `ENTER THE FOG` starts Phase 1; test movement (`WASD`), light combo (`J`), **Corpse Piler** (`2`), **Chilling Mist** (`3`), **Bloodhound's Step** (`4`), **Crimson Flask** (`R`), and capture active combat screenshot showing HUD + 4-slot Ability Dock + VFX.
5. Verify Phase 2 transition (`Malenia, Goddess of Rot` wings + crimson lighting + Scarlet Aeonia bloom) and defeat -> `YOU DIED` -> `TRY AGAIN` resetting cleanly to Phase 1 (verify via runtime check / test hook if needed, without shipping debug cheats in default HUD).
6. Stop the local server cleanly after verification.
