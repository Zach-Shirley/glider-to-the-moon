// Early, late, decent and perfect launches with real page input: node tools/launch.mjs   (pictures go to test-shots)
import { chromium } from 'playwright'; import { spawn } from 'node:child_process'; import fs from 'node:fs';
const srv = spawn(process.execPath, ['tools/serve.js', 8908]); fs.mkdirSync('test-shots', { recursive: true }); await new Promise((r) => srv.stdout.once('data', r));
let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) bad++; }, PULL = { early: 0.3, decent: 0.78, perfect: 0.98, late: 1.45 };
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
try {
  for (const [w, h] of [[1366, 768], [390, 844], [844, 390]]) for (const how of ['mouse', 'touch', 'keys']) {
    const touch = how === 'touch', ctx = await b.newContext({ viewport: { width: w, height: h }, ...(touch ? { hasTouch: true, isMobile: true } : {}) }), p = await ctx.newPage(), G = (f, a) => p.evaluate(f, a), until = (f, a) => p.waitForFunction(f, a, { timeout: 20000 }); p.on('pageerror', (e) => ok(false, 'page error ' + e.stack));
    const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const X = Math.round(w * 0.6), Y = Math.round(h * 0.5), hold = async () => { if (how === 'mouse') { await p.mouse.move(X, Y); await p.mouse.down(); } else if (touch) await T('touchStart', X, Y); else await p.keyboard.down('Space'); }, drop = () => (how === 'mouse' ? p.mouse.up() : touch ? T('touchEnd') : p.keyboard.up('Space'));
    await p.goto('http://localhost:8908/'); await until(() => window.__glider?.state === 'title');
    const fly = async (kind) => {
      await G(() => { const s = __glider.save; s.seen.intro = 1; s.runs = 0; return __glider.begin(); }); await until(() => __glider.state === 'fly' && __glider.run.state === 'aim'); await p.waitForTimeout(80);
      // Hold through the real input, but stop the pull exactly where this launch should let go, so a busy PC can't change the case.
      await G((v) => { const r = __glider.run; let q = 0; Object.defineProperty(r, 'pull', { get: () => q, set: (n) => { q = Math.min(n, v); }, configurable: true }); }, PULL[kind]);
      await hold(); await until((v) => __glider.run.pull >= v - 0.001, PULL[kind]); await drop(); await until(() => __glider.run.state !== 'aim'); await p.waitForTimeout(330);
      return G(() => ({ tip: __glider.view.pops.filter((q) => q.tip).map((q) => q.text.replace('\n', ' / ')).join(), praise: __glider.view.pops.some((q) => /Perfect/.test(q.text)), hint: document.querySelector('#hint').classList.contains('on'), seen: Object.keys(__glider.save.seen).filter((k) => /launch/.test(k)).length }));
    };
    const at = `${w}x${h} ${how}`, res = {}; for (const k of ['early', 'late', 'decent', 'perfect']) { res[k] = await fly(k); await p.screenshot({ path: `test-shots/launch-${w}x${h}-${how}-${k}.png` }); }
    ok(/early/.test(res.early.tip) && !res.early.praise && !res.early.hint, `${at}: early says so (${res.early.tip})`); ok(/too long/.test(res.late.tip) && !res.late.praise && !res.late.hint, `${at}: late says so (${res.late.tip})`);
    ok(!res.decent.tip && !res.decent.praise, `${at}: decent says nothing`); ok(!res.perfect.tip && res.perfect.praise, `${at}: perfect is praised only`);
    if (w === 1366) { await fly('perfect'); const c = await fly('perfect'), d = await fly('early'); ok(res.perfect.seen === 1 && c.seen === 3 && !d.tip, `${at}: after three good launches the message stops`); await G(() => localStorage.setItem('glider-to-the-moon:v1', JSON.stringify(__glider.save))); await p.reload(); await until(() => window.__glider?.state === 'title'); ok(!(await fly('early')).tip, `${at}: and stays stopped after a reload`); }
    await ctx.close();
  }
} catch (e) { console.log('FAIL', e.message.split('\n')[0]); bad++; } finally { await b.close(); srv.kill(); }
process.exit(bad ? 1 : 0);
