let ctx: AudioContext | null = null;
let muted = false;
export const setMuted = (m: boolean) => { muted = m; };

function ac() {
  if (muted || typeof window === "undefined") return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.1, when = 0, slideTo?: number) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}

function noise(dur: number, vol: number, when = 0, cutoff = 2000) {
  const a = ac(); if (!a) return;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const t = a.currentTime + when, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = "lowpass"; f.frequency.value = cutoff;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}

export const sfx = {
  click() { tone(880, 0.05, "square", 0.04); tone(1320, 0.05, "square", 0.03, 0.04); },
  tick() { tone(1500, 0.04, "sine", 0.05); },
  deny() { tone(150, 0.2, "sawtooth", 0.07); },
  beep(n = 1) { for (let i = 0; i < n; i++) tone(1000, 0.15, "square", 0.06, i * 0.3); },
  fans() { noise(2.6, 0.05, 0, 600); },
  zap() { for (let i = 0; i < 6; i++) noise(0.06, 0.25, i * 0.13, 7000); },
  boom() { noise(1.3, 0.7, 0, 500); tone(110, 1, "sine", 0.6, 0, 30); },
  chime() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, "sine", 0.1, i * 0.11)); },
  off() { tone(320, 0.35, "sine", 0.09, 0, 60); },
};
