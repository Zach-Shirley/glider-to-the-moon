// Everything that makes the engine into Glider to the Moon: places, craft, prices and words.
const T = Math.PI * 2;
export const REGIONS = [
  { id: 'orchard', name: 'Orchard Valley', len: 850, mult: 1, resist: 1, ceil: 85, danger: 0.3, thermal: 9, thermalW: 26,
    ground: { waves: [[5, 260, 0.6], [2.2, 97, 2], [0.6, 31, 1]], base: 4 }, mid: { coins: 3, gates: 2, thermal: 3 }, hazards: { geese: 1 },
    keeps: [{ at: 0.3, y: 34 }, { at: 0.62, y: 6 }, { at: 0.86, y: 62 }] },
  { id: 'lakes', name: 'Lantern Lakes', len: 1300, mult: 1.5, resist: 1.45, ceil: 90, danger: 0.4, thermal: 9, thermalW: 28,
    ground: { flat: true, waves: [] }, mid: { coins: 3, gates: 3, thermal: 2 }, hazards: { kite: 3, geese: 1 },
    keeps: [{ at: 0.24, y: 5 }, { at: 0.55, y: 48 }, { at: 0.83, y: 72 }] },
  { id: 'canyon', name: 'Red Canyons', len: 1700, mult: 2.2, resist: 2.1, ceil: 95, danger: 0.55, thermal: 12, thermalW: 30,
    ground: { waves: [[3.5, 210, 1], [1.4, 60, 0]], mesa: { h: 15, len: 330 }, base: 5 }, mid: { coins: 3, gates: 3, thermal: 3 }, hazards: { pillar: 4, geese: 1 },
    keeps: [{ at: 0.2, y: 60 }, { at: 0.5, y: 7 }, { at: 0.8, y: 45 }] },
  { id: 'storm', name: 'Storm Sea', len: 2100, mult: 3.1, resist: 3.1, ceil: 100, danger: 0.65, thermal: 15, thermalW: 34, gateGap: 30, gateR: 5.6,
    ground: { flat: true, waves: [] }, mid: { coins: 3, gates: 3, thermal: 3 }, hazards: { storm: 4, kite: 0.6 },
    keeps: [{ at: 0.28, y: 80 }, { at: 0.52, y: 6 }, { at: 0.78, y: 55 }] },
  { id: 'peaks', name: 'Winter Peaks', len: 2500, mult: 4.3, resist: 5.2, ceil: 105, danger: 0.75, thermal: 14, thermalW: 34, gateGap: 32, gateR: 6,
    ground: { waves: [[9, 330, 0], [4, 120, 1.4], [1, 41, 0]], base: 9 }, mid: { coins: 3, gates: 3, ribbon: 3, thermal: 0.7 }, hazards: { ice: 4, pillar: 0.8 },
    keeps: [{ at: 0.22, y: 58 }, { at: 0.51, y: 8 }, { at: 0.84, y: 88 }] },
  { id: 'islands', name: 'Cloud Islands', len: 2900, mult: 5.8, resist: 8.8, ceil: 90, rho: 0.72, danger: 0.85, thermal: 16, thermalW: 38, gateGap: 36, gateR: 6.4,
    ground: { waves: [[2.5, 190, 0], [1.2, 70, 2]], base: 2, soft: true }, mid: { coins: 3, gates: 4, thermal: 2, ribbon: 1 }, hazards: { rock: 4, storm: 0.7 },
    keeps: [{ at: 0.25, y: 74 }, { at: 0.5, y: 5 }, { at: 0.77, y: 50 }] },
  { id: 'moon', name: 'The Moon', len: 3300, mult: 7.5, resist: 13, ceil: 110, rho: 0.6, g: 4.6, danger: 1, thermal: 10, thermalW: 38, gateGap: 40, gateR: 6.8,
    ground: { waves: [[6, 300, 1], [2.2, 88, 0], [0.8, 37, 2]], base: 6 }, mid: { coins: 3, gates: 4, ribbon: 3 }, hazards: { meteor: 4, rock: 2 },
    keeps: [{ at: 0.2, y: 66 }, { at: 0.48, y: 8 }, { at: 0.8, y: 92 }] },
];

// Seven tracks, three levels a craft stage. `cost` is the first price; each level multiplies it.
export const TRACKS = [
  { id: 'launch', name: 'Launcher', cost: 15, line: 'Throws you faster and further' },
  { id: 'wings', name: 'Wings', cost: 16, line: 'Glide longer, climb easier' },
  { id: 'body', name: 'Body polish', cost: 18, line: 'Cuts through the air' },
  { id: 'rocket', name: 'Rocket', cost: 19, line: 'Pushes harder' },
  { id: 'fuel', name: 'Fuel tank', cost: 17, line: 'Burns for longer' },
  { id: 'tail', name: 'Tail', cost: 14, line: 'Turns quicker, shrugs off knocks' },
  { id: 'cargo', name: 'Coin basket', cost: 21, line: 'Coins from further away, worth more' },
];
export const GROWTH = 1.61, PER_STAGE = 3;
export const CRAFT = [
  { id: 1, name: 'Crate Glider', cost: 0, line: 'Two apple crates, one bedsheet, a firework.' },
  { id: 2, name: 'Canvas Racer', cost: 260, line: 'Ash-wood ribs and red canvas. Opens a gadget slot and broad wings.' },
  { id: 3, name: 'Copper Rocketplane', cost: 1600, line: 'A boiler with ideas. Opens swept wings and the burst rocket.' },
  { id: 4, name: 'Silver Stormplane', cost: 7000, line: 'Built to be hit by weather. Opens a second gadget slot.' },
  { id: 5, name: 'Moonship', cost: 25000, line: 'Star-glass wings. She was drawn for exactly this.' },
];
export const WINGS = [
  { id: 'even', name: 'Even wings', stage: 1, line: 'Good at everything' },
  { id: 'broad', name: 'Broad wings', stage: 2, line: 'Float and ride warm air. Slower, lazy turns' },
  { id: 'swept', name: 'Swept wings', stage: 3, line: 'Very fast, sharp turns. Sink when slow' },
];
export const ROCKETS = [
  { id: 'steady', name: 'Steady rocket', stage: 1, line: 'Hold to burn as long as you like' },
  { id: 'burst', name: 'Burst rocket', stage: 3, line: 'Fires in big kicks. More push, no fine control' },
];
// Gadgets go in slots. `lit` is how many beacons must be lit first.
export const GADGETS = [
  { id: 'magnet', name: 'Coin magnet', lit: 0, cost: 130, line: ['Pulls in nearby coins', 'Pulls from further', 'Pulls from very far'] },
  { id: 'springs', name: 'Spring skids', lit: 0, cost: 150, line: ['Bounce off the ground once', 'Bounce twice', 'Bounce three times'] },
  { id: 'scoop', name: 'Skim scoop', lit: 1, cost: 260, line: ['Flying low refills fuel', 'Refills faster', 'Refills much faster'] },
  { id: 'whirligig', name: 'Whirligig', lit: 1, cost: 280, line: ['Diving refills fuel', 'Refills faster', 'Refills much faster'] },
  { id: 'chain', name: 'Gate ribbon', lit: 2, cost: 700, line: ['Gates push harder and are wider', 'Chains forgive one miss', 'Gates push much harder'] },
  { id: 'ram', name: 'Ram nose', lit: 3, cost: 1700, line: ['Smash through 2 dangers for coins', 'Smash through 4', 'Smash through 7'] },
  { id: 'bell', name: "Daredevil's bell", lit: 4, cost: 4200, line: ['Close calls push you and refuel', 'Bigger push', 'Much bigger push'] },
  { id: 'sail', name: 'Sun sail', lit: 5, cost: 9500, line: ['Flying high refills fuel', 'Refills faster', 'Refills much faster'] },
];
export const GADGET_GROWTH = 2.6;
export const slotsAt = (stage) => stage >= 4 ? 2 : stage >= 2 ? 1 : 0;

/** Turns what you own into flight numbers. */
export function compile(s) {
  const L = s.lv, g = s.stage - 1, lvl = (id) => (s.slots || []).includes(id) ? (s.gad[id] || 0) : 0;
  const S = {
    launch: 20 + 2.6 * L.launch + 1.5 * g, carry: 0.25 + 0.16 * L.launch, lift: 0.25 + 0.024 * L.wings, grip: 24 + 1.6 * L.tail + 1.2 * L.wings,
    drag: 0.0042 * Math.pow(0.9, L.body) * Math.pow(0.96, g), induced: 3.3 * Math.pow(0.915, L.wings) * Math.pow(0.97, g) * Math.pow(0.988, L.tail),
    thrust: 15 + 2.1 * L.rocket + 1 * g, tank: 0.7 + 0.27 * L.fuel + 0.12 * g, turn: 1.9 + 0.2 * L.tail + 0.08 * g,
    tough: Math.min(0.93, 0.66 + 0.014 * L.tail + 0.012 * g), income: 1 + 0.12 * L.cargo, reach: 1.6 + 0.12 * L.cargo,
    slide: 7 - 0.2 * L.body, thermal: 1, gatePush: 1, gateR: 0, chainSlack: 0, closePay: 1, magnet: 0, springs: 0, rams: 0, scoop: 0, whirl: 0, bell: 0, sail: 0,
    burst: s.rocket === 'burst', puffFuel: 0.45, puffPower: 1,
  };
  if (S.burst) S.puffPower = 1.09 * S.puffFuel / 0.22;
  if (s.wing === 'broad') { S.lift *= 1.3; S.induced *= 0.68; S.drag *= 1.16; S.turn *= 0.8; S.thermal = 1.4; }
  if (s.wing === 'swept') { S.drag *= 0.7; S.induced *= 1.25; S.turn *= 1.25; S.launch *= 1.06; S.lift *= 0.9; }
  let n;
  if ((n = lvl('magnet'))) S.magnet = [0, 8, 12, 17][n];
  if ((n = lvl('springs'))) S.springs = n;
  if ((n = lvl('scoop'))) S.scoop = [0, 0.06, 0.085, 0.115][n] * S.tank;
  if ((n = lvl('whirligig'))) S.whirl = [0, 0.05, 0.07, 0.1][n] * S.tank;
  if ((n = lvl('chain'))) { S.gatePush = [1, 1.7, 1.9, 2.6][n]; S.gateR = [0, 1.4, 1.8, 2.4][n]; S.chainSlack = n > 1 ? n - 1 : 0; }
  if ((n = lvl('ram'))) S.rams = [0, 2, 4, 7][n];
  if ((n = lvl('bell'))) { S.bell = [0, 9, 13, 18][n]; S.closePay = 1 + n; }
  if ((n = lvl('sail'))) S.sail = [0, 0.05, 0.075, 0.11][n] * S.tank;
  return S;
}

// Small extra goals. Three are always active. n(p) grows with p = regions lit + craft stage.
export const JOBS = [
  { id: 'dist', text: (n) => `Fly ${n} m in one flight`, n: (p) => 200 + 170 * p, get: (r) => r.dist },
  { id: 'coins', text: (n) => `Collect ${n} coins in one flight`, n: (p) => 12 + 7 * p, get: (r) => r.st.coins },
  { id: 'chain', text: (n) => `Fly through ${n} gates in a row`, n: (p) => Math.min(8, 2 + (p >> 1)), get: (r) => r.st.bestChain },
  { id: 'skim', text: (n) => `Skim the ground for ${n} seconds`, n: (p) => 2 + (p >> 1), get: (r) => r.st.skim },
  { id: 'soft', text: () => 'Land softly', n: () => 1, get: (r) => r.st.soft },
  { id: 'top', text: (n) => `Reach ${n} m high`, n: (p) => Math.min(90, 45 + 5 * p), get: (r) => r.st.top },
  { id: 'dry', text: (n) => `Fly ${n} m before using the rocket`, n: (p) => 90 + 45 * p, get: (r) => r.st.dryX },
  { id: 'close', text: (n) => n > 1 ? `${n} close calls in one flight` : 'Have a close call', n: (p) => 1 + (p >> 2), get: (r) => r.st.close },
  { id: 'warm', text: (n) => n > 1 ? `Ride ${n} columns of warm air` : 'Ride a column of warm air', n: (p) => 1 + (p >> 2), get: (r) => r.st.thermals },
  { id: 'fast', text: (n) => `Reach ${n * 4} km/h`, n: (p) => 32 + 3 * p, get: (r) => r.st.fast },
];

export const BADGES = [
  { id: 'gate10', name: 'Threaded', text: 'Ten gates in a row', test: (r) => r.st.bestChain >= 10 },
  { id: 'skim15', name: 'Grass Stains', text: 'Skim for 15 seconds in one flight', test: (r) => r.st.skim >= 15 },
  { id: 'skip6', name: 'Skipping Stone', text: 'Skip on water six times in one flight', test: (r) => r.st.skips >= 6 },
  { id: 'close8', name: "Hair's Breadth", text: 'Eight close calls in one flight', test: (r) => r.st.close >= 8 },
  { id: 'clean', name: 'Not a Scratch', text: 'Fly 2,000 m without being hit', test: (r) => r.dist >= 2000 && !r.st.hits },
  { id: 'dry', name: 'No Fire', text: 'Fly 800 m before touching the rocket', test: (r) => r.st.dryX >= 800 },
  { id: 'coins150', name: 'Heavy Basket', text: '150 coins in one flight', test: (r) => r.st.coins >= 150 },
  { id: 'fast', name: 'Loose Rivets', text: 'Reach 320 km/h', test: (r) => r.st.fast >= 80 },
  { id: 'two', name: 'Two Lights', text: 'Fly past two beacons in one flight', test: (r) => r.region - r.from >= 2 },
  { id: 'four', name: 'Four Lights', text: 'Fly past four beacons in one flight', test: (r) => r.region - r.from >= 4 },
  { id: 'keeps', name: 'Lost and Found', text: 'Find all 21 keepsakes', test: (r, s) => s.keeps.length >= 21 },
  { id: 'moon', name: 'First Light', text: 'Light the moon beacon', test: (r, s) => s.lit >= 7 },
  { id: 'long3', name: 'Long Flight: Canyons', text: 'Orchard to the Red Canyons in one flight', test: (r) => r.longFlight && r.region >= 2 },
  { id: 'long5', name: 'Long Flight: Peaks', text: 'Orchard to the Winter Peaks in one flight', test: (r) => r.longFlight && r.region >= 4 },
  { id: 'long7', name: 'Orchard to Moon', text: 'Fly the whole way without landing', test: (r) => r.longFlight && !!r.final },
  { id: 'max', name: 'Nothing Left to Bolt On', text: 'Finish every upgrade', test: (r, s) => Object.values(s.lv).every((n) => n >= 15) },
];
export const TRAILS = [
  { id: 'smoke', name: 'Chimney smoke', badge: null }, { id: 'petal', name: 'Blossom', badge: 'skim15' }, { id: 'ember', name: 'Embers', badge: 'gate10' }, { id: 'aurora', name: 'Aurora', badge: 'keeps' }, { id: 'stars', name: 'Stardust', badge: 'moon' },
];
export const theme = { id: 'glider-to-the-moon', regions: REGIONS, tracks: TRACKS, craft: CRAFT, wings: WINGS, rockets: ROCKETS, gadgets: GADGETS, jobs: JOBS, badges: BADGES, trails: TRAILS, compile, slotsAt, perStage: PER_STAGE, growth: GROWTH, gadgetGrowth: GADGET_GROWTH, padHeight: 6, jobPay: 0.45 };
