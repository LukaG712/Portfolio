import { ABILITY_DEFS, DEFLECT_CONFIG } from "./combat-state.js";

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function createHud(rootEl, callbacks) {
  rootEl.innerHTML = `
    <div class="tp-letterbox tp-letterbox-top" aria-hidden="true"></div>
    <div class="tp-letterbox tp-letterbox-bottom" aria-hidden="true"></div>

    <div class="hud-top-right">
      <a href="/" class="hud-icon-btn" title="Return to home" aria-label="Return to home">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
        <span>leave</span>
      </a>
      <button type="button" class="hud-icon-btn" id="hud-zlock-btn" title="Toggle Z-Target Lock-On (Tab or C)" aria-label="Toggle Z-Target Lock-On">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 15 8 9 8 12 3"/><polygon points="12 21 15 16 9 16 12 21"/><circle cx="12" cy="12" r="2.2"/></svg>
        <span id="hud-zlock-label">Z-Lock</span>
      </button>
      <button type="button" class="hud-icon-btn" id="hud-mute-btn" title="Toggle audio (M)" aria-label="Toggle audio">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" id="hud-mute-icon">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
        </svg>
        <span id="hud-mute-label">sound</span>
      </button>
    </div>

    <div class="hud-vitals" id="hud-vitals" hidden>
      <div class="vital-row">
        <span class="vital-tag">HP</span>
        <div class="bar-track bar-hp"><div class="bar-fill" id="player-hp-fill"></div></div>
      </div>
      <div class="vital-row">
        <span class="vital-tag">ST</span>
        <div class="bar-track bar-stamina"><div class="bar-fill" id="player-stamina-fill"></div></div>
      </div>
      <div class="vital-row rot-row" id="player-rot-row" hidden>
        <span class="vital-tag rot-tag">ROT</span>
        <div class="bar-track bar-rot"><div class="bar-fill" id="player-rot-fill"></div></div>
      </div>
    </div>

    <div class="hud-abilities" id="hud-abilities" hidden>
      <button type="button" class="ability-slot slot-flask" data-action="flask" title="Crimson Tear Flask (R or 1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 3h6"/><path d="M10 3v5l-4.5 7.2A3 3 0 0 0 8 20h8a3 3 0 0 0 2.5-4.8L14 8V3"/><path d="M7.5 14h9" stroke="#ff5b42"/></svg>
        <span class="slot-key">R · 1</span>
        <span class="slot-name">Flask</span>
        <span class="slot-badge" id="flask-count">5</span>
      </button>

      <button type="button" class="ability-slot slot-blood" data-action="corpse_piler" title="Corpse Piler — Rivers of Blood (RMB or 2)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 20 19 5"/><path d="M7 9c4-3 9-3 12 0" stroke="#ff3828"/><path d="M5 14c5-3 10-3 14 1" stroke="#ff3828"/></svg>
        <span class="slot-key">RMB · 2</span>
        <span class="slot-name">Corpse Piler</span>
        <div class="slot-cd-veil" id="cd-veil-corpse_piler"></div>
        <span class="slot-cd-text" id="cd-text-corpse_piler"></span>
      </button>

      <button type="button" class="ability-slot slot-frost" data-action="chilling_mist" title="Chilling Mist — Cold Uchigatana (E or 3)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2v20"/><path d="m4.93 7.5 14.14 9"/><path d="m19.07 7.5-14.14 9"/><circle cx="12" cy="12" r="2.5" stroke="#8be8ff"/></svg>
        <span class="slot-key">E · 3</span>
        <span class="slot-name">Chilling Mist</span>
        <div class="slot-cd-veil" id="cd-veil-chilling_mist"></div>
        <span class="slot-cd-text" id="cd-text-chilling_mist"></span>
      </button>

      <button type="button" class="ability-slot slot-step" data-action="bloodhound_step" title="Bloodhound's Step — Phantom Dash (F or 4)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12h11"/><path d="m11 6 6 6-6 6"/><path d="M18 6l3 6-3 6" stroke="#f0be67"/></svg>
        <span class="slot-key">F · 4</span>
        <span class="slot-name">B. Step</span>
        <div class="slot-cd-veil" id="cd-veil-bloodhound_step"></div>
        <span class="slot-cd-text" id="cd-text-bloodhound_step"></span>
      </button>

      <button type="button" class="ability-slot slot-deflect" data-action="deflect" title="Twilight Deflect — Katana Parry (Q)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3 4 7v5c0 4.6 3.4 7.8 8 9 4.6-1.2 8-4.4 8-9V7l-8-4Z" stroke="#6ceee4"/><path d="m8 15 8-8" stroke="#ffd86b"/></svg>
        <span class="slot-key">Q</span>
        <span class="slot-name">Deflect</span>
        <div class="slot-cd-veil" id="cd-veil-deflect"></div>
        <span class="slot-cd-text" id="cd-text-deflect"></span>
      </button>
    </div>

    <div class="hud-hints" id="hud-hints" hidden>
      <span><kbd>WASD</kbd> Move</span>
      <span><kbd>Space</kbd> Roll</span>
      <span><kbd>LMB</kbd> Slash</span>
      <span><kbd>Q</kbd> Deflect</span>
      <span><kbd>Tab</kbd> Z-Lock</span>
      <span><kbd>R</kbd> Flask</span>
      <span><kbd>RMB</kbd>/<kbd>E</kbd>/<kbd>F</kbd> Skills</span>
    </div>

    <div class="tp-counter-prompt" id="tp-counter-prompt" hidden>
      <span class="tp-counter-key">LMB / J</span>
      <span class="tp-counter-label">MORTAL COUNTER</span>
    </div>

    <div class="hud-boss-bar" id="hud-boss-bar" hidden>
      <div class="boss-bar-head">
        <span class="boss-name" id="boss-name">MALENIA, BLADE OF MIQUELLA</span>
        <span class="boss-dmg" id="boss-recent-dmg"></span>
      </div>
      <div class="boss-track">
        <div class="boss-trail" id="boss-trail-fill"></div>
        <div class="boss-fill" id="boss-hp-fill"></div>
      </div>
    </div>

    <div class="hud-callout" id="hud-callout" aria-live="polite"></div>

    <div class="hud-overlay overlay-title" id="overlay-title">
      <div class="overlay-card">
        <p class="eyebrow">HALIGTREE ROOTS · LET ME SOLO HER</p>
        <h1 class="boss-title">MALENIA</h1>
        <p class="boss-subtitle">Blade of Miquella</p>
        <button type="button" class="fog-btn" id="enter-fog-btn">ENTER THE FOG</button>
        <div class="controls-grid">
          <div><kbd>WASD</kbd> Move &nbsp;·&nbsp; <kbd>Space</kbd>/<kbd>Shift</kbd> Roll &nbsp;·&nbsp; <kbd>LMB</kbd>/<kbd>J</kbd> Combo &nbsp;·&nbsp; <kbd>Q</kbd> Twilight Deflect &nbsp;·&nbsp; <kbd>Tab</kbd> Z-Target</div>
          <div><kbd>R</kbd>/<kbd>1</kbd> Crimson Flask ×5 &nbsp;·&nbsp; <kbd>RMB</kbd>/<kbd>2</kbd> Corpse Piler &nbsp;·&nbsp; <kbd>E</kbd>/<kbd>3</kbd> Chilling Mist &nbsp;·&nbsp; <kbd>F</kbd>/<kbd>4</kbd> Bloodhound's Step</div>
        </div>
        <p class="mobile-note">Best played on desktop with keyboard &amp; mouse.</p>
      </div>
    </div>

    <div class="hud-overlay overlay-end overlay-died" id="overlay-defeat" hidden>
      <div class="er-band er-band-died">
        <h2 class="er-title er-title-died" data-text="YOU DIED">YOU DIED</h2>
      </div>
      <div class="er-after">
        <p class="end-sub er-quote">"I am Malenia. Blade of Miquella. And I have never known defeat."</p>
        <div class="end-actions">
          <button type="button" class="fog-btn" id="retry-btn">TRY AGAIN</button>
          <a href="/" class="ghost-btn">RETURN HOME</a>
        </div>
      </div>
    </div>

    <div class="hud-overlay overlay-end overlay-victory" id="overlay-victory" hidden>
      <div class="er-band er-band-felled">
        <h2 class="er-title er-title-felled" data-text="DEMIGOD FELLED">DEMIGOD FELLED</h2>
      </div>
      <div class="er-after">
        <p class="end-sub" id="victory-stats"></p>
        <div class="end-actions">
          <button type="button" class="fog-btn" id="rematch-btn">FIGHT AGAIN</button>
          <a href="/" class="ghost-btn">RETURN HOME</a>
        </div>
      </div>
    </div>
  `;

  const elVitals = rootEl.querySelector("#hud-vitals");
  const elAbilities = rootEl.querySelector("#hud-abilities");
  const elHints = rootEl.querySelector("#hud-hints");
  const elBossBar = rootEl.querySelector("#hud-boss-bar");
  const elCallout = rootEl.querySelector("#hud-callout");

  const elPlayerHp = rootEl.querySelector("#player-hp-fill");
  const elPlayerStam = rootEl.querySelector("#player-stamina-fill");
  const elPlayerRotRow = rootEl.querySelector("#player-rot-row");
  const elPlayerRot = rootEl.querySelector("#player-rot-fill");
  const elFlaskCount = rootEl.querySelector("#flask-count");

  const elBossName = rootEl.querySelector("#boss-name");
  const elBossRecent = rootEl.querySelector("#boss-recent-dmg");
  const elBossTrail = rootEl.querySelector("#boss-trail-fill");
  const elBossFill = rootEl.querySelector("#boss-hp-fill");

  const elTitle = rootEl.querySelector("#overlay-title");
  const elDefeat = rootEl.querySelector("#overlay-defeat");
  const elVictory = rootEl.querySelector("#overlay-victory");
  const elVictoryStats = rootEl.querySelector("#victory-stats");
  const elMuteBtn = rootEl.querySelector("#hud-mute-btn");
  const elMuteLabel = rootEl.querySelector("#hud-mute-label");
  const elZLockBtn = rootEl.querySelector("#hud-zlock-btn");
  const elZLockLabel = rootEl.querySelector("#hud-zlock-label");
  const elCounterPrompt = rootEl.querySelector("#tp-counter-prompt");

  const slotEls = {
    flask: rootEl.querySelector(".slot-flask"),
    corpse_piler: rootEl.querySelector('[data-action="corpse_piler"]'),
    chilling_mist: rootEl.querySelector('[data-action="chilling_mist"]'),
    bloodhound_step: rootEl.querySelector('[data-action="bloodhound_step"]'),
    deflect: rootEl.querySelector('[data-action="deflect"]')
  };

  rootEl.querySelector("#enter-fog-btn").addEventListener("click", () => callbacks.onStart());
  rootEl.querySelector("#retry-btn").addEventListener("click", () => callbacks.onRetry());
  rootEl.querySelector("#rematch-btn").addEventListener("click", () => callbacks.onRetry());
  elMuteBtn.addEventListener("click", () => callbacks.onToggleMute());
  elZLockBtn.addEventListener("click", () => {
    if (callbacks.onToggleZLock) callbacks.onToggleZLock();
  });

  Object.entries(slotEls).forEach(([key, btn]) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (key === "flask") callbacks.onFlask();
      else if (key === "deflect") {
        if (callbacks.onDeflect) callbacks.onDeflect();
      } else callbacks.onAbility(key);
    });
  });

  let calloutTimer = null;
  function flashBanner(text, tone = "gold") {
    elCallout.textContent = text;
    elCallout.className = `hud-callout visible tone-${tone}`;
    if (calloutTimer) clearTimeout(calloutTimer);
    calloutTimer = setTimeout(() => {
      elCallout.classList.remove("visible");
    }, 2400);
  }

  function setMuted(muted) {
    elMuteLabel.textContent = muted ? "muted" : "sound";
    elMuteBtn.classList.toggle("is-muted", muted);
  }

  function setZLocked(locked) {
    elZLockBtn.classList.toggle("is-active", Boolean(locked));
    elZLockLabel.textContent = locked ? "Z-Lock" : "Free";
  }

  function showOverlay(mode, state) {
    elTitle.hidden = mode !== "TITLE";
    elDefeat.hidden = mode !== "DEFEAT";
    elVictory.hidden = mode !== "VICTORY";

    // Restart Elden Ring banner CSS keyframe animations cleanly on each death/victory
    if (mode === "DEFEAT") {
      elDefeat.classList.remove("animate-in");
      void elDefeat.offsetWidth;
      elDefeat.classList.add("animate-in");
    } else if (mode === "VICTORY") {
      elVictory.classList.remove("animate-in");
      void elVictory.offsetWidth;
      elVictory.classList.add("animate-in");
    }

    // Keep vitals (empty HP) and bottom-left dock subtly visible during DEFEAT just like Elden Ring!
    const inCombat = mode === "FIGHT" || mode === "PHASE_TRANSITION";
    const keepHudUnderDeath = inCombat || mode === "DEFEAT";
    elVitals.hidden = !keepHudUnderDeath;
    elAbilities.hidden = !keepHudUnderDeath;
    elBossBar.hidden = !inCombat;
    elHints.hidden = !inCombat;
    elVitals.classList.toggle("hud-dimmed", mode === "DEFEAT");
    elAbilities.classList.toggle("hud-dimmed", mode === "DEFEAT");

    if (mode === "VICTORY" && state) {
      elVictoryStats.textContent =
        `Time ${formatTime(state.elapsed)} · Deflects ${state.stats.deflects} · Flasks ${state.stats.flasksUsed}/5 · Hits taken ${state.stats.hitsTaken} · Bleed ${state.stats.bleedProcs} · Frost ${state.stats.frostProcs}`;
    }
    elCounterPrompt.hidden = true;
  }

  function render(state) {
    const p = state.player;
    const b = state.boss;

    elPlayerHp.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    elPlayerStam.style.width = `${Math.max(0, (p.stamina / p.maxStamina) * 100)}%`;

    const showRot = p.rotBuildup > 1 || p.rotActiveTimer > 0;
    elPlayerRotRow.hidden = !showRot;
    elPlayerRot.style.width = `${Math.min(100, p.rotBuildup)}%`;
    elPlayerRotRow.classList.toggle("rot-active", p.rotActiveTimer > 0);

    elFlaskCount.textContent = String(p.flasks);
    slotEls.flask.classList.toggle("is-empty", p.flasks <= 0);

    for (const id of ["corpse_piler", "chilling_mist", "bloodhound_step"]) {
      const rem = p.cooldowns[id] || 0;
      const maxCd = ABILITY_DEFS[id].cooldown;
      const veil = rootEl.querySelector(`#cd-veil-${id}`);
      const txt = rootEl.querySelector(`#cd-text-${id}`);
      const ratio = Math.min(1, rem / maxCd);
      veil.style.transform = `scaleY(${ratio})`;
      txt.textContent = rem > 0.05 ? `${rem.toFixed(1)}s` : "";
      slotEls[id].classList.toggle("is-cooling", rem > 0.05);
      slotEls[id].classList.toggle("is-low-stamina", p.stamina < ABILITY_DEFS[id].stamina);
    }

    // Twilight Deflect dock cooldown & counter-ready highlight
    const defRem = p.deflectCooldown || 0;
    const defVeil = rootEl.querySelector("#cd-veil-deflect");
    const defTxt = rootEl.querySelector("#cd-text-deflect");
    defVeil.style.transform = `scaleY(${Math.min(1, defRem / DEFLECT_CONFIG.whiffCooldown)})`;
    defTxt.textContent = defRem > 0.05 ? `${defRem.toFixed(1)}s` : "";
    slotEls.deflect.classList.toggle("is-cooling", defRem > 0.05);
    slotEls.deflect.classList.toggle("is-low-stamina", p.stamina < DEFLECT_CONFIG.stamina);
    slotEls.deflect.classList.toggle("is-counter-ready", p.counterWindow > 0);

    elCounterPrompt.hidden = !(state.mode === "FIGHT" && p.counterWindow > 0);

    elBossName.textContent = b.name;
    elBossBar.classList.toggle("phase-two", b.phase === 2);
    elBossFill.style.width = `${Math.max(0, (b.hp / b.maxHp) * 100)}%`;
    elBossTrail.style.width = `${Math.max(0, (b.trailHp / b.maxHp) * 100)}%`;
    elBossRecent.textContent = b.recentDamage > 0 ? `${Math.round(b.recentDamage)}` : "";

    // Gently fade onboarding hints after 12s of fighting
    if (state.elapsed > 12) {
      elHints.classList.add("faded");
    } else {
      elHints.classList.remove("faded");
    }
  }

  return { render, showOverlay, flashBanner, setMuted, setZLocked };
}
