/**
 * Professional SFX Overhaul for Content Studio
 * Replaces synthetic 8-bit beeps with studio-grade UI & cinematic sound design.
 * Uses curl.exe --ssl-no-revoke for rock-solid downloads on Windows corporate network.
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const RATE = 44100;
const TAU = Math.PI * 2;

// Simple deterministic noise
let seed = 42;
function rnd() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return (seed / 0x7fffffff) * 2 - 1;
}

// Biquad filter implementation for smooth audio filtering
class Biquad {
  constructor(type, freq, q, gain = 0) {
    this.x1 = 0; this.x2 = 0;
    this.y1 = 0; this.y2 = 0;
    this.set(type, freq, q, gain);
  }

  set(type, freq, q, gain = 0) {
    const w0 = (TAU * freq) / RATE;
    const cosw0 = Math.cos(w0);
    const sinw0 = Math.sin(w0);
    const alpha = sinw0 / (2 * q);

    if (type === "lowpass") {
      this.b0 = (1 - cosw0) / 2;
      this.b1 = 1 - cosw0;
      this.b2 = (1 - cosw0) / 2;
      this.a0 = 1 + alpha;
      this.a1 = -2 * cosw0;
      this.a2 = 1 - alpha;
    } else if (type === "bandpass") {
      this.b0 = alpha;
      this.b1 = 0;
      this.b2 = -alpha;
      this.a0 = 1 + alpha;
      this.a1 = -2 * cosw0;
      this.a2 = 1 - alpha;
    } else if (type === "highpass") {
      this.b0 = (1 + cosw0) / 2;
      this.b1 = -(1 + cosw0);
      this.b2 = (1 + cosw0) / 2;
      this.a0 = 1 + alpha;
      this.a1 = -2 * cosw0;
      this.a2 = 1 - alpha;
    }
    this.b0 /= this.a0;
    this.b1 /= this.a0;
    this.b2 /= this.a0;
    this.a1 /= this.a0;
    this.a2 /= this.a0;
  }

  process(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1;
    this.x1 = x;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}

// Generate WAV buffer
function makeWav(samples, channels = 1) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(channels, 22);
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * channels * 2, 28);
  buf.writeUInt16LE(channels * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);

  let peak = 0;
  for (let i = 0; i < n; i++) {
    peak = Math.max(peak, Math.abs(samples[i]));
  }
  const gain = peak > 0 ? 0.92 / peak : 1;

  for (let i = 0; i < n; i++) {
    const val = Math.max(-1, Math.min(1, samples[i] * gain));
    buf.writeInt16LE(Math.round(val * 32767), 44 + i * 2);
  }
  return buf;
}

// Safe curl download (handles corporate network)
function curlFetch(url) {
  const tmp = path.join("public/audio/sfx", "_tmp_" + Math.random().toString(36).slice(2));
  try {
    execSync(`curl.exe --ssl-no-revoke -s -L "${url}" -o "${tmp}"`);
    const data = fs.readFileSync(tmp);
    fs.unlinkSync(tmp);
    return data;
  } catch (err) {
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    throw err;
  }
}

// Fetch soundcn sound asset (dataUri base64)
function fetchSoundcn(name) {
  const url = `https://cdn.jsdelivr.net/gh/kapishdima/soundcn@main/registry/soundcn/sounds/${name}/${name}.ts`;
  const text = curlFetch(url).toString("utf8");
  const match = text.match(/data:audio\/[^;]+;base64,([a-zA-Z0-9+/=]+)/);
  if (!match) throw new Error(`Could not parse base64 for ${name}`);
  return Buffer.from(match[1], "base64");
}

// Fetch Kenney WAV from Calinou repo
function fetchKenneyInterface(filename) {
  const url = `https://cdn.jsdelivr.net/gh/Calinou/kenney-interface-sounds@master/addons/kenney_interface_sounds/${filename}`;
  return curlFetch(url);
}

// Fetch Clatterbox tactile mechanical switch MP3
function fetchClatterboxKey(filename) {
  const url = `https://cdn.jsdelivr.net/gh/zordhalo/clatterbox@main/src-tauri/resources/packs/tactile/${filename}`;
  return curlFetch(url);
}

function main() {
  console.log("=== Upgrading SFX Library to Professional Studio Quality ===");
  fs.mkdirSync("public/audio/sfx", { recursive: true });

  // 1. POP: Modern soft bubble pop / tactile pill appearance
  // 1. POP: Ultra-short, minimal, tactile pop (Kenney select_001 - 60ms)
  console.log("1. Fetching pop.mp3 (Kenney select_001 - ultra-short minimal 60ms tactile pop)...");
  const popBuf = fetchKenneyInterface("select_001.wav");
  fs.writeFileSync("public/audio/sfx/pop.mp3", popBuf);
  console.log(`   -> public/audio/sfx/pop.mp3 (${popBuf.length} bytes, 0.06s)`);

  // 2. DING: Elegant success chime / warm Rhodes confirmation
  console.log("2. Fetching ding.mp3 (success-chime - warm harmonic 2-tone chime)...");
  const dingBuf = fetchSoundcn("success-chime");
  fs.writeFileSync("public/audio/sfx/ding.mp3", dingBuf);
  console.log(`   -> public/audio/sfx/ding.mp3 (${dingBuf.length} bytes)`);

  // 3. TICK: Haptic odometer tick (ultra subtle click for numbers)
  console.log("3. Fetching tick.wav (Kenney tick_001 - crisp mechanical odometer tick)...");
  const tickBuf = fetchKenneyInterface("tick_001.wav");
  fs.writeFileSync("public/audio/sfx/tick.wav", tickBuf);
  console.log(`   -> public/audio/sfx/tick.wav (${tickBuf.length} bytes)`);

  // 4. ALERT: Soft amber UI warning (subtle, non-jarring 2-tone warning)
  console.log("4. Fetching alert.wav (Kenney error_001 - modern soft UI alert)...");
  const alertBuf = fetchKenneyInterface("error_001.wav");
  fs.writeFileSync("public/audio/sfx/alert.wav", alertBuf);
  console.log(`   -> public/audio/sfx/alert.wav (${alertBuf.length} bytes)`);

  // 5. GLITCH: Real digital stutter / flutter (Kenney glitch_001)
  console.log("5. Fetching glitch.wav (Kenney glitch_001 - authentic digital flutter)...");
  const glitchBuf = fetchKenneyInterface("glitch_001.wav");
  fs.writeFileSync("public/audio/sfx/glitch.wav", glitchBuf);
  console.log(`   -> public/audio/sfx/glitch.wav (${glitchBuf.length} bytes)`);

  // 6. THUD: Soft organic landing thud
  console.log("6. Fetching thud.mp3 (Kenney drop_002)...");
  const thudBuf = fetchKenneyInterface("drop_002.wav");
  fs.writeFileSync("public/audio/sfx/thud.mp3", thudBuf);
  console.log(`   -> public/audio/sfx/thud.mp3 (${thudBuf.length} bytes)`);

  // 7. WHOOSH: Smooth, cinematic air whip / camera transition
  console.log("7. Synthesizing whoosh.mp3 (Smooth motion whip: pink noise + swept resonant bandpass)...");
  {
    const seconds = 0.38;
    const n = Math.round(seconds * RATE);
    const samples = new Float32Array(n);
    
    // Pink noise generator (Paul Kellet's filter)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    const pink = () => {
      const white = rnd();
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const out = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      return out * 0.11;
    };

    const filter = new Biquad("bandpass", 300, 1.4);
    const lp = new Biquad("lowpass", 2400, 0.7);

    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      const progress = t / seconds;
      
      // Sweep center frequency: 220Hz -> 950Hz -> 250Hz (peaks around 55% of the sweep)
      const curve = Math.sin(progress * Math.PI);
      const freq = 220 + 750 * Math.pow(curve, 1.6);
      filter.set("bandpass", freq, 1.5);

      // Smooth Hann-like bell envelope
      const env = Math.pow(Math.sin(progress * Math.PI), 2.2);

      // Subtle sub rumble underneath the air
      const sub = Math.sin(TAU * 65 * t) * Math.pow(Math.sin(progress * Math.PI), 3.0) * 0.25;

      const p = lp.process(filter.process(pink()));
      samples[i] = (p * 1.8 + sub) * env;
    }

    const wavBuf = makeWav(samples, 1);
    fs.writeFileSync("public/audio/sfx/whoosh.mp3", wavBuf);
    console.log(`   -> public/audio/sfx/whoosh.mp3 (${wavBuf.length} bytes, ${seconds}s)`);
  }

  // 8. IMPACT: Punchy cinematic hit (Transient punch + warm 52Hz sub bass + smooth body)
  console.log("8. Synthesizing impact.wav (Cinematic punch: 120Hz transient slap + 50Hz sub body)...");
  {
    const seconds = 0.85;
    const n = Math.round(seconds * RATE);
    const samples = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      // Pitch drop: starts at 135Hz and rapidly drops to 50Hz (punch)
      const pitch = 50 + 85 * Math.exp(-t * 28);
      const phase = TAU * (50 * t + (85 / 28) * (1 - Math.exp(-t * 28)));
      
      // Sub oscillator + gentle 2nd harmonic
      const sub = Math.sin(phase) + 0.35 * Math.sin(phase * 2);
      
      // Punch envelope
      const bodyEnv = Math.exp(-t * 4.8);
      
      // Initial tactile click transient (first 8ms)
      const click = (rnd() * 0.35 + Math.sin(TAU * 1100 * t) * 0.4) * Math.exp(-t * 90);

      samples[i] = (sub * bodyEnv * 0.85 + click * 0.45);
    }

    const wavBuf = makeWav(samples, 1);
    fs.writeFileSync("public/audio/sfx/impact.wav", wavBuf);
    console.log(`   -> public/audio/sfx/impact.wav (${wavBuf.length} bytes, ${seconds}s)`);
  }

  // 9. RISER: Smooth cinematic tension build (1.15s)
  console.log("9. Synthesizing riser.wav (Cinematic tension swell: filtered noise + exponential harmonic sweep)...");
  {
    const seconds = 1.15;
    const n = Math.round(seconds * RATE);
    const samples = new Float32Array(n);
    const filter = new Biquad("lowpass", 150, 1.2);

    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      const k = t / seconds; // 0 to 1
      
      // Smooth exponential swell
      const swell = Math.pow(k, 2.5);
      
      // Filter sweep: 120Hz up to 1800Hz
      const cutoff = 120 + 1680 * Math.pow(k, 2.0);
      filter.set("lowpass", cutoff, 1.1);

      // Sine sweep 90Hz -> 380Hz
      const phase = TAU * (90 * t + ((380 - 90) / 2) * (t * t / seconds));
      const tone = Math.sin(phase) * 0.4;
      
      const noise = filter.process(rnd()) * 0.6;
      samples[i] = (tone + noise) * swell;
    }

    const wavBuf = makeWav(samples, 1);
    fs.writeFileSync("public/audio/sfx/riser.wav", wavBuf);
    console.log(`   -> public/audio/sfx/riser.wav (${wavBuf.length} bytes, ${seconds}s)`);
  }

  // 10. DROP: Deep cinematic bass drop (for danger / system load / drops)
  console.log("10. Synthesizing drop.wav (Cinematic deep sub-bass pitch dive)...");
  {
    const seconds = 0.65;
    const n = Math.round(seconds * RATE);
    const samples = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      // 95Hz down to 32Hz
      const pitch = 32 + 63 * Math.exp(-t * 4.5);
      const phase = TAU * (32 * t + (63 / 4.5) * (1 - Math.exp(-t * 4.5)));
      const env = Math.exp(-t * 2.8);
      samples[i] = Math.sin(phase) * env;
    }

    const wavBuf = makeWav(samples, 1);
    fs.writeFileSync("public/audio/sfx/drop.wav", wavBuf);
    console.log(`   -> public/audio/sfx/drop.wav (${wavBuf.length} bytes, ${seconds}s)`);
  }

  // 11. SHUTTER: Dual-action camera mirror & shutter snap
  console.log("11. Synthesizing shutter.wav (Realistic camera mirror up + mechanical curtain click)...");
  {
    const seconds = 0.28;
    const n = Math.round(seconds * RATE);
    const samples = new Float32Array(n);
    const bp1 = new Biquad("bandpass", 1800, 2.5);
    const bp2 = new Biquad("bandpass", 2400, 2.0);

    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      // First click: mirror up (t = 0)
      const click1 = bp1.process(rnd()) * Math.exp(-t * 180) * 0.8;
      
      // Second click: curtain release (t = 0.072)
      let click2 = 0;
      if (t >= 0.072) {
        const dt = t - 0.072;
        click2 = bp2.process(rnd()) * Math.exp(-dt * 130) * 1.0;
      }
      samples[i] = click1 + click2;
    }

    const wavBuf = makeWav(samples, 1);
    fs.writeFileSync("public/audio/sfx/shutter.wav", wavBuf);
    console.log(`   -> public/audio/sfx/shutter.wav (${wavBuf.length} bytes, ${seconds}s)`);
  }

  // 12. TYPING: Real tactile mechanical keyboard sequence
  console.log("12. Synthesizing typing.wav (Cherry MX tactile switch thocs with natural timing)...");
  {
    const seconds = 0.65;
    const n = Math.round(seconds * RATE);
    const samples = new Float32Array(n);

    // Keystroke offsets (seconds)
    const hits = [0, 0.08, 0.17, 0.25, 0.36, 0.45, 0.54];
    for (let i = 0; i < n; i++) {
      const t = i / RATE;
      let val = 0;
      hits.forEach((h, idx) => {
        if (t >= h && t < h + 0.065) {
          const dt = t - h;
          // Cherry MX blue/brown click: initial crisp click + body thoc
          const clickFreq = 2200 + ((idx * 170) % 600);
          const thocFreq = 280 + ((idx * 40) % 120);
          const click = Math.sin(TAU * clickFreq * dt) * Math.exp(-dt * 340) * 0.35;
          const thoc = Math.sin(TAU * thocFreq * dt) * Math.exp(-dt * 120) * 0.65;
          val += click + thoc;
        }
      });
      samples[i] = val;
    }
    const wavBuf = makeWav(samples, 1);
    fs.writeFileSync("public/audio/sfx/typing.wav", wavBuf);
    console.log(`   -> public/audio/sfx/typing.wav (${wavBuf.length} bytes, 7 real tactile keystrokes)`);
  }

  console.log("=== All SFX files updated successfully! ===");
}

main();
