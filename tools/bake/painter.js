// Turns a flat drawing into visible brush strokes. Runs in a browser page (see bake.mjs).
// Big strokes first, then smaller ones only where they are needed, following the shapes.
window.R = (seed) => { let a = seed >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.p = (l) => l[Math.floor(f() * l.length)]; return f; };
window.cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.c = c; return g; };
window.paint = function paint(src, o = {}) {
  const W = src.canvas.width, H = src.canvas.height, q = R(o.seed || 1), wrapX = !!o.tile, out = cv(W, H), sizes = o.sizes || [22, 10, 5], jit = o.jitter ?? 0.07, flow = o.flow;
  out.lineCap = 'round'; out.lineJoin = 'round';
  let first = true;
  for (const rad of sizes) {
    const b = cv(W, H); b.filter = `blur(${(rad * 0.45).toFixed(1)}px)`; if (wrapX) { b.drawImage(src.canvas, -W, 0); b.drawImage(src.canvas, W, 0); } b.drawImage(src.canvas, 0, 0); b.filter = 'none';
    const S = b.getImageData(0, 0, W, H).data, A = src.getImageData(0, 0, W, H).data, D = out.getImageData(0, 0, W, H).data;
    const at = (x, y) => { x = wrapX ? ((x % W) + W) % W : Math.min(W - 1, Math.max(0, x)); y = Math.min(H - 1, Math.max(0, y)); return ((y | 0) * W + (x | 0)) * 4; };
    const L = (x, y) => { const i = at(x, y); return S[i] * 0.3 + S[i + 1] * 0.59 + S[i + 2] * 0.11 + S[i + 3] * 0.6; };
    const pts = [], st = Math.max(2, rad * (o.step || 0.62)); for (let y = st / 2; y < H; y += st) for (let x = st / 2; x < W; x += st) pts.push([x + q.r(-st, st) * 0.6, y + q.r(-st, st) * 0.6]);
    for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
    const T = o.detail ?? 26;
    for (const [px, py] of pts) {
      const i = at(px, py); if (A[i + 3] < 110) continue; const a = Math.max(1, S[i + 3]) / 255; let r = S[i], g = S[i + 1], bl = S[i + 2];
      if (rad <= sizes[sizes.length - 1] || a < 0.9) { r = A[i]; g = A[i + 1]; bl = A[i + 2]; }
      if (!first) { const e = D[i + 3] < 200 ? 999 : Math.abs(D[i] - A[i]) + Math.abs(D[i + 1] - A[i + 1]) + Math.abs(D[i + 2] - A[i + 2]); if (e < T * 1.6) continue; }
      // colour wobble: a little lighter or darker, a little warmer or cooler
      const l = 1 + q.r(-jit, jit), w = q.r(-jit, jit) * 60; const col = [r * l + w, g * l + w * 0.2, bl * l - w];
      const n = 2 + Math.floor(q.r(2, first ? 7 : 5)), path = [[px, py]]; let x = px, y = py, dx = 0, dy = 0, dirS = q() < 0.5 ? 1 : -1;
      for (let k = 0; k < n; k++) {
        const gx = L(x + 2, y) - L(x - 2, y), gy = L(x, y + 2) - L(x, y - 2), m = Math.hypot(gx, gy); let nx, ny;
        if (m > 3) { nx = -gy / m; ny = gx / m; } else { const f = flow ? flow(x, y) : 0.15 * Math.sin(x * 0.01 + y * 0.013); nx = Math.cos(f); ny = Math.sin(f); }
        if (k === 0) { nx *= dirS; ny *= dirS; } else if (nx * dx + ny * dy < 0) { nx = -nx; ny = -ny; }
        if (k) { nx = nx * 0.6 + dx * 0.4; ny = ny * 0.6 + dy * 0.4; const z = Math.hypot(nx, ny) || 1; nx /= z; ny /= z; }
        x += nx * rad * 0.8; y += ny * rad * 0.8; dx = nx; dy = ny; const j = at(x, y); if (A[j + 3] < 120 || y < 0 || y >= H) break; if (Math.abs(A[j] - r) + Math.abs(A[j + 1] - g) + Math.abs(A[j + 2] - bl) > 90) break; path.push([x, y]);
      }
      if (path.length < 2) path.push([px + dirS * rad * 0.3, py]);
      const bris = Math.max(3, Math.min(9, Math.round(rad / 2.2))), x0 = path[0], x1 = path[path.length - 1], ang = Math.atan2(x1[1] - x0[1], x1[0] - x0[0]) + Math.PI / 2, ox = Math.cos(ang), oy = Math.sin(ang), wrapAt = wrapX && (px < rad * 9 ? W : px > W - rad * 9 ? -W : 0);
      for (let s = 0; s < (wrapAt ? 2 : 1); s++) for (let k = -1; k < bris; k++) {
        const t = k < 0 ? 0 : (k + 0.5) / bris - 0.5, e = k < 0 ? 0 : q.r(-0.09, 0.09), v = (c) => Math.max(0, Math.min(255, c * (1 + e))) | 0;
        out.strokeStyle = `rgba(${v(col[0])},${v(col[1])},${v(col[2])},${k < 0 ? 0.85 : q.r(0.35, 0.8)})`; out.lineWidth = k < 0 ? rad * 0.92 : rad / bris * q.r(0.7, 1.7);
        const sx = ox * t * rad * 1.15 + (s ? wrapAt : 0), sy = oy * t * rad * 1.15; out.beginPath(); path.forEach(([X, Y], z) => z ? out.lineTo(X + sx, Y + sy) : out.moveTo(X + sx, Y + sy)); out.stroke();
      }
    }
    first = false;
  }
  if (o.grain !== 0) { const I = out.getImageData(0, 0, W, H), d = I.data, g = (o.grain ?? 7); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (d[i + 3]) { const n = (q() - 0.5) * g + (((x ^ y) & 1) ? 1.2 : -1.2); d[i] += n; d[i + 1] += n; d[i + 2] += n; } } out.putImageData(I, 0, 0); }
  return out;
};
