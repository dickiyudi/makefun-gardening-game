// Kebun Senja — input.js
// Mouse dan keyboard: memilih petak, memakai perkakas, membeli benih,
// menjual panen, mengakhiri hari. Semua hit-area dihitung dari render.js.

import { VIEW_W, VIEW_H, CROP_ORDER } from './config.js';
import { plotRect } from './render.js';
import { hoePlot, plantSeed, waterPlot, harvestPlot } from './crops.js';
import { buySeed, sellHarvest, endDay, say, SCREENS } from './state.js';
import { sfx, unlockAudio, setMuted } from './audio.js';
import { spawnDrops, spawnSparks, spawnFloat } from './particles.js';

function inside(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function plotAt(x, y) {
  for (let i = 0; i < 12; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

// Aksi perkakas pada satu petak; mengembalikan true bila sesuatu terjadi.
export function useToolOnPlot(game, i) {
  const state = game.state;
  const plot = state.plots[i];
  const r = plotRect(i);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  if (state.tool === 'hoe') {
    const result = hoePlot(plot);
    if (result === 'tilled') { sfx.hoe(); say(state, 'Tanah digali — siap ditanam.'); }
    else if (result === 'cleared') { sfx.hoe(); say(state, 'Tanaman layu dicabut.'); }
    else if (result === 'weeded') { sfx.weed(); state.stats.weeded++; say(state, 'Gulma dibersihkan.'); }
    else { sfx.error(); }
    return result !== 'noop';
  }
  if (state.tool === 'seed') {
    if (!plot.tilled) { sfx.error(); say(state, 'Cangkul dulu tanahnya!'); return false; }
    if (plot.weed) { sfx.error(); say(state, 'Bersihkan gulma dulu!'); return false; }
    if (plot.crop) { sfx.error(); say(state, 'Petak ini sudah ditanami.'); return false; }
    const planted = plantSeed(plot, state.selectedCrop, state.seeds);
    if (!planted) { sfx.error(); say(state, `Benih ${state.selectedCrop} habis — beli dulu!`); return false; }
    state.seeds[planted]--;
    state.totalPlanted++;
    sfx.plant();
    spawnSparks(game.particles, cx, cy, 6);
    say(state, `Menanam ${planted}. Siram agar tumbuh!`);
    return true;
  }
  if (state.tool === 'can') {
    if (!plot.tilled) { sfx.error(); say(state, 'Tidak ada yang disiram di sini.'); return false; }
    if (waterPlot(plot)) {
      sfx.water();
      state.stats.watered++;
      spawnDrops(game.particles, cx - 30, cy - 30, 8);
      return true;
    }
    return false;
  }
  if (state.tool === 'basket') {
    const id = harvestPlot(plot);
    if (!id) {
      if (plot.crop && plot.crop.withered) { sfx.error(); say(state, 'Tanaman sudah layu — cangkul untuk membersihkan.'); }
      else if (plot.crop) { sfx.error(); say(state, 'Belum matang — tunggu sehari lagi.'); }
      else { sfx.error(); say(state, 'Tidak ada yang dipanen di sini.'); }
      return false;
    }
    state.harvest[id] = (state.harvest[id] || 0) + 1;
    state.totalHarvested++;
    sfx.harvest();
    spawnSparks(game.particles, cx, cy, 12);
    spawnFloat(game.particles, cx, cy - 20, 'Panen!', '#2f9e44');
    say(state, `Panen ${id}! Jual di keranjang kiri.`);
    return true;
  }
  return false;
}

// Klik: tombol UI dulu, lalu petak, lalu layar judul/akhir.
export function handleClick(game, x, y) {
  const state = game.state;
  const ui = game.ui;
  unlockAudio();
  if (state.screen === SCREENS.HELP) {
    state.screen = state.screenBeforeHelp;
    return;
  }
  // Tombol bisu selalu bisa diklik, di layar apa pun.
  if (inside(x, y, ui.muteRect)) {
    state.muted = !state.muted;
    setMuted(state.muted);
    sfx.click();
    return;
  }
  if (state.screen === SCREENS.TITLE) {
    state.screen = SCREENS.PLAY;
    sfx.dayEnd();
    return;
  }
  if (state.screen === SCREENS.END) return; // R untuk main lagi.
  if (state.screen === SCREENS.NIGHT) return; // malam berjalan sendiri.
  for (const row of ui.seedRows || []) {
    if (inside(x, y, row)) {
      if (buySeed(state, row.id)) sfx.coin();
      else sfx.error();
      return;
    }
  }
  if (inside(x, y, ui.sellRect)) {
    if (sellHarvest(state) > 0) sfx.coin();
    else sfx.error();
    return;
  }
  for (const rect of ui.toolRects || []) {
    if (inside(x, y, rect)) {
      state.tool = rect.id;
      sfx.click();
      return;
    }
  }
  if (inside(x, y, ui.endDayRect)) {
    sfx.dayEnd();
    endDay(state);
    return;
  }
  const i = plotAt(x, y);
  if (i >= 0) {
    if (state.tool === 'can') { game.watering = true; game.ui.watering = true; }
    useToolOnPlot(game, i);
    game.lastPlot = i;
  }
}

// Gerakan mouse: sorot petak + gayung mengikuti kursor; tahan klik = siram terus.
export function handleMove(game, x, y) {
  const state = game.state;
  game.ui.mouse.x = x;
  game.ui.mouse.y = y;
  game.ui.hoverPlot = state.screen === SCREENS.PLAY ? plotAt(x, y) : -1;
  if (game.watering && state.screen === SCREENS.PLAY && state.tool === 'can') {
    const i = plotAt(x, y);
    if (i >= 0 && i !== game.lastPlot) {
      game.lastPlot = i;
      useToolOnPlot(game, i);
    } else if (i >= 0) {
      // Siram petak yang sama terus-menerus saat ditahan.
      const plot = state.plots[i];
      if (plot.tilled && plot.moisture < 100) {
        waterPlot(plot);
        const r = plotRect(i);
        spawnDrops(game.particles, r.x + r.w / 2 - 30, r.y + r.h / 2 - 30, 3);
      }
    }
  }
}

export function handleMouseUp(game) {
  game.watering = false;
  game.ui.watering = false;
}

// Keyboard: 1-4 perkakas, Q ganti benih, Spasi akhiri hari, H bantuan, M bisu, R ulang.
export function handleKey(game, key) {
  const state = game.state;
  const k = key.toLowerCase();
  unlockAudio();
  if (k === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (k === 'h') {
    if (state.screen === SCREENS.HELP) state.screen = state.screenBeforeHelp;
    else if (state.screen === SCREENS.PLAY || state.screen === SCREENS.TITLE) {
      state.screenBeforeHelp = state.screen;
      state.screen = SCREENS.HELP;
    }
    return;
  }
  if (state.screen === SCREENS.TITLE && (k === 'enter' || k === ' ')) {
    state.screen = SCREENS.PLAY;
    sfx.dayEnd();
    return;
  }
  if (state.screen === SCREENS.END && k === 'r') {
    game.restart();
    return;
  }
  if (state.screen !== SCREENS.PLAY) return;
  if (k === '1') { state.tool = 'hoe'; sfx.click(); }
  else if (k === '2') { state.tool = 'seed'; sfx.click(); }
  else if (k === '3') { state.tool = 'can'; sfx.click(); }
  else if (k === '4') { state.tool = 'basket'; sfx.click(); }
  else if (k === 'q') {
    const idx = CROP_ORDER.indexOf(state.selectedCrop);
    state.selectedCrop = CROP_ORDER[(idx + 1) % CROP_ORDER.length];
    state.tool = 'seed';
    sfx.click();
    say(state, `Benih dipilih: ${state.selectedCrop}.`);
  } else if (k === ' ' || k === 'enter') {
    sfx.dayEnd();
    endDay(state);
  }
}

// Skala koordinat pointer (CSS) ke koordinat kanvas 1280x720.
export function toCanvas(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}
