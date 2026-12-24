// How a craft moves. Knows nothing about themes, money or drawing.
// Units: metres, seconds. The player sets where the nose points; the air does the rest.
import { clamp } from './rng.js';

export const PITCH_UP = 0.98, PITCH_DOWN = 1.05, TRIM = -0.05;

const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

/** c: {x,y,vx,vy,th,fuel}; input: {pitch:-1..1, burn}; S: stats; env: {wx,wy,rho,resist,g,ax,ay} */
export function stepFlight(c, input, S, env, dt) {
  const rx = c.vx - env.wx, ry = c.vy - env.wy, sp = Math.hypot(rx, ry) || 0.01, dir = Math.atan2(ry, rx);
  const u = clamp(input.pitch, -1, 1);
  const want = u >= 0 ? TRIM + u * (PITCH_UP - TRIM) : TRIM + u * (PITCH_DOWN + TRIM);
  // Slow craft answer less and their nose drops: a gentle stall, never a spin.
  const bite = clamp((sp - 5) / 9, 0, 1), rate = S.turn * (0.35 + 0.65 * bite) * (c.dizzy > 0 ? 0.35 : 1);
  const goal = want * (0.35 + 0.65 * bite) - (1 - bite) * 0.45;
  c.th += clamp(wrap(goal - c.th) * 7, -rate, rate) * dt;
  // Lift turns the path toward the nose. Costs speed when you pull hard.
  const aoa = clamp(wrap(c.th - dir), -0.34, 0.34);
  let ap = clamp(S.lift * env.rho * sp * sp * Math.sin(aoa), -S.grip, S.grip);
  const drag = ((S.drag * env.rho * sp * sp) + S.induced * ap * ap / Math.max(60, sp * sp)) * (env.resist || 1);
  const nx = -ry / sp, ny = rx / sp;
  let ax = nx * ap - (rx / sp) * drag + env.ax, ay = ny * ap - (ry / sp) * drag - env.g + env.ay;
  c.burning = false;
  if (c.puff > 0) { const f = S.thrust * S.puffPower; ax += Math.cos(c.th) * f; ay += Math.sin(c.th) * f; c.puff -= dt; c.burning = true; }
  else if (S.burst) {
    if (input.burn && !c.held && c.fuel >= 0.02) { const use = Math.min(c.fuel, S.puffFuel); c.fuel -= use; c.puff = 0.22 * use / S.puffFuel; c.puffs = (c.puffs || 0) + 1; }
  } else if (input.burn && c.fuel > 0) { ax += Math.cos(c.th) * S.thrust; ay += Math.sin(c.th) * S.thrust; c.fuel = Math.max(0, c.fuel - dt); c.burning = true; }
  c.held = !!input.burn;
  c.vx += ax * dt; c.vy += ay * dt; c.x += c.vx * dt; c.y += c.vy * dt;
  if (c.dizzy > 0) c.dizzy -= dt;
  c.g = ap; c.speed = Math.hypot(c.vx, c.vy);
}
