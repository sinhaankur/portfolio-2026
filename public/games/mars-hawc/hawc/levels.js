// Mission data — shared by the UI and the engine. Coordinates are planetocentric, east-positive.
export const MISSIONS = [
  {
    id: 'l1', n: '01', title: 'Take the Mine', site: 'Coprates Chasma', region: 'Valles Marineris', lat: -13.4, lon: -61.4,
    terrain: 'canyon', relief: 110, rough: 7, craters: 8, seed: 53,
    type: 'assault', goal: 'assault', typeLabel: 'Assault', time: 'Early morning', sunElev: 14, sunAz: 95, hour: 7.6, ls: 40, sky: 'day', haze: 0.0018,
    brief: 'Striker, Command. You are the hardest thing on this canyon floor. Darken took the Coprates ice mine last sol and dropped a shield dome over it — their fire can touch you, yours cannot touch them. Break the picket, get through that dome, take it back. Union needs the ice, so the plant and the drill rig stay standing. Capture, not rubble.',
    intel: 'Talon ×3 · Vulture ×3 · Boulder ×2 · Shield emitter',
    layout: { relay: [0, 0], dropship: [-40, -20], start: [20, 440], spawnArc: [150, 210], flag: 'darken', shield: [0, -50, 110], mesons: [[-50, -60]],
      guards: [['talon', 'anchor', [-70, 210]], ['talon', 'anchor', [85, 230]], ['vulture', 'patrol', [0, 280]], ['boulder', 'anchor', [40, -20]], ['boulder', 'anchor', [-25, -95]]] },
    preload: ['talon', 'vulture', 'boulder'], tips: true,
  },
  {
    id: 'f1', n: 'F1', title: 'Ares Ring Intercept', site: 'Ares Ring', region: 'Low Mars orbit, 400 km', lat: 0, lon: -40,
    terrain: 'orbit', type: 'flight', typeLabel: 'Flight', time: 'Orbit, day side', sunElev: 25,
    brief: 'A Darken flight is coming round from the night side to cover a cargo tug. Launch from the Ring, break the flight, then kill the courier’s engines and take it intact.',
    intel: 'Raptor ×5 · Courier ×1', craft: 'Kestrel interceptor',
  },
  {
    id: 'm1', n: '02', title: 'Hold the Relay', site: 'Candor Chasma', region: 'Valles Marineris', lat: -6.5, lon: -70.8,
    terrain: 'canyon', relief: 120, rough: 7, craters: 10, seed: 11,
    type: 'defend', typeLabel: 'Defend', time: 'Morning', sunElev: 24, sunAz: 110, hour: 8.4, ls: 60, sky: 'day', haze: 0.0016,
    brief: 'A Darken patrol is walking down the canyon floor toward the Union relay. Hold the tower through three waves.',
    intel: 'Talon ×5 · Vulture ×1 · Boulder ×1',
    layout: { relay: [0, 0], dropship: [-40, -20], start: [8, 46], spawnArc: [150, 230] },
    waves: [[['talon', 'rush', 2]], [['talon', 'flank', 2], ['vulture', 'rush', 1]], [['talon', 'rush', 1], ['boulder', 'snipe', 1]]],
    tips: true,
  },
  {
    id: 'm2', n: '03', title: 'Borrowed Iron', site: 'Gale Crater', region: 'Aeolis Palus', lat: -4.6, lon: 137.4,
    terrain: 'craters', relief: 60, rough: 5, craters: 26, seed: 23,
    type: 'hijack', typeLabel: 'Hijack', time: 'Midday', sunElev: 58, sunAz: 160, hour: 12.4, ls: 120, clouds: 0.22, sky: 'day', haze: 0.0013,
    brief: 'Two Meson towers sit inside an IFF shield that stops Union fire. Leave your Striker, eject the Talon on sentry with GASHR, take its seat and bring both towers down from inside.',
    intel: 'Talon ×1 · Boulder ×2 · Meson tower ×2, shielded',
    layout: { dropship: [-34, 16], start: [0, 0], mesons: [[215, -265], [295, -190]], shield: [255, -228, 78],
      guards: [['talon', 'sentry', [150, -130]], ['boulder', 'anchor', [330, -280]], ['boulder', 'anchor', [190, -320]]] },
  },
  {
    id: 'm3', n: '04', title: 'Dust Line', site: 'Jezero Crater', region: 'Isidis rim', lat: 18.4, lon: 77.5,
    terrain: 'plains', relief: 35, rough: 4, craters: 14, seed: 37,
    type: 'destroy', typeLabel: 'Destroy', time: 'Afternoon, dust storm', sunElev: 30, sunAz: 240, hour: 15.2, ls: 225, sky: 'dust', haze: 0.0032,
    brief: 'A regional dust storm is rolling over the delta. Use it to close on three Meson towers and destroy them before the Darken garrison regroups.',
    intel: 'Talon ×4 · Vulture ×3 · Boulder ×2 · Meson tower ×3',
    layout: { dropship: [-34, 16], start: [0, 0], mesons: [[-250, -310], [40, -410], [310, -250]],
      guards: [['vulture', 'patrol', [-200, -250]], ['vulture', 'patrol', [60, -330]], ['vulture', 'patrol', [270, -190]],
        ['talon', 'anchor', [-230, -280]], ['talon', 'anchor', [290, -220]], ['boulder', 'snipe', [40, -450]], ['boulder', 'snipe', [-290, -370]]] },
    reinforce: { every: 80, group: [['talon', 'rush', 2]], max: 2 },
  },
  {
    id: 'm4', n: '05', title: 'Blue Hour', site: 'Noctis Labyrinthus', region: 'Tharsis', lat: -7.0, lon: -101.0,
    terrain: 'rugged', relief: 100, rough: 8, craters: 6, seed: 41,
    type: 'defend', typeLabel: 'Defend, boss', time: 'Sunset', sunElev: 4, sunAz: 275, hour: 17.35, ls: 100, clouds: 0.42, sky: 'sunset', haze: 0.002,
    brief: 'At dusk the sky turns blue around the sun. A Stalker-class HAWC leads the last push on the relay. Hold for four waves.',
    intel: 'Talon ×6 · Vulture ×2 · Boulder ×2 · Stalker ×1',
    layout: { relay: [0, 0], dropship: [36, -28], start: [-46, 8], spawnArc: [240, 320] },
    waves: [[['talon', 'rush', 2]], [['vulture', 'rush', 2], ['talon', 'flank', 1]], [['boulder', 'snipe', 2], ['talon', 'rush', 2]], [['stalker', 'rush', 1], ['hawk', 'flank', 1]]],
  },
];

// Crew on the radio. All names are fictional.
export const CREW = {
  nasa: { command: 'Ruth Alvarez', base: 'Jezero', dock: 'Sam Okafor' }, isro: { command: 'Kavya Raman', base: 'Candor', dock: 'Arjun Pillai' },
  cnsa: { command: 'Lin Wei', base: 'Utopia', dock: 'Zhao Min' }, esa: { command: 'Mathilde Brandt', base: 'Oxia', dock: 'Luca Ferri' },
  ros: { command: 'Arkady Sokolov', base: 'Sirenum', dock: 'Irina Volkova' }, jaxa: { command: 'Haruto Mori', base: 'Nili Fossae', dock: 'Emi Sato' },
  uae: { command: 'Noura Al Hammadi', base: 'Arabia Terra', dock: 'Omar Haddad' },
};
export const AGENCIES = {
  nasa: { name: 'NASA', full: 'United States', color: '#3d6fb4', flag: ['#1f3f73', '#e9e4da', '#b8312f'] },
  isro: { name: 'ISRO', full: 'India', color: '#e58a2c', flag: ['#e58a2c', '#f2efe8', '#2a7a3b'] },
  cnsa: { name: 'CNSA', full: 'China', color: '#c8332b', flag: ['#b8261f', '#f0c419', '#b8261f'] },
  esa: { name: 'ESA', full: 'Europe', color: '#2b5aa8', flag: ['#1d3f8f', '#f0c419', '#1d3f8f'] },
  ros: { name: 'Roscosmos', full: 'Russia', color: '#7d92b0', flag: ['#f2efe8', '#2a54a3', '#c6302b'] },
  jaxa: { name: 'JAXA', full: 'Japan', color: '#c8102e', flag: ['#f2efe8', '#c8102e', '#f2efe8'] },
  uae: { name: 'MBRSC', full: 'United Arab Emirates', color: '#00843d', flag: ['#00843d', '#f2efe8', '#111111'] },
  starfall: { name: 'Starfall', full: 'Starfall Industries', color: '#d8d8d4', flag: ['#18191b', '#d8d8d4', '#18191b'] },
  darken: { name: 'Darken', full: 'Darken Syndicate', color: '#9b2c5a', flag: ['#5e1712', '#141111', '#d8541f'] },
};

export const UNITS = {
  striker: { name: 'Striker', cls: 'Union sentry HAWC', model: 'hero_striker', rig: true, height: 7.0, hp: 1600, radius: 2.6, speed: 6.5, boardable: true,
    spec: [['Height', '7.0 m'], ['Mass', '19 t'], ['Armor', '1,600'], ['Walk / run', '23 / 43 km/h'], ['Jump jets', '9.5 m/s² thrust'], ['Arms', 'P2MEC autocannon ×2'], ['Shoulders', 'TCROCK missile pods ×2']],
    credit: '“Medium Mech Striker” by MSGDI, CC-BY 4.0' },
  talon: { name: 'Talon', cls: 'Darken sentry HAWC', model: 'hero_striker', rig: true, livery: 'darken', height: 6.7, hp: 850, radius: 2.5, speed: 6, weapon: 'burst', range: 200, boardable: true,
    spec: [['Height', '6.7 m'], ['Armor', '850'], ['Weapon', 'Burst cannon, 3 rounds'], ['Range', '200 m'], ['Behaviour', 'Rush or flank']],
    credit: '“Medium Mech Striker” by MSGDI, CC-BY 4.0, Darken livery' },
  hawk: { name: 'Hawk', cls: 'Darken assault HAWC', fbx: 'hawk', legs: true, gait: true, height: 7.6, hp: 1900, radius: 2.8, speed: 5.2, weapon: 'heavy', range: 230, boardable: true,
    spec: [['Height', '7.6 m'], ['Armor', '1,900'], ['Weapon', 'Turret cannon + side launchers'], ['Range', '230 m'], ['Legs', 'Reverse-knee, piston-braced'], ['Behaviour', 'Flanks, holds the turret on you']],
    credit: '“[WR] Hawk”, model supplied for this project' },
  stalker: { name: 'Stalker', cls: 'Darken tactical HAWC', model: 'enemy_tactical', height: 9.2, hp: 2600, radius: 3.8, speed: 3.4, weapon: 'heavy', range: 240, gait: true,
    spec: [['Height', '9.2 m'], ['Armor', '2,600'], ['Weapon', 'Twin cannon + missile rack'], ['Range', '240 m'], ['Behaviour', 'Slow, relentless']],
    credit: '“Magnetar / Assault Combat Mech” by Treva, CC-BY 4.0' },
  vulture: { name: 'Vulture', cls: 'Darken hovercraft', model: 'enemy_hover', yaw: Math.PI / 2, length: 8.5, hp: 480, radius: 3.8, speed: 15, weapon: 'bolt', range: 170, hover: 1.6,
    spec: [['Length', '8.5 m'], ['Armor', '480'], ['Weapon', 'Pulse bolts'], ['Range', '170 m'], ['Behaviour', 'Fast, circles']],
    credit: '“Stormbringer-H4 / Armored Hover Tank” by Treva, CC-BY 4.0' },
  mattock: { name: 'Mattock', cls: 'Union main battle tank', model: 'enemy_support', length: 9.6, hp: 2400, radius: 3.9, speed: 9, weapon: 'shell', range: 320, tank: true, boardable: true,
    spec: [['Based on', 'MBT-70, US and West German prototype, 1960s'], ['Length', '9.6 m'], ['Mass', '50 t'], ['Crew', '3, all in the turret'], ['Gun', '152 mm, shells or guided rounds'], ['Suspension', 'Hydropneumatic, ride height adjustable'], ['Drive', 'Electric, methalox fuel cells'], ['Top speed', '45 km/h']],
    credit: '“MBT-70” by _Muzaev, CC-BY 4.0' },
  boulder: { name: 'Boulder', cls: 'Darken support tank', model: 'enemy_support', length: 9.6, hp: 1100, radius: 3.9, speed: 4.5, weapon: 'shell', range: 320, tank: true, boardable: true,
    spec: [['Length', '9.6 m'], ['Armor', '1,100'], ['Weapon', 'Heavy shell, splash 9 m'], ['Range', '320 m'], ['Behaviour', 'Holds back, shells']],
    credit: '“MBT-70” by _Muzaev, CC-BY 4.0' },
};

export const WEAPONS = {
  burst: { dmg: 15, speed: 150, n: 3, gap: 0.14, cd: 2.4, spread: 0.014, color: 0xff7a3a, w: 0.35, len: 5 },
  bolt: { dmg: 8, speed: 260, n: 2, gap: 0.12, cd: 1.1, spread: 0.02, color: 0xff3a5a, w: 0.16, len: 10, beam: true },
  shell: { charge: 0.7, dmg: 55, speed: 95, n: 1, cd: 5.2, spread: 0.006, splash: 9, color: 0xffc070, w: 0.7, len: 3 },
  heavy: { dmg: 26, speed: 160, n: 2, gap: 0.22, cd: 1.9, spread: 0.01, color: 0xff6a30, w: 0.5, len: 6, missiles: { n: 4, cd: 9, dmg: 30 } },
};

export const CREDITS = [
  ['Striker HAWC, Talon livery', '“Medium Mech Striker” by MSGDI, CC-BY 4.0 (Sketchfab)'],
  ['Hawk', '“[WR] Hawk”, model supplied for this project'],
  ['Stalker', '“Magnetar / Assault Combat Mech” by Treva, CC-BY 4.0 (Sketchfab)'],
  ['Vulture', '“Stormbringer-H4 / Armored Hover Tank” by Treva, CC-BY 4.0 (Sketchfab)'],
  ['Boulder', '“MBT-70” by _Muzaev, CC-BY 4.0 (Sketchfab)'],
  ['Boulders', '“Free Pack - Rocks Stylized” by PolyOne Studio, CC-BY 4.0'],
  ['Supply crates', '“High-Poly Tactical Supply Box” by TahmidTauz, CC-BY 4.0'],
  ['Terrain', 'HiRISE DTM regions, NASA/JPL/University of Arizona; MOLA, NASA/GSFC'],
  ['Mars globe', 'Solar System Scope, from NASA Viking imagery, CC-BY 4.0; relief from MOLA'],
  ['Pilot', 'Soldier model from the three.js examples (Mixamo rig)'],
  ['Voice', 'Your browser speech voices'],
  ['Game', 'Mars HAWC © 2026 sinhaankur. All rights reserved. Successor to G-NOME (7th Level, 1997)'],
  ['Sky', 'NASA/Goddard SVS Deep Star Maps 2020 (Gaia DR2: ESA/Gaia/DPAC); Yale Bright Star Catalogue 5th ed.; planet positions from JPL Keplerian elements (Standish)'],
];

// Crew roster per agency. All names are fictional.
export const ROSTER = {
  nasa: { wing: ['Cole Navarro', 'Tess Harlan', 'Malik Grant'], mech: 'Dana Whitfield', plant: 'June Park', driver: 'Eli Brooks' },
  isro: { wing: ['Meera Iyer', 'Vikram Rao', 'Anika Das'], mech: 'Ravi Menon', plant: 'Lakshmi Nair', driver: 'Dev Kulkarni' },
  cnsa: { wing: ['Chen Hao', 'Liu Yan', 'Sun Qiang'], mech: 'Wang Lei', plant: 'Zhou Ying', driver: 'Ma Jun' },
  esa: { wing: ['Anouk de Vries', 'Matteo Russo', 'Clara Novak'], mech: 'Sofie Lindqvist', plant: 'Jonas Weber', driver: 'Ines Moreau' },
  ros: { wing: ['Pavel Orlov', 'Nadia Kuznetsova', 'Oleg Markov'], mech: 'Yuri Belov', plant: 'Vera Smirnova', driver: 'Boris Lebedev' },
  jaxa: { wing: ['Kenji Arai', 'Yui Nakamura', 'Ren Kobayashi'], mech: 'Aiko Tanaka', plant: 'Sora Ito', driver: 'Takumi Endo' },
  uae: { wing: ['Salem Al Mansoori', 'Mariam Al Ketbi', 'Rashid Al Nuaimi'], mech: 'Hamad Al Suwaidi', plant: 'Fatima Al Zaabi', driver: 'Khalid Al Shamsi' },
};

// Enemy threat. Starts low (slow to react, poor aim, no flanking) and climbs with progress and with how well you play.
export const SKILL_KEY = 'mars-hawc-skill';
export function readSkill() { try { return JSON.parse(localStorage.getItem(SKILL_KEY)) || { r: 0, n: 0 }; } catch (e) { return { r: 0, n: 0 }; } }
export function threat(level, r) { return Math.min(1.7, Math.max(0.5, 0.55 + 0.09 * (level || 0) + (r || 0))); }
export function threatLabel(t) { return t < 0.7 ? 'Low' : t < 0.95 ? 'Rising' : t < 1.25 ? 'High' : 'Severe'; }
export function rateMission(won, acc, hp) {
  const s = readSkill(); let d = won ? 0.07 : -0.12;
  if (won && acc > 0.35) d += 0.03; if (won && hp > 0.6) d += 0.04; if (won && hp < 0.2) d -= 0.03;
  s.r = Math.min(0.6, Math.max(-0.25, s.r + d)); s.n = (s.n || 0) + 1;
  try { localStorage.setItem(SKILL_KEY, JSON.stringify(s)); } catch (e) {}
  return s.r;
}
