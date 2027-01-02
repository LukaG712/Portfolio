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

    vec3 p1Deep = vec3(0.042, 0.036, 0.034);
    vec3 p1Spec = vec3(0.84, 0.62, 0.34);
    vec3 p2Deep = vec3(0.075, 0.016, 0.018);
    vec3 p2Spec = vec3(1.05, 0.28, 0.14);

    vec3 deepCol = mix(p1Deep, p2Deep, uPhaseMood);
    vec3 specCol = mix(p1Spec, p2Spec, uPhaseMood);

    float edgeMask = smoothstep(21.6, 17.8, rDist);
    vec3 col = mix(deepCol, specCol, fresnel * 0.55 + abs(ringEnergy) * 0.42);
    col += specCol * (spec * 1.1 + bossGlow * 0.45);
    col += specCol * smoothstep(0.32, 0.92, abs(ringEnergy)) * 0.48;

    gl_FragColor = vec4(col, (0.76 + fresnel * 0.20) * edgeMask);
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

      // Subtle theatrical contrast S-curve + warm gold -> scarlet rot split grade
      col = mix(col, col * vec3(1.04, 0.98, 0.92), 0.35 * (1.0 - uMood));
      col = mix(col, col * vec3(1.09, 0.91, 0.90), 0.42 * uMood);

      // Cinematic vignette
      float vig = smoothstep(0.92, 0.34, dist);
      col *= mix(0.56, 1.0, vig);

      // Low-HP crimson heartbeat edge pulse
      if (uLowHp > 0.01) {
        float pulse = 0.55 + 0.45 * sin(uTime * 5.2);
        float edge = smoothstep(0.38, 0.85, dist);
        col = mix(col, vec3(0.45, 0.03, 0.04), edge * uLowHp * pulse * 0.48);
      }

      // Ultra-subtle film grain (prevents fog banding on dark displays)
      col += (rand(vUv + fract(uTime)) - 0.5) * 0.014;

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
  envScene.background = new THREE.Color("#140d0a");

  // Warm overhead Haligtree cathedral skylight dome
  const skyPanel = new THREE.Mesh(
    new THREE.SphereGeometry(18, 16, 12),
    new THREE.MeshBasicMaterial({ color: "#3d291a", side: THREE.BackSide })
  );
  envScene.add(skyPanel);

  // High-intensity specular light cards for crisp molten-gold metallic reflections!
  const cards = [
    { pos: [-8, 12, 6], scale: [10, 6, 1], color: "#ffdfa8" },
    { pos: [10, 9, -10], scale: [12, 8, 1], color: "#ff8844" },
    { pos: [0, 14, -4], scale: [14, 14, 1], color: "#ffe8be" },
    { pos: [-10, 4, -8], scale: [8, 5, 1], color: "#c44528" },
    { pos: [8, -4, 8], scale: [14, 4, 1], color: "#4a3320" }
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
        obj.material.envMapIntensity = obj.material.metalness > 0.5 ? 1.65 : 0.85;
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

export async function initScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const fogColorP1 = new THREE.Color("#130d09");
  const fogColorP2 = new THREE.Color("#1a0507");
  scene.background = fogColorP1.clone();
  scene.fog = new THREE.FogExp2(fogColorP1.getHex(), 0.021);
  scene.environment = buildCathedralEnvMap(renderer);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.15, 160);
  camera.position.set(0, 4.2, 14.5);

  // AAA Post-Processing Stack: RenderPass -> UnrealBloomPass -> CinematicGradePass
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.48,
    0.55,
    0.76
  );
  composer.addPass(bloomPass);
  const gradePass = new ShaderPass(CINEMATIC_GRADE_SHADER);
  composer.addPass(gradePass);

  // Atmospheric Sky Dome with subtle sunlit canopy zenith glow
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
        float zenith = pow(max(0.0, vPos.y), 3.0);
        vec3 p1Low = vec3(0.18, 0.11, 0.065);
        vec3 p1Top = vec3(0.045, 0.032, 0.036);
        vec3 p2Low = vec3(0.32, 0.045, 0.045);
        vec3 p2Top = vec3(0.06, 0.012, 0.016);
        vec3 col = mix(mix(p1Low, p2Low, uMood), mix(p1Top, p2Top, uMood), pow(h, 0.62));
        col += mix(vec3(0.28, 0.18, 0.08), vec3(0.35, 0.05, 0.04), uMood) * zenith * 0.45;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Haligtree Cathedral Lighting Rig (2048px soft shadows + key + rim + dynamic boss aura)
  const hemi = new THREE.HemisphereLight("#ffe4b8", "#1e140e", 0.92);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight("#ffd59c", 2.55);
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

  const rimLight = new THREE.DirectionalLight("#ff985a", 1.65);
  rimLight.position.set(12, 16, -24);
  scene.add(rimLight);

  const bossAuraLight = new THREE.PointLight("#ffba6a", 2.8, 18, 1.35);
  bossAuraLight.position.set(0, 2.8, -8);
  scene.add(bossAuraLight);

  // Volumetric Cathedral God-Rays slanting down through the overarching Haligtree roots!
  const godRayMat = new THREE.MeshBasicMaterial({
    color: "#ffd088",
    transparent: true,
    opacity: 0.055,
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

  let currentMood = 0;
  let targetMood = 0;
  let chromaPulse = 0;

  const p1HemiSky = new THREE.Color("#ffe4b8");
  const p2HemiSky = new THREE.Color("#ff7060");
  const p1HemiGnd = new THREE.Color("#1e140e");
  const p2HemiGnd = new THREE.Color("#2c070a");
  const p1Key = new THREE.Color("#ffd59c");
  const p2Key = new THREE.Color("#ff5230");
  const p1Rim = new THREE.Color("#ff985a");
  const p2Rim = new THREE.Color("#ff1434");
  const p1Aura = new THREE.Color("#ffba6a");
  const p2Aura = new THREE.Color("#ff2418");
  const p1Ray = new THREE.Color("#ffd088");
  const p2Ray = new THREE.Color("#ff2c1e");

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

  function updateScene(dt, elapsed, bossPos, heroPos, lowHpRatio = 0) {
    waterElapsed = elapsed;
    currentMood += (targetMood - currentMood) * Math.min(1, dt * 1.8);
    chromaPulse = Math.max(0, chromaPulse - dt * 3.2);

    scene.fog.color.copy(fogColorP1).lerp(fogColorP2, currentMood);
    scene.background.copy(scene.fog.color);
    scene.fog.density = 0.020 + currentMood * 0.008;
    skyMat.uniforms.uMood.value = currentMood;

    hemi.color.copy(p1HemiSky).lerp(p2HemiSky, currentMood);
    hemi.groundColor.copy(p1HemiGnd).lerp(p2HemiGnd, currentMood);
    keyLight.color.copy(p1Key).lerp(p2Key, currentMood);
    keyLight.intensity = 2.55 + currentMood * 0.55;
    rimLight.color.copy(p1Rim).lerp(p2Rim, currentMood);
    rimLight.intensity = 1.65 + currentMood * 1.45;

    godRayMat.color.copy(p1Ray).lerp(p2Ray, currentMood);
    godRayMat.opacity = 0.048 + currentMood * 0.032 + Math.sin(elapsed * 0.7) * 0.008;

    bossAuraLight.color.copy(p1Aura).lerp(p2Aura, currentMood);
    bossAuraLight.intensity = 2.8 + currentMood * 4.5 + Math.sin(elapsed * 4.2) * 0.55;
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

    bloomPass.strength = 0.48 + currentMood * 0.34 + chromaPulse * 0.25;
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
    updateScene,
    renderFrame,
    resize
  };
}
