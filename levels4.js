'use strict';
// Level 6. Extra floors: l hospital linoleum  j dirty white lab tiles  u padded floor
//                        W is formalin (m.liq = 'formalin') in the vivarium

// ======================================================================= Level 6: KLINIČKI CENTAR IVANOVO
// The hero wakes up strapped to a chair in psychiatry, then proctology → admission → wards → operating block → the chief doctor's floor.
// Then the lift behind his bookcase, down: laboratory → cells → vivarium → operating theatre number zero.
const IV = [
  // k: the seed every part was drawn with, so the old ones look as they always did
  { name: 'Psihijatrija', f: ivPsych, dark: 0.5, k: 3 }, { name: 'Proktologija', f: ivProct, dark: 0.42, k: 9 }, { name: 'Prijemno', f: ivAdmission, dark: 0.36, k: 0 }, { name: 'Traumatologija', f: ivWards, dark: 0.42, k: 1 }, { name: 'Operacioni blok', f: ivSurgery, dark: 0.46, k: 2 }, { name: 'Glavvrač', f: ivChief, dark: 0.34, k: 4 },
  { name: 'Laboratorija', f: ivLab, dark: 0.5, k: 5 }, { name: 'Ćelije', f: ivCells, dark: 0.58, k: 6 }, { name: 'Vivarijum', f: ivVivarium, dark: 0.55, k: 7 }, { name: 'Operaciona sala 0', f: ivZero, dark: 0.5, k: 8 },
];
// things pushed against the walls, never in a doorway
function wallClutter(m, rng, types, n, x0 = 1, y0 = 1, x1 = m.w - 2, y1 = m.h - 2) {
  for (let t = 0; t < n * 14 && n > 0; t++) { const x = x0 + (rng() * (x1 - x0 + 1) | 0), y = y0 + (rng() * (y1 - y0 + 1) | 0), W_ = (a, b) => (m.g[b] || [])[a] === '#'; if (m.occ[x + y * m.w] || !m.floor(x, y) || m.g[y][x] === 'W' || !(W_(x - 1, y) || W_(x + 1, y) || W_(x, y - 1) || W_(x, y + 1))) continue; if (m.prop(pick(rng, types), x, y)) n--; }
}
function buildSkobokino(si) {
  const Z = IV[si], rng = mkRng(30600 + Z.k * 719), m = Z.f(rng); m.label = `${si + 1}. ${Z.name}`; m.ambient = Z.dark;
  m.decor = m.decor.filter(d => m.floor(d.x >> 4, d.y >> 4) && m.g[d.y >> 4][d.x >> 4] !== 'W'); if (Z.f !== ivChief && Z.f !== ivZero) weakWalls(m, mkRng(6100 + Z.k));
  return m;
}
const HOSP = [225, 240, 225], LABC = [170, 235, 205];
const hDirt = (m, rng, n, types) => zDirt(m, rng, n, types || ['dirt', 'paper', 'gauze', 'gauze', 'tilecrack', 'tilecrack', 'vial', 'puddle', 'blood', 'butt', 'clothes', 'shoes']);
const hIn = (m, y, h, f = '~') => { m.carve(1, y, 5, h, f); for (let j = y; j < y + h; j++) { m.deco('stairs', 18, j * 16 + 2); m.deco('stairs', 34, j * 16 + 2); for (let i = 1; i < 9; i++) m.res(i, j); } m.light(3 * 16, (y + h / 2) * 16, 78, HOSP, 0.7, 0); zStart(m, 2, y + (h >> 1)); };
// whatever stood in front of a new door is carried away
const clearAt = (m, x, y) => { m.props = m.props.filter(p => { const P = PROPS[p.type]; if (x < p.x || y < p.y || x >= p.x + P.w || y >= p.y + P.h) return true; for (let j = p.y; j < p.y + P.h; j++) for (let i = p.x; i < p.x + P.w; i++) m.occ[i + j * m.w] = 0; return false; }); };
const doorsH = (m, y, f, xs) => { for (const x of xs) { clearAt(m, x, y - 1); clearAt(m, x, y + 1); m.door(x, y, f, true); } };
const doorsV = (m, x, f, ys) => { for (const y of ys) { clearAt(m, x - 1, y); clearAt(m, x + 1, y); m.door(x, y, f, false); } };
// one room with its furniture along the walls; the middle stays free to fight in
function hRoom(m, rng, x, y, w, h, kind, f) {
  const F = { ward: 'l', exam: 'l', op: ';', prep: ';', bath: ';', store: ',', office: '=', nurse: 'l', xray: 'l', lab: 'j', cell: 'u', day: 'l', kitchen: ';', staff: '.' }; m.carve(x, y, w, h, f || F[kind] || 'l');
  const X = x + w - 1, Y = y + h - 1, P = (t, a, b, v) => m.prop(t, a, b, v), any = l => pick(rng, l), dc = (t, n) => { for (let k = 0; k < n; k++) m.deco(t, (x + rng() * w) * 16, (y + rng() * h) * 16); };
  const L = (r = 84, col = HOSP, i = 0.74) => m.light((x + w / 2) * 16, (y + h / 2) * 16, r, col, i, rng() < 0.26 ? 1 : 0);
  if (kind === 'ward') {   // six beds at most, the way the norm says; a stand and a chair between them
    for (let a = x, k = 0; a <= X && k < 4; a += 3, k++) { P('hbed', a, y); if (rng() < 0.6) P(any(['ivstand', 'chair', 'medcab', 'ivstand']), a + 1, y); }
    if (h >= 7) for (let a = x + (w % 3 === 0 ? 1 : 0), k = 0; a <= X && k < 3; a += 3, k++) { P('hbed', a, Y - 1); if (rng() < 0.45) P(any(['ivstand', 'chair', 'wheelchair']), a + 1, Y); }
    if (rng() < 0.4) P('sink', X, y + (h >> 1)); dc('gauze', 3); dc('clothes', 2); dc('shoes', 1); L();
  } else if (kind === 'exam') { P('desk', x + 1, y, 'white'); P('chair', x + 1, y + 1); P('gurney', x, Y); P('screen', x + 2, Y); P('screen', x + 3, Y); P('medcab', X, y); P('medcab', X - 1, y); P('sink', X, Y); P('ivstand', X, y + 3); dc('paper', 4); dc('vial', 2); L(); }
  else if (kind === 'op') {
    const cx = x + (w >> 1) - 1, cy = y + (h >> 1); P('optable', cx, cy); P('anest', cx + 3, cy); P('traytable', cx - 2, cy); P('traytable', cx, cy + 2); P('ivstand', cx + 1, cy - 2);
    for (let a = x; a <= X; a += 1) if (rng() < 0.34) P(any(['medcab', 'medcab', 'traytable', 'oxy', 'sink']), a, y); P('oxy', X, Y); P('gurney', x, Y); dc('blood', 9); dc('gauze', 5); dc('vial', 4); L(96);
  } else if (kind === 'prep') { for (let a = x; a <= X; a += 2) P('sink', a, y); P('washer', x, Y); P('washer', x + 1, Y); P('locker', X, Y); P('locker', X - 1, Y); P('gurney', x + 1, y + (h >> 1)); dc('puddle', 5); dc('clothes', 3); L(76); }
  else if (kind === 'bath') { for (let a = x; a < X; a += 3) P('tub', a, y); for (let b = y + 2; b <= Y; b += 2) P('toilet', X, b); P('sink', x, Y); P('sink', x + 1, Y); P('washer', x + 3, Y); dc('puddle', 9); dc('mold', 7); L(70, [190, 225, 190], 0.6); }
  else if (kind === 'store') { P('oxy', x, y); P('oxy', x + 1, y); P('oxy', x, y + 1); for (let a = x + 3; a <= X; a++) P(any(['medcab', 'crate', 'locker', 'bags', 'medcab']), a, y); P('wheelchair', x, Y); P('wheelchair', x + 1, Y); P('gurney', X - 2, Y); P('mattress', X - 2, Y - 2); P('ivstand', x + 3, Y); dc('gauze', 4); dc('dirt', 4); L(74, [255, 220, 160], 0.6); }
  else if (kind === 'office') { P('desk', x + 2, y + 1); P('chair', x + 2, y + 2); P('bookcase', x, y); P('bookcase', x + 1, y); P('bookcase', X, y); P('sofa', X - 2, Y); P('plant', x, Y); P('medcab', X, y + 2); P('wardrobe', X, y + 3); dc('paper', 6); L(84, [255, 220, 160]); }
  else if (kind === 'nurse') { P('desk', x + 1, y + 2, 'white'); P('chair', x + 1, y + 1); P('medcab', x, y); P('medcab', X, y); P('medcab', X - 1, y); P('sofa', X - 2, Y); P('tv', x, Y); P('fridge', x + 1, Y); dc('paper', 3); dc('vial', 3); L(80, [255, 230, 180]); }
  else if (kind === 'xray') { P('xray', x + (w >> 1) - 1, y + 1); P('screen', x + 1, Y - 2); P('screen', x + 2, Y - 2); P('screen', x + 3, Y - 2); P('desk', x + 1, Y); P('chair', x, Y - 1); P('elec', X, y); P('medcab', X, Y); dc('paper', 5); dc('cable', 3); L(80, [160, 200, 255], 0.7); }
  else if (kind === 'staff') { P('table', x + 2, y + 2, 'cloth'); P('chair', x + 1, y + 2); P('chair', x + 3, y + 2); P('stove', X, y); P('sink', X - 1, y); P('fridge', x, y); P('sofa', x + 1, Y); P('tv', X, Y); for (let a = x + 4; a < X - 1; a++) P('locker', a, Y); dc('bottle', 3); dc('butt', 5); L(80, [255, 215, 150]); }
  else if (kind === 'day') { for (let a = x + 1; a < X - 1; a += 4) { P('sofa', a, y + 2); P('table', a, y + (h >> 1) + 1, ''); P('chair', a + 1, y + (h >> 1) + 1); } P('tv', x + (w >> 1), y); P('plant', x, y); P('plant', X, y); dc('paper', 5); dc('shoes', 3); L(92); }
  else if (kind === 'kitchen') { for (let a = x; a <= X; a += 1) if (rng() < 0.7) P(any(['stove', 'sink', 'fridge', 'steeltable', 'stove']), a, y); P('steeltable', x + 1, y + (h >> 1)); P('steeltable', x + 4, y + (h >> 1)); P('sack', x, Y); P('milk', x + 1, Y); L(80, [255, 220, 170]); }
  else if (kind === 'lab') { P('labbench', x, y); P('labbench', x + 2, y); P('centrifuge', x + 4, y); P('specimen', X, y); P('specimen', X, y + 1); P('labbench', x, Y); P('fridge', X, Y); P('medcab', X - 1, Y); dc('vial', 5); dc('paper', 3); L(82, LABC); }
}
const hall2 = (m, rng, x0, x1, y, step = 8) => { for (let x = x0; x <= x1; x += step) m.light((x + 0.5) * 16, y * 16, 84, HOSP, 0.72, rng() < 0.3 ? 1 : 0); };
const patients = (m, rng, n, x0, y0, x1, y1) => { for (let k = 0; k < n; k++) { const s = m.freeSpot(x0, y0, x1, y1, rng); if (s) m.npc(pick(rng, ['bolnik', 'bolnik', 'bolnik', 'sestrica', 'babka']), s.x, s.y, { role: rng() < 0.45 ? 'act' : 'wander', act: pick(rng, ['smoke', 'smoke', 'drink']), ang: rng() * 6.28 }); } };

function ivAdmission(rng) {
  const m = new MB(76, 38); m.carve(1, 10, 9, 17, ','); m.carve(1, 16, 9, 5, '%'); zStart(m, 2, 18); m.prop('ambulance', 2, 11); m.prop('ambulance', 4, 23); m.prop('bags', 9, 10); m.light(6 * 16, 18 * 16, 90, [190, 205, 235], 0.6, 0);
  doorsV(m, 10, ',', [17, 18, 19]); m.carve(11, 12, 18, 13, 'l');
  for (let x = 14; x < 24; x++) m.prop('counter', x, 14); m.prop('elec', 28, 24); for (const [t, x, y] of [['bench', 13, 23], ['bench', 16, 23], ['bench', 21, 23], ['bench', 13, 20], ['bench', 24, 20], ['plant', 11, 12], ['plant', 28, 12], ['gurney', 25, 16], ['wheelchair', 12, 17], ['honor', 17, 12]]) m.prop(t, x, y);
  doorsV(m, 29, 'l', [17, 18]); m.carve(30, 16, 40, 5, 'l'); m.wall(30, 20, 40, 1);
  hRoom(m, rng, 11, 3, 8, 8, 'nurse'); hRoom(m, rng, 20, 3, 9, 8, 'staff'); doorsH(m, 11, 'l', [13, 14, 25]); doorsV(m, 19, 'l', [8]);
  hRoom(m, rng, 11, 26, 9, 9, 'store'); hRoom(m, rng, 21, 26, 8, 9, 'exam'); doorsH(m, 25, 'l', [15, 19, 24]); doorsV(m, 20, 'l', [31]);
  hRoom(m, rng, 30, 5, 9, 10, 'exam'); hRoom(m, rng, 40, 5, 11, 10, 'xray'); hRoom(m, rng, 52, 5, 9, 10, 'op'); hRoom(m, rng, 62, 5, 8, 10, 'store'); doorsH(m, 15, 'l', [33, 34, 45, 46, 55, 56, 66]); doorsV(m, 39, 'l', [11]); doorsV(m, 61, 'l', [9]);
  hRoom(m, rng, 30, 21, 13, 11, 'ward'); hRoom(m, rng, 44, 21, 8, 11, 'bath'); hRoom(m, rng, 53, 21, 17, 11, 'ward'); doorsH(m, 20, 'l', [35, 36, 47, 58, 59, 66]); doorsV(m, 43, 'l', [27]); doorsV(m, 52, 'l', [26]); doorsV(m, 29, 'l', [30]);
  zExit(m, 70, 16, 4, '~'); hall2(m, rng, 33, 68, 18); for (const x of [15, 24]) m.light(x * 16, 18 * 16, 92, HOSP, 0.75, 0);
  for (const [t, x, y] of [['gurney', 38, 16], ['bench', 49, 19], ['ivstand', 60, 16], ['wheelchair', 43, 19], ['oxy', 69, 21]]) m.prop(t, x, y);
  zClutter(m, rng, ['ivstand', 'wheelchair', 'gurney', 'chair', 'bags', 'traytable'], 12); wallClutter(m, rng, ['chair', 'bags', 'ivstand', 'wheelchair', 'medcab', 'crate', 'plant', 'locker', 'oxy'], 34, 11); hDirt(m, rng, 210);
  const av = { x: 2, y: 18, d: 13 }; zCrew(m, rng, av, [[['obezb', 'sanitar'], 12, 15, 27, 23], [['sestra', 'obezb'], 12, 4, 27, 9], [['sanitar'], 12, 27, 27, 33], [['doktor', 'sestra'], 31, 6, 50, 13], [['hirurg', 'doktor'], 53, 6, 69, 13], [['sanitar', 'doktor', 'obezb'], 34, 16, 66, 19], [['ludak', 'sestra'], 31, 22, 51, 30], [['sanitar', 'obezb', 'doktor'], 54, 22, 69, 30]]);
  patients(m, rng, 6, 12, 15, 27, 23); patients(m, rng, 3, 31, 16, 60, 30); return m;
}
function ivWards(rng) {   // a ring corridor, wards outside, treatment rooms in the core
  const m = new MB(80, 41); hIn(m, 18, 4); for (const [x, y, w, h] of [[6, 12, 66, 3], [6, 25, 66, 3], [6, 12, 3, 16], [38, 12, 3, 16], [69, 12, 3, 16]]) m.carve(x, y, w, h, 'l');
  const T_ = ['ward', 'bath', 'ward', 'ward', 'exam', 'ward'], B_ = ['ward', 'ward', 'day', 'ward', 'store'];
  T_.forEach((k, q) => { const x = 6 + q * 11; hRoom(m, rng, x, 2, 10, 9, k); doorsH(m, 11, 'l', [x + 4, x + 5]); if (q && rng() < 0.55) doorsV(m, x - 1, 'l', [6]); });
  B_.forEach((k, q) => { const x = 6 + q * 14, w = q === 4 ? 10 : 13; hRoom(m, rng, x, 29, w, 10, k); doorsH(m, 28, 'l', [x + 5, x + 6]); if (q && rng() < 0.55) doorsV(m, x - 1, 'l', [34]); });
  hRoom(m, rng, 10, 16, 12, 8, 'nurse'); hRoom(m, rng, 23, 16, 14, 8, 'exam'); hRoom(m, rng, 42, 16, 13, 8, 'op'); hRoom(m, rng, 56, 16, 12, 8, 'staff');
  doorsH(m, 15, 'l', [15, 29, 47, 61]); doorsH(m, 24, 'l', [18, 32, 51, 64]); doorsV(m, 22, 'l', [20]); doorsV(m, 55, 'l', [19]); doorsV(m, 9, 'l', [19]);
  zExit(m, 72, 18, 4, '~'); hall2(m, rng, 10, 70, 13.5, 9); hall2(m, rng, 10, 70, 26.5, 9); wetFloor(m, 24, 25, 6, 3, 22, 26, rng, 4.2); steam(m, 55, 11, 0, 1, 3);
  for (const [t, x, y] of [['gurney', 17, 12], ['gurney', 50, 27], ['ivstand', 33, 12], ['wheelchair', 60, 12], ['bench', 42, 12], ['bench', 12, 27], ['wheelchair', 6, 26], ['oxy', 71, 12]]) m.prop(t, x, y);
  zClutter(m, rng, ['ivstand', 'wheelchair', 'gurney', 'chair', 'bags', 'traytable'], 14); wallClutter(m, rng, ['chair', 'bags', 'ivstand', 'wheelchair', 'medcab', 'mattress', 'plant', 'locker', 'crate'], 40, 9); hDirt(m, rng, 300);
  const av = { x: 2, y: 20, d: 12 }; zCrew(m, rng, av, [[['sestra', 'ludak'], 7, 3, 26, 9], [['ludak', 'doktor'], 28, 3, 48, 9], [['sanitar', 'ludak'], 50, 3, 71, 9], [['sanitar', 'doktor'], 11, 17, 36, 23], [['hirurg', 'sestra'], 43, 17, 54, 23], [['obezb', 'sanitar'], 57, 17, 67, 23], [['ludak', 'ludak'], 7, 30, 32, 37], [['doktor', 'ludak'], 35, 30, 60, 37], [['sanitar', 'obezb'], 40, 25, 71, 27], [['obezb'], 30, 12, 66, 14]]);
  m.enemies.push({ kind: 'ranjenik', x: 62 * 16 + 8, y: 26 * 16 + 8, ang: Math.PI, fixed: true });   // the major from floor 1, if the hero let him live
  patients(m, rng, 7, 8, 3, 70, 37); return m;
}
function ivSurgery(rng) {   // four operating rooms round a clean cross corridor that is not clean
  const m = new MB(76, 43); hIn(m, 19, 4); m.carve(6, 18, 64, 5, 'l'); m.carve(35, 3, 5, 37, 'l');
  hRoom(m, rng, 6, 3, 17, 14, 'op'); hRoom(m, rng, 24, 3, 10, 14, 'prep'); hRoom(m, rng, 41, 3, 10, 14, 'store'); hRoom(m, rng, 52, 3, 18, 14, 'op');
  hRoom(m, rng, 6, 24, 11, 15, 'staff'); hRoom(m, rng, 18, 24, 16, 15, 'op'); hRoom(m, rng, 41, 24, 17, 15, 'op'); hRoom(m, rng, 59, 24, 11, 15, 'prep');
  doorsH(m, 17, 'l', [12, 13, 28, 46, 60, 61]); doorsH(m, 23, 'l', [10, 25, 26, 48, 49, 64]); doorsV(m, 23, ';', [8, 9]); doorsV(m, 34, 'l', [7, 32]); doorsV(m, 40, 'l', [10, 30]); doorsV(m, 51, ';', [6, 7]); doorsV(m, 17, 'l', [33]); doorsV(m, 58, ';', [29, 30]);
  zExit(m, 70, 18, 5, '~'); steam(m, 28, 2, 0, 1, 5); wetFloor(m, 36, 26, 4, 5, 37, 39, rng, 3.8);
  // glass between the washing room and the theatre, so everybody sees who is coming
  for (const [x, y, v] of [[14, 14, 'h'], [15, 14, 'h'], [16, 14, 'h'], [55, 14, 'h'], [56, 14, 'h'], [57, 14, 'h'], [22, 27, 'h'], [23, 27, 'h'], [50, 27, 'h'], [51, 27, 'h'], [52, 27, 'h']]) m.prop('glasswall', x, y, v);
  for (const [t, x, y] of [['gurney', 20, 18], ['gurney', 52, 22], ['oxy', 35, 3], ['oxy', 39, 39], ['bench', 42, 18], ['morgue', 36, 3], ['locker', 32, 24], ['bench', 26, 22], ['wheelchair', 41, 18]]) m.prop(t, x, y);
  zClutter(m, rng, ['ivstand', 'traytable', 'gurney', 'oxy', 'traytable', 'medcab'], 16); wallClutter(m, rng, ['medcab', 'oxy', 'ivstand', 'traytable', 'locker', 'gurney', 'bags', 'wheelchair'], 36, 9); hDirt(m, rng, 280, ['blood', 'blood', 'gauze', 'gauze', 'vial', 'tilecrack', 'puddle', 'bones', 'paper']);
  hall2(m, rng, 9, 68, 20.5, 9); for (const y of [7, 14, 28, 35]) m.light(37.5 * 16, y * 16, 78, HOSP, 0.68, rng() < 0.4 ? 1 : 0);
  const av = { x: 2, y: 21, d: 12 }; zCrew(m, rng, av, [[['hirurg', 'doktor'], 8, 4, 21, 15], [['sestra'], 25, 5, 33, 15], [['doktor', 'sanitar'], 42, 5, 50, 15], [['hirurg', 'hirurg', 'sestra'], 53, 4, 69, 15], [['sanitar', 'obezb'], 7, 26, 16, 37], [['hirurg', 'doktor', 'sestra'], 19, 25, 33, 37], [['doktor', 'hirurg'], 42, 25, 57, 37], [['obezb', 'sestra'], 60, 26, 69, 37], [['obezb', 'sanitar', 'doktor'], 24, 18, 68, 22]]);
  patients(m, rng, 3, 7, 18, 66, 22); return m;
}
function ivProct(rng) {   // everybody waits standing
  const m = new MB(74, 42); hIn(m, 18, 5); m.carve(6, 18, 62, 5, 'l'); const P = (t, x, y, v) => m.prop(t, x, y, v);
  const proct = (x, y, w, h) => {
    m.carve(x, y, w, h, 'l'); const X = x + w - 1, Y = y + h - 1; P('proktokres', x + 2, y + 3); P('proktokres', X - 3, y + 3); P('proktokres', x + 2, Y - 3); P('klizma', x + 1, y + 3); P('klizma', X - 4, y + 3); P('klizma', x + 4, Y - 3); P('traytable', x + 5, y + 4);
    for (const a of [2, 3, 4]) P('screen', x + a, y + 6); P('cevi', x, y); P('cevi', x + 1, y); P('medcab', x + 2, y); P('cevi', X, y); P('sink', X - 1, y); P('desk', X - 2, Y - 1, 'white'); P('chair', X - 2, Y - 2); P('ivstand', X, y + 6); m.deco('plakat', (x + 5) * 16, (y + 1) * 16); m.deco('plakat', (X - 3) * 16, (y + 1) * 16);
    for (let k = 0; k < 5; k++) m.deco(pick(rng, ['gauze', 'paper', 'puddle', 'vial']), (x + rng() * w) * 16, (y + rng() * h) * 16); m.light((x + w / 2) * 16, (y + h / 2) * 16, 88, HOSP, 0.76, rng() < 0.3 ? 1 : 0);
  };
  const wash = (x, y, w, h) => {
    m.carve(x, y, w, h, ';'); const X = x + w - 1, Y = y + h - 1; for (let a = x; a <= X; a += 2) { P('toilet', a, y); if (a < X) P('screen', a + 1, y); } for (let a = x; a <= X - 2; a += 3) P('klizma', a, Y); P('sink', X, Y); P('sink', X - 1, Y); P('washer', X, y + 4); P('proktokres', x + 3, y + 5); P('bags', x, y + 7);
    for (let k = 0; k < 14; k++) m.deco(pick(rng, ['puddle', 'puddle', 'mold', 'paper']), (x + rng() * w) * 16, (y + rng() * h) * 16); m.light((x + w / 2) * 16, (y + h / 2) * 16, 74, [190, 225, 190], 0.6, 1);
  };
  proct(6, 4, 12, 13); proct(19, 4, 12, 13); hRoom(m, rng, 32, 4, 10, 13, 'nurse'); proct(43, 4, 12, 13); wash(56, 4, 12, 13);
  hRoom(m, rng, 6, 24, 14, 14, 'ward'); wash(21, 24, 12, 14); hRoom(m, rng, 34, 24, 13, 14, 'op'); hRoom(m, rng, 48, 24, 9, 14, 'staff'); hRoom(m, rng, 58, 24, 10, 14, 'store');
  doorsH(m, 17, 'l', [11, 12, 25, 36, 48, 49, 62]); doorsH(m, 23, 'l', [12, 13, 27, 40, 41, 52, 62]); doorsV(m, 18, 'l', [9]); doorsV(m, 31, 'l', [12]); doorsV(m, 42, 'l', [9]); doorsV(m, 20, 'l', [31]); doorsV(m, 47, 'l', [33]); doorsV(m, 57, 'l', [30]);
  zExit(m, 68, 18, 5, '~'); hall2(m, rng, 9, 66, 20.5, 9); wetFloor(m, 24, 31, 6, 4, 22, 36, rng, 4.2);
  for (const [t, x, y] of [['gurney', 20, 18], ['bench', 30, 22], ['plant', 38, 18], ['bench', 55, 22], ['wheelchair', 45, 22]]) P(t, x, y); for (const x of [8, 22, 33, 45, 57]) m.deco('plakat', x * 16, 18 * 16);
  for (let k = 0; k < 6; k++) if (m.canStand(13 + k * 2, 18)) m.npc(k % 3 === 2 ? 'babka' : 'bolnik', 13 + k * 2, 18, { role: 'idle', ang: Math.PI });   // the queue
  zClutter(m, rng, ['chair', 'ivstand', 'bags', 'traytable', 'wheelchair'], 10); wallClutter(m, rng, ['chair', 'bags', 'ivstand', 'cevi', 'medcab', 'locker', 'klizma', 'plant'], 30, 9); hDirt(m, rng, 230, ['dirt', 'paper', 'paper', 'gauze', 'tilecrack', 'puddle', 'vial', 'shoes', 'clothes']);
  const av = { x: 2, y: 20, d: 12 }; zCrew(m, rng, av, [[['proktolog', 'sestra'], 7, 5, 16, 15], [['proktolog', 'ludak'], 20, 5, 29, 15], [['sestra', 'obezb'], 33, 5, 40, 15], [['proktolog', 'sanitar'], 44, 5, 53, 15], [['proktolog'], 57, 6, 66, 15], [['ludak', 'ludak'], 8, 26, 18, 36], [['proktolog', 'sanitar'], 22, 26, 31, 36], [['hirurg', 'proktolog'], 35, 26, 45, 36], [['sanitar', 'obezb'], 49, 26, 66, 36], [['proktolog', 'obezb'], 34, 19, 64, 22]]);
  patients(m, rng, 4, 14, 19, 64, 22); return m;
}
function ivPsych(rng) {   // closed wards: bars across the corridor, the buttons are at the nurses' posts
  const m = new MB(82, 42); hIn(m, 18, 5); m.carve(6, 18, 70, 5, 'l');
  m.start = { x: 21 * 16 + 8, y: 10 * 16 + 8, ang: 0, tied: true }; m.kit = { weapon: 'scalpel', ammo: 0 }; m.wakeText = ['Psychiatric ward. You are tied with straps.', 'You stole a scalpel. Use RMB to cut the straps.'];
  hRoom(m, rng, 6, 4, 10, 13, 'nurse'); hRoom(m, rng, 17, 4, 9, 13, 'ward'); hRoom(m, rng, 6, 24, 20, 14, 'day'); doorsH(m, 17, 'l', [10, 21]); doorsH(m, 23, 'l', [12, 13, 22]); for (let y = 8; y < 13; y++) for (let x = 19; x < 25; x++) { clearAt(m, x, y); m.res(x, y); }
  m.enemies.push({ kind: 'sanitar', x: 23 * 16 + 12, y: 10 * 16 + 8, ang: Math.PI, weapon: 'baton', fixed: true }); m.occ[23 + 10 * m.w] = m.occ[21 + 10 * m.w] = 2; m.light(21.5 * 16, 10.5 * 16, 70, HOSP, 0.8, 1);
  gate(m, 27, 18, 1, 5, 'a', { vert: true }); lever(m, 14, 6, 'a', { ord: 1 });
  for (let k = 0; k < 4; k++) { const x = 28 + k * 6; hRoom(m, rng, x, 11, 5, 6, 'cell'); m.prop('mattress', x + 1, 11); doorsH(m, 17, 'l', [x + 2]); m.deco('tally', x * 16 + 60, 12 * 16); m.light((x + 2.5) * 16, 14 * 16, 46, [235, 225, 170], 0.55, 1); }   // padded cells
  m.carve(28, 4, 23, 5, ','); for (const x of [30, 48]) { m.carve(x, 9, 1, 2, ','); } for (const [t, x, y] of [['washer', 33, 4], ['washer', 34, 4], ['washer', 35, 4], ['bags', 44, 4], ['bags', 45, 4], ['locker', 40, 8], ['locker', 41, 8], ['oxy', 50, 4]]) m.prop(t, x, y); m.light(39 * 16, 6.5 * 16, 80, [255, 210, 140], 0.6, 1);
  hRoom(m, rng, 28, 24, 12, 13, 'bath'); hRoom(m, rng, 41, 24, 10, 13, 'nurse'); doorsH(m, 23, 'l', [33, 34, 45]); doorsV(m, 40, 'l', [33]); lever(m, 50, 35, 'b', { ord: 2 }); gate(m, 52, 18, 1, 5, 'b', { vert: true });
  hRoom(m, rng, 54, 4, 10, 13, 'ward'); hRoom(m, rng, 65, 4, 11, 13, 'exam'); hRoom(m, rng, 54, 24, 11, 14, 'staff'); hRoom(m, rng, 66, 24, 10, 14, 'store'); doorsH(m, 17, 'l', [58, 59, 70]); doorsH(m, 23, 'l', [59, 60, 71]); doorsV(m, 64, 'l', [10]); doorsV(m, 65, 'l', [31]);
  zExit(m, 76, 18, 5, '~'); wetFloor(m, 30, 27, 7, 5, 28, 32, rng, 4); hall2(m, rng, 9, 74, 20.5, 9);
  for (const [t, x, y] of [['bench', 19, 22], ['wheelchair', 37, 22], ['gurney', 45, 18], ['bench', 66, 18]]) m.prop(t, x, y);
  zClutter(m, rng, ['chair', 'wheelchair', 'bags', 'ivstand', 'bench'], 12); wallClutter(m, rng, ['chair', 'bags', 'mattress', 'wheelchair', 'locker', 'table', 'plant', 'medcab', 'radio'], 34, 9); zClutter(m, rng, ['chair', 'wheelchair', 'mattress', 'table'], 7, 8, 26, 24, 36); hDirt(m, rng, 290, ['dirt', 'paper', 'paper', 'tilecrack', 'clothes', 'shoes', 'puddle', 'blood', 'gauze', 'bottle']);
  const av = { x: 21, y: 10, d: 7 }; zCrew(m, rng, av, [[['sestra', 'sanitar'], 7, 5, 13, 15], [['ludak', 'ludak', 'sanitar'], 8, 26, 25, 36], [['ludak'], 28, 12, 32, 16], [['ludak', 'ludak'], 40, 11, 50, 16], [['sanitar', 'obezb'], 30, 18, 50, 22], [['ludak', 'sanitar'], 29, 25, 39, 36], [['doktor'], 42, 26, 50, 33], [['ludak', 'ludak'], 55, 6, 63, 15], [['doktor', 'sanitar'], 66, 6, 75, 15], [['obezb', 'sanitar', 'ludak'], 55, 26, 75, 36], [['obezb', 'doktor'], 56, 18, 73, 22]]);
  patients(m, rng, 5, 8, 18, 50, 36); return m;
}
function ivChief(rng) {   // the top floor: carpets, a waiting room, and one very large office
  const m = new MB(72, 40); hIn(m, 17, 5); m.carve(6, 10, 17, 19, '='); m.carve(6, 17, 17, 5, ':'); doorsV(m, 23, ':', [18, 19, 20]);
  hRoom(m, rng, 6, 2, 8, 7, 'office'); hRoom(m, rng, 15, 2, 8, 7, 'staff'); hRoom(m, rng, 6, 30, 17, 7, 'office'); doorsH(m, 9, '=', [10, 18]); doorsH(m, 29, '=', [13, 14]);
  m.carve(24, 3, 34, 33, '='); m.carve(24, 17, 32, 5, ':'); m.carve(38, 10, 14, 19, ':');
  for (const [x, y] of [[30, 9], [30, 28], [37, 9], [37, 28], [51, 9], [51, 28]]) m.wall(x, y, 1, 1);
  for (const [t, x, y, v] of [['sofa', 8, 11], ['sofa', 12, 11], ['desk', 18, 12], ['chair', 18, 13], ['plant', 22, 10], ['plant', 6, 28], ['bench', 9, 27], ['bench', 17, 27], ['honor', 14, 10], ['wardrobe', 22, 28], ['tv', 6, 10],
    ['desk', 53, 12], ['desk', 53, 26], ['sofa', 26, 4], ['sofa', 29, 4], ['table', 27, 6, 'cloth'], ['tv', 24, 6], ['plant', 24, 3], ['plant', 57, 3], ['plant', 24, 35], ['honor', 34, 3], ['honor', 42, 3], ['specimen', 47, 3], ['specimen', 48, 3], ['specimen', 49, 3], ['optable', 27, 32], ['traytable', 26, 33], ['medcab', 33, 35], ['medcab', 34, 35], ['medcab', 35, 35], ['fridge', 38, 35], ['sofa', 42, 35], ['table', 45, 34, 'cloth'], ['chair', 46, 34], ['desk', 40, 12], ['screen', 24, 30], ['screen', 24, 31], ['wheelchair', 31, 34]]) m.prop(t, x, y, v);
  for (let y = 4; y < 35; y++) if (y < 17 || y > 21) m.prop('bookcase', 57, y);   // a whole wall of books; the middle of it moves
  gate(m, 58, 18, 1, 3, 'secret', { vert: true, boss: true, shelf: true }); m.carve(58, 18, 1, 3, '='); m.carve(59, 16, 6, 7, 'k'); m.trigger(61, 18, 3, 3, 'next'); m.light(62 * 16, 19.5 * 16, 80, LABC, 0.9, 0); m.prop('elec', 64, 16); m.deco('stripes', 61 * 16, 18 * 16); m.deco('stripes', 62 * 16, 18 * 16); m.deco('stripes', 61 * 16, 20 * 16); m.deco('stripes', 62 * 16, 20 * 16);
  m.vents = [{ x: 26, y: 7 }, { x: 26, y: 26 }, { x: 54, y: 6 }, { x: 54, y: 32 }, { x: 25, y: 19 }];
  zLamps(m, rng, [[9, 13], [18, 15], [14, 25], [28, 8], [40, 7], [50, 7], [28, 19], [44, 19], [54, 19], [28, 31], [41, 32], [52, 32]], [255, 215, 150], 96, 0.78); wallClutter(m, rng, ['bookcase', 'plant', 'chair', 'crate', 'medcab', 'bookcase', 'wardrobe'], 26, 24, 3, 56, 35); wallClutter(m, rng, ['chair', 'plant', 'bench', 'crate'], 9, 6, 2, 22, 36);
  for (const [t, x, y, v] of [['bookcase', 28, 10], ['bookcase', 29, 10], ['desk', 31, 11], ['chair', 32, 12], ['crate', 26, 12], ['table', 33, 7, 'cloth'], ['chair', 34, 7], ['sofa', 47, 6], ['table', 49, 7, 'cloth'], ['plant', 45, 6], ['bookcase', 54, 9], ['screen', 29, 31], ['gurney', 30, 32], ['crate', 36, 31], ['crate', 37, 31], ['desk', 47, 31], ['plant', 50, 31], ['wardrobe', 53, 30], ['chair', 54, 24], ['plant', 55, 16], ['plant', 55, 22]]) if (PROPS[t]) m.prop(t, x, y, v);
  hDirt(m, rng, 190, ['paper', 'paper', 'paper', 'paper', 'butt', 'vial', 'blood', 'gauze', 'bottle']);
  m.enemies.push({ kind: 'glavvrac', x: 46 * 16, y: 19.5 * 16, ang: Math.PI, fixed: true }); for (let y = 17; y < 22; y++) for (let x = 43; x < 50; x++) m.occ[x + y * m.w] = 2;
  const av = { x: 2, y: 19, d: 11 }; zCrew(m, rng, av, [[['obezb', 'sestra'], 14, 11, 22, 27], [['sanitar'], 7, 31, 22, 35], [['doktor'], 26, 6, 36, 15], [['sanitar'], 26, 23, 36, 30], [['obezb'], 40, 5, 50, 8], [['doktor'], 40, 30, 50, 33]]);
  patients(m, rng, 2, 8, 12, 21, 26); return m;
}
// ---- below
const glassBox = (m, x, y, w, h, gaps) => { for (let i = x; i < x + w; i++) for (const j of [y, y + h - 1]) if (!gaps.some(([a, b]) => a === i && b === j)) m.prop('glasswall', i, j, 'h'); for (let j = y + 1; j < y + h - 1; j++) for (const i of [x, x + w - 1]) if (!gaps.some(([a, b]) => a === i && b === j)) m.prop('glasswall', i, j, 'v'); for (const [a, b] of gaps) m.res(a, b); };
function ivLab(rng) {
  const m = new MB(84, 43); m.carve(1, 18, 5, 6, 'k'); m.prop('liftopen', 1, 18); zStart(m, 3, 21); m.light(3 * 16, 21 * 16, 78, LABC, 0.8, 0); for (let i = 3; i < 9; i++) for (let j = 19; j < 24; j++) m.res(i, j);
  m.carve(6, 3, 72, 36, 'j'); for (const x of [30, 54]) { m.wall(x, 3, 1, 5); m.wall(x, 13, 1, 5); m.wall(x, 24, 1, 5); m.wall(x, 34, 1, 5); }
  // six glass boxes with a table in each
  for (const [x, y] of [[12, 6], [36, 6], [60, 6], [12, 27], [36, 27], [60, 27]]) { const top = y < 20; glassBox(m, x, y, 12, 9, top ? [[x + 5, y + 8], [x + 6, y + 8], [x, y + 4]] : [[x + 5, y], [x + 6, y], [x + 11, y + 4]]); m.prop('optable', x + 5, y + 4); m.prop('ivstand', x + 4, y + 3); m.prop('traytable', x + 7, y + 5); m.prop('anest', x + 8, y + 3); m.prop(pick(rng, ['labbench', 'specimen']), x + 2, y + (top ? 1 : 7)); }
  for (let x = 8; x < 76; x += 4) for (const y of [3, 38]) if (rng() < 0.78) m.prop(pick(rng, ['labbench', 'labbench', 'specimen', 'centrifuge', 'medcab', 'fridge', 'embrion']), x, y);
  for (const x of [15, 26, 39, 50, 63]) { m.prop('labbench', x, 20); m.prop('labbench', x, 21); m.prop(pick(rng, ['centrifuge', 'specimen']), x + 2, 20); } m.prop('console', 6, 3); m.prop('console', 7, 3); m.prop('oxy', 77, 3); m.prop('oxy', 77, 38); m.prop('oxy', 6, 38);
  zExit(m, 78, 19, 4, '~'); wetFloor(m, 45, 15, 6, 4, 55, 16, rng, 4); steam(m, 30, 30, 1, 0, 4.5);
  zClutter(m, rng, ['ivstand', 'gurney', 'traytable', 'barrel', 'centrifuge', 'specimen', 'cage', 'chair'], 24); wallClutter(m, rng, ['labbench', 'medcab', 'specimen', 'barrel', 'crate', 'oxy', 'bags'], 26, 8); hDirt(m, rng, 300, ['vial', 'vial', 'blood', 'gauze', 'tilecrack', 'cable', 'puddle', 'slime', 'paper', 'bones']);
  zLamps(m, rng, [[9, 13], [9, 30], [27, 11], [27, 31], [33, 17], [42, 18], [51, 10], [51, 31], [57, 20], [66, 18], [75, 12], [75, 31], [20, 18]], LABC, 88, 0.7);
  const av = { x: 3, y: 21, d: 13 }; zCrew(m, rng, av, [[['doktor', 'krojeni'], 13, 7, 22, 13], [['laborant', 'trzaj'], 37, 7, 46, 13], [['doktor', 'laborant'], 61, 7, 70, 13], [['krojeni', 'laborant'], 13, 28, 22, 34], [['doktor', 'infuz'], 37, 28, 46, 34], [['krojeni', 'doktor'], 61, 28, 70, 34], [['obezb', 'laborant', 'trzaj'], 20, 16, 52, 24], [['obezb', 'infuz', 'doktor'], 56, 16, 76, 25], [['laborant', 'trzaj'], 32, 36, 76, 37]]);
  return m;
}
function patientCells(m, rng, x0, n, y, top, id) { const a = m.npcs.length; cellRow(m, rng, x0, n, y, top, id); for (let k = a; k < m.npcs.length; k++) m.npcs[k].kind = 'bolnik'; }
function ivCells(rng) {   // three rows of cells. In some the bars are open and nobody is inside any more
  const m = new MB(84, 44); hIn(m, 20, 4); m.carve(6, 6, 72, 4, 'j'); m.carve(6, 20, 72, 4, 'j'); m.carve(6, 34, 72, 4, 'j'); for (const x of [6, 40, 74]) m.carve(x, 6, 4, 32, 'j');
  for (const [y, top] of [[5, true], [10, false], [19, true], [24, false], [33, true], [38, false]]) for (const x0 of [11, 45]) {
    if (y === 19 || y === 33) { /* back to back with the row above */ }
    patientCells(m, rng, x0, 7, y, top, 'c' + y + x0);
  }
  // broken cells: the bars are gone and the tenant walks about
  const open = m.gates.filter(() => rng() < 0.3); for (const g of open) { g.open = true; m.npcs = m.npcs.filter(n => !(Math.abs(n.x / 16 - g.x - 1.5) < 2 && Math.abs(n.y / 16 - g.y) < 6)); for (let i = 0; i < g.w; i++) { m.occ[g.x + i + g.y * m.w] = 1; m.deco('blood', (g.x + i) * 16 + 8, g.y * 16 + 8); } }
  m.prop('booth', 41, 21); for (const [t, x, y] of [['desk', 41, 8], ['gurney', 24, 6], ['gurney', 56, 9], ['ivstand', 33, 20], ['gurney', 60, 23], ['traytable', 63, 23], ['gurney', 20, 37], ['barrel', 74, 6], ['oxy', 43, 34], ['panel', 6, 37], ['locker', 77, 34], ['locker', 77, 35], ['bench', 41, 37]]) m.prop(t, x, y);
  zExit(m, 78, 20, 4, '~'); wetFloor(m, 26, 34, 6, 4, 9, 30, rng, 4); steam(m, 52, 19, 0, 1, 4); hDirt(m, rng, 260, ['blood', 'blood', 'gauze', 'puddle', 'dirt', 'tilecrack', 'mold', 'bones', 'clothes', 'drain']);
  for (const y of [8, 22, 36]) for (let x = 13; x < 78; x += 10) m.light(x * 16, y * 16, 80, (x + y) % 3 ? LABC : [255, 90, 60], 0.66, rng() < 0.45 ? 1 : 0); for (const x of [8, 42, 76]) for (const y of [15, 29]) m.light(x * 16, y * 16, 66, LABC, 0.55, 1);
  const av = { x: 2, y: 22, d: 13 }; zCrew(m, rng, av, [[['krojeni', 'trzaj', 'obezb'], 14, 6, 39, 9], [['slepi', 'slepi', 'sanitar'], 46, 6, 74, 9], [['obezb', 'doktor'], 18, 20, 39, 23], [['krojeni', 'trzaj', 'laborant'], 45, 20, 74, 23], [['slepi', 'infuz'], 10, 34, 39, 37], [['trzaj', 'krojeni', 'slepi'], 45, 34, 74, 37], [['doktor'], 40, 12, 43, 18], [['sanitar'], 74, 12, 77, 18], [['slepi'], 40, 25, 43, 32], [['obezb'], 74, 25, 77, 32]]);
  for (const g of open) if (rng() < 0.6) { const s = m.freeSpot(g.x, g.y < 20 && (g.y === 5 || g.y === 19) ? g.y - 3 : g.y + (g.y === 33 ? -3 : 1), g.x + 2, g.y + 3, rng, av); if (s && m.g[s.y][s.x] === ',') m.enemy(pick(rng, ['slepi', 'trzaj', 'ludak']), s.x, s.y, null, { ang: rng() * 6.28 }); }
  return m;
}
function ivVivarium(rng) {   // where they keep what is left: basins of formalin, drawers, cold rooms
  const m = new MB(80, 43); m.liq = 'formalin'; m.water = true; hIn(m, 19, 4); m.carve(6, 3, 68, 36, 'j');
  for (const x of [27, 51]) { m.wall(x, 3, 1, 6); m.wall(x, 14, 1, 14); m.wall(x, 33, 1, 6); } m.wall(6, 13, 12, 1); m.wall(6, 28, 12, 1); m.wall(61, 13, 13, 1); m.wall(61, 28, 13, 1); m.wall(34, 12, 11, 1); m.wall(34, 29, 11, 1);
  for (const [x, y, w, h] of [[20, 6, 5, 5], [20, 31, 5, 5], [31, 16, 6, 10], [42, 16, 6, 10], [55, 6, 4, 6], [55, 30, 4, 6], [55, 17, 8, 3], [55, 22, 8, 3]]) zLiquid(m, x, y, w, h);
  zBridge(m, 31, 20, 6, 2, 'g'); zBridge(m, 42, 20, 6, 2, 'g'); zBridge(m, 58, 17, 2, 3, 'g'); zBridge(m, 58, 22, 2, 3, 'g');
  for (const x of [7, 9, 11, 13]) { m.prop('morgue', x, 3); m.prop('morgue', x, 38); } for (const x of [63, 65, 67, 69, 71]) { m.prop('morgue', x, 3); m.prop('morgue', x, 38); }
  for (let x = 29; x < 50; x += 2) { if (rng() < 0.8) m.prop('specimen', x, 3); if (rng() < 0.8) m.prop('specimen', x, 38); } for (const [t, x, y] of [['optable', 9, 8], ['traytable', 11, 9], ['optable', 9, 33], ['traytable', 8, 32], ['optable', 66, 8], ['anest', 68, 9], ['optable', 66, 33], ['ivstand', 65, 32], ['carcass', 36, 5], ['carcass', 38, 5], ['carcass', 40, 5], ['carcass', 36, 35], ['carcass', 39, 35], ['cage', 29, 9], ['cage', 30, 9], ['cage', 48, 9], ['cage', 29, 32], ['cage', 48, 32], ['cage', 49, 32], ['fridge', 34, 30], ['fridge', 44, 30], ['oxy', 28, 38], ['oxy', 73, 14], ['labbench', 37, 13], ['labbench', 40, 13], ['labbench', 63, 14], ['labbench', 63, 27], ['barrel', 50, 3], ['barrel', 50, 38]]) m.prop(t, x, y);
  zExit(m, 74, 19, 4, '~'); steam(m, 51, 26, -1, 0, 3); wetFloor(m, 64, 18, 7, 6, 74, 14, rng, 4);
  zClutter(m, rng, ['cage', 'specimen', 'gurney', 'traytable', 'barrel', 'ivstand'], 14); hDirt(m, rng, 260, ['blood', 'bones', 'bones', 'gauze', 'puddle', 'mold', 'drain', 'feather', 'vial', 'tilecrack']);
  zLamps(m, rng, [[10, 7], [15, 20], [23, 14], [23, 27], [10, 33], [30, 12], [39, 8], [39, 21], [48, 13], [39, 33], [53, 14], [53, 27], [67, 8], [68, 20], [67, 33]], [205, 225, 170], 86, 0.68); for (const [x, y] of [[22, 8], [22, 33], [34, 18], [34, 24], [45, 18], [45, 24], [57, 9], [57, 33]]) m.light(x * 16, y * 16, 50, [200, 200, 90], 0.5, 0);
  for (const [t, x, y] of [['cage', 20, 14], ['cage', 21, 14], ['cage', 20, 15], ['cage', 24, 15], ['cage', 25, 15], ['labbench', 21, 18], ['centrifuge', 23, 18], ['cage', 20, 25], ['cage', 21, 25], ['cage', 24, 26], ['gurney', 21, 23], ['steeltable', 10, 16], ['specimen', 12, 16], ['steeltable', 10, 25], ['carcass', 14, 25], ['locker', 6, 14], ['locker', 6, 15], ['bags', 16, 14], ['cage', 53, 14], ['cage', 53, 27], ['steeltable', 65, 17], ['steeltable', 65, 24], ['chair', 69, 17]]) m.prop(t, x, y); wallClutter(m, rng, ['cage', 'cage', 'specimen', 'medcab', 'barrel', 'crate', 'bags', 'oxy', 'locker'], 30, 9);
  for (const [x, y] of [[9, 20], [40, 15], [70, 26]]) for (let k = 0; k < 2; k++) { const s = m.freeSpot(x - 3, y - 3, x + 3, y + 3, rng); if (s) m.npc('dog', s.x, s.y, { role: 'wander', wr: 4 }); }
  const av = { x: 2, y: 21, d: 13 }; zCrew(m, rng, av, [[['infuz', 'laborant'], 7, 5, 19, 12], [['krojeni', 'doktor'], 7, 29, 19, 37], [['trzaj', 'slepi'], 20, 13, 26, 27], [['laborant', 'krojeni', 'hirurg'], 29, 5, 50, 11], [['infuz', 'trzaj', 'doktor'], 29, 30, 50, 37], [['krojeni', 'trzaj'], 38, 14, 41, 27], [['slepi', 'krojeni', 'obezb'], 60, 5, 73, 12], [['infuz', 'hirurg'], 60, 30, 73, 37], [['obezb', 'laborant', 'trzaj'], 52, 14, 73, 26]]);
  return m;
}
function ivZero(rng) {   // an anatomy theatre from before the revolution, two floors under the cellar
  const m = new MB(68, 48), cx = 35, cy = 24; for (let y = 2; y < 46; y++) for (let x = 11; x < 60; x++) if (Math.hypot((x + 0.5 - cx) / 22.5, (y + 0.5 - cy) / 20.5) < 1) m.g[y][x] = 'j';
  m.carve(2, 21, 12, 6, 'j'); m.wall(9, 21, 1, 2); m.wall(9, 25, 1, 2); zStart(m, 3, 23); m.light(4 * 16, 24 * 16, 80, HOSP, 0.7, 0);
  // rings of benches with four aisles, the table and the lamp in the middle
  const ring = (rx, ry) => { const done = new Set(); for (let a = 0; a < 6.283; a += 0.02) { const q = ((a + 0.785) % 1.5708); if (q > 0.52 && q < 1.05) continue; const x = Math.round(cx - 0.5 + Math.cos(a) * rx), y = Math.round(cy - 0.5 + Math.sin(a) * ry), k = x + ',' + y; if (done.has(k)) continue; done.add(k); if (rng() < 0.86) m.prop('counter', x, y); } }; ring(17.5, 15.6);
  m.prop('optable', cx - 1, cy); m.light(cx * 16, cy * 16, 170, [225, 245, 225], 0.9, 0); m.res(cx - 2, cy); for (const [t, x, y] of [['traytable', cx - 3, cy + 1], ['anest', cx + 2, cy - 1], ['ivstand', cx + 1, cy + 2]]) m.prop(t, x, y);
  for (const [x, y] of [[26, 15], [43, 15], [26, 32], [43, 32]]) m.wall(x, y, 2, 2);
  for (const [t, x, y] of [['specimen', 24, 6], ['specimen', 25, 6], ['specimen', 45, 6], ['specimen', 46, 6], ['specimen', 25, 41], ['specimen', 45, 41], ['labbench', 30, 4], ['labbench', 38, 4], ['labbench', 30, 43], ['labbench', 38, 43], ['oxy', 21, 9], ['oxy', 48, 9], ['oxy', 21, 38], ['oxy', 48, 38], ['gurney', 3, 26], ['morgue', 5, 21], ['centrifuge', 34, 4], ['embrion', 53, 14], ['embrion', 53, 33]]) m.prop(t, x, y);
  for (const [t, x, y] of [['gurney', 16, 18], ['gurney', 16, 29], ['ivstand', 18, 18], ['cage', 19, 13], ['cage', 20, 13], ['cage', 19, 35], ['traytable', 29, 20], ['traytable', 41, 29], ['ivstand', 29, 28], ['oxy', 41, 19], ['wheelchair', 50, 17], ['wheelchair', 30, 6], ['medcab', 33, 4], ['gurney', 41, 6], ['gurney', 30, 41], ['ivstand', 40, 41], ['medcab', 36, 43], ['specimen', 13, 20], ['specimen', 13, 28], ['screen', 24, 18], ['screen', 24, 19], ['screen', 45, 29], ['screen', 45, 30], ['bags', 52, 30]]) m.prop(t, x, y);
  m.vents = [{ x: 22, y: 12 }, { x: 47, y: 11 }, { x: 22, y: 35 }, { x: 47, y: 36 }, { x: 54, y: 19 }]; zExit(m, 57, 22, 4, '~');
  hDirt(m, rng, 220, ['blood', 'blood', 'blood', 'gauze', 'vial', 'bones', 'tilecrack', 'puddle', 'paper']); zLamps(m, rng, [[22, 9], [48, 9], [22, 39], [48, 39], [16, 24], [54, 24], [35, 6], [35, 42]], LABC, 90, 0.66);
  m.enemies.push({ kind: 'profesor', x: (cx + 5) * 16, y: cy * 16, ang: Math.PI, fixed: true }); for (let y = 21; y < 28; y++) for (let x = 38; x < 43; x++) m.occ[x + y * m.w] = 2;
  m.enemy('krojeni', 28, 7, null, { ang: 1.2 }); m.enemy('trzaj', 28, 40, null, { ang: -1.2 }); m.enemy('laborant', 44, 9, null, { ang: 2 }); m.enemy('laborant', 44, 39, null, { ang: -2 }); return m;
}

LEVELS.push({ name: 'Klinički centar Skobokino', sub: 'gore do glavvrača, pa dole', sections: 10, build: buildSkobokino, songs: [10, 10, 10, 10, 10, 11, 11, 11, 11, 11] });
