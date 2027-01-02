# Malenia Bossfight ("Let Me Solo Her") — Design Specification

Date: 2027-01-02
Target repos: `websites/portfolio` (`LukaG712/Portfolio`) and `websites/main` (`LukaG712/landing-page`)

---

## 1. Intent & Why

Luka wants visitors who land on `gosseye.dev` to immediately realize he is not boring and can engineer a genuinely impressive, atmospheric, playable 3D game straight in the browser.

The centerpiece is a faithful browser recreation of the iconic **Malenia** bossfight from *Elden Ring*, with the player cast as the legendary **"Let Me Solo Her"**—weathered clay jar helmet with twin side ring handles, lean shirtless barefoot physique in a simple loincloth, dual-wielding a steel **Cold Uchigatana** (right hand) and blood-stained **Rivers of Blood** (left hand) with twin scabbards at the left hip.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Immediate visual "wow" factor:** Stylized dark-fantasy 3D in Three.js with custom Blender-modeled `.glb` meshes—a water-logged circular **Haligtree Roots** boss chamber, a towering articulated Malenia, a sculpted "Let Me Solo Her" player character, and a blooming **Scarlet Aeonia** lotus.
- **Faithful, escalating 2-phase Malenia encounter:**
  - **Phase 1 — *Malenia, Blade of Miquella*:** Measured stalk-and-dash neutral, swift katana combos, lunging impale thrust, upward slash + delayed slam, **lifesteal on hit**, poise/stagger break window, and her signature **Waterfowl Dance** aerial multi-flurry.
  - **Phase 2 — *Malenia, Goddess of Rot*:** Dramatic in-engine transformation at 0 HP (amber dusk shifts to crimson rot abyss, giant scarlet butterfly wings unfurl), opening immediately with **Scarlet Aeonia** divebomb + blooming giant rot lotus + lingering Scarlet Rot puddle, higher speed and damage, **Phantom Spirit** spectral clone lunges, and rot-trailed Waterfowl Dance.
- **Authentic "Let Me Solo Her" dual-katana combat:** Responsive third-person lock-on camera, dual-katana light combo, **Corpse Piler / Blood-Frost Cross Slash** heavy attack building **Hemorrhage (Bleed)** and **Frostbite** status procs, crisp i-frame dodge roll, Crimson Flask healing, hitstop, camera shake, and procedural Web Audio SFX + adaptive dark synth drone.
- **True Elden Ring stakes:** Dying in Phase 1 *or* Phase 2 displays `YOU DIED` and resets the entire fight back to Phase 1.
- **Clean landing-page entry:** Triggered subtly from the bottom bar (`footer.social-links`) of `gosseye.dev/` (`websites/main/index.html` and mirrored `websites/portfolio/landing/index.html`), routing to `/boss/`.

### Non-Goals
- Photorealistic AAA PBR textures, baked motion-captured skeletal animation clips, multiplayer co-op, character leveling/menus, or full mobile-first virtual-controller parity (desktop mouse+keyboard is primary; touch devices receive a clean fallback notice or minimal controls without compromising desktop feel).
- External CDN scripts, remote audio assets, or third-party asset hosting.

### Anti-Goals
- Placeholder primitive-box characters or untextured gray geometry.
- Unreadable or unfair attacks (e.g., Waterfowl Dance or Scarlet Aeonia without clear visual glint + audio windup + ground telegraphing, or broken/unsynced hitboxes).
- Cluttering the minimalist 320px landing page (`gosseye.dev/`) or regressing its instant load time.
- Exceeding browser-friendly load times or breaking `gosseye.dev`'s strict Content Security Policy.

---

## 3. Constraints

- **Strict CSP (`websites/portfolio/vercel.json`):** `default-src 'self'; script-src 'self'; connect-src 'self'`. Zero CDN imports. Three.js, `GLTFLoader`, and all game modules must be bundled statically into `site/boss/` using `esbuild` during `npm run build`.
- **Landing page mirroring:** `websites/main/index.html` and `websites/portfolio/landing/index.html` must stay in sync.
- **Local dev & static build parity:** Both `npm run build` (`build-static.js` -> `site/boss/`) and `npm start` (`local-server.js`, adding `.glb` MIME type and `/boss/` routing) must serve the game cleanly.
- **Browser performance budget:** Target smooth 60 FPS on modern laptop integrated GPUs (`devicePixelRatio` capped at `2`), total bundled JS + `.glb` assets targeted under ~2.5 MB, procedural Web Audio API (zero `.mp3`/`.wav` bloat).

---

## 4. Approaches Considered & Chosen

1. **Third-Person Dark-Fantasy Stylized 3D with Blender `.glb` Models (Selected):** Custom stylized low/mid-poly Blender meshes rendered in Three.js with moody golden-amber -> crimson dark-fantasy lighting, subtle rim highlights, shallow reflective Haligtree water ripples, additive slash ribbons, and hierarchical procedural pose animation. Chosen for maximum "jaw-dropping browser game" impact and faithfulness to Elden Ring's atmosphere and scale.
2. **Third-Person Inked Cel-Shaded (Bao To Comic Style):** Same gameplay and Blender meshes, but flat-stepped comic shading with thick inverted-hull black outlines and hand-drawn SVG HUD. Rejected because it would feel like a visual clone of `baothiento.com` rather than evoking Elden Ring's dark-fantasy weight.
3. **Isometric / High-Angle 2.5D Arena:** Fixed tilted overhead camera like *Hades*. Rejected because it sacrifices the cinematic scale of looking up at Malenia hovering before Waterfowl Dance or blooming into the Goddess of Rot.

---

## 5. Detailed Design

### 5.1 Entry Point & Page Flow
- **Landing Page Bottom Bar:** Add `<a href="/boss/">boss</a>` inside `<footer class="social-links">` in both `websites/main/index.html` and `websites/portfolio/landing/index.html` alongside `gh`, `email`, `cv (en)`, and `cv (nl)`.
- **Pre-Fight Fog Gate (`/boss/`):**
  - Full-viewport WebGL canvas renders the live Haligtree Roots chamber immediately, with a slow atmospheric camera orbit showing Malenia waiting beneath the towering roots and Let Me Solo Her standing across the shallow water.
  - Minimalist dark-gold title overlay (`MALENIA, BLADE OF MIQUELLA` + `ENTER THE FOG` button + compact keybind legend). Clicking `ENTER THE FOG` unlocks Web Audio, smoothly swoops the camera into third-person lock-on behind the hero, and begins Phase 1.
  - Top-right minimal `←` (leave back to `/`) and audio mute (`M`) controls remain accessible throughout.

### 5.2 Blender 3D Asset Pipeline & Articulation
All 3D models are authored in Blender (connected via Blender Lab MCP), visually verified via renders, and exported as binary `.glb` files to `websites/portfolio/boss/models/`. Source `.blend` files are saved under `websites/portfolio/boss/blender/` (not copied into `site/`).

All character assets use real-world meters, origin at feet `(0, 0, 0)`, forward along `+Z`, with cleanly named hierarchical pivot nodes so the JS animation engine can drive snappy Soulsborne windups, hitstop holds, and attack blends:

1. **`malenia.glb` (~8k–15k tris, ~2.55m tall):**
   - Hierarchy: `Root` -> `Pelvis` -> `Torso` -> (`Head` with winged bronze-gold Valkyrie helm covering eyes + flowing crimson hair, `Cape`, `ArmL` draped dark-gold sleeve, `ArmR` golden prosthetic arm -> `HandR` -> `Katana` long curved Hand of Malenia blade, `WingsGroup` containing layered emissive-veined scarlet butterfly wings hidden in Phase 1 and unfurled in Phase 2), plus `LegL` / `LegR` (prosthetic right leg + boots/greaves).
2. **`hero.glb` (~5k–10k tris, ~1.78m tall — "Let Me Solo Her"):**
   - Hierarchy: `Root` -> `Pelvis` (simple loincloth + `Scabbards` twin black scabbards slung on left hip) -> `Torso` (lean sculpted shirtless torso) -> (`JarHead` weathered ceramic jar pot with twin side ring handles and rim collar, `ArmR` -> `Uchigatana` gleaming steel katana, `ArmL` -> `RiversOfBlood` curved dark-crimson blood-stained katana), plus barefoot `LegL` / `LegR`.
3. **`arena.glb` (~6k–12k tris, radius ~22m):**
   - Sunken circular stone Haligtree Roots chamber: weathered carved stone perimeter rim, towering gnarled arching roots framing the rear alcove and curving overhead, cracked stone outer ledge, and ambient fallen petal beds. (The central shallow reflective water pool is rendered in Three.js with an animated ripple/reflection shader plane sitting slightly above the submerged stone floor.)
4. **`aeonia.glb` (~3k–5k tris):**
   - Layered sculptural **Scarlet Aeonia** lotus blossom (radiant inner core + overlapping curved crimson/gold-veined petals) spawned and animated during Phase 2's divebomb bloom.

### 5.3 Camera, Controls, Player Abilities & Combat Feel
- **Controls (Desktop Primary):**
  - `W A S D`: Move relative to lock-on camera
  - `Space` or `Shift`: Directional dodge roll (generous-but-fair i-frames, stamina cost, roll-buffer support)
  - `Left Click` or `J`: Dual-katana light attack (3-hit alternating Uchigatana + Rivers of Blood + twin-cross combo)
  - `R` or `1`: **Crimson Tear Flask** (5 healing potion charges per run — restores ~45% HP with golden-amber glow & brief slow-walk drink window)
  - `Right Click` or `2`: **Ability 1 — Corpse Piler** (Rivers of Blood Ash of War, ~6s cooldown + stamina — launches an extended twin crimson blood-arc slash wave with heavy **Hemorrhage/Bleed** buildup and high poise damage)
  - `E` or `3`: **Ability 2 — Chilling Mist** (Cold Uchigatana Ash of War, ~9s cooldown + stamina — sweeps a fan of pale-blue frost mist & ice shards across the arena floor, spiking **Frostbite** buildup and briefly slowing Malenia)
  - `F` or `4`: **Ability 3 — Bloodhound's Step** (~5s cooldown + stamina — shadow-blur phantom blink-dash with extended invulnerability & distance, built for escaping Waterfowl Dance and Scarlet Aeonia)
  - `M`: Toggle audio mute; `Esc`: Pause / return prompt
- **Ability & Potion HUD Dock:** Compact bottom-left Soulsborne quick-slot bar showing the 4 slots (`[R/1] Flask ×5`, `[RMB/2] Corpse Piler`, `[E/3] Chilling Mist`, `[F/4] Bloodhound Step`) with crisp SVG icons, live cooldown sweep overlays, charge count, and ready glow pulses.
- **Camera:** Third-person over-the-shoulder lock-on tracking Malenia, with smooth spring follow, automatic slight pull-back & upward tilt during aerial moves (Waterfowl Dance, Scarlet Aeonia, Phantom Spirits) so she stays clearly visible, plus directional micro-shake on impacts.
- **Game Feel:**
  - Input buffering (~150ms) for dodge and attack chains so combat feels crisp, never sticky.
  - Hitstop (40–75ms brief time-dilation freeze) on heavy strikes, Bleed/Frostbite procs, and poise breaks.
  - **Status Procs (Let Me Solo Her signature):** Right-hand Cold Uchigatana builds **Frostbite**; left-hand Rivers of Blood builds **Hemorrhage (Bleed)**. Reaching threshold triggers a burst VFX (crimson blood-splash or ice-shard shatter), bonus chunk damage, and brief stagger.

### 5.4 Boss AI, Phases & Escalation
- **Phase 1 — *Malenia, Blade of Miquella* (100% -> 0% HP):**
  - *Stalk & Quick-Step:* Ominous slow walk interrupted by rapid lateral dashes to close distance or punish healing.
  - *Triple Katana Slash:* Fast horizontal/diagonal 3-hit chain with silver slash ribbons.
  - *Lunging Impale Thrust:* Low crouch + sharp metallic glint + audio chime -> high-speed forward lunge (punishable if dodged laterally).
  - *Upward Sweep -> Delayed Slam:* Rising slash into a deliberate delayed overhead chop (classic Souls roll-catch rhythm).
  - *Waterfowl Dance* (unlocked below 75% HP, cooldown-gated): Leaps ~4.5m high, hovers ~0.9s with bright silver-gold aura & steel chime telegraph -> **3 chained omnidirectional slash-dome dashes** (1st long barrage, 2nd medium gap-closer, 3rd spin-over + delayed burst ring).
  - *Lifesteal:* Any hit that lands on the player siphons a small chunk of HP back into Malenia's bar with a visible crimson energy arc.
  - *Poise Break:* Sustained combos / Bleed & Frostbite procs break her stance into a ~2.2s stagger window for heavy punish.
- **Phase 1 -> Phase 2 Transition (~4.0s scripted sequence, player invulnerable):**
  - At 0 HP in Phase 1, Malenia drops to one knee (`"Wait..."`), petals and scarlet embers swirl upward, directional + hemisphere lighting transitions from warm golden-amber dusk to deep crimson rot-abyss, her `WingsGroup` scarlet butterfly wings unfurl dramatically, the boss bar refills to 80% HP under **`MALENIA, GODDESS OF ROT`**, and she immediately launches into **Scarlet Aeonia**.
- **Phase 2 — *Malenia, Goddess of Rot* (80% -> 0% HP, higher aggression & +25% damage):**
  - *Scarlet Aeonia* (guaranteed opener + periodic below 45% HP): Hovers aloft in a glowing crimson sphere -> meteoric divebomb onto the player -> massive impact shockwave + `aeonia.glb` giant lotus blooms for ~4.5s, creating an expanding **Scarlet Rot puddle** (deals damage-over-time and fills the player's Scarlet Rot meter if inside). After the flower fades, brief recovery window for melee punish.
  - *Winged Dive Slam:* Rapid aerial dash slam releasing an expanding crimson ground-shockwave ring.
  - *Relentless Rot Combo:* Faster 4-hit katana sequence with scarlet-ember ribbons and shorter recovery.
  - *Phantom Spirits* (below 60% HP): Rises high and summons 4–5 translucent glowing scarlet clones that lunge down sequentially along telegraphed ground lines before Malenia dives in for the final thrust.
  - *Rot Waterfowl Dance:* Faster windup with crimson-gold domes and swirling rot sparks.
- **Defeat & Victory States:**
  - **Player 0 HP (in either Phase 1 or Phase 2):** Slow-mo desaturation, `YOU DIED` crimson-gold Elden Ring banner, single-click / `Enter` `TRY AGAIN` button that **resets cleanly back to Phase 1** (full HP, 5 flasks, Phase 1 lighting & Malenia Blade of Miquella).
  - **Phase 2 0 HP:** Dramatic scarlet petal dissolve, `DEMIGOD FELLED` golden banner displaying attempt stats (clear time, flasks remaining, hits taken), plus `FIGHT AGAIN` and `RETURN HOME` buttons.

### 5.5 VFX, HUD & Procedural Web Audio
- **VFX:** Reflective water floor with dynamic circular ripple rings under footsteps/slams; glowing floor telegraph rings/corridors for Waterfowl, Aeonia, and Phantom Spirits; procedural mesh slash ribbons (steel silver, Rivers of Blood crimson, Frost pale-blue, Scarlet Rot magenta-red); instanced drifting Haligtree petals + hit sparks.
- **HUD:** Minimalist Elden Ring aesthetic using the site's clean typography + subtle gold hairlines:
  - Top-left: Crimson Player HP bar, Emerald Stamina bar, conditional Scarlet Rot buildup bar.
  - Bottom-left: 4-slot Soulsborne **Ability & Potion Dock** (`[R/1] Crimson Flask ×5`, `[RMB/2] Corpse Piler`, `[E/3] Chilling Mist`, `[F/4] Bloodhound's Step`) with SVG icons, charge counter, and live cooldown sweep overlays.
  - Bottom-center: Boss title + deep crimson HP bar with trailing golden-yellow damage-drain bar and hit-damage readout.
  - Subtle auto-fading control hints on first run; minimal top-right `←` Exit and `M` Mute buttons.
- **Procedural Audio (`audio.js`):** Pure Web Audio API (no external audio files) synthesizing ambient Haligtree drone (darkens/intensifies in Phase 2), katana whooshes, metallic impact clangs, Waterfowl steel-shredding chimes & flurry noise sweeps, Bleed/Frostbite proc booms, Scarlet Aeonia sub-bass bloom, Crimson Flask chime, and `YOU DIED` / `DEMIGOD FELLED` resonant tolls.

### 5.6 Build, File Layout & Routing Integration
- **Source layout (`websites/portfolio/boss/`):**
  - `blender/` — `.blend` source files (kept in repo for reproducibility, excluded from `site/`).
  - `models/` — exported `.glb` binaries (`malenia.glb`, `hero.glb`, `arena.glb`, `aeonia.glb`).
  - `src/` — modular ES modules (`main.js`, `scene.js`, `player.js`, `malenia.js`, `combat.js`, `vfx.js`, `audio.js`, `hud.js`, `animator.js`).
  - `index.html`, `styles.css`.
- **Bundling & Dependencies:**
  - Add `three` to `websites/portfolio/package.json` (`devDependencies`, statically bundled at build time).
  - Update `websites/portfolio/build-static.js` to bundle `boss/src/main.js` -> `site/boss/game.js` via `esbuild` (format `esm` or `iife`, minified, `target: "es2020"`), copy `boss/index.html`, `boss/styles.css`, and `boss/models/*.glb` to `site/boss/`, and verify all outputs exist.
- **Local Server & Vercel Config:**
  - `websites/portfolio/local-server.js`: add `.glb` (`model/gltf-binary`), `.gltf`, `.bin` MIME types; redirect `/boss` -> `/boss/`; ensure `/boss/` serves cleanly both with and without a prior `site/` build (or clearly build `site/` before previewing).
  - `websites/portfolio/vercel.json`: add `{ "source": "/boss", "destination": "/boss/", "permanent": true }` redirect and immutable cache header for `/boss/models/:path*`.

---

## 6. Left to the Builder
- Exact numeric balancing (HP pools, stamina regeneration, i-frame millisecond windows, attack cooldowns, Bleed/Frostbite thresholds) tuned through live browser playtesting so the fight feels genuinely challenging like Elden Ring while remaining beatable and fun for visitors.
- Exact polycount distribution and material roughness/metalness values within the stated triangle and ~2.5 MB asset budgets.
- Procedural pose keyframe curves and Web Audio synthesis filter/oscillator parameters.
- Graceful touch/small-screen fallback behavior (e.g., compact "best played with keyboard & mouse" notice or minimal overlay).
