// Loads pictures when they are first needed. Missing ones simply stay blank.
const store = new Map();
export function img(name) { let i = store.get(name); if (!i) { i = new Image(); i.ok = false; i.done = new Promise((r) => { i.onload = () => { i.ok = true; r(true); }; i.onerror = () => r(false); }); i.src = `art/${name}.webp`; store.set(name, i); } return i; }
export const need = (names) => Promise.all(names.map((n) => img(n).done));
export const LAYERS = ['sky', 'far', 'mid', 'near', 'ground', 'edge', 'cloud0', 'cloud1', 'cloud2', 'd_treeA', 'd_treeB', 'd_bush', 'd_poplar'];
export const regionArt = (id) => LAYERS.map((n) => `${id}/${n}`);
export const THINGS = ['coin', 'big', 'fuel', 'gate', 'goose0', 'goose1', 'kite', 'storm', 'ice', 'rock', 'meteor', 'pillar_canyon', 'pillar_peaks', 'keep', 'flower'].map((n) => 'things/' + n);
export const anchors = { nozzle: {}, scarf: {}, nose: {} };
export const loadAnchors = () => fetch('art/craft.json').then((r) => r.json()).then((j) => Object.assign(anchors, j)).catch(() => {});
/** Frees every picture not named here, by exact name or by the start of its name. */
export function keepOnly(starts) { for (const k of store.keys()) if (!starts.some((s) => k.startsWith(s))) store.delete(k); }
/** Megabytes of pictures held, once unpacked. */
export const held = () => [...store.values()].reduce((n, i) => n + i.naturalWidth * i.naturalHeight * 4 / 1e6, 0);
