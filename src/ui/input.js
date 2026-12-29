// Keyboard, mouse and touch, all turned into the same three things: nose, rocket, pull-back.
import { PITCH_UP, PITCH_DOWN, TRIM } from '../engine/flight.js';
import { clamp } from '../engine/rng.js';
export class Input {
  constructor(canvas, burnBtn, stick) {
    this.keys = new Set(); this.mouse = null; this.down = false; this.kind = matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse'; this.stick = stick; this.touch = null; this.burnT = false; this.on = false; this.steerT = 0; this.smooth = 0;
    const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    addEventListener('keydown', (e) => { if (typing(e)) return; const known = ['ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyS', 'ShiftLeft', 'ArrowRight', 'KeyD'].includes(e.code); if (this.on && known) { e.preventDefault(); if (document.activeElement?.tagName === 'BUTTON') document.activeElement.blur(); this.kind = 'key'; if (!e.repeat) this.keys.add(e.code); } });
    addEventListener('keyup', (e) => this.keys.delete(e.code)); addEventListener('blur', () => this.clear());
    canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { if (!this.mouse || Math.abs(e.movementX) + Math.abs(e.movementY) > 0) { this.mouse = [e.clientX, e.clientY]; this.kind = 'mouse'; } } else if (this.touch?.id === e.pointerId) this.move(e); });
    canvas.addEventListener('pointerdown', (e) => { if (!this.on) return; e.preventDefault(); if (e.pointerType === 'mouse') { this.mouse = [e.clientX, e.clientY]; this.kind = 'mouse'; this.down = true; } else if (!this.touch) { this.kind = 'touch'; this.touch = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 }; canvas.setPointerCapture(e.pointerId); if (!this.aiming) { stick.hidden = false; stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; stick.firstElementChild.style.transform = ''; } } });
    const up = (e) => { if (e.pointerType === 'mouse') this.down = false; else if (this.touch?.id === e.pointerId) { this.touch = null; stick.hidden = true; } }; addEventListener('pointerup', up); addEventListener('pointercancel', (e) => { if (this.aiming && (e.pointerType === 'mouse' || this.touch?.id === e.pointerId)) this.cancelled = true; up(e); });
    burnBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); this.burnT = true; this.kind = 'touch'; burnBtn.classList.add('on'); burnBtn.setPointerCapture(e.pointerId); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) burnBtn.addEventListener(n, () => { this.burnT = false; burnBtn.classList.remove('on'); }); canvas.addEventListener('contextmenu', (e) => e.preventDefault()); burnBtn.addEventListener('pointercancel', () => { if (this.aiming) this.cancelled = true; }); burnBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  move(e) { const t = this.touch; t.dx = e.clientX - t.x0; t.dy = clamp(e.clientY - t.y0, -58, 58); if (!this.aiming) this.stick.firstElementChild.style.transform = `translateY(${t.dy}px)`; else { t.dx = e.clientX - t.x0; t.dy = e.clientY - t.y0; } }
  clear() { this.keys.clear(); this.down = false; this.touch = null; this.burnT = false; this.stick.hidden = true; }
  read(run, view, dt) {
    const k = this.keys, up = k.has('ArrowUp') || k.has('KeyW'), dn = k.has('ArrowDown') || k.has('KeyS'), c = run.c, x = view.X(c.x), y = view.Y(c.y), o = { pitch: 0, burn: false, pull: false, aim: null };
    this.aiming = run.state === 'aim';
    if (this.cancelled) { this.cancelled = false; if (this.aiming) { run.pull = 0; run.pulling = false; } } // the browser took the pointer away: not a launch
    const held = k.has('Space') || k.has('ShiftLeft') || k.has('ArrowRight') || k.has('KeyD');
    if (this.aiming) {
      if (this.kind === 'mouse' && this.mouse) { const a = Math.atan2(view.Y(run.startY) - this.mouse[1], Math.max(20, this.mouse[0] - view.X(run.startX))); o.aim = a; }
      else if (this.kind === 'touch' && this.touch) { this.a0 ??= run.aim; o.aim = this.a0 - this.touch.dy * -0.006 * -1; o.aim = clamp(this.a0 + this.touch.dy * 0.006, -0.1, 1.25); } else this.a0 = null;
      o.pitch = up ? 1 : dn ? -1 : 0; o.pull = held || (this.kind === 'mouse' && this.down) || !!this.touch || this.burnT; return o;
    }
    if (this.kind === 'touch') o.pitch = this.touch ? clamp(-this.touch.dy / 48, -1, 1) : 0;
    else if (this.kind === 'mouse' && this.mouse) { const a = Math.atan2(y - this.mouse[1], Math.max(this.mouse[0] - x, 46)); o.pitch = a > TRIM ? (a - TRIM) / (PITCH_UP - TRIM) : (a - TRIM) / (PITCH_DOWN + TRIM); }
    else { const w = up ? 1 : dn ? -1 : 0; this.smooth += clamp(w - this.smooth, -dt * 5.5, dt * 5.5); o.pitch = this.smooth; }
    o.pitch = clamp(o.pitch, -1, 1); o.burn = held || (this.kind === 'mouse' && this.down) || this.burnT; return o;
  }
}
