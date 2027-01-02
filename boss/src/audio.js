const MUTE_STORAGE_KEY = "malenia-boss-muted";

function readStoredMute() {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeStoredMute(val) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(MUTE_STORAGE_KEY, val ? "1" : "0");
    }
  } catch {
    // Ignore storage restriction errors
  }
}

export function createAudioEngine() {
  let ctx = null;
  let master = null;
  let muted = readStoredMute();
  let droneNodes = null;
  let currentPhase = 1;

  function ensureContext() {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.42;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function startDrone() {
    if (!ensureContext() || droneNodes) return;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.08;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 260;
    filter.connect(droneGain);
    droneGain.connect(master);

    const freqs = [73.42, 110.0, 146.83]; // D2, A2, D3 dark Haligtree chord
    const oscs = freqs.map((f, idx) => {
      const o = ctx.createOscillator();
      o.type = idx === 2 ? "triangle" : "sawtooth";
      o.frequency.value = f;
      o.detune.value = idx === 1 ? -6 : idx === 2 ? 7 : 0;
      o.connect(filter);
      o.start();
      return o;
    });
    droneNodes = { oscs, filter, droneGain };
  }

  function unlock() {
    if (!ensureContext()) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    startDrone();
  }

  function setPhase(phase) {
    if (phase === currentPhase) return;
    currentPhase = phase;
    if (!ctx || !droneNodes) return;
    const now = ctx.currentTime;
    const targetFreqs = phase === 2 ? [73.42, 103.83, 155.56] : [73.42, 110.0, 146.83]; // D2, Ab2, Eb3 crimson tension
    droneNodes.oscs.forEach((o, i) => {
      o.frequency.exponentialRampToValueAtTime(targetFreqs[i], now + 1.6);
    });
    droneNodes.filter.frequency.exponentialRampToValueAtTime(phase === 2 ? 520 : 260, now + 1.6);
    droneNodes.droneGain.gain.linearRampToValueAtTime(phase === 2 ? 0.12 : 0.08, now + 1.6);
  }

  function toggleMute() {
    muted = !muted;
    writeStoredMute(muted);
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : 0.42, ctx.currentTime, 0.04);
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function playNoise(duration, filterFreq, q, gainAmt, filterType = "bandpass") {
    if (!ctx || !master || muted) return;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.value = filterFreq;
    filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainAmt, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.start();
  }

  function playTone(freqStart, freqEnd, duration, type = "sine", gainAmt = 0.25) {
    if (!ctx || !master || muted) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freqStart, now);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    g.gain.setValueAtTime(gainAmt, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    o.connect(g);
    g.connect(master);
    o.start(now);
    o.stop(now + duration + 0.02);
  }

  function play(cue) {
    if (!ctx || muted) return;
    switch (cue) {
      case "swing":
        playNoise(0.14, 1450, 1.8, 0.24);
        playTone(420, 180, 0.11, "triangle", 0.08);
        break;
      case "heavy_blood":
        playNoise(0.28, 720, 1.1, 0.42);
        playTone(210, 68, 0.30, "sawtooth", 0.24);
        break;
      case "frost_mist":
        playNoise(0.42, 3400, 2.2, 0.32, "highpass");
        playTone(1380, 620, 0.36, "sine", 0.14);
        break;
      case "bloodhound":
        playNoise(0.22, 900, 0.8, 0.35, "lowpass");
        playTone(540, 160, 0.20, "sine", 0.16);
        break;
      case "hit_steel":
        playTone(1120, 380, 0.13, "triangle", 0.22);
        playNoise(0.10, 2600, 3.0, 0.28);
        break;
      case "hit_player":
        playTone(140, 42, 0.24, "sawtooth", 0.38);
        playNoise(0.18, 480, 1.0, 0.35);
        break;
      case "bleed_proc":
        playTone(190, 46, 0.45, "sawtooth", 0.45);
        playNoise(0.32, 620, 0.9, 0.45);
        break;
      case "frost_proc":
        playTone(1760, 880, 0.35, "triangle", 0.26);
        playTone(1320, 440, 0.42, "sine", 0.22);
        playNoise(0.36, 4200, 2.0, 0.34, "highpass");
        break;
      case "poise_break":
        playTone(115, 36, 0.65, "sawtooth", 0.48);
        playTone(460, 220, 0.45, "triangle", 0.28);
        break;
      case "flask":
        playTone(520, 880, 0.26, "sine", 0.22);
        playTone(780, 1170, 0.32, "triangle", 0.14);
        break;
      case "waterfowl_glint":
        playTone(1980, 2640, 0.45, "sine", 0.26);
        playTone(990, 1320, 0.50, "triangle", 0.18);
        break;
      case "waterfowl_flurry":
        playNoise(0.32, 2200, 1.4, 0.38);
        playTone(680, 240, 0.24, "sawtooth", 0.20);
        break;
      case "aeonia_bloom":
        playTone(95, 28, 1.15, "sawtooth", 0.55);
        playNoise(0.95, 420, 0.7, 0.50, "lowpass");
        break;
      case "phase2_rise":
        playTone(110, 220, 1.8, "sawtooth", 0.26);
        playTone(164.8, 311.1, 2.1, "triangle", 0.20);
        break;
      case "death":
        // Authentic Elden Ring "YOU DIED" deep bronze toll + sub-bass drop + dark reverberant wash
        playTone(82.4, 32.7, 2.3, "sine", 0.52);
        playTone(116.54, 73.42, 2.0, "sawtooth", 0.22);
        playTone(174.61, 164.81, 2.4, "triangle", 0.16);
        playNoise(1.6, 260, 0.65, 0.34, "lowpass");
        break;
      case "victory":
        playTone(293.66, 293.66, 1.5, "triangle", 0.26);
        playTone(440, 440, 1.7, "sine", 0.24);
        playTone(587.33, 587.33, 2.1, "triangle", 0.20);
        break;
      case "z_target_on":
        // Crisp Twilight Princess Z-target lock-on chime (rising pure fifth)
        playTone(880, 1318.5, 0.075, "triangle", 0.16);
        playTone(1318.5, 1760, 0.085, "sine", 0.10);
        break;
      case "z_target_off":
        playTone(660, 440, 0.06, "triangle", 0.12);
        break;
      case "deflect_clang":
        // Sharp sword-on-sword metallic deflect ring + warm twilight golden overtone
        playTone(1680, 1420, 0.28, "triangle", 0.26);
        playTone(2520, 2240, 0.22, "sine", 0.18);
        playTone(587.33, 880, 0.24, "sine", 0.15);
        playNoise(0.14, 3800, 4.2, 0.34, "bandpass");
        break;
      case "mortal_counter":
        // Dramatic Twilight Princess Mortal Draw / Helm Splitter chord + heavy steel cleave
        playTone(220, 329.63, 0.36, "sawtooth", 0.22);
        playTone(440, 659.25, 0.42, "triangle", 0.24);
        playTone(1174.66, 587.33, 0.28, "sine", 0.18);
        playNoise(0.24, 1950, 1.6, 0.38, "bandpass");
        break;
    }
  }

  return { unlock, toggleMute, isMuted, setPhase, play };
}
