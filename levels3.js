'use strict';
// Level 5. Extra floors: h oily shop floor  k iron plates  e black foundry sand  > < ^ _ conveyor belts (they carry whatever lies or stands on them)
//                        W is the liquid of the part (m.liq: 'metal', 'acid', 'oil')

// ======================================================================= Level 5: BORISOGLEBSKIJ MOTORNI ZAVOD
// Gate → foundry → machine shop → plating → assembly → test cells → fuel store → oil drains → the heart, always further down.
const BM = [
  { name: 'Kapija', f: zavGate, dark: 0.42 }, { name: 'Livnica', f: zavFoundry, dark: 0.52 }, { name: 'Mašinski ceh', f: zavMachines, dark: 0.46 }, { name: 'Galvanizacija', f: zavPlating, dark: 0.5 }, { name: 'Montaža', f: zavAssembly, dark: 0.46 },
  { name: 'Ispitna stanica', f: zavTest, dark: 0.52 }, { name: 'Skladište goriva', f: zavFuel, dark: 0.55 }, { name: 'Mazutni kanali', f: zavDrains, dark: 0.6 }, { name: 'Srce zavoda', f: zavHeart, dark: 0.5 },
];
function buildZavod(si) {
  const Z = BM[si], rng = mkRng(20500 + si * 613), m = Z.f(rng); m.label = `${si + 1}. ${Z.name}`; m.ambient = Z.dark;
  m.decor = m.decor.filter(d => m.floor(d.x >> 4, d.y >> 4) && !(m.g[d.y >> 4][d.x >> 4] === 'W')); if (Z.f !== zavHeart) weakWalls(m, mkRng(5700 + si));
  return m;
}
// ---- helpers
const zPut = (m, list) => { for (const [t, x, y, v] of list) m.prop(t, x, y, v); };
const zRoom = (m, x, y, w, h, f, doors) => { m.wall(x, y, w, h); m.carve(x + 1, y + 1, w - 2, h - 2, f); for (const [a, b] of doors) m.door(a, b, f, b === y || b === y + h - 1); };
const zLiquid = (m, x, y, w, h) => { m.carve(x, y, w, h, 'W'); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m.occ[i + j * m.w] = 2; };
const zBridge = (m, x, y, w, h, f = 'k') => { m.carve(x, y, w, h, f); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m.occ[i + j * m.w] = 1; };
const zBelt = (m, x, y, w, h, f) => { m.belts = true; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m.g[j][i] !== '#') { m.g[j][i] = f; m.occ[i + j * m.w] = 2; } };
const zFlame = (m, x, y, dx, dy, len, off = 3, on = 1.2) => { steam(m, x, y, dx, dy, len, off, on); m.hz[m.hz.length - 1].fire = true; for (let k = 0; k <= len; k++) m.res(x + dx * k, y + dy * k); };
const zPress = (m, x, y, off = 2) => { const cells = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]; (m.hz ||= []).push({ t: 'crush', x, y, cells, off, warn: 0.8, on: 0.35, cx: (x + 1) * 16, cy: (y + 1) * 16 }); };
const zFuel = (m, pts) => {   // a trail of spilt petrol along a broken line of tiles: one spark and it runs
  m.fuel ||= []; for (let k = 0; k + 1 < pts.length; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.5)); for (let q = k ? 1 : 0; q <= n; q++) { const x = (x0 + (x1 - x0) * q / n + 0.5) * 16, y = (y0 + (y1 - y0) * q / n + 0.5) * 16, tx = x >> 4, ty = y >> 4; if (!m.floor(tx, ty) || m.g[ty][tx] === 'W') continue; m.fuel.push({ x, y }); m.deco('gas', x, y); m.deco('gas', x + 5, y + 3); } } };
// things only where a full ring of floor stays free around them, so nothing is ever cut off
function zClutter(m, rng, types, n, x0 = 1, y0 = 1, x1 = m.w - 2, y1 = m.h - 2) {
  for (let k = 0, t = 0; k < n && t < n * 14; t++) {
    const type = pick(rng, types), P = PROPS[type], x = x0 + (rng() * (x1 - x0) | 0), y = y0 + (rng() * (y1 - y0) | 0); let ok = true;
    for (let j = -1; j <= P.h && ok; j++) for (let i = -1; i <= P.w; i++) if (!m.floor(x + i, y + j) || m.g[y + j][x + i] === 'W' || m.occ[x + i + (y + j) * m.w] === 2) { ok = false; break; }
    if (ok && m.prop(type, x, y, type === 'crate' ? 'potato' : undefined)) k++;
  }
}
const zDirt = (m, rng, n, types) => { for (let k = 0; k < n; k++) m.deco(pick(rng, types || ['grease', 'grease', 'oil', 'rust', 'dirt', 'swarf', 'gear', 'rag', 'butt', 'cable', 'puddle']), rng() * m.w * 16, rng() * m.h * 16); };
const zStart = (m, x, y) => { m.start = { x: x * 16 + 8, y: y * 16 + 8, ang: 0 }; m.occ[x + y * m.w] = 2; };
const zExit = (m, x, y, h, f = 'k') => {   // a way down on the east side: 4 tiles deep from x
  m.carve(x, y, 4, h, f); m.trigger(x + 2, y, 2, h, 'next'); m.light((x + 3) * 16, (y + h / 2) * 16, 72, [255, 210, 140], 0.9, 0); for (let j = y; j < y + h; j++) { for (let i = x - 3; i < x + 4; i++) m.res(i, j); for (let i = x + 1; i < x + 4; i++) m.deco('stairs', i * 16 + 2, j * 16 + 2); }
};
const zIn = (m, y, h, n = 5) => { m.carve(1, y, n, h, 'k'); for (let j = y; j < y + h; j++) { m.deco('stairs', 18, j * 16 + 2); for (let i = 1; i < n + 3; i++) m.res(i, j); } m.light(3 * 16, (y + h / 2) * 16, 76, [220, 225, 200], 0.7, 0); zStart(m, 2, y + (h >> 1)); };
const zLamps = (m, rng, list, col = [255, 214, 150], r = 84, i = 0.72) => { for (const [x, y] of list) m.light(x * 16, y * 16, r, col, i, rng() < 0.28 ? 1 : 0); };
const zCrew = (m, rng, av, groups) => { for (const [list, x0, y0, x1, y1] of groups) crewIn(m, rng, list, x0, y0, x1, y1, av); };
const zFolk = (m, rng, kinds, x0, y0, x1, y1) => { for (const kind of kinds) { const s = m.freeSpot(x0, y0, x1, y1, rng); if (s) m.npc(kind, s.x, s.y, { role: rng() < 0.6 ? 'act' : 'wander', act: pick(rng, ['smoke', 'drink', 'smoke']), ang: rng() * 6.28 }); } };

function zavGate(rng) {
  const m = new MB(74, 38);
  m.carve(1, 11, 11, 14, '%'); m.carve(1, 16, 11, 4, ','); m.carve(24, 3, 45, 32, '%'); m.carve(24, 16, 45, 5, ',');
  m.carve(13, 10, 10, 16, '.'); m.wall(13, 15, 10, 1); m.wall(13, 20, 10, 1); m.door(16, 15, '.', true); m.door(17, 15, '.', true); m.door(20, 20, '.', true); m.door(12, 17, ',', false); m.door(12, 18, ',', false); m.door(23, 17, ',', false); m.door(23, 18, ',', false);
  zRoom(m, 27, 3, 14, 10, 'h', [[33, 12], [34, 12]]); zRoom(m, 46, 3, 14, 10, '=', [[51, 12], [52, 12]]); m.wall(53, 4, 1, 5); zRoom(m, 28, 24, 13, 11, 'h', [[33, 24], [34, 24]]); zRoom(m, 46, 24, 16, 11, 'h', [[52, 24], [53, 24], [46, 29]]);
  zStart(m, 2, 17); zExit(m, 69, 16, 5);
  zPut(m, [['booth', 8, 12], ['honor', 3, 12], ['bench', 3, 14], ['container', 2, 21], ['bags', 5, 23], ['bags', 6, 23], ['detector', 15, 17], ['counter', 14, 12], ['counter', 15, 12], ['tv', 13, 10], ['chair', 14, 11], ['sofa', 19, 10], ['radio', 22, 12], ['locker', 13, 25], ['locker', 14, 25], ['locker', 15, 25], ['locker', 16, 25], ['bench', 14, 23], ['table', 20, 24, ''], ['chair', 19, 24], ['elec', 22, 22],
    ['engine', 29, 5], ['engine', 29, 7], ['workbench', 36, 4], ['toolcart', 38, 8], ['tyre', 31, 10], ['tyre', 32, 10], ['gasbarrel', 38, 11], ['gasbarrel', 39, 11], ['crane', 35, 7],
    ['table', 48, 5, 'cloth'], ['chair', 47, 5], ['sofa', 49, 8], ['plant', 47, 11], ['wardrobe', 52, 4], ['table', 56, 6, ''], ['chair', 55, 6], ['tv', 58, 4], ['wardrobe', 58, 11], ['honor', 42, 13], ['honor', 63, 13],
    ['engine', 30, 27], ['engine', 30, 29], ['engine', 30, 31], ['engine', 36, 27], ['engine', 36, 29], ['pipestack', 36, 32], ['cablereel', 39, 33], ['boiler', 49, 27], ['boiler', 53, 27], ['barrel', 59, 26], ['barrel', 59, 27], ['workbench', 49, 33], ['fueltank', 63, 5], ['fueltank', 63, 30], ['gasbarrel', 63, 8], ['gasbarrel', 42, 32]]);
  zFuel(m, [[39, 10], [35, 10], [34, 14], [31, 18]]);
  zClutter(m, rng, ['engine', 'pipestack', 'tyre', 'barrel', 'crate', 'scrap', 'bags', 'cablereel', 'container'], 22, 25, 4, 67, 33);
  zDirt(m, rng, 210, ['dirt', 'grease', 'oil', 'trash', 'butt', 'puddle', 'rust', 'paper', 'gear', 'bottle', 'cable']);
  zLamps(m, rng, [[6, 18], [18, 12.5], [18, 18], [18, 23], [27, 18], [36, 18], [45, 18], [54, 18], [63, 18], [34, 8], [50, 8], [56, 8], [34, 30], [54, 30], [43, 30], [43, 6], [64, 26]]);
  const av = { x: 2, y: 17, d: 10 }; zCrew(m, rng, av, [[['vohra', 'vohra'], 13, 10, 22, 14], [['vohra', 'radnik'], 13, 16, 22, 25], [['radnik', 'radnik', 'motoras'], 28, 4, 39, 11], [['vohra', 'dog', 'vohra', 'dog', 'radnik'], 42, 13, 66, 23], [['vohra', 'radnik'], 47, 4, 58, 11], [['radnik', 'motoras'], 29, 25, 39, 33], [['radnik', 'zavarivac'], 47, 25, 60, 33]]);
  zFolk(m, rng, ['babka', 'slesar'], 2, 12, 10, 15); zFolk(m, rng, ['slesar', 'drunk', 'slesar'], 25, 14, 66, 22); return m;
}
function zavFoundry(rng) {
  const m = new MB(76, 40); m.liq = 'metal'; m.water = true; zIn(m, 17, 4); m.carve(6, 3, 65, 34, 'e');
  m.wall(24, 3, 1, 7); m.wall(24, 24, 1, 13); m.wall(47, 3, 1, 5); m.wall(47, 28, 1, 9); m.wall(6, 24, 12, 1);
  zLiquid(m, 12, 12, 52, 2); zLiquid(m, 34, 14, 2, 15); zLiquid(m, 57, 14, 2, 14); zLiquid(m, 28, 29, 13, 3);
  for (const x of [15, 27, 43, 53]) zBridge(m, x, 12, 3, 2); zBridge(m, 34, 19, 2, 3); zBridge(m, 57, 20, 2, 3); zBridge(m, 32, 29, 2, 3);
  zExit(m, 71, 28, 4);
  zPut(m, [['furnace', 8, 3], ['furnace', 15, 3], ['furnace', 28, 3], ['furnace', 35, 3], ['furnace', 42, 3], ['furnace', 50, 3], ['furnace', 58, 3], ['ladle', 29, 16], ['ladle', 39, 23], ['ladle', 52, 17], ['ladle', 62, 9], ['column', 20, 15], ['column', 20, 21], ['column', 44, 17], ['column', 44, 25], ['column', 64, 17], ['column', 64, 24], ['console', 25, 4], ['console', 25, 5], ['locker', 7, 25], ['locker', 8, 25], ['locker', 9, 25], ['bench', 8, 28], ['table', 14, 27, ''], ['chair', 13, 27], ['chair', 15, 27], ['stove', 17, 25], ['crane', 66, 5], ['gasbarrel', 23, 35], ['gasbarrel', 48, 35], ['gasbarrel', 49, 35], ['gasbarrel', 69, 14]]);
  for (let y = 30; y < 36; y += 2) for (let x = 8; x < 22; x += 3) m.prop('mold', x, y); for (let y = 31; y < 36; y += 2) for (let x = 51; x < 66; x += 3) m.prop('mold', x, y); for (let x = 8; x < 20; x += 3) m.prop('mold', x, 16 + (x % 2) * 6);
  zFlame(m, 36, 4, 0, 1, 5.5, 3.2); zFlame(m, 59, 4, 0, 1, 5.5, 2.8); steam(m, 24, 26, 1, 0, 4); zFuel(m, [[48, 34], [45, 33], [43, 30], [43, 27]]);
  zClutter(m, rng, ['mold', 'barrel', 'pipestack', 'toolcart', 'scrap', 'engine', 'scrap'], 18); zDirt(m, rng, 230, ['ash', 'ash', 'grease', 'rust', 'dirt', 'scorch', 'gear', 'swarf']);
  zLamps(m, rng, [[11, 9], [20, 9], [32, 9], [44, 9], [55, 9], [66, 12], [10, 20], [24, 19], [40, 18], [50, 22], [62, 20], [14, 30], [28, 34], [44, 34], [57, 33], [68, 29]], [255, 170, 90], 78, 0.6);
  for (let x = 13; x < 64; x += 5) m.light(x * 16, 13 * 16, 50, [255, 110, 30], 0.6, 2); for (const [x, y] of [[35, 17], [35, 25], [58, 17], [58, 25], [31, 30], [38, 30]]) m.light(x * 16, y * 16, 50, [255, 110, 30], 0.6, 2);
  const av = { x: 2, y: 18, d: 12 }; zCrew(m, rng, av, [[['radnik', 'zavarivac'], 8, 6, 22, 11], [['radnik', 'motoras', 'zavarivac'], 26, 6, 45, 11], [['gorionik', 'radnik'], 49, 6, 68, 11], [['radnik', 'radnik'], 8, 25, 22, 35], [['motoras', 'radnik'], 22, 15, 33, 27], [['zavarivac', 'motoras'], 37, 15, 55, 27], [['gorionik', 'radnik', 'motoras'], 50, 26, 68, 35]]);
  zFolk(m, rng, ['slesar', 'slesar'], 8, 25, 22, 34); return m;
}
function zavMachines(rng) {
  const m = new MB(80, 40); zIn(m, 17, 4); m.carve(6, 14, 68, 11, 'h');
  const R = [[6, 3, 16, 10], [23, 3, 17, 10], [41, 3, 16, 10], [58, 3, 16, 10], [6, 26, 20, 11], [27, 26, 22, 11], [50, 26, 24, 11]]; for (const [x, y, w, h] of R) m.carve(x, y, w, h, 'h'); m.carve(58, 3, 16, 10, '=');
  for (const x of [11, 12, 30, 31, 47, 48, 65, 66]) m.door(x, 13, 'h', true); for (const x of [13, 14, 37, 38, 60, 61]) m.door(x, 25, 'h', true); m.door(22, 8, 'h', false); m.door(40, 6, 'h', false); m.door(26, 31, 'h', false); m.door(49, 33, 'h', false); m.door(49, 32, 'h', false);
  m.wall(27, 17, 6, 1); m.wall(48, 20, 7, 1); zExit(m, 74, 18, 4);
  for (const [x, y, w, h] of [R[0], R[1], R[2], R[4], R[5], R[6]]) for (let j = y + 2; j < y + h - 2; j += 3) for (let i = x + 2; i < x + w - 2; i += 5) m.prop(rng() < 0.75 ? 'lathe' : 'engine', i, j);
  for (let x = 9; x < 72; x += 9) m.prop('column', x, 19);
  zPut(m, [['table', 61, 5, 'cloth'], ['chair', 60, 5], ['sofa', 63, 3], ['wardrobe', 58, 3], ['wardrobe', 59, 3], ['tv', 67, 4], ['plant', 73, 3], ['table', 70, 9, ''], ['chair', 69, 9], ['radio', 72, 9], ['honor', 60, 10], ['workbench', 17, 15], ['workbench', 40, 15], ['workbench', 56, 23], ['locker', 20, 24], ['locker', 21, 24], ['locker', 22, 24], ['toolcart', 34, 23], ['toolcart', 63, 15], ['millstand', 25, 15], ['millstand', 44, 23], ['millstand', 69, 15], ['gasbarrel', 46, 15], ['barrel', 47, 23]]);
  wetFloor(m, 33, 19, 6, 4, 32, 22, rng, 4.2); steam(m, 24, 2, 0, 1, 5); zClutter(m, rng, ['toolcart', 'millstand', 'barrel', 'cablereel', 'scrap', 'pipestack'], 20);
  zDirt(m, rng, 280, ['grease', 'grease', 'swarf', 'swarf', 'oil', 'gear', 'rag', 'butt', 'rust', 'cable']);
  zLamps(m, rng, [[9, 19], [18, 19], [28, 21], [37, 18], [46, 18], [56, 17], [65, 20], [73, 20], [14, 8], [31, 8], [49, 8], [62, 7], [70, 7], [16, 31], [34, 31], [43, 31], [56, 31], [68, 31]], [220, 230, 200], 84, 0.7);
  const av = { x: 2, y: 18, d: 12 }; zCrew(m, rng, av, [[['radnik', 'radnik'], 8, 4, 21, 12], [['motoras', 'radnik'], 24, 4, 39, 12], [['kalem', 'motoras'], 42, 4, 56, 12], [['vohra', 'vohra', 'radnik'], 59, 4, 72, 12], [['radnik', 'motoras', 'kalem'], 20, 14, 70, 24], [['zavarivac', 'radnik'], 8, 27, 25, 35], [['motoras', 'kalem'], 28, 27, 48, 35], [['motoras', 'vohra', 'radnik'], 51, 27, 72, 35]]);
  zFolk(m, rng, ['slesar', 'slesar', 'slesar'], 15, 14, 70, 24); return m;
}
function zavPlating(rng) {
  const m = new MB(74, 40); m.liq = 'acid'; m.water = true; zIn(m, 17, 4); m.carve(6, 3, 62, 34, 'q');
  m.ws = new Array(m.w * m.h).fill(null); m.wall(21, 3, 1, 12); m.wall(21, 22, 1, 15); m.wall(37, 3, 1, 5); m.wall(37, 13, 1, 11); m.wall(37, 30, 1, 7); m.wall(53, 3, 1, 14); m.wall(53, 23, 1, 14); m.wall(6, 13, 8, 1); m.wall(6, 25, 10, 1);
  for (const [x, y, w, h] of [[9, 6, 8, 3], [9, 29, 8, 4], [24, 6, 3, 9], [30, 6, 4, 4], [25, 21, 9, 3], [25, 29, 9, 4], [40, 6, 10, 3], [40, 13, 3, 9], [46, 13, 4, 9], [40, 27, 10, 4], [56, 6, 9, 4], [57, 15, 3, 8], [63, 15, 2, 8], [56, 28, 9, 4]]) zLiquid(m, x, y, w, h);
  zBridge(m, 12, 6, 2, 3, 'g'); zBridge(m, 24, 10, 3, 2, 'g'); zBridge(m, 29, 21, 2, 3, 'g'); zBridge(m, 29, 29, 2, 4, 'g'); zBridge(m, 44, 6, 2, 3, 'g'); zBridge(m, 46, 17, 4, 2, 'g'); zBridge(m, 44, 27, 2, 4, 'g'); zBridge(m, 60, 6, 2, 4, 'g'); zBridge(m, 60, 28, 2, 4, 'g');
  zExit(m, 68, 17, 4);
  zPut(m, [['acidvat', 7, 3], ['acidvat', 17, 3], ['acidvat', 7, 35], ['acidvat', 22, 3], ['acidvat', 33, 12], ['acidvat', 34, 35], ['acidvat', 38, 24], ['acidvat', 51, 10], ['acidvat', 54, 12], ['acidvat', 54, 25], ['acidvat', 65, 35], ['acidvat', 22, 26], ['locker', 7, 14], ['locker', 8, 14], ['locker', 9, 14], ['bench', 7, 23], ['column', 35, 18], ['column', 51, 20], ['column', 19, 18], ['console', 38, 3], ['console', 39, 3], ['console', 66, 3], ['elec', 52, 3], ['gasbarrel', 19, 35], ['barrel', 20, 35]]);
  wetFloor(m, 22, 16, 6, 3, 22, 14, rng, 4); steam(m, 43, 36, 0, -1, 4.5); zClutter(m, rng, ['barrel', 'acidvat', 'toolcart', 'scrap', 'pipestack'], 14);
  zDirt(m, rng, 260, ['mold', 'mold', 'rust', 'slime', 'grease', 'puddle', 'drain', 'rag', 'bones']);
  zLamps(m, rng, [[10, 10], [18, 18], [12, 22], [24, 18], [29, 17], [36, 10], [45, 11], [45, 24], [52, 18], [60, 13], [61, 25], [66, 19], [13, 27], [29, 26], [36, 27], [52, 33]], [170, 230, 140], 80, 0.66);
  for (const [x, y] of [[13, 7], [13, 31], [25, 9], [32, 8], [29, 22], [29, 31], [45, 7], [41, 17], [48, 17], [45, 29], [60, 8], [58, 19], [64, 19], [60, 30]]) m.light(x * 16, y * 16, 52, [110, 255, 60], 0.55, 0);
  const av = { x: 2, y: 18, d: 12 }; zCrew(m, rng, av, [[['radnik', 'kiselinac'], 7, 3, 20, 12], [['kiselinac', 'radnik'], 7, 26, 20, 35], [['kiselinac', 'motoras'], 22, 4, 36, 18], [['radnik', 'kalem', 'kiselinac'], 22, 20, 36, 35], [['kiselinac', 'motoras', 'radnik'], 38, 4, 52, 20], [['kalem', 'kiselinac'], 38, 22, 52, 35], [['motoras', 'kiselinac', 'vohra'], 54, 4, 66, 35]]);
  zFolk(m, rng, ['slesar', 'slesar'], 7, 14, 18, 22); return m;
}
function zavAssembly(rng) {
  const m = new MB(88, 38); zIn(m, 16, 5); m.carve(6, 3, 76, 32, 'h');
  for (const x of [24, 46, 66]) { m.wall(x, 3, 1, 4); m.wall(x, 11, 1, 4); m.wall(x, 19, 1, 4); m.wall(x, 29, 1, 6); }
  zBelt(m, 9, 8, 69, 2, '>'); zBelt(m, 9, 16, 69, 2, '<'); zBelt(m, 9, 25, 69, 2, '>'); zExit(m, 82, 16, 5);
  for (const [x, y] of [[31, 8], [56, 16], [38, 25], [72, 25]]) { zPress(m, x, y, 1.7 + rng()); for (const [a, b] of [[x - 1, y - 1], [x + 2, y - 1], [x - 1, y + 2], [x + 2, y + 2]]) m.prop('pressframe', a, b); }
  for (let x = 11; x < 78; x += 6) for (const [y, t] of [[4, 'engine'], [12, 'workbench'], [21, 'engine'], [30, 'workbench'], [32, 'engine']]) if (rng() < 0.72) m.prop(rng() < 0.7 ? t : 'toolcart', x + (rng() * 2 | 0), y);
  zPut(m, [['crane', 27, 20], ['crane', 60, 11], ['console', 26, 6], ['console', 58, 15], ['console', 41, 24], ['locker', 6, 3], ['locker', 7, 3], ['locker', 8, 3], ['honor', 6, 33], ['gasbarrel', 23, 14], ['gasbarrel', 47, 33], ['gasbarrel', 80, 4], ['gasbarrel', 80, 5], ['elec', 65, 3], ['column', 16, 14], ['column', 36, 14], ['column', 52, 14], ['column', 76, 14], ['column', 16, 28], ['column', 52, 28], ['column', 60, 28], ['column', 78, 22]]);
  zFuel(m, [[22, 14], [20, 14], [18, 19], [14, 22]]); zFuel(m, [[79, 5], [77, 6], [73, 6], [69, 5]]); wetFloor(m, 48, 20, 6, 4, 47, 24, rng, 4); steam(m, 66, 30, -1, 0, 4);
  zClutter(m, rng, ['toolcart', 'barrel', 'engine', 'cablereel', 'scrap', 'pipestack'], 16); zDirt(m, rng, 260);
  zLamps(m, rng, [[9, 13], [18, 6], [18, 20], [30, 6], [30, 14], [30, 29], [40, 6], [40, 21], [42, 31], [52, 6], [54, 20], [54, 31], [62, 14], [70, 6], [72, 21], [72, 31], [80, 12], [80, 26], [12, 30]], [235, 225, 180], 84, 0.7);
  const av = { x: 2, y: 18, d: 13 }; zCrew(m, rng, av, [[['radnik', 'motoras'], 10, 3, 23, 7], [['radnik', 'radnik'], 10, 28, 23, 33], [['motoras', 'zavarivac'], 25, 11, 45, 14], [['kalem', 'motoras'], 25, 19, 45, 23], [['klipan'], 48, 11, 65, 14], [['radnik', 'kalem'], 47, 3, 65, 6], [['motoras', 'radnik'], 47, 28, 65, 33], [['motoras', 'zavarivac', 'kalem'], 67, 10, 80, 23], [['klipan', 'motoras'], 67, 28, 80, 33]]);
  zFolk(m, rng, ['slesar', 'slesar', 'slesar'], 10, 10, 60, 23); return m;
}
function zavTest(rng) {
  const m = new MB(80, 40); zIn(m, 17, 5); m.carve(6, 16, 68, 7, 'h'); zExit(m, 74, 17, 4);
  for (let k = 0; k < 6; k++) for (const s of [0, 1]) {   // twelve cells with a motor on the stand
    const x = 7 + k * 11, y = s ? 24 : 4; m.carve(x, y, 10, 11, 'k'); for (const a of [4, 5]) { m.carve(x + a, s ? 23 : 15, 1, 1, 'k'); m.door(x + a, s ? 23 : 15, 'k', true); }
    if (k && rng() < 0.6) m.door(x - 1, y + 3 + (rng() * 5 | 0), 'k', false);
    m.prop('testmotor', x + 4, y + 4); m.prop('console', x, s ? y : y + 10); m.prop(pick(rng, ['gasbarrel', 'gasbarrel', 'barrel']), x + 9, s ? y + 10 : y); m.prop(pick(rng, ['gasbarrel', 'toolcart', 'locker']), x + 8, s ? y + 10 : y); m.prop(pick(rng, ['pipestack', 'workbench']), x, s ? y + 9 : y + 1);
    m.light((x + 5) * 16, (y + 5.5) * 16, 78, k % 3 === 1 ? [255, 90, 60] : [230, 220, 190], 0.65, rng() < 0.35 ? 1 : 0);
    if ((k + s) % 2 === 0) zFuel(m, s ? [[x + 8, y + 9], [x + 7, y + 6], [x + 5, y + 2], [x + 5, y - 3]] : [[x + 8, y + 1], [x + 7, y + 5], [x + 5, y + 8], [x + 5, y + 13]]);
  }
  zFlame(m, 28, 4, 0, 1, 5.5, 2.6); zFlame(m, 50, 34, 0, -1, 5.5, 3); steam(m, 40, 23, 0, -1, 5); wetFloor(m, 58, 18, 6, 3, 57, 22, rng, 4.2);
  zClutter(m, rng, ['column', 'toolcart', 'cablereel', 'barrel'], 9, 9, 16, 72, 22); zDirt(m, rng, 230);
  zLamps(m, rng, [[9, 19], [18, 19], [28, 19], [38, 19], [48, 19], [58, 19], [68, 19]], [255, 200, 130], 80, 0.7);
  const av = { x: 2, y: 19, d: 13 }; const cells = [['radnik', 'motoras'], ['kalem'], ['motoras', 'zavarivac'], ['klipan'], ['gorionik'], ['motoras', 'kalem'], ['radnik'], ['motoras', 'motoras'], ['zavarivac', 'radnik'], ['kalem', 'gorionik'], ['klipan'], ['motoras', 'radnik']];
  cells.forEach((l, q) => { const x = 7 + (q >> 1) * 11, y = q & 1 ? 24 : 4; crewIn(m, rng, l, x + 1, y + 1, x + 8, y + 9, av); }); zCrew(m, rng, av, [[['vohra', 'motoras', 'vohra'], 26, 16, 72, 22]]);
  zFolk(m, rng, ['slesar', 'slesar'], 15, 16, 60, 22); return m;
}
function zavFuel(rng) {
  const m = new MB(78, 42); zIn(m, 18, 5); m.carve(6, 3, 66, 36, 'k');
  for (const x of [22, 39, 56]) { m.wall(x, 3, 1, 5); m.wall(x, 12, 1, 7); m.wall(x, 23, 1, 7); m.wall(x, 34, 1, 5); } m.wall(28, 20, 6, 1); m.wall(45, 20, 6, 1); m.wall(61, 14, 5, 1); m.wall(61, 27, 5, 1);
  for (const x of [8, 14, 25, 32, 42, 48, 59, 66]) for (const y of [5, 11, 25, 32]) m.prop('fueltank', x, y); zExit(m, 72, 19, 4);
  zPut(m, [['gasbarrel', 12, 8], ['gasbarrel', 13, 8], ['gasbarrel', 23, 9], ['gasbarrel', 29, 15], ['gasbarrel', 30, 15], ['gasbarrel', 40, 21], ['gasbarrel', 47, 29], ['gasbarrel', 57, 10], ['gasbarrel', 58, 21], ['gasbarrel', 63, 22], ['gasbarrel', 24, 36], ['gasbarrel', 37, 36], ['gasbarrel', 54, 36], ['barrel', 20, 22], ['barrel', 21, 37], ['console', 40, 3], ['console', 41, 3], ['booth', 52, 16], ['crane', 18, 28], ['elec', 23, 3]]);
  zFuel(m, [[13, 9], [17, 9], [21, 10], [27, 9], [31, 14]]); zFuel(m, [[30, 16], [31, 18], [37, 20], [40, 20], [43, 18]]); zFuel(m, [[47, 30], [44, 30], [38, 31], [32, 30], [25, 35]]); zFuel(m, [[58, 11], [54, 10], [47, 9], [41, 10]]); zFuel(m, [[62, 22], [59, 24], [57, 31], [55, 35]]);
  zFlame(m, 45, 21, 0, 1, 4.5, 3); steam(m, 22, 17, 1, 0, 4.5); zClutter(m, rng, ['gasbarrel', 'barrel', 'pipestack', 'toolcart', 'column'], 20); zDirt(m, rng, 260, ['grease', 'grease', 'gas', 'oil', 'rust', 'rag', 'cable', 'puddle']);
  zLamps(m, rng, [[9, 20], [18, 19], [14, 9], [14, 30], [26, 21], [31, 10], [31, 24], [31, 37], [41, 14], [47, 10], [47, 23], [47, 31], [54, 21], [60, 18], [66, 10], [66, 23], [66, 37], [70, 21]], [255, 180, 100], 82, 0.68);
  const av = { x: 2, y: 20, d: 13 }; zCrew(m, rng, av, [[['zavarivac', 'motoras'], 8, 4, 21, 14], [['vohra', 'motoras'], 8, 24, 21, 37], [['motoras', 'kalem', 'gorionik'], 24, 4, 38, 18], [['zavarivac', 'motoras'], 24, 22, 38, 37], [['klipan', 'vohra'], 40, 4, 55, 18], [['kalem', 'motoras', 'zavarivac'], 40, 22, 55, 37], [['gorionik', 'motoras', 'klipan'], 57, 4, 70, 24], [['kalem', 'motoras', 'vohra'], 57, 25, 70, 37]]);
  zFolk(m, rng, ['slesar'], 8, 16, 20, 23); return m;
}
function zavDrains(rng) {
  const m = new MB(84, 46); m.liq = 'oil'; m.water = true; const HY_ = [4, 19, 34], VX = [9, 38, 66];
  for (const y of HY_) m.carve(2, y, 78, 7, 'k'); for (const x of VX) m.carve(x, 4, 7, 37, 'k');
  for (const y of HY_) zLiquid(m, 7, y + 2, 71, 3); for (const x of VX) zLiquid(m, x + 2, 6, 3, 33);
  for (const x of VX) for (const y of HY_) { zBridge(m, x + 2, y, 3, 2, 'g'); zBridge(m, x + 2, y + 5, 3, 2, 'g'); }
  for (const y of HY_) for (const x of [20, 30, 49, 58, 75]) zBridge(m, x + (y % 3), y + 2, 2, 3, 'g'); for (const x of VX) for (const y of [13, 28]) zBridge(m, x + 2, y, 3, 2, 'g');
  zRoom(m, 19, 11, 15, 8, 'k', [[25, 11], [26, 11], [26, 18]]); zRoom(m, 49, 26, 14, 8, 'k', [[55, 26], [56, 26], [55, 33]]); zRoom(m, 49, 11, 14, 8, 'k', [[54, 11], [55, 18], [56, 18]]); zRoom(m, 19, 26, 15, 8, 'k', [[25, 26], [27, 33], [28, 33]]);
  m.carve(2, 4, 5, 7, 'k'); zStart(m, 3, 7); m.light(3 * 16, 7 * 16, 76, [220, 225, 200], 0.7, 0); zExit(m, 79, 35, 5); m.res(3, 6);
  zPut(m, [['embrion', 21, 13], ['embrion', 23, 13], ['embrion', 31, 13], ['embrion', 31, 16], ['engine', 21, 16], ['embrion', 51, 28], ['embrion', 53, 28], ['embrion', 60, 28], ['embrion', 60, 31], ['workbench', 51, 31], ['acidvat', 51, 13], ['acidvat', 58, 13], ['console', 61, 16], ['locker', 50, 16], ['engine', 21, 28], ['engine', 21, 30], ['gasbarrel', 32, 28], ['gasbarrel', 32, 29], ['barrel', 20, 32], ['cablereel', 30, 31]]);
  zFuel(m, [[31, 29], [28, 30], [27, 32]]); wetFloor(m, 24, 14, 5, 3, 20, 12, rng, 3.8); steam(m, 47, 18, 0, 1, 1.5);
  zClutter(m, rng, ['barrel', 'embrion', 'cablereel', 'scrap', 'column'], 10); zDirt(m, rng, 330, ['grease', 'grease', 'vein', 'vein', 'oil', 'rust', 'cable', 'bones', 'slime']);
  zLamps(m, rng, [[12, 7], [22, 5], [32, 10], [42, 7], [54, 5], [70, 7], [12, 15], [41, 15], [69, 14], [6, 22], [22, 22], [34, 25], [54, 20], [76, 22], [12, 30], [41, 29], [69, 30], [6, 37], [24, 35], [44, 40], [58, 35], [70, 40]], [230, 150, 90], 78, 0.62); for (const [x, y] of [[26, 15], [56, 15], [26, 30], [56, 30]]) m.light(x * 16, y * 16, 76, [255, 80, 50], 0.6, 1);
  const av = { x: 3, y: 7, d: 13 }; zCrew(m, rng, av, [[['motoras', 'kalem'], 20, 12, 32, 17], [['klipan', 'motoras'], 50, 27, 61, 32], [['kiselinac', 'motoras'], 50, 12, 61, 17], [['zavarivac', 'gorionik'], 20, 27, 32, 32], [['motoras', 'kalem'], 45, 4, 80, 10], [['motoras', 'klipan'], 45, 19, 80, 25], [['motoras', 'kalem'], 2, 19, 34, 25], [['gorionik', 'motoras', 'kalem', 'motoras'], 20, 34, 76, 40]]);
  const wet = [[24, 8], [34, 7], [50, 7], [41, 16], [18, 22], [64, 22], [68, 32], [28, 37], [73, 37]]; for (const [x, y] of wet) if (m.g[y][x] === 'W') m.enemies.push({ kind: 'mazutnik', x: x * 16 + 8, y: y * 16 + 8, lurk: 72, ang: 0 });
  return m;
}
function zavHeart(rng) {
  const m = new MB(68, 50); m.liq = 'oil'; m.water = true; const cx = 35, cy = 25;
  for (let y = 2; y < 48; y++) for (let x = 11; x < 60; x++) { const d = Math.hypot((x + 0.5 - cx) / 23.5, (y + 0.5 - cy) / 21.5); if (d < 1) m.g[y][x] = 'k'; }
  m.carve(2, 22, 13, 6, 'k'); m.wall(9, 22, 1, 2); m.wall(9, 26, 1, 2); zStart(m, 3, 24); m.light(4 * 16, 25 * 16, 80, [220, 225, 200], 0.7, 0);
  for (const [x, y] of [[19, 10], [49, 10], [19, 38], [49, 38]]) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i, j) < 2.3 && m.g[y + j][x + i] === 'k') zLiquid(m, x + i, y + j, 1, 1);
  m.prop('majka', 32, 22); m.mother = { x: 32 * 16 + 56, y: 22 * 16 + 48 };
  zPut(m, [['feeder', 35, 5], ['feeder', 55, 25], ['feeder', 35, 44], ['feeder', 16, 17]]);
  for (const [x, y] of [[25, 15], [35, 12], [45, 15], [48, 25], [45, 34], [35, 37], [25, 34], [22, 24]]) { m.prop('column', x, y); m.prop('column', x + 1, y); }
  // four iron floors under current, switched on by the mother herself
  const plate = (x, y, w, h) => { const cells = []; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m.floor(i, j) && m.g[j][i] !== 'W' && m.occ[i + j * m.w] !== 2) { m.g[j][i] = 'g'; cells.push([i, j]); } (m.hz ||= []).push({ t: 'arc', cells, hold: true, off: 99, warn: 1, on: 1.3, cx: (x + w / 2) * 16, cy: (y + h / 2) * 16 }); };
  plate(27, 14, 17, 6); plate(27, 30, 17, 6); plate(24, 20, 7, 10); plate(40, 20, 7, 10);
  m.vents = [{ x: 22, y: 13 }, { x: 49, y: 14 }, { x: 22, y: 36 }, { x: 49, y: 35 }, { x: 53, y: 20 }];
  for (const [x, y] of [[27, 6], [43, 6], [27, 43], [43, 43], [56, 19], [56, 31], [14, 31], [14, 19]]) m.prop('embrion', x, y); zPut(m, [['gasbarrel', 21, 19], ['gasbarrel', 21, 30], ['gasbarrel', 51, 30], ['gasbarrel', 50, 18], ['engine', 30, 7], ['engine', 39, 42], ['barrel', 5, 22], ['barrel', 6, 27], ['console', 3, 22], ['console', 4, 22]]);
  zFuel(m, [[20, 20], [19, 22], [19, 27], [20, 30]]); zFuel(m, [[52, 30], [52, 28], [52, 22], [51, 19]]);
  zDirt(m, rng, 250, ['vein', 'vein', 'vein', 'grease', 'oil', 'rust', 'cable', 'blood', 'gear', 'bones']);
  zLamps(m, rng, [[22, 9], [47, 9], [22, 40], [47, 40], [16, 25], [55, 29]], [255, 80, 40], 92, 0.7); m.light(m.mother.x, m.mother.y, 170, [255, 120, 60], 0.85, 0); m.light(35.5 * 16, 14 * 16, 80, [255, 170, 100], 0.6, 0); m.light(35.5 * 16, 34 * 16, 80, [255, 170, 100], 0.6, 0);
  zExit(m, 58, 24, 3); m.enemies.push({ kind: 'majka', x: m.mother.x, y: m.mother.y, fixed: true, ang: Math.PI / 2 });
  m.enemy('motoras', 24, 9, null, { ang: 1 }); m.enemy('motoras', 25, 40, null, { ang: -1 }); m.enemy('kalem', 30, 10, null, { ang: 1.4 }); m.enemy('kalem', 41, 39, null, { ang: 1.4 });
  return m;
}

LEVELS.push({ name: 'Borisoglebskij Motorni Zavod', sub: 'dole, do gvozdenog srca', sections: 9, build: buildZavod, songs: [8, 8, 8, 8, 8, 9, 9, 9, 9] });
