// Draws the flight. Reads the run, never changes it.
import { route, regionAt, groundAt, isWater, SWEET } from '../engine/run.js';
import { rng, hash, clamp, lerp, smooth } from '../engine/rng.js';
import { img, regionArt, need, keepOnly } from './assets.js';
import { PPM } from './craft.js';
const TAU = Math.PI * 2;
const STYLE = {
  orchard: { fog: '#dfe3b4', base: '#3a5232', front: '#48652f', dust: ['#b9c356', '#7f9f42', '#fff1dc'], props: ['windmill', 'farmhouse', 'cottage'] },
  lakes: { fog: '#f3b97e', base: '#174f60', front: '#1f6a72', dust: ['#e8fff4', '#8fd0b6', '#ffd58c'], props: ['stilthouse', 'jetty', 'sailboat'] },
  canyon: { fog: '#e98452', base: '#5b1f30', front: '#5a1f31', dust: ['#f2a262', '#d9713f', '#ffd9a0'], props: ['canyonhut', 'ropebridge'] },
  storm: { fog: '#5f7f8c', base: '#0f2a3f', front: '#0f2d46', dust: ['#f2f5e6', '#a9ccc4', '#7db3ac'], props: ['lightship', 'buoy', 'sailboat'] },
  peaks: { fog: '#7d97c6', base: '#6d84b3', front: '#6b83b8', dust: ['#ffffff', '#dfe9f5', '#9db4d8'], props: ['chalet', 'watchtower'] },
  islands: { fog: '#f3cfc8', base: '#d9a4b4', front: '#c088a6', dust: ['#fffaf0', '#fde6d8', '#eebcc0'], props: ['skychapel'] },
  moon: { fog: '#4f5389', base: '#565c8c', front: '#53588c', dust: ['#f3f4fa', '#c6cbe0', '#a8d8f5'], props: ['moonhut', 'telescope'] },
};
const TRAIL = { smoke: ['#fff3dc', '#e6cfc0', '#c9aeb0'], petal: ['#ffd9d6', '#f7a9a8', '#fff1e6'], ember: ['#ffd36b', '#ff8a3c', '#e2503a'], aurora: ['#7ff0b4', '#4fd0e0', '#b98cf0'], stars: ['#ffffff', '#ffe9a8', '#a8d8ff'] };

export class View {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d', { alpha: false }); this.parts = []; this.pops = []; this.shake = 0; this.cam = { x: 0, y: 20, z: 12, k: 0.25 }; this.scarf = []; this.t = 0; this.set = { shake: 1, calm: false }; this.trail = 'smoke'; this.resize(); }
  resize() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(2.4e6 / (w * h)) || 1); this.w = w; this.h = h; this.d = d; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); this.c.style.width = w + 'px'; this.c.style.height = h + 'px'; this.big = Math.max(1.25, Math.min(1.7, 780 / Math.min(w, h * 1.6))); }
  // Loads this region and the next, and frees whatever is not near the player or part of their craft.
  async prepare(theme, i, stage = this.stage) {
    this.stage = stage; const R = theme.regions, ids = [R[i].id, R[i + 1]?.id].filter(Boolean), near = [i - 1, i, i + 1].filter((k) => R[k]);
    keepOnly(['things/', 'craft/g_', `craft/s${stage}_`, `craft/launch_${stage}`, `hangar/hangar_${stage}`, 'props/ferry', ...near.flatMap((k) => [R[k].id + '/', `props/beacon_${k + 1}_`, ...(STYLE[R[k].id].props || []).map((p) => 'props/' + p)])]);
    for (const r of route(theme)) if (!near.includes(r.i % 7)) r.pat = r.patOf = null;
    ids.forEach((id, k) => { const a = regionArt(id); (STYLE[id].props || []).forEach((p) => img('props/' + p)); a.forEach(img); if (!k) this.ready = need(a); }); for (const k of [i, i + 1]) if (k < 7) { img(`props/beacon_${k + 1}_on`); img(`props/beacon_${k + 1}_off`); } await this.ready; }
  X(x) { return (x - this.cam.x) * this.cam.z + this.w * this.cam.k; }
  Y(y) { return this.h * 0.5 - (y - this.cam.y) * this.cam.z; }
  follow(run, dt, snap) {
    const c = run.c, m = this.cam, port = this.w < this.h, sp = c.speed || 0, base = clamp(Math.min(this.w / (port ? 74 : 98), this.h / 52), 5, 15);
    const alt = c.y - groundAt(run.theme, c.x), z = base * (1 - 0.34 * smooth(24, 78, sp)) * (1 - 0.18 * smooth(30, 90, alt)), k = snap ? 1 : 1 - Math.exp(-dt * 1.6);
    m.z += (z - m.z) * k; const kx = port ? 0.24 : lerp(0.27, 0.22, smooth(20, 70, sp)); m.k += (kx - m.k) * k; m.x = c.x;
    const view = this.h / m.z, g = groundAt(run.theme, c.x + 8), low = g + view * (port ? 0.34 : 0.32), want = Math.max(low, c.y + view * 0.02 + clamp(c.vy, -25, 25) * 0.12); m.y += (want - m.y) * (snap ? 1 : 1 - Math.exp(-dt * 4.5)); m.y = clamp(m.y, c.y - view * 0.36, c.y + view * 0.36);
  }
  // ---- effects ----
  dab(x, y, vx, vy, life, r, col, o = {}) { if (this.parts.length < 420) this.parts.push({ x, y, vx, vy, life, max: life, r, col, a: Math.random() * TAU, ...o }); }
  burst(x, y, n, cols, sp = 8, r = 0.35, o) { if (this.set.calm) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = sp * (0.3 + Math.random()); this.dab(x, y, Math.cos(a) * s, Math.sin(a) * s, 0.4 + Math.random() * 0.6, r * (0.6 + Math.random()), cols[(Math.random() * cols.length) | 0], o); } }
  /** Words over the scene. `tip` is for advice: it stays by the craft `on`, lasts longer and keeps clear of the bars and buttons. */
  pop(x, y, text, col = '#fff1c4', size = 17, tip) { if (this.pops.length > 9) this.pops.shift(); this.pops.push({ x, y, text, col, size, t: 0, tip, life: tip ? 1.9 : 1.15 }); }
  jolt(k) { this.shake = Math.min(1, this.shake + k * this.set.shake); }
  effects(run, craft, dt) {
    const c = run.c, id = regionAt(run.theme, c.x).id, S = STYLE[id], T = TRAIL[this.trail] || TRAIL.smoke, cs = Math.cos(c.th), sn = Math.sin(c.th);
    if (c.burning && craft) for (const n of craft.nozzle) { const k = this.big, nx = n[0] / 100 * k, ny = -n[1] / 100 * k, x = c.x + nx * cs - ny * sn, y = c.y + nx * sn + ny * cs; for (let i = 0; i < 2; i++) this.dab(x, y, c.vx * 0.35 - cs * 9 + (Math.random() - 0.5) * 4, c.vy * 0.35 - sn * 9 + (Math.random() - 0.5) * 4, 0.5 + Math.random() * 0.5, 0.45 + Math.random() * 0.4, T[(Math.random() * T.length) | 0], { grow: 1.6, up: 1.5, soft: 1 }); }
    if (run.skimming) for (let i = 0; i < 2; i++) this.dab(c.x - 2 + Math.random() * 2, groundAt(run.theme, c.x) + 0.3, c.vx * 0.5, 4 + Math.random() * 7, 0.55, 0.3 + Math.random() * 0.25, S.dust[(Math.random() * 3) | 0], { g: 14 });
    if (run.ground > 0 && c.speed > 6) this.dab(c.x - 2, groundAt(run.theme, c.x) + 0.3, c.vx * 0.3, 2 + Math.random() * 5, 0.6, 0.4, S.dust[(Math.random() * 3) | 0], { g: 10 });
    if (id === 'peaks' || id === 'storm' || id === 'orchard' || id === 'moon') if (Math.random() < dt * (this.set.calm ? 6 : 26)) { const v = this.w / this.cam.z, x = c.x + Math.random() * v, y = this.cam.y + (Math.random() - 0.3) * this.h / this.cam.z; if (id === 'peaks') this.dab(x, y, -3, -3, 4, 0.16, '#ffffff'); else if (id === 'storm') this.dab(x, y + 10, -9, -46, 1, 0.1, '#b8cfd8', { len: 12 }); else if (id === 'orchard') this.dab(x, y, -3, -1.5, 4, 0.16, '#ffd9d6', { sway: 1 }); else this.dab(x, y, -0.6, 0.2, 3, 0.1, '#e9f0ff'); }
    for (const p of this.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy -= p.g * dt; if (p.up) { p.vx *= 1 - 2 * dt; p.vy = p.vy * (1 - 2 * dt) + p.up * dt; } if (p.grow) p.r += p.grow * dt; if (p.sway) p.x += Math.sin(p.life * 3) * dt * 2; } this.parts = this.parts.filter((p) => p.life > 0);
    for (const p of this.pops) p.t += dt; this.pops = this.pops.filter((p) => p.t < p.life); this.shake = Math.max(0, this.shake - dt * 2.6);
    this.moveScarf(c, craft, dt);
  }
  moveScarf(c, craft, dt) {
    const a = craft?.scarf || [-20, -80], k = this.big, ax = a[0] / 100 * k, ay = -a[1] / 100 * k, cs = Math.cos(c.th), sn = Math.sin(c.th), hx = c.x + ax * cs - ay * sn, hy = c.y + ax * sn + ay * cs, N = 7, L = 0.34 * k;
    if (this.scarf.length !== N || Math.abs(this.scarf[0].x - hx) > 30) this.scarf = Array.from({ length: N }, (_, i) => ({ x: hx - i * L, y: hy, px: hx - i * L, py: hy }));
    const s = this.scarf, wob = this.t * 9, slow = c.speed < 3; for (let i = 1; i < N; i++) { const p = s[i], vx = (p.x - p.px) * 0.9, vy = (p.y - p.py) * 0.9; p.px = p.x; p.py = p.y; p.x += vx - (slow ? 1.5 : 0) * dt * dt * 60; p.y += vy + (slow ? -9 : Math.sin(wob - i * 0.9) * 9) * dt * dt * 6; }
    s[0].x = hx; s[0].y = hy; for (let it = 0; it < 4; it++) for (let i = 1; i < N; i++) { const p = s[i - 1], q = s[i], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01, f = (d - L) / d; q.x -= dx * f; q.y -= dy * f; }
  }
  // ---- scene ----
  tile(i, p, bottom, height, off = 0) { if (!i.ok) return; const g = this.g, w = i.naturalWidth * height / i.naturalHeight; let x = -(((this.cam.x * this.cam.z0 * p + off) % w) + w) % w; for (; x < this.w; x += w) g.drawImage(i, x, bottom - height, w + 1, height); }
  backdrop(theme, r, alpha) {
    const g = this.g, { w, h } = this, S = STYLE[r.id], a = (n) => img(`${r.id}/${n}`); this.cam.z0 = 9; const alt = Math.max(0, this.cam.y - 22), k = clamp(h / 768, 0.6, 1.5) * (w < h ? 0.95 : 1); if (alpha <= 0) return; g.globalAlpha = alpha;
    const s = a('sky'); if (s.ok) { const q = Math.max(w / 1400, h * 1.28 / 1300), W = 1400 * q, H = 1300 * q, up = clamp(alt / 95, 0, 1); g.drawImage(s, (w - W) / 2, -(H - h) * (1 - up), W, H); } else { g.fillStyle = S.fog; g.fillRect(0, 0, w, h); }
    const put = (n, p, b, H, v) => this.tile(a(n), p, h * b + alt * v * k, H * k);
    if (r.id !== 'moon') this.clouds(r, 0.1, 2, alt, k, 0.62);
    put('far', 0.05, 0.9, 520 * 0.82, 1.1); put('mid', 0.14, 0.95, 560 * 0.86, 2.1); if (r.id !== 'moon') this.clouds(r, 0.24, 2, alt, k, 0.95); put('near', 0.34, 1.0, 560 * 0.8, 3.6);
    const f = g.createLinearGradient(0, h * 0.25, 0, h); const H = r.id === 'islands' ? ['30', '88', '88'] : ['00', '55', '66']; f.addColorStop(0, S.fog + H[0]); f.addColorStop(0.45, S.fog + H[1]); f.addColorStop(1, S.fog + H[2]); g.fillStyle = f; g.fillRect(0, 0, w, h); // air between the hills and the craft
    g.globalAlpha = 1;
  }
  clouds(r, p, n, alt, k, size) { const g = this.g, W = this.w + 900 * k; for (let i = 0; i < n; i++) { const q = rng(hash(r.i, i, p * 100)), im = img(`${r.id}/cloud${(i + (p > 0.2 ? 1 : 0)) % 3}`); if (!im.ok) continue; const s = 640 * k * size * q.range(0.6, 1), span = W + s, x = ((q() * span * 3 + i * span / n - this.cam.x * 9 * p - this.t * 5 * p * 10) % span + span) % span - s, y = this.h * q.range(0.02, 0.36) + alt * p * 9 * k; g.drawImage(im, x, y - s * 0.12, s, s * 300 / 640); } }
  // The next region's ground, worked into this one with loose brush strokes, so the join is never a straight line.
  blend(theme, l, r) {
    const X0 = r.x0, Z = 30, g = this.g, z = this.cam.z; if (!l.pat || !r.pat || this.X(X0 + Z) < 0 || this.X(X0 - Z) > this.w) return;
    const y = (x) => this.Y(groundAt(theme, x)) + this.swell(x < X0 ? l : r, x); g.save(); g.beginPath(); g.moveTo(this.X(X0 - Z), this.h + 5); for (let x = X0 - Z; x <= X0 + Z; x += 1.6) g.lineTo(this.X(x), y(x) + 0.6 * z); g.lineTo(this.X(X0 + Z), this.h + 5); g.closePath(); g.clip();
    for (const [side, from] of [[-1, r], [1, l]]) { g.beginPath(); const q = rng(hash(r.i, side + 5)); for (let i = 0; i < 230; i++) { const u = q() * q(), x = X0 + side * u * (Z - 6), d = q() * 34, rx = q.range(1.6, 5), ry = q.range(0.35, 0.95), t = q.range(-0.16, 0.16), px = this.X(x), py = this.Y(groundAt(theme, x) - d); if (py > this.h + 30) continue; g.moveTo(px + rx * z * Math.cos(t), py + rx * z * Math.sin(t)); g.ellipse(px, py, rx * z, ry * z, t, 0, 7); } g.fillStyle = STYLE[from.id].base; g.fill(); g.fillStyle = from.pat; g.fill(); }
    g.restore();
  }
  ground(theme) {
    const g = this.g, z = this.cam.z, x0 = this.cam.x - this.w * this.cam.k / z - 4, x1 = x0 + this.w / z + 10, R = route(theme);
    for (const r of R) {
      const a = r.i ? Math.max(x0, r.x0) : x0, b = r.i === R.length - 1 ? x1 : Math.min(x1, r.x1); if (a >= b) continue; const im = img(`${r.id}/ground`), S = STYLE[r.id];
      if (this.Y(groundAt(theme, (a + b) / 2) + 30) > this.h + 200) continue;
      g.beginPath(); g.moveTo(this.X(a), this.h + 5); for (let x = a; x < b; x += 1.6) g.lineTo(this.X(x), this.Y(groundAt(theme, x)) + this.swell(r, x)); g.lineTo(this.X(b), this.Y(groundAt(theme, b)) + this.swell(r, b)); g.lineTo(this.X(b), this.h + 5); g.closePath();
      if (im.ok) { r.pat ??= g.createPattern(im, 'repeat-x'); if (r.patOf !== im) { r.pat = g.createPattern(im, 'repeat-x'); r.patOf = im; } const s = z / 13.5; g.fillStyle = S.base; g.fill(); r.top ??= (() => { let m = 0; for (let x = r.x0; x < r.x1; x += 3) m = Math.max(m, groundAt(theme, x)); return m; })(); const gy = this.Y(r.top) + 4; r.pat.setTransform(new DOMMatrix([s, 0, 0, s, this.X(0) % (1024 * s), gy])); g.fillStyle = r.pat; g.fill(); } else { g.fillStyle = S.base; g.fill(); }
    }
    for (let i = 1; i < R.length; i++) this.blend(theme, R[i - 1], R[i]);
    for (const r of R) { // grass, snow and foam along the top, fading in over the join
      const a = r.i ? Math.max(x0, r.x0 - 26) : x0, b = r.i === R.length - 1 ? x1 : Math.min(x1, r.x1); if (a >= b) continue;
      const e = img(`${r.id}/edge`); if (e.ok) { const st = 3.6, px = 13.5, from = Math.floor(a / st) * st, eh = 96 * z / px; for (let x = r.i ? Math.max(from, r.x0 - 7 * st) : from; x < b; x += st) { if (x < x0 - st) continue; g.globalAlpha = r.i ? clamp((x - r.x0) / (7 * st) + 1, 0, 1) : 1; const y0 = this.Y(groundAt(theme, x)) + this.swell(r, x), y1 = this.Y(groundAt(theme, x + st)) + this.swell(r, x + st), sx = ((x * px) % 976 + 976) % 976, W = st * z; g.save(); g.transform(1, (y1 - y0) / W, 0, 1, this.X(x), y0); g.drawImage(e, sx, 0, st * px, 96, 0, -eh * 0.62, W + 0.8, eh); g.restore(); } g.globalAlpha = 1; }
    }
  }
  swell(r, x) { return !r.ground.flat ? 0 : (r.id === 'storm' ? 5 : 2) * Math.sin(x * 0.22 + this.t * 1.4) * this.cam.z / 10; }
  decor(theme, front) {
    const g = this.g, z = this.cam.z, cell = 11, x0 = this.cam.x - this.w * this.cam.k / z - 24, x1 = x0 + this.w / z + 48; if (this.Y(0) > this.h + 420 * z / 10) return;
    for (let i = Math.floor(x0 / cell); i * cell < x1; i++) { const q = rng(hash(i, front ? 91 : 17)), x = (i + q()) * cell, r = regionAt(theme, x), wet = r.ground.flat; if (Math.abs(x - r.x0) < 28 || Math.abs(x - r.x1) < 16 || x < 14) continue; if (front ? !q.chance(0.16) : !q.chance(wet ? 0.26 : 0.42)) continue;
      const k = front ? 'd_bush' : q.pick(wet ? ['d_treeB', 'd_bush', 'd_treeA', 'd_poplar'] : r.id === 'orchard' ? ['d_treeA', 'd_treeB', 'd_treeA', 'd_treeB', 'd_poplar', 'd_bush'] : ['d_treeA', 'd_treeB', 'd_bush', 'd_poplar', 'd_bush']), im = img(`${r.id}/${k}`); if (!im.ok) continue; const s = q.range(9.5, 14.5) * (r.id === 'storm' && k !== 'd_bush' ? 0.8 : 1) * z, y = this.Y(groundAt(theme, x)) + this.swell(r, x); if (y - s > this.h) continue; if (r.id === 'islands' && k === 'd_poplar') { g.drawImage(im, this.X(x) - s, this.Y(q.range(24, 60)) - s, s * 1.8, s * 1.8); continue; } g.drawImage(im, this.X(x) - s / 2, y - s * 0.93, s, s); }
    if (!front) { const big = 120; for (let i = Math.floor((x0 - 20) / big); i * big < x1 + 20; i++) { const q = rng(hash(i, 55)), x = (i + q.range(0.2, 0.8)) * big, r = regionAt(theme, x); if (Math.abs(x - r.x0) < 60 || Math.abs(x - r.x1) < 34) continue; const im = img('props/' + q.pick(STYLE[r.id].props)); if (!im.ok) continue; const s = z / 60, W = im.naturalWidth * s, H = im.naturalHeight * s; g.drawImage(im, this.X(x) - W / 2, this.Y(groundAt(theme, x)) + this.swell(r, x) - H + 0.8 * z, W, H); } }
  }
  beacons(theme, lit) {
    const g = this.g, z = this.cam.z; route(theme).forEach((r, i) => { const x = this.X(r.x1 - 3); if (x < -40 * z || x > this.w + 40 * z) return; const on = i < lit, im = img(`props/beacon_${i + 1}_${on ? 'on' : 'off'}`), y = this.Y(groundAt(theme, r.x1 - 3)) + 0.9 * z; let H = 24 * z, top = y - H * 0.9;
      if (im.ok) { const s = z / 40; H = im.naturalHeight * s; top = y - H * 0.88; if (on) this.beam(x, top, z); g.drawImage(im, x - im.naturalWidth * s / 2, y - H, im.naturalWidth * s, H); } else { g.fillStyle = '#4b3b4f'; g.fillRect(x - z * 1.5, top, z * 3, H); if (on) this.beam(x, top, z); }
      const age = this.t - (this.litAt?.[i] ?? -99); if (age < 1.6) this.glow(x, top, (20 + age * 60) * z * 0.5, '#fff0b0', 1 - age / 1.6); });
  }
  beam(x, y, z) { const g = this.g, a = Math.sin(this.t * 0.5) * 0.35; g.save(); g.globalCompositeOperation = 'lighter'; for (const s of [0, Math.PI]) { g.save(); g.translate(x, y); g.rotate(a + s); const l = g.createLinearGradient(0, 0, 60 * z, 0); l.addColorStop(0, 'rgba(255,226,150,.5)'); l.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = l; g.beginPath(); g.moveTo(0, -z * 0.5); g.lineTo(60 * z, -9 * z); g.lineTo(60 * z, 9 * z); g.lineTo(0, z * 0.5); g.fill(); g.restore(); } g.restore(); this.glow(x, y, 9 * z, '#ffd980', 0.75); }
  glow(x, y, r, col, a) { if (!this.gl) this.gl = new Map(); let s = this.gl.get(col); if (!s) { s = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), l = q.createRadialGradient(64, 64, 0, 64, 64, 64); l.addColorStop(0, col); l.addColorStop(0.35, col + '88'); l.addColorStop(1, col + '00'); q.fillStyle = l; q.fillRect(0, 0, 128, 128); this.gl.set(col, s); } const g = this.g, o = g.globalAlpha, c = g.globalCompositeOperation; g.globalAlpha = clamp(a, 0, 1); g.globalCompositeOperation = 'lighter'; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalAlpha = o; g.globalCompositeOperation = c; }
  spr(n, x, y, w, rot = 0, sx = 1) { const i = img('things/' + n); if (!i.ok) return; const g = this.g, h = w * i.naturalHeight / i.naturalWidth; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1) g.scale(sx, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); }
  objects(run, front) {
    const g = this.g, z = this.cam.z, t = this.t, b = Math.sqrt(this.big), left = this.cam.x - this.w * this.cam.k / z - 20, right = left + this.w / z + 45;
    for (const o of run.obj) {
      if (o.got || o.dead) continue; if (o.t === 'ribbon') { if (!front && o.x1 > left && o.x0 < right) this.ribbon(o); continue; } if (o.x < left || o.x > right) continue; const x = this.X(o.x), y = this.Y(o.y);
      if (o.t === 'gate') { const i = img('things/gate'); if (!i.ok) continue; const hh = o.r * 2.25 * z, w = hh * 0.55, a = o.hit ? 1 : o.done ? 0.45 : 1, pulse = o.hit ? 1.08 : 1; g.globalAlpha = a; if (!front) { if (!o.done && run.chain > 0) this.glow(x, y, hh * 0.7, '#ffd36b', 0.3); g.drawImage(i, i.naturalWidth / 2, 0, i.naturalWidth / 2, i.naturalHeight, x, y - hh * pulse / 2, w / 2 * pulse, hh * pulse); } else g.drawImage(i, 0, 0, i.naturalWidth / 2, i.naturalHeight, x - w / 2 * pulse, y - hh * pulse / 2, w / 2 * pulse, hh * pulse); g.globalAlpha = 1; continue; }
      if (front) continue;
      if (o.t === 'coin') this.spr('coin', x, y + Math.sin(t * 2 + o.x) * z * 0.12, 2.5 * z * b, 0, 0.35 + 0.65 * Math.abs(Math.cos(t * 1.7 + o.x * 0.12)));
      else if (o.t === 'big') { this.glow(x, y, 4.5 * z * b, '#ffc65a', 0.45); this.spr('big', x, y, 4.6 * z * b, t * 0.4); }
      else if (o.t === 'fuel') { this.glow(x, y, 4 * z * b, '#ff8a4c', 0.35); this.spr('fuel', x, y + Math.sin(t * 2.4 + o.x) * z * 0.3, 3.1 * z * b, Math.sin(t * 1.5 + o.x) * 0.12); }
      else if (o.t === 'keep') { this.glow(x, y, (7 + Math.sin(t * 3)) * z, '#fff0b0', 0.6); this.spr('keep', x, y + Math.sin(t * 1.6) * z * 0.4, 4.2 * z * b, Math.sin(t) * 0.1); }
      else if (o.t === 'thermal') this.thermal(o);
      else if (o.t === 'hazard') {
        const w = o.r * 2 * z;
        if (o.kind === 'geese') this.spr((t * 5 + o.id) % 2 < 1 ? 'goose0' : 'goose1', x, y, w * 1.9);
        else if (o.kind === 'kite') { g.strokeStyle = '#3a2333'; g.lineWidth = Math.max(1, z * 0.09); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6 * z, (y + this.Y(o.g)) / 2, x + 3 * z, this.Y(o.g)); g.stroke(); this.spr('kite', x, y, w * 1.25, Math.sin(t * 1.3 + o.ph) * 0.25); }
        else if (o.kind === 'pillar') { const i = img(`things/pillar_${regionAt(run.theme, o.x).id === 'peaks' ? 'peaks' : 'canyon'}`), W = 7.6 * z; if (i.ok) g.drawImage(i, x - W / 2, this.Y(o.g + o.h) - 0.5 * z, W, (o.h + 1.5) * z); }
        else if (o.kind === 'storm') { this.glow(x, y, w * 1.05, '#b48cff', 0.55); this.spr('storm', x, y, w * 1.5); if (o.warn) this.glow(x, y, w * (0.55 + 0.1 * Math.sin(t * 30)), '#c9b8ff', this.set.calm ? 0.3 : 0.55); if (o.flash) this.bolt(o, x, y, z); }
        else if (o.kind === 'ice') { this.glow(x, y, w, '#a8dcff', 0.25); this.spr('ice', x, y, w * 1.3, t * 0.6 + o.ph); }
        else if (o.kind === 'rock') this.spr('rock', x, y, w * 1.18, Math.sin(t * 0.5 + o.ph) * 0.1);
        else if (o.kind === 'meteor') { this.glow(x, y, w * 1.4, '#ff9a4c', 0.5); this.spr('meteor', x + w * 0.62, y - w * 0.62, w * 2.6, 0.08); }
      }
    }
  }
  bolt(o, x, y, z) { const g = this.g, q = rng(hash(o.id, Math.floor(this.t * 14))); if (!this.set.calm) this.glow(x, y, 16 * z, '#d9ccff', 0.5); g.lineCap = 'round'; for (const [c, w] of [['#b9a4ff', 0.7], ['#fffdf0', 0.28]]) { g.strokeStyle = c; g.lineWidth = w * z; g.beginPath(); for (let k = 0; k < 4; k++) { let a = k / 4 * TAU + 0.5, X = x, Y = y; g.moveTo(X, Y); for (let j = 0; j < 4; j++) { X += Math.cos(a) * 3 * z + q.range(-1, 1) * z; Y += Math.sin(a) * 3 * z + q.range(-1, 1) * z; g.lineTo(X, Y); } } g.stroke(); } }
  thermal(o) { // rising curls of warm air
    const g = this.g, z = this.cam.z, x = this.X(o.x), y0 = this.Y(o.y), y1 = this.Y(o.y + o.h), W = o.r * z; if (y1 > this.h || y0 < 0) return; this.column ??= (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const q = c.getContext('2d'), l = q.createLinearGradient(0, 0, 128, 0); l.addColorStop(0, 'rgba(255,238,180,0)'); l.addColorStop(0.5, 'rgba(255,238,180,.55)'); l.addColorStop(1, 'rgba(255,238,180,0)'); q.fillStyle = l; q.fillRect(0, 0, 128, 256); q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(0, 0, 0, 256); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.5, 'rgba(0,0,0,.8)'); m.addColorStop(1, '#000'); q.fillStyle = m; q.fillRect(0, 0, 128, 256); return c; })();
    g.drawImage(this.column, x - W * 1.25, y1, W * 2.5, y0 - y1); g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const f = ((this.t * 0.24 + i / 9) % 1), yy = lerp(y0, y1, f), xx = x + Math.sin(i * 2.4) * W * 0.7 + Math.sin(this.t * 1.4 + i) * W * 0.08, a = Math.sin(f * Math.PI) * 0.75; g.strokeStyle = `rgba(255,248,220,${a})`; g.lineWidth = z * 0.32; g.beginPath(); g.moveTo(xx, yy + 5 * z); g.bezierCurveTo(xx + 1.6 * z, yy + 3 * z, xx - 1.6 * z, yy + 1.4 * z, xx, yy); g.bezierCurveTo(xx + z, yy - 0.8 * z, xx + 1.7 * z, yy + 0.2 * z, xx + 1.1 * z, yy + 0.7 * z); g.stroke(); }
  }
  ribbon(o) { // a curtain of light you can ride
    const g = this.g, z = this.cam.z, at = (x) => o.y + o.amp * Math.sin((x - o.x0) / 28 + o.ph);
    this.curtain ??= ['#7ff0b4', '#4fd0e0', '#b98cf0'].map((c) => { const k = document.createElement('canvas'); k.width = 32; k.height = 128; const q = k.getContext('2d'), l = q.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, c + '00'); l.addColorStop(0.62, c + 'cc'); l.addColorStop(0.78, '#f0fff6'); l.addColorStop(1, c + '00'); q.fillStyle = l; q.fillRect(0, 0, 32, 128); q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(0, 0, 32, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.5, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0, 0, 32, 128); return k; });
    g.globalCompositeOperation = this.day ? 'source-over' : 'lighter'; const st = 1.5; for (let i = Math.floor(o.x0 / st); i * st < o.x1; i++) { const x = i * st, X = this.X(x); if (X < -40 || X > this.w + 40) continue; const e = Math.min(1, (x - o.x0) / 14, (o.x1 - x) / 14), n = Math.sin(x * 0.21 + this.t * 1.7) + 0.6 * Math.sin(x * 0.53 - this.t * 2.3), H = o.r * (1.9 + 0.4 * n) * z; g.globalAlpha = Math.max(0, 0.42 * e * (0.75 + 0.25 * n)); g.drawImage(this.curtain[((i % 13) < 6 ? 0 : (i % 13) < 10 ? 1 : 2)], X - 2.6 * z, this.Y(at(x)) - H * 0.68, 5.2 * z, H); } g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#f2fff8'; g.lineWidth = z * 0.22; g.lineCap = 'round'; for (let j = 0; j < 16; j++) { const f = (j / 16 + this.t * 0.24) % 1, x = o.x0 + f * (o.x1 - o.x0), y = at(x) + Math.sin(j * 5.3) * o.r * 0.7; g.globalAlpha = 0.7 * Math.sin(f * Math.PI); g.beginPath(); g.moveTo(this.X(x - 3), this.Y(y + at(x - 3) - at(x))); g.lineTo(this.X(x), this.Y(y)); g.stroke(); } g.globalAlpha = 1;
  }
  craft(c, craft, o = {}) {
    const g = this.g, z = this.cam.z * this.big, x = this.X(c.x), y = this.Y(c.y);
    // scarf goes behind the wing but in front of the sky
    const s = this.scarf; if (s.length && !o.still) { const w = 0.34 * z; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [col, k, d] of [['#a83a1e', 1, 0.1], ['#f07a2c', 0.72, 0], ['#ffb05a', 0.22, -0.1]]) { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); s.forEach((p, i) => i ? g.lineTo(this.X(p.x), this.Y(p.y) + d * z) : g.moveTo(this.X(p.x), this.Y(p.y) + d * z)); g.stroke(); } }
    g.save(); g.translate(x, y); g.rotate(-c.th - (c.dizzy > 0 ? Math.sin(this.t * 34) * 0.22 * c.dizzy * 2 : 0));
    if (c.burning && craft) for (const n of craft.nozzle) { const nx = n[0] / 100 * z, ny = n[1] / 100 * z, L = (1.7 + Math.random() * 0.9) * z * (c.puff > 0 ? 1.7 : 1) * (0.8 + 0.4 * (o.power || 0)); for (const [col, k, w] of [['#d9402a', 1, 0.44], ['#ff8a2c', 0.78, 0.34], ['#ffd25a', 0.52, 0.22], ['#fffbe0', 0.28, 0.12]]) { g.fillStyle = col; g.beginPath(); g.moveTo(nx, ny - w * z); g.quadraticCurveTo(nx - L * k * 0.6, ny - w * z * 1.1, nx - L * k, ny + (Math.random() - 0.5) * 0.3 * z); g.quadraticCurveTo(nx - L * k * 0.6, ny + w * z * 1.1, nx, ny + w * z); g.fill(); } }
    if (craft) { const k = z / PPM; g.imageSmoothingQuality = 'high'; g.drawImage(craft.pic, -320 * k, -200 * k, 640 * k, 400 * k); }
    g.restore();
    if (c.burning) this.glow(this.X(c.x - Math.cos(c.th) * 4), this.Y(c.y - Math.sin(c.th) * 4), 6 * z, '#ff9a4c', 0.45);
    if (c.speed > 34 && !o.still) { const a = clamp((c.speed - 34) / 40, 0, 0.5); g.strokeStyle = '#fffdf0'; g.lineCap = 'round'; const d = Math.atan2(c.vy, c.vx); for (let i = 0; i < 6; i++) { const f = (this.t * 2.6 + i * 0.37) % 1, off = Math.sin(i * 2.1) * 2.6 * z, bx = x - Math.cos(d) * (f * 11 - 3) * z - Math.sin(d) * off, by = y + Math.sin(d) * (f * 11 - 3) * z - Math.cos(d) * off; g.globalAlpha = a * (1 - f); g.lineWidth = 0.1 * z; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - Math.cos(d) * 3 * z, by + Math.sin(d) * 3 * z); g.stroke(); } g.globalAlpha = 1; }
  }
  launcher(run, stage) { const c = run.c, i = img('craft/launch_' + stage); if (this.X(run.startX) < -30 * this.cam.z || !i.ok) return; const k = this.cam.z * this.big / PPM, x = this.X(run.startX), y = this.Y(run.startY); this.g.drawImage(i, x - 320 * k, y - 200 * k, 640 * k, 400 * k); }
  aimGuide(run) { const g = this.g, z = this.cam.z, S = run.S, p = Math.min(1, run.pull), v = S.launch * (0.45 + 0.55 * p), x0 = run.startX, y0 = run.startY; g.fillStyle = '#fffbe6'; for (let i = 2; i < 15; i++) { const t = i * 0.1, x = this.X(x0 + Math.cos(run.aim) * v * t), y = this.Y(y0 + Math.sin(run.aim) * v * t - 4.4 * t * t); g.globalAlpha = (run.pulling ? 0.95 : 0.55) * (1 - i / 17); g.beginPath(); g.ellipse(x, y, z * 0.3, z * 0.2, -run.aim, 0, TAU); g.fill(); } g.globalAlpha = 1;
    if (run.pulling) { // the gauge: a green stretch to let go in, and a needle on its way there
      const x = this.X(run.c.x), y = this.Y(run.c.y), r = Math.max(34, 5.4 * z * this.big), at = (q) => Math.PI * (0.75 + 1.5 * Math.min(1, q / 1.4)), [lo, hi] = SWEET, sweet = run.pull >= lo && run.pull <= hi, late = run.pull > hi, arc = (a, b, w, col) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(x, y, r, at(a), at(b)); g.stroke(); }, w = Math.max(6, z * 0.75);
      if (sweet) this.glow(x, y, r * 1.5, '#d9ff9a', 0.5); g.lineCap = 'round'; arc(0, 1.4, w + 4, 'rgba(44,18,34,.62)'); arc(0, run.pull, w, late ? '#ff7a5c' : '#ffb547'); g.lineCap = 'butt'; arc(lo, hi, w + (sweet ? 7 : 3), sweet ? '#e9ffb0' : '#9fd84e');
      const a = at(run.pull), c = Math.cos(a), d = Math.sin(a); g.lineCap = 'round'; for (const [k, col] of [[7, 'rgba(44,18,34,.8)'], [3.5, '#fffbe6']]) { g.lineWidth = k; g.strokeStyle = col; g.beginPath(); g.moveTo(x + c * (r - w), y + d * (r - w)); g.lineTo(x + c * (r + w), y + d * (r + w)); g.stroke(); }
    } }
  draw(run, craft, o) {
    const g = this.g, { w, h } = this; g.setTransform(this.d, 0, 0, this.d, 0, 0); const theme = run.theme, x = this.cam.x, r = regionAt(theme, x), R = route(theme); this.day = r.id === 'islands' || r.i < 3;
    if (this.shake > 0.01) { const k = this.shake * this.shake * 13; g.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k); }
    this.backdrop(theme, r, 1); const nx = R[r.i + 1], pv = R[r.i - 1], F = 70; if (nx && x > r.x1 - F) this.backdrop(theme, nx, (x - r.x1 + F) / (2 * F)); else if (pv && x < r.x0 + F) this.backdrop(theme, pv, 0.5 - (x - r.x0) / (2 * F));
    this.decor(theme, false); this.beacons(theme, o.lit); if (o.launcher) this.launcher(run, o.stage); this.ground(theme); this.objects(run, false);
    for (const p of this.parts) if (p.soft) this.particle(p);
    if (run.state === 'aim') this.aimGuide(run); this.craft(run.c, craft, o); this.objects(run, true);
    for (const p of this.parts) if (!p.soft) this.particle(p); this.decor(theme, true);
    g.textAlign = 'center'; g.lineJoin = 'round'; for (const p of this.pops) { const T = p.tip, a = 1 - smooth(p.life - 0.55, p.life, p.t), k = 1 + 0.5 * Math.max(0, 0.14 - p.t) / 0.14, sz = p.size * k; g.globalAlpha = a; g.font = `700 ${sz}px "Averia Serif Libre", Georgia, serif`; const X0 = this.X(T ? T.on.x : p.x); if (X0 < -30) continue; const rows = p.text.split('\n'), half = T ? Math.max(...rows.map((r) => g.measureText(r).width)) / 2 + 14 : Math.max(60, g.measureText(p.text).width / 2 + 10), X = clamp(X0, half, w - half), Y = T ? clamp(this.Y(T.on.y) - 78, 140, Math.max(140, h - 200)) : clamp(this.Y(p.y) - 16 - p.t * 34, 70, h - 40); g.strokeStyle = 'rgba(52,20,34,.85)'; g.lineWidth = sz * 0.26; g.fillStyle = p.col; rows.forEach((r, i) => { g.strokeText(r, X, Y + i * sz * 1.15); g.fillText(r, X, Y + i * sz * 1.15); }); } g.globalAlpha = 1;
    if (run.S.sail && run.refilling) this.glow(this.X(run.c.x), this.Y(run.c.y), 7 * this.cam.z, '#ffe08a', 0.25);
  }
  particle(p) { const g = this.g, z = this.cam.z, a = p.life / p.max; g.globalAlpha = Math.min(1, a * 1.6) * (p.soft ? 0.75 : 1); g.fillStyle = p.col; const x = this.X(p.x), y = this.Y(p.y); if (p.len) { g.save(); g.translate(x, y); g.rotate(-0.18); g.fillRect(0, 0, p.r * z, p.len * z * 0.16); g.restore(); } else { g.beginPath(); g.ellipse(x, y, p.r * z, p.r * z * 0.66, p.a + p.life, 0, TAU); g.fill(); } g.globalAlpha = 1; }
}
