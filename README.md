# 🌻 Kebun Senja — Game Berkebun

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dickiyudi/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dickiyudi/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Tanam, siram, panen — empat musim, satu kebun impian. Game berkebun 2D
yang berjalan di browser dari berkas statis, tanpa jaringan.

## Cara main

- **Cangkul (1)** tanah kosong, cabut tanaman layu, bersihkan gulma.
- **Benih (2)** — tanam benih yang dipilih (Q untuk ganti benih).
- **Ember Siram (3)** — tahan klik untuk menyiram; tanah basah terbawa ke hari berikut.
- **Keranjang (4)** — panen tanaman yang sudah matang.
- Klik baris benih di panel kiri untuk membeli benih, klik **JUAL PANEN**
  untuk menjual semua hasil panen.
- **Spasi** atau tombol **AKHIRI HARI** menutup hari: tanaman tumbuh,
  hujan menyiram gratis, tanah mengering.
- Tanaman kesayangan musim tumbuh 2× lebih cepat dan laku 1,5× lipat.
- Capai **Rp700** dalam 20 hari (4 musim × 5 hari) untuk Panen Raya ★★★.

## Tanaman

| Tanaman | Panen | Benih | Jual | Suka musim |
| --- | --- | --- | --- | --- |
| Kangkung | 2 hari | Rp3 | Rp8 | Hujan |
| Cabai | 3 hari | Rp6 | Rp18 | Kemarau |
| Tomat | 4 hari | Rp10 | Rp30 | Semi |
| Labu | 5 hari | Rp15 | Rp55 | Gugur |

## Jalankan lokal

```sh
node serve.ts   # http://localhost:8080
```

## Entri make.fun

Program penyerah `main.ts` menyalin `game/` dan `screenshots/` ke `/output`
dan menulis `dossier.json` dengan `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Lisensi: MIT.
