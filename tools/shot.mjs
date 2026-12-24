// Quick looks at the real game: node tools/shot.mjs name[,name] [desk|phone]   Starts its own server.
import { chromium } from 'playwright'; import { spawn } from 'node:child_process'; import fs from 'node:fs';
const want = (process.argv[2] || 'title').split(','), dev = process.argv[3] || 'desk', port = 8400 + Math.floor(Math.random() * 500), srv = spawn(process.execPath, ['tools/serve.js', port]); fs.mkdirSync('test-shots', { recursive: true }); await new Promise((r) => srv.stdout.once('data', r));
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
try {
  const p = await b.newPage(dev === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1366, height: 768 } }); p.on('pageerror', (e) => console.log('ERR', e.stack)); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) console.log('CON', m.text()); });
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__glider?.state === 'title'); const G = (f, a) => p.evaluate(f, a), snap = (n) => p.screenshot({ path: `test-shots/${dev}-${n}.png` });
  const setup = (stage, from) => G(([stage, from]) => { const s = __glider.save, n = stage * 3 - 1; s.runs = 20; s.seen.intro = 1; s.stage = stage; s.lit = from; s.from = from; for (const k in s.lv) s.lv[k] = Math.max(0, n - 1); s.gad = { magnet: 2, chain: 1 }; s.slots = stage > 3 ? ['magnet', 'chain'] : stage > 1 ? ['magnet'] : []; s.money = 400 * stage ** 3; s.set.mute = true; document.querySelector('#title').hidden = true; }, [stage, from]);
  for (const n of want) {
    if (n === 'title') await snap(n);
    else if (/^r\d/.test(n)) { const i = +n[1], sec = +(n.split('@')[1] || 9); await setup(Math.min(5, i + 1), i); await G(() => __glider.begin()); await p.waitForFunction(() => __glider.state === 'fly'); await p.waitForTimeout(500); if (n.includes('a')) { await snap(n); continue; } await G((s) => { __glider.bot('skilled'); __glider.skip(s); }, sec); await p.waitForTimeout(900); await snap(n.replace('@', '-')); await G(() => { __glider.bot(null); }); }
    else if (/^s\d/.test(n)) { await setup(+n[1], +n[1] - 1); if (n[2] === 'f') await G(() => { __glider.shop.tab = 'fit'; }); if (n[2] === 'l') await G(() => { __glider.shop.tab = 'album'; }); await G(() => __glider.toShop()); await p.waitForTimeout(1100); await snap(n); }
    else if (n === 'end') { await setup(5, 6); await G(() => __glider.ending()); await p.waitForTimeout(9000); await snap('end1'); await p.waitForTimeout(12000); await snap('end2'); }
  }
} finally { await b.close(); srv.kill(); }
