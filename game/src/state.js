// Kebun Senja — state.js
// Keadaan permainan: layar, hari, koin, benih, panen, dan alur hari.
// Semua perubahan skor dan ekonomi lewat sini agar mudah diuji.

import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, TOTAL_DAYS, DAY_SECONDS,
  COIN_TARGET, PLOT_COUNT,
} from './config.js';
import { buildForecast, seasonOf, sellPriceToday } from './seasons.js';
import { newPlot, endDayPlots, spawnWeeds } from './crops.js';
import { makeRng } from './seasons.js';

export const SCREENS = { TITLE: 'title', PLAY: 'play', NIGHT: 'night', END: 'end', HELP: 'help' };

export function newGame(seed) {
  const gameSeed = seed || Math.floor(Math.random() * 1e9);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(newPlot());
  return {
    seed: gameSeed,
    screen: SCREENS.TITLE,
    screenBeforeHelp: SCREENS.TITLE,
    day: 1,
    dayClock: DAY_SECONDS,
    coins: 30,
    seeds: { kangkung: 3, cabai: 1, tomat: 0, labu: 0 },
    harvest: { kangkung: 0, cabai: 0, tomat: 0, labu: 0 },
    plots,
    forecast: buildForecast(gameSeed),
    tool: 'can',
    selectedCrop: 'kangkung',
    muted: false,
    totalHarvested: 0,
    totalEarned: 0,
    totalPlanted: 0,
    nightSummary: null,
    nightTimer: 0,
    message: '',
    messageTimer: 0,
    stats: { watered: 0, weeded: 0 },
  };
}

export function currentSeason(state) {
  return seasonOf(state.day);
}

export function dayInSeason(state) {
  return ((state.day - 1) % DAYS_PER_SEASON) + 1;
}

// Pesan singkat di tengah bawah layar, hilang sendiri.
export function say(state, text) {
  state.message = text;
  state.messageTimer = 2.2;
}

// Beli satu benih: koin berkurang, stok benih bertambah.
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) { say(state, `Koin kurang! ${crop.name} Rp${crop.seedPrice}.`); return false; }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.selectedCrop = cropId;
  say(state, `Beli benih ${crop.name} — Rp${crop.seedPrice}.`);
  return true;
}

// Jual semua hasil panen dengan harga hari ini (bonus musim berlaku).
export function sellHarvest(state) {
  const season = currentSeason(state);
  let earned = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] || 0;
    if (n > 0) {
      earned += n * sellPriceToday(CROPS[id], season);
      count += n;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) { say(state, 'Keranjang panen masih kosong.'); return 0; }
  state.coins += earned;
  state.totalEarned += earned;
  say(state, `Jual ${count} panen — dapat Rp${earned}!`);
  return earned;
}

// Nilai keranjang saat ini (untuk panel, tanpa menjual).
export function basketValue(state) {
  const season = currentSeason(state);
  let total = 0;
  for (const id of CROP_ORDER) total += (state.harvest[id] || 0) * sellPriceToday(CROPS[id], season);
  return total;
}

// Akhiri hari: proses tumbuh, cuaca, gulma; pindah ke layar malam atau akhir.
export function endDay(state) {
  const season = currentSeason(state);
  const summary = endDayPlots(state.plots, state.forecast, state.day, season);
  summary.weeds = spawnWeeds(state.plots, makeRng(state.seed + state.day * 7919));
  state.nightSummary = summary;
  state.nightTimer = 3.0;
  if (state.day >= TOTAL_DAYS) {
    state.screen = SCREENS.END;
  } else {
    state.day++;
    state.dayClock = DAY_SECONDS;
    state.screen = SCREENS.NIGHT;
  }
  return summary;
}

// Bintang akhir dari koin: 3 bila capai target, 2 bila setengah, 1 bila seperempat.
export function finalStars(state) {
  if (state.coins >= COIN_TARGET) return 3;
  if (state.coins >= COIN_TARGET / 2) return 2;
  if (state.coins >= COIN_TARGET / 4) return 1;
  return 0;
}

export function finalTitle(state) {
  const stars = finalStars(state);
  if (stars === 3) return 'PANEN RAYA!';
  if (stars === 2) return 'Kebun Subur!';
  if (stars === 1) return 'Kebun Tumbuh!';
  return 'Musim Berlalu...';
}
