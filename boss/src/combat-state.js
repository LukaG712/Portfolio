export const PHASE_CONFIG = {
  1: {
    phase: 1,
    name: "MALENIA, BLADE OF MIQUELLA",
    maxHp: 2400,
    startRatio: 1.0,
    damageMult: 1.0,
    speedMult: 1.0,
    poiseMax: 100
  },
  2: {
    phase: 2,
    name: "MALENIA, GODDESS OF ROT",
    maxHp: 2200,
    startRatio: 0.8,
    damageMult: 1.25,
    speedMult: 1.18,
    poiseMax: 120
  }
};

export const ABILITY_DEFS = {
  corpse_piler: {
    id: "corpse_piler",
    name: "Corpse Piler",
    keyLabel: "RMB / 2",
    cooldown: 6.0,
    stamina: 28,
    duration: 0.72,
    hitWindow: [0.18, 0.56],
    damage: 195,
    poise: 32,
    bleed: 55,
    frost: 0,
    range: 5.4
  },
  chilling_mist: {
    id: "chilling_mist",
    name: "Chilling Mist",
    keyLabel: "E / 3",
    cooldown: 9.0,
    stamina: 24,
    duration: 0.68,
    hitWindow: [0.20, 0.52],
    damage: 145,
    poise: 20,
    bleed: 0,
    frost: 75,
    range: 6.2
  },
  bloodhound_step: {
    id: "bloodhound_step",
    name: "Bloodhound's Step",
    keyLabel: "F / 4",
    cooldown: 5.0,
    stamina: 18,
    duration: 0.44,
    iFrames: 0.48,
    distance: 6.8
  }
};

export const FLASK_CONFIG = {
  maxCharges: 5,
  healAmount: 450,
  duration: 0.75
};

export const DEFLECT_CONFIG = {
  stamina: 12,
  duration: 0.38,
  activeWindow: 0.26,
  whiffCooldown: 0.9,
  staminaRefund: 18,
  poiseDamage: 45,
  counterWindow: 1.8
};

export const MORTAL_COUNTER_CONFIG = {
  damage: 260,
  poise: 50,
  bleed: 35,
  duration: 0.56,
  hitWindow: [0.14, 0.42],
  range: 5.0
};

export const PHASE_TRANSITION_DURATION = 4.0;

export function createCombatState() {
  const state = {
    mode: "FIGHT", // "TITLE" | "FIGHT" | "PHASE_TRANSITION" | "DEFEAT" | "VICTORY"
    elapsed: 0,
    transitionTimer: 0,
    stats: {
      flasksUsed: 0,
      hitsTaken: 0,
      bleedProcs: 0,
      frostProcs: 0,
      staggers: 0,
      deflects: 0,
      counters: 0
    },
    player: {
      hp: 1000,
      maxHp: 1000,
      stamina: 100,
      maxStamina: 100,
      staminaDelay: 0,
      flasks: FLASK_CONFIG.maxCharges,
      maxFlasks: FLASK_CONFIG.maxCharges,
      action: "IDLE", // "IDLE" | "ATTACK_L" | "ABILITY" | "ROLL" | "HEAL" | "DEFLECT" | "STAGGER" | "DEAD"
      actionTimer: 0,
      actionDuration: 0,
      activeAbility: null,
      comboStep: 0,
      comboResetTimer: 0,
      iFrames: 0,
      hitHasConnected: false,
      deflectWindow: 0,
      deflectCooldown: 0,
      counterWindow: 0,
      isMortalCounter: false,
      rotBuildup: 0,
      rotActiveTimer: 0,
      cooldowns: {
        corpse_piler: 0,
        chilling_mist: 0,
        bloodhound_step: 0
      }
    },
    boss: {
      phase: 1,
      name: PHASE_CONFIG[1].name,
      hp: PHASE_CONFIG[1].maxHp,
      maxHp: PHASE_CONFIG[1].maxHp,
      trailHp: PHASE_CONFIG[1].maxHp,
      recentDamage: 0,
      recentDamageTimer: 0,
      poise: 0,
      poiseMax: PHASE_CONFIG[1].poiseMax,
      staggerTimer: 0,
      bleedBuildup: 0,
      bleedThreshold: 100,
      frostBuildup: 0,
      frostThreshold: 100,
      chillTimer: 0
    }
  };
  return state;
}

export function resetFight(state, targetMode = "FIGHT") {
  state.mode = targetMode;
  state.elapsed = 0;
  state.transitionTimer = 0;
  state.stats = {
    flasksUsed: 0,
    hitsTaken: 0,
    bleedProcs: 0,
    frostProcs: 0,
    staggers: 0,
    deflects: 0,
    counters: 0
  };

  const p = state.player;
  p.hp = p.maxHp;
  p.stamina = p.maxStamina;
  p.staminaDelay = 0;
  p.flasks = p.maxFlasks;
  p.action = "IDLE";
  p.actionTimer = 0;
  p.actionDuration = 0;
  p.activeAbility = null;
  p.comboStep = 0;
  p.comboResetTimer = 0;
  p.iFrames = 0;
  p.hitHasConnected = false;
  p.deflectWindow = 0;
  p.deflectCooldown = 0;
  p.counterWindow = 0;
  p.isMortalCounter = false;
  p.rotBuildup = 0;
  p.rotActiveTimer = 0;
  p.cooldowns.corpse_piler = 0;
  p.cooldowns.chilling_mist = 0;
  p.cooldowns.bloodhound_step = 0;

  const cfg1 = PHASE_CONFIG[1];
  const b = state.boss;
  b.phase = 1;
  b.name = cfg1.name;
  b.hp = cfg1.maxHp;
  b.maxHp = cfg1.maxHp;
  b.trailHp = cfg1.maxHp;
  b.recentDamage = 0;
  b.recentDamageTimer = 0;
  b.poise = 0;
  b.poiseMax = cfg1.poiseMax;
  b.staggerTimer = 0;
  b.bleedBuildup = 0;
  b.bleedThreshold = 100;
  b.frostBuildup = 0;
  b.frostThreshold = 100;
  b.chillTimer = 0;

  return state;
}

function canPlayerAct(state) {
  return (
    state.mode === "FIGHT" &&
    state.player.hp > 0 &&
    state.player.action === "IDLE"
  );
}

export function tryUseFlask(state) {
  if (!canPlayerAct(state)) return { ok: false, reason: "busy" };
  if (state.player.flasks <= 0) return { ok: false, reason: "empty" };

  state.player.flasks -= 1;
  state.stats.flasksUsed += 1;
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + FLASK_CONFIG.healAmount);
  state.player.action = "HEAL";
  state.player.actionTimer = FLASK_CONFIG.duration;
  state.player.actionDuration = FLASK_CONFIG.duration;
  state.player.activeAbility = null;
  return { ok: true, healed: FLASK_CONFIG.healAmount, flasksLeft: state.player.flasks };
}

export function tryUseAbility(state, abilityId) {
  const def = ABILITY_DEFS[abilityId];
  if (!def) return { ok: false, reason: "unknown" };
  if (!canPlayerAct(state)) return { ok: false, reason: "busy" };
  if ((state.player.cooldowns[abilityId] || 0) > 0) return { ok: false, reason: "cooldown" };
  if (state.player.stamina < def.stamina) return { ok: false, reason: "stamina" };

  state.player.stamina -= def.stamina;
  state.player.staminaDelay = 0.55;
  state.player.cooldowns[abilityId] = def.cooldown;
  state.player.action = "ABILITY";
  state.player.actionTimer = def.duration;
  state.player.actionDuration = def.duration;
  state.player.activeAbility = abilityId;
  state.player.hitHasConnected = false;

  if (abilityId === "bloodhound_step") {
    state.player.iFrames = Math.max(state.player.iFrames, def.iFrames);
  }

  return { ok: true, ability: def };
}

export function tryDeflect(state) {
  if (state.mode !== "FIGHT" || state.player.hp <= 0) {
    return { ok: false, reason: "busy" };
  }
  const p = state.player;
  const lateAttackCancel =
    p.action === "ATTACK_L" &&
    p.actionDuration > 0 &&
    1 - p.actionTimer / p.actionDuration >= 0.65;

  if (p.action !== "IDLE" && !lateAttackCancel) {
    return { ok: false, reason: "busy" };
  }
  if (p.deflectCooldown > 0) {
    return { ok: false, reason: "cooldown" };
  }
  if (p.stamina < DEFLECT_CONFIG.stamina) {
    return { ok: false, reason: "stamina" };
  }

  p.stamina -= DEFLECT_CONFIG.stamina;
  p.staminaDelay = 0.42;
  p.action = "DEFLECT";
  p.actionTimer = DEFLECT_CONFIG.duration;
  p.actionDuration = DEFLECT_CONFIG.duration;
  p.activeAbility = null;
  p.hitHasConnected = false;
  p.isMortalCounter = false;
  p.deflectWindow = DEFLECT_CONFIG.activeWindow;
  p.deflectCooldown = DEFLECT_CONFIG.whiffCooldown;

  return { ok: true, duration: DEFLECT_CONFIG.duration };
}

export function tryLightAttack(state) {
  if (!canPlayerAct(state)) return { ok: false, reason: "busy" };
  const p = state.player;

  // Twilight Princess Mortal Counter reward strike (free stamina!)
  if (p.counterWindow > 0) {
    p.counterWindow = 0;
    p.isMortalCounter = true;
    p.staminaDelay = 0.35;
    p.comboStep = 3;
    p.comboResetTimer = 1.2;
    p.action = "ATTACK_L";
    p.actionTimer = MORTAL_COUNTER_CONFIG.duration;
    p.actionDuration = MORTAL_COUNTER_CONFIG.duration;
    p.activeAbility = null;
    p.hitHasConnected = false;
    state.stats.counters += 1;
    return {
      ok: true,
      mortalCounter: true,
      comboStep: 3,
      duration: MORTAL_COUNTER_CONFIG.duration
    };
  }

  const staminaCost = 14;
  if (p.stamina < staminaCost) return { ok: false, reason: "stamina" };

  p.stamina -= staminaCost;
  p.staminaDelay = 0.45;
  p.isMortalCounter = false;
  p.comboStep = (p.comboStep % 3) + 1;
  p.comboResetTimer = 1.2;
  const dur = p.comboStep === 3 ? 0.52 : 0.40;
  p.action = "ATTACK_L";
  p.actionTimer = dur;
  p.actionDuration = dur;
  p.activeAbility = null;
  p.hitHasConnected = false;

  return { ok: true, mortalCounter: false, comboStep: p.comboStep, duration: dur };
}

export function tryRoll(state) {
  if (!canPlayerAct(state)) return { ok: false, reason: "busy" };
  const staminaCost = 18;
  if (state.player.stamina < staminaCost) return { ok: false, reason: "stamina" };

  state.player.stamina -= staminaCost;
  state.player.staminaDelay = 0.48;
  state.player.action = "ROLL";
  state.player.actionTimer = 0.46;
  state.player.actionDuration = 0.46;
  state.player.activeAbility = null;
  state.player.iFrames = Math.max(state.player.iFrames, 0.36);

  return { ok: true };
}

export function applyHitToBoss(state, { damage = 0, poise = 0, bleed = 0, frost = 0 }) {
  if (state.mode !== "FIGHT" || state.boss.hp <= 0) {
    return {
      damageDealt: 0,
      bleedProc: false,
      frostProc: false,
      poiseBreak: false,
      phaseTransitionTriggered: false,
      victory: false
    };
  }

  const b = state.boss;
  let totalDamage = damage;
  if (b.staggerTimer > 0) {
    totalDamage = Math.round(totalDamage * 1.45);
  }
  if (b.chillTimer > 0) {
    totalDamage = Math.round(totalDamage * 1.12);
  }

  let bleedProc = false;
  let frostProc = false;
  let poiseBreak = false;

  if (bleed > 0) {
    b.bleedBuildup += bleed;
    if (b.bleedBuildup >= b.bleedThreshold) {
      bleedProc = true;
      b.bleedBuildup = 0;
      b.bleedThreshold = Math.round(b.bleedThreshold * 1.25);
      totalDamage += Math.round(b.maxHp * 0.09 + 110);
      state.stats.bleedProcs += 1;
      poise += 25;
    }
  }

  if (frost > 0) {
    b.frostBuildup += frost;
    if (b.frostBuildup >= b.frostThreshold) {
      frostProc = true;
      b.frostBuildup = 0;
      b.frostThreshold = Math.round(b.frostThreshold * 1.28);
      totalDamage += Math.round(b.maxHp * 0.08 + 90);
      b.chillTimer = 8.0;
      state.stats.frostProcs += 1;
      poise += 22;
    }
  }

  b.hp = Math.max(0, b.hp - totalDamage);
  b.recentDamage = b.recentDamageTimer > 0 ? b.recentDamage + totalDamage : totalDamage;
  b.recentDamageTimer = 1.6;

  if (b.hp > 0 && b.staggerTimer <= 0 && poise > 0) {
    b.poise += poise;
    if (b.poise >= b.poiseMax) {
      b.poise = 0;
      b.staggerTimer = 2.2;
      poiseBreak = true;
      state.stats.staggers += 1;
    }
  }

  let phaseTransitionTriggered = false;
  let victory = false;

  if (b.hp <= 0) {
    if (b.phase === 1) {
      phaseTransitionTriggered = true;
      state.mode = "PHASE_TRANSITION";
      state.transitionTimer = PHASE_TRANSITION_DURATION;
      b.staggerTimer = 0;
      b.poise = 0;
      // Cleanly settle player pose & deflect/counter flags so nothing carries across cutscene
      if (state.player.action !== "DEAD") {
        state.player.action = "IDLE";
        state.player.actionTimer = 0;
        state.player.activeAbility = null;
        state.player.deflectWindow = 0;
        state.player.deflectCooldown = 0;
        state.player.counterWindow = 0;
        state.player.isMortalCounter = false;
      }
    } else {
      victory = true;
      state.mode = "VICTORY";
      b.staggerTimer = 0;
    }
  }

  return {
    damageDealt: totalDamage,
    bleedProc,
    frostProc,
    poiseBreak,
    phaseTransitionTriggered,
    victory
  };
}

export function applyHitToPlayer(state, { damage = 0, rotBuildup = 0, lifestealRatio = 0.045, deflectable = true }) {
  // Invulnerable outside active FIGHT or if boss is already defeated (Review Focus #1 & #4)
  if (state.mode !== "FIGHT" || state.boss.hp <= 0 || state.player.hp <= 0) {
    return {
      hit: false,
      deflected: false,
      bossStaggered: false,
      blockedByIFrames: false,
      damageTaken: 0,
      bossHealed: 0,
      rotProcced: false,
      playerDied: false
    };
  }

  // Twilight Princess Hidden-Skill Deflect intercepts parriable melee strikes!
  if (deflectable && state.player.deflectWindow > 0) {
    const p = state.player;
    const b = state.boss;
    p.deflectWindow = 0;
    p.deflectCooldown = 0;
    p.action = "IDLE";
    p.actionTimer = 0;
    p.actionDuration = 0;
    p.iFrames = Math.max(p.iFrames, 0.32);
    p.stamina = Math.min(p.maxStamina, p.stamina + DEFLECT_CONFIG.staminaRefund);
    p.staminaDelay = 0;
    p.counterWindow = DEFLECT_CONFIG.counterWindow;
    state.stats.deflects += 1;

    let bossStaggered = false;
    if (b.hp > 0 && b.staggerTimer <= 0) {
      b.poise += DEFLECT_CONFIG.poiseDamage;
      if (b.poise >= b.poiseMax) {
        b.poise = 0;
        b.staggerTimer = 2.2;
        bossStaggered = true;
        state.stats.staggers += 1;
      }
    }

    return {
      hit: false,
      deflected: true,
      bossStaggered,
      blockedByIFrames: false,
      damageTaken: 0,
      bossHealed: 0,
      rotProcced: false,
      playerDied: false
    };
  }

  if (state.player.iFrames > 0) {
    return {
      hit: false,
      deflected: false,
      bossStaggered: false,
      blockedByIFrames: true,
      damageTaken: 0,
      bossHealed: 0,
      rotProcced: false,
      playerDied: false
    };
  }

  const cfg = PHASE_CONFIG[state.boss.phase];
  const finalDamage = Math.round(damage * cfg.damageMult);
  state.player.hp = Math.max(0, state.player.hp - finalDamage);
  state.stats.hitsTaken += 1;

  // Malenia lifesteal on connect — clamped to maxHp, never heals a dead boss
  let bossHealed = 0;
  if (lifestealRatio > 0 && state.boss.hp > 0) {
    const heal = Math.round(state.boss.maxHp * lifestealRatio);
    const before = state.boss.hp;
    state.boss.hp = Math.min(state.boss.maxHp, state.boss.hp + heal);
    state.boss.trailHp = Math.max(state.boss.trailHp, state.boss.hp);
    bossHealed = state.boss.hp - before;
  }

  let rotProcced = false;
  if (rotBuildup > 0 && state.player.hp > 0) {
    state.player.rotBuildup = Math.min(100, state.player.rotBuildup + rotBuildup);
    if (state.player.rotBuildup >= 100 && state.player.rotActiveTimer <= 0) {
      state.player.rotActiveTimer = 7.5;
      state.player.rotBuildup = 100;
      rotProcced = true;
    }
  }

  let playerDied = false;
  if (state.player.hp <= 0) {
    playerDied = true;
    state.player.action = "DEAD";
    state.player.deflectWindow = 0;
    state.player.counterWindow = 0;
    state.player.isMortalCounter = false;
    state.mode = "DEFEAT";
  } else if (finalDamage >= 130 && state.player.action !== "HEAL") {
    state.player.action = "STAGGER";
    state.player.actionTimer = 0.28;
    state.player.actionDuration = 0.28;
    state.player.activeAbility = null;
    state.player.deflectWindow = 0;
    state.player.isMortalCounter = false;
  }

  return {
    hit: true,
    deflected: false,
    bossStaggered: false,
    blockedByIFrames: false,
    damageTaken: finalDamage,
    bossHealed,
    rotProcced,
    playerDied
  };
}

export function tickCombat(state, dt, { inRotPuddle = false } = {}) {
  const safeDt = Math.max(0, Math.min(dt, 0.1));

  // Always smoothly trail boss HP bar
  const b = state.boss;
  if (b.trailHp > b.hp) {
    const dropRate = Math.max(260, (b.trailHp - b.hp) * 2.8);
    b.trailHp = Math.max(b.hp, b.trailHp - dropRate * safeDt);
  } else {
    b.trailHp = b.hp;
  }
  if (b.recentDamageTimer > 0) {
    b.recentDamageTimer = Math.max(0, b.recentDamageTimer - safeDt);
    if (b.recentDamageTimer === 0) b.recentDamage = 0;
  }

  if (state.mode === "PHASE_TRANSITION") {
    state.transitionTimer = Math.max(0, state.transitionTimer - dt);
    if (state.transitionTimer <= 0) {
      const cfg2 = PHASE_CONFIG[2];
      b.phase = 2;
      b.name = cfg2.name;
      b.maxHp = cfg2.maxHp;
      b.hp = Math.round(cfg2.maxHp * cfg2.startRatio);
      b.trailHp = b.hp;
      b.poiseMax = cfg2.poiseMax;
      b.poise = 0;
      b.staggerTimer = 0;
      state.mode = "FIGHT";
    }
    return;
  }

  if (state.mode !== "FIGHT") return;

  state.elapsed += dt;
  const p = state.player;

  // Player timers & cooldowns
  for (const key of Object.keys(p.cooldowns)) {
    if (p.cooldowns[key] > 0) {
      p.cooldowns[key] = Math.max(0, p.cooldowns[key] - dt);
    }
  }

  if (p.iFrames > 0) {
    p.iFrames = Math.max(0, p.iFrames - dt);
  }
  if (p.deflectWindow > 0) {
    p.deflectWindow = Math.max(0, p.deflectWindow - dt);
  }
  if (p.deflectCooldown > 0) {
    p.deflectCooldown = Math.max(0, p.deflectCooldown - dt);
  }
  if (p.counterWindow > 0) {
    p.counterWindow = Math.max(0, p.counterWindow - dt);
  }

  if (p.actionTimer > 0) {
    p.actionTimer = Math.max(0, p.actionTimer - dt);
    if (p.actionTimer === 0 && p.action !== "DEAD") {
      p.action = "IDLE";
      p.activeAbility = null;
      p.isMortalCounter = false;
    }
  }

  if (p.comboResetTimer > 0) {
    p.comboResetTimer = Math.max(0, p.comboResetTimer - dt);
    if (p.comboResetTimer === 0) p.comboStep = 0;
  }

  // Stamina regeneration
  if (p.staminaDelay > 0) {
    p.staminaDelay = Math.max(0, p.staminaDelay - dt);
  } else if (p.action === "IDLE") {
    p.stamina = Math.min(p.maxStamina, p.stamina + 34 * dt);
  }

  // Scarlet Rot puddle buildup & DoT
  if (inRotPuddle) {
    p.rotBuildup = Math.min(100, p.rotBuildup + 34 * dt);
    p.hp = Math.max(0, p.hp - 18 * dt);
    if (p.rotBuildup >= 100 && p.rotActiveTimer <= 0) {
      p.rotActiveTimer = 7.5;
    }
  } else if (p.rotActiveTimer <= 0 && p.rotBuildup > 0) {
    p.rotBuildup = Math.max(0, p.rotBuildup - 16 * dt);
  }

  if (p.rotActiveTimer > 0) {
    p.rotActiveTimer = Math.max(0, p.rotActiveTimer - dt);
    p.hp = Math.max(0, p.hp - 26 * dt);
    p.rotBuildup = Math.max(0, (p.rotActiveTimer / 7.5) * 100);
  }

  if (p.hp <= 0 && state.mode === "FIGHT") {
    p.hp = 0;
    p.action = "DEAD";
    state.mode = "DEFEAT";
    return;
  }

  // Boss timers
  if (b.staggerTimer > 0) {
    b.staggerTimer = Math.max(0, b.staggerTimer - dt);
  }
  if (b.chillTimer > 0) {
    b.chillTimer = Math.max(0, b.chillTimer - dt);
  }
  if (b.poise > 0) {
    b.poise = Math.max(0, b.poise - 4.5 * dt);
  }
}
