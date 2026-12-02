// Kebun Senja — config.js
// Semua angka penyeimbang, nama tanaman, musim, dan tata letak layar.
// Satu-satunya tempat angka permainan diubah; logika membacanya dari sini.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const TOP_H = 64; // tinggi bilah atas (kalender musim)
export const LEFT_W = 216; // lebar panel kiri (inventaris)
export const BOTTOM_H = 80; // tinggi bilah bawah (perkakas)
export const GARDEN = { x: LEFT_W + 16, y: TOP_H + 14, w: VIEW_W - LEFT_W - 32, h: VIEW_H - TOP_H - BOTTOM_H - 28 };

export const DAYS_PER_SEASON = 5;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT; // 20 hari
export const DAY_SECONDS = 90; // satu hari permainan, detik waktu nyata
export const COIN_TARGET = 700; // target koin di akhir hari ke-20

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS; // 12 petak

// Tanaman: nama asli, warna, jadwal panen, harga benih dan harga jual.
export const CROPS = {
  kangkung: {
    id: 'kangkung', name: 'Kangkung', days: 2, seedPrice: 5, sellPrice: 7,
    leaf: '#3fae4a', leafDark: '#2c7a33', fruit: '#7ed957', fruitName: 'daun',
    blurb: 'Cepat, suka hujan',
  },
  cabai: {
    id: 'cabai', name: 'Cabai', days: 3, seedPrice: 9, sellPrice: 16,
    leaf: '#2f9e44', leafDark: '#1f6b2e', fruit: '#e63946', fruitName: 'cabai',
    blurb: 'Suka kemarau',
  },
  tomat: {
    id: 'tomat', name: 'Tomat', days: 4, seedPrice: 14, sellPrice: 28,
    leaf: '#43a047', leafDark: '#2e7d32', fruit: '#ff5722', fruitName: 'tomat',
    blurb: 'Suka Semi',
  },
  labu: {
    id: 'labu', name: 'Labu', days: 5, seedPrice: 22, sellPrice: 50,
    leaf: '#558b2f', leafDark: '#33691e', fruit: '#ff9800', fruitName: 'labu',
    blurb: 'Besar, suka Gugur',
  },
};
export const CROP_ORDER = ['kangkung', 'cabai', 'tomat', 'labu'];

// Musim: masing-masing 5 hari; satu tanaman kesayangan tumbuh 2x dan laku 1,5x.
export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#8ecae6', dark: '#219ebc', fav: 'tomat', weather: { cerah: 0.55, hujan: 0.25, mendung: 0.2, panas: 0 } },
  { id: 'kemarau', name: 'Kemarau', color: '#ffb703', dark: '#fb8500', fav: 'cabai', weather: { cerah: 0.45, hujan: 0.05, mendung: 0.15, panas: 0.35 } },
  { id: 'hujan', name: 'Hujan', color: '#4361ee', dark: '#3a0ca3', fav: 'kangkung', weather: { cerah: 0.2, hujan: 0.55, mendung: 0.25, panas: 0 } },
  { id: 'gugur', name: 'Gugur', color: '#e07a5f', dark: '#9c6644', fav: 'labu', weather: { cerah: 0.4, hujan: 0.2, mendung: 0.3, panas: 0.1 } },
];

export const WEATHER = {
  cerah: { name: 'Cerah', icon: '☀', water: 0, dry: 10 },
  hujan: { name: 'Hujan', icon: '🌧', water: 45, dry: 0 },
  mendung: { name: 'Mendung', icon: '☁', water: 0, dry: 5 },
  panas: { name: 'Panas', icon: '🔥', water: 0, dry: 25 },
};

export const TOOLS = [
  { id: 'hoe', name: 'Cangkul', key: '1', hint: 'Gali tanah / bersihkan' },
  { id: 'seed', name: 'Benih', key: '2', hint: 'Tanam benih pilihan' },
  { id: 'can', name: 'Ember Siram', key: '3', hint: 'Siram petak (tahan klik)' },
  { id: 'basket', name: 'Keranjang', key: '4', hint: 'Panen tanaman matang' },
];

export const PALETTE = {
  sky: '#ffe8c2',
  skyTop: '#ffd9a0',
  grass: '#7ec850',
  grassDark: '#5da53c',
  soil: '#8a5a33',
  soilDark: '#6e4525',
  soilWet: '#5d3a1e',
  bed: '#a9713f',
  panel: '#fff7e6',
  panelEdge: '#d9a441',
  ink: '#3a2a18',
  inkSoft: '#6b543a',
  accent: '#e07a5f',
  gold: '#f4b400',
};
