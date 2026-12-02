// Kebun Senja — main.js
// Titik masuk permainan: kanvas, putaran permainan, jam hari, hujan,
// dan pengait ke semua modul. Satu-satunya berkas yang disentuh index.html.

import { VIEW_W, VIEW_H } from './config.js';
import { newGame, endDay, SCREENS } from './state.js';
import { drawScene } from './render.js';
import { handleClick, handleMove, handleMouseUp, handleKey, toCanvas } from './input.js';
import { newParticles, updateParticles, spawnRain, spawnButterflies } from './particles.js';
import { weatherKeyOf } from './seasons.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot') || '';
const seedParam = parseInt(params.get('seed') || '0', 10) || 0;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export const game = {
  state: newGame(seedParam || undefined),
  particles: newParticles(),
  ui: {
    mouse: { x: -1, y: -1 },
    hoverPlot: -1,
    watering: false,
    muteRect: null,
    seedRows: [],
    sellRect: null,
    toolRects: [],
    endDayRect: null,
    time: 0,
  },
  watering: false,
  lastPlot: -1,
  rainClock: 0,
  restart() {
    this.state = newGame();
    this.particles = newParticles();
    this.watering = false;
    this.lastPlot = -1;
  },
};

function frame(now) {
  const dt = Math.min(0.05, (now - frame.last) / 1000 || 0.016);
  frame.last = now;
  const state = game.state;
  const ui = game.ui;
  ui.time += dt;

  // Pesan singkat memudar.
  if (state.messageTimer > 0) state.messageTimer -= dt;

  // Jam hari berjalan hanya saat bermain.
  if (state.screen === SCREENS.PLAY) {
    state.dayClock -= dt;
    if (state.dayClock <= 0) endDay(state);
    // Hujan turun terus saat cuaca hujan.
    if (weatherKeyOf(state.forecast, state.day) === 'hujan') {
      game.rainClock -= dt;
      if (game.rainClock <= 0) {
        spawnRain(game.particles, VIEW_W, 6);
        game.rainClock = 0.12;
      }
    }
    spawnButterflies(game.particles, VIEW_W, VIEW_H);
  }

  // Layar malam berjalan sendiri lalu lanjut ke hari berikut.
  if (state.screen === SCREENS.NIGHT) {
    state.nightTimer -= dt;
    if (state.nightTimer <= 0) state.screen = SCREENS.PLAY;
  }

  // Gayung yang ditahan tidak boleh terus menyiram saat malam/akhir.
  if (state.screen !== SCREENS.PLAY && game.watering) {
    game.watering = false;
    ui.watering = false;
  }

  // Gayung yang ditahan terus menyiram petak di bawah kursor.
  if (game.watering && state.screen === SCREENS.PLAY && state.tool === 'can') {
    const i = game.lastPlot;
    if (i >= 0) {
      const plot = state.plots[i];
      if (plot.tilled && plot.moisture < 100) {
        plot.moisture = Math.min(100, plot.moisture + 30 * dt);
      }
    }
  }

  updateParticles(game.particles, dt);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, state, ui, ui.time);
  requestAnimationFrame(frame);
}
frame.last = performance.now();

// Pose tangkapan layar deterministik (?shot=...), atau permainan biasa.
if (shot) applyShot(game, shot, seedParam || 7);

canvas.addEventListener('pointerdown', (e) => {
  const p = toCanvas(canvas, e.clientX, e.clientY);
  handleClick(game, p.x, p.y);
});
canvas.addEventListener('pointermove', (e) => {
  const p = toCanvas(canvas, e.clientX, e.clientY);
  handleMove(game, p.x, p.y);
});
window.addEventListener('pointerup', () => handleMouseUp(game));
window.addEventListener('keydown', (e) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
  handleKey(game, e.key);
});

// Untuk pengujian otomatis: keadaan siap dibaca dari luar.
window.__kebunSenja = game;

requestAnimationFrame(frame);
