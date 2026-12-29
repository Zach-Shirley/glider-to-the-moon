// Ties it together: title, flight, workshop, story, saving.
import { theme } from '../theme/data.js';
import { INTRO, LIT, KEEPS, ENDING, HINTS, TIPS } from '../theme/story.js';
import { createRun, step, finish, route, regionAt, groundAt } from '../engine/run.js';
import { newSave, bank, repair, tailwind } from '../engine/economy.js';
import { hash } from '../engine/rng.js';
import { pilot } from '../engine/bots.js';
import { View } from './view.js'; import { Input } from './input.js'; import { Workshop } from './workshop.js'; import { buildCraft } from './craft.js'; import { THINGS, img, loadAnchors, need, regionArt, held } from './assets.js'; import * as A from './audio.js';
const $ = (s) => document.querySelector(s), KEY = theme.id + ':v1', money = (n) => Math.floor(n).toLocaleString('en-US');
let save = load(), run, craft, state = 'load', acc = 0, last = 0, bot = null, endT = 0, hintKey = '', toastT = 0, prev = null, slow = 0, story = null;
if (!save.runs && matchMedia('(prefers-reduced-motion: reduce)').matches) Object.assign(save.set, { calm: true, shake: 0 }); // follow the computer's own setting for new players
function load() { let raw = null; try { raw = JSON.parse(localStorage.getItem(KEY)); } catch {} return repair(theme, raw); }
function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} }
const view = new View($('#c')), input = new Input($('#c'), $('#bBurn'), $('#stick'));
const shop = new Workshop($('#shop'), { save: () => save, theme, changed: store, craft: (c) => { craft = c; }, fly: (long) => begin(long), menu: () => menu() });
theme.regions.forEach((r, i) => { r.i = i; });
const coarse = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('touch');
const fade = (on) => new Promise((r) => { $('#fade').classList.toggle('off', !on); setTimeout(r, on ? 200 : 0); });
function newRun(from, long) { view.parts = []; view.pops = []; view.scarf = []; view.trail = save.trail; view.set = save.set; return createRun({ theme, stats: theme.compile(save), seed: hash(save.seed, save.runs + 1), from, lit: save.lit, keeps: save.keeps, longFlight: long, tail: long ? 0 : tailwind(save), learning: !save.seen.launch3 }); }
async function begin(long) {
  if (state === 'busy') return; state = 'busy'; A.start(); A.play('click'); await fade(true); shop.close(); $('#title').hidden = true; const from = long ? 0 : save.from; run = newRun(from, long); await view.prepare(theme, from, save.stage); craft = await buildCraft(save); img('craft/launch_' + save.stage); view.follow(run, 0, true); prev = null; acc = 0; endT = 0; state = 'fly'; input.clear(); input.on = true; $('#hud').hidden = false; $('#bBurn').hidden = !(coarse || input.kind === 'touch'); hintKey = null; A.scene(from, true); if (run.tail && from === save.lit) toast('A tailwind today', 'The air ahead is easier than it was.', 2.6); await fade(false); if (!document.hasFocus()) pause(); // left while it was loading
}
async function toShop(result) {
  if (state === 'busy') return; state = 'busy'; input.on = false; input.clear(); A.air(0, false, true); await fade(true); $('#hud').hidden = true; if (result) await need([`hangar/hangar_${save.stage}`]); shop.long = shop.long && result && run?.longFlight; shop.open(result); state = 'shop'; A.scene(save.from, false); await fade(false);
  if (result?.won) return ending(); if (result?.lit.length) { const i = result.lit[result.lit.length - 1]; card({ scene: theme.regions[i].id, title: LIT[i].title, text: LIT[i].text, ok: 'Back to work' }); }
}
function land() { const b = bank(theme, save, run); store(); toShop(b); }
// ---- words over the scene ----
function toast(t, small = '', secs = 2) { const e = $('#toast'); e.innerHTML = ''; e.append(t); if (small) { const s = document.createElement('small'); s.textContent = small; e.append(s); } e.classList.add('on'); toastT = secs; }
function hint(k) { const key = k && k + input.kind; if (key === hintKey) return; hintKey = key; const e = $('#hint'); e.classList.toggle('on', !!k); if (k) e.textContent = HINTS[k][input.kind] || HINTS[k].all; }
const c0 = () => run.c.fuel;
// One message at a time: the steering hint waits until advice about the launch has been read.
function hints() { if (bot) return hint(''); if (save.runs > 3) return hint(run.state === 'aim' && !run.pulling && run.t > 5 ? 'aim' : ''); if (run.state === 'aim') return hint('aim'); if (run.tip && run.air < 1.8) return hint(''); if (run.air < (run.tip ? 4.4 : 2.6)) return hint('steer'); if (!run.burned && c0() > 0.05 && run.air < 14) return hint('burn'); hint(''); }
// The launch is best at a pull of 0.93 to 1.12. Well outside that, say what went wrong, until three launches have gone well.
function launchTip(c) {
  const p = run.pull, seen = save.seen, k = p < 0.7 ? 'early' : p > 1.35 ? 'late' : ''; if (seen.launch3) return;
  if (k) { run.tip = k; view.pop(c.x, c.y, TIPS[k], '#ffd9a8', 25, { on: c }); } else if (p >= 0.85 && p <= 1.2) seen[seen.launch2 ? 'launch3' : seen.launch1 ? 'launch2' : 'launch1'] = 1;
}
// ---- what happened in the last step ----
function events() {
  const c = run.c, P = view.pop.bind(view);
  for (const e of run.ev) {
    if (e.e === 'coin') { view.burst(e.x, e.y, 3, ['#ffcf57', '#fff1b0'], 6, 0.22); A.play('coin'); } else if (e.e === 'big') { view.burst(e.x, e.y, 12, ['#ffcf57', '#ff9a4c', '#fffbe0'], 11, 0.35); P(e.x, e.y, '+' + money(e.v), '#ffe07a', 22); A.play('big'); view.jolt(0.12); }
    else if (e.e === 'gate') { view.burst(e.x, e.y, 9 + e.n, ['#fff1dc', '#f7b0a4', '#ffd36b', '#a9c05c'], 10, 0.32, { sway: 1 }); if (e.n > 1) P(e.x, e.y + 4, `${e.n} gates in a row`, '#ffe9b0', 17 + Math.min(8, e.n)); A.play('gate', e.n); view.jolt(0.1); }
    else if (e.e === 'fuel') { view.burst(e.x, e.y, 9, ['#ff8a4c', '#ffd25a'], 9, 0.35); P(e.x, e.y, 'Fuel', '#ffb07a'); A.play('fuel'); } else if (e.e === 'hit') { view.burst(c.x, c.y, 14, ['#fff1dc', '#b8a08e', '#e2503a'], 13, 0.45); view.jolt(0.55); slow = 0.07; A.play('hit'); }
    else if (e.e === 'smash') { view.burst(e.x, e.y, 20, ['#ffcf57', '#c98a72', '#fff1dc'], 16, 0.5); P(e.x, e.y, 'Smash! +' + money(e.v), '#ffd36b', 20); view.jolt(0.45); slow = 0.05; A.play('hit'); A.play('big'); } else if (e.e === 'close') { P(c.x, c.y + 4, 'Close call! +' + money(e.v), '#ffc3a8', 18); A.play('close'); } else if (e.e === 'skip') { view.burst(e.x, groundAt(theme, e.x), 14, ['#ffffff', '#a9e0d6', '#ffd58c'], 12, 0.4, { g: 16 }); P(c.x, c.y + 3, e.n > 1 ? `Skip ${e.n}!` : 'Skip!', '#dff8ee', 18); A.play('skip'); }
    else if (e.e === 'spring') { view.burst(c.x, c.y - 1, 12, ['#fff1dc', '#ffcf57'], 12, 0.35); P(c.x, c.y + 3, 'Boing', '#fff1c4', 21); A.play('spring'); view.jolt(0.2); } else if (e.e === 'thud') { view.burst(c.x, c.y - 0.8, 8 + 10 * e.power, ['#e6cfa8', '#fff1dc', '#a98a6a'], 6 + 10 * e.power, 0.5, { g: 8 }); view.jolt(0.2 + 0.5 * e.power); A.play('thud', e.power); } else if (e.e === 'touch') A.play('thud', 0.15);
    else if (e.e === 'skim') P(c.x, c.y + 3, 'Skimming', '#e5f0b4', 16); else if (e.e === 'thermal') P(c.x, c.y + 4, 'Warm air', '#fff0c0', 15); else if (e.e === 'ribbon') P(c.x, c.y + 4, 'Riding the lights', '#c8ffe0', 16); else if (e.e === 'slack') P(c.x, c.y + 4, 'Ribbon holds', '#ffe9b0', 15);
    else if (e.e === 'launch') { A.play('launch'); view.jolt(0.25); view.burst(c.x, c.y - 1, 10, ['#fff1dc', '#e6cfa8'], 9, 0.45); if (e.perfect) { P(c.x + 4, c.y + 4, 'Perfect launch!', '#fff1a8', 25); A.play('perfect'); } launchTip(c); }
    else if (e.e === 'beacon') { (view.litAt ||= {})[e.i] = view.t; if (e.fresh) { toast(`${theme.regions[e.i].name} beacon lit`, e.i < 6 ? `Now entering ${theme.regions[e.i + 1].name}` : 'All seven are burning', 3.4); A.play('beacon'); view.jolt(0.3); slow = 0.12; } else if (e.i < 6) toast(theme.regions[e.i + 1].name, '', 1.8); if (e.i < 6) { view.prepare(theme, e.i + 1); A.scene(e.i + 1, true); } }
    else if (e.e === 'keep') { const [id, n] = [e.key.slice(0, -1), +e.key.slice(-1)], k = KEEPS[id][n]; (run.found ||= []).push(e.key); view.burst(e.x, e.y, 20, ['#fff0b0', '#ffcf57', '#ffffff'], 10, 0.35); toast(k[0], k[1], 3.6); A.play('keep'); }
    else if (e.e === 'done') { endT = 0.55; if (e.soft) { P(c.x, c.y + 4, 'Soft landing', '#dff0a8', 22); A.play('perfect'); } }
  } run.ev.length = 0;
}
function hud() {
  const c = run.c, r = regionAt(theme, c.x), R = route(theme), S = run.S; $('#hMoney').textContent = money(run.money); const last = r.i === R.length - 1 && c.x > r.x1, t = Math.min(1, (c.x - r.x0) / r.len); $('#hPlace').textContent = last ? 'Beyond the last beacon' : r.name; $('#hFill').style.width = $('#hYou').style.left = (last ? 100 : Math.max(0, t * 100)) + '%'; $('#hLeft').textContent = last ? `${money(c.x - run.startX)} m` : `${money(Math.max(0, r.x1 - c.x))} m to ${r.i < run.lit ? 'the' : 'the dark'} beacon`;
  const f = c.fuel / S.tank; $('#hFuel').style.transform = `scaleX(${Math.max(0, f)})`; const F = $('.fuel'); F.classList.toggle('low', f < 0.15); F.classList.toggle('fill', !!run.refilling); $('#bBurn').style.setProperty('--f', f * 100 + '%'); $('#hSpeed').textContent = Math.round(c.speed * 4) + ' km/h'; $('#hAlt').textContent = Math.max(0, Math.round(c.y - groundAt(theme, c.x) - 1)) + ' m up';
}
const DT = 1 / 120;
function advance(dt) {
  if (slow > 0) { slow -= dt; dt *= 0.15; } acc = Math.min(acc + dt, 0.1);
  while (acc >= DT) { prev = { x: run.c.x, y: run.c.y, th: run.c.th, cx: view.cam.x }; const i = bot ? bot(DT) : input.read(run, view, DT); step(run, i, DT); acc -= DT; if (run.ev.length) events(); if (run.state === 'done') break; }
}
function frame(t) {
  requestAnimationFrame(frame); if (t - last < 12.4) return; let dt = Math.min(0.05, (t - last) / 1000); last = t; view.t += dt; if (toastT > 0 && (toastT -= dt) <= 0) $('#toast').classList.remove('on');
  if (state === 'fly') { advance(dt); hints(); show(dt); if (run.state === 'done' && (endT -= dt) <= 0) land(); } else if (state === 'title') { show(dt, true); } else if (state === 'end') endFrame(dt);
}
function show(dt, still) {
  const c = run.c, k = acc / DT, keep = [c.x, c.y, c.th]; if (prev && run.state === 'fly') { c.x = prev.x + (c.x - prev.x) * k; c.y = prev.y + (c.y - prev.y) * k; }
  view.follow(run, dt); if (run.state !== 'done') view.effects(run, craft, dt); else view.effects({ ...run, skimming: false, ground: 0 }, null, dt); view.draw(run, craft, { lit: run.lit, launcher: true, stage: save.stage }); [c.x, c.y, c.th] = keep; if (!still) { hud(); A.air(c.speed, c.burning, run.state !== 'fly'); }
}
// ---- cards, menu ----
let lastFocus = null;
function modal(html, on) { const m = $('#modal'); lastFocus = document.activeElement; m.hidden = false; m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; m.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) on(b.dataset.m, m); }; (m.querySelector('.big') || m.querySelector('button'))?.focus(); m.onkeydown = (e) => { if (e.key !== 'Tab') return; const f = [...m.querySelectorAll('button,input,textarea')], i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }; }
function shut() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; lastFocus?.isConnected && lastFocus.focus({ preventScroll: true }); }
const scenePic = (id) => `<div class="pic" style="background-image:url(art/${id}/near.webp),url(art/${id}/mid.webp),url(art/${id}/far.webp),url(art/${id}/sky.webp);background-size:auto 105%,auto 105%,auto 105%,cover;background-position:30% 100%,60% 100%,20% 100%,60% 75%"></div>`;
const card = ({ scene, title, text, ok }) => new Promise((r) => modal(`${scenePic(scene)}<div><h2>${title}</h2><p>${text}</p><button class="big" data-m="ok">${ok}</button></div>`, () => { A.play('click'); shut(); r(); }));
function menu(paused) {
  const s = save.set, row = (k, t) => `<label>${t}<input type="range" min="0" max="1" step="0.05" data-r="${k}" value="${s[k]}"></label>`, box = (k, t) => `<label>${t}<input type="checkbox" data-c="${k}" ${s[k] ? 'checked' : ''}></label>`;
  modal(`<div><h2>${paused ? 'Paused' : 'Menu'}</h2>${row('vol', 'Sound')}${row('music', 'Music')}${box('mute', 'Mute everything')}${row('shake', 'Screen shake')}${box('calm', 'Calmer effects, less flashing')}
    <div class="row" style="margin:14px 0"><button class="big" data-m="close">${paused ? 'Keep flying' : 'Done'}</button>${paused ? '<button class="quiet" data-m="end">End flight</button>' : ''}<button class="quiet" data-m="full">Full screen</button></div>
    <h3>Your save</h3><p style="font-size:16px;margin:6px 0">It lives in this browser. Copy it to keep a spare or move it.</p><textarea aria-label="Save text" spellcheck="false"></textarea><div class="row"><button class="quiet" data-m="copy">Show my save</button><button class="quiet" data-m="load">Load this text</button><button class="quiet" data-m="wipe">Start over</button></div><p id="mmsg" role="status" style="font-size:16px;margin:10px 0 0"></p>
    <p style="font-size:15px;color:var(--dim);margin:14px 0 0">Mouse: point and hold. Keys: up and down steer, space launches and burns. Touch: drag to steer, Rocket button to burn.</p></div>`, (a, m) => {
    const T = m.querySelector('textarea'), msg = (t) => { m.querySelector('#mmsg').textContent = t; }; A.play('click');
    if (a === 'close') { shut(); if (paused) resume(); } else if (a === 'end') { shut(); state = 'fly'; quit(); } else if (a === 'full') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => msg('This browser does not allow full screen.'));
    else if (a === 'copy') { T.value = btoa(JSON.stringify(save)); T.select(); navigator.clipboard?.writeText(T.value).then(() => msg('Copied.'), () => msg('Select the text and copy it.')); }
    else if (a === 'load') { try { const o = JSON.parse(atob(T.value.trim())); if (!o || !o.lv) throw 0; save = repair(theme, o); store(); shut(); state = 'shop'; toShop(); } catch { msg('That is not a save from this game. Paste the whole text and try again.'); } }
    else if (a === 'wipe') { if (m.dataset.sure) { const set = save.set; save = newSave(theme); save.set = set; store(); location.reload(); } else { m.dataset.sure = 1; msg('This deletes all progress. Press Start over again to do it.'); } } });
  $('#modal').dataset.sure = ''; $('#modal').oninput = (e) => { const d = e.target.dataset; if (d.r) s[d.r] = +e.target.value; else if (d.c) s[d.c] = e.target.checked; else return; A.apply(s); store(); muteIcon(); };
}
function pause() { if (state !== 'fly' || run.state === 'done') return; state = 'pause'; A.air(0, false, true); input.clear(); input.on = false; if (run.state === 'aim') { run.pull = 0; run.pulling = false; } menu(true); } function resume() { state = 'fly'; input.clear(); input.on = true; last = performance.now(); }
function resized() { view.resize(); if (state === 'pause') show(0, true); } // resizing wipes the canvas, and a paused flight is not redrawn by itself
function quit() { if (state !== 'fly' || run.state === 'done') return; if (run.state === 'aim') return toShop(); finish(run, true); events(); endT = 0; }
function muteIcon() { $('#bMute').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l6 5V4L8 9z" fill="currentColor"/>${save.set.mute ? '<path d="m17 9 5 6m0-6-5 6"/>' : '<path d="M17.5 8.5a5 5 0 0 1 0 7"/>'}</svg>`; $('#bMute').setAttribute('aria-label', save.set.mute ? 'Unmute' : 'Mute'); }
$('#bPause').onclick = pause; $('#bEnd').onclick = quit; $('#bMute').onclick = () => { save.set.mute = !save.set.mute; A.apply(save.set); store(); muteIcon(); };
addEventListener('keydown', (e) => { if (e.repeat) return; if (e.code === 'Escape' || e.code === 'KeyP') { if (state === 'fly') pause(); else if (state === 'pause') { shut(); resume(); } else if (!$('#modal').hidden && $('#modal [data-m=close]')) shut(); } else if (e.code === 'KeyM' && !/TEXTAREA/.test(e.target.tagName)) $('#bMute').click(); else if (e.code === 'KeyR' && state === 'fly') quit(); else if (e.code === 'Space' && state === 'shop' && $('#modal').hidden && !e.target.closest?.('button')) { e.preventDefault(); begin(shop.long && save.won); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); A.hush(true); } else A.hush(false); }); addEventListener('resize', resized); $('#c').addEventListener('contextlost', (e) => { e.preventDefault(); pause(); }); $('#c').addEventListener('contextrestored', resized);
// Pause when the player clicks away to another window or monitor, or leaves full screen (the button or F11).
addEventListener('blur', pause); document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) pause(); }); matchMedia('(display-mode: fullscreen)').addEventListener?.('change', (e) => { if (!e.matches) pause(); });
// ---- the ending: back along the lights with the Marigold ----
async function ending() {
  state = 'busy'; await fade(true); shop.close(); $('#hud').hidden = true; const R = route(theme); await view.prepare(theme, 5, save.stage); await need([...regionArt('moon'), ...regionArt('islands')]); await need(['props/ferry']); view.litAt = {};
  run = newRun(6); run.obj = []; run.state = 'fly'; run.lit = 7; run.c.x = R[6].x1 - 20; run.c.y = 60; story = { t: 0, line: -1 }; const e = document.createElement('div'); e.id = 'story'; e.setAttribute('role', 'status'); document.body.append(e); const b = document.createElement('button'); b.className = 'quiet'; b.textContent = 'Skip'; b.style.cssText = 'position:fixed;right:16px;top:16px'; b.onclick = () => { story.t = 99; }; document.body.append(b); story.e = e; story.b = b; A.scene(6, false); A.play('beacon'); state = 'end'; await fade(false);
}
function endFrame(dt) {
  const S = story, R = route(theme), T = 46; S.t += dt; const u = Math.min(1, Math.max(0, S.t - 5) / (T - 11)), end = R[6].x1 - 20, stops = [end, R[6].x0 + 900, R[5].x0 + 1200, R[4].x0 + 900, R[3].x0 + 900, R[2].x0 + 700, R[1].x0 + 600, 150], f = u * 7, i = Math.min(6, Math.floor(f)), q = f - i, w = Math.min(1, Math.max(0, (q - 0.86) / 0.14)), c = run.c; // drift slowly, then a soft cut to the next place
  $('#fade').classList.toggle('off', !(w > 0 && i < 6)); const base = stops[Math.min(7, i + (w > 0.95 ? 1 : 0))]; c.x = base - (w > 0.95 ? 0 : q * 150); c.y = 52 + Math.sin(S.t * 0.5) * 3; c.speed = 6; c.vx = -6; const r = regionAt(theme, c.x); if (S.r !== r.i) { S.r = r.i; view.prepare(theme, Math.max(0, r.i - 1)); A.scene(r.i, false); view.scarf = []; }
  view.follow(run, dt, true); view.cam.k = 0.5; view.set = { ...save.set, shake: 0 }; view.effects({ ...run, skimming: false }, null, dt); view.scarf = []; view.draw({ ...run, state: 'x' }, null, { lit: 7, still: true });
  const g = view.g, im = img('props/ferry'), k = view.cam.z / 32 * 1.25, bob = Math.sin(S.t * 0.8) * 4, x = view.w * 0.5 + Math.max(0, 7 - S.t) * 60, y = view.h * 0.42 + bob; if (im.ok) { view.glow(x, y, 26 * view.cam.z, '#ffce7a', 0.28); g.drawImage(im, x - im.naturalWidth * k / 2, y - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); }
  if (S.t > 14 && craft) { const z = view.cam.z / 62.5 * 0.9, X = x - Math.min(1, (S.t - 14) / 5) * view.w * 0.3 + (1 - Math.min(1, (S.t - 14) / 5)) * view.w * 0.7, Y = y + 60 - bob * 2; g.save(); g.translate(X, Y); g.scale(-1, 1); g.drawImage(craft.pic, -320 * z, -200 * z, 640 * z, 400 * z); g.restore(); }
  const n = Math.min(ENDING.length - 1, Math.floor(S.t / (T / ENDING.length))); if (n !== S.line) { S.line = n; S.e.textContent = ENDING[n]; if (n === 1) A.play('keep'); }
  if (S.t > T) { state = 'busy'; S.e.remove(); S.b.remove(); $('#fade').classList.remove('off'); setTimeout(async () => { state = 'shop'; await toShop(); shop.long = true; shop.site(); card({ scene: 'orchard', title: 'Home', text: 'There is one more thing to try. From the orchard to the moon in a single flight, no landing. Grandfather says it cannot be done. The Long Flight is on your list of launch sites, and there are still keepsakes and badges to find.', ok: 'We will see' }); }, 400); }
}
// ---- start ----
async function intro() { for (const p of INTRO) await card({ scene: p.scene, title: '', text: p.text, ok: p === INTRO[INTRO.length - 1] ? 'Start building' : 'Next' }); save.seen.intro = 1; store(); }
async function boot() {
  muteIcon(); A.apply(save.set); await Promise.all([loadAnchors(), need(THINGS), document.fonts?.load('700 20px "Averia Serif Libre"').catch(() => {})]); run = newRun(save.from); await view.prepare(theme, save.from, save.stage); craft = await buildCraft(save); view.follow(run, 0, true); state = 'title';
  const T = $('#title'), old = save.runs > 0; T.innerHTML = `<h1>Glider to the Moon</h1><p>Throw a homemade glider off a hill. Come back with coins. Build a better one.</p><div class="row"><button class="big" data-t="play">${old ? 'Continue' : 'Play'}</button><button class="quiet" data-t="menu">Menu</button></div>`; T.hidden = false; T.onclick = async (e) => { const b = e.target.closest('[data-t]'); if (!b) return; A.start(); if (b.dataset.t === 'menu') return menu(); T.hidden = true; if (!save.seen.intro) await intro(); old ? toShop() : begin(); }; $('#title .big').focus(); $('#fade').classList.add('off'); requestAnimationFrame(frame);
}
// Hooks for the browser tests: skip ahead, hand the controls to a pretend player, look inside.
window.__glider = { held, audio: A, get save() { return save; }, set save(s) { save = repair(theme, s); store(); }, get run() { return run; }, get state() { return state; }, theme, view, input, shop, begin, toShop, ending: () => { save.won = true; return ending(); }, bot: (style = 'normal') => { bot = style ? pilot(run, style, 5) : null; }, skip: (secs) => { for (let i = 0; i < secs * 120 && run.state !== 'done'; i++) { step(run, bot ? bot(DT) : { pitch: 0 }, DT); if (run.ev.length) events(); } view.follow(run, 0, true); }, draw: () => show(0.016) };
boot();
