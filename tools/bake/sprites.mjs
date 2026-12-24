// Brush-paints the small things and the 3D-rendered parts: node tools/bake/sprites.mjs [things|raw] [name prefix,...]
// Raw pictures come from .tmp/raw (made by tools/bake/blender) and finished ones go to art/craft, art/props, art/hangar.
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path';
const what = process.argv[2] || 'things', only = process.argv[3]?.split(',');
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.setContent('<body></body>');
for (const f of ['painter.js', 'scenes.js', 'things.js']) await p.addScriptTag({ path: path.join('tools/bake', f) });
const save = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); }, t0 = Date.now(); let n = 0;
if (what === 'things') for (const k of await p.evaluate(() => Object.keys(THINGS))) { if (only && !only.some((o) => k.startsWith(o))) continue; save(`art/things/${k}.webp`, await p.evaluate((k) => paintThing(k).canvas.toDataURL('image/webp', 0.9), k)); n++; }
else for (const f of fs.readdirSync('.tmp/raw').filter((f) => f.endsWith('.png') && !/^(preview|sheet|test)/.test(f))) {
  const k = f.slice(0, -4), dir = /^hangar/.test(k) ? 'hangar' : /^(s\d|g|launch)_/.test(k) ? 'craft' : 'props', out = `art/${dir}/${k}.webp`; if (only && !only.some((o) => k.startsWith(o))) continue; if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(`.tmp/raw/${f}`).mtimeMs && !only) continue;
  const src = 'data:image/png;base64,' + fs.readFileSync(`.tmp/raw/${f}`).toString('base64');
  save(out, await p.evaluate(async ([src, dir]) => { const im = new Image(); im.src = src; await im.decode(); const g = cv(im.width, im.height); g.filter = 'saturate(1.12) contrast(1.05)'; g.drawImage(im, 0, 0); g.filter = 'none';
    const o = paint(g, { seed: 5, sizes: dir === 'hangar' ? [16, 7, 4] : dir === 'craft' ? [9, 5, 3] : [9, 5, 3], jitter: 0.045, detail: dir === 'craft' ? 13 : 16, grain: 4 }); // a little of the crisp drawing shows through, so rivets and stitching survive
    o.globalAlpha = 0.35; o.globalCompositeOperation = 'source-atop'; o.drawImage(im, 0, 0); o.globalAlpha = 1; const k = dir === 'craft' ? 0.625 : dir === 'hangar' ? 0.8 : 1, s = cv(Math.round(im.width * k), Math.round(im.height * k)); s.imageSmoothingQuality = 'high'; s.drawImage(o.canvas, 0, 0, s.canvas.width, s.canvas.height); return s.canvas.toDataURL('image/webp', 0.88); }, [src, dir])); n++; }
console.log(what, n, 'painted in', ((Date.now() - t0) / 1000).toFixed(1) + 's'); await b.close();
