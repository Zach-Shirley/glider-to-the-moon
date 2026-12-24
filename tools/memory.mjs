// How many megabytes of pictures are held through the whole game: node tools/memory.mjs
import { chromium } from 'playwright'; import { spawn } from 'node:child_process';
const port = 8700 + Math.floor(Math.random() * 90), srv = spawn(process.execPath, ['tools/serve.js', port]); await new Promise((r) => setTimeout(r, 700));
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] }); let most = 0;
try { const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); p.on('pageerror', (e) => console.log('FAIL', e.message)); const mb = async (n) => { await p.waitForTimeout(900); const m = await p.evaluate(() => __glider.held()); most = Math.max(most, m); console.log(n, Math.round(m)); };
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__glider?.state === 'title');
  for (let i = 0; i < 7; i++) { await p.evaluate((i) => { const s = __glider.save; s.seen.intro = 1; s.runs = 9; s.stage = Math.min(5, i + 1); s.lit = s.from = i; s.money = 1e5; return __glider.toShop(); }, i); for (const t of ['fit', 'up']) { await p.click(`[data-tab=${t}]`); await p.waitForTimeout(250); } await mb(`workshop ${i + 1}`); await p.evaluate(() => __glider.begin()); await mb(`flight   ${i + 1}`); }
  p.evaluate(() => __glider.ending()); for (let k = 0; k < 5; k++) { await p.waitForTimeout(5000); await mb('ending'); }
  console.log(most < 200 ? 'ok   most held:' : 'FAIL most held:', Math.round(most), 'MB');
} finally { await b.close(); srv.kill(); }
