// The workshop: prices, what is for sale, small jobs and the save file. Theme-free.
import { rng, hash } from './rng.js';
import { finish } from './run.js';

const nice = (n) => { const m = n < 100 ? 1 : n < 1000 ? 5 : n < 10000 ? 50 : 500; return Math.round(n / m) * m; };
export function newSave(theme) {
  const s = { v: 1, money: 0, stage: 1, lv: {}, wing: theme.wings[0].id, rocket: theme.rockets[0].id, trail: theme.trails[0].id, gad: {}, slots: [], lit: 0, from: 0, keeps: [], badges: [], jobs: [], jobN: 0, chip: 0, thrift: 0, tries: 0, runs: 0, air: 0, total: 0, best: 0, bestLong: 0, won: false, seen: {}, seed: (Math.random() * 1e9) | 0, set: { vol: 0.7, music: 0.6, mute: false, shake: 1, calm: false, mouse: true } };
  for (const t of theme.tracks) s.lv[t.id] = 0;
  topUpJobs(theme, s); return s;
}
// Two quiet helpers, both shown to the player. Thrift: when a flight leaves you unable to buy anything, prices drop 24% a flight until you do.
// Tailwind: after ten flights without reaching the next beacon, the air there gets a little easier each time.
const off = (s) => Math.pow(0.76, s.thrift || 0);
export const tailwind = (s) => Math.min(0.4, 0.03 * Math.max(0, (s.tries || 0) - 10));
export const cap = (theme, s) => s.stage * theme.perStage;
export const trackCost = (theme, s, id) => nice(theme.tracks.find((t) => t.id === id).cost * Math.pow(theme.growth, s.lv[id]) * off(s));
export const gadgetCost = (theme, s, id) => nice(theme.gadgets.find((g) => g.id === id).cost * Math.pow(theme.gadgetGrowth, s.gad[id] || 0) * off(s));
/** Once most of the craft is as good as it gets, neighbours chip in: the next craft costs 12% less after every flight. */
export const craftCost = (theme, s) => nice(theme.craft[s.stage].cost * Math.pow(0.88, s.chip || 0) * off(s));
export const chipping = (theme, s) => !!theme.craft[s.stage] && theme.tracks.filter((t) => s.lv[t.id] >= cap(theme, s)).length >= 5;
/** Everything in the shop with its price and whether it can be bought now. */
export function offers(theme, s) {
  const out = [], slots = theme.slotsAt(s.stage);
  for (const t of theme.tracks) { const l = s.lv[t.id]; if (l < cap(theme, s)) out.push({ kind: 'track', id: t.id, cost: trackCost(theme, s, t.id) }); }
  const next = theme.craft[s.stage]; if (next) out.push({ kind: 'craft', id: next.id, cost: craftCost(theme, s) });
  if (slots) for (const g of theme.gadgets) if (s.lit >= g.lit && (s.gad[g.id] || 0) < 3) out.push({ kind: 'gadget', id: g.id, cost: gadgetCost(theme, s, g.id) });
  return out;
}
export function buy(theme, s, kind, id) {
  const o = offers(theme, s).find((x) => x.kind === kind && x.id === id); if (!o || s.money < o.cost) return false;
  s.money -= o.cost; s.thrift = 0;
  if (kind === 'track') s.lv[id]++;
  else if (kind === 'craft') { s.stage = id; s.chip = 0; }
  else { s.gad[id] = (s.gad[id] || 0) + 1; if (!s.slots.includes(id) && s.slots.length < theme.slotsAt(s.stage)) s.slots.push(id); }
  return true;
}
export function fit(theme, s, id) {
  if (s.slots.includes(id)) s.slots = s.slots.filter((x) => x !== id);
  else if (s.gad[id]) { s.slots.push(id); while (s.slots.length > theme.slotsAt(s.stage)) s.slots.shift(); }
}
export function topUpJobs(theme, s) {
  while (s.jobs.length < 3) {
    const q = rng(hash(s.seed, s.jobN++, 5)), p = s.lit + s.stage - 1, pool = theme.jobs.filter((j) => !s.jobs.some((a) => a.id === j.id) && j.id !== s.lastJob), j = q.pick(pool);
    const unit = Math.min(...theme.tracks.map((t) => trackCost(theme, s, t.id)));
    s.jobs.push({ id: j.id, n: j.n(p), pay: nice(unit * theme.jobPay * q.range(0.85, 1.25) + 4) });
  }
}
/** Bank a finished flight. Returns what to show on the summary. */
export function bank(theme, s, run) {
  finish(run, true); const out = { by: { ...run.by }, money: Math.round(run.money), dist: run.dist, jobs: [], badges: [], lit: [], best: run.dist > (run.longFlight ? s.bestLong : s.best) };
  if (run.lit > s.lit) s.tries = 0; else if (run.region >= s.lit - 1 && !run.longFlight && run.from === s.lit) s.tries++;
  s.runs++; s.air += run.air; s.total += run.dist;
  if (run.longFlight) s.bestLong = Math.max(s.bestLong, run.dist); else s.best = Math.max(s.best, run.dist);
  for (let i = s.lit; i < run.lit; i++) out.lit.push(i);
  if (run.lit > s.lit) { s.lit = run.lit; s.from = Math.min(run.lit, theme.regions.length - 1); }
  for (const o of run.obj) if (o.t === 'keep' && o.got && !s.keeps.includes(o.key)) s.keeps.push(o.key);
  for (const k of run.found || []) if (!s.keeps.includes(k)) s.keeps.push(k);
  if (chipping(theme, s) && s.money + run.money < craftCost(theme, s)) { s.chip = (s.chip || 0) + 1; out.chip = true; }
  let extra = 0;
  s.jobs = s.jobs.filter((j) => { const d = theme.jobs.find((x) => x.id === j.id); if (d.get(run) >= j.n) { extra += j.pay; out.jobs.push({ ...j, text: d.text(j.n) }); s.lastJob = j.id; return false; } return true; });
  topUpJobs(theme, s);
  out.jobMoney = extra; out.total = out.money + extra; s.money += out.total;
  const left = offers(theme, s); if (left.length && !left.some((o) => o.cost <= s.money)) { s.thrift++; out.thrift = true; }
  for (const b of theme.badges) if (!s.badges.includes(b.id) && b.test(run, s)) { s.badges.push(b.id); out.badges.push(b); }
  if (s.lit >= theme.regions.length && !s.won) { s.won = true; out.won = true; }
  return out;
}
/** Accepts any older or damaged save and returns a usable one. */
export function repair(theme, raw) {
  const s = newSave(theme); if (!raw || typeof raw !== 'object') return s;
  const num = (v, d, lo = 0, hi = 1e12) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
  for (const k of ['money', 'runs', 'air', 'total', 'best', 'bestLong', 'jobN', 'chip', 'thrift', 'tries']) s[k] = num(raw[k], s[k]);
  s.stage = Math.round(num(raw.stage, 1, 1, theme.craft.length)); s.lit = Math.round(num(raw.lit, 0, 0, theme.regions.length)); s.from = Math.round(num(raw.from, 0, 0, Math.min(s.lit, theme.regions.length - 1))); s.seed = num(raw.seed, s.seed) | 0; s.won = !!raw.won;
  for (const t of theme.tracks) s.lv[t.id] = Math.round(num(raw.lv?.[t.id], 0, 0, s.stage * theme.perStage));
  for (const g of theme.gadgets) { const n = Math.round(num(raw.gad?.[g.id], 0, 0, 3)); if (n) s.gad[g.id] = n; }
  const known = (list, id, stage) => list.find((x) => x.id === id && (x.stage || 0) <= stage)?.id;
  s.wing = known(theme.wings, raw.wing, s.stage) || s.wing; s.rocket = known(theme.rockets, raw.rocket, s.stage) || s.rocket;
  s.slots = (Array.isArray(raw.slots) ? raw.slots : []).filter((id, i, a) => s.gad[id] && a.indexOf(id) === i).slice(0, theme.slotsAt(s.stage));
  const keys = theme.regions.flatMap((r) => (r.keeps || []).map((_, i) => r.id + i));
  s.keeps = (Array.isArray(raw.keeps) ? raw.keeps : []).filter((k, i, a) => keys.includes(k) && a.indexOf(k) === i);
  s.badges = (Array.isArray(raw.badges) ? raw.badges : []).filter((k, i, a) => theme.badges.some((b) => b.id === k) && a.indexOf(k) === i);
  s.trail = theme.trails.find((t) => t.id === raw.trail && (!t.badge || s.badges.includes(t.badge)))?.id || s.trail;
  if (raw.seen && typeof raw.seen === 'object') for (const k of Object.keys(raw.seen).slice(0, 100)) s.seen[k] = 1;
  s.jobs = (Array.isArray(raw.jobs) ? raw.jobs : []).filter((j) => theme.jobs.some((d) => d.id === j?.id) && Number.isFinite(j.n) && Number.isFinite(j.pay)).slice(0, 3).map((j) => ({ id: j.id, n: j.n, pay: Math.min(j.pay, 1e6) })); topUpJobs(theme, s);
  const set = raw.set || {}; for (const k of ['vol', 'music', 'shake']) s.set[k] = num(set[k], s.set[k], 0, 1); for (const k of ['mute', 'calm', 'mouse']) if (typeof set[k] === 'boolean') s.set[k] = set[k];
  return s;
}
