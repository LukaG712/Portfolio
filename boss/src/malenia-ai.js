import * as THREE from "three";
import { PHASE_CONFIG } from "./combat-state.js";

const ARENA_MAX_RADIUS = 19.8;

function clampArena(pos) {
  const r = Math.hypot(pos.x, pos.z);
  if (r > ARENA_MAX_RADIUS) {
    const k = ARENA_MAX_RADIUS / r;
    pos.x *= k;
    pos.z *= k;
  }
}

export function createMaleniaAI() {
  const ai = {
    state: "STALK",
    subPhase: "IDLE",
    timer: 0,
    duration: 1.0,
    decisionCooldown: 1.1,
    waterfowlCooldown: 9.0,
    aeoniaCooldown: 14.0,
    phantomCooldown: 12.0,
    phase2Opened: false,
    transitionStarted: false,
    flurryIndex: 0,
    flurryTick: 0,
    flurryElapsed: 0,
    hitTriggered: false,
    swingCount: 0,
    phantomSpawned: 0,
    lungeDir: new THREE.Vector3(0, 0, 1),
    targetSnap: new THREE.Vector3(),
    dashDir: 1,
    isMoving: false,
    isDashing: false,
    aerialZoom: 0
  };

  function reset() {
    ai.state = "STALK";
    ai.subPhase = "IDLE";
    ai.timer = 0;
    ai.duration = 1.0;
    ai.decisionCooldown = 1.0;
    ai.waterfowlCooldown = 7.5;
    ai.aeoniaCooldown = 0;
    ai.phantomCooldown = 9.0;
    ai.phase2Opened = false;
    ai.transitionStarted = false;
    ai.flurryIndex = 0;
    ai.flurryTick = 0;
    ai.flurryElapsed = 0;
    ai.hitTriggered = false;
    ai.swingCount = 0;
    ai.phantomSpawned = 0;
    ai.aerialZoom = 0;
    ai.isMoving = false;
    ai.isDashing = false;
  }

  function startAttack(name, bossPos, playerPos, ctx) {
    ai.state = name;
    ai.timer = 0;
    ai.hitTriggered = false;
    ai.swingCount = 0;
    ai.flurryIndex = 0;
    ai.flurryTick = 0;
    ai.flurryElapsed = 0;
    ai.phantomSpawned = 0;
    ai.isMoving = false;
    ai.isDashing = false;

    const toPlayer = new THREE.Vector3().subVectors(playerPos, bossPos);
    toPlayer.y = 0;
    if (toPlayer.lengthSq() > 0.001) toPlayer.normalize();
    ai.lungeDir.copy(toPlayer);
    ai.targetSnap.copy(playerPos);

    const isP2 = ctx.combat.boss.phase === 2;

    if (name === "TRIPLE_SLASH") {
      ai.subPhase = "WINDUP";
      ai.duration = isP2 ? 1.55 : 1.75;
    } else if (name === "ROT_COMBO") {
      ai.subPhase = "WINDUP";
      ai.duration = 1.95;
    } else if (name === "THRUST") {
      ai.subPhase = "WINDUP";
      ai.duration = isP2 ? 1.45 : 1.65;
      ctx.vfx.spawnStatusBurst(new THREE.Vector3(bossPos.x, 1.5, bossPos.z), "GLINT");
      ctx.audio.play("waterfowl_glint");
    } else if (name === "UPWARD_SLAM") {
      ai.subPhase = "WINDUP";
      ai.duration = 1.72;
    } else if (name === "DIVE_SLAM") {
      ai.subPhase = "WINDUP";
      ai.duration = 1.55;
    } else if (name === "WATERFOWL") {
      ai.subPhase = "HOVER";
      ai.duration = 3.55;
      ai.waterfowlCooldown = isP2 ? 14.0 : 16.5;
      ctx.vfx.spawnStatusBurst(new THREE.Vector3(bossPos.x, 3.6, bossPos.z), "GLINT");
      ctx.audio.play("waterfowl_glint");
      ctx.hud.flashBanner(isP2 ? "ROT WATERFOWL DANCE" : "WATERFOWL DANCE", isP2 ? "rot" : "gold");
    } else if (name === "SCARLET_AEONIA") {
      ai.subPhase = "HOVER";
      ai.duration = 4.65;
      ai.aeoniaCooldown = 19.0;
      ctx.audio.play("phase2_rise");
      ctx.hud.flashBanner("SCARLET AEONIA", "rot");
    } else if (name === "PHANTOM_SPIRITS") {
      ai.subPhase = "HOVER";
      ai.duration = 3.65;
      ai.phantomCooldown = 17.0;
      ctx.audio.play("waterfowl_glint");
      ctx.hud.flashBanner("PHANTOM SPIRITS", "rot");
    }
  }

  function faceTarget(bossObj, targetPos, dt, turnRate = 9.0) {
    const dx = targetPos.x - bossObj.position.x;
    const dz = targetPos.z - bossObj.position.z;
    if (dx * dx + dz * dz < 0.0001) return;
    const desired = Math.atan2(dx, dz);
    let diff = desired - bossObj.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    bossObj.rotation.y += diff * Math.min(1, dt * turnRate);
  }

  function update(dt, ctx) {
    const { combat, bossObj, playerObj, vfx, audio, sceneApi, hud, onPlayerHit } = ctx;
    const b = combat.boss;
    const bossPos = bossObj.position;
    const playerPos = playerObj.position;

    // Defeat state
    if (combat.mode === "VICTORY") {
      ai.state = "DEFEAT";
      ai.aerialZoom = 0;
      bossPos.y = THREE.MathUtils.lerp(bossPos.y, 0, Math.min(1, dt * 6));
      return getAnimInfo(combat);
    }

    // Phase 1 -> Phase 2 dramatic 4.0s transformation cutscene
    if (combat.mode === "PHASE_TRANSITION") {
      ai.state = "PHASE_TRANSITION";
      const progress = 1 - combat.transitionTimer / 4.0;
      ai.timer = progress * 4.0;
      ai.duration = 4.0;
      ai.aerialZoom = Math.min(1, progress * 1.4);

      if (!ai.transitionStarted) {
        ai.transitionStarted = true;
        vfx.clearAll();
        audio.play("phase2_rise");
        hud.flashBanner('"Wait... The scarlet bloom flowers once more."', "rot");
      }

      if (progress > 0.32) {
        const mood = Math.min(1, (progress - 0.32) / 0.58);
        sceneApi.setPhaseMood(mood);
        vfx.setPetalMood(mood, 1.0 - Math.abs(mood - 0.65));
        audio.setPhase(2);
        bossPos.y = THREE.MathUtils.lerp(bossPos.y, 1.8 * mood, Math.min(1, dt * 4));
      } else {
        bossPos.y = THREE.MathUtils.lerp(bossPos.y, 0, Math.min(1, dt * 6));
      }

      faceTarget(bossObj, playerPos, dt, 3.0);
      return getAnimInfo(combat);
    }

    if (combat.mode !== "FIGHT") {
      ai.state = "STALK";
      ai.isMoving = false;
      ai.aerialZoom = 0;
      return getAnimInfo(combat);
    }

    // Guaranteed Phase 2 Scarlet Aeonia opener!
    if (b.phase === 2 && !ai.phase2Opened) {
      ai.phase2Opened = true;
      sceneApi.setPhaseMood(1);
      vfx.setPetalMood(1, 0);
      startAttack("SCARLET_AEONIA", bossPos, playerPos, ctx);
      return getAnimInfo(combat);
    }

    // Poise Stagger overrides active non-ultimate attacks
    if (b.staggerTimer > 0 && ai.state !== "SCARLET_AEONIA") {
      ai.state = "STAGGER";
      ai.aerialZoom = 0;
      ai.isMoving = false;
      bossPos.y = THREE.MathUtils.lerp(bossPos.y, 0, Math.min(1, dt * 8));
      return getAnimInfo(combat);
    }

    // Frostbite chill slows Malenia's actions by 20%
    const chillScale = b.chillTimer > 0 ? 0.80 : 1.0;
    const speedScale = PHASE_CONFIG[b.phase].speedMult * chillScale;
    const stepDt = dt * speedScale;

    ai.waterfowlCooldown = Math.max(0, ai.waterfowlCooldown - dt);
    ai.aeoniaCooldown = Math.max(0, ai.aeoniaCooldown - dt);
    ai.phantomCooldown = Math.max(0, ai.phantomCooldown - dt);

    const dist = Math.hypot(playerPos.x - bossPos.x, playerPos.z - bossPos.z);
    const isP2 = b.phase === 2;

    if (ai.state === "STALK" || ai.state === "STAGGER") {
      ai.state = "STALK";
      ai.aerialZoom = THREE.MathUtils.lerp(ai.aerialZoom, 0, Math.min(1, dt * 4));
      bossPos.y = THREE.MathUtils.lerp(bossPos.y, 0, Math.min(1, dt * 8));
      faceTarget(bossObj, playerPos, dt, 7.5);

      const moveSpeed = dist > 9.0 ? 7.2 * speedScale : 2.9 * speedScale;
      ai.isDashing = dist > 9.0;
      ai.isMoving = dist > 3.2;

      if (dist > 3.2) {
        const dirX = (playerPos.x - bossPos.x) / dist;
        const dirZ = (playerPos.z - bossPos.z) / dist;
        // Slight lateral weave during stalk
        const strafe = dist < 7.5 ? 0.35 * ai.dashDir : 0;
        bossPos.x += (dirX - dirZ * strafe) * moveSpeed * dt;
        bossPos.z += (dirZ + dirX * strafe) * moveSpeed * dt;
        clampArena(bossPos);
      }

      ai.decisionCooldown -= stepDt;
      if (ai.decisionCooldown <= 0) {
        ai.dashDir = Math.random() < 0.5 ? -1 : 1;
        const hpRatio = b.hp / b.maxHp;

        if (isP2 && hpRatio < 0.48 && ai.aeoniaCooldown <= 0 && Math.random() < 0.55) {
          startAttack("SCARLET_AEONIA", bossPos, playerPos, ctx);
        } else if (isP2 && hpRatio < 0.65 && ai.phantomCooldown <= 0 && dist > 4.5 && Math.random() < 0.5) {
          startAttack("PHANTOM_SPIRITS", bossPos, playerPos, ctx);
        } else if ((hpRatio < 0.76 || isP2) && ai.waterfowlCooldown <= 0 && Math.random() < 0.48) {
          startAttack("WATERFOWL", bossPos, playerPos, ctx);
        } else if (dist > 7.2) {
          startAttack(isP2 && Math.random() < 0.5 ? "DIVE_SLAM" : "THRUST", bossPos, playerPos, ctx);
        } else {
          const r = Math.random();
          if (r < 0.42) startAttack(isP2 ? "ROT_COMBO" : "TRIPLE_SLASH", bossPos, playerPos, ctx);
          else if (r < 0.72) startAttack(isP2 ? "DIVE_SLAM" : "UPWARD_SLAM", bossPos, playerPos, ctx);
          else startAttack("THRUST", bossPos, playerPos, ctx);
        }
      }
    } else if (ai.state === "TRIPLE_SLASH" || ai.state === "ROT_COMBO") {
      ai.timer += stepDt;
      const totalSwings = ai.state === "ROT_COMBO" ? 4 : 3;
      const swingTimes = ai.state === "ROT_COMBO" ? [0.36, 0.74, 1.12, 1.48] : [0.42, 0.86, 1.30];
      faceTarget(bossObj, playerPos, dt, 6.5);

      if (ai.swingCount < totalSwings && ai.timer >= swingTimes[ai.swingCount]) {
        ai.swingCount += 1;
        ai.subPhase = "ACTIVE";
        // Forward step into swing
        const fDir = new THREE.Vector3(Math.sin(bossObj.rotation.y), 0, Math.cos(bossObj.rotation.y));
        bossPos.addScaledVector(fDir, 1.65);
        clampArena(bossPos);
        sceneApi.addWaterRipple(bossPos.x, bossPos.z, 0.8);
        audio.play("swing");

        vfx.spawnSlashRibbon({
          pos: new THREE.Vector3(bossPos.x, 1.35, bossPos.z),
          yaw: bossObj.rotation.y,
          radius: 3.3,
          arc: Math.PI * 1.15,
          thickness: 0.65,
          color: isP2 ? "#ff4628" : "#fff1cf",
          tiltZ: ai.swingCount % 2 === 0 ? 0.35 : -0.35,
          duration: 0.22
        });

        const curDist = Math.hypot(playerPos.x - bossPos.x, playerPos.z - bossPos.z);
        if (curDist < 3.8) {
          onPlayerHit({ damage: 115, rotBuildup: isP2 ? 16 : 0, lifestealRatio: 0.045 });
        }
      }

      if (ai.timer >= ai.duration) {
        ai.state = "STALK";
        ai.decisionCooldown = isP2 ? 0.62 : 0.95;
      }
    } else if (ai.state === "THRUST") {
      ai.timer += stepDt;
      if (ai.timer < 0.62) {
        ai.subPhase = "WINDUP";
        if (ai.swingCount === 0) {
          faceTarget(bossObj, playerPos, dt, 10.0);
          ai.lungeDir.set(Math.sin(bossObj.rotation.y), 0, Math.cos(bossObj.rotation.y));
          if (ai.timer >= 0.22) {
            ai.swingCount = 1;
            const yaw = Math.atan2(ai.lungeDir.x, ai.lungeDir.z);
            vfx.spawnTelegraphLine({ startPos: bossPos, yaw, length: 11.5, width: 1.7, color: isP2 ? "#ff2a1c" : "#ffd27d", duration: 0.45 });
          }
        }
      } else if (ai.timer < 0.98) {
        ai.subPhase = "ACTIVE";
        bossPos.addScaledVector(ai.lungeDir, 24.0 * stepDt);
        clampArena(bossPos);
        sceneApi.addWaterRipple(bossPos.x, bossPos.z, 0.7);
        if (!ai.hitTriggered) {
          const d = Math.hypot(playerPos.x - bossPos.x, playerPos.z - bossPos.z);
          if (d < 2.65) {
            ai.hitTriggered = true;
            onPlayerHit({ damage: 195, rotBuildup: isP2 ? 22 : 0, lifestealRatio: 0.065 });
          }
        }
      } else {
        ai.subPhase = "RECOVERY";
      }

      if (ai.timer >= ai.duration) {
        ai.state = "STALK";
        ai.decisionCooldown = isP2 ? 0.75 : 1.15;
      }
    } else if (ai.state === "UPWARD_SLAM" || ai.state === "DIVE_SLAM") {
      ai.timer += stepDt;
      const isDive = ai.state === "DIVE_SLAM";
      const impactTime = isDive ? 0.74 : 0.88;
      if (ai.timer < impactTime) {
        ai.subPhase = "WINDUP";
        if (ai.swingCount === 0) {
          faceTarget(bossObj, playerPos, dt, 9.0);
          ai.targetSnap.copy(playerPos);
          if (ai.timer >= 0.22) {
            ai.swingCount = 1;
            vfx.spawnTelegraphRing({
              pos: ai.targetSnap,
              radius: isDive ? 4.5 : 3.4,
              color: isDive ? "#ff2d1e" : "#ff9b48",
              duration: impactTime - 0.18,
              fill: true
            });
          }
        } else {
          faceTarget(bossObj, ai.targetSnap, dt, 9.0);
        }
        const hopP = ai.timer / impactTime;
        bossPos.y = Math.sin(hopP * Math.PI) * (isDive ? 3.2 : 1.2);
        const moveD = new THREE.Vector3().subVectors(ai.targetSnap, bossPos);
        moveD.y = 0;
        if (moveD.length() > 0.4) {
          moveD.normalize();
          bossPos.addScaledVector(moveD, (isDive ? 11.0 : 5.6) * stepDt);
          clampArena(bossPos);
        }
      } else {
        ai.subPhase = "ACTIVE";
        bossPos.y = 0;
        if (!ai.hitTriggered) {
          ai.hitTriggered = true;
          sceneApi.addWaterRipple(bossPos.x, bossPos.z, 1.3);
          audio.play(isDive ? "heavy_blood" : "hit_steel");
          vfx.spawnHitSparks(new THREE.Vector3(bossPos.x, 0.3, bossPos.z), isDive ? "#ff3822" : "#ffcb75", 20, 9.5);
          vfx.spawnTelegraphRing({ pos: bossPos, radius: isDive ? 4.8 : 3.6, color: isDive ? "#ff2c1c" : "#ffaa44", duration: 0.32, fill: false });
          ctx.addShake(isDive ? 0.45 : 0.28);
          const d = Math.hypot(playerPos.x - bossPos.x, playerPos.z - bossPos.z);
          if (d < (isDive ? 4.6 : 3.5)) {
            onPlayerHit({ damage: isDive ? 180 : 165, rotBuildup: isDive ? 28 : 0, lifestealRatio: 0.055 });
          }
        }
      }

      if (ai.timer >= ai.duration) {
        bossPos.y = 0;
        ai.state = "STALK";
        ai.decisionCooldown = isP2 ? 0.72 : 1.05;
      }
    } else if (ai.state === "WATERFOWL") {
      ai.timer += stepDt;
      ai.aerialZoom = THREE.MathUtils.lerp(ai.aerialZoom, 1.0, Math.min(1, dt * 5));

      if (ai.timer < 0.92) {
        // Hover aloft with iconic telegraph
        ai.subPhase = "HOVER";
        bossPos.y = THREE.MathUtils.lerp(bossPos.y, 4.4, Math.min(1, dt * 7));
        faceTarget(bossObj, playerPos, dt, 9.0);
        if (ai.timer > 0.78 && ai.flurryIndex === 0) {
          vfx.spawnTelegraphRing({ pos: playerPos, radius: 4.1, color: isP2 ? "#ff2e1e" : "#ffe4a8", duration: 0.45, fill: true });
        }
      } else if (ai.timer < 3.05) {
        // 3 chained omnidirectional slash-dome dashes!
        ai.subPhase = "FLURRY";
        ai.flurryElapsed += stepDt;
        const flurryElapsed = ai.timer - 0.92;
        const burstIdx = flurryElapsed < 0.78 ? 1 : flurryElapsed < 1.48 ? 2 : 3;
        if (burstIdx !== ai.flurryIndex) {
          ai.flurryIndex = burstIdx;
          ai.flurryTick = 0;
          const dir = new THREE.Vector3().subVectors(playerPos, bossPos);
          dir.y = 0;
          if (dir.lengthSq() > 0.001) dir.normalize();
          ai.lungeDir.copy(dir);
          audio.play("waterfowl_flurry");
          ctx.addShake(0.32);
        }

        const dashSpeed = ai.flurryIndex === 1 ? 15.5 : ai.flurryIndex === 2 ? 17.5 : 14.0;
        bossPos.y = THREE.MathUtils.lerp(bossPos.y, 0.85, Math.min(1, dt * 9));
        bossPos.addScaledVector(ai.lungeDir, dashSpeed * stepDt);
        clampArena(bossPos);

        ai.flurryTick += stepDt;
        if (ai.flurryTick >= 0.14) {
          ai.flurryTick = 0;
          const domeRadius = ai.flurryIndex === 1 ? 4.0 : 3.6;
          vfx.spawnWaterfowlDome(bossPos, domeRadius, isP2);
          sceneApi.addWaterRipple(bossPos.x, bossPos.z, 0.95);
          const d = Math.hypot(playerPos.x - bossPos.x, playerPos.z - bossPos.z);
          if (d < domeRadius) {
            onPlayerHit({ damage: 68, rotBuildup: isP2 ? 14 : 0, lifestealRatio: 0.025 });
          }
        }
      } else {
        ai.subPhase = "RECOVERY";
        bossPos.y = THREE.MathUtils.lerp(bossPos.y, 0, Math.min(1, dt * 10));
        if (!ai.hitTriggered) {
          ai.hitTriggered = true;
          // Iconic delayed final burst ring at end of Waterfowl Dance
          vfx.spawnWaterfowlDome(bossPos, 4.4, isP2);
          audio.play("hit_steel");
          const d = Math.hypot(playerPos.x - bossPos.x, playerPos.z - bossPos.z);
          if (d < 4.3) {
            onPlayerHit({ damage: 110, rotBuildup: isP2 ? 18 : 0, lifestealRatio: 0.03 });
          }
        }
      }

      if (ai.timer >= ai.duration) {
        bossPos.y = 0;
        ai.state = "STALK";
        ai.decisionCooldown = isP2 ? 1.15 : 1.55;
      }
    } else if (ai.state === "SCARLET_AEONIA") {
      ai.timer += dt; // Cinematic timing stays dramatic even if chilled
      ai.aerialZoom = THREE.MathUtils.lerp(ai.aerialZoom, 1.0, Math.min(1, dt * 4));

      if (ai.timer < 1.35) {
        ai.subPhase = "HOVER";
        bossPos.y = THREE.MathUtils.lerp(bossPos.y, 6.4, Math.min(1, dt * 5));
        if (!ai.hitTriggered) {
          faceTarget(bossObj, playerPos, dt, 8.0);
          ai.targetSnap.copy(playerPos);
          if (ai.timer > 0.72) {
            ai.hitTriggered = true; // Lock landing target at telegraph spawn
            vfx.spawnTelegraphRing({ pos: ai.targetSnap, radius: 6.4, color: "#ff2014", duration: 0.92, fill: true });
          }
        } else {
          faceTarget(bossObj, ai.targetSnap, dt, 6.0);
        }
      } else if (ai.timer < 1.72) {
        ai.subPhase = "DIVE";
        const diveP = (ai.timer - 1.35) / 0.37;
        bossPos.x = THREE.MathUtils.lerp(bossPos.x, ai.targetSnap.x, Math.min(1, dt * 10));
        bossPos.z = THREE.MathUtils.lerp(bossPos.z, ai.targetSnap.z, Math.min(1, dt * 10));
        bossPos.y = THREE.MathUtils.lerp(6.4, 0, diveP);
        clampArena(bossPos);
      } else {
        ai.subPhase = "BLOOM";
        bossPos.y = 0;
        if (ai.swingCount === 0) {
          ai.swingCount = 1;
          vfx.triggerAeoniaBloom(bossPos, 4.6, 11.0, 6.2);
          sceneApi.addWaterRipple(bossPos.x, bossPos.z, 1.8);
          audio.play("aeonia_bloom");
          ctx.addShake(0.75);
          const d = Math.hypot(playerPos.x - bossPos.x, playerPos.z - bossPos.z);
          if (d < 6.4) {
            onPlayerHit({ damage: 230, rotBuildup: 55, lifestealRatio: 0.06, deflectable: false });
          }
        }
      }

      if (ai.timer >= ai.duration) {
        ai.state = "STALK";
        ai.decisionCooldown = 1.05;
      }
    } else if (ai.state === "PHANTOM_SPIRITS") {
      ai.timer += stepDt;
      ai.aerialZoom = THREE.MathUtils.lerp(ai.aerialZoom, 1.0, Math.min(1, dt * 5));
      faceTarget(bossObj, playerPos, dt, 8.0);

      if (ai.timer < 2.6) {
        ai.subPhase = "HOVER";
        bossPos.y = THREE.MathUtils.lerp(bossPos.y, 5.2, Math.min(1, dt * 5));
        const cloneTimes = [0.45, 0.95, 1.45, 1.95];
        if (ai.phantomSpawned < cloneTimes.length && ai.timer >= cloneTimes[ai.phantomSpawned]) {
          const idx = ai.phantomSpawned;
          ai.phantomSpawned += 1;
          const ang = (idx - 1.5) * 0.55;
          const spawnPos = new THREE.Vector3(
            bossPos.x + Math.cos(bossObj.rotation.y + ang) * 3.0,
            2.6,
            bossPos.z - Math.sin(bossObj.rotation.y + ang) * 3.0
          );
          const snapTarget = playerPos.clone();
          audio.play("swing");
          vfx.spawnPhantomClone(spawnPos, snapTarget, (impactPos) => {
            const d = Math.hypot(playerObj.position.x - impactPos.x, playerObj.position.z - impactPos.z);
            if (d < 2.75) {
              onPlayerHit({ damage: 120, rotBuildup: 22, lifestealRatio: 0.03 });
            }
          });
        }
      } else if (ai.timer < 3.05) {
        // Real Malenia final plunging thrust!
        ai.subPhase = "DIVE";
        bossPos.y = THREE.MathUtils.lerp(bossPos.y, 0, Math.min(1, dt * 11));
        const dir = new THREE.Vector3().subVectors(playerPos, bossPos);
        dir.y = 0;
        if (dir.length() > 1.5) {
          dir.normalize();
          bossPos.addScaledVector(dir, 18.0 * stepDt);
          clampArena(bossPos);
        }
        if (!ai.hitTriggered && bossPos.y < 0.7) {
          ai.hitTriggered = true;
          audio.play("heavy_blood");
          ctx.addShake(0.4);
          vfx.spawnSlashRibbon({ pos: new THREE.Vector3(bossPos.x, 1.2, bossPos.z), yaw: bossObj.rotation.y, radius: 3.8, color: "#ff2a1c", duration: 0.25 });
          const d = Math.hypot(playerPos.x - bossPos.x, playerPos.z - bossPos.z);
          if (d < 3.6) {
            onPlayerHit({ damage: 175, rotBuildup: 28, lifestealRatio: 0.05 });
          }
        }
      } else {
        ai.subPhase = "RECOVERY";
        bossPos.y = 0;
      }

      if (ai.timer >= ai.duration) {
        bossPos.y = 0;
        ai.state = "STALK";
        ai.decisionCooldown = 1.0;
      }
    }

    return getAnimInfo(combat);
  }

  function isParryAlertActive(combat) {
    if (combat.mode !== "FIGHT") return false;
    if (ai.state === "TRIPLE_SLASH" || ai.state === "ROT_COMBO") {
      const swingTimes = ai.state === "ROT_COMBO" ? [0.36, 0.74, 1.12, 1.48] : [0.42, 0.86, 1.30];
      const nextTime = swingTimes[ai.swingCount];
      return nextTime !== undefined && ai.timer >= nextTime - 0.30 && ai.timer <= nextTime + 0.06;
    }
    if (ai.state === "THRUST") {
      return ai.timer >= 0.30 && ai.timer < 0.72;
    }
    if (ai.state === "UPWARD_SLAM" || ai.state === "DIVE_SLAM") {
      const impactTime = ai.state === "DIVE_SLAM" ? 0.74 : 0.88;
      return ai.timer >= impactTime - 0.34 && ai.timer <= impactTime + 0.05;
    }
    if (ai.state === "WATERFOWL") {
      return ai.timer >= 0.62 && ai.timer < 1.05;
    }
    return false;
  }

  function getAnimInfo(combat) {
    const isP2 = combat.boss.phase === 2;
    const inTrans = combat.mode === "PHASE_TRANSITION";
    const transP = inTrans ? 1 - combat.transitionTimer / 4.0 : 0;
    return {
      aiState: ai.state,
      subPhase: ai.subPhase,
      attackProgress: ai.duration > 0 ? Math.min(1, ai.timer / ai.duration) : 0,
      flurryElapsed: ai.flurryElapsed,
      swingCount: ai.swingCount,
      phantomSpawned: ai.phantomSpawned,
      isMoving: ai.isMoving,
      isDashing: ai.isDashing,
      aerialZoom: ai.aerialZoom,
      parryAlert: isParryAlertActive(combat),
      wingsVisible: isP2 || (inTrans && transP > 0.36),
      wingsScale: isP2 ? 1.0 : inTrans ? Math.min(1, Math.max(0.05, (transP - 0.36) / 0.45)) : 0.01
    };
  }

  return { reset, update, getAnimInfo };
}
