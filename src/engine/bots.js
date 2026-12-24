// Three pretend players: careless, normal and skilled. They only use what a person can see.
import { rng, clamp } from './rng.js';
import { groundAt, regionAt } from './run.js';
import { offers, buy, fit } from './economy.js';

export const STYLES = {
  careless: { react: 0.55, noise: 0.42, see: 45, plan: false, launch: 0.35, waste: 0.75, dodge: 0.15, idle: 28 },
  normal: { react: 0.3, noise: 0.16, see: 65, plan: true, launch: 0.12, waste: 0.2, dodge: 0.6, idle: 24 },
  skilled: { react: 0.14, noise: 0.05, see: 85, plan: true, launch: 0.03, waste: 0, dodge: 0.95, idle: 20 },
};
export function pilot(run, style, seed) {
  const P = STYLES[style], q = rng(seed), out = { pitch: 0, burn: false, pull: true }; let wait = 0, target = 0, hold = q.range(0.75, 0.75) * (1 + (q() - 0.5) * P.launch * 4), aim = 0.62 + (q() - 0.5) * P.launch * 2;
  return (dt) => {
    const { c, S } = run;
    if (run.state === 'aim') { out.aim = aim; out.pull = run.t < Math.max(0.2, hold); return out; }
    out.aim = null; out.pull = false; if ((wait -= dt) > 0) return out; wait = P.react * q.range(0.7, 1.3);
    const g = groundAt(run.theme, c.x), alt = c.y - g, sp = c.speed, reg = regionAt(run.theme, c.x);
    // Pick something worth reaching.
    let best = null, bs = 0;
    for (const o of run.obj) { if (o.got || o.dead || o.done) continue; const dx = o.x - c.x; if (dx < 6 || dx > P.see) continue; let val = { coin: 1, big: 5, fuel: 6, gate: 4, keep: 12, thermal: alt < 40 ? 7 : 2, ribbon: 5 }[o.t]; if (!val) continue; const ty = o.t === 'thermal' ? Math.max(c.y, o.y + 12) : o.t === 'ribbon' ? o.y : o.y, dy = ty - c.y, climb = dy / dx; if (climb > 0.7 || climb < -1.2 || (dy > 0 && sp * sp / 19 < dy + 4 && c.fuel < 0.3)) continue; const sc = val / (6 + Math.hypot(dx, dy * 1.6)); if (sc > bs) { bs = sc; best = { dx, dy }; } }
    // Efficient glide speed: dive when slow, climb when fast.
    const ideal = 21 + S.launch * 0.12; let want;
    if (style === 'careless') want = best && q.chance(0.5) ? Math.atan2(best.dy, best.dx) * 1.3 : q.range(-0.3, 0.55);
    else { want = clamp((sp - ideal) * 0.035 - 0.08, -0.45, 0.6); if (best && sp > 13) want = clamp(Math.atan2(best.dy, best.dx), -0.7, 0.6); }
    if (sp < 12 && alt > 12 && style !== 'careless') want = -0.4;
    if (alt < 8 + Math.max(0, -c.vy) * 0.7 && !(S.scoop && alt > 3 && c.vy > -3)) want = Math.max(want, sp > 14 ? 0.25 : 0.1);
    // Dodge what is ahead.
    if (q.chance(P.dodge)) for (const o of run.obj) if (o.t === 'hazard' && !o.dead) { const dx = o.x - c.x; if (dx > 0 && dx < 38) { const py = c.y + Math.tan(want) * dx, dy = o.y - py, R = (o.tall ? o.h / 2 : o.r) + 3.5; if (Math.abs(dy) < R) { want += (o.tall || dy < 0 ? 1 : -1) * (alt < 14 && dy >= 0 ? -1 : 1) * 0.45; break; } } }
    target = want + (q() - 0.5) * 2 * P.noise;
    out.pitch = clamp((target + 0.05) / (target > 0 ? 1.03 : 1), -1, 1);
    const need = (sp < ideal * 0.9 && alt < 45) || (alt < 10 && sp < ideal * 1.3) || (best && best.dy > 6 && sp < ideal * 1.3);
    out.burn = c.fuel > 0.02 && (q.chance(P.waste) || need) && c.th > -0.35; if (S.burst && c.held) out.burn = false;
    return out;
  };
}
/** Buys the way that player would. Returns the number of things bought. */
export function shop(theme, s, style, q) {
  let n = 0; for (let guard = 0; guard < 60; guard++) {
    const O = offers(theme, s), can = O.filter((o) => o.cost <= s.money); if (!can.length) break; let pick;
    const craft = O.find((o) => o.kind === 'craft'), tracks = O.filter((o) => o.kind === 'track');
    if (style === 'careless') pick = q.pick(can);
    else {
      if (craft && craft.cost <= s.money) pick = craft;
      else { if (craft && s.money > craft.cost * 0.6 && tracks.length < 5) break; const w = { launch: 1.1, wings: 1.15, body: 1.15, rocket: 1.1, fuel: 1.2, tail: 0.75, cargo: style === 'skilled' ? 1.3 : 0.95 }; pick = can.map((o) => ({ o, v: o.kind === 'track' ? w[o.id] / o.cost : o.kind === 'gadget' ? (s.gad[o.id] ? 1.1 : 1.6) / o.cost * (['springs', 'scoop', 'chain', 'magnet', 'sail'].includes(o.id) ? 1.3 : 0.9) : 9 })).sort((a, b) => b.v - a.v)[0].o; }
    }
    buy(theme, s, pick.kind, pick.id); n++;
  }
  // Fit the newest gadgets; mixed taste in wings.
  const own = theme.gadgets.filter((g) => s.gad[g.id]).map((g) => g.id), k = theme.slotsAt(s.stage); if (own.length > k && s.runs % 5 === 0) { s.slots = []; while (s.slots.length < k) { const id = q.pick(own); if (!s.slots.includes(id)) fit(theme, s, id); } }
  if (s.stage > 1 && s.runs % 7 === 0) s.wing = q.pick(theme.wings.filter((w) => w.stage <= s.stage)).id;
  if (s.stage > 2 && s.runs % 9 === 0) s.rocket = q.pick(theme.rockets).id;
  return n;
}
