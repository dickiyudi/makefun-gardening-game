// Kebun Senja — particles.js
// Partikel ringan: tetes air, kilau panen, teks melayang, kupu-kupu, hujan.
// Semuanya digambar, tanpa aset; daftar partikel dibersihkan tiap bingkai.

export function newParticles() {
  return { drops: [], sparks: [], floats: [], rain: [], butterflies: [] };
}

// Tetes air dari ujung gayung ke petak.
export function spawnDrops(p, x, y, n) {
  for (let i = 0; i < n; i++) {
    p.drops.push({
      x: x + (Math.random() - 0.5) * 14, y,
      vx: (Math.random() - 0.5) * 30, vy: 60 + Math.random() * 60,
      life: 0.5 + Math.random() * 0.3, age: 0,
    });
  }
}

// Kilau emas saat panen berhasil.
export function spawnSparks(p, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    p.sparks.push({
      x, y, vx: Math.cos(a) * (20 + Math.random() * 50), vy: Math.sin(a) * (20 + Math.random() * 50),
      life: 0.6 + Math.random() * 0.4, age: 0, size: 2 + Math.random() * 3,
    });
  }
}

// Teks melayang: "+Rp18", "Tumbuh!", dan sejenisnya.
export function spawnFloat(p, x, y, text, color) {
  p.floats.push({ x, y, text, color: color || '#3a2a18', life: 1.2, age: 0 });
}

// Hujan: tetes yang jatuh di seluruh kebun saat cuaca hujan.
export function spawnRain(p, w, n) {
  for (let i = 0; i < n; i++) {
    p.rain.push({ x: Math.random() * w, y: Math.random() * -40, vy: 320 + Math.random() * 160, life: 2, age: 0 });
  }
}

// Dua kupu-kupu yang melayang santai di atas bedeng.
export function spawnButterflies(p, w, h) {
  if (p.butterflies.length > 0) return;
  for (let i = 0; i < 2; i++) {
    p.butterflies.push({
      x: w * (0.3 + 0.4 * i), y: h * (0.3 + 0.15 * i),
      t: Math.random() * 10, hue: i === 0 ? '#ff8fab' : '#ffd60a',
    });
  }
}

export function updateParticles(p, dt) {
  const step = (list) => {
    for (let i = list.length - 1; i >= 0; i--) {
      const it = list[i];
      it.age += dt;
      if (it.age >= it.life) { list.splice(i, 1); continue; }
      if (it.vx !== undefined) it.x += it.vx * dt;
      if (it.vy !== undefined) it.y += it.vy * dt;
    }
  };
  step(p.drops); step(p.sparks); step(p.floats); step(p.rain);
  for (const b of p.butterflies) {
    b.t += dt;
    b.x += Math.sin(b.t * 0.9) * 22 * dt;
    b.y += Math.cos(b.t * 1.3) * 14 * dt;
  }
}

export function drawParticles(ctx, p) {
  ctx.save();
  ctx.strokeStyle = 'rgba(120,180,255,0.85)';
  ctx.lineWidth = 2;
  for (const d of p.drops) {
    const k = 1 - d.age / d.life;
    ctx.globalAlpha = k;
    ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + 9); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const s of p.sparks) {
    const k = 1 - s.age / s.life;
    ctx.globalAlpha = k;
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.size * k + 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  for (const f of p.floats) {
    const k = 1 - f.age / f.life;
    ctx.globalAlpha = Math.min(1, k * 1.5);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - f.age * 34);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(140,190,255,0.5)';
  ctx.lineWidth = 1.5;
  for (const r of p.rain) {
    ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 4, r.y + 16); ctx.stroke();
  }
  ctx.restore();
  // Kupu-kupu: dua sayap yang mengepak.
  for (const b of p.butterflies) {
    const flap = Math.sin(b.t * 14) * 0.7 + 0.3;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.fillStyle = b.hue;
    ctx.beginPath(); ctx.ellipse(-4, 0, 5, 3 * flap + 1, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, 0, 5, 3 * flap + 1, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a18';
    ctx.fillRect(-1, -3, 2, 6);
    ctx.restore();
  }
}
