// Looks at aiming, flying and the workshop on several screens: node tools/sizes.mjs [WxH,...]
import { chromium } from 'playwright'; import { spawn } from 'node:child_process';
const port = String(8900 + Math.floor(Math.random() * 90)), srv = spawn(process.execPath, ['tools/serve.js', port]); await new Promise((r) => setTimeout(r, 700));
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
try { for (const [w, h, t] of (process.argv[2] || '812x375,1024x600,390x844,768x1024').split(',').map((x) => [...x.split('x').map(Number), x.split('x')[0] !== '1024' && x.split('x')[0] !== '1366'])) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: !!t, isMobile: !!t }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.__glider?.state === 'title');
  await p.evaluate(() => { const s = __glider.save; s.seen.intro = 1; s.runs = 1; s.money = 90; __glider.begin(); }); await p.waitForFunction(() => __glider.state === 'fly'); await p.waitForTimeout(700); await p.screenshot({ path: `test-shots/z${w}-aim.png` });
  await p.evaluate(() => { __glider.run.t = 0; __glider.bot('normal'); }); await p.waitForFunction(() => __glider.state === 'fly'); await p.waitForTimeout(1500); await p.screenshot({ path: `test-shots/z${w}-fly.png` });
  await p.waitForFunction(() => __glider.state === 'shop', null, { timeout: 25000 }).catch(() => console.log('no shop', w)); await p.waitForTimeout(900); await p.screenshot({ path: `test-shots/z${w}-shop.png` }); await p.close();
} } finally { await b.close(); srv.kill(); }
