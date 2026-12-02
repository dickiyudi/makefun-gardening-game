// Kebun Senja — crops.js
// Aturan bedeng: mencangkul, menanam, menyiram, tumbuh, layu, gulma, panen.
// Satu petak menyimpan tanahnya sendiri; air dan gulma terbawa antar hari.

import { CROPS, CROP_ORDER } from './config.js';
import { growthToday, weatherOf } from './seasons.js';

// Satu petak kosong: tanah belum dicangkul, belum disiram, tanpa tanaman.
export function newPlot() {
  return { tilled: false, moisture: 0, crop: null, weed: false, dryDays: 0 };
}

// Tanaman baru: umur 0 hari, tahap 0 (benih).
export function newCrop(cropId) {
  return { id: cropId, age: 0, stage: 0, ripe: false, withered: false };
}

export function cropDef(cropId) {
  return CROPS[cropId];
}

// Tahap tumbuh 0..4 dari umur: benih, kecambah, tumbuh, dewasa, matang.
export function stageFor(crop, age) {
  if (age >= crop.days) return 4;
  return Math.min(3, Math.floor((age / crop.days) * 4));
}

// Cangkul: gali tanah kosong, atau cabut tanaman layu, atau bersihkan gulma.
export function hoePlot(plot) {
  if (plot.crop && plot.crop.withered) {
    plot.crop = null; plot.dryDays = 0; return 'cleared';
  }
  if (plot.weed) { plot.weed = false; return 'weeded'; }
  if (!plot.tilled) { plot.tilled = true; return 'tilled'; }
  return 'noop';
}

// Tanam benih: butuh tanah dicangkul, kosong, tanpa gulma, dan benih tersedia.
export function plantSeed(plot, cropId, seeds) {
  if (!plot.tilled || plot.crop || plot.weed) return null;
  if ((seeds[cropId] || 0) <= 0) return null;
  plot.crop = newCrop(cropId);
  plot.dryDays = 0;
  return cropId;
}

// Siram: tanah basah +55 (maks 100). Mengembalikan true bila ada yang berubah.
export function waterPlot(plot) {
  if (!plot.tilled) return false;
  const before = plot.moisture;
  plot.moisture = Math.min(100, plot.moisture + 55);
  return plot.moisture > before;
}

// Panen: hanya tanaman matang dan segar; mengembalikan id tanaman.
export function harvestPlot(plot) {
  if (!plot.crop || !plot.crop.ripe || plot.crop.withered) return null;
  const id = plot.crop.id;
  plot.crop = null;
  plot.moisture = Math.max(0, plot.moisture - 10);
  plot.dryDays = 0;
  return id;
}

// Satu hari berlalu: hujan membasahi, tanaman tumbuh bila tanah lembap,
// tanah mengering, tanaman kering dua hari berturut-turut menjadi layu.
export function endDayPlots(plots, forecast, day, season) {
  const weather = weatherOf(forecast, day);
  const summary = { grew: 0, ripened: 0, withered: 0, rained: weather.name === 'Hujan' };
  for (const plot of plots) {
    if (!plot.tilled) continue;
    plot.moisture = Math.min(100, plot.moisture + weather.water);
    if (plot.crop && !plot.crop.withered) {
      const crop = cropDef(plot.crop.id);
      if (plot.moisture >= 25) {
        plot.crop.age += growthToday(crop, season);
        plot.dryDays = 0;
        const next = stageFor(crop, plot.crop.age);
        if (next > plot.crop.stage) {
          plot.crop.stage = next;
          summary.grew++;
          if (next === 4) { plot.crop.ripe = true; summary.ripened++; }
        }
      } else {
        plot.dryDays++;
        if (plot.dryDays >= 2) { plot.crop.withered = true; summary.withered++; }
      }
    }
    plot.moisture = Math.max(0, plot.moisture - weather.dry - 15);
  }
  return summary;
}

// Gulma muncul di petak kosong yang sudah dicangkul (peluang 18% per petak).
export function spawnWeeds(plots, rng) {
  let count = 0;
  for (const plot of plots) {
    if (plot.tilled && !plot.crop && !plot.weed && rng() < 0.18) {
      plot.weed = true; count++;
    }
  }
  return count;
}

// Harga beli benih termurah yang masih bisa dibeli, untuk pesan toko.
export function cheapestSeedPrice(seeds, coins) {
  const affordable = CROP_ORDER.filter((id) => CROPS[id].seedPrice <= coins);
  return affordable.length > 0 ? CROPS[affordable[0]].seedPrice : null;
}
