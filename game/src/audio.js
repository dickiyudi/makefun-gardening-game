// Kebun Senja — audio.js
// Semua bunyi dibuat dengan WebAudio, tanpa berkas suara:
// petik tanam, gemericik siram, lonceng panen, denting koin, dan kicau burung.

let audioCtx = null;
let muted = false;
let birdTimer = null;

export function setMuted(value) {
  muted = value;
  if (muted) stopBirds(); else startBirds();
}

export function isMuted() {
  return muted;
}

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

// Nada tunggal dengan selubung naik-turun.
function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  const ac = ctx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Derau putih yang difilter: gemericik air.
function noiseBurst(dur, vol, freq) {
  const ac = ctx();
  if (!ac || muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq || 1800;
  filter.Q.value = 0.8;
  const gain = ac.createGain();
  gain.gain.value = vol || 0.15;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

export const sfx = {
  plant() { tone(520, 0.12, 'triangle', 0.14); tone(780, 0.14, 'triangle', 0.1, 0.06); },
  hoe() { noiseBurst(0.12, 0.18, 700); tone(180, 0.1, 'sine', 0.1); },
  water() { noiseBurst(0.35, 0.12, 2400); },
  harvest() { tone(660, 0.12, 'sine', 0.14); tone(880, 0.12, 'sine', 0.14, 0.08); tone(1320, 0.2, 'sine', 0.12, 0.16); },
  coin() { tone(988, 0.1, 'square', 0.06); tone(1319, 0.18, 'square', 0.06, 0.07); },
  error() { tone(160, 0.18, 'sawtooth', 0.07); },
  click() { tone(700, 0.05, 'triangle', 0.08); },
  dayEnd() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.09)); },
  wither() { tone(220, 0.3, 'sawtooth', 0.06, 0, 110); },
  weed() { noiseBurst(0.1, 0.12, 900); },
};

// Kicau burung sesekali di latar, hanya saat tidak dibisukan.
function chirp() {
  if (muted) return;
  const base = 2200 + Math.random() * 1200;
  tone(base, 0.09, 'sine', 0.03);
  tone(base * 1.2, 0.08, 'sine', 0.025, 0.1);
  tone(base * 0.9, 0.12, 'sine', 0.02, 0.2);
}

export function startBirds() {
  if (birdTimer || muted) return;
  birdTimer = window.setInterval(() => {
    if (Math.random() < 0.6) chirp();
  }, 7000);
}

export function stopBirds() {
  if (birdTimer) { window.clearInterval(birdTimer); birdTimer = null; }
}

export function unlockAudio() {
  ctx();
  startBirds();
}
