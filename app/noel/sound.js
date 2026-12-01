// Tiny Web Audio synth: every sound is generated, no audio files.

const VOLUME = 0.7;

let ctx = null;
let master = null;
let noiseBuffer = null;

export function unlock() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    master = ctx.createGain();
    master.gain.value = VOLUME;
    const limiter = ctx.createDynamicsCompressor();
    master.connect(limiter);
    limiter.connect(ctx.destination);

    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume();
}

export function setMuted(muted) {
  if (master) master.gain.value = muted ? 0 : VOLUME;
}

function fade(param, t, peak, dur, attack = 0.005) {
  param.setValueAtTime(0.0001, t);
  param.exponentialRampToValueAtTime(peak, t + attack);
  param.exponentialRampToValueAtTime(0.0001, t + dur);
}

function tone(freq, dur, { type = "sine", gain = 0.2, at = 0, to = null, attack = 0.005 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  fade(amp.gain, t, gain, dur, attack);
  osc.connect(amp);
  amp.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(dur, { gain = 0.3, at = 0, type = "lowpass", freq = 2000, to = null, q = 1, attack = 0.004 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  src.buffer = noiseBuffer;
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(freq, t);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  fade(amp.gain, t, gain, dur, attack);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(master);
  src.start(t, Math.random());
  src.stop(t + dur + 0.05);
}

function horn(dur, at = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  filter.type = "lowpass";
  filter.frequency.value = 2600;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
  amp.gain.setValueAtTime(0.2, t + Math.max(0.03, dur - 0.06));
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
  for (const freq of [370, 466, 554]) {
    for (const detune of [-9, 9]) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.detune.value = detune;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + dur);
      osc.connect(filter);
      osc.start(t);
      osc.stop(t + dur + 0.12);
    }
  }
  filter.connect(amp);
  amp.connect(master);
}

export const sfx = {
  // Interface
  pop: (at = 0) => tone(520, 0.09, { type: "triangle", gain: 0.25, at, to: 780 }),
  tick: (at = 0) => tone(900, 0.014, { type: "square", gain: 0.035, at }),
  ding: (at = 0, step = 0) => {
    const base = 660 * Math.pow(1.122, step);
    tone(base, 0.16, { type: "triangle", gain: 0.22, at });
    tone(base * 1.5, 0.3, { type: "triangle", gain: 0.2, at: at + 0.08 });
  },
  buzz: (at = 0) => {
    tone(196, 0.16, { type: "sawtooth", gain: 0.14, at });
    tone(147, 0.28, { type: "sawtooth", gain: 0.14, at: at + 0.17 });
  },
  slide: (at = 0) => noise(0.3, { gain: 0.14, at, type: "bandpass", freq: 600, to: 3200, q: 1.5 }),
  clack: (at = 0) => {
    noise(0.04, { gain: 0.3, at, type: "highpass", freq: 2500 });
    tone(240, 0.07, { type: "square", gain: 0.1, at });
  },
  correct: (at = 0) => {
    tone(784, 0.14, { type: "triangle", gain: 0.24, at });
    tone(1175, 0.4, { type: "triangle", gain: 0.24, at: at + 0.12 });
  },

  boing: (at = 0) => tone(150, 0.3, { type: "triangle", gain: 0.3, at, to: 640 }),
  sparkle: (at = 0) => {
    tone(2093, 0.1, { gain: 0.07, at });
    tone(2637, 0.14, { gain: 0.07, at: at + 0.07 });
  },

  click: (at = 0) => {
    tone(1500, 0.03, { type: "square", gain: 0.06, at });
    noise(0.03, { gain: 0.15, at, type: "highpass", freq: 3000 });
  },
  crack: (at = 0) => {
    noise(0.16, { gain: 0.55, at, type: "highpass", freq: 1800 });
    tone(520, 0.2, { type: "sawtooth", gain: 0.14, at, to: 90 });
  },
  bonk: (at = 0) => {
    tone(230, 0.16, { type: "square", gain: 0.2, at, to: 95 });
    noise(0.07, { gain: 0.35, at, freq: 900 });
  },
  error: (at = 0) => {
    tone(160, 0.22, { type: "sawtooth", gain: 0.16, at });
    tone(110, 0.5, { type: "sawtooth", gain: 0.16, at: at + 0.24 });
  },
  ring: (at = 0) => {
    for (const t of [0, 0.42]) {
      tone(440, 0.3, { gain: 0.09, at: at + t });
      tone(480, 0.3, { gain: 0.09, at: at + t });
    }
  },
  rewind: (at = 0) => {
    tone(1400, 0.5, { type: "sawtooth", gain: 0.07, at, to: 220, attack: 0.05 });
    noise(0.5, { gain: 0.16, at, type: "bandpass", freq: 3500, to: 500, q: 1.4 });
  },
  slowShot: (at = 0) => {
    noise(1.7, { gain: 0.8, at, freq: 2200, to: 120, attack: 0.03 });
    tone(85, 1.5, { gain: 0.8, at, to: 24, attack: 0.03 });
    noise(0.3, { gain: 0.3, at: at + 0.12, type: "bandpass", freq: 900, q: 2 });
  },

  giggle: (at = 0) => {
    [0, 1, 2, 3, 4].forEach((i) =>
      tone(i % 2 ? 1250 : 980, 0.07, { type: "triangle", gain: 0.13, at: at + i * 0.09, to: i % 2 ? 1400 : 1100 }),
    );
  },
  crunch: (at = 0) => {
    noise(0.07, { gain: 0.45, at, type: "bandpass", freq: 2200, q: 0.8 });
    noise(0.06, { gain: 0.3, at: at + 0.08, type: "bandpass", freq: 1500, q: 0.8 });
    tone(180, 0.05, { type: "square", gain: 0.08, at });
  },
  burp: (at = 0) => tone(125, 0.3, { type: "sawtooth", gain: 0.13, at, to: 72, attack: 0.03 }),
  lullaby: (at = 0) => {
    [659, 523, 659, 523, 587, 659, 698, 587, 523].forEach((f, i) => {
      tone(f, 0.5, { gain: 0.16, at: at + i * 0.34, attack: 0.02 });
      tone(f * 2, 0.3, { gain: 0.04, at: at + i * 0.34, attack: 0.02 });
    });
  },
  snore: (at = 0) => {
    noise(0.7, { gain: 0.16, at, freq: 260, to: 620, attack: 0.45 });
    tone(82, 0.7, { type: "sawtooth", gain: 0.07, at, to: 96, attack: 0.4 });
    tone(880, 0.5, { gain: 0.03, at: at + 0.75, to: 560, attack: 0.1 });
  },
  fuse: (at = 0) => {
    noise(3.1, { gain: 0.09, at, type: "highpass", freq: 5200, attack: 0.15 });
    for (let t = 0.1; t < 3; t += 0.23) noise(0.03, { gain: 0.12, at: at + t, type: "highpass", freq: 3500 });
  },
  pfft: (at = 0) => {
    noise(0.4, { gain: 0.2, at, type: "bandpass", freq: 1100, to: 260, q: 0.7, attack: 0.02 });
    tone(247, 0.32, { type: "sawtooth", gain: 0.1, at: at + 0.5, to: 233, attack: 0.03 });
    tone(185, 0.6, { type: "sawtooth", gain: 0.1, at: at + 0.86, to: 165, attack: 0.03 });
  },

  // Sniper
  count: (n, at = 0) => tone(n === 1 ? 1320 : 880, 0.2, { type: "square", gain: 0.09, at }),
  bolt: (at = 0) => {
    noise(0.05, { gain: 0.35, at, type: "highpass", freq: 2200 });
    tone(210, 0.06, { type: "square", gain: 0.1, at });
    noise(0.12, { gain: 0.12, at: at + 0.06, type: "bandpass", freq: 1400, to: 700, q: 2 });
    noise(0.05, { gain: 0.4, at: at + 0.2, type: "highpass", freq: 2600 });
    tone(260, 0.06, { type: "square", gain: 0.1, at: at + 0.2 });
  },
  whoosh: (at = 0) => noise(0.6, { gain: 0.25, at, type: "bandpass", freq: 300, to: 4200, q: 0.9, attack: 0.2 }),
  beep: (at = 0) => tone(1500, 0.05, { type: "sine", gain: 0.06, at }),
  thump: (at = 0) => {
    tone(70, 0.16, { gain: 0.5, at, to: 42 });
    tone(62, 0.18, { gain: 0.38, at: at + 0.17, to: 38 });
  },
  lock: (at = 0) => {
    tone(1900, 0.07, { type: "square", gain: 0.08, at });
    tone(1900, 0.07, { type: "square", gain: 0.08, at: at + 0.14 });
    tone(2500, 0.2, { type: "square", gain: 0.08, at: at + 0.3 });
  },
  spin: (at = 0) => {
    noise(0.65, { gain: 0.3, at, type: "bandpass", freq: 250, to: 5200, q: 1.2, attack: 0.3 });
    tone(180, 0.6, { type: "sawtooth", gain: 0.07, at, to: 900, attack: 0.25 });
  },
  shot: (at = 0) => {
    noise(0.45, { gain: 0.9, at, freq: 7000, to: 350 });
    tone(150, 0.3, { gain: 0.9, at, to: 40 });
    noise(0.9, { gain: 0.12, at: at + 0.1, type: "bandpass", freq: 900, to: 300, q: 0.6 });
  },
  hit: (at = 0) => {
    noise(0.05, { gain: 0.5, at, type: "bandpass", freq: 2600, q: 2.5 });
    tone(1850, 0.03, { type: "square", gain: 0.09, at });
  },
  horn,
  drop: (at = 0) => tone(190, 0.9, { gain: 0.6, at, to: 30, attack: 0.02 }),

  // Fin
  fanfare: (at = 0) => {
    [523, 659, 784, 1047].forEach((f, i) => {
      tone(f, 0.2, { type: "triangle", gain: 0.2, at: at + i * 0.12 });
      tone(f, 0.12, { type: "square", gain: 0.035, at: at + i * 0.12 });
    });
    [1047, 1319, 1568].forEach((f) => tone(f, 0.9, { type: "triangle", gain: 0.14, at: at + 0.5 }));
    [2093, 2637, 3136, 2637, 3520].forEach((f, i) =>
      tone(f, 0.12, { gain: 0.05, at: at + 0.7 + i * 0.09 }),
    );
  },
};
