import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

const WATER_VERTEX = `
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAGMENT = `
  uniform float uTime;
  uniform float uPhaseMood;
  uniform vec4 uRipples[8]; // x, z, startTime, strength
  uniform vec3 uCamPos;
  uniform vec3 uBossPos;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    float rDist = length(vWorldPos.xz);
    if (rDist > 21.8) discard;

    // Multi-octave organic wind ripples across shallow cathedral water
    float w1 = sin(vWorldPos.x * 1.55 + uTime * 1.35) * cos(vWorldPos.z * 1.45 - uTime * 1.08);
    float w2 = sin((vWorldPos.x - vWorldPos.z) * 3.1 - uTime * 2.15) * 0.42;
    float w3 = cos((vWorldPos.x * 2.4 + vWorldPos.z * 2.9) + uTime * 1.75) * 0.25;
    float wave = (w1 + w2 + w3) * 0.38;

    // Dynamic expanding footstep / roll / slam rings
    float ringEnergy = 0.0;
    for (int i = 0; i < 8; i++) {
      vec4 rp = uRipples[i];
      if (rp.w > 0.001) {
        float age = uTime - rp.z;
        if (age > 0.0 && age < 2.4) {
          float d = length(vWorldPos.xz - rp.xy);
          float radius = age * 4.9;
          float band = exp(-pow((d - radius) * 2.4, 2.0));
          float fade = (1.0 - age / 2.4) * rp.w;
          ringEnergy += band * sin((d - radius) * 14.5) * fade;
        }
      }
    }

    vec3 viewDir = normalize(uCamPos - vWorldPos);
    vec3 n = normalize(vec3(wave * 0.045 + ringEnergy * 0.16, 1.0, -wave * 0.045 + ringEnergy * 0.16));
    float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 2.8);

    // Specular cathedral skylight & boss aura reflection shimmer on water!
    vec3 sunDir = normalize(vec3(-0.35, 0.72, -0.55));
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(n, halfVec), 0.0), 48.0);

    float bossDist = length(vWorldPos.xz - uBossPos.xz);
    float bossGlow = exp(-bossDist * 0.22) * (0.28 + uPhaseMood * 0.55);

    vec3 p1Deep = vec3(0.036, 0.082, 0.098);
    vec3 p1Spec = vec3(1.00, 0.78, 0.36);
    vec3 p1Rim  = vec3(0.36, 0.88, 0.86);
    vec3 p2Deep = vec3(0.085, 0.022, 0.044);
    vec3 p2Spec = vec3(1.08, 0.32, 0.22);
    vec3 p2Rim  = vec3(0.45, 0.16, 0.48);

    vec3 deepCol = mix(p1Deep, p2Deep, uPhaseMood);
    vec3 specCol = mix(p1Spec, p2Spec, uPhaseMood);
    vec3 rimCol  = mix(p1Rim, p2Rim, uPhaseMood);

    float edgeMask = smoothstep(21.6, 17.8, rDist);
    vec3 col = mix(deepCol, mix(rimCol, specCol, 0.55), fresnel * 0.62 + abs(ringEnergy) * 0.48);
    col += specCol * (spec * 1.25 + bossGlow * 0.42);
    col += mix(specCol, rimCol, 0.35) * smoothstep(0.28, 0.88, abs(ringEnergy)) * 0.56;

    gl_FragColor = vec4(col, (0.78 + fresnel * 0.20) * edgeMask);
  }
`;

// AAA Cinematic Post-Processing Shader (Theatrical Vignette + Dynamic Chromatic Shock + Low-HP Pulse + Filmic Grain)
const CINEMATIC_GRADE_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uMood: { value: 0 },
    uChroma: { value: 0 },
    uLowHp: { value: 0 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uMood;
    uniform float uChroma;
    uniform float uLowHp;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 dir = vUv - 0.5;
      float dist = length(dir);

      // Subtle radial chromatic aberration on heavy impacts / Bleed / Frostbite / Aeonia
      vec2 offset = dir * uChroma * 0.016;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 col = vec3(r, g, b);

      // Wii U Twilight Princess HD crisp split-grade: cool slate-teal shadows + sunlit golden-amber highlights
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 p1Tint = mix(vec3(0.90, 1.00, 1.07), vec3(1.07, 1.00, 0.89), smoothstep(0.10, 0.65, luma));
      vec3 p2Tint = mix(vec3(0.94, 0.89, 1.04), vec3(1.10, 0.90, 0.88), smoothstep(0.10, 0.65, luma));
      col *= mix(p1Tint, p2Tint, uMood);

      // Subtle HD contrast lift (keeps stone, armor, and clay crisp without muddy haze)
      col = mix(col, smoothstep(0.0, 1.0, col), 0.14);

      // Clean Wii U HD edge vignette (lighter than murky dark vignettes)
      float vig = smoothstep(0.96, 0.36, dist);
      col *= mix(0.72, 1.0, vig);

      // Low-HP crimson heartbeat edge pulse
      if (uLowHp > 0.01) {
        float pulse = 0.55 + 0.45 * sin(uTime * 5.2);
        float edge = smoothstep(0.40, 0.86, dist);
        col = mix(col, vec3(0.45, 0.03, 0.05), edge * uLowHp * pulse * 0.46);
      }

      // Ultra-fine anti-banding dither only (pristine Wii U HD clarity, no heavy grain)
      col += (rand(vUv + fract(uTime)) - 0.5) * 0.004;

      gl_FragColor = vec4(col, 1.0);
    }
  `
};

/**
 * Generates an HDR-style procedural Haligtree Cathedral environment cubemap via PMREMGenerator
 * so metallic armor (Malenia's gold Valkyrie helm, prosthetic arm, Hand of Malenia, Uchigatana)
 * reflects luminous golden/crimson highlights instead of flat black!
 */
function buildCathedralEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#11212b");

  // Crisp Wii U Twilight Princess HD indigo-teal sky dome with golden dusk bounce
  const skyPanel = new THREE.Mesh(
    new THREE.SphereGeometry(18, 16, 12),
    new THREE.MeshBasicMaterial({ color: "#253b46", side: THREE.BackSide })
  );
  envScene.add(skyPanel);

  // High-contrast sunlit-gold + twilight-turquoise specular light cards for gleaming Wii U HD armor
  const cards = [
    { pos: [-9, 13, 7], scale: [11, 7, 1], color: "#ffefc4" },
    { pos: [11, 10, -10], scale: [12, 8, 1], color: "#6be8de" },
    { pos: [0, 15, -3], scale: [15, 13, 1], color: "#ffe7ae" },
    { pos: [-11, 5, -9], scale: [9, 6, 1], color: "#ffaa55" },
    { pos: [9, -3, 8], scale: [14, 5, 1], color: "#284c58" }
  ];
  for (const c of cards) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(c.scale[0], c.scale[1]),
      new THREE.MeshBasicMaterial({ color: c.color, side: THREE.DoubleSide })
    );
    m.position.set(...c.pos);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  }

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

function collectRig(root, nodeNames) {
  const nodes = {};
  const rest = {};
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material && obj.material.isMeshStandardMaterial) {
        obj.material.envMapIntensity = obj.material.metalness > 0.5 ? 2.0 : 1.05;
      }
    }
    if (nodeNames.includes(obj.name)) {
      nodes[obj.name] = obj;
      rest[obj.name] = {
        pos: obj.position.clone(),
        rot: obj.rotation.clone(),
        scale: obj.scale.clone()
      };
    }
  });
  return { root, nodes, rest };
}

function createContactShadow(radius = 0.95) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(0,0,0,0.68)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.32)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.025;
  return mesh;
}

function createZTargetReticle() {
  const group = new THREE.Group();
  group.visible = false;
  group.renderOrder = 999;

  const ringGroup = new THREE.Group();
  group.add(ringGroup);

  const chevMat = new THREE.MeshBasicMaterial({
    color: "#ffd86b",
    transparent: true,
    opacity: 0.90,
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false
  });

  // 4 sleek inward-pointing Twilight Princess HD Z-target arrows
  const chevGeo = new THREE.ConeGeometry(0.068, 0.16, 3);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const arrow = new THREE.Mesh(chevGeo, chevMat);
    arrow.position.set(Math.cos(ang) * 0.36, Math.sin(ang) * 0.36, 0);
    arrow.rotation.z = ang + Math.PI / 2;
    arrow.renderOrder = 999;
    ringGroup.add(arrow);
  }

  // Hairline circular Twilight halo (subtle HD ring instead of bulky square)
  const innerGeo = new THREE.RingGeometry(0.16, 0.185, 24);
  const innerMat = new THREE.MeshBasicMaterial({
    color: "#6ceee4",
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const innerRing = new THREE.Mesh(innerGeo, innerMat);
  innerRing.renderOrder = 999;
  ringGroup.add(innerRing);

  return { group, ringGroup, chevMat, innerMat };
}

export async function initScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const fogColorP1 = new THREE.Color("#17222b");
  const fogColorP2 = new THREE.Color("#1a0d19");
  scene.background = fogColorP1.clone();
  scene.fog = new THREE.FogExp2(fogColorP1.getHex(), 0.0145);
  scene.environment = buildCathedralEnvMap(renderer);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.15, 160);
  camera.position.set(0, 4.2, 14.5);

  // Wii U Twilight Princess HD Post-Processing: RenderPass -> Selective HD Bloom -> Split-Grade Pass
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.42,
    0.40,
    0.78
  );
  composer.addPass(bloomPass);
  const gradePass = new ShaderPass(CINEMATIC_GRADE_SHADER);
  composer.addPass(gradePass);

  // Wii U HD Twilight Realm Sky Dome (Sunlit Golden Dusk Horizon -> Deep Twilight Indigo-Teal Zenith)
  const skyGeo = new THREE.SphereGeometry(92, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uMood: { value: 0 } },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uMood;
      varying vec3 vPos;
      void main() {
        float h = clamp(vPos.y * 0.5 + 0.5, 0.0, 1.0);
        float horizonGlow = exp(-pow(abs(vPos.y - 0.08) * 3.8, 2.0));
        float zenith = pow(max(0.0, vPos.y), 2.4);
        vec3 p1Low = vec3(0.32, 0.24, 0.14);
        vec3 p1Top = vec3(0.06, 0.13, 0.19);
        vec3 p2Low = vec3(0.34, 0.07, 0.12);
        vec3 p2Top = vec3(0.07, 0.03, 0.10);
        vec3 col = mix(mix(p1Low, p2Low, uMood), mix(p1Top, p2Top, uMood), pow(h, 0.58));
        col += mix(vec3(0.34, 0.24, 0.10), vec3(0.38, 0.08, 0.12), uMood) * horizonGlow * 0.45;
        col += mix(vec3(0.18, 0.28, 0.26), vec3(0.28, 0.06, 0.16), uMood) * zenith * 0.35;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Wii U Twilight Princess HD Lighting Rig (Crisp Golden Sun Key + Deep Slate-Teal Fill + Cyan Rim)
  const hemi = new THREE.HemisphereLight("#ffebc2", "#1b313d", 1.12);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight("#ffe0a3", 2.95);
  keyLight.position.set(-14, 26, 12);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 68;
  const sc = 23;
  keyLight.shadow.camera.left = -sc;
  keyLight.shadow.camera.right = sc;
  keyLight.shadow.camera.top = sc;
  keyLight.shadow.camera.bottom = -sc;
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight("#6ce0d8", 2.05);
  rimLight.position.set(12, 16, -24);
  scene.add(rimLight);

  const bossAuraLight = new THREE.PointLight("#ffc466", 3.0, 19, 1.3);
  bossAuraLight.position.set(0, 2.8, -8);
  scene.add(bossAuraLight);

  // Clean Translucent Twilight Cathedral Sunbeams
  const godRayMat = new THREE.MeshBasicMaterial({
    color: "#ffe098",
    transparent: true,
    opacity: 0.042,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const godRayGroup = new THREE.Group();
  const raySpecs = [
    [-4.5, 11, -11.5, 2.2, 5.8, 24, 0.20, 0.14],
    [0.0,  12, -13.0, 2.8, 6.8, 26, 0.16, 0.0],
    [4.8,  11, -10.0, 2.0, 5.2, 23, 0.22, -0.16],
    [-8.5, 10, -2.5,  1.8, 4.8, 22, 0.24, 0.20],
    [7.5,  10, 1.5,   1.8, 4.6, 22, 0.18, -0.18]
  ];
  for (const [x, y, z, rt, rb, h, rx, rz] of raySpecs) {
    const geo = new THREE.CylinderGeometry(rt, rb, h, 16, 1, true);
    const ray = new THREE.Mesh(geo, godRayMat);
    ray.position.set(x, y, z);
    ray.rotation.set(rx, 0, rz);
    godRayGroup.add(ray);
  }
  scene.add(godRayGroup);

  // Shallow Reflective Haligtree Water Plane (y = 0.01)
  const rippleArray = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -100, 0));
  let rippleCursor = 0;
  let waterElapsed = 0;

  const waterGeo = new THREE.CircleGeometry(21.9, 64);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPhaseMood: { value: 0 },
      uRipples: { value: rippleArray },
      uCamPos: { value: camera.position.clone() },
      uBossPos: { value: new THREE.Vector3(0, 0, -9.5) }
    },
    vertexShader: WATER_VERTEX,
    fragmentShader: WATER_FRAGMENT
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = 0.01;
  scene.add(waterMesh);

  // Load local Blender .glb assets
  const loader = new GLTFLoader();
  const loadGlb = (url) =>
    new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    });

  const [arenaGltf, heroGltf, maleniaGltf, aeoniaGltf] = await Promise.all([
    loadGlb("./models/arena.glb"),
    loadGlb("./models/hero.glb"),
    loadGlb("./models/malenia.glb"),
    loadGlb("./models/aeonia.glb")
  ]);

  const arena = arenaGltf.scene;
  arena.traverse((o) => {
    if (o.isMesh) {
      o.receiveShadow = true;
      o.castShadow = o.name.startsWith("ElphaelPillar") || o.name.startsWith("MotherTrunk") || o.name.startsWith("CanopyRoot") || o.name.startsWith("GothicArch");
      if (o.material && o.material.isMeshStandardMaterial) {
        o.material.envMapIntensity = 0.85;
      }
    }
  });
  scene.add(arena);

  const heroRoot = heroGltf.scene;
  const heroRig = collectRig(heroRoot, [
    "Root", "Pelvis", "Torso", "JarHead",
    "ArmR", "ForearmR", "Uchigatana",
    "ArmL", "ForearmL", "RiversOfBlood",
    "Scabbards",
    "LegR", "ShinR", "LegL", "ShinL"
  ]);
  heroRoot.position.set(0, 0, 8.5);
  heroRoot.rotation.y = Math.PI;
  scene.add(heroRoot);

  const maleniaRoot = maleniaGltf.scene;
  const maleniaRig = collectRig(maleniaRoot, [
    "Root", "Pelvis", "Torso", "Head", "Cape",
    "ArmR", "ForearmR", "Katana",
    "ArmL", "ForearmL",
    "WingsGroup", "WingL", "WingR",
    "LegR", "ShinR", "LegL", "ShinL"
  ]);
  // Collect Phase 1 armor/cloak meshes (shed in Phase 2 Goddess of Rot!) and ensure crisp alpha-cutout wings
  maleniaRig.p1ArmorMeshes = [];
  maleniaRoot.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.name.startsWith("P1_")) {
      maleniaRig.p1ArmorMeshes.push(obj);
    }
    if (obj.name.includes("_Canopy") && obj.material) {
      obj.material.alphaTest = 0.45;
      obj.material.transparent = false;
      obj.material.side = THREE.DoubleSide;
      obj.material.needsUpdate = true;
    }
  });
  maleniaRoot.position.set(0, 0, -9.5);
  maleniaRoot.rotation.y = 0;
  if (maleniaRig.nodes.WingsGroup) {
    maleniaRig.nodes.WingsGroup.visible = false;
    maleniaRig.nodes.WingsGroup.scale.setScalar(0.01);
  }
  scene.add(maleniaRoot);

  const heroShadow = createContactShadow(0.85);
  const bossShadow = createContactShadow(1.35);
  scene.add(heroShadow);
  scene.add(bossShadow);

  const aeoniaMesh = aeoniaGltf.scene;
  aeoniaMesh.visible = false;
  aeoniaMesh.scale.setScalar(0.01);
  scene.add(aeoniaMesh);

  // 3D Twilight Princess HD Z-Target Reticle
  const zReticle = createZTargetReticle();
  scene.add(zReticle.group);

  // Capture Malenia's standard materials for crisp TP HD white-gold impact flash & stagger rim
  const bossStdMats = [];
  const seenBossMats = new Set();
  maleniaRoot.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (m.isMeshStandardMaterial && !seenBossMats.has(m)) {
        seenBossMats.add(m);
        bossStdMats.push({
          mat: m,
          baseEmissive: m.emissive.clone(),
          baseIntensity: m.emissiveIntensity ?? 1.0
        });
      }
    }
  });

  let currentMood = 0;
  let targetMood = 0;
  let chromaPulse = 0;
  let bossHitFlash = 0;
  let bossStaggerGlow = false;
  let reticleAngle = 0;
  let lastDt = 0.016;
  const hitFlashColor = new THREE.Color("#fff0c2");
  const staggerGlowColor = new THREE.Color("#ffbe48");
  const reticleNormalCol = new THREE.Color("#ffd86b");
  const reticleAlertCol = new THREE.Color("#ff4226");
  const reticleInnerNormal = new THREE.Color("#6ceee4");
  const reticleInnerAlert = new THREE.Color("#fff4b0");

  const p1HemiSky = new THREE.Color("#ffebc2");
  const p2HemiSky = new THREE.Color("#ff9a80");
  const p1HemiGnd = new THREE.Color("#1b313d");
  const p2HemiGnd = new THREE.Color("#1e0f24");
  const p1Key = new THREE.Color("#ffe0a3");
  const p2Key = new THREE.Color("#ff6e48");
  const p1Rim = new THREE.Color("#6ce0d8");
  const p2Rim = new THREE.Color("#ff2c4d");
  const p1Aura = new THREE.Color("#ffc466");
  const p2Aura = new THREE.Color("#ff3428");
  const p1Ray = new THREE.Color("#ffe098");
  const p2Ray = new THREE.Color("#ff4c32");

  function setPhaseMood(value, instant = false) {
    targetMood = THREE.MathUtils.clamp(value, 0, 1);
    if (instant) currentMood = targetMood;
  }

  function addWaterRipple(x, z, strength = 0.85) {
    rippleArray[rippleCursor].set(x, z, waterElapsed, strength);
    rippleCursor = (rippleCursor + 1) % rippleArray.length;
  }

  function pulseChroma(amount = 0.7) {
    chromaPulse = Math.min(1.2, Math.max(chromaPulse, amount));
  }

  function flashBossHit(intensity = 1.0) {
    bossHitFlash = Math.min(1.3, Math.max(bossHitFlash, intensity));
  }

  function setBossStaggerGlow(active) {
    bossStaggerGlow = Boolean(active);
  }

  function setZTargetState({ visible = false, bossPos = null, parryAlert = false } = {}) {
    zReticle.group.visible = Boolean(visible && bossPos);
    if (!zReticle.group.visible) return;
    zReticle.group.position.set(bossPos.x, bossPos.y + 1.92, bossPos.z);
    zReticle.group.quaternion.copy(camera.quaternion);
    const rotSpeed = parryAlert ? 5.2 : 1.65;
    reticleAngle = (reticleAngle + lastDt * rotSpeed) % (Math.PI * 2);
    zReticle.ringGroup.rotation.z = reticleAngle;
    const pulse = parryAlert
      ? 0.80 + Math.sin(waterElapsed * 28.0) * 0.09
      : 1.0 + Math.sin(waterElapsed * 4.2) * 0.05;
    zReticle.ringGroup.scale.setScalar(pulse);
    zReticle.chevMat.color.copy(parryAlert ? reticleAlertCol : reticleNormalCol);
    zReticle.innerMat.color.copy(parryAlert ? reticleInnerAlert : reticleInnerNormal);
    zReticle.innerMat.opacity = parryAlert ? 0.90 : 0.56;
  }

  function updateScene(dt, elapsed, bossPos, heroPos, lowHpRatio = 0) {
    lastDt = dt;
    waterElapsed = elapsed;
    currentMood += (targetMood - currentMood) * Math.min(1, dt * 1.8);
    chromaPulse = Math.max(0, chromaPulse - dt * 3.2);
    bossHitFlash = Math.max(0, bossHitFlash - dt * 9.0);

    // Apply Wii U Twilight Princess HD boss hit-flash & stagger pulse
    for (const entry of bossStdMats) {
      if (bossHitFlash > 0.01) {
        entry.mat.emissive.copy(entry.baseEmissive).lerp(hitFlashColor, Math.min(1, bossHitFlash));
        entry.mat.emissiveIntensity = entry.baseIntensity + bossHitFlash * 1.4;
      } else if (bossStaggerGlow) {
        const stPulse = 0.28 + 0.18 * Math.sin(elapsed * 12.0);
        entry.mat.emissive.copy(entry.baseEmissive).lerp(staggerGlowColor, stPulse);
        entry.mat.emissiveIntensity = entry.baseIntensity + stPulse * 0.9;
      } else {
        entry.mat.emissive.copy(entry.baseEmissive);
        entry.mat.emissiveIntensity = entry.baseIntensity;
      }
    }

    scene.fog.color.copy(fogColorP1).lerp(fogColorP2, currentMood);
    scene.background.copy(scene.fog.color);
    scene.fog.density = 0.0145 + currentMood * 0.0035;
    skyMat.uniforms.uMood.value = currentMood;

    hemi.color.copy(p1HemiSky).lerp(p2HemiSky, currentMood);
    hemi.groundColor.copy(p1HemiGnd).lerp(p2HemiGnd, currentMood);
    keyLight.color.copy(p1Key).lerp(p2Key, currentMood);
    keyLight.intensity = 2.95 + currentMood * 0.45;
    rimLight.color.copy(p1Rim).lerp(p2Rim, currentMood);
    rimLight.intensity = 2.05 + currentMood * 1.05;

    godRayMat.color.copy(p1Ray).lerp(p2Ray, currentMood);
    godRayMat.opacity = 0.040 + currentMood * 0.022 + Math.sin(elapsed * 0.7) * 0.006;

    bossAuraLight.color.copy(p1Aura).lerp(p2Aura, currentMood);
    bossAuraLight.intensity = 3.0 + currentMood * 4.0 + Math.sin(elapsed * 4.2) * 0.5;
    if (bossPos) {
      bossAuraLight.position.set(bossPos.x, bossPos.y + 2.5, bossPos.z);
      waterMat.uniforms.uBossPos.value.copy(bossPos);
      bossShadow.position.set(bossPos.x, 0.025, bossPos.z);
      const liftFade = Math.max(0.15, 1.0 - bossPos.y * 0.14);
      bossShadow.material.opacity = 0.82 * liftFade;
      bossShadow.scale.setScalar(1.0 + bossPos.y * 0.08);
    }
    if (heroPos) {
      heroShadow.position.set(heroPos.x, 0.025, heroPos.z);
    }

    bloomPass.strength = 0.42 + currentMood * 0.24 + chromaPulse * 0.22;
    gradePass.uniforms.uTime.value = elapsed;
    gradePass.uniforms.uMood.value = currentMood;
    gradePass.uniforms.uChroma.value = chromaPulse;
    gradePass.uniforms.uLowHp.value = lowHpRatio;

    waterMat.uniforms.uTime.value = elapsed;
    waterMat.uniforms.uPhaseMood.value = currentMood;
    waterMat.uniforms.uCamPos.value.copy(camera.position);
  }

  function renderFrame() {
    composer.render();
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloomPass.setSize(w, h);
  }

  return {
    renderer,
    scene,
    camera,
    arena,
    heroRig,
    maleniaRig,
    aeoniaMesh,
    setPhaseMood,
    addWaterRipple,
    pulseChroma,
    flashBossHit,
    setBossStaggerGlow,
    setZTargetState,
    updateScene,
    renderFrame,
    resize
  };
}
