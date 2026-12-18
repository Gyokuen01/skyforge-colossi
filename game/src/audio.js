// SKYFORGE COLOSSI — procedural WebAudio synth (no audio files).
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.16, freq = 900, delay = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  play() { tone(392, 0.14, 'triangle', 0.1, 587); },
  spell() { tone(880, 0.3, 'sawtooth', 0.05, 220); noise(0.25, 0.06, 2400); },
  hit() { noise(0.12, 0.18, 700); tone(140, 0.12, 'square', 0.08, 70); },
  heroHit() { noise(0.22, 0.22, 500); tone(90, 0.28, 'square', 0.12, 45); },
  death() { tone(320, 0.35, 'triangle', 0.1, 60); },
  fusion() {
    [196, 294, 392, 587, 784].forEach((f, i) => tone(f, 0.5, 'triangle', 0.13, null, i * 0.09));
    noise(0.7, 0.14, 1600, 0.1);
    tone(65, 0.8, 'sine', 0.2, 40, 0.05);
  },
  draw() { tone(660, 0.08, 'sine', 0.05, 880); },
  turn() { tone(523, 0.12, 'triangle', 0.08); tone(784, 0.16, 'triangle', 0.08, null, 0.1); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.45, 'triangle', 0.13, null, i * 0.14)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, null, i * 0.16)); },
  click() { tone(740, 0.05, 'sine', 0.05); },
  error() { tone(180, 0.16, 'square', 0.07, 120); },
};
