// Plays whole campaigns with three kinds of player: node tools/sim.js [seeds] [verbose]
import { theme } from '../src/theme/data.js'; import { createRun, step } from '../src/engine/run.js'; import { newSave, bank, offers, tailwind } from '../src/engine/economy.js'; import { pilot, shop, STYLES } from '../src/engine/bots.js'; import { rng } from '../src/engine/rng.js';
export function campaign(style, seed, maxRuns = 600, log) {
  const s = newSave(theme); s.seed = seed; const q = rng(seed * 31 + 7); let dry = 0, worst = 0, dryRuns = 0, secs = 0; const litAt = [], stageAt = [1], perRegion = {}, airs = [], gaps = {}, buys = []; let prevStage = 1;
  while (!s.won && s.runs < maxRuns) {
    const from = s.from, r = createRun({ theme, stats: theme.compile(s), seed: seed * 1000 + s.runs, from, lit: s.lit, keeps: s.keeps, tail: tailwind(s) }), fly = pilot(r, style, seed * 777 + s.runs); let n = 0;
    while (r.state !== 'done' && n++ < 60 * 400) step(r, fly(1 / 60), 1 / 60);
    const b = bank(theme, s, r); airs.push(r.air); secs += r.t + STYLES[style].idle; for (const i of b.lit) litAt[i] = s.runs; perRegion[from] = (perRegion[from] || 0) + 1;
    const could = offers(theme, s).some((o) => o.cost <= s.money), got = shop(theme, s, style, q); buys.push(got); if (s.stage !== prevStage) { stageAt.push(s.runs); prevStage = s.stage; } if (could || !offers(theme, s).length) { dry = 0; } else { dry++; dryRuns++; gaps[dry] = (gaps[dry] || 0) + 1; worst = Math.max(worst, dry); }
    log?.(s, r, b, got);
  }
  airs.sort((a, b) => a - b); return { won: s.won, runs: s.runs, hours: secs / 3600, litAt, stageAt, worst, dryRuns, per: Object.values(perRegion), air: airs[airs.length >> 1], long: airs[Math.floor(airs.length * 0.95)], keeps: s.keeps.length, lv: Object.values(s.lv).join(' '), s, gaps };
}
if (process.argv[1]?.endsWith('sim.js')) {
  // Third argument picks one style, so the three can run side by side.
  const N = +(process.argv[2] || 4), only = process.argv[3], verbose = process.argv[4] && only;
  for (const style of only ? [only] : ['careless', 'normal', 'skilled']) { const R = []; const first = +(process.env.FIRST || 1); for (let i = first; i < first + N; i++) R.push(campaign(style, i, 600, verbose === style && i === first ? (s, r, b, got) => console.log(`${s.runs} from ${r.from} dist ${Math.round(r.dist)} air ${r.air.toFixed(0)}s money ${b.money}+${b.jobMoney} bought ${got} left ${Math.round(s.money)} stage ${s.stage} top ${r.st.top.toFixed(0)} fast ${r.st.fast.toFixed(0)} hits ${r.st.hits} by ${Object.values(b.by).map(Math.round)}`) : null));
    const avg = (f) => (R.reduce((n, r) => n + f(r), 0) / N); console.log(`${style.padEnd(9)} won ${R.filter((r) => r.won).length}/${N}  runs ${avg((r) => r.runs).toFixed(0)}  hours ${avg((r) => r.hours).toFixed(2)}  flight ${avg((r) => r.air).toFixed(0)}s (95%: ${avg((r) => r.long).toFixed(0)}s)  longest wait ${Math.max(...R.map((r) => r.worst))}, nothing affordable after ${(100 * avg((r) => r.dryRuns / r.runs)).toFixed(0)}% of flights  runs per region ${R[0].per}  stage at ${R[0].stageAt}  keeps ${avg((r) => r.keeps).toFixed(0)}  lv ${R[0].lv}`); }
}
