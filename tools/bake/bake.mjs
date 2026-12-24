// node tools/bake/bake.mjs orchard[,lakes...] [sky,far...]   Paints landscapes into art/<region>/
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path';
const ids = (process.argv[2] || 'orchard,lakes,canyon,storm,peaks,islands,moon').split(','), only = process.argv[3]?.split(',');
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.setContent('<body></body>'); for (const f of ['painter.js', 'scenes.js']) await p.addScriptTag({ path: path.join('tools/bake', f) });
for (const id of ids) { fs.mkdirSync(`art/${id}`, { recursive: true }); const t0 = Date.now(), names = await p.evaluate((id) => Object.keys(JOBS(id)), id);
  for (const n of names) { if (only && !only.some((o) => n.startsWith(o))) continue; const d = await p.evaluate(([id, n]) => JOBS(id)[n]().canvas.toDataURL('image/webp', n === 'sky' ? 0.86 : 0.88), [id, n]); fs.writeFileSync(`art/${id}/${n}.webp`, Buffer.from(d.split(',')[1], 'base64')); }
  console.log(id, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
await b.close();
