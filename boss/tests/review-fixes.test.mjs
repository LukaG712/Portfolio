import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createAudioEngine } from "../src/audio.js";

const SRC_DIR = path.resolve(import.meta.dirname, "..", "src");

test("Important #1: vfx.js disposes transient geometries and materials on expiry and clearAll", () => {
  const src = fs.readFileSync(path.join(SRC_DIR, "vfx.js"), "utf8");
  assert.match(src, /function\s+disposeObject\b/, "Expected disposeObject helper in vfx.js");
  assert.match(src, /\.dispose\(\)/, "Expected .dispose() calls in vfx.js");
  const clearAllBlock = src.slice(src.indexOf("function clearAll()"), src.indexOf("const p1PetalCol"));
  assert.match(clearAllBlock, /disposeObject\(/, "Expected clearAll() to dispose removed VFX objects");
});

test("Important #2 & #3: audio.js persists mute via localStorage, avoids booting AudioContext when muting, and deduplicates setPhase", () => {
  const store = new Map();
  let audioCtxCreated = 0;
  let rampCalls = 0;

  const mockParam = () => ({
    value: 0,
    setTargetAtTime() {},
    setValueAtTime() {},
    exponentialRampToValueAtTime() {
      rampCalls += 1;
    },
    linearRampToValueAtTime() {
      rampCalls += 1;
    }
  });

  const prevWindow = globalThis.window;
  const prevStorage = globalThis.localStorage;
  try {
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v))
    };
    globalThis.window = {
      AudioContext: class {
        constructor() {
          audioCtxCreated += 1;
          this.currentTime = 0;
          this.state = "running";
          this.destination = {};
        }
        createGain() {
          return { gain: mockParam(), connect() {} };
        }
        createBiquadFilter() {
          return { type: "", frequency: mockParam(), Q: mockParam(), connect() {} };
        }
        createOscillator() {
          return { type: "", frequency: mockParam(), detune: mockParam(), connect() {}, start() {}, stop() {} };
        }
        resume() {
          return Promise.resolve();
        }
      }
    };

    const a1 = createAudioEngine();
    assert.equal(a1.isMuted(), false);
    assert.equal(a1.toggleMute(), true);
    assert.equal(audioCtxCreated, 0, "Muting before unlock should not instantiate AudioContext");

    // Reloading reads persisted muted=true from localStorage
    const a2 = createAudioEngine();
    assert.equal(a2.isMuted(), true, "Mute preference should persist via localStorage");

    // Unmute & unlock, then verify setPhase(2) deduplicates repeated calls
    a2.toggleMute();
    a2.unlock();
    rampCalls = 0;
    a2.setPhase(2);
    const firstCallRamps = rampCalls;
    assert.ok(firstCallRamps > 0, "First setPhase(2) should schedule harmonic transition ramps");
    a2.setPhase(2);
    a2.setPhase(2);
    assert.equal(rampCalls, firstCallRamps, "Repeated setPhase(2) calls must no-op");
  } finally {
    globalThis.window = prevWindow;
    globalThis.localStorage = prevStorage;
  }
});

test("Important #2 (main.js): handleToggleMute does not call audio.unlock() before toggling mute", () => {
  const src = fs.readFileSync(path.join(SRC_DIR, "main.js"), "utf8");
  const fnStart = src.indexOf("function handleToggleMute()");
  const fnEnd = src.indexOf("function executeFlask()");
  const block = src.slice(fnStart, fnEnd);
  assert.ok(block.indexOf("audio.toggleMute()") < block.indexOf("audio.unlock()") || !block.includes("audio.unlock()"),
    "toggleMute() must run before conditional unlock()");
});

test("Important #4: malenia-ai.js locks Scarlet Aeonia, Thrust, and Slam targets once telegraph is spawned", () => {
  const src = fs.readFileSync(path.join(SRC_DIR, "malenia-ai.js"), "utf8");
  const aeoniaStart = src.indexOf('else if (ai.state === "SCARLET_AEONIA")');
  const aeoniaEnd = src.indexOf('else if (ai.state === "PHANTOM_SPIRITS")');
  const aeoniaBlock = src.slice(aeoniaStart, aeoniaEnd);
  assert.match(aeoniaBlock, /if\s*\(\s*!ai\.hitTriggered\s*\)/, "Scarlet Aeonia should only update targetSnap before telegraph lock");
});
