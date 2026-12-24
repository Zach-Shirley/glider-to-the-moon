// The workshop screen: results of the flight, things to buy and fit, album, and where to launch from.
import { offers, buy, fit, cap, craftCost, chipping, gadgetCost, trackCost } from '../engine/economy.js';
import { buildCraft, thumb, partsOf } from './craft.js';
import { img } from './assets.js';
import { KEEPS } from '../theme/story.js';
import { play } from './audio.js';
const $ = (s, r = document) => r.querySelector(s), money = (n) => Math.floor(n).toLocaleString('en-US'), esc = (s) => String(s).replace(/[<&"]/g, (c) => ({ '<': '&lt;', '&': '&amp;', '"': '&quot;' }[c]));
// How far down the picture the craft reaches (0 to 1), so it can stand on something.
function lowest(c) { const w = 160, h = 200, o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; for (let y = h - 1; y > 0; y--) { let n = 0; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 120) n++; if (n > 2) return (y + 1) / h; } return 0.8; }
export class Workshop {
  constructor(el, api) { this.el = el; this.api = api; this.tab = 'up'; el.addEventListener('click', (e) => this.click(e)); }
  get s() { return this.api.save(); } get th() { return this.api.theme; }
  open(result) {
    this.res = result; this.shown = result ? this.s.money - result.total : this.s.money; const s = this.s; if (result) { this.tab = 'up'; }
    this.el.hidden = false; this.el.innerHTML = `<section id="res"></section><div id="benchbox"><canvas id="bench" aria-hidden="true"></canvas><div id="cname"></div></div><div id="go"><div id="site" role="group" aria-label="Launch from"></div><button class="big" data-a="fly">Fly</button></div>
      <aside id="side"><header><div id="cash" aria-live="polite"><i class="coin"></i><span></span></div><button class="quiet" data-a="menu">Menu</button></header><div id="tabs" role="tablist"><button role="tab" data-tab="up">Upgrades</button><button role="tab" data-tab="fit">Parts</button><button role="tab" data-tab="album">Album</button></div><div id="tab" role="tabpanel"></div></aside>`;
    this.backdrop(); this.results(); this.site(); this.draw(); this.pic(); if (matchMedia('(pointer:fine)').matches) $('[data-a=fly]').focus({ preventScroll: true }); this.running = true; this.last = performance.now(); requestAnimationFrame((t) => this.frame(t));
  }
  close() { this.running = false; this.el.hidden = true; this.el.innerHTML = ''; }
  // Put the room's table (at 50%, 71% of the picture) right under the craft, big enough to fill the space beside the panel.
  stand(x, y) { const st = this.el.style, key = `${Math.round(x)},${Math.round(y)},${innerWidth},${innerHeight},${this.room}`; if (key === this.stood) return; this.stood = key;
    if (!this.room) { st.backgroundSize = st.backgroundPosition = ''; return; }
    const side = $('#side').getBoundingClientRect(), W = side.left > 5 ? side.left : innerWidth, H = side.left > 5 ? innerHeight : side.top, k = Math.max(x / 960, (W - x) / 960, y / 767, (H - y) / 313) * 1.01; st.backgroundSize = `100% 100%,${1920 * k}px ${1080 * k}px`; st.backgroundPosition = `0 0,${x - 960 * k}px ${y - 767 * k}px`; }
  backdrop() { const n = `hangar/hangar_${this.s.stage}`, i = img(n); i.done.then((ok) => { this.room = ok ? this.s.stage : 0; this.el.style.backgroundImage = ok ? `linear-gradient(#2b142433,#2b142400 30%),url(art/${n}.webp)` : `url(art/${this.th.regions[Math.min(6, this.s.from)].id}/sky.webp)`; }); }
  results() {
    const r = this.res, s = this.s, d = this.th.jobs, job = (j, ok) => `<li class="${ok ? 'ok' : ''}"><span>${ok ? '✓ ' : ''}${esc(j.text || d.find((x) => x.id === j.id).text(j.n))}</span><b>+${money(j.pay)}</b></li>`, narrow = innerWidth <= innerHeight || innerWidth < 600 || innerHeight <= 700, by = r && { coins: Math.round(r.by.coins), tricks: Math.round(r.by.tricks), landing: Math.round(r.by.landing) }; if (by) by.distance = Math.max(0, r.total - r.jobMoney - by.coins - by.tricks - by.landing); // rows always add up to the total
    $('#res').innerHTML = (r ? `<div class="card"><div class="line"><h2>${money(r.dist)} m</h2><span class="sum">+${money(r.total)}</span></div><p class="parts">${[['Distance', by.distance], ['coins', by.coins], ['tricks', by.tricks], ['landing', by.landing], ['jobs', r.jobMoney]].filter((x) => x[1]).map((x) => x[0] + ' ' + money(x[1])).join(', ')}</p><div class="wide"><h2 class="w">${money(r.dist)} m${r.best ? ', your best yet' : ''}</h2><dl><dt>Distance</dt><dd>${money(by.distance)}</dd><dt>Coins</dt><dd>${money(by.coins)}</dd><dt>Gates, skims, close calls</dt><dd>${money(by.tricks)}</dd>${by.landing ? `<dt>Soft landing</dt><dd>${money(by.landing)}</dd>` : ''}${r.jobMoney ? `<dt>Small jobs</dt><dd>${money(r.jobMoney)}</dd>` : ''}<dt class="sum">Earned</dt><dd class="sum">${money(r.total)}</dd></dl></div></div>` : '') + `<div class="card" id="jobs"><h2>Small jobs</h2><ul>${(r?.jobs || []).map((j) => job(j, 1)).join('')}${s.jobs.map((j) => job(j)).join('')}</ul></div>`;
    $(narrow ? '.wide' : '.parts')?.remove(); if (!narrow) $('#res .line')?.remove(); this.narrow = narrow;
  }
  site() { const s = this.s, R = this.th.regions, n = Math.min(s.lit, R.length - 1), L = this.long && s.won; $('#site').innerHTML = `<button data-a="prev" aria-label="Earlier launch site" ${s.from > 0 || L ? '' : 'disabled'}>‹</button><span>${L ? 'The Long Flight' : R[s.from].name}<small>${L ? 'Orchard to moon, no landing' : s.from >= n ? (s.won ? 'fly on and on' : 'next beacon is dark') : 'beacon lit'}</small></span><button data-a="next" aria-label="Later launch site" ${s.from < n || (s.won && !L) ? '' : 'disabled'}>›</button>`; }
  rows() {
    const s = this.s, th = this.th, C = cap(th, s), n = s.stage, O = offers(th, s), can = (c) => s.money >= c, H = [];
    if (this.tab === 'up') {
      if (s.thrift) H.push('<p style="margin:0 4px 9px;color:var(--gold)">Gran turned up some spare parts. Everything is cheaper until you buy something.</p>');
      const nx = th.craft[s.stage]; if (nx) { const c = craftCost(th, s); H.push(`<button class="item next ${can(c) ? 'can' : ''}" data-buy="craft:${nx.id}" ${can(c) ? '' : 'aria-disabled="true"'}><canvas width="256" height="168" data-t="craft"></canvas><span><b>${nx.name}</b><small>${nx.line}</small><span class="cost">${can(c) ? 'Build it: ' : 'Costs '}${money(c)}</span>${can(c) ? '' : `<span class="bar" style="display:block"><i style="width:${Math.min(100, s.money / c * 100)}%"></i></span>`}${chipping(th, s) && !can(c) ? '<small>The village is chipping in: cheaper after every flight.</small>' : ''}</span></button>`); }
      for (const t of th.tracks) { const l = s.lv[t.id], full = l >= C, c = trackCost(th, s, t.id), low = Math.floor(l / 3) * 3, on = full ? 3 : l - low; H.push(`<button class="item ${full ? 'full' : can(c) ? 'can' : ''}" data-buy="track:${t.id}" ${full || !can(c) ? 'aria-disabled="true"' : ''}><canvas width="148" height="108" data-t="${t.id}"></canvas><span><b>${t.name}</b><small>${full ? (nx ? `As good as a ${th.craft[n - 1].name} gets` : 'Finished') : t.line}</small><span class="pips" aria-label="level ${l}">${[0, 1, 2].map((i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</span></span><span class="cost">${full ? 'Full' : money(c)}</span></button>`); }
      if (this.narrow) H.push(`<h3>Small jobs</h3><div class="keeps">${s.jobs.map((j) => `<div class="keep" style="grid-template-columns:1fr auto"><span>${esc(th.jobs.find((x) => x.id === j.id).text(j.n))}</span><b style="color:var(--gold)">+${money(j.pay)}</b></div>`).join('')}</div>`);
    } else if (this.tab === 'fit') {
      const slots = th.slotsAt(n); H.push(`<h3>Wings</h3>`); for (const w of th.wings) H.push(this.choice('wing', w, n)); H.push('<h3>Rocket</h3>'); for (const w of th.rockets) H.push(this.choice('rocket', w, n));
      H.push(`<h3>Gadgets ${slots ? `(${s.slots.length} of ${slots} fitted)` : ''}</h3>`); if (!slots) H.push('<p>Build the Canvas Racer, your next craft, to fit gadgets here.</p>');
      else for (const g of th.gadgets) { const l = s.gad[g.id] || 0; if (s.lit < g.lit) { H.push(`<div class="item full"><canvas width="148" height="108" data-t="g:${g.id}"></canvas><span><b>${g.name}</b><small>Light the ${th.regions[g.lit - 1].name} beacon</small></span></div>`); continue; } const c = gadgetCost(th, s, g.id), on = s.slots.includes(g.id);
        if (l) H.push(`<button class="item" data-fit="${g.id}" aria-pressed="${on}"><canvas width="148" height="108" data-t="g:${g.id}"></canvas><span><b>${g.name}</b><small>${g.line[l - 1]}</small></span><span class="cost">${on ? 'Fitted' : 'Fit'}</span></button>`);
        if (l < 3) H.push(`<button class="item ${can(c) ? 'can' : ''}" data-buy="gadget:${g.id}" ${can(c) ? '' : 'aria-disabled="true"'}>${l ? '<span></span>' : `<canvas width="148" height="108" data-t="g:${g.id}"></canvas>`}<span><b>${l ? 'Improve it' : g.name}</b><small>${g.line[l]}</small></span><span class="cost">${money(c)}</span></button>`); }
    } else {
      H.push(`<h3>Keepsakes, ${s.keeps.length} of 21</h3><div class="keeps">`); for (const r of th.regions) KEEPS[r.id].forEach(([a, b], i) => { if (r.i > s.lit) return; const got = s.keeps.includes(r.id + i); H.push(`<div class="keep ${got ? '' : 'no'}"><img src="art/things/keep.webp" alt="" width="44" height="42"><span>${got ? `<b>${esc(a)}</b><small>${esc(b)}</small>` : `<b>Not found yet</b><small>${r.name}, ${['about a quarter', 'about halfway', 'most of the way'][i]} along, ${r.keeps[i].y < 15 ? 'near the ground' : r.keeps[i].y < 50 ? 'at middle height' : 'high up'}</small>`}</span></div>`); }); H.push('</div>');
      H.push(`<h3>Badges, ${s.badges.length} of ${th.badges.length}</h3><div class="keeps">`); for (const b of th.badges) { const got = s.badges.includes(b.id); H.push(`<div class="keep ${got ? '' : 'no'}"><img src="art/things/big.webp" alt="" width="44" height="42"><span><b>${b.name}</b><small>${b.text}</small></span></div>`); } H.push('</div><h3>Rocket trail</h3>');
      for (const t of th.trails) { const ok = !t.badge || s.badges.includes(t.badge); H.push(`<button class="item" style="grid-template-columns:1fr auto" data-trail="${t.id}" aria-pressed="${s.trail === t.id}" ${ok ? '' : 'disabled'}><span><b>${t.name}</b>${ok ? '' : `<small>Earn the badge ${th.badges.find((b) => b.id === t.badge).name}</small>`}</span></button>`); }
      H.push(`<h3>So far</h3><p>${money(s.runs)} flights, ${money(s.total / 1000)} km, ${(s.air / 3600).toFixed(1)} hours in the air. Longest flight ${money(Math.max(s.best, s.bestLong))} m.${s.bestLong ? ` Longest Long Flight ${money(s.bestLong)} m.` : ''}</p>`);
    }
    return H.join('');
  }
  choice(k, w, n) { const s = this.s, ok = w.stage <= n; return `<button class="item" data-${k}="${w.id}" aria-pressed="${s[k] === w.id}" ${ok ? '' : 'disabled'}><canvas width="148" height="108" data-t="${k}:${w.id}"></canvas><span><b>${w.name}</b><small>${ok ? w.line : `Needs the ${this.th.craft[w.stage - 1].name}`}</small></span></button>`; }
  draw(bought) {
    const t = $('#tab', this.el), y = t.scrollTop; t.innerHTML = this.rows(); t.scrollTop = y; for (const b of this.el.querySelectorAll('[data-tab]')) { b.setAttribute('aria-selected', b.dataset.tab === this.tab); if (b.dataset.tab === 'fit') b.classList.toggle('dot', offers(this.th, this.s).some((o) => o.kind === 'gadget' && o.cost <= this.s.money)); }
    for (const c of t.querySelectorAll('canvas[data-t]')) this.thumbFor(c); if (bought) { const b = t.querySelector(`[data-buy="${bought}"]`); if (b) { b.classList.add('bought'); if (matchMedia('(pointer:fine)').matches) b.focus({ preventScroll: true }); } } $('#cname').textContent = this.th.craft[this.s.stage - 1].name; this.showCash();
  }
  thumbFor(c) {
    const s = this.s, k = c.dataset.t, n = s.stage, up = { ...s, lv: { ...s.lv, [k]: Math.min(cap(this.th, s), (s.lv[k] || 0) + 1) } }, P = partsOf(up).list, find = (q) => P.filter((x) => x.f.includes(q)).map((x) => x.f);
    if (k === 'craft') { const m = n + 1, f = { ...s, stage: m, lv: Object.fromEntries(Object.keys(s.lv).map((i) => [i, n * 3 + 2])), slots: [] }; thumb(c, partsOf(f).list.map((x) => x.f)); }
    else if (k === 'launch') thumb(c, `craft/launch_${n}`); else if (k === 'wings') thumb(c, find('wing')); else if (k === 'body') thumb(c, find('body')); else if (k === 'rocket') thumb(c, find('engine')); else if (k === 'tail') thumb(c, find('tail')); else if (k === 'fuel') thumb(c, `things/tank${Math.min(3, Math.ceil(n / 2))}`); else if (k === 'cargo') thumb(c, `things/basket${Math.min(3, Math.ceil(n / 2))}`);
    else if (k.startsWith('g:')) thumb(c, 'craft/g_' + k.slice(2)); else if (k.startsWith('wing:')) thumb(c, partsOf({ ...s, wing: k.slice(5) }).list.filter((x) => x.f.includes('wing')).map((x) => x.f)); else if (k.startsWith('rocket:')) thumb(c, partsOf({ ...s, rocket: k.slice(7) }).list.filter((x) => x.f.includes('engine')).map((x) => x.f));
  }
  async pic(pop) { this.craft = await buildCraft(this.s); this.api.craft(this.craft); this.foot = lowest(this.craft.pic); if (pop) this.popT = performance.now(); }
  showCash() { const e = $('#cash span', this.el); if (e) e.textContent = money(this.shown); }
  click(e) {
    const b = e.target.closest('button'); if (!b) return; if (e.detail > 0 && b.dataset.a !== 'fly' && b.dataset.a !== 'menu') setTimeout(() => $('#go [data-a=fly]', this.el)?.focus({ preventScroll: true })); // after a mouse click, space means Fly
    const s = this.s, d = b.dataset;
    if (d.tab) { this.tab = d.tab; play('click'); $('#tab').scrollTop = 0; this.draw(); }
    else if (d.buy) { const [k, i] = d.buy.split(':'), id = k === 'craft' ? +i : i; if (buy(this.th, s, k, id)) { this.shown = s.money; play(k === 'craft' ? 'craft' : 'buy'); this.api.changed(); if (k === 'craft') { this.backdrop(); this.sparks = 1; } this.draw(d.buy); this.pic(true); } else play('no'); }
    else if (d.fit) { fit(this.th, s, d.fit); play('click'); this.api.changed(); this.draw(); this.pic(); }
    else if (d.wing || d.rocket) { if (d.wing) s.wing = d.wing; else s.rocket = d.rocket; play('buy'); this.api.changed(); this.draw(); this.pic(true); }
    else if (d.trail) { s.trail = d.trail; play('click'); this.api.changed(); this.draw(); }
    else if (d.a === 'prev' || d.a === 'next') { const n = Math.min(s.lit, this.th.regions.length - 1); if (d.a === 'next') { if (s.from < n) s.from++; else this.long = true; } else if (this.long) this.long = false; else s.from = Math.max(0, s.from - 1); play('click'); this.api.changed(); this.site(); $(`#site [data-a=${d.a}]`)?.focus(); }
    else if (d.a === 'fly') this.api.fly(!!(this.long && s.won)); else if (d.a === 'menu') this.api.menu();
  }
  frame(t) {
    if (!this.running) return; const dt = Math.min(0.05, (t - this.last) / 1000); this.last = t; if (Math.abs(this.shown - this.s.money) > 0.5) { this.shown += (this.s.money - this.shown) * Math.min(1, dt * 5) + Math.sign(this.s.money - this.shown) * 0.4; if (Math.abs(this.shown - this.s.money) < 1) this.shown = this.s.money; this.showCash(); }
    const c = $('#bench'), w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    if (this.craft) { const k = Math.min(w / 560, h / 330), age = (t - (this.popT || -1e4)) / 1000, p = 1 + 0.09 * Math.exp(-age * 7) * Math.cos(age * 22), W = 640 * k * p, H = 400 * k * p, floor = h * 0.5 + 130 * k, y = floor - (this.foot - 0.5) * H, at = c.getBoundingClientRect(); this.stand(at.left + w / 2, at.top + floor); g.fillStyle = '#1d0d1966'; g.beginPath(); g.ellipse(w / 2, floor - 3 * k, 185 * k, 13 * k, 0, 0, 7); g.fill(); g.imageSmoothingQuality = 'high'; g.save(); g.translate(w / 2, y); g.drawImage(this.craft.pic, -W / 2, -H / 2, W, H); g.restore();
      if (age < 0.7) for (let i = 0; i < 22; i++) { const a = i * 2.4, r = (60 + (i * 37) % 130) * k * (0.4 + age * 1.6); g.globalAlpha = 1 - age / 0.7; g.fillStyle = ['#ffcf57', '#ff8a4c', '#fff1c4'][i % 3]; g.beginPath(); g.ellipse(w / 2 + Math.cos(a) * r * 1.4, y + Math.sin(a) * r, 6 * k, 3.4 * k, a, 0, 7); g.fill(); } g.globalAlpha = 1; }
    requestAnimationFrame((q) => this.frame(q));
  }
}
