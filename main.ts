// Kebun Senja — main.ts (Node 22, standard library only)
// Program penyerah: menyalin game/ dan screenshots/ dari repo ini ke
// /output (atau MAKEFUN_OUTPUT_DIR di luar grader), lalu menulis
// /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Jalankan lokal:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang sama dengan yang dipakai penilai (lihat RULES.txt):
// teks dossier 160 KiB, 3-4 tangkapan layar @ 256 KiB, game/ maks 993
// entri dan 48 MiB, tiap path maks 1000 byte.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countTree(root: string): { entries: number; bytes: number; files: string[] } {
  let entries = 0;
  let bytes = 0;
  const files: string[] = [];
  const walk = (dir: string, rel: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      entries++;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full, path);
      else if (entry.isFile()) {
        files.push(path);
        bytes += statSync(full).size;
      } else {
        throw new Error(`game/${path} bukan berkas biasa (tautan atau berkas khusus)`);
      }
    }
  };
  walk(root, '');
  return { entries, bytes, files };
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Pemeriksaan awal sebelum dossier ditulis, agar pesan galatnya jelas.
const tree = countTree(join(out, 'game'));
if (tree.entries > caps.game_max_files) {
  console.error(`main.ts: game/ berisi ${tree.entries} entri (maks ${caps.game_max_files})`);
  process.exitCode = 1;
} else if (tree.bytes > caps.game_max_bytes) {
  console.error(`main.ts: game/ berukuran ${tree.bytes} byte (maks ${caps.game_max_bytes})`);
  process.exitCode = 1;
} else if (!tree.files.includes('index.html')) {
  console.error('main.ts: game/index.html tidak ditemukan');
  process.exitCode = 1;
} else {
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log(`main.ts: dossier.json ditulis (${tree.files.length} berkas game, ${tree.entries} entri)`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier.json tidak ditulis: ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}
