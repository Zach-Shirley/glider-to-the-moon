// Leaving the window or full screen pauses a flight: node tools/pause.mjs [touch]
import { chromium } from 'playwright'; import { spawn } from 'node:child_process';
const touch = process.argv[2] === 'touch', port = touch ? 8906 : 8905, srv = spawn(process.execPath, ['tools/serve.js', port]); await new Promise((r) => srv.stdout.once('data', r));
let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) bad++; };
const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
try {
  const ctx = await b.newContext(touch ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 } }), p = await ctx.newPage(); p.on('pageerror', (e) => ok(false, 'page error ' + e.stack));
  const G = (f, a) => p.evaluate(f, a), until = (f) => p.waitForFunction(f, null, { timeout: 15000 }), state = () => G(() => __glider.state), wait = (ms) => p.waitForTimeout(ms), press = (s) => (touch ? p.tap(s) : p.click(s));
  const cdp = await ctx.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const leave = () => G(() => dispatchEvent(new Event('blur'))), at = () => G(() => [__glider.run.t, __glider.run.c.x, __glider.run.pull]);
  const still = async (m) => { ok(await state() === 'pause' && await p.locator('#modal [data-m=end]').isVisible(), m + ' pauses'); const a = await at(); await wait(400); ok(String(a) === String(await at()), m + ': nothing moves while paused'); };
  const back = async (m) => { const a = await at(); await press('#modal [data-m=close]'); await wait(300); ok(await state() === 'fly' && (await at())[0] > a[0] && await p.locator('#modal').isHidden(), m + ': one press resumes'); };
  const painted = () => G(() => { const c = document.querySelector('#c'), d = c.getContext('2d').getImageData(c.width >> 1, 0, 1, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2] > 0; return n / c.height > 0.95; });
  await p.goto(`http://localhost:${port}/`); await until(() => window.__glider?.state === 'title'); await leave(); ok(await state() === 'title', 'the title screen is left alone');
  await G(() => { const s = __glider.save; s.seen.intro = 1; s.runs = 5; s.lv.wings = 6; return __glider.begin(); }); await until(() => __glider.state === 'fly');
  const hold = async () => { if (touch) await T('touchStart', 120, 500); else { await p.mouse.move(760, 330); await p.mouse.down(); } }, drop = () => (touch ? T('touchEnd') : p.mouse.up());
  await hold(); await wait(250); await leave(); await still('leaving while aiming'); await drop(); await back('aiming'); ok(await G(() => __glider.run.state === 'aim'), 'coming back does not launch by itself');
  await hold(); await until(() => __glider.run.pull > 0.98); await drop(); await until(() => __glider.run.state === 'fly'); await wait(300);
  if (!touch) { await p.mouse.down(); await wait(100); } await leave(); await still('leaving in the air'); if (!touch) await p.mouse.up(); ok(await G(() => !__glider.input.down && !__glider.input.touch && !__glider.input.burnT), 'no button is left held'); await back('in the air'); ok(await G(() => getComputedStyle(document.querySelector('#c')).cursor !== 'none' && !document.pointerLockElement), 'the pointer stays visible and free');
  if (!touch) {
    await G(() => { __glider.run.c.y += 60; }); await p.keyboard.press('Escape'); await press('#modal [data-m=full]'); await until(() => document.fullscreenElement); await wait(300); ok(await state() === 'pause' && await painted(), 'going full screen keeps the pause and the picture'); await back('full screen');
    await G(() => document.exitFullscreen()); await until(() => !document.fullscreenElement); await wait(300); await still('leaving full screen'); ok(await painted(), 'the picture is still there after the size change');
    await p.setViewportSize({ width: 1024, height: 600 }); await wait(200); ok(await painted(), 'and after resizing the window'); await p.screenshot({ path: 'test-shots/pause.png' });
    await p.focus('#modal [data-m=close]'); await p.keyboard.press('Space'); await wait(200); ok(await state() === 'fly', 'Space on Keep flying resumes'); ok(!(await G(() => __glider.input.keys.size)), 'and does not fire the rocket');
    // the real thing: another tab takes the focus
    await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false }); await wait(200); if (await state() === 'pause') await back('focus test'); const q = await ctx.newPage(); await q.bringToFront(); await wait(500); ok(await state() === 'pause' && await G(() => !document.hasFocus() && !document.hidden), 'a real loss of focus pauses while the page is still visible'); await q.close(); await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  }
  await G(() => { document.hasFocus = () => false; const m = document.querySelector('#modal'); if (!m.hidden) m.querySelector('[data-m=close]').click(); return __glider.toShop().then(() => __glider.begin()); }); ok(await state() === 'pause', 'leaving while a flight loads starts it paused');
} catch (e) { console.log('FAIL', e.message.split('\n')[0]); bad++; } finally { await b.close(); srv.kill(); }
process.exit(bad ? 1 : 0);
