import { loadSave } from "../screens/nav.js";

let enabled = true;
try { enabled = loadSave().soundEnabled !== false; } catch { /* Audio remains enabled by default. */ }
let audioContext = null;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
  return audioContext;
}

function tone(frequency, duration, type = "triangle", volume = .08, delay = 0) {
  if (!enabled) return;
  const context = getAudioContext();
  if (!context) return;
  const startAt = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(Math.max(.0001, volume), startAt);
  gain.gain.exponentialRampToValueAtTime(.001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration);
}

window.addEventListener("aztec:sound", event => {
  enabled = Boolean(event.detail?.enabled);
});

window.addEventListener("aztec:sfx", event => {
  const { type, combo = 1 } = event.detail || {};
  if (type === "swap") tone(420, .07, "sine", .06);
  else if (type === "invalid") {
    tone(210, .09, "sawtooth", .05);
    tone(165, .11, "sawtooth", .05, .07);
  } else if (type === "match") tone(520 * Math.pow(1.09, combo - 1), .14, "triangle", .09);
  else if (type === "special") {
    tone(300, .22, "sawtooth", .09);
    tone(760, .18, "triangle", .07, .04);
  } else if (type === "shuffle") {
    tone(330, .1, "sine", .045);
    tone(495, .13, "triangle", .05, .08);
  } else if (type === "win") [523, 659, 784, 1046].forEach((frequency, index) => tone(frequency, .18, "triangle", .09, index * .11));
  else if (type === "lose") [392, 349, 293, 220].forEach((frequency, index) => tone(frequency, .2, "sine", .08, index * .13));
});
