// Stacks the painted parts into one craft picture, according to what the player owns.
import { img, need, anchors } from './assets.js';
import { clamp } from '../engine/rng.js';
export const PPM = 62.5;
const tier = (s, id) => clamp(s.lv[id] - (s.stage - 1) * 3, 0, 3);
export function partsOf(s) {
  const n = s.stage, wing = Math.min(3, 1 + tier(s, 'wings')), pow = tier(s, 'rocket') + tier(s, 'fuel'), eng = clamp(1 + Math.round(pow / 2.5), 1, 3), tail = Math.min(3, 1 + tier(s, 'tail')), body = tier(s, 'body') >= 2 ? 2 : 1;
  const a = `craft/s${n}_`, grow = (id) => 1 + 0.035 * tier(s, id);
  return { engine: `s${n}_engine_${s.rocket}_${eng}`, body: `s${n}_body_${body}`, list: [
    { f: `${a}farwing_${s.wing}_${wing}`, k: grow('wings') }, { f: `${a}tail_${tail}`, k: 1 }, { f: `${a}engine_${s.rocket}_${eng}`, k: 1 }, { f: `${a}body_${body}`, k: 1 }, { f: `${a}nearwing_${s.wing}_${wing}`, k: grow('wings') }, ...s.slots.map((g) => ({ f: `craft/g_${g}`, k: 1 }))] };
}
export async function buildCraft(s) {
  const p = partsOf(s); await need(p.list.map((x) => x.f)); const c = document.createElement('canvas'); c.width = 640; c.height = 400; const g = c.getContext('2d');
  for (const x of p.list) { const i = img(x.f); if (i.ok) g.drawImage(i, 320 - 320 * x.k, 200 - 200 * x.k, 640 * x.k, 400 * x.k); }
  return { pic: c, nozzle: anchors.nozzle?.[p.engine] || [[-330, 10]], scarf: anchors.scarf?.[p.body] || [-20, -80], nose: anchors.nose?.['s' + s.stage] || [300, 10], key: p.list.map((x) => x.f + x.k).join() };
}
const boxes = new Map();
/** Crops a painted part to its own outline and draws it to fill a small canvas. */
export async function thumb(cv, files) {
  const list = Array.isArray(files) ? files : [files]; await need(list); const key = list.join(), g = cv.getContext('2d'); const first = img(list[0]); if (!list.some((f) => img(f).ok)) return false;
  const W = (list.map(img).find((i) => i.ok)).naturalWidth, H = (list.map(img).find((i) => i.ok)).naturalHeight;
  let b = boxes.get(key); const t = document.createElement('canvas'); t.width = W; t.height = H; const tg = t.getContext('2d', { willReadFrequently: true }); for (const f of list) if (img(f).ok) tg.drawImage(img(f), 0, 0);
  if (!b) { const d = tg.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } b = [x0, y0, Math.max(4, x1 - x0 + 2), Math.max(4, y1 - y0 + 2)]; boxes.set(key, b); }
  const k = Math.min(cv.width * 0.92 / b[2], cv.height * 0.9 / b[3]); g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = 'high'; g.drawImage(t, b[0], b[1], b[2], b[3], (cv.width - b[2] * k) / 2, (cv.height - b[3] * k) / 2, b[2] * k, b[3] * k); return true;
}
