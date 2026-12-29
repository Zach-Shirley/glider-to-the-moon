// One flight: terrain, things in the air, pickups, tricks and landing.
// Everything about a particular game comes in through `theme`.
import { rng, hash, clamp, lerp, smooth } from './rng.js';
import { stepFlight } from './flight.js';

export const CHUNK = 90;

export function route(theme) {
  if (theme._route) return theme._route;
  let x = 0; const out = theme.regions.map((r, i) => { const a = x; x += r.len; return { ...r, i, x0: a, x1: x }; });
  return (theme._route = out);
}
export const regionAt = (theme, x) => { const R = route(theme); for (const r of R) if (x < r.x1) return r; return R[R.length - 1]; };

function groundOf(r, x) {
  const g = r.ground; if (g.flat) return 0;
  let h = 0; for (const [amp, len, ph] of g.waves) h += amp * Math.sin((x / len) * 2 * Math.PI + ph);
  if (g.mesa) { const m = Math.sin(x / g.mesa.len * 2 * Math.PI) + 0.5 * Math.sin(x / g.mesa.len * 5.1 + 1); h += g.mesa.h * smooth(0.35, 0.75, m); }
  return h + (g.base || 0);
}
/** Ground height. Blends regions together and flattens a pad around each beacon. */
export function groundAt(theme, x) {
  const R = route(theme), r = regionAt(theme, x); let h = groundOf(r, x);
  const next = R[r.i + 1], prev = R[r.i - 1], W = 45;
  if (next && x > r.x1 - W) h = lerp(h, 3, smooth(r.x1 - W, r.x1 - 14, x));
  if (x < r.x0 + W + 20) h = lerp(3, h, smooth(r.x0 + 26, r.x0 + W + 20, x));
  if (!next && !prev) return h;
  return h;
}
export const isWater = (theme, x) => { const r = regionAt(theme, x); return !!r.ground.flat && x > r.x0 + 34 && x < r.x1 - 34; };

// ---- What fills the air ----
function fill(run, k) {
  const { theme } = run, x0 = k * CHUNK, r = regionAt(theme, x0 + CHUNK / 2), q = rng(hash(run.seed, k, 77)), G = (x) => groundAt(theme, x), add = (o) => { o.id = ++run.oid; run.obj.push(o); return o; };
  if (x0 + CHUNK < run.startX + 25) return;
  const near = r.x1 - (x0 + CHUNK) < 0 && r.i < theme.regions.length - 1;
  const coins = (x, y, len, n, bend, big) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, cx = x + len * t; add({ t: 'coin', x: cx, y: Math.max(y + bend * Math.sin(t * Math.PI), G(cx) + 2.6), r: 1.5, v: 1 }); } if (big) add({ t: 'big', x: x + len / 2, y: Math.max(y + bend + 5 * Math.sign(bend || 1), G(x + len / 2) + 4), r: 2.2, v: 8 }); };
  const top = r.ceil;
  // Low road: skim money close to the ground.
  if (q.chance(0.65)) { const x = x0 + q.range(5, 30), n = q.int(5, 8); for (let i = 0; i < n; i++) { const cx = x + i * 5.5; add({ t: 'coin', x: cx, y: G(cx) + 3, r: 1.5, v: 1 }); } if (q.chance(0.3)) add({ t: 'fuel', x: x + n * 5.5 + 6, y: G(x + n * 5.5 + 6) + 3.4, r: 2 }); }
  // Middle road.
  const mid = q.weighted(r.mid), my = q.range(16, top * 0.45);
  if (mid === 'coins') coins(x0 + q.range(5, 20), my, 45, q.int(6, 9), q.range(-10, 14), q.chance(0.35));
  else if (mid === 'gates') { const n = q.int(2, 4), ph = q.range(0, 6), sp = r.gateGap || 26; let gy = my; run.gid++; for (let i = 0; i < n; i++) { const gx = x0 + 8 + i * sp; gy = Math.max(my + 6 * Math.sin(ph + i * 0.9), G(gx) + 8); add({ t: 'gate', x: gx, y: gy, r: r.gateR || 5.2, set: run.gid, k: i }); if (i < n - 1) add({ t: 'coin', x: gx + sp / 2, y: Math.max(my + 6 * Math.sin(ph + (i + 0.5) * 0.9), G(gx + sp / 2) + 5), r: 1.5, v: 1 }); } }
  else if (mid === 'thermal') { const w = r.thermalW || 24, x = x0 + q.range(18, 60); add({ t: 'thermal', x, y: G(x), r: w / 2, h: Math.min(top * 0.8, 75), w: r.thermal || 9 }); coins(x - 3, G(x) + q.range(30, 45), 8, 4, 6); }
  else if (mid === 'ribbon') { const len = q.range(110, 170), x = x0 + 5, ph = q.range(0, 6), amp = q.range(4, 9); add({ t: 'ribbon', x: x + len / 2, x0: x, x1: x + len, y: Math.max(my + 14, 30), amp, ph, r: 6.5 }); for (let i = 1; i < 7; i++) { const cx = x + len * i / 7; add({ t: 'coin', x: cx, y: Math.max(my + 14, 30) + amp * Math.sin((cx - x) / 28 + ph), r: 1.5, v: 1 }); } }
  // A falling line of coins that rewards diving out of the middle road.
  if ((mid === 'thermal' || mid === 'coins') && q.chance(0.55)) { const x = x0 + 58, y = Math.max(my + 8, G(x) + 22), n = q.int(4, 6); for (let i = 0; i < n; i++) add({ t: 'coin', x: x + i * 5.5, y: Math.max(y - i * i * 0.75, G(x + i * 5.5) + 4), r: 1.5, v: 1 }); }
  // High road: richer, harder to stay on.
  if (q.chance(0.5)) { const y = q.range(top * 0.6, top * 0.95), x = x0 + q.range(0, 40); if (q.chance(0.7)) coins(x, y, 42, q.int(6, 8), q.range(-5, 9), q.chance(0.55)); else add({ t: 'fuel', x: x + 20, y, r: 2 }); }
  // Trouble.
  const far = clamp((x0 - r.x0) / (r.len * 0.35), 0.35, 1);
  if (r.i || run.lit || x0 > 200) for (let j = 0; j < 2; j++) if (q.chance(r.danger * far * (j ? 0.45 : 1))) {
    const kind = q.weighted(r.hazards), x = x0 + q.range(20, CHUNK - 5), g = G(x);
    if (kind === 'geese') { const y = g + q.range(14, 50), n = q.int(3, 5); for (let i = 0; i < n; i++) add({ t: 'hazard', kind, x: x + i * 4, y: y + Math.abs(i - (n >> 1)) * -1.8, r: 1.5, vx: -4 }); }
    else if (kind === 'kite') { const y = g + q.range(18, 42); add({ t: 'hazard', kind, x, y, r: 2.6, sway: 4, ph: q.range(0, 6), g }); }
    else if (kind === 'pillar') { const h = q.range(16, 36); add({ t: 'hazard', kind, x, y: g + h / 2, r: 3, h, g, tall: true }); add({ t: 'big', x: x + 2, y: g + h + 5, r: 2.2, v: 8 }); }
    else if (kind === 'storm') { const y = g + q.range(34, 62); add({ t: 'hazard', kind, x, y, r: 6.5, ph: q.range(0, 3) }); }
    else if (kind === 'ice') { const y = g + q.range(12, 55); add({ t: 'hazard', kind, x, y, r: 2.6, sway: 3, ph: q.range(0, 6) }); }
    else if (kind === 'rock') { const y = g + q.range(14, 60); add({ t: 'hazard', kind, x, y, r: q.range(3, 4.6), sway: 9, ph: q.range(0, 6) }); }
    else if (kind === 'meteor') { add({ t: 'hazard', kind, x: x + 30, y: g + q.range(60, 95), r: 2.2, vx: -9, vy: -8, trigger: true, g }); }
  }
}

/** Let go with the pull between these for a perfect launch. */
export const SWEET = [0.93, 1.12];
export function createRun({ theme, stats, seed = 1, from = 0, lit = 0, keeps = [], longFlight = false, tail = 0, learning = false }) {
  const R = route(theme), startX = from ? R[from].x0 + 4 : 4, y = groundAt(theme, startX) + (theme.padHeight || 5);
  const run = { theme, S: stats, seed, from, lit, longFlight, startX, startY: y, tail, t: 0, air: 0, state: 'aim', obj: [], oid: 0, gid: 0, next: Math.floor(startX / CHUNK), ev: [],
    c: { x: startX, y, vx: 0, vy: 0, th: 0.5, fuel: stats.tank, speed: 0, dizzy: 0, puff: 0, g: 0 },
    aim: 0.55, pull: 0, pulling: false, fill: learning ? 1.25 : 0.75, // seconds to pull right back: slower until launches go well
    money: 0, by: { distance: 0, coins: 0, tricks: 0, landing: 0 }, maxX: startX, region: from,
    st: { coins: 0, gates: 0, bestChain: 0, skim: 0, close: 0, skips: 0, hits: 0, smashed: 0, top: 0, fast: 0, thermals: 0, dryX: 0, soft: 0, beacons: 0, keeps: 0, dive: 0 },
    chain: 0, skimT: 0, springs: stats.springs, rams: stats.rams, slack: stats.chainSlack, safe: 0, ground: 0, bounces: 0 };
  for (const r of R) (r.keeps || []).forEach((k, i) => { const id = `${r.id}${i}`; if (!keeps.includes(id)) { const x = r.x0 + k.at * r.len; run.obj.push({ t: 'keep', id: ++run.oid, key: id, x, y: groundAt(theme, x) + k.y, r: 2.8 }); } });
  extend(run);
  return run;
}
function extend(run) {
  const edge = Math.floor((run.c.x + 420) / CHUNK);
  while (run.next <= edge) fill(run, run.next++);
  if (run.obj.length > 150) run.obj = run.obj.filter((o) => (o.x1 || o.x) > run.c.x - 90);
}
const pay = (run, kind, n, x) => { const v = n * regionAt(run.theme, x ?? run.c.x).mult * run.S.income; run.money += v; run.by[kind] += v; return v; };

export function launch(run) {
  if (run.state !== 'aim') return; const p = run.pull, perfect = p >= SWEET[0] && p <= SWEET[1], k = perfect ? 1.1 : 0.45 + 0.55 * Math.min(1, p), v = run.S.launch * k, c = run.c;
  c.vx = Math.cos(run.aim) * v; c.vy = Math.sin(run.aim) * v; c.th = run.aim; run.state = 'fly'; run.perfect = perfect; c.speed = v;
  run.ev.push({ e: 'launch', perfect, power: k });
}

/** Advance one step. input: {pitch, burn, pull}. Read run.ev afterwards and empty it. */
export function step(run, input, dt) {
  const { theme, S, c } = run; run.t += dt;
  if (run.state === 'aim') {
    if (input.aim != null) run.aim = clamp(input.aim, -0.1, 1.25); else run.aim = clamp(run.aim + input.pitch * dt * 1.2, -0.1, 1.25);
    if (input.pull) { run.pulling = true; run.pull = Math.min(1.6, run.pull + dt / run.fill); } else if (run.pulling) launch(run);
    c.th = run.aim; const d = Math.min(1, run.pull) * 3.2; c.x = run.startX - Math.cos(run.aim) * d; c.y = run.startY - Math.sin(run.aim) * d * 0.8;
    return;
  }
  if (run.state === 'done') return;
  const reg = regionAt(theme, c.x);
  // The air around the craft.
  const env = { resist: (reg.resist || 1) * (reg.i === run.lit ? 1 - run.tail : 1), wx: 0, wy: 0, rho: (reg.rho || 1) * (1 - 0.75 * smooth(reg.ceil, reg.ceil * 1.7, c.y)), g: reg.g || 9.8, ax: 0, ay: 0 };
  if (run.air < (S.carry || 0)) env.resist *= 0.2; // the launcher's throw carries you before the air bites
  if (c.y > reg.ceil * 1.1) env.ay -= (c.y - reg.ceil * 1.1) * 0.25;
  let inThermal = false, inRibbon = false;
  for (const o of run.obj) {
    if (o.t === 'thermal') { const d = Math.abs(c.x - o.x); if (d < o.r && c.y < o.y + o.h) { env.wy += o.w * S.thermal * (1 - (d / o.r) ** 2 * 0.6) * (1 - smooth(o.y + o.h * 0.75, o.y + o.h, c.y)); inThermal = true; if (!o.used) { o.used = 1; run.st.thermals++; run.ev.push({ e: 'thermal' }); } } }
    else if (o.t === 'ribbon' && c.x > o.x0 && c.x < o.x1) { const ry = o.y + o.amp * Math.sin((c.x - o.x0) / 28 + o.ph); if (Math.abs(c.y - ry) < o.r) { env.ax += 15 / (1 + Math.max(0, c.vx - 30) / 25); env.ay += 7 + (ry - c.y) * 0.8; inRibbon = true; if (!o.used) { o.used = 1; run.ev.push({ e: 'ribbon' }); } } }
  }
  run.inThermal = inThermal; run.inRibbon = inRibbon;
  const h0 = groundAt(theme, c.x), alt = c.y - h0, fuel0 = c.fuel;
  if (run.ground > 0) { env.rho *= 0.8; }
  stepFlight(c, input, S, env, dt);
  if (c.burning && !run.burned) { run.burned = true; run.st.dryX = c.x - run.startX; }
  if (!run.burned) run.st.dryX = c.x - run.startX;
  run.st.top = Math.max(run.st.top, alt); run.st.fast = Math.max(run.st.fast, c.speed);
  // Gadgets that refill the tank.
  let refill = 0;
  if (S.sail && alt > reg.ceil * 0.5) refill += S.sail;
  if (S.whirl && c.vy < -7 && c.speed > 18) refill += S.whirl * clamp(-c.vy / 20, 0.4, 1.4);
  const skimming = run.ground <= 0 && alt < 6.5 && alt > 0.8 && c.speed > 13 && !(run.air < 1);
  if (skimming) { run.st.skim += dt; run.skimT += dt; pay(run, 'tricks', dt * 5 * Math.min(2.2, 1 + run.skimT * 0.3)); if (S.scoop) refill += S.scoop; if (!run.skimOn && run.skimT > 0.35) { run.skimOn = true; run.ev.push({ e: 'skim' }); } } else if (run.skimT > 0 && alt > 9) { run.skimT = 0; run.skimOn = false; }
  run.skimming = skimming;
  if (refill) c.fuel = Math.min(S.tank, c.fuel + refill * dt); run.refilling = refill > 0 && c.fuel < S.tank;
  // Distance pays, but only new ground in this flight.
  if (c.x > run.maxX) { pay(run, 'distance', (c.x - run.maxX) * 0.06); run.maxX = c.x; }
  run.air += dt; run.safe -= dt;
  touchObjects(run, dt);
  // Beacon.
  const now = regionAt(theme, c.x);
  if (now.i > run.region) { const b = run.region; run.region = now.i; crossBeacon(run, b); }
  const last = theme.regions.length - 1, end = route(theme)[last].x1; if (c.x >= end && run.region === last && !run.final) { run.final = true; crossBeacon(run, last); }
  touchGround(run, dt, input);
  extend(run);
}
function crossBeacon(run, b) {
  const fresh = b >= run.lit, c = run.c; if (fresh) { run.lit = b + 1; run.st.beacons++; }
  c.fuel = Math.min(run.S.tank, c.fuel + run.S.tank * (fresh ? 1 : 0.25)); const s = Math.max(1, (c.speed + (fresh ? 9 : 3)) / Math.max(5, c.speed)); c.vx *= s; c.vy = Math.max(c.vy, 2);
  const v = fresh ? pay(run, 'tricks', 60) : pay(run, 'tricks', 8); run.ev.push({ e: 'beacon', i: b, fresh, v });
}
function hit(run, o) {
  const { c, S } = run; if (run.safe > 0) return;
  if (run.rams > 0) { run.rams--; run.st.smashed++; o.dead = 1; const v = pay(run, 'tricks', 18); run.ev.push({ e: 'smash', x: o.x, y: o.y, kind: o.kind, v }); c.vx *= 1.12; run.safe = 0.25; return; }
  const k = S.tough; c.vx *= k; c.vy = c.vy * k + (o.y > c.y ? -3 : 3); c.dizzy = 0.45; run.safe = 1; run.st.hits++; if (!o.tall && o.kind !== 'storm') o.dead = 1; run.ev.push({ e: 'hit', kind: o.kind, x: o.x, y: o.y });
}
function touchObjects(run, dt) {
  const { c, S, t } = run;
  for (const o of run.obj) {
    if (o.dead || o.got) continue;
    if (o.t === 'hazard') {
      if (o.trigger) { if (o.x - c.x < 95) o.trigger = false; else continue; }
      if (o.vx) o.x += o.vx * dt; if (o.vy) { o.y += o.vy * dt; if (o.y < o.g) { o.dead = 1; continue; } }
      if (o.sway) { o.y0 ??= o.y; o.y = o.y0 + o.sway * Math.sin(t * 1.1 + o.ph); }
    }
    const dx = o.x - c.x; if (dx > 14 || dx < -24) continue; const dy = o.y - c.y, d = Math.hypot(dx, dy);
    if (o.t === 'coin' || o.t === 'big') {
      const reach = o.r + S.reach; if (S.magnet && d < S.magnet) { o.x -= dx * Math.min(1, dt * 9); o.y -= dy * Math.min(1, dt * 9); }
      if (d < reach) { o.got = 1; run.st.coins += o.v; const v = pay(run, 'coins', o.v * 1.3); run.ev.push({ e: o.t, x: o.x, y: o.y, v }); }
    } else if (o.t === 'fuel') { if (d < o.r + S.reach) { o.got = 1; c.fuel = Math.min(S.tank, c.fuel + 0.35 + S.tank * 0.12); run.ev.push({ e: 'fuel', x: o.x, y: o.y }); } }
    else if (o.t === 'keep') { if (d < o.r + 2.4) { o.got = 1; run.st.keeps++; const v = pay(run, 'tricks', 40); run.ev.push({ e: 'keep', key: o.key, x: o.x, y: o.y, v }); } }
    else if (o.t === 'gate') {
      if (dx < 0 && !o.done) { o.done = 1; if (Math.abs(dy) < o.r + 0.8 + S.gateR) { run.chain++; run.st.gates++; run.st.bestChain = Math.max(run.st.bestChain, run.chain); const n = Math.min(run.chain, 10), push = (2.6 + 0.3 * n) * S.gatePush, s = 1 + push / Math.max(12, c.speed); c.vx *= s; c.vy *= s; c.fuel = Math.min(S.tank, c.fuel + 0.012 * S.tank + 0.03); const v = pay(run, 'tricks', 2 + 0.5 * n); o.hit = 1; run.ev.push({ e: 'gate', n: run.chain, x: o.x, y: o.y, v }); }
        else if (run.slack > 0 && run.chain) { run.slack--; run.ev.push({ e: 'slack' }); } else if (run.chain) { if (run.chain > 1) run.ev.push({ e: 'chainend', n: run.chain }); run.chain = 0; } }
    } else if (o.t === 'hazard') {
      const e = o.tall ? Math.hypot(dx, Math.max(0, Math.abs(dy) - o.h / 2)) : d, R = o.r + 1.1;
      if (o.kind === 'storm') { const ph = (t + o.ph) % 2.6; o.warn = ph > 1.5; o.flash = ph < 0.35; if (e < R + (o.flash ? 5 : -1.5) && (o.flash || e < R - 1.5)) hit(run, o); }
      else if (e < R) hit(run, o);
      if (!o.dead && !o.near && e < R + 3.6 && run.safe <= 0) o.near = 1;
      if (o.near === 1 && dx < -2 && run.safe <= 0) { o.near = 2; run.st.close++; const v = pay(run, 'tricks', 5 * S.closePay); if (S.bell) { const s = 1 + S.bell / Math.max(12, c.speed); c.vx *= s; c.vy *= s; c.fuel = Math.min(S.tank, c.fuel + 0.13 * S.tank); } run.ev.push({ e: 'close', v }); }
    }
  }
}
function touchGround(run, dt, input) {
  const { theme, c, S } = run, h = groundAt(theme, c.x) + 0.9;
  if (c.y > h) { if (c.y > h + 0.5) run.ground = 0; run.slowT = 0; return; }
  const slope = Math.atan((groundAt(theme, c.x + 1.5) - groundAt(theme, c.x - 1.5)) / 3), tx = Math.cos(slope), ty = Math.sin(slope), nx = -ty, ny = tx;
  const vn = -(c.vx * nx + c.vy * ny), vt = c.vx * tx + c.vy * ty; c.y = h;
  const wet = isWater(theme, c.x), cloud = regionAt(theme, c.x).ground.soft; run.chain = 0;
  if (vn > 0) {
    if (run.springs > 0 && vn > 2.5) { run.springs--; const up = Math.max(12, vn * 0.95); c.vx = tx * vt * 0.99 + nx * up + 3; c.vy = ty * vt * 0.99 + ny * up; run.ev.push({ e: 'spring', left: run.springs }); run.safe = 0.3; return; }
    if (wet && vt > 13 && vn < vt * 0.5) { const up = Math.max(5, vn * 0.62); c.vx = tx * vt * 0.87 + nx * up; c.vy = ty * vt * 0.87 + ny * up; run.st.skips++; const v = pay(run, 'tricks', 4 + run.st.skips); run.ev.push({ e: 'skip', n: run.st.skips, v, x: c.x }); return; }
    const softLimit = cloud ? 9 : 5.5;
    if (vn > softLimit && run.bounces < 5) { run.bounces++; const f = cloud ? 0.88 : 0.7, b = cloud ? 0.6 : 0.36; c.vx = tx * vt * f + nx * vn * b; c.vy = ty * vt * f + ny * vn * b; run.ev.push({ e: 'thud', power: clamp(vn / 25, 0.15, 1), x: c.x, wet }); if (vn > 11) run.rough = true; c.dizzy = 0.2; }
    else { if (!run.ground) { run.ev.push({ e: 'touch', x: c.x, wet, vn }); } c.vx = tx * vt; c.vy = ty * vt; }
  }
  run.ground += dt;
  const fr = wet ? 13 : S.slide, s = Math.hypot(c.vx, c.vy), k = Math.max(0, 1 - fr * dt / Math.max(0.1, s)); c.vx *= k; c.vy *= k; c.th += clamp(slope + 0.03 - c.th, -4 * dt, 4 * dt) * (input.pitch > 0.3 && s > 14 ? 0 : 1);
  if (s < 5.5 && !(c.fuel > 0.05 && input.burn)) { run.slowT = (run.slowT || 0) + dt; if (run.slowT > 0.18) finish(run); } else run.slowT = 0;
}
export function finish(run, quit) {
  if (run.state === 'done') return; run.state = 'done';
  if (!run.rough && !quit && run.air > 3) { run.st.soft = 1; const v = run.money * 0.12; run.money += v; run.by.landing += v; }
  run.dist = Math.max(0, run.maxX - run.startX); run.ev.push({ e: 'done', soft: run.st.soft });
}
