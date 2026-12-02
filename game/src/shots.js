// Kebun Senja — shots.js
// Pose tangkapan layar: ?shot=start|play|harvest|end&seed=N
// Setiap pose menyusun keadaan permainan yang sama setiap kali dijalankan,
// agar tangkapan layar menunjukkan kebun di kondisi terbaiknya.

import { newGame, SCREENS } from './state.js';
import { CROPS } from './config.js';
import { makeRng } from './seasons.js';
import { newCrop, stageFor } from './crops.js';

function plantAt(state, index, cropId, age) {
  const plot = state.plots[index];
  plot.tilled = true;
  plot.moisture = 70;
  const crop = newCrop(cropId);
  crop.age = age;
  crop.stage = stageFor(CROPS[cropId], age);
  crop.ripe = crop.stage === 4;
  plot.crop = crop;
}

function tillAt(state, index, moisture) {
  const plot = state.plots[index];
  plot.tilled = true;
  plot.moisture = moisture;
}

// Kebun campuran: tiap tahap tumbuh terlihat sekaligus.
function mixedGarden(state) {
  const plan = [
    ['kangkung', 2], ['cabai', 1], ['tomat', 3], ['labu', 4],
    ['tomat', 0], ['kangkung', 2], ['labu', 5], ['cabai', 3],
    ['cabai', 2], ['labu', 1], ['tomat', 4], ['kangkung', 1],
  ];
  plan.forEach(([id, age], i) => plantAt(state, i, id, age));
  tillAt(state, 4, 20);
  state.plots[4].crop = null;
  state.plots[4].weed = true;
  state.plots[9].moisture = 15;
}

export function applyShot(game, shot, seed) {
  const state = game.state;
  const rng = makeRng(seed || 7);
  void rng;
  if (shot === 'start') {
    state.screen = SCREENS.TITLE;
    mixedGarden(state);
    return;
  }
  if (shot === 'play') {
    state.screen = SCREENS.PLAY;
    state.day = 7;
    state.coins = 127;
    state.seeds = { kangkung: 4, cabai: 2, tomat: 1, labu: 0 };
    state.harvest = { kangkung: 3, cabai: 1, tomat: 0, labu: 0 };
    state.tool = 'can';
    state.selectedCrop = 'tomat';
    state.dayClock = 62;
    mixedGarden(state);
    // Gayung di tangan, sedang menyiram petak tengah (petak 5).
    game.ui.mouse.x = 620;
    game.ui.mouse.y = 350;
    game.ui.hoverPlot = 5;
    game.ui.watering = true;
    game.watering = true;
    game.lastPlot = 5;
    return;
  }
  if (shot === 'harvest') {
    state.screen = SCREENS.PLAY;
    state.day = 12;
    state.coins = 214;
    state.seeds = { kangkung: 2, cabai: 3, tomat: 2, labu: 1 };
    state.harvest = { kangkung: 6, cabai: 4, tomat: 3, labu: 1 };
    state.tool = 'basket';
    state.selectedCrop = 'cabai';
    state.dayClock = 45;
    // Panen raya: kebanyakan matang, tapi ada yang masih tumbuh dan satu petak kosong.
    const ripePlan = [
      ['labu', 5], ['tomat', 4], ['cabai', 3], ['kangkung', 2],
      ['tomat', 4], ['labu', 5], ['kangkung', 1], ['cabai', 3],
      ['kangkung', 2], ['tomat', 3], ['cabai', 3], ['labu', 5],
    ];
    ripePlan.forEach(([id, age], i) => plantAt(state, i, id, age));
    state.plots[6].crop = null;
    state.plots[6].weed = true;
    state.plots[6].moisture = 20;
    game.ui.mouse.x = 620;
    game.ui.mouse.y = 160;
    game.ui.hoverPlot = 1;
    return;
  }
  if (shot === 'end') {
    state.screen = SCREENS.END;
    state.day = 20;
    state.coins = 468;
    state.totalHarvested = 41;
    state.totalPlanted = 48;
    state.totalEarned = 512;
    mixedGarden(state);
    return;
  }
  // Tanpa ?shot=: permainan biasa dari judul.
  state.screen = SCREENS.TITLE;
}
