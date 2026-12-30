const VERTEX_SHADER = `
  attribute vec2 aPos;
  void main() {
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform float uIsLight;

  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  vec2 fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

  float cnoise(vec2 P) {
    vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
    vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
    Pi = mod289(Pi);
    vec4 ix = Pi.xzxz;
    vec4 iy = Pi.yyww;
    vec4 fx = Pf.xzxz;
    vec4 fy = Pf.yyww;
    vec4 i = permute(permute(ix) + iy);
    vec4 gx = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
    vec4 gy = abs(gx) - 0.5;
    vec4 tx = floor(gx + 0.5);
    gx = gx - tx;
    vec2 g00 = vec2(gx.x, gy.x);
    vec2 g10 = vec2(gx.y, gy.y);
    vec2 g01 = vec2(gx.z, gy.z);
    vec2 g11 = vec2(gx.w, gy.w);
    vec4 norm = taylorInvSqrt(vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11)));
    g00 *= norm.x;
    g01 *= norm.y;
    g10 *= norm.z;
    g11 *= norm.w;
    float n00 = dot(g00, vec2(fx.x, fy.x));
    float n10 = dot(g10, vec2(fx.y, fy.y));
    float n01 = dot(g01, vec2(fx.z, fy.z));
    float n11 = dot(g11, vec2(fx.w, fy.w));
    vec2 fade_xy = fade(Pf.xy);
    vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
    return 2.3 * mix(n_x.x, n_x.y, fade_xy.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 1.0;
    float freq = 2.6;
    for (int i = 0; i < 3; i++) {
      value += amp * abs(cnoise(p));
      p *= freq;
      amp *= 0.42;
    }
    return value;
  }

  float bayer2(vec2 p) {
    vec2 c = floor(mod(p, 2.0));
    return fract(c.x * 0.75 + c.y * 0.5);
  }

  float bayer8(vec2 p) {
    return bayer2(p) + bayer2(floor(p * 0.5)) * 0.25 + bayer2(floor(p * 0.25)) * 0.0625;
  }

  void main() {
    float pixelSize = 1.0;
    vec2 cell = floor(gl_FragCoord.xy / pixelSize);
    vec2 uv = (cell + 0.5) * pixelSize / uResolution;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    vec2 p = uv - 0.5;
    p.x *= aspect;
    p.y -= uScroll * 0.00018;

    float baseNoise = fbm(p * 1.15);
    float distorted = fbm(p * 1.15 + baseNoise * 0.45);
    float f = fbm((p * 1.25) - vec2(uTime * 0.045, uTime * 0.028) + distorted * 0.14);

    if (uMouseActive > 0.01) {
      vec2 mouseUv = (uMouse / uResolution - 0.5) * vec2(1.0, -1.0);
      mouseUv.x *= aspect;
      vec2 mouseP = p + vec2(0.0, uScroll * 0.00018);
      float dist = length(mouseP - mouseUv);
      float effect = 1.0 - smoothstep(0.0, 0.36, dist);
      f -= 0.48 * effect * uMouseActive;
    }

    f = smoothstep(0.22, 0.88, f);

    float colorNum = 2.0;
    float bayer = bayer8(cell) - 0.25;
    float stepVal = 1.0 / (colorNum - 1.0);
    float d = clamp((f + bayer * stepVal) - 0.2, 0.0, 1.0);
    d = floor(d * (colorNum - 1.0) + 0.5) / (colorNum - 1.0);

    vec3 darkCol = mix(vec3(0.008), vec3(0.28), d);
    vec3 lightCol = mix(vec3(0.980), vec3(0.72), d);
    gl_FragColor = vec4(mix(darkCol, lightCol, uIsLight), 1.0);
  }
`;

const BAYER_8 = [
  0, 48, 12, 60, 3, 51, 15, 63,
  32, 16, 44, 28, 35, 19, 47, 31,
  8, 56, 4, 52, 11, 59, 7, 55,
  40, 24, 36, 20, 43, 27, 39, 23,
  2, 50, 14, 62, 1, 49, 13, 61,
  34, 18, 46, 30, 33, 19, 47, 31,
  10, 58, 6, 54, 9, 57, 5, 53,
  42, 26, 38, 22, 41, 25, 37, 21
];

export function initBayerDitherBg(canvas, options = {}) {
  if (!canvas) return { redraw() {}, dispose() {} };

  const documentRef = canvas.ownerDocument || document;
  const view = documentRef.defaultView || window;
  const themeRoot = options.themeRoot || documentRef.documentElement;
  const prefersReduced = options.reducedMotion ?? view.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const controller = new AbortController();
  const { signal } = controller;
  let bounds = canvas.getBoundingClientRect();
  let width = Math.max(1, Math.round(bounds.width || view.innerWidth));
  let height = Math.max(1, Math.round(bounds.height || view.innerHeight));
  let targetMouseX = width * 0.5;
  let targetMouseY = height * 0.45;
  let smoothMouseX = targetMouseX;
  let smoothMouseY = targetMouseY;
  let mouseActive = 0;
  let mouseTarget = 0;
  let scrollYVal = view.scrollY || 0;
  let smoothScrollY = scrollYVal;
  let simTime = 0;
  let lastTs = view.performance.now();
  let rafId = 0;
  let resizeTimer = 0;
  let disposed = false;

  function isLightTheme() {
    return themeRoot.getAttribute("data-theme") === "light";
  }

  let gl = null;
  try {
    gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power"
    }) || canvas.getContext("experimental-webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false
    });
  } catch { /* use the 2D fallback when WebGL is unavailable */ }

  let renderFrame = null;
  let renderer = "webgl";
  let scale = 1;
  let program = null;
  let buffer = null;

  if (gl) {
    function compileShader(type, source) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    program = vertexShader && fragmentShader ? gl.createProgram() : null;

    if (program) {
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) program = null;
    }

    if (program) {
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

      const uniforms = {
        resolution: gl.getUniformLocation(program, "uResolution"),
        time: gl.getUniformLocation(program, "uTime"),
        scroll: gl.getUniformLocation(program, "uScroll"),
        mouse: gl.getUniformLocation(program, "uMouse"),
        mouseActive: gl.getUniformLocation(program, "uMouseActive"),
        light: gl.getUniformLocation(program, "uIsLight")
      };

      scale = 0.35;
      renderFrame = () => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
        gl.uniform1f(uniforms.time, simTime);
        gl.uniform1f(uniforms.scroll, smoothScrollY);
        gl.uniform2f(uniforms.mouse, smoothMouseX * scale, smoothMouseY * scale);
        gl.uniform1f(uniforms.mouseActive, mouseActive);
        gl.uniform1f(uniforms.light, isLightTheme() ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
    }
  }

  if (!renderFrame) {
    const context = canvas.getContext("2d");
    if (!context) {
      canvas.dataset.pkEffectRenderer = "unavailable";
      canvas.dataset.pkEffectReady = "false";
      return { redraw() {}, dispose() {} };
    }
    renderer = "canvas2d";
    renderFrame = () => {
      const cell = 5;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const light = isLightTheme();
      context.fillStyle = light ? "#FAFAFA" : "#020202";
      context.fillRect(0, 0, width, height);

      const shades = light
        ? ["#FAFAFA", "#EBEBE6", "#DCDCD7", "#B8B8B3"]
        : ["#020202", "#181818", "#2E2E2E", "#464646"];

      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const nx = (gx / Math.max(1, cols)) * 4.2;
          const ny = (gy / Math.max(1, rows)) * 3.0 + smoothScrollY * 0.0012;
          let wave =
            0.5 +
            0.24 * Math.sin(nx * 1.6 - simTime * 0.65 + Math.cos(ny * 1.4 + simTime * 0.42)) +
            0.18 * Math.cos(ny * 2.1 + simTime * 0.52 + Math.sin(nx * 1.2)) +
            0.12 * Math.sin((nx + ny) * 2.5 - simTime * 0.72);
          if (mouseActive > 0.02) {
            const dx = gx * cell - smoothMouseX;
            const dy = gy * cell - smoothMouseY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 220) wave -= (1 - distance / 220) * 0.4 * mouseActive;
          }
          const threshold = BAYER_8[((gy & 7) << 3) | (gx & 7)] / 64 - 0.25;
          const d = Math.max(0, Math.min(1, wave + threshold / 3 - 0.2));
          const shade = Math.min(3, Math.round(d * 3));
          if (shade > 0) {
            context.fillStyle = shades[shade];
            context.fillRect(gx * cell, gy * cell, cell, cell);
          }
        }
      }
    };
  }

  const FRAME_INTERVAL_MS = 1000 / 24;
  let lastDrawTs = 0;

  function syncSize() {
    if (disposed) return;
    bounds = canvas.getBoundingClientRect();
    const nextWidth = Math.max(1, Math.round(bounds.width || view.innerWidth));
    const nextHeight = Math.max(1, Math.round(bounds.height || view.innerHeight));
    const targetCanvasW = Math.max(1, Math.round(nextWidth * scale));
    const targetCanvasH = Math.max(1, Math.round(nextHeight * scale));
    if (nextWidth !== width || nextHeight !== height || canvas.width !== targetCanvasW || canvas.height !== targetCanvasH) {
      width = nextWidth;
      height = nextHeight;
      canvas.width = targetCanvasW;
      canvas.height = targetCanvasH;
    }
  }

  function redraw() {
    if (disposed) return;
    renderFrame();
    canvas.dataset.pkBayerTheme = isLightTheme() ? "light" : "dark";
  }

  function handleResize() {
    syncSize();
    redraw();
  }

  function tick(now) {
    rafId = 0;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (!documentRef.hidden && !prefersReduced && !disposed) {
      simTime += dt;
      const mouseEase = 1 - Math.exp(-10 * dt);
      smoothMouseX += (targetMouseX - smoothMouseX) * mouseEase;
      smoothMouseY += (targetMouseY - smoothMouseY) * mouseEase;
      mouseActive += (mouseTarget - mouseActive) * (1 - Math.exp(-5 * dt));
      smoothScrollY += (scrollYVal - smoothScrollY) * (1 - Math.exp(-8 * dt));
      if (now - lastDrawTs >= FRAME_INTERVAL_MS) {
        lastDrawTs = now;
        redraw();
      }
      rafId = view.requestAnimationFrame(tick);
    }
  }

  function startLoop() {
    if (prefersReduced || rafId || documentRef.hidden || disposed) return;
    lastTs = view.performance.now();
    lastDrawTs = lastTs;
    rafId = view.requestAnimationFrame(tick);
  }

  view.addEventListener("resize", () => {
    view.clearTimeout(resizeTimer);
    resizeTimer = view.setTimeout(handleResize, 120);
  }, { passive: true, signal });
  view.addEventListener("scroll", () => {
    scrollYVal = view.scrollY || 0;
  }, { passive: true, signal });
  if (!prefersReduced) {
    view.addEventListener("pointermove", (event) => {
      targetMouseX = event.clientX - bounds.left;
      targetMouseY = event.clientY - bounds.top;
      mouseTarget = 1;
    }, { passive: true, signal });
    documentRef.addEventListener("mouseleave", () => {
      mouseTarget = 0;
    }, { signal });
  }
  documentRef.addEventListener("visibilitychange", () => {
    if (!documentRef.hidden) startLoop();
    else if (rafId) {
      view.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }, { signal });

  const themeObserver = new view.MutationObserver(redraw);
  themeObserver.observe(themeRoot, { attributes: true, attributeFilter: ["data-theme"] });
  canvas.dataset.pkEffectRenderer = renderer;
  canvas.dataset.pkEffectReady = "true";
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  redraw();
  startLoop();

  return {
    redraw,
    dispose() {
      if (disposed) return;
      disposed = true;
      controller.abort();
      themeObserver.disconnect();
      view.clearTimeout(resizeTimer);
      if (rafId) view.cancelAnimationFrame(rafId);
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
      canvas.dataset.pkEffectReady = "false";
    }
  };
}