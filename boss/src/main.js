import * as THREE from "three";
import {
  ABILITY_DEFS,
  createCombatState,
  resetFight,
  tryUseFlask,
  tryUseAbility,
  tryLightAttack,
  tryRoll,
  applyHitToBoss,
  applyHitToPlayer,
  tickCombat
} from "./combat-state.js";
import { initScene } from "./scene.js";
import { updateHeroPose, updateMaleniaPose } from "./animator.js";
import { createVfxSystem } from "./vfx.js";
import { createAudioEngine } from "./audio.js";
import { createHud } from "./hud.js";
import { createMaleniaAI } from "./malenia-ai.js";

const ARENA_RADIUS = 19.6;

async function boot() {
  const canvas = document.getElementById("boss-canvas");
  const hudRoot = document.getElementById("hud-root");
  if (!canvas || !hudRoot) return;

  const sceneApi = await initScene(canvas);
  const vfx = createVfxSystem(sceneApi.scene, sceneApi.aeoniaMesh);
  const audio = createAudioEngine();
  const combat = createCombatState();
  resetFight(combat, "TITLE");
  const bossAI = createMaleniaAI();

  const heroObj = sceneApi.heroRig.root;
  const bossObj = sceneApi.maleniaRig.root;

  const keys = new Set();
  let bufferedInput = null;
  let bufferTimer = 0;

  let hitstopTimer = 0;
  let shakeIntensity = 0;
  let rollDir = new THREE.Vector3(0, 0, -1);
  let footstepTimer = 0;
  let stepAfterimageTimer = 0;
  let lastRenderedMode = "TITLE";
  let prevBossPos = new THREE.Vector3(0, 0, -9.5);
  let heroStrafeDot = 0;
  let corpsePilerSlashes = 0;

  function addShake(amount) {
    shakeIntensity = Math.min(1.0, Math.max(shakeIntensity, amount));
  }

  function bufferAction(type, payload = null) {
    bufferedInput = { type, payload };
    bufferTimer = 0.16;
  }

  function getMoveVector() {
    const forward = new THREE.Vector3();
    sceneApi.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1);
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const move = new THREE.Vector3();
    if (keys.has("KeyW") || keys.has("ArrowUp")) move.add(forward);
    if (keys.has("KeyS") || keys.has("ArrowDown")) move.sub(forward);
    if (keys.has("KeyD") || keys.has("ArrowRight")) move.add(right);
    if (keys.has("KeyA") || keys.has("ArrowLeft")) move.sub(right);
    if (move.lengthSq() > 0.001) move.normalize();
    return move;
  }

  function faceBossInstant() {
    const dx = bossObj.position.x - heroObj.position.x;
    const dz = bossObj.position.z - heroObj.position.z;
    if (dx * dx + dz * dz > 0.001) {
      heroObj.rotation.y = Math.atan2(dx, dz);
    }
  }

  function resetPositionsAndScene(targetMode) {
    resetFight(combat, targetMode);
    bossAI.reset();
    vfx.clearAll();
    vfx.setPetalMood(0, 0);
    sceneApi.setPhaseMood(0, true);
    audio.setPhase(1);
    hitstopTimer = 0;
    shakeIntensity = 0;
    bufferedInput = null;
    bufferTimer = 0;

    heroObj.position.set(0, 0, 8.5);
    heroObj.rotation.y = Math.PI;
    bossObj.position.set(0, 0, -9.5);
    bossObj.rotation.y = 0;
    document.body.classList.remove("mode-defeat");
    hud.showOverlay(targetMode, combat);
    lastRenderedMode = targetMode;
  }

  function handleStart() {
    audio.unlock();
    resetPositionsAndScene("FIGHT");
    hud.flashBanner("MALENIA, BLADE OF MIQUELLA", "gold");
  }

  function handleRetry() {
    audio.unlock();
    resetPositionsAndScene("FIGHT");
  }

  function handleToggleMute() {
    const m = audio.toggleMute();
    if (!m) audio.unlock();
    hud.setMuted(m);
  }

  function executeFlask() {
    const res = tryUseFlask(combat);
    if (!res.ok) return false;
    audio.play("flask");
    vfx.spawnStatusBurst(new THREE.Vector3(heroObj.position.x, 1.0, heroObj.position.z), "HEAL");
    return true;
  }

  function executeAbility(id) {
    const res = tryUseAbility(combat, id);
    if (!res.ok) return false;
    if (id === "bloodhound_step") {
      const mv = getMoveVector();
      rollDir.copy(mv.lengthSq() > 0.01 ? mv : new THREE.Vector3(Math.sin(heroObj.rotation.y), 0, Math.cos(heroObj.rotation.y)));
      heroObj.rotation.y = Math.atan2(rollDir.x, rollDir.z);
      stepAfterimageTimer = 0;
      audio.play("bloodhound");
      vfx.spawnBloodhoundAfterimage(heroObj.position, heroObj.rotation.y);
      sceneApi.addWaterRipple(heroObj.position.x, heroObj.position.z, 1.1);
    } else if (id === "corpse_piler") {
      faceBossInstant();
      corpsePilerSlashes = 1;
      audio.play("heavy_blood");
      vfx.spawnSlashRibbon({
        pos: new THREE.Vector3(heroObj.position.x, 1.10, heroObj.position.z),
        yaw: heroObj.rotation.y,
        radius: 4.5,
        arc: Math.PI * 1.15,
        thickness: 0.92,
        color: "#ff1e24",
        tiltZ: 0.28,
        duration: 0.30,
        spinSpeed: 9.0
      });
      addShake(0.20);
    } else if (id === "chilling_mist") {
      faceBossInstant();
      audio.play("frost_mist");
      vfx.spawnFrostCone(heroObj.position, heroObj.rotation.y, ABILITY_DEFS.chilling_mist.range);
      sceneApi.addWaterRipple(heroObj.position.x, heroObj.position.z, 1.0);
    }
    return true;
  }

  function executeLightAttack() {
    const res = tryLightAttack(combat);
    if (!res.ok) return false;
    faceBossInstant();
    audio.play("swing");
    const isBlood = res.comboStep === 2;
    const isCross = res.comboStep === 3;
    vfx.spawnSlashRibbon({
      pos: new THREE.Vector3(heroObj.position.x, 1.12, heroObj.position.z),
      yaw: heroObj.rotation.y,
      radius: isCross ? 3.2 : 2.75,
      arc: Math.PI * 0.95,
      thickness: 0.55,
      color: isBlood ? "#ff262e" : "#9feaff",
      tiltZ: isBlood ? -0.35 : 0.32,
      duration: 0.20,
      spinSpeed: isBlood ? -9 : 9
    });
    if (isCross) {
      vfx.spawnSlashRibbon({
        pos: new THREE.Vector3(heroObj.position.x, 1.18, heroObj.position.z),
        yaw: heroObj.rotation.y,
        radius: 3.3,
        arc: Math.PI * 1.05,
        thickness: 0.55,
        color: "#ff262e",
        tiltZ: -0.38,
        duration: 0.22,
        spinSpeed: -10
      });
    }
    return true;
  }

  function executeRoll() {
    const res = tryRoll(combat);
    if (!res.ok) return false;
    const mv = getMoveVector();
    rollDir.copy(mv.lengthSq() > 0.01 ? mv : new THREE.Vector3(Math.sin(heroObj.rotation.y), 0, Math.cos(heroObj.rotation.y)));
    heroObj.rotation.y = Math.atan2(rollDir.x, rollDir.z);
    audio.play("swing");
    sceneApi.addWaterRipple(heroObj.position.x, heroObj.position.z, 0.9);
    return true;
  }

  const hud = createHud(hudRoot, {
    onStart: handleStart,
    onRetry: handleRetry,
    onToggleMute: handleToggleMute,
    onFlask: () => bufferAction("flask"),
    onAbility: (id) => bufferAction("ability", id)
  });
  hud.showOverlay("TITLE", combat);
  hud.setMuted(audio.isMuted());

  // Input listeners
  window.addEventListener("keydown", (e) => {
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);

    if (e.code === "KeyM") {
      handleToggleMute();
      return;
    }

    if (combat.mode === "TITLE" && (e.code === "Enter" || e.code === "Space")) {
      handleStart();
      return;
    }

    if ((combat.mode === "DEFEAT" || combat.mode === "VICTORY") && e.code === "Enter") {
      handleRetry();
      return;
    }

    if (combat.mode !== "FIGHT") return;

    if (e.code === "Space" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
      bufferAction("roll");
    } else if (e.code === "KeyJ") {
      bufferAction("light");
    } else if (e.code === "KeyR" || e.code === "Digit1") {
      bufferAction("flask");
    } else if (e.code === "KeyK" || e.code === "Digit2") {
      bufferAction("ability", "corpse_piler");
    } else if (e.code === "KeyE" || e.code === "Digit3") {
      bufferAction("ability", "chilling_mist");
    } else if (e.code === "KeyF" || e.code === "Digit4") {
      bufferAction("ability", "bloodhound_step");
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  canvas.addEventListener("mousedown", (e) => {
    if (combat.mode !== "FIGHT") return;
    audio.unlock();
    if (e.button === 0) bufferAction("light");
    else if (e.button === 2) bufferAction("ability", "corpse_piler");
  });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  window.addEventListener("resize", () => sceneApi.resize());

  function onPlayerHit(hitSpec) {
    const res = applyHitToPlayer(combat, hitSpec);
    if (res.blockedByIFrames) return;
    if (!res.hit) return;

    audio.play("hit_player");
    addShake(0.42);
    sceneApi.pulseChroma(0.75);
    hitstopTimer = 0.045;
    vfx.spawnHitSparks(new THREE.Vector3(heroObj.position.x, 1.15, heroObj.position.z), "#ff2c24", 16, 8.5);
    if (res.bossHealed > 0) {
      vfx.spawnLifestealArc(
        new THREE.Vector3(heroObj.position.x, 1.2, heroObj.position.z),
        new THREE.Vector3(bossObj.position.x, 1.8, bossObj.position.z)
      );
    }
    if (res.rotProcced) {
      hud.flashBanner("SCARLET ROT", "rot");
    }
    if (res.playerDied) {
      audio.play("death");
      document.body.classList.add("mode-defeat");
    }
  }

  function tryDamageBoss({ range, damage, poise, bleed, frost, coneCos = -0.25 }) {
    const dx = bossObj.position.x - heroObj.position.x;
    const dz = bossObj.position.z - heroObj.position.z;
    const dist = Math.hypot(dx, dz);
    // Allow hitting Malenia when grounded or low-flying
    if (dist > range || bossObj.position.y > 2.4) return false;

    const fwdX = Math.sin(heroObj.rotation.y);
    const fwdZ = Math.cos(heroObj.rotation.y);
    const dot = dist > 0.01 ? (dx * fwdX + dz * fwdZ) / dist : 1;
    if (dot < coneCos && dist > 1.8) return false;

    const res = applyHitToBoss(combat, { damage, poise, bleed, frost });
    if (res.damageDealt <= 0) return false;

    const hitPos = new THREE.Vector3(bossObj.position.x, 1.45, bossObj.position.z);
    vfx.spawnHitSparks(hitPos, bleed > frost ? "#ff2c28" : "#9beeff", 14, 8.0);
    audio.play("hit_steel");
    hitstopTimer = res.bleedProc || res.frostProc || res.poiseBreak ? 0.075 : 0.04;
    addShake(res.bleedProc || res.frostProc ? 0.36 : 0.14);

    if (res.bleedProc) {
      vfx.spawnStatusBurst(hitPos, "BLEED");
      audio.play("bleed_proc");
      sceneApi.pulseChroma(0.95);
      hud.flashBanner("HEMORRHAGE", "bleed");
    }
    if (res.frostProc) {
      vfx.spawnStatusBurst(hitPos, "FROST");
      audio.play("frost_proc");
      sceneApi.pulseChroma(0.85);
      hud.flashBanner("FROSTBITE", "frost");
    }
    if (res.poiseBreak) {
      audio.play("poise_break");
      sceneApi.pulseChroma(0.80);
      hud.flashBanner("STANCE BROKEN", "gold");
    }
    if (res.victory) {
      audio.play("victory");
      vfx.setPetalMood(1, 0.85);
    }
    return true;
  }

  // Camera spring vectors
  const camTargetPos = new THREE.Vector3(0, 4.2, 14.5);
  const camLookTarget = new THREE.Vector3(0, 1.6, 0);
  let lastTime = performance.now();
  let wallClock = 0;

  function loop(now) {
    requestAnimationFrame(loop);
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    wallClock += rawDt;

    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - rawDt);
      sceneApi.renderFrame();
      return;
    }

    const dt = rawDt;

    // Drain input buffer if player is ready to act
    if (bufferTimer > 0) {
      bufferTimer = Math.max(0, bufferTimer - dt);
      if (combat.mode === "FIGHT" && combat.player.action === "IDLE" && bufferedInput) {
        let ok = false;
        if (bufferedInput.type === "roll") ok = executeRoll();
        else if (bufferedInput.type === "light") ok = executeLightAttack();
        else if (bufferedInput.type === "flask") ok = executeFlask();
        else if (bufferedInput.type === "ability") ok = executeAbility(bufferedInput.payload);
        if (ok) {
          bufferedInput = null;
          bufferTimer = 0;
        }
      }
      if (bufferTimer === 0) bufferedInput = null;
    }

    // Player movement & active attack hit windows
    const p = combat.player;
    let isMoving = false;
    let heroMoveSpeed = 0;
    heroStrafeDot *= Math.max(0, 1 - dt * 10);
    if (combat.mode === "FIGHT") {
      if (p.action === "IDLE" || p.action === "HEAL") {
        const mv = getMoveVector();
        if (mv.lengthSq() > 0.001) {
          isMoving = true;
          const speed = p.action === "HEAL" ? 2.4 : 7.6;
          heroMoveSpeed = speed;
          const camRight = new THREE.Vector3();
          sceneApi.camera.getWorldDirection(camRight);
          camRight.y = 0;
          camRight.normalize().cross(new THREE.Vector3(0, 1, 0));
          heroStrafeDot = THREE.MathUtils.clamp(mv.dot(camRight), -1, 1);
          heroObj.position.addScaledVector(mv, speed * dt);
          const desiredYaw = Math.atan2(mv.x, mv.z);
          let diff = desiredYaw - heroObj.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          heroObj.rotation.y += diff * Math.min(1, dt * 14);

          footstepTimer -= dt;
          if (footstepTimer <= 0) {
            footstepTimer = 0.28;
            sceneApi.addWaterRipple(heroObj.position.x, heroObj.position.z, 0.45);
          }
        }
      } else if (p.action === "ROLL") {
        heroObj.position.addScaledVector(rollDir, 11.4 * dt);
      } else if (p.action === "ABILITY" && p.activeAbility === "bloodhound_step") {
        heroObj.position.addScaledVector(rollDir, 17.5 * dt);
        stepAfterimageTimer -= dt;
        if (stepAfterimageTimer <= 0) {
          stepAfterimageTimer = 0.08;
          vfx.spawnBloodhoundAfterimage(heroObj.position, heroObj.rotation.y);
          sceneApi.addWaterRipple(heroObj.position.x, heroObj.position.z, 0.7);
        }
      } else if (p.action === "ATTACK_L" && !p.hitHasConnected) {
        const prog = 1 - p.actionTimer / Math.max(0.01, p.actionDuration);
        // Subtle forward step on swing
        if (prog < 0.45) {
          heroObj.position.x += Math.sin(heroObj.rotation.y) * 3.8 * dt;
          heroObj.position.z += Math.cos(heroObj.rotation.y) * 3.8 * dt;
        }
        if (prog >= 0.25 && prog <= 0.68) {
          const step = p.comboStep;
          const hit = tryDamageBoss({
            range: step === 3 ? 4.2 : 3.7,
            damage: step === 3 ? 135 : 88,
            poise: step === 3 ? 22 : 12,
            bleed: step === 2 ? 26 : step === 3 ? 20 : 0,
            frost: step === 1 ? 26 : step === 3 ? 20 : 0
          });
          if (hit) p.hitHasConnected = true;
        }
      } else if (p.action === "ABILITY") {
        const def = ABILITY_DEFS[p.activeAbility];
        const prog = 1 - p.actionTimer / Math.max(0.01, p.actionDuration);
        // Sync Corpse Piler's 2nd and 3rd crimson wave slashes with its 3-slash animation!
        if (p.activeAbility === "corpse_piler") {
          if (prog < 0.78) {
            heroObj.position.x += Math.sin(heroObj.rotation.y) * 2.4 * dt;
            heroObj.position.z += Math.cos(heroObj.rotation.y) * 2.4 * dt;
          }
          if (corpsePilerSlashes === 1 && prog >= 0.42) {
            corpsePilerSlashes = 2;
            audio.play("heavy_blood");
            vfx.spawnSlashRibbon({
              pos: new THREE.Vector3(heroObj.position.x, 1.32, heroObj.position.z),
              yaw: heroObj.rotation.y + 0.25,
              radius: 4.9,
              arc: Math.PI * 1.25,
              thickness: 0.90,
              color: "#ff4828",
              tiltZ: -0.32,
              duration: 0.30,
              spinSpeed: -9.5
            });
            addShake(0.18);
          } else if (corpsePilerSlashes === 2 && prog >= 0.72) {
            corpsePilerSlashes = 3;
            audio.play("heavy_blood");
            vfx.spawnSlashRibbon({
              pos: new THREE.Vector3(heroObj.position.x, 1.20, heroObj.position.z),
              yaw: heroObj.rotation.y,
              radius: 5.4,
              arc: Math.PI * 1.45,
              thickness: 1.0,
              color: "#ff161e",
              tiltZ: 0.12,
              duration: 0.34,
              spinSpeed: 11.0
            });
            addShake(0.28);
          }
        }
        if (def && def.hitWindow && !p.hitHasConnected) {
          if (prog >= def.hitWindow[0] && prog <= def.hitWindow[1]) {
            const hit = tryDamageBoss({
              range: def.range,
              damage: def.damage,
              poise: def.poise,
              bleed: def.bleed,
              frost: def.frost,
              coneCos: 0.1
            });
            if (hit) p.hitHasConnected = true;
          }
        }
      }

      // Clamp player within circular Haligtree Roots pool
      const pr = Math.hypot(heroObj.position.x, heroObj.position.z);
      if (pr > ARENA_RADIUS) {
        const k = ARENA_RADIUS / pr;
        heroObj.position.x *= k;
        heroObj.position.z *= k;
      }
    }

    const inRotPuddle = combat.mode === "FIGHT" && vfx.isPositionInRotPuddle(heroObj.position.x, heroObj.position.z);
    tickCombat(combat, dt, { inRotPuddle });

    // Boss AI update
    const aiAnim = bossAI.update(dt, {
      combat,
      bossObj,
      playerObj: heroObj,
      vfx,
      audio,
      sceneApi,
      hud,
      addShake,
      onPlayerHit
    });

    // Compute real boss velocity for dynamic cape billow & movement feel
    const bossVelX = (bossObj.position.x - prevBossPos.x) / Math.max(0.001, dt);
    const bossVelY = (bossObj.position.y - prevBossPos.y) / Math.max(0.001, dt);
    const bossVelZ = (bossObj.position.z - prevBossPos.z) / Math.max(0.001, dt);
    const bossMoveSpeed = Math.hypot(bossVelX, bossVelZ);
    prevBossPos.copy(bossObj.position);

    // Update character animations
    const heroProg = p.actionDuration > 0 ? 1 - p.actionTimer / p.actionDuration : 0;
    updateHeroPose(
      sceneApi.heroRig,
      {
        elapsed: wallClock,
        action: p.action,
        activeAbility: p.activeAbility,
        comboStep: p.comboStep,
        actionProgress: THREE.MathUtils.clamp(heroProg, 0, 1),
        isMoving,
        moveSpeed: heroMoveSpeed,
        strafeDot: heroStrafeDot
      },
      dt
    );

    updateMaleniaPose(
      sceneApi.maleniaRig,
      {
        elapsed: wallClock,
        velY: bossVelY,
        moveSpeed: bossMoveSpeed,
        ...aiAnim
      },
      dt
    );

    // Camera choreography: Fog Gate orbit -> Third-Person Lock-On
    if (combat.mode === "TITLE") {
      const ang = wallClock * 0.16;
      camTargetPos.set(Math.sin(ang) * 14.5, 4.4 + Math.sin(wallClock * 0.4) * 0.4, Math.cos(ang) * 14.5);
      camLookTarget.set(0, 1.8, -2.5);
    } else if (combat.mode === "PHASE_TRANSITION") {
      const ang = wallClock * 0.65;
      camTargetPos.set(bossObj.position.x + Math.sin(ang) * 9.5, 3.6, bossObj.position.z + Math.cos(ang) * 9.5);
      camLookTarget.set(bossObj.position.x, bossObj.position.y + 2.0, bossObj.position.z);
    } else {
      // Smooth third-person over-the-shoulder lock-on framing Let Me Solo Her & Malenia
      const toBoss = new THREE.Vector3().subVectors(bossObj.position, heroObj.position);
      toBoss.y = 0;
      const dist = Math.max(1.5, toBoss.length());
      toBoss.normalize();
      const zoomExtra = aiAnim.aerialZoom * 3.8;
      const camDist = 6.2 + zoomExtra + Math.min(2.2, dist * 0.12);
      const camHeight = 3.1 + aiAnim.aerialZoom * 1.4;

      // Slight right-shoulder offset so Jar Helmet never blocks Malenia
      const right = new THREE.Vector3(-toBoss.z, 0, toBoss.x);
      camTargetPos
        .copy(heroObj.position)
        .addScaledVector(toBoss, -camDist)
        .addScaledVector(right, 0.85);
      camTargetPos.y = camHeight;

      // Keep camera inside outer pillars
      const cr = Math.hypot(camTargetPos.x, camTargetPos.z);
      if (cr > 21.2) {
        const k = 21.2 / cr;
        camTargetPos.x *= k;
        camTargetPos.z *= k;
      }

      camLookTarget
        .copy(heroObj.position)
        .lerp(bossObj.position, 0.62);
      camLookTarget.y = 1.65 + bossObj.position.y * 0.45;
    }

    sceneApi.camera.position.lerp(camTargetPos, Math.min(1, dt * 6.5));
    if (shakeIntensity > 0.005) {
      sceneApi.camera.position.x += (Math.random() - 0.5) * shakeIntensity * 0.7;
      sceneApi.camera.position.y += (Math.random() - 0.5) * shakeIntensity * 0.55;
      shakeIntensity = Math.max(0, shakeIntensity - dt * 2.6);
    }
    sceneApi.camera.lookAt(camLookTarget);

    // Dynamic AAA Combat Camera FOV kick (widen on Bloodhound/Waterfowl/Corpse Piler, tighten on Phase 2 reveal!)
    const targetFov =
      combat.mode === "PHASE_TRANSITION"
        ? 43
        : p.action === "ABILITY" && p.activeAbility === "bloodhound_step"
          ? 56
          : p.action === "ABILITY" && p.activeAbility === "corpse_piler"
            ? 52
            : aiAnim.aerialZoom > 0.35
              ? 54
              : 48;
    if (Math.abs(sceneApi.camera.fov - targetFov) > 0.05) {
      sceneApi.camera.fov += (targetFov - sceneApi.camera.fov) * Math.min(1, dt * 6.5);
      sceneApi.camera.updateProjectionMatrix();
    }

    const lowHpRatio = combat.mode === "FIGHT" ? Math.max(0, (0.32 - combat.player.hp / combat.player.maxHp) / 0.32) : 0;
    sceneApi.updateScene(dt, wallClock, bossObj.position, heroObj.position, lowHpRatio);
    vfx.update(dt, wallClock);
    sceneApi.renderFrame();

    // Sync HUD & mode overlays
    if (combat.mode !== lastRenderedMode) {
      lastRenderedMode = combat.mode;
      hud.showOverlay(combat.mode, combat);
      if (combat.mode === "DEFEAT") {
        audio.play("death");
        document.body.classList.add("mode-defeat");
      }
    }
    hud.render(combat);
  }

  requestAnimationFrame(loop);
}

boot().catch((err) => {
  console.error("Failed to initialize Malenia bossfight:", err);
});
