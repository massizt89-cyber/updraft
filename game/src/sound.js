// Tiny WebAudio synth — burner, wind, rope, thud, coin. No audio files.
let ctx = null, muted = false;
export const setMuted = (m) => { muted = m; };
export const isMuted = () => muted;
function tone(freq, dur, type = "sine", gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration */ }
}
export const sfx = {
  climb: () => tone(220, 0.35, "sawtooth", 0.04, 260),
  drop: () => tone(700, 0.4, "sine", 0.07, -620),
  thud: () => tone(90, 0.25, "triangle", 0.14, -40),
  coin: () => { tone(950, 0.12, "square", 0.04); setTimeout(() => tone(1350, 0.16, "square", 0.04), 90); },
  card: () => tone(520, 0.09, "triangle", 0.05, 120),
  wind: () => tone(300, 0.5, "sine", 0.03, 180),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.07), i * 130)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.4, "triangle", 0.07), i * 180)),
};
