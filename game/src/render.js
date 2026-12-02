// Kebun Senja — render.js
// Semua gambar di kanvas: langit, bedeng, tanaman tiap tahap, panel,
// kalender musim, perkakas di tangan, dan layar judul/malam/akhir.
// Tanpa aset luar: setiap daun, buah, dan gayung digambar dari bentuk.

import {
  VIEW_W, VIEW_H, TOP_H, LEFT_W, BOTTOM_H, GARDEN, CROPS, CROP_ORDER,
  SEASONS, DAYS_PER_SEASON, WEATHER, TOOLS, PALETTE, COIN_TARGET, TOTAL_DAYS,
} from './config.js';
import { seasonOf, weatherKeyOf, weatherOf, sellPriceToday } from './seasons.js';
import { basketValue, finalStars, finalTitle } from './state.js';

// ---------- tata letak ----------

export function plotRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  const bedW = GARDEN.w;
  const bedH = (GARDEN.h - 2 * 14) / 3;
  const bedY = GARDEN.y + row * (bedH + 14);
  const pw = (bedW - 28 - 3 * 12) / 4;
  const ph = bedH - 28;
  return {
    x: GARDEN.x + 14 + col * (pw + 12),
    y: bedY + 14,
    w: pw, h: ph,
    bedY, bedH,
  };
}

export function bedLabel(i) {
  return ['Bedeng A', 'Bedeng B', 'Bedeng C'][Math.floor(i / 4)];
}

// ---------- util gambar ----------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function coinIcon(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#f4b400';
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b8860b';
  ctx.font = `bold ${Math.round(r * 1.1)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Rp', x, y + 0.5);
  ctx.restore();
}

// ---------- tanaman ----------

// Tanaman yang dikenali di tiap tahap: benih, kecambah, semak, dewasa, matang.
export function drawPlant(ctx, crop, stage, cx, baseY, size, t) {
  const sway = Math.sin(t * 1.6 + cx * 0.05) * 1.5;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  const s = size / 60;
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-8, -2], [0, -5], [8, -2]]) {
      ctx.beginPath(); ctx.ellipse(dx * s, dy * s, 3.4 * s, 2.6 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leafDark; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14 * s); ctx.stroke();
    leaf(ctx, 0, -14 * s, 13 * s, -0.7, crop.leaf);
    leaf(ctx, 0, -14 * s, 13 * s, 0.7, crop.leaf);
  } else {
    const bush = stage === 2 ? 0.65 : stage === 3 ? 0.85 : 1;
    ctx.strokeStyle = crop.leafDark; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -20 * s * bush); ctx.stroke();
    const spread = 26 * s * bush;
    for (let i = 0; i < 5; i++) {
      const a = -1.1 + i * 0.55;
      leaf(ctx, 0, -12 * s * bush, 24 * s * bush, a, i % 2 ? crop.leaf : crop.leafDark);
    }
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(0, -16 * s * bush, spread * 0.7, 12 * s * bush, 0, 0, Math.PI * 2); ctx.fill();
    if (stage >= 3) {
      // Buah mulai tampak; matang penuh di tahap 4.
      const fruits = crop.id === 'labu' ? 1 : crop.id === 'tomat' ? 3 : crop.id === 'cabai' ? 4 : 0;
      ctx.fillStyle = crop.fruit;
      for (let i = 0; i < fruits; i++) {
        const fx = (i - (fruits - 1) / 2) * 16 * s * bush;
        const fy = -18 * s * bush + (i % 2) * 7 * s;
        const fr = crop.id === 'labu' ? 13 * s : 6.5 * s;
        ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(fx - fr * 0.3, fy - fr * 0.3, fr * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = crop.fruit;
      }
      if (crop.id === 'kangkung') {
        // Kangkung matang: rumpun lebih lebat dan terang dari tahap tumbuh.
        const dots = stage === 4 ? 6 : 3;
        const dotR = stage === 4 ? 5.5 : 4;
        ctx.fillStyle = stage === 4 ? '#b9f6ca' : '#a5d6a7';
        for (let i = 0; i < dots; i++) {
          ctx.beginPath(); ctx.arc((i - (dots - 1) / 2) * 11 * s, -26 * s * bush, dotR * s, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    if (stage === 4) {
      // Cincin kilau: tanaman siap panen.
      ctx.strokeStyle = 'rgba(255,214,10,0.9)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.ellipse(0, -14 * s, 34 * s, 22 * s, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || -0.35);
  ctx.scale(scale, scale);
  // Badan gayung.
  ctx.fillStyle = '#4a90d9';
  ctx.strokeStyle = '#2f6db3';
  ctx.lineWidth = 2;
  rr(ctx, -22, -18, 44, 34, 8); ctx.fill(); ctx.stroke();
  // Pegangan.
  ctx.strokeStyle = '#2f6db3'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(24, -2, 12, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  // Leher dan kepala penyiram.
  ctx.fillStyle = '#4a90d9';
  ctx.beginPath(); ctx.moveTo(-22, -10); ctx.lineTo(-44, -26); ctx.lineTo(-40, -16); ctx.lineTo(-22, -2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fb3e8';
  ctx.beginPath(); ctx.arc(-45, -27, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f6db3';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-48 + i * 3, -30 + i * 2, 1.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function drawHoe(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(0.5);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, -14); ctx.stroke();
  ctx.fillStyle = '#9aa0a6';
  ctx.beginPath(); ctx.moveTo(-2, -14); ctx.lineTo(14, -8); ctx.lineTo(14, -16); ctx.lineTo(-2, -22); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawBasket(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#b07a3f';
  ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(16, -6); ctx.lineTo(12, 12); ctx.lineTo(-12, 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.moveTo(-13, 6); ctx.lineTo(13, 6); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -6, 10, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function drawSeedPouch(ctx, crop, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#e8dcc3';
  ctx.strokeStyle = '#b09a6a'; ctx.lineWidth = 2;
  rr(ctx, -13, -12, 26, 26, 5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-13, -12); ctx.lineTo(-8, -18); ctx.lineTo(8, -18); ctx.lineTo(13, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = crop.leaf;
  leaf(ctx, 0, -8, 12, -0.5, crop.leaf);
  leaf(ctx, 0, -8, 12, 0.5, crop.leafDark);
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.arc(0, 6, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---------- layar ----------

export function drawScene(ctx, state, ui, t) {
  drawSky(ctx, state, t);
  drawGarden(ctx, state, ui, t);
  drawTopBar(ctx, state, ui);
  drawLeftPanel(ctx, state, ui);
  drawBottomBar(ctx, state, ui);
  if (state.screen === 'title') drawTitle(ctx, state, ui);
  if (state.screen === 'night') drawNight(ctx, state, ui);
  if (state.screen === 'end') drawEnd(ctx, state, ui);
  if (state.screen === 'help') drawHelp(ctx, state, ui);
  drawCursorTool(ctx, state, ui, t);
  drawMessage(ctx, state);
}

function drawSky(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  const season = seasonOf(state.day);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.sky);
  g.addColorStop(1, '#cfe8a8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Matahari sore.
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(VIEW_W - 90, 120, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,209,102,0.35)';
  ctx.beginPath(); ctx.arc(VIEW_W - 90, 120, 44, 0, Math.PI * 2); ctx.fill();
  // Awan melayang.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 6 + i * 420) % (VIEW_W + 200)) - 100;
    const cy = 46 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26, cy + 4, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tanah rumput di bawah kebun.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, TOP_H, VIEW_W, VIEW_H - TOP_H);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % VIEW_W;
    const y = TOP_H + 8 + ((i * 97) % (VIEW_H - TOP_H - 16));
    ctx.fillRect(x, y, 3, 7);
  }
  void season;
}

function drawGarden(ctx, state, ui, t) {
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const r = plotRect(i);
    // Bedeng.
    ctx.fillStyle = PALETTE.bed;
    rr(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 14); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    rr(ctx, r.x - 8, r.y + r.h - 2, r.w + 16, 10, 6); ctx.fill();
    // Tanah petak.
    const wet = plot.moisture >= 25;
    ctx.fillStyle = !plot.tilled ? '#69a84f' : wet ? PALETTE.soilWet : PALETTE.soil;
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    if (plot.tilled) {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
      for (let k = 1; k <= 3; k++) {
        ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h * k) / 4); ctx.lineTo(r.x + r.w - 8, r.y + (r.h * k) / 4); ctx.stroke();
      }
      if (wet) {
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + 14, r.w / 3, 5, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.fillStyle = '#4e8a35';
      for (let k = 0; k < 5; k++) {
        const tx = r.x + 18 + k * ((r.w - 36) / 4);
        ctx.fillRect(tx, r.y + r.h - 26, 3, 12);
        ctx.fillRect(tx + 5, r.y + r.h - 22, 3, 9);
      }
    }
    // Label bedeng di petak pertama tiap baris.
    if (i % 4 === 0) {
      ctx.fillStyle = 'rgba(58,42,24,0.75)';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(bedLabel(i), r.x - 8, r.y - 20);
    }
    // Tanaman / layu / gulma.
    const cx = r.x + r.w / 2;
    const baseY = r.y + r.h - 18;
    // Label status di atas petak: pill terang agar terbaca di tanah gelap.
    const statusPill = (text, color) => {
      ctx.font = 'bold 12px system-ui, sans-serif';
      const tw = ctx.measureText(text).width + 14;
      ctx.fillStyle = 'rgba(255,247,230,0.95)';
      rr(ctx, cx - tw / 2, r.y + 6, tw, 18, 9); ctx.fill();
      ctx.fillStyle = color;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, r.y + 15);
    };
    if (plot.crop) {
      const crop = CROPS[plot.crop.id];
      if (plot.crop.withered) {
        ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 12, baseY); ctx.lineTo(cx - 4, baseY - 22); ctx.moveTo(cx + 10, baseY); ctx.lineTo(cx + 2, baseY - 18); ctx.stroke();
        statusPill('LAYU — cangkul!', '#8a6d3b');
      } else {
        drawPlant(ctx, crop, plot.crop.stage, cx, baseY, 76, t);
        if (plot.crop.ripe) statusPill('SIAP PANEN', '#b8860b');
      }
    } else if (plot.weed) {
      ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3;
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath(); ctx.moveTo(cx + dx, baseY); ctx.lineTo(cx + dx - 4, baseY - 20); ctx.moveTo(cx + dx, baseY); ctx.lineTo(cx + dx + 4, baseY - 16); ctx.stroke();
      }
      statusPill('GULMA!', '#1b5e20');
    }
    // Meter air kecil di sudut petak yang sudah dicangkul.
    if (plot.tilled) {
      const mw = 44, mh = 7;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      rr(ctx, r.x + r.w - mw - 8, r.y + r.h - mh - 8, mw, mh, 3); ctx.fill();
      ctx.fillStyle = plot.moisture >= 25 ? '#4fc3f7' : '#ff8a65';
      rr(ctx, r.x + r.w - mw - 8, r.y + r.h - mh - 8, mw * (plot.moisture / 100), mh, 3); ctx.fill();
    }
    // Sorot petak yang di-hover.
    if (ui.hoverPlot === i && state.screen === 'play') {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12); ctx.stroke();
    }
  }
}

function drawTopBar(ctx, state, ui) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, VIEW_W, TOP_H);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, TOP_H - 3, VIEW_W, 3);
  // Judul + musim + hari.
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 KEBUN SENJA', 14, TOP_H / 2 - 10);
  const season = seasonOf(state.day);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = season.dark;
  ctx.fillText(`Musim ${season.name} • Hari ${state.day}/${TOTAL_DAYS}`, 14, TOP_H / 2 + 13);
  // Kalender musim: 4 musim x 5 hari, cuaca tiap hari. Satu baris nama,
  // satu baris sel hari — semuanya muat di dalam bilah atas (64 px).
  const calX = 268, cell = 15, gap = 2;
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('KALENDER MUSIM', calX, 14);
  let x = calX;
  for (let s = 0; s < SEASONS.length; s++) {
    const sd = SEASONS[s];
    const isCurrent = s === season.index;
    ctx.fillStyle = isCurrent ? sd.dark : '#8a7a5a';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(`${sd.name} ★${CROPS[sd.fav].name}`, x, 28);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNum = s * DAYS_PER_SEASON + d + 1;
      const cx = x + d * (cell + gap);
      const cy = 36;
      const past = dayNum < state.day;
      const current = dayNum === state.day;
      ctx.fillStyle = current ? sd.color : past ? '#d8cbb2' : '#f1e6c8';
      rr(ctx, cx, cy, cell, cell, 4); ctx.fill();
      if (current) { ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2; rr(ctx, cx, cy, cell, cell, 4); ctx.stroke(); }
      const wkey = weatherKeyOf(state.forecast, dayNum);
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(WEATHER[wkey].icon, cx + cell / 2, cy + cell / 2 + 0.5);
      ctx.textAlign = 'left';
    }
    x += DAYS_PER_SEASON * (cell + gap) + 30;
  }
  // Koin + target + bisu (tombol bisu di ujung kanan, koin di kirinya).
  const muteX = VIEW_W - 56;
  ui.muteRect = { x: muteX, y: 12, w: 40, h: 40 };
  ctx.fillStyle = state.muted ? '#e0d5bd' : PALETTE.panelEdge;
  rr(ctx, ui.muteRect.x, ui.muteRect.y, 40, 40, 8); ctx.fill();
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = state.muted ? '#8a7a5a' : PALETTE.ink;
  ctx.fillText(state.muted ? '✕' : '♪', muteX + 20, TOP_H / 2 + 1);
  const rightX = muteX - 16;
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 20px system-ui, sans-serif';
  const coinText = `Rp${state.coins}`;
  ctx.fillText(coinText, rightX, TOP_H / 2 - 8);
  coinIcon(ctx, rightX - ctx.measureText(coinText).width - 18, TOP_H / 2 - 8, 13);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(`Target Rp${COIN_TARGET}`, rightX, TOP_H / 2 + 14);
  // Bilah target, di bawah teks target.
  ctx.fillStyle = '#e8dcc3';
  rr(ctx, rightX - 110, TOP_H / 2 + 20, 110, 7, 3); ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, rightX - 110, TOP_H / 2 + 20, 110 * Math.min(1, state.coins / COIN_TARGET), 7, 3); ctx.fill();
}

function drawLeftPanel(ctx, state, ui) {
  const x = 0, y = TOP_H, w = LEFT_W;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, VIEW_H - y);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(w - 3, y, 3, VIEW_H - y);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  let cy = y + 22;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('🌱 BENIH (klik: beli)', 12, cy);
  cy += 26;
  ui.seedRows = [];
  const season = seasonOf(state.day);
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = { x: 10, y: cy, w: w - 20, h: 58, id };
    ui.seedRows.push(row);
    const selected = state.selectedCrop === id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fffdf6';
    rr(ctx, row.x, row.y, row.w, row.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : '#d9c9a3';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, row.x, row.y, row.w, row.h, 8); ctx.stroke();
    drawSeedPouch(ctx, crop, row.x + 26, row.y + 30, 1);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(crop.name, row.x + 48, row.y + 16);
    if (season.fav === id) {
      ctx.fillStyle = '#e07a5f';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('★ musim ini!', row.x + 48, row.y + 32);
    } else {
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(crop.blurb, row.x + 48, row.y + 32);
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`×${state.seeds[id] || 0}`, row.x + row.w - 10, row.y + 16);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`Rp${crop.seedPrice}`, row.x + row.w - 10, row.y + 34);
    ctx.textAlign = 'left';
    cy += 66;
  }
  cy += 4;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('🧺 PANEN', 12, cy);
  cy += 22;
  let anyHarvest = false;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] || 0;
    if (n > 0) anyHarvest = true;
    const crop = CROPS[id];
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${crop.name} ×${n}`, 16, cy);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(`Rp${n * sellPriceToday(crop, season)}`, w - 16, cy);
    ctx.textAlign = 'left';
    cy += 20;
  }
  if (!anyHarvest) {
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Belum ada panen.', 16, cy);
    cy += 20;
  }
  cy += 8;
  ui.sellRect = { x: 10, y: cy, w: w - 20, h: 44 };
  ctx.fillStyle = basketValue(state) > 0 ? '#2f9e44' : '#b9ac93';
  rr(ctx, ui.sellRect.x, ui.sellRect.y, ui.sellRect.w, ui.sellRect.h, 9); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`JUAL PANEN • Rp${basketValue(state)}`, w / 2, cy + 22);
  ctx.textAlign = 'left';
  cy += 62;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Tips: siram tiap hari,', 12, cy);
  ctx.fillText('tanam kesayangan musim', 12, cy + 16);
  ctx.fillText('agar tumbuh 2× cepat.', 12, cy + 32);
}

function drawBottomBar(ctx, state, ui) {
  const y = VIEW_H - BOTTOM_H;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, y, VIEW_W, BOTTOM_H);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, y, VIEW_W, 3);
  ui.toolRects = [];
  let x = LEFT_W + 16;
  for (const tool of TOOLS) {
    const rect = { x, y: y + 12, w: 140, h: 56, id: tool.id };
    ui.toolRects.push(rect);
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fffdf6';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : '#d9c9a3';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.stroke();
    if (tool.id === 'can') drawWateringCan(ctx, rect.x + 24, rect.y + 32, 0.65, -0.3);
    if (tool.id === 'hoe') drawHoe(ctx, rect.x + 26, rect.y + 28, 0.8);
    if (tool.id === 'seed') drawSeedPouch(ctx, CROPS[state.selectedCrop], rect.x + 26, rect.y + 28, 0.9);
    if (tool.id === 'basket') drawBasket(ctx, rect.x + 26, rect.y + 30, 0.9);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`${tool.key}. ${tool.name}`, rect.x + 50, rect.y + 19);
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.font = '10px system-ui, sans-serif';
    const sub = tool.id === 'seed' ? CROPS[state.selectedCrop].name : tool.id === 'can' ? 'Tahan klik' : tool.id === 'hoe' ? 'Gali / bersih' : 'Panen matang';
    ctx.fillText(sub, rect.x + 50, rect.y + 39);
    x += 150;
  }
  // Timer hari + tombol akhiri hari (di layar akhir: musim selesai).
  const timerX = x + 6;
  const timerW = 150;
  const isEnd = state.screen === 'end';
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const weather = weatherOf(state.forecast, state.day);
  ctx.fillText(isEnd ? '🏆 Musim selesai!' : `${weather.icon} ${weather.name} • ${Math.ceil(state.dayClock)} dtk`, timerX, y + 22);
  ctx.fillStyle = '#e8dcc3';
  rr(ctx, timerX, y + 32, timerW, 10, 5); ctx.fill();
  ctx.fillStyle = isEnd ? PALETTE.gold : state.dayClock < 15 ? '#e63946' : '#43a047';
  rr(ctx, timerX, y + 32, timerW * (isEnd ? 1 : state.dayClock / 90), 10, 5); ctx.fill();
  ui.endDayRect = { x: timerX + timerW + 16, y: y + 12, w: 140, h: 56 };
  ctx.fillStyle = isEnd ? '#b9ac93' : PALETTE.accent;
  rr(ctx, ui.endDayRect.x, ui.endDayRect.y, ui.endDayRect.w, ui.endDayRect.h, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(isEnd ? 'SELESAI' : '🌙 AKHIRI HARI', ui.endDayRect.x + 70, ui.endDayRect.y + 28);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('H bantuan • M suara • Q benih', timerX, y + 62);
}

function drawMessage(ctx, state) {
  if (!state.message || state.messageTimer <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.messageTimer);
  ctx.font = 'bold 16px system-ui, sans-serif';
  const w = ctx.measureText(state.message).width + 28;
  ctx.fillStyle = 'rgba(58,42,24,0.88)';
  rr(ctx, (VIEW_W - w) / 2, VIEW_H - BOTTOM_H - 44, w, 32, 16); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.message, VIEW_W / 2, VIEW_H - BOTTOM_H - 28);
  ctx.restore();
}

// Perkakas di tangan: mengikuti kursor saat bermain.
function drawCursorTool(ctx, state, ui, t) {
  if (state.screen !== 'play' || ui.mouse.x < 0) return;
  const { x, y } = ui.mouse;
  ctx.save();
  if (state.tool === 'can') {
    drawWateringCan(ctx, x + 6, y - 6, 1.15, -0.45);
    if (ui.watering) {
      ctx.strokeStyle = 'rgba(120,180,255,0.9)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const dx = -34 + i * 6 + Math.sin(t * 9 + i) * 2;
        ctx.beginPath(); ctx.moveTo(x + dx, y + 4); ctx.lineTo(x + dx - 3, y + 26); ctx.stroke();
      }
    }
  } else if (state.tool === 'hoe') {
    drawHoe(ctx, x, y, 1.1);
  } else if (state.tool === 'seed') {
    drawSeedPouch(ctx, CROPS[state.selectedCrop], x, y, 1.2);
  } else if (state.tool === 'basket') {
    drawBasket(ctx, x, y, 1.2);
  }
  ctx.restore();
}

function overlay(ctx, alpha) {
  ctx.fillStyle = `rgba(20,16,8,${alpha})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawTitle(ctx, state, ui) {
  overlay(ctx, 0.45);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('🌻 KEBUN SENJA', VIEW_W / 2, 150);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Tanam, siram, panen — empat musim, satu kebun impian.', VIEW_W / 2, 200);
  ctx.fillStyle = 'rgba(255,247,230,0.95)';
  rr(ctx, VIEW_W / 2 - 300, 240, 600, 190, 16); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Cara main', VIEW_W / 2, 268);
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    '1  Cangkul tanah, tanam benih, siram tiap hari.',
    '2  Tanaman kesayangan musim tumbuh 2× lebih cepat.',
    '3  Panen saat matang, jual di keranjang, capai Rp700.',
    '4  Hujan menyiram gratis; panas mengeringkan tanah.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2 - 270, 300 + i * 26));
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.accent;
  const pulse = 0.85 + Math.sin(ui.time * 3) * 0.15;
  ctx.globalAlpha = pulse;
  ctx.fillText('▶  KLIK UNTUK MULAI', VIEW_W / 2, 478);
  ctx.globalAlpha = 1;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#fff7e6';
  ctx.fillText('Mouse + keyboard  •  1–4 ganti perkakas  •  Q ganti benih  •  Spasi akhiri hari', VIEW_W / 2, 520);
  void state;
}

function drawNight(ctx, state, ui) {
  overlay(ctx, 0.55);
  const s = state.nightSummary || { grew: 0, ripened: 0, withered: 0, weeds: 0, rained: false };
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(`🌙 Hari ${state.day - 1} selesai`, VIEW_W / 2, 220);
  ctx.font = '19px system-ui, sans-serif';
  const lines = [
    s.rained ? 'Hujan turun — semua tanah basah gratis!' : 'Langit cerah sepanjang hari.',
    `🌱 ${s.grew} tanaman tumbuh  •  🍅 ${s.ripened} tanaman matang`,
    s.withered > 0 ? `🥀 ${s.withered} tanaman layu karena kekeringan!` : 'Tidak ada tanaman yang layu.',
    s.weeds > 0 ? `🌿 ${s.weeds} gulma tumbuh — bersihkan dengan cangkul.` : 'Tidak ada gulma baru.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 280 + i * 34));
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`Hari ${state.day} • Musim ${seasonOf(state.day).name} • ${weatherOf(state.forecast, state.day).icon} ${weatherOf(state.forecast, state.day).name}`, VIEW_W / 2, 440);
  void ui;
}

function drawEnd(ctx, state, ui) {
  overlay(ctx, 0.6);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff7e6';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.fillText('🏆 HASIL PANEN', VIEW_W / 2, 140);
  // Bintang.
  const stars = finalStars(state);
  ctx.font = '44px system-ui, sans-serif';
  let starLine = '';
  for (let i = 0; i < 3; i++) starLine += i < stars ? '★' : '☆';
  ctx.fillStyle = '#ffd60a';
  ctx.fillText(starLine, VIEW_W / 2, 200);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(finalTitle(state), VIEW_W / 2, 244);
  ctx.fillStyle = 'rgba(255,247,230,0.95)';
  rr(ctx, VIEW_W / 2 - 260, 280, 520, 170, 16); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const rows = [
    [`Koin akhir`, `Rp${state.coins} / Rp${COIN_TARGET}`],
    [`Total panen`, `${state.totalHarvested} tanaman`],
    [`Total ditanam`, `${state.totalPlanted} benih`],
    [`Total penghasilan`, `Rp${state.totalEarned}`],
  ];
  rows.forEach(([k, v], i) => {
    ctx.fillText(k, VIEW_W / 2 - 230, 312 + i * 32);
    ctx.textAlign = 'right';
    ctx.fillText(v, VIEW_W / 2 + 230, 312 + i * 32);
    ctx.textAlign = 'left';
  });
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.accent;
  const pulse = 0.85 + Math.sin(ui.time * 3) * 0.15;
  ctx.globalAlpha = pulse;
  ctx.fillText('Tekan R untuk main lagi', VIEW_W / 2, 500);
  ctx.globalAlpha = 1;
  void state;
}

function drawHelp(ctx, state, ui) {
  overlay(ctx, 0.6);
  ctx.fillStyle = 'rgba(255,247,230,0.97)';
  rr(ctx, VIEW_W / 2 - 320, 130, 640, 420, 16); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Bantuan', VIEW_W / 2, 165);
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const lines = [
    'Mouse: arahkan ke petak, klik untuk memakai perkakas.',
    '1 Cangkul — gali tanah, cabut tanaman layu, bersihkan gulma.',
    '2 Benih — tanam benih yang dipilih (Q untuk ganti benih).',
    '3 Ember Siram — tahan klik untuk menyiram petak.',
    '4 Keranjang — panen tanaman yang sudah matang.',
    '',
    'Klik baris benih di panel kiri untuk membeli benih.',
    'Klik JUAL PANEN untuk menjual semua hasil panen.',
    'Spasi / tombol Akhiri Hari: tutup hari dan lihat tanaman tumbuh.',
    'Hujan menyiram semua petak gratis; panas mengeringkan tanah.',
    'Tanaman kesayangan musim tumbuh 2× cepat dan laku 1,5×.',
    'Tanah kering 2 hari membuat tanaman layu.',
    '',
    'H tutup bantuan  •  M bisukan suara  •  R mulai lagi (di akhir).',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2 - 290, 205 + i * 24));
  void state; void ui;
}
