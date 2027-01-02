function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInOutQuad(t) {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function easeOutBack(t) {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/**
 * Asymmetric Soulsborne combat envelope:
 * - [0 .. windupEnd]: anticipation coil (0 -> -1)
 * - [windupEnd .. strikeEnd]: explosive whip strike (-1 -> +1 with overshoot)
 * - [strikeEnd .. 1]: weighted follow-through settle (+1 -> 0)
 */
function attackEnvelope(p, windupEnd = 0.28, strikeEnd = 0.54) {
  if (p < windupEnd) {
    return -easeInOutQuad(p / Math.max(0.01, windupEnd));
  }
  if (p < strikeEnd) {
    const s = (p - windupEnd) / Math.max(0.01, strikeEnd - windupEnd);
    return -1 + 2 * easeOutBack(s);
  }
  const f = (p - strikeEnd) / Math.max(0.01, 1 - strikeEnd);
  return 1 - easeOutCubic(f);
}

function lerpAngle(current, target, k) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * k;
}

function setPose(rig, nodeName, rx, ry, rz, speed, dt, pyOffset = 0, useShortestAngle = false) {
  const node = rig.nodes[nodeName];
  const r = rig.rest[nodeName];
  if (!node || !r) return;
  const k = Math.min(1, dt * speed);
  if (useShortestAngle) {
    node.rotation.x = lerpAngle(node.rotation.x, r.rot.x + rx, k);
    node.rotation.y = lerpAngle(node.rotation.y, r.rot.y + ry, k);
    node.rotation.z = lerpAngle(node.rotation.z, r.rot.z + rz, k);
  } else {
    node.rotation.x = lerp(node.rotation.x, r.rot.x + rx, k);
    node.rotation.y = lerp(node.rotation.y, r.rot.y + ry, k);
    node.rotation.z = lerp(node.rotation.z, r.rot.z + rz, k);
  }
  if (pyOffset !== undefined) {
    node.position.y = lerp(node.position.y, r.pos.y + pyOffset, k);
  }
}

/**
 * 2-Bone Articulated AAA Let Me Solo Her Animator:
 * Drives Pelvis, Torso, JarHead, ArmR -> ForearmR -> Uchigatana, ArmL -> ForearmL -> RiversOfBlood,
 * Scabbards, LegR -> ShinR, and LegL -> ShinL.
 * Coordinate reminder (Three.js +Z forward, +Y up):
 * - Negative X rotation raises arm/thigh forward; positive X rotation bends knee backward!
 */
export function updateHeroPose(heroRig, anim, dt) {
  const t = anim.elapsed || 0;
  const p = clamp01(anim.actionProgress || 0);
  const moveSpeed = anim.moveSpeed ?? (anim.isMoving ? 7.5 : 0);
  const strafeDot = anim.strafeDot || 0;
  const spd = 19;

  // Athletic Soulsborne dual-katana ready stance (slight knee & elbow flex!)
  let pelvisY = -0.04;
  let pelvisRx = 0;
  let pelvisRy = 0.08;
  let pelvisRz = 0;
  let torsoRx = 0.14;
  let torsoRy = -0.06;
  let torsoRz = 0;
  let headRx = -0.06;
  let headRy = 0;
  let headRz = 0;

  // Arms & Forearms (natural combat elbow bend!)
  let armRRx = -0.18;
  let armRRy = 0.14;
  let armRRz = -0.24;
  let foreRRx = -0.52;
  let foreRRz = 0.10;
  let uchiRx = 0.16;
  let uchiRy = 0;
  let uchiRz = 0;

  let armLRx = -0.16;
  let armLRy = -0.14;
  let armLRz = 0.24;
  let foreLRx = -0.50;
  let foreLRz = -0.10;
  let robRx = 0.16;
  let robRy = 0;
  let robRz = 0;

  // Legs & Shins (subtle athletic knee bend!)
  let legRRx = -0.14;
  let shinRRx = 0.28;
  let legRRz = -0.05;
  let legLRx = -0.06;
  let shinLRx = 0.18;
  let legLRz = 0.05;

  let scabRx = 0;
  let scabRz = 0;

  if (anim.action === "DEAD") {
    pelvisY = -0.66;
    pelvisRx = 0.42;
    torsoRx = 0.72;
    headRx = 0.50;
    armRRx = 0.35;
    foreRRx = -0.45;
    armRRz = -0.42;
    armLRx = 0.35;
    foreLRx = -0.45;
    armLRz = 0.42;
    legRRx = -1.45;
    shinRRx = 2.15;
    legLRx = -1.25;
    shinLRx = 1.95;
    scabRx = 0.38;
  } else if (anim.action === "ROLL") {
    // True tucked 2-bone gymnast combat roll: knees & elbows folded tight, snappy landing crouch!
    const rollAngle = easeInOutQuad(p) * Math.PI * 2;
    const tuck = Math.sin(p * Math.PI);
    const landSquash = p > 0.78 ? Math.sin(((p - 0.78) / 0.22) * Math.PI) : 0;
    pelvisY = -0.30 * tuck - 0.18 * landSquash;
    pelvisRx = rollAngle;
    torsoRx = 0.58 * tuck + 0.30 * landSquash;
    headRx = 0.38 * tuck;
    armRRx = -0.65 * tuck;
    foreRRx = -1.35 * tuck - 0.45;
    armRRz = -0.45 * tuck;
    armLRx = -0.65 * tuck;
    foreLRx = -1.35 * tuck - 0.45;
    armLRz = 0.45 * tuck;
    uchiRx = 0.95 * tuck;
    robRx = 0.95 * tuck;
    legRRx = -1.35 * tuck - 0.35 * landSquash;
    shinRRx = 2.15 * tuck + 0.85 * landSquash;
    legLRx = -1.25 * tuck - 0.25 * landSquash;
    shinLRx = 2.05 * tuck + 0.75 * landSquash;
    scabRx = 0.48 * tuck;
  } else if (anim.action === "ABILITY" && anim.activeAbility === "bloodhound_step") {
    const burst = Math.sin(p * Math.PI);
    const brake = p > 0.65 ? (p - 0.65) / 0.35 : 0;
    pelvisY = -0.26 * burst;
    torsoRx = 0.72 * burst - 0.10 * brake;
    torsoRy = 0.24 * burst;
    headRx = -0.36 * burst;
    armRRx = 0.75 * burst;
    foreRRx = -0.32;
    armRRz = -0.46;
    armLRx = 0.70 * burst;
    foreLRx = -0.32;
    armLRz = 0.46;
    uchiRx = 0.55 * burst;
    robRx = 0.55 * burst;
    legRRx = -0.95 * burst;
    shinRRx = 1.45 * burst;
    legLRx = 0.65 * burst;
    shinLRx = 0.55 * burst;
    scabRx = -0.58 * burst;
    scabRz = 0.28 * burst;
  } else if (anim.action === "ABILITY" && anim.activeAbility === "corpse_piler") {
    // Authentic 3-slash Rivers of Blood Ash of War flurry with full 2-bone elbow whip & knee lunge!
    let env = 0;
    if (p < 0.36) {
      env = attackEnvelope(p / 0.36, 0.30, 0.68);
      pelvisY = -0.18 - 0.06 * Math.abs(env);
      pelvisRy = env * 0.46;
      torsoRx = 0.36;
      torsoRy = env * 1.20;
      armLRx = -1.10 + env * 0.48;
      armLRy = -0.22 + env * 1.45;
      armLRz = 0.85;
      foreLRx = -0.85 + Math.max(0, env) * 0.75; // Elbow coils then snaps straight on impact!
      robRx = -0.72 * env;
      robRz = -0.55 * env;
      armRRx = 0.32;
      foreRRx = -0.68;
      legRRx = -0.55;
      shinRRx = 0.95;
      legLRx = 0.22;
      shinLRx = 0.48;
    } else if (p < 0.68) {
      env = attackEnvelope((p - 0.36) / 0.32, 0.24, 0.64);
      pelvisY = -0.14 + 0.08 * Math.max(0, env);
      pelvisRy = -env * 0.52;
      torsoRx = 0.22 - 0.14 * env;
      torsoRy = -env * 1.30;
      armLRx = -1.45 - env * 0.45;
      armLRy = 0.25 - env * 1.55;
      armLRz = 0.72;
      foreLRx = -0.92 + Math.max(0, env) * 0.80;
      robRx = 0.82 * env;
      robRz = 0.65 * env;
      armRRx = -0.68;
      foreRRx = -0.75;
      legRRx = 0.25;
      shinRRx = 0.45;
      legLRx = -0.58;
      shinLRx = 0.98;
    } else {
      env = attackEnvelope((p - 0.68) / 0.32, 0.22, 0.58);
      pelvisY = -0.20 * (1 - Math.abs(env) * 0.35);
      pelvisRy = env * 0.68;
      torsoRx = 0.40;
      torsoRy = env * 1.48;
      armLRx = -1.28;
      armLRy = env * 1.58;
      armLRz = 0.95;
      foreLRx = -0.75 + Math.max(0, env) * 0.68;
      armRRx = -1.12;
      armRRy = env * 1.18;
      armRRz = -0.78;
      foreRRx = -0.75 + Math.max(0, env) * 0.68;
      robRx = -0.88 * env;
      uchiRx = -0.70 * env;
      legRRx = -0.62;
      shinRRx = 1.05;
      legLRx = 0.35;
      shinLRx = 0.55;
    }
    headRy = -torsoRy * 0.58;
    scabRx = 0.32 + Math.abs(env) * 0.28;
    scabRz = -torsoRy * 0.36;
  } else if (anim.action === "ABILITY" && anim.activeAbility === "chilling_mist") {
    // Deep samurai frost-draw crouch -> sweeping 210° horizontal Uchigatana cleave!
    const env = attackEnvelope(p, 0.30, 0.58);
    const crouch = Math.sin(Math.min(1, p * 1.35) * Math.PI);
    pelvisY = -0.28 * crouch;
    pelvisRy = env * 0.58;
    torsoRx = 0.46 * crouch + 0.14;
    torsoRy = env * 1.38;
    headRy = -torsoRy * 0.58;
    armRRx = -1.25 + 0.2 * env;
    armRRy = -0.1 + env * 1.65;
    armRRz = -0.90;
    foreRRx = -0.95 + Math.max(0, env) * 0.85;
    uchiRx = -0.88 * env;
    uchiRz = 0.48 * env;
    armLRx = 0.45;
    foreLRx = -0.72;
    legRRx = -0.72 * crouch;
    shinRRx = 1.35 * crouch + 0.25;
    legLRx = 0.32 * crouch;
    shinLRx = 0.68 * crouch + 0.20;
    scabRx = 0.35 * crouch;
    scabRz = -env * 0.38;
  } else if (anim.action === "DEFLECT") {
    // Twilight Princess Hidden-Skill cross-katana deflect stance: braced knees, raised diagonal guard!
    const snap = Math.sin(Math.min(1, p * 1.4) * Math.PI * 0.5);
    const settle = p > 0.68 ? (p - 0.68) / 0.32 : 0;
    const hold = snap * (1 - settle * 0.55);
    pelvisY = -0.22 * hold - 0.04;
    pelvisRy = -0.34 * hold;
    torsoRx = 0.24 * hold;
    torsoRy = 0.42 * hold;
    headRx = -0.14 * hold;
    headRy = -0.28 * hold;
    // Right arm raises Cold Uchigatana diagonally across upper guard
    armRRx = -1.32 * hold - 0.15;
    armRRy = 0.72 * hold;
    armRRz = 0.38 * hold;
    foreRRx = -1.08 * hold - 0.30;
    uchiRx = 0.62 * hold;
    uchiRz = -0.68 * hold;
    // Left arm braces Rivers of Blood counter-diagonal
    armLRx = -0.95 * hold - 0.12;
    armLRy = -0.58 * hold;
    armLRz = -0.28 * hold;
    foreLRx = -0.92 * hold - 0.32;
    robRx = 0.54 * hold;
    robRz = 0.62 * hold;
    // Low grounded stance
    legRRx = -0.46 * hold - 0.14;
    shinRRx = 0.88 * hold + 0.28;
    legLRx = 0.28 * hold - 0.06;
    shinLRx = 0.58 * hold + 0.18;
    scabRz = -0.24 * hold;
  } else if (anim.action === "ATTACK_L" && anim.isMortalCounter) {
    // Twilight Princess Mortal Counter / Helm Splitter leaping dual-katana cleave!
    const env = attackEnvelope(p, 0.22, 0.56);
    const leap = p < 0.58 ? Math.sin((p / 0.58) * Math.PI) : 0;
    const land = p > 0.58 ? Math.sin(((p - 0.58) / 0.42) * Math.PI) : 0;
    pelvisY = leap * 0.46 - land * 0.26;
    pelvisRy = env * 0.72;
    torsoRx = 0.16 + 0.48 * Math.max(0, env);
    torsoRy = env * 1.38;
    headRy = -torsoRy * 0.55;
    armRRx = -1.78 + (env + 1) * 0.88;
    armRRy = env * 1.35;
    armRRz = -0.98 + Math.max(0, env) * 0.62;
    foreRRx = -0.92 + Math.max(0, env) * 0.84;
    uchiRx = -0.95 * Math.max(0, env);
    armLRx = -1.72 + (env + 1) * 0.84;
    armLRy = -env * 1.25;
    armLRz = 0.98 - Math.max(0, env) * 0.62;
    foreLRx = -0.92 + Math.max(0, env) * 0.84;
    robRx = -0.95 * Math.max(0, env);
    legRRx = -0.82 * leap - 0.52 * land;
    shinRRx = 1.42 * leap + 1.05 * land + 0.22;
    legLRx = 0.34 * leap - 0.40 * land;
    shinLRx = 0.92 * leap + 0.88 * land + 0.22;
    scabRx = 0.55 * leap;
    scabRz = -env * 0.42;
  } else if (anim.action === "ATTACK_L") {
    if (anim.comboStep === 1) {
      const env = attackEnvelope(p, 0.26, 0.52);
      pelvisY = -0.14 * Math.abs(env) - 0.04;
      pelvisRy = env * 0.38;
      torsoRx = 0.26;
      torsoRy = env * 1.08;
      headRy = -torsoRy * 0.52;
      armRRx = -1.18 + env * 0.58;
      armRRy = env * 1.35;
      armRRz = -0.76;
      foreRRx = -0.88 + Math.max(0, env) * 0.78;
      uchiRx = -0.82 * env;
      uchiRz = 0.35 * env;
      armLRx = 0.32;
      foreLRx = -0.68;
      legRRx = -0.48 * Math.max(0, env) - 0.14;
      shinRRx = 0.72 * Math.max(0, env) + 0.28;
      legLRx = 0.28 * Math.max(0, env);
      shinLRx = 0.42;
      scabRz = -env * 0.26;
    } else if (anim.comboStep === 2) {
      const env = attackEnvelope(p, 0.24, 0.52);
      pelvisY = -0.15 * Math.abs(env) - 0.04;
      pelvisRy = -env * 0.42;
      torsoRx = 0.28;
      torsoRy = -env * 1.15;
      headRy = -torsoRy * 0.52;
      armLRx = -1.24 + env * 0.62;
      armLRy = -env * 1.42;
      armLRz = 0.78;
      foreLRx = -0.90 + Math.max(0, env) * 0.80;
      robRx = -0.85 * env;
      robRz = -0.38 * env;
      armRRx = 0.34;
      foreRRx = -0.68;
      legLRx = -0.52 * Math.max(0, env) - 0.14;
      shinLRx = 0.76 * Math.max(0, env) + 0.28;
      legRRx = 0.28 * Math.max(0, env);
      shinRRx = 0.42;
      scabRz = env * 0.30;
    } else {
      // Hit 3: Iconic Elden Ring Powerstance Leap X-Scissor Cleave!
      const env = attackEnvelope(p, 0.30, 0.58);
      const hop = p < 0.55 ? Math.sin((p / 0.55) * Math.PI) : 0;
      const land = p > 0.55 ? Math.sin(((p - 0.55) / 0.45) * Math.PI) : 0;
      pelvisY = hop * 0.30 - land * 0.22;
      torsoRx = 0.14 + 0.38 * Math.max(0, env);
      armRRx = -1.65 + (env + 1) * 0.72;
      armLRx = -1.65 + (env + 1) * 0.72;
      armRRz = -0.96 + (env + 1) * 0.72;
      armLRz = 0.96 - (env + 1) * 0.72;
      foreRRx = -0.85 + Math.max(0, env) * 0.75;
      foreLRx = -0.85 + Math.max(0, env) * 0.75;
      uchiRx = -0.88 * Math.max(0, env);
      robRx = -0.88 * Math.max(0, env);
      legRRx = -0.68 * hop - 0.45 * land;
      shinRRx = 1.25 * hop + 0.95 * land + 0.22;
      legLRx = 0.25 * hop - 0.35 * land;
      shinLRx = 0.85 * hop + 0.80 * land + 0.22;
      scabRx = 0.46 * hop;
    }
  } else if (anim.action === "HEAL") {
    // Authentic 2-bone elbow flex tipping Crimson Flask smoothly right under the Jar Helmet rim!
    const drink = Math.sin(p * Math.PI);
    pelvisY = -0.08 * drink - 0.04;
    torsoRx = -0.18 * drink;
    headRx = -0.38 * drink;
    armLRx = -1.15 * drink - 0.15;
    armLRz = -0.22 * drink + 0.18;
    foreLRx = -1.35 * drink - 0.42;
    robRx = 0.75 * drink;
    armRRx = 0.15;
    foreRRx = -0.58;
    legRRx = -0.18;
    shinRRx = 0.36;
  } else if (anim.action === "STAGGER") {
    const recoil = Math.sin(p * Math.PI);
    pelvisY = -0.18 * recoil;
    torsoRx = -0.45 * recoil;
    torsoRy = 0.28 * recoil;
    headRx = -0.32 * recoil;
    armRRx = -0.42 * recoil;
    foreRRx = -0.78;
    armLRx = -0.42 * recoil;
    foreLRx = -0.78;
    legRRx = -0.32 * recoil;
    shinRRx = 0.65 * recoil + 0.22;
    scabRx = 0.35 * recoil;
  } else if (anim.isMoving) {
    // True 2-bone athletic Soulsborne sprint: real alternating knee drive & heel kick!
    const sr = Math.min(1.2, moveSpeed / 7.5);
    const freq = 11.4 * (0.86 + 0.14 * sr);
    const phase = t * freq;
    const stride = Math.sin(phase);
    const bounce = Math.abs(Math.cos(phase));
    pelvisY = -0.09 + bounce * 0.085 * sr;
    pelvisRy = -stride * 0.16 * sr;
    pelvisRz = -strafeDot * 0.08;
    torsoRx = 0.30 * sr;
    torsoRy = stride * 0.20 * sr;
    torsoRz = -strafeDot * 0.16;
    headRx = -0.20 * sr;
    headRz = strafeDot * 0.10;

    // Right leg & knee bend (knee bends sharply when leg swings backward/recovers!)
    legRRx = stride * 0.85 * sr - 0.18;
    shinRRx = Math.max(0.12, 0.72 + Math.cos(phase) * 0.78) * sr;
    // Left leg & knee bend (180 deg out of phase)
    legLRx = -stride * 0.85 * sr - 0.18;
    shinLRx = Math.max(0.12, 0.72 - Math.cos(phase) * 0.78) * sr;

    // Dual-katana ninja/warrior sprint arm posture with bent elbows
    armRRx = 0.36 - stride * 0.30 * sr;
    foreRRx = -0.58 - stride * 0.18 * sr;
    armRRz = -0.44;
    uchiRx = 0.34;
    armLRx = 0.36 + stride * 0.30 * sr;
    foreLRx = -0.58 + stride * 0.18 * sr;
    armLRz = 0.44;
    robRx = 0.34;

    scabRx = -0.24 * sr + bounce * 0.16;
    scabRz = stride * 0.18 + strafeDot * 0.16;
  } else {
    // Calm poised Let Me Solo Her combat breathing
    const b = Math.sin(t * 2.2);
    const b2 = Math.cos(t * 1.1);
    pelvisY = -0.04 + b * 0.018;
    torsoRx = 0.12 + b * 0.025;
    torsoRy = -0.06 + b2 * 0.03;
    headRx = -0.06 - b * 0.02;
    armRRx = -0.18 + b * 0.04;
    foreRRx = -0.52 - b * 0.05;
    uchiRx = 0.16 + b * 0.04;
    armLRx = -0.16 - b * 0.04;
    foreLRx = -0.50 + b * 0.05;
    robRx = 0.16 - b * 0.04;
    scabRx = 0.03 * b;
  }

  setPose(heroRig, "Pelvis", pelvisRx, pelvisRy, pelvisRz, spd, dt, pelvisY);
  setPose(heroRig, "Torso", torsoRx, torsoRy, torsoRz, spd, dt, 0);
  setPose(heroRig, "JarHead", headRx, headRy, headRz, spd, dt, 0);
  setPose(heroRig, "ArmR", armRRx, armRRy, armRRz, spd * 1.35, dt, 0);
  setPose(heroRig, "ForearmR", foreRRx, 0, foreRRz, spd * 1.5, dt, 0);
  setPose(heroRig, "Uchigatana", uchiRx, uchiRy, uchiRz, spd * 1.6, dt, 0);
  setPose(heroRig, "ArmL", armLRx, armLRy, armLRz, spd * 1.35, dt, 0);
  setPose(heroRig, "ForearmL", foreLRx, 0, foreLRz, spd * 1.5, dt, 0);
  setPose(heroRig, "RiversOfBlood", robRx, robRy, robRz, spd * 1.6, dt, 0);
  setPose(heroRig, "Scabbards", scabRx, 0, scabRz, spd * 0.85, dt, 0);
  setPose(heroRig, "LegR", legRRx, 0, legRRz, spd, dt, 0);
  setPose(heroRig, "ShinR", shinRRx, 0, 0, spd * 1.2, dt, 0);
  setPose(heroRig, "LegL", legLRx, 0, legLRz, spd, dt, 0);
  setPose(heroRig, "ShinL", shinLRx, 0, 0, spd * 1.2, dt, 0);
}

/**
 * 2-Bone Articulated AAA Malenia Animator:
 * Drives Pelvis, Torso, Head, Cape, ArmR -> ForearmR -> Katana, ArmL -> ForearmL,
 * LegR -> ShinR, LegL -> ShinL, and independent dual-pivot Monarch Butterfly Wings (WingL, WingR).
 */
export function updateMaleniaPose(maleniaRig, anim, dt) {
  const t = anim.elapsed || 0;
  const p = clamp01(anim.attackProgress || 0);
  const velY = anim.velY || 0;
  const moveSpeed = anim.moveSpeed || 0;
  const spd = 16;

  // Regal, lethal FromSoftware Malenia stance (Hand of Malenia trailing low behind her right side!)
  let pelvisY = 0;
  let pelvisRy = 0;
  let torsoRx = 0.04;
  let torsoRy = -0.10;
  let torsoRz = 0;
  let headRx = 0.02;
  let headRy = 0.08;

  let armRRx = 0.24;
  let armRRy = -0.10;
  let armRRz = -0.22;
  let foreRRx = -0.26;
  let katanaRx = 0.20;
  let katanaRy = 0;
  let katanaRz = 0;

  let armLRx = 0.06;
  let armLRy = 0.08;
  let armLRz = 0.18;
  let foreLRx = -0.28;

  let legRRx = -0.05;
  let shinRRx = 0.10;
  let legLRx = 0.04;
  let shinLRx = 0.06;

  let capeRx = 0.14 + Math.min(0.68, moveSpeed * 0.05) + Math.sin(t * 2.8) * 0.05;
  let capeRz = Math.sin(t * 1.7) * 0.045;
  let torsoUseShortest = false;

  const state = anim.aiState;

  if (state === "DEFEAT") {
    pelvisY = -0.84;
    torsoRx = 0.62;
    headRx = 0.52;
    armRRx = 0.55;
    foreRRx = -0.35;
    armLRx = 0.50;
    foreLRx = -0.35;
    legRRx = -1.45;
    shinRRx = 2.15;
    legLRx = -1.15;
    shinLRx = 1.85;
    capeRx = 0.25;
  } else if (state === "STAGGER") {
    // True FromSoftware one-knee poise break drop!
    const tremor = Math.sin(t * 18) * 0.025;
    pelvisY = -0.52;
    torsoRx = 0.44 + tremor;
    torsoRy = -0.18;
    headRx = 0.42;
    armRRx = 0.35;
    foreRRx = -0.45;
    armRRz = -0.56;
    katanaRx = 0.42;
    armLRx = 0.18;
    foreLRx = -0.78;
    legRRx = -1.25;
    shinRRx = 1.95; // Right knee dropped to water floor
    legLRx = -0.88;
    shinLRx = 1.25; // Left foot planted
    capeRx = 0.22;
  } else if (state === "PHASE_TRANSITION") {
    if (p < 0.34) {
      const k = easeOutCubic(p / 0.34);
      pelvisY = -0.54 * k;
      torsoRx = 0.44 * k;
      headRx = 0.42 * k;
      armRRx = 0.35 * k;
      foreRRx = -0.48 * k;
      armLRx = 0.22 * k;
      foreLRx = -0.72 * k;
      legRRx = -1.25 * k;
      shinRRx = 1.95 * k;
      legLRx = -0.85 * k;
      shinLRx = 1.20 * k;
    } else {
      const rise = easeInOutQuad((p - 0.34) / 0.52);
      pelvisY = -0.54 * (1 - rise) + 0.54 * rise;
      torsoRx = -0.28 * rise;
      headRx = -0.38 * rise;
      armRRx = -0.28 * rise;
      armRRz = -1.18 * rise;
      foreRRx = -0.18 * rise;
      armLRx = -0.28 * rise;
      armLRz = 1.18 * rise;
      foreLRx = -0.18 * rise;
      katanaRx = -0.35 * rise;
      legRRx = 0.16 * rise;
      shinRRx = 0.45 * rise;
      legLRx = 0.30 * rise;
      shinLRx = 0.58 * rise;
      capeRx = 0.78 * rise;
    }
  } else if (state === "WATERFOWL") {
    torsoUseShortest = true;
    if (anim.subPhase === "HOVER") {
      // Iconic Elden Ring Waterfowl Dance aerial crane-tuck!
      const coil = easeOutCubic(Math.min(1, p * 3.5));
      torsoRx = 0.36 * coil;
      torsoRy = -0.75 * coil;
      headRy = 0.60 * coil;
      armRRx = -2.25 * coil;
      armRRy = -0.32 * coil;
      armRRz = -0.52 * coil;
      foreRRx = -0.78 * coil;
      katanaRx = -0.58 * coil;
      armLRx = -0.68 * coil;
      foreLRx = -0.85 * coil;
      armLRz = 0.52 * coil;
      // Right knee pulled high to chest, left leg trailing gracefully!
      legRRx = -1.32 * coil;
      shinRRx = 1.98 * coil;
      legLRx = -0.22 * coil;
      shinLRx = 0.55 * coil;
      capeRx = 0.88;
    } else if (anim.subPhase === "FLURRY") {
      // Blinding bounded tornado spin (strictly within [-pi, pi]!)
      const flT = anim.flurryElapsed || 0;
      const wrappedSpin = ((flT * 19.5) % (Math.PI * 2)) - Math.PI;
      torsoRx = 0.28;
      torsoRy = wrappedSpin;
      armRRx = -1.38 + Math.sin(flT * 26.0) * 0.38;
      armRRz = -1.25;
      foreRRx = -0.35;
      katanaRx = -0.76;
      katanaRz = Math.cos(flT * 22.0) * 0.45;
      armLRx = -0.55;
      foreLRx = -0.72;
      armLRz = 0.80;
      legRRx = -0.68;
      shinRRx = 1.25;
      legLRx = 0.22;
      shinLRx = 0.65;
      capeRx = 1.08;
    } else {
      pelvisY = -0.18;
      torsoRx = 0.26;
      torsoRy = 0.25;
      armRRx = -0.55;
      foreRRx = -0.45;
      legRRx = -0.42;
      shinRRx = 0.82;
      capeRx = 0.44;
    }
  } else if (state === "SCARLET_AEONIA") {
    if (anim.subPhase === "HOVER") {
      // Fetal lotus curl suspended high in the sky
      const pulse = Math.sin(t * 7.0) * 0.08;
      torsoRx = -0.28 + pulse;
      headRx = -0.25;
      armRRx = -2.15;
      foreRRx = -0.65;
      armRRz = -0.72;
      armLRx = -2.15;
      foreLRx = -0.65;
      armLRz = 0.72;
      legRRx = -1.15;
      shinRRx = 1.85;
      legLRx = -0.95;
      shinLRx = 1.65;
      capeRx = 0.96;
    } else if (anim.subPhase === "DIVE") {
      // Meteoric spearhead plunge!
      torsoRx = 1.12;
      headRx = -0.48;
      armRRx = -2.55;
      foreRRx = -0.22;
      armLRx = -2.55;
      foreLRx = -0.22;
      legRRx = 0.22;
      shinRRx = 0.45;
      legLRx = 0.22;
      shinLRx = 0.45;
      capeRx = 1.28;
    } else {
      pelvisY = -0.42;
      torsoRx = 0.36;
      headRx = 0.24;
      armRRx = 0.28;
      foreRRx = -0.45;
      armLRx = 0.24;
      foreLRx = -0.65;
      legRRx = -1.10;
      shinRRx = 1.75;
      legLRx = -0.72;
      shinLRx = 1.08;
      capeRx = 0.35;
    }
  } else if (state === "PHANTOM_SPIRITS") {
    if (anim.subPhase === "HOVER") {
      const gesture = (anim.phantomSpawned || 0) % 2 === 0 ? 1 : -1;
      torsoRx = -0.18;
      torsoRy = gesture * 0.42;
      armRRx = -1.55;
      foreRRx = -0.45;
      armRRz = -0.58 - gesture * 0.32;
      armLRx = -1.48;
      foreLRx = -0.45;
      armLRz = 0.58 + gesture * 0.32;
      katanaRx = -0.45;
      legRRx = -0.45;
      shinRRx = 0.85;
      legLRx = 0.18;
      shinLRx = 0.45;
      capeRx = 0.85;
    } else if (anim.subPhase === "DIVE") {
      torsoRx = 0.68;
      torsoRy = 0.22;
      armRRx = -1.58;
      foreRRx = -0.12;
      katanaRx = -0.68;
      armLRx = 0.72;
      foreLRx = -0.35;
      capeRx = 1.08;
    } else {
      pelvisY = -0.16;
      torsoRx = 0.22;
      legRRx = -0.35;
      shinRRx = 0.68;
    }
  } else if (state === "THRUST") {
    if (anim.subPhase === "WINDUP") {
      const c = easeOutCubic(Math.min(1, p * 2.8));
      pelvisY = -0.34 * c;
      pelvisRy = -0.48 * c;
      torsoRx = 0.40 * c;
      torsoRy = -0.84 * c;
      headRy = 0.76 * c;
      armRRx = -0.95 * c;
      foreRRx = -0.95 * c;
      armRRy = -0.42 * c;
      katanaRx = -0.62 * c;
      armLRx = 0.45 * c;
      foreLRx = -0.55 * c;
      legRRx = -0.78 * c;
      shinRRx = 1.38 * c;
      legLRx = 0.35 * c;
      shinLRx = 0.58 * c;
    } else if (anim.subPhase === "ACTIVE") {
      pelvisY = -0.22;
      pelvisRy = 0.32;
      torsoRx = 0.48;
      torsoRy = 0.34;
      headRy = -0.30;
      armRRx = -1.58;
      foreRRx = -0.08; // Prosthetic arm snaps dead-straight into piercing thrust!
      katanaRx = -0.82;
      armLRx = 0.92;
      foreLRx = -0.25;
      legRRx = -0.62;
      shinRRx = 0.98;
      legLRx = 0.58;
      shinLRx = 0.35;
      capeRx = 1.02;
    } else {
      pelvisY = -0.08;
      torsoRx = 0.16;
      armRRx = -0.42;
      foreRRx = -0.38;
      capeRx = 0.35;
    }
  } else if (state === "TRIPLE_SLASH" || state === "ROT_COMBO") {
    const total = state === "ROT_COMBO" ? 4 : 3;
    const localP = (p * total) % 1.0;
    const env = attackEnvelope(localP, 0.26, 0.56);
    const swingDir = (anim.swingCount || 0) % 2 === 0 ? 1 : -1;
    pelvisY = -0.14 * Math.abs(env) - 0.04;
    pelvisRy = swingDir * env * 0.38;
    torsoRx = 0.26;
    torsoRy = swingDir * env * 1.18;
    headRy = -torsoRy * 0.55;
    armRRx = -1.25 + env * 0.52 * swingDir;
    armRRy = swingDir * env * 1.25;
    armRRz = -0.78;
    foreRRx = -0.82 + Math.max(0, env) * 0.72;
    katanaRx = -0.76 * env;
    katanaRz = swingDir * 0.44 * env;
    armLRx = 0.35;
    foreLRx = -0.62;
    legRRx = -0.42 * Math.max(0, swingDir * env) - 0.12;
    shinRRx = 0.68 * Math.max(0, swingDir * env) + 0.24;
    legLRx = -0.42 * Math.max(0, -swingDir * env) - 0.12;
    shinLRx = 0.68 * Math.max(0, -swingDir * env) + 0.24;
    capeRx = 0.62 + Math.abs(env) * 0.36;
  } else if (state === "UPWARD_SLAM" || state === "DIVE_SLAM") {
    if (anim.subPhase === "WINDUP") {
      const raise = easeOutCubic(Math.min(1, p * 2.2));
      torsoRx = -0.28 * raise;
      torsoRy = -0.35 * raise;
      armRRx = -2.45 * raise;
      foreRRx = -0.62 * raise;
      armRRz = -0.32 * raise;
      katanaRx = -0.48 * raise;
      armLRx = -1.05 * raise;
      foreLRx = -0.58 * raise;
      legRRx = -0.68 * raise;
      shinRRx = 1.15 * raise;
      capeRx = 0.82 * raise;
    } else {
      pelvisY = -0.28;
      torsoRx = 0.58;
      torsoRy = 0.34;
      armRRx = -0.32;
      foreRRx = -0.18;
      katanaRx = 0.48;
      armLRx = 0.55;
      foreLRx = -0.45;
      legRRx = -0.65;
      shinRRx = 1.15;
      legLRx = 0.35;
      shinLRx = 0.58;
      capeRx = 0.88;
    }
  } else if (anim.isMoving) {
    // Signature calm ominous Malenia stalk vs aerodynamic gap-closing dash with real knee flex!
    const freq = anim.isDashing ? 11.4 : 4.2;
    const phase = t * freq;
    const stride = Math.sin(phase);
    const lift = Math.abs(Math.cos(phase));
    pelvisY = lift * (anim.isDashing ? 0.065 : 0.032) - (anim.isDashing ? 0.08 : 0.02);
    pelvisRy = -stride * (anim.isDashing ? 0.15 : 0.09);
    torsoRx = anim.isDashing ? 0.42 : 0.05;
    torsoRy = stride * (anim.isDashing ? 0.18 : 0.08) - 0.10;
    headRx = anim.isDashing ? -0.24 : 0.02;

    const legAmp = anim.isDashing ? 0.82 : 0.38;
    const kneeAmp = anim.isDashing ? 0.72 : 0.28;
    legRRx = stride * legAmp - (anim.isDashing ? 0.16 : 0.04);
    shinRRx = Math.max(0.06, kneeAmp + Math.cos(phase) * kneeAmp);
    legLRx = -stride * legAmp - (anim.isDashing ? 0.16 : 0.04);
    shinLRx = Math.max(0.06, kneeAmp - Math.cos(phase) * kneeAmp);

    armRRx = anim.isDashing ? 0.65 : 0.26 - stride * 0.07;
    foreRRx = anim.isDashing ? -0.32 : -0.28;
    armRRz = -0.26;
    katanaRx = anim.isDashing ? 0.38 : 0.20;
    armLRx = anim.isDashing ? 0.50 : 0.05 + stride * 0.14;
    foreLRx = anim.isDashing ? -0.38 : -0.28;
    armLRz = 0.22;
    capeRx = anim.isDashing ? 0.96 : 0.24 + lift * 0.06;
  } else {
    const breathe = Math.sin(t * 1.9);
    pelvisY = breathe * 0.02;
    armRRx = 0.24 + breathe * 0.03;
    foreRRx = -0.26 - breathe * 0.03;
    katanaRx = 0.20 + breathe * 0.02;
  }

  capeRx += Math.max(-0.25, Math.min(0.45, -velY * 0.06));

  setPose(maleniaRig, "Pelvis", 0, pelvisRy, 0, spd, dt, pelvisY);
  setPose(maleniaRig, "Torso", torsoRx, torsoRy, torsoRz, spd, dt, 0, torsoUseShortest);
  setPose(maleniaRig, "Head", headRx, headRy, 0, spd, dt, 0);
  setPose(maleniaRig, "ArmR", armRRx, armRRy, armRRz, spd * 1.35, dt, 0);
  setPose(maleniaRig, "ForearmR", foreRRx, 0, 0, spd * 1.5, dt, 0);
  setPose(maleniaRig, "Katana", katanaRx, katanaRy, katanaRz, spd * 1.6, dt, 0);
  setPose(maleniaRig, "ArmL", armLRx, armLRy, armLRz, spd * 1.15, dt, 0);
  setPose(maleniaRig, "ForearmL", foreLRx, 0, 0, spd * 1.25, dt, 0);
  setPose(maleniaRig, "LegR", legRRx, 0, 0, spd, dt, 0);
  setPose(maleniaRig, "ShinR", shinRRx, 0, 0, spd * 1.2, dt, 0);
  setPose(maleniaRig, "LegL", legLRx, 0, 0, spd, dt, 0);
  setPose(maleniaRig, "ShinL", shinLRx, 0, 0, spd * 1.2, dt, 0);
  setPose(maleniaRig, "Cape", capeRx, 0, capeRz, spd * 0.78, dt, 0);

  // Independent Dual-Pivot Goddess of Rot Monarch Butterfly Wings & Phase 1 -> Phase 2 Armor Shed!
  const p1Armor = maleniaRig.p1ArmorMeshes;
  if (Array.isArray(p1Armor)) {
    const showP1Armor = !anim.wingsVisible;
    for (const mesh of p1Armor) {
      mesh.visible = showP1Armor;
    }
  }
  const wings = maleniaRig.nodes.WingsGroup;
  const wingL = maleniaRig.nodes.WingL;
  const wingR = maleniaRig.nodes.WingR;
  if (wings) {
    if (anim.wingsVisible) {
      wings.visible = true;
      const targetScale = anim.wingsScale ?? 1.0;
      const next = lerp(wings.scale.x, targetScale, Math.min(1, dt * 4.5));
      wings.scale.set(next, next, next);
      const isAerial = state === "SCARLET_AEONIA" || state === "PHANTOM_SPIRITS" || state === "WATERFOWL";
      const isDive = state === "SCARLET_AEONIA" && anim.subPhase === "DIVE";
      const flapFreq = isAerial ? 6.8 : 2.5;
      const flapAmp = isDive ? 0.05 : isAerial ? 0.42 : 0.18;
      const baseSweep = isDive ? 0.85 : isAerial ? 0.15 : 0.10;
      const flap = Math.sin(t * flapFreq) * flapAmp + baseSweep;
      const pitchWave = Math.cos(t * flapFreq) * (isAerial ? 0.14 : 0.06);

      if (wingL && wingR) {
        wingL.rotation.y = lerp(wingL.rotation.y, flap, Math.min(1, dt * 12));
        wingR.rotation.y = lerp(wingR.rotation.y, -flap, Math.min(1, dt * 12));
        wingL.rotation.x = lerp(wingL.rotation.x, pitchWave, Math.min(1, dt * 10));
        wingR.rotation.x = lerp(wingR.rotation.x, pitchWave, Math.min(1, dt * 10));
      } else {
        wings.rotation.x = pitchWave;
      }
    } else {
      wings.visible = false;
      wings.scale.setScalar(0.01);
    }
  }
}
