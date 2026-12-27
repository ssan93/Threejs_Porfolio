// Live music for the record wall, made with the Web Audio API (no files).
// Each family of tools has its own style; each record in a family gets its
// own key, tempo, chords and melody within that style.

const mulberry32 = (seed) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const freq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

const MINOR = [0, 2, 3, 5, 7, 8, 10];
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];

// Area of a tool -> its musical style.
const GENRE_OF = {
  Web: "lofi",
  "Web and mobile": "lofi",
  Mobile: "bossa",
  Backend: "house",
  Data: "house",
  Infra: "ambient",
  AI: "synthwave",
};

export const GENRES = {
  lofi: {
    level: 1, label: "Lo-fi hip hop", bpm: [72, 88], scale: MINOR, swing: 0.16, tone: 2400, crackle: true,
    progressions: [[0, 5, 3, 4], [0, 3, 4, 4], [5, 3, 0, 4]],
  },
  bossa: {
    level: 1.9, label: "Bossa nova", bpm: [118, 132], scale: MAJOR, swing: 0, tone: 5200, crackle: false,
    progressions: [[0, 1, 4, 0], [0, 3, 1, 4], [5, 1, 4, 0]],
  },
  house: {
    level: 0.95, label: "Deep house", bpm: [118, 124], scale: MINOR, swing: 0, tone: 9000, crackle: false,
    progressions: [[0, 0, 5, 6], [0, 3, 0, 4], [0, 5, 3, 4]],
  },
  ambient: {
    level: 2.3, label: "Ambient", bpm: [58, 68], scale: MAJOR, swing: 0, tone: 3200, crackle: false,
    progressions: [[0, 3, 5, 4], [0, 4, 5, 3], [3, 0, 4, 0]],
  },
  synthwave: {
    level: 0.95, label: "Synthwave", bpm: [96, 108], scale: DORIAN, swing: 0, tone: 7000, crackle: false,
    progressions: [[0, 5, 2, 6], [0, 6, 5, 6], [0, 3, 6, 4]],
  },
};

const KEYS = [57, 60, 55, 62, 58, 53, 59, 56, 61, 54, 57, 60, 55, 52];

export const genreFor = (area) => GENRE_OF[area] ?? "lofi";

export const trackFor = (index, area) => {
  const genre = genreFor(area);
  const g = GENRES[genre];
  const rng = mulberry32(index * 9973 + 17);
  return {
    genre,
    rng,
    scale: g.scale,
    root: KEYS[index % KEYS.length],
    bpm: g.bpm[0] + Math.floor(rng() * (g.bpm[1] - g.bpm[0] + 1)),
    progression: g.progressions[index % g.progressions.length],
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
  let out = null; // tone filter, shared
  let bus = null; // this track's volume, faded out when the track changes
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
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2400;
    tone.connect(master).connect(ctx.destination);
    out = tone;

    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  };

  const startCrackle = (into) => {
    // Sparse clicks over soft hiss, like dust on the record.
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.015 + (Math.random() < 0.0004 ? Math.random() * 0.6 : 0);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const g = ctx.createGain();
    g.gain.value = 0.5;
    src.connect(g).connect(into);
    src.start();
    return src;
  };

  // ── instruments ────────────────────────────────────────────
  const voice = (type, f, t, dur, gain, attack = 0.01, release = "exp") => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = f;
    o.detune.value = (Math.random() - 0.5) * 8; // a little wow and flutter
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    if (release === "exp") g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    else g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + dur + 0.05);
  };

  // An oscillator through its own low-pass, for basses and synths.
  const filtered = (type, f, t, dur, gain, cutoff, attack = 0.005) => {
    const o = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = f;
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(cutoff, t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff * 0.3), t + dur);
    lp.Q.value = 4;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp).connect(g).connect(bus);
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

  const kick = (t, gain = 0.9, from = 110) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + 0.4);
  };

  const chordNotes = (chordDeg, octave = 0, size = 4) =>
    [0, 2, 4, 6].slice(0, size).map((k) => freq(degree(track, chordDeg + k, octave)));

  // ── styles: one step = one eighth note, 8 per bar, 4 bars per loop ──
  const styles = {
    lofi(s, t, beat, bar, inBar, chord) {
      if (inBar === 0) chordNotes(chord).forEach((f) => voice("triangle", f, t, beat * 4.2, 0.045, 0.08));
      if (inBar === 0 || inBar === 5) voice("sine", freq(degree(track, chord, -2)), t, beat * 1.6, 0.32, 0.02);
      if (inBar === 0 || inBar === 4) kick(t);
      if (inBar === 2 || inBar === 6) hit(t, { filter: "bandpass", freqHz: 1800, q: 0.8, dur: 0.18, gain: 0.35 });
      hit(t, { filter: "highpass", freqHz: 7000, dur: 0.04, gain: inBar % 2 ? 0.06 : 0.1 });
      if (inBar % 2 === 0 && track.rng() < track.melodyDensity) {
        const pent = [0, 1, 2, 4, 5][Math.floor(track.rng() * 5)];
        voice("sine", freq(degree(track, chord + pent, 1)), t, beat * 0.9, 0.09, 0.02);
      }
    },

    bossa(s, t, beat, bar, inBar, chord) {
      // Bass: root on the beat, fifth on the "and" of 2, like a surdo.
      if (inBar === 0 || inBar === 4) voice("sine", freq(degree(track, chord, -2)), t, beat * 1.2, 0.34, 0.01);
      if (inBar === 3 || inBar === 7) voice("sine", freq(degree(track, chord + 4, -2)), t, beat * 0.6, 0.22, 0.01);
      // Guitar: short plucked chords on the syncopated bossa pattern.
      if ([0, 2, 3, 5, 6].includes(inBar)) {
        chordNotes(chord, 0, 4).forEach((f, k) => voice("triangle", f, t + k * 0.012, beat * 0.42, 0.04, 0.004));
      }
      // Rim click on a 3-2 clave, soft shaker on every eighth.
      if ((bar % 2 === 0 && [0, 3, 6].includes(inBar)) || (bar % 2 === 1 && [2, 4].includes(inBar))) {
        hit(t, { filter: "bandpass", freqHz: 2600, q: 6, dur: 0.05, gain: 0.32 });
      }
      hit(t, { filter: "highpass", freqHz: 8000, dur: 0.05, gain: inBar % 2 ? 0.05 : 0.08 });
      // A breathy flute-like melody now and then.
      if (inBar % 4 === 1 && track.rng() < track.melodyDensity + 0.1) {
        voice("sine", freq(degree(track, chord + [0, 2, 4, 5][Math.floor(track.rng() * 4)], 1)), t, beat * 1.4, 0.07, 0.06);
      }
    },

    house(s, t, beat, bar, inBar, chord) {
      if (inBar % 2 === 0) kick(t, 1, 140); // four on the floor
      if (inBar === 2 || inBar === 6) hit(t, { filter: "bandpass", freqHz: 1500, q: 1.2, dur: 0.16, gain: 0.32 }); // clap
      if (inBar % 2 === 1) hit(t, { filter: "highpass", freqHz: 7500, dur: 0.12, gain: 0.12 }); // open hat
      // Rolling offbeat bass.
      if (inBar % 2 === 1) filtered("sawtooth", freq(degree(track, chord, -2)), t, beat * 0.45, 0.2, 900);
      // Short chord stab, deep-house style.
      if (inBar === 3 || (inBar === 6 && bar % 2 === 1)) {
        chordNotes(chord, 0, 3).forEach((f) => filtered("square", f, t, beat * 0.35, 0.035, 2400));
      }
    },

    ambient(s, t, beat, bar, inBar, chord) {
      // Long, slow pads that overlap from bar to bar.
      if (inBar === 0) {
        chordNotes(chord, 0, 4).forEach((f) => voice("sine", f, t, beat * 5, 0.05, beat * 1.2, "lin"));
        chordNotes(chord, 1, 3).forEach((f) => voice("triangle", f, t + beat * 0.5, beat * 4.5, 0.018, beat * 1.5, "lin"));
        voice("sine", freq(degree(track, chord, -2)), t, beat * 4.4, 0.16, beat * 0.8, "lin");
      }
      // A soft heartbeat pulse, and the odd bell.
      if (inBar === 0 || inBar === 4) voice("sine", freq(degree(track, chord, -1)), t, beat * 0.5, 0.05, 0.02);
      if (track.rng() < 0.08) voice("sine", freq(degree(track, chord + [0, 2, 4, 7][Math.floor(track.rng() * 4)], 2)), t, beat * 2.5, 0.03, 0.01);
    },

    synthwave(s, t, beat, bar, inBar, chord) {
      if (inBar === 0 || inBar === 4) kick(t, 0.95, 120);
      if (inBar === 2 || inBar === 6) {
        hit(t, { filter: "bandpass", freqHz: 1200, q: 0.7, dur: 0.32, gain: 0.4 }); // big gated snare
        hit(t, { filter: "highpass", freqHz: 3000, dur: 0.22, gain: 0.12 });
      }
      hit(t, { filter: "highpass", freqHz: 9000, dur: 0.03, gain: 0.05 });
      // Driving octave bass on every eighth.
      filtered("sawtooth", freq(degree(track, chord, inBar % 2 ? -1 : -2)), t, beat * 0.45, 0.16, 1400);
      // Arpeggio up and down the chord.
      const arp = [0, 2, 4, 7, 4, 2, 0, 2][inBar];
      filtered("sawtooth", freq(degree(track, chord + arp, 1)), t, beat * 0.4, 0.05, 3200);
      // Warm pad under it all.
      if (inBar === 0) chordNotes(chord, 0, 3).forEach((f) => voice("triangle", f, t, beat * 4.2, 0.03, 0.3));
    },
  };

  const schedule = () => {
    const beat = 60 / track.bpm;
    const eighth = beat / 2;
    const swingAmt = GENRES[track.genre].swing;
    while (nextTime < ctx.currentTime + 0.15) {
      const swing = step % 2 ? eighth * swingAmt : 0;
      const bar = Math.floor(step / 8) % 4;
      const inBar = step % 8;
      styles[track.genre](step, nextTime + swing, beat, bar, inBar, track.progression[bar]);
      nextTime += eighth;
      step += 1;
    }
  };

  // Fade the current track out (it keeps ringing briefly under the next one).
  const fadeOut = (seconds = 0.6) => {
    clearInterval(timer);
    timer = null;
    if (bus) {
      const b = bus;
      const c = crackle;
      const now = ctx.currentTime;
      b.gain.cancelScheduledValues(now);
      b.gain.setValueAtTime(b.gain.value, now);
      b.gain.linearRampToValueAtTime(0, now + seconds);
      setTimeout(() => {
        b.disconnect();
        try {
          c?.stop();
        } catch (e) {
          /* already stopped */
        }
      }, seconds * 1000 + 200);
      bus = null;
      crackle = null;
    }
  };

  const stop = () => fadeOut(0.25);

  const play = async (index, area) => {
    init();
    if (ctx.state === "suspended") await ctx.resume();
    const switching = !!bus;
    fadeOut(switching ? 0.6 : 0.25); // crossfade when changing records
    track = trackFor(index, area);
    const g = GENRES[track.genre];
    out.frequency.setTargetAtTime(g.tone, ctx.currentTime, 0.2);
    bus = ctx.createGain();
    bus.gain.setValueAtTime(0, ctx.currentTime);
    // Each style has its own level, so switching records never jumps in loudness.
    bus.gain.linearRampToValueAtTime(g.level, ctx.currentTime + (switching ? 0.6 : 0.3));
    bus.connect(out);
    if (g.crackle) crackle = startCrackle(bus);
    step = 0;
    nextTime = ctx.currentTime + 0.08;
    timer = setInterval(schedule, 25);
    schedule();
  };

  const close = () => {
    stop();
    if (ctx) ctx.close();
    ctx = null;
  };

  return { play, stop, close };
};
