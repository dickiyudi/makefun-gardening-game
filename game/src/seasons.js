// Kebun Senja — seasons.js
// Kalender musim dan cuaca: empat musim, masing-masing lima hari,
// cuaca harian yang digambar di bilah kalender dan memengaruhi tanah.

import { DAYS_PER_SEASON, SEASONS, WEATHER } from './config.js';

// RNG kecil yang bisa diulang (mulberry32) agar tangkapan layar deterministik.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Musim dari nomor hari (1..20).
export function seasonOf(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { ...SEASONS[idx], index: idx, dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}

// Cuaca satu hari: undian berbobot dari tabel musimnya.
export function rollWeather(rng, season) {
  const table = season.weather;
  const roll = rng();
  let acc = 0;
  for (const key of Object.keys(table)) {
    acc += table[key];
    if (roll < acc) return key;
  }
  return 'cerah';
}

// Seluruh cuaca 20 hari, digulir sekali di awal permainan (atau dari seed).
export function buildForecast(seed) {
  const rng = makeRng(seed);
  const days = [];
  for (let d = 1; d <= 20; d++) days.push(rollWeather(rng, seasonOf(d)));
  return days;
}

export function weatherOf(forecast, day) {
  return WEATHER[forecast[day - 1]] || WEATHER.cerah;
}

export function weatherKeyOf(forecast, day) {
  return forecast[day - 1] || 'cerah';
}

// Harga jual hari ini: +50% bila tanaman itu kesayangan musim berjalan.
export function sellPriceToday(crop, season) {
  return crop.id === season.fav ? Math.round(crop.sellPrice * 1.5) : crop.sellPrice;
}

// Pertumbuhan hari ini: 2x bila tanaman kesayangan musim berjalan.
export function growthToday(crop, season) {
  return crop.id === season.fav ? 2 : 1;
}
