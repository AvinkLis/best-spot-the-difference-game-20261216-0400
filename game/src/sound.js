// Tiny WebAudio chimes, synthesised so the game ships no audio files.

let audioCtx = null;
let muted = false;

function ensureContext() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq, delay, length, type = "sine", gain = 0.14) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const start = ctx.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export function soundFound(combo) {
  const base = 660 + Math.min(combo, 6) * 55;
  tone(base, 0, 0.22, "sine", 0.16);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.13);
  tone(base * 2, 0.14, 0.36, "triangle", 0.08);
}

export function soundWrong() {
  tone(180, 0, 0.2, "square", 0.05);
  tone(140, 0.08, 0.26, "square", 0.045);
}

export function soundHint() {
  tone(880, 0, 0.18, "triangle", 0.1);
  tone(1174, 0.1, 0.24, "triangle", 0.09);
}

export function soundWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.13));
}

export function soundLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, "triangle", 0.11));
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
