import * as THREE from "three";

export function createVfxSystem(scene, aeoniaMesh) {
  const group = new THREE.Group();
  scene.add(group);

  const activeEffects = [];
  const rotPuddles = [];
  const phantomClones = [];

  const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);

  function disposeObject(root) {
    if (!root) return;
    root.traverse((obj) => {
      if (obj.geometry && obj.geometry !== sparkGeo) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }

  // 1. Instanced Drifting Haligtree Petals (220 petals shifting amber -> scarlet in Phase 2)
  const PETAL_COUNT = 220;
  const petalGeo = new THREE.PlaneGeometry(0.16, 0.09);
  const petalMat = new THREE.MeshBasicMaterial({
    color: "#f2d2a2",
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.78
  });
  const petalInst = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
  petalInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(petalInst);

  const petals = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < PETAL_COUNT; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * 21.5;
    petals.push({
      x: Math.cos(ang) * rad,
      y: Math.random() * 14,
      z: Math.sin(ang) * rad,
      vy: 0.45 + Math.random() * 0.65,
      swirl: (Math.random() - 0.5) * 1.4,
      phase: Math.random() * Math.PI * 2,
      rx: Math.random() * Math.PI,
      ry: Math.random() * Math.PI,
      scale: 0.7 + Math.random() * 0.9
    });
  }

  // 1b. Crisp Wii U Twilight Princess HD Rising Geometric Twilight Embers (160 fine diamond motes)
  const EMBER_COUNT = 160;
  const emberGeo = new THREE.PlaneGeometry(0.066, 0.066);
  const emberMat = new THREE.MeshBasicMaterial({
    color: "#ffffff",
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.90,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const emberInst = new THREE.InstancedMesh(emberGeo, emberMat, EMBER_COUNT);
  emberInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  emberInst.frustumCulled = false;
  scene.add(emberInst);

  const emberColorsP1 = [new THREE.Color("#66f8ec"), new THREE.Color("#ffe894")];
  const emberColorsP2 = [new THREE.Color("#52e2d4"), new THREE.Color("#ff4c38")];
  const tmpColor = new THREE.Color();
  const embers = [];
  for (let i = 0; i < EMBER_COUNT; i++) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 2.0 + Math.sqrt(Math.random()) * 19.5;
    const isCyan = i % 3 === 0;
    embers.push({
      x: Math.cos(ang) * rad,
      y: 0.3 + Math.random() * 11.5,
      z: Math.sin(ang) * rad,
      vy: 0.45 + Math.random() * 0.62,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 2.2,
      baseScale: 0.55 + Math.random() * 0.95,
      isCyan
    });
    emberInst.setColorAt(i, isCyan ? emberColorsP1[0] : emberColorsP1[1]);
  }
  if (emberInst.instanceColor) emberInst.instanceColor.needsUpdate = true;

  let mood = 0;
  let vortexStrength = 0;

  function setPetalMood(targetMood, vortex = 0) {
    mood = targetMood;
    vortexStrength = vortex;
  }

  // 2. Curved Slash Ribbon Arc
  function spawnSlashRibbon({
    pos,
    yaw = 0,
    radius = 2.6,
    arc = Math.PI * 0.95,
    thickness = 0.55,
    color = "#fff2d6",
    tiltX = 0,
    tiltZ = 0,
    duration = 0.24,
    spinSpeed = 4.0
  }) {
    const geo = new THREE.RingGeometry(Math.max(0.2, radius - thickness), radius, 22, 1, -arc * 0.5, arc);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    mesh.rotation.order = "YXZ";
    mesh.rotation.y = yaw;
    mesh.rotation.x = tiltX;
    mesh.rotation.z = tiltZ;
    group.add(mesh);

    activeEffects.push({
      mesh,
      age: 0,
      duration,
      update(dt, p) {
        mesh.rotation.y += spinSpeed * dt;
        const s = 0.85 + p * 0.35;
        mesh.scale.set(s, 1, s);
        mat.opacity = (1 - p) * 0.92;
      }
    });
  }

  // 3. Waterfowl Dance Omnidirectional Slash Dome
  function spawnWaterfowlDome(pos, radius, isPhase2) {
    const col1 = isPhase2 ? "#ff3828" : "#fff5dd";
    const col2 = isPhase2 ? "#ffaa33" : "#d8ecff";
    for (let i = 0; i < 6; i++) {
      spawnSlashRibbon({
        pos: new THREE.Vector3(pos.x, pos.y + 0.5 + Math.random() * 1.6, pos.z),
        yaw: Math.random() * Math.PI * 2,
        radius: radius * (0.75 + Math.random() * 0.35),
        arc: Math.PI * (0.85 + Math.random() * 0.5),
        thickness: 0.42,
        color: i % 2 === 0 ? col1 : col2,
        tiltX: (Math.random() - 0.5) * 1.4,
        tiltZ: (Math.random() - 0.5) * 1.4,
        duration: 0.22,
        spinSpeed: (i % 2 === 0 ? 1 : -1) * 14.0
      });
    }
  }

  // 4. Readable Ground Telegraph Ring
  function spawnTelegraphRing({ pos, radius = 4.0, color = "#ff3b28", duration = 0.85, fill = true }) {
    const container = new THREE.Group();
    container.position.set(pos.x, 0.05, pos.z);

    const outerGeo = new THREE.RingGeometry(radius - 0.16, radius, 40);
    outerGeo.rotateX(-Math.PI / 2);
    const outerMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const outer = new THREE.Mesh(outerGeo, outerMat);
    container.add(outer);

    let innerMat = null;
    let inner = null;
    if (fill) {
      const innerGeo = new THREE.CircleGeometry(radius, 36);
      innerGeo.rotateX(-Math.PI / 2);
      innerMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      inner = new THREE.Mesh(innerGeo, innerMat);
      inner.scale.setScalar(0.05);
      container.add(inner);
    }

    group.add(container);
    activeEffects.push({
      mesh: container,
      age: 0,
      duration,
      update(_dt, p) {
        if (inner) {
          inner.scale.setScalar(0.08 + p * 0.92);
          innerMat.opacity = 0.12 + p * 0.26;
        }
        outerMat.opacity = p < 0.85 ? 0.9 : (1 - (p - 0.85) / 0.15) * 0.9;
      }
    });
  }

  // 5. Ground Telegraph Corridor Line (for Impale Thrust & Phantom Spirits)
  function spawnTelegraphLine({ startPos, yaw, length = 10.0, width = 1.6, color = "#ff4a2e", duration = 0.65 }) {
    const geo = new THREE.PlaneGeometry(width, length);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, length * 0.5);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(startPos.x, 0.06, startPos.z);
    mesh.rotation.y = yaw;
    group.add(mesh);

    activeEffects.push({
      mesh,
      age: 0,
      duration,
      update(_dt, p) {
        mat.opacity = Math.sin(p * Math.PI) * 0.48;
      }
    });
  }

  // 6. Hit Sparks & Status Bursts (Bleed, Frostbite, Poise Break, Heal)
  function spawnHitSparks(pos, color = "#ffd790", count = 12, speed = 7.5) {
    const container = new THREE.Group();
    container.position.copy(pos);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const bits = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(sparkGeo, mat);
      const a = Math.random() * Math.PI * 2;
      const elev = 0.25 + Math.random() * 0.95;
      const v = new THREE.Vector3(Math.cos(a) * speed * (0.4 + Math.random() * 0.8), elev * speed, Math.sin(a) * speed * (0.4 + Math.random() * 0.8));
      m.scale.setScalar(0.5 + Math.random() * 1.1);
      container.add(m);
      bits.push({ m, v });
    }
    group.add(container);

    activeEffects.push({
      mesh: container,
      age: 0,
      duration: 0.48,
      update(dt, p) {
        for (const b of bits) {
          b.v.y -= 16 * dt;
          b.m.position.addScaledVector(b.v, dt);
          b.m.rotation.x += 8 * dt;
          b.m.rotation.y += 6 * dt;
        }
        mat.opacity = 1 - p;
      }
    });
  }

  function spawnStatusBurst(pos, type) {
    if (type === "BLEED") {
      spawnHitSparks(pos, "#ff1a24", 24, 10.5);
      spawnTelegraphRing({ pos, radius: 3.4, color: "#cc0814", duration: 0.35, fill: false });
    } else if (type === "FROST") {
      spawnHitSparks(pos, "#8be8ff", 24, 9.5);
      spawnTelegraphRing({ pos, radius: 3.8, color: "#6bd8ff", duration: 0.42, fill: true });
    } else if (type === "HEAL") {
      spawnHitSparks(pos, "#ffcf58", 18, 5.0);
      spawnTelegraphRing({ pos, radius: 1.9, color: "#ffbd38", duration: 0.55, fill: true });
    } else if (type === "GLINT") {
      spawnHitSparks(pos, "#ffffff", 14, 4.0);
      spawnTelegraphRing({ pos, radius: 2.2, color: "#ffe7a8", duration: 0.4, fill: false });
    }
  }

  // 7. Chilling Mist Frost Fan Cone
  function spawnFrostCone(origin, yaw, range = 6.2) {
    const geo = new THREE.CircleGeometry(range, 20, -Math.PI * 0.32, Math.PI * 0.64);
    geo.rotateX(-Math.PI / 2);
    // Align circle +X angle to +Z forward
    geo.rotateY(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: "#7be6ff",
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(origin.x, 0.14, origin.z);
    mesh.rotation.y = yaw;
    mesh.scale.setScalar(0.15);
    group.add(mesh);

    spawnHitSparks(new THREE.Vector3(origin.x + Math.sin(yaw) * 2.5, 0.9, origin.z + Math.cos(yaw) * 2.5), "#9df0ff", 20, 7.2);

    activeEffects.push({
      mesh,
      age: 0,
      duration: 0.72,
      update(_dt, p) {
        const s = 0.2 + Math.min(1, p * 2.4) * 0.85;
        mesh.scale.set(s, 1, s);
        mat.opacity = (1 - p) * 0.52;
      }
    });
  }

  // 8. Bloodhound's Step Translucent Shadow Afterimage
  function spawnBloodhoundAfterimage(pos, yaw) {
    const geo = new THREE.CapsuleGeometry(0.32, 1.05, 4, 8);
    const mat = new THREE.MeshBasicMaterial({
      color: "#d49b4b",
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, 0.92, pos.z);
    mesh.rotation.y = yaw;
    group.add(mesh);

    activeEffects.push({
      mesh,
      age: 0,
      duration: 0.36,
      update(_dt, p) {
        mesh.scale.set(1 + p * 0.3, 1, 1 + p * 0.3);
        mat.opacity = (1 - p) * 0.42;
      }
    });
  }

  // 9. Lifesteal Siphon Stream (Player -> Malenia)
  function spawnLifestealArc(fromPos, toPos) {
    const mat = new THREE.MeshBasicMaterial({
      color: "#ff2030",
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mat);
    orb.position.copy(fromPos);
    group.add(orb);
    const start = fromPos.clone();
    const end = toPos.clone();

    activeEffects.push({
      mesh: orb,
      age: 0,
      duration: 0.42,
      update(_dt, p) {
        orb.position.lerpVectors(start, end, p);
        orb.position.y += Math.sin(p * Math.PI) * 1.4;
        orb.scale.setScalar(1.0 - p * 0.5);
        mat.opacity = 1 - p * 0.7;
      }
    });
  }

  // 10. Blooming Scarlet Aeonia Lotus + Lingering Scarlet Rot Puddle
  let aeoniaAnim = null;
  function triggerAeoniaBloom(pos, bloomDuration = 4.6, puddleDuration = 10.5, puddleRadius = 6.2) {
    aeoniaMesh.visible = true;
    aeoniaMesh.position.set(pos.x, 0.02, pos.z);
    aeoniaMesh.scale.setScalar(0.1);
    aeoniaAnim = { age: 0, duration: bloomDuration };

    spawnHitSparks(new THREE.Vector3(pos.x, 1.5, pos.z), "#ff3318", 36, 13.0);
    spawnTelegraphRing({ pos, radius: puddleRadius + 1.4, color: "#ff2610", duration: 0.6, fill: true });

    // Persistent glowing Scarlet Rot puddle on the water floor
    const pGeo = new THREE.CircleGeometry(puddleRadius, 40);
    pGeo.rotateX(-Math.PI / 2);
    const pMat = new THREE.MeshBasicMaterial({
      color: "#b8141a",
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const pMesh = new THREE.Mesh(pGeo, pMat);
    pMesh.position.set(pos.x, 0.04, pos.z);
    group.add(pMesh);

    rotPuddles.push({
      x: pos.x,
      z: pos.z,
      radius: puddleRadius,
      age: 0,
      duration: puddleDuration,
      mesh: pMesh,
      mat: pMat
    });
  }

  function isPositionInRotPuddle(x, z) {
    for (const rp of rotPuddles) {
      const dx = x - rp.x;
      const dz = z - rp.z;
      if (dx * dx + dz * dz <= rp.radius * rp.radius) return true;
    }
    return false;
  }

  // 11. Phase 2 Glowing Scarlet Phantom Spirit Clone
  function spawnPhantomClone(startPos, targetPos, onStrike) {
    const cloneGroup = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      color: "#ff3324",
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.3, 8), mat);
    body.position.y = 1.15;
    cloneGroup.add(body);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.1), mat);
    blade.position.set(-0.35, 1.25, 1.0);
    cloneGroup.add(blade);
    cloneGroup.position.copy(startPos);

    const dir = new THREE.Vector3().subVectors(targetPos, startPos);
    const yaw = Math.atan2(dir.x, dir.z);
    cloneGroup.rotation.y = yaw;
    group.add(cloneGroup);

    spawnTelegraphLine({ startPos, yaw, length: Math.max(6, dir.length() + 2), width: 1.5, color: "#ff2a1e", duration: 0.55 });

    phantomClones.push({
      mesh: cloneGroup,
      mat,
      start: startPos.clone(),
      end: targetPos.clone(),
      age: 0,
      windup: 0.42,
      dashDur: 0.24,
      struck: false,
      onStrike
    });
  }

  // 11. Twilight Princess HD Deflect Clash Shockwave & Golden Spark Star
  function spawnDeflectBurst(pos) {
    const container = new THREE.Group();
    container.position.set(pos.x, pos.y, pos.z);

    // Crisp horizontal shockwave ring
    const ringGeo = new THREE.RingGeometry(0.45, 0.72, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: "#fff4bf",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    container.add(ring);

    // Vertical Twilight star-flash cross
    const starGeo = new THREE.PlaneGeometry(2.6, 0.22);
    const starMat = new THREE.MeshBasicMaterial({
      color: "#72f5ea",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const starA = new THREE.Mesh(starGeo, starMat);
    const starB = new THREE.Mesh(starGeo, starMat);
    starB.rotation.z = Math.PI / 2;
    const starC = new THREE.Mesh(starGeo, starMat);
    starC.rotation.y = Math.PI / 2;
    container.add(starA, starB, starC);
    group.add(container);

    activeEffects.push({
      mesh: container,
      age: 0,
      duration: 0.30,
      update(dt, p) {
        const s = 0.7 + p * 3.4;
        ring.scale.set(s, 1, s);
        ringMat.opacity = (1 - p) * 0.95;
        const ss = 1.0 - p * 0.35;
        starA.scale.set(ss * (1 + p * 0.8), 1 - p * 0.7, 1);
        starB.scale.set(ss * (1 + p * 0.8), 1 - p * 0.7, 1);
        starC.scale.set(ss * (1 + p * 0.8), 1 - p * 0.7, 1);
        starMat.opacity = (1 - p) * 0.92;
      }
    });

    spawnHitSparks(pos, "#ffe484", 16, 12.0);
    spawnHitSparks(pos, "#6ef2e8", 8, 9.5);
  }

  // 12. Twilight Princess HD Mortal Counter Dual-Layer Golden/Teal Sweep
  function spawnMortalCounterArc(pos, yaw) {
    spawnSlashRibbon({
      pos: new THREE.Vector3(pos.x, 1.24, pos.z),
      yaw,
      radius: 4.5,
      arc: Math.PI * 1.45,
      thickness: 0.95,
      color: "#ffe898",
      tiltZ: 0.22,
      duration: 0.34,
      spinSpeed: 12.5
    });
    spawnSlashRibbon({
      pos: new THREE.Vector3(pos.x, 1.12, pos.z),
      yaw: yaw - 0.15,
      radius: 4.85,
      arc: Math.PI * 1.35,
      thickness: 0.42,
      color: "#4ee6d6",
      tiltZ: -0.20,
      duration: 0.32,
      spinSpeed: -11.0
    });
  }

  function clearAll() {
    for (const fx of activeEffects) {
      group.remove(fx.mesh);
      disposeObject(fx.mesh);
    }
    activeEffects.length = 0;

    for (const rp of rotPuddles) {
      group.remove(rp.mesh);
      disposeObject(rp.mesh);
    }
    rotPuddles.length = 0;

    for (const pc of phantomClones) {
      group.remove(pc.mesh);
      disposeObject(pc.mesh);
    }
    phantomClones.length = 0;

    aeoniaAnim = null;
    aeoniaMesh.visible = false;
    aeoniaMesh.scale.setScalar(0.01);
    vortexStrength = 0;
  }

  const p1PetalCol = new THREE.Color("#f0d2a0");
  const p2PetalCol = new THREE.Color("#ff3822");

  function update(dt, elapsed) {
    // Update drifting petals
    petalMat.color.copy(p1PetalCol).lerp(p2PetalCol, mood);
    for (let i = 0; i < PETAL_COUNT; i++) {
      const pt = petals[i];
      if (vortexStrength > 0.01) {
        // Swirl dramatically skyward during Phase Transition
        const ang = Math.atan2(pt.z, pt.x) + dt * (2.2 * vortexStrength);
        const r = Math.max(2.5, Math.hypot(pt.x, pt.z) - dt * 2.5 * vortexStrength);
        pt.x = Math.cos(ang) * r;
        pt.z = Math.sin(ang) * r;
        pt.y += dt * (4.8 * vortexStrength);
        if (pt.y > 15) pt.y = 0.2;
      } else {
        pt.y -= pt.vy * dt * (1 + mood * 0.45);
        pt.x += Math.sin(elapsed * 0.9 + pt.phase) * 0.45 * dt;
        pt.z += Math.cos(elapsed * 0.7 + pt.phase) * 0.45 * dt;
        if (pt.y < 0.08) {
          pt.y = 12 + Math.random() * 4;
          const a = Math.random() * Math.PI * 2;
          const rad = Math.sqrt(Math.random()) * 21;
          pt.x = Math.cos(a) * rad;
          pt.z = Math.sin(a) * rad;
        }
      }
      pt.rx += dt * (1.5 + vortexStrength * 4);
      pt.ry += dt * (1.1 + pt.swirl);
      dummy.position.set(pt.x, pt.y, pt.z);
      dummy.rotation.set(pt.rx, pt.ry, 0);
      dummy.scale.setScalar(pt.scale);
      dummy.updateMatrix();
      petalInst.setMatrixAt(i, dummy.matrix);
    }
    petalInst.instanceMatrix.needsUpdate = true;

    // Update rising crisp geometric Twilight Realm embers
    for (let i = 0; i < EMBER_COUNT; i++) {
      const em = embers[i];
      em.y += em.vy * dt * (1 + vortexStrength * 2.2);
      em.x += Math.sin(elapsed * 1.15 + em.phase) * 0.32 * dt;
      em.z += Math.cos(elapsed * 0.95 + em.phase) * 0.32 * dt;
      if (em.y > 12.5) {
        em.y = 0.18;
        const a = Math.random() * Math.PI * 2;
        const rad = 2.0 + Math.sqrt(Math.random()) * 19.5;
        em.x = Math.cos(a) * rad;
        em.z = Math.sin(a) * rad;
      }
      const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 3.8 + em.phase);
      const heightFade = Math.min(1, em.y * 0.7) * Math.min(1, (12.5 - em.y) * 0.45);
      dummy.position.set(em.x, em.y, em.z);
      dummy.rotation.set(0, elapsed * em.spin + em.phase, Math.PI * 0.25);
      dummy.scale.setScalar(em.baseScale * twinkle * Math.max(0.01, heightFade));
      dummy.updateMatrix();
      emberInst.setMatrixAt(i, dummy.matrix);

      const c1 = em.isCyan ? emberColorsP1[0] : emberColorsP1[1];
      const c2 = em.isCyan ? emberColorsP2[0] : emberColorsP2[1];
      tmpColor.copy(c1).lerp(c2, mood);
      emberInst.setColorAt(i, tmpColor);
    }
    emberInst.instanceMatrix.needsUpdate = true;
    if (emberInst.instanceColor) emberInst.instanceColor.needsUpdate = true;

    // Update transient effects
    for (let i = activeEffects.length - 1; i >= 0; i--) {
      const fx = activeEffects[i];
      fx.age += dt;
      const p = Math.min(1, fx.age / fx.duration);
      fx.update(dt, p);
      if (fx.age >= fx.duration) {
        group.remove(fx.mesh);
        disposeObject(fx.mesh);
        activeEffects.splice(i, 1);
      }
    }

    // Update Scarlet Aeonia bloom mesh
    if (aeoniaAnim) {
      aeoniaAnim.age += dt;
      const p = aeoniaAnim.age / aeoniaAnim.duration;
      if (p < 0.16) {
        const s = THREE.MathUtils.lerp(0.15, 1.85, p / 0.16);
        aeoniaMesh.scale.setScalar(s);
      } else if (p < 0.78) {
        const pulse = 1.85 + Math.sin(elapsed * 6.0) * 0.06;
        aeoniaMesh.scale.setScalar(pulse);
        aeoniaMesh.rotation.y += dt * 0.35;
      } else if (p < 1.0) {
        const fade = 1 - (p - 0.78) / 0.22;
        aeoniaMesh.scale.setScalar(Math.max(0.01, 1.85 * fade));
      } else {
        aeoniaMesh.visible = false;
        aeoniaAnim = null;
      }
    }

    // Update Scarlet Rot puddles
    for (let i = rotPuddles.length - 1; i >= 0; i--) {
      const rp = rotPuddles[i];
      rp.age += dt;
      const rem = 1 - rp.age / rp.duration;
      rp.mat.opacity = Math.max(0, Math.min(0.45, rem * 1.4)) * (0.85 + 0.15 * Math.sin(elapsed * 5.0));
      if (rp.age >= rp.duration) {
        group.remove(rp.mesh);
        disposeObject(rp.mesh);
        rotPuddles.splice(i, 1);
      }
    }

    // Update Phantom Spirit Clones
    for (let i = phantomClones.length - 1; i >= 0; i--) {
      const pc = phantomClones[i];
      pc.age += dt;
      if (pc.age < pc.windup) {
        pc.mesh.position.y = pc.start.y + Math.sin(pc.age * 12) * 0.12;
      } else {
        const dp = Math.min(1, (pc.age - pc.windup) / pc.dashDur);
        pc.mesh.position.lerpVectors(pc.start, pc.end, dp);
        if (!pc.struck && dp >= 0.72) {
          pc.struck = true;
          if (pc.onStrike) pc.onStrike(pc.end);
          spawnSlashRibbon({
            pos: new THREE.Vector3(pc.end.x, 1.1, pc.end.z),
            yaw: pc.mesh.rotation.y,
            radius: 2.6,
            color: "#ff2a1e",
            duration: 0.22
          });
        }
        pc.mat.opacity = (1 - dp) * 0.75;
        if (dp >= 1) {
          group.remove(pc.mesh);
          disposeObject(pc.mesh);
          phantomClones.splice(i, 1);
        }
      }
    }
  }

  return {
    setPetalMood,
    spawnSlashRibbon,
    spawnWaterfowlDome,
    spawnTelegraphRing,
    spawnTelegraphLine,
    spawnHitSparks,
    spawnStatusBurst,
    spawnFrostCone,
    spawnBloodhoundAfterimage,
    spawnLifestealArc,
    triggerAeoniaBloom,
    isPositionInRotPuddle,
    spawnPhantomClone,
    spawnDeflectBurst,
    spawnMortalCounterArc,
    clearAll,
    update
  };
}
