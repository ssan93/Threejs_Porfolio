// A tiny lo-fi loop generator: every record gets its own key, tempo,
// chords and melody, made live with the Web Audio API (no audio files).

const mulberry32 = (seed) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const freq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const PROGRESSIONS = [
  [0, 5, 3, 4],
  [0, 3, 4, 4],
  [5, 3, 0, 4],
  [0, 4, 5, 3],
  [1, 4, 0, 0],
];
const KEYS = [57, 60, 55, 62, 58, 53, 59, 56, 61, 54, 57, 60, 55];

const trackFor = (index) => {
  const rng = mulberry32(index * 9973 + 17);
  const scale = index % 2 ? MAJOR : MINOR;
  return {
    rng,
    scale,
    root: KEYS[index % KEYS.length],
    bpm: 70 + Math.floor(rng() * 22),
    progression: PROGRESSIONS[index % PROGRESSIONS.length],
    melodyDensity: 0.25 + rng() * 0.25,
  };
};

// Scale degree -> midi note, wrapping into higher octaves.
const degree = (track, d, octave = 0) => {
  const s = track.scale;
  const o = Math.floor(d / s.length);
  return track.root + s[((d % s.length) + s.length) % s.length] + 12 * (o + octave);
};

export const createLofi = () => {
  let ctx = null;
  let out = null;
  let bus = null; // per-session volume, faded out on stop
  let noise = null;
  let crackle = null;
  let timer = null;
  let track = null;
  let step = 0;
  let nextTime = 0;

  const init = () => {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain();
    master.gain.value = 0.2;
    const warm = ctx.createBiquadFilter();
    warm.type = "lowpass";
    warm.frequency.value = 2400;
    warm.connect(master).connect(ctx.destination);
    out = warm;

    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  };

  const startCrackle = () => {
    // Sparse clicks over soft hiss, like dust on the record.
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.015 + (Math.random() < 0.0004 ? Math.random() * 0.6 : 0);
    }
    crackle = ctx.createBufferSource();
    crackle.buffer = buf;
    crackle.loop = true;
    const g = ctx.createGain();
    g.gain.value = 0.5;
    crackle.connect(g).connect(bus);
    crackle.start();
  };

  const voice = (type, f, t, dur, gain, attack = 0.01) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = f;
    o.detune.value = (Math.random() - 0.5) * 8; // a little wow and flutter
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + dur + 0.05);
  };

  const hit = (t, { filter, freqHz, q = 1, dur, gain }) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.value = freqHz;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(bus);
    src.start(t, Math.random() * 0.5, dur + 0.05);
  };

  const kick = (t) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + 0.4);
  };

  // One step = one eighth note. 8 steps per bar, 4 bars per loop.
  const playStep = (s, t, beat) => {
    const bar = Math.floor(s / 8) % 4;
    const inBar = s % 8;
    const chordDeg = track.progression[bar];

    if (inBar === 0) {
      [0, 2, 4, 6].forEach((k) =>
        voice("triangle", freq(degree(track, chordDeg + k)), t, beat * 4.2, 0.045, 0.08)
      );
    }
    if (inBar === 0 || inBar === 5) {
      voice("sine", freq(degree(track, chordDeg, -2)), t, beat * 1.6, 0.32, 0.02);
    }
    if (inBar === 0 || inBar === 4) kick(t);
    if (inBar === 2 || inBar === 6) {
      hit(t, { filter: "bandpass", freqHz: 1800, q: 0.8, dur: 0.18, gain: 0.35 });
    }
    hit(t, { filter: "highpass", freqHz: 7000, dur: 0.04, gain: inBar % 2 ? 0.06 : 0.1 });

    if (inBar % 2 === 0 && track.rng() < track.melodyDensity) {
      const pent = [0, 1, 2, 4, 5][Math.floor(track.rng() * 5)];
      voice("sine", freq(degree(track, chordDeg + pent, 1)), t, beat * 0.9, 0.09, 0.02);
    }
  };

  const schedule = () => {
    const beat = 60 / track.bpm;
    const eighth = beat / 2;
    while (nextTime < ctx.currentTime + 0.15) {
      const swing = step % 2 ? eighth * 0.16 : 0;
      playStep(step, nextTime + swing, beat);
      nextTime += eighth;
      step += 1;
    }
  };

  const stop = () => {
    clearInterval(timer);
    timer = null;
    if (bus) {
      const b = bus;
      const now = ctx.currentTime;
      b.gain.cancelScheduledValues(now);
      b.gain.setValueAtTime(b.gain.value, now);
      b.gain.linearRampToValueAtTime(0, now + 0.25);
      setTimeout(() => b.disconnect(), 400);
      bus = null;
    }
    if (crackle) {
      try {
        crackle.stop();
      } catch (e) {
        /* already stopped */
      }
      crackle = null;
    }
  };

  const play = async (index) => {
    init();
    if (ctx.state === "suspended") await ctx.resume();
    stop();
    track = trackFor(index);
    bus = ctx.createGain();
    bus.gain.setValueAtTime(0, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.3);
    bus.connect(out);
    step = 0;
    nextTime = ctx.currentTime + 0.08;
    startCrackle();
    timer = setInterval(schedule, 25);
    schedule();
  };

  const close = () => {
    stop();
    if (ctx) ctx.close();
    ctx = null;
  };

  return { play, stop, close, bpm: (index) => trackFor(index).bpm };
};
