'use strict';
// Level 7. Extra floors: r roof sheet  x rubber of the gangway  n corridor runner
//                        W with m.liq = 'rail' is the track beside the train; m.train is its speed in px/s

// ======================================================================= Level 7: VOZ KUZMA VELIKI
// The whole length of one train: from the platform into the last coach and forward to the driver's cab.
const TR = [
  { name: 'Peron, Novi Grad', f: trPlatform, dark: 0.42, v: 0 }, { name: 'Plackart', f: trOpen, dark: 0.46 }, { name: 'Vojska, donji sprat', f: trLower, dark: 0.48 }, { name: 'Vojska, gornji sprat', f: trUpper, dark: 0.42 }, { name: 'Krov', f: trRoof, dark: 0.46, v: 330 },
  { name: 'Vagon-restoran', f: trDiner, dark: 0.36 }, { name: 'Teretni vagoni', f: trFreight, dark: 0.44, v: 330 }, { name: 'Štab i tajno oružje', f: trStaff, dark: 0.48 }, { name: 'Lokomotiva', f: trLoco, dark: 0.46, v: 350 },
];
function buildTrain(si) {
  const Z = TR[si], rng = mkRng(41200 + si * 677), m = Z.f(rng); m.label = `${si + 1}. ${Z.name}`; m.ambient = Z.dark; m.liq = 'rail'; m.full = true; m.train = Z.v === undefined ? 300 : Z.v;
  m.decor = m.decor.filter(d => m.floor(d.x >> 4, d.y >> 4) && m.g[d.y >> 4][d.x >> 4] !== 'W'); if (![trRoof, trLoco, trFreight].includes(Z.f)) weakWalls(m, mkRng(7100 + si));
  return m;
}
const WARM = [255, 214, 150], COLD = [180, 200, 240], TY = 7;   // TY: tiles of track above and below the train
const mast = (m, top, y, h, off, x0, x1) => (m.hz ||= []).push({ t: 'mast', top, y0: y * 16, y1: (y + h) * 16, off, x0: x0 * 16, x1: x1 * 16 });
const trackMap = (w, ih) => { const m = new MB(w, ih + 2 + TY * 2); m.carve(0, 0, w, m.h, 'W'); return m; };
const cDirt = (m, rng, n) => zDirt(m, rng, n, ['dirt', 'butt', 'butt', 'paper', 'paper', 'bottle', 'bottle', 'shoes', 'clothes', 'puddle', 'peel', 'news'].filter(t => DECOR[t]));
const bottleOn = (m, x, y) => (m.vodka ||= []).push({ x: x * 16 + 8, y: y * 16 + 8 });   // a full bottle of vodka on a table: the officers know what to do with it
// a coach: shell 9 rows high, vestibule at each end, n bays of 4 tiles between. Returns the x after it.
const cLen = n => 4 * n + 9;
function shell(m, x, n, f, ih = 7) {
  const L = cLen(n), y = TY; m.wall(x, y, L, ih + 2); m.carve(x + 1, y + 1, 3, ih, 'k'); m.carve(x + L - 4, y + 1, 3, ih, 'k'); m.carve(x + 5, y + 1, L - 10, ih, f); if (m.g[y + 1 + (ih >> 1)][x - 1] === 'x') m.carve(x, y + (ih >> 1), 1, 3, 'x');
  for (const vx of [x + 2.5, x + L - 2.5]) m.light(vx * 16, (y + ih / 2 + 1) * 16, 58, COLD, 0.6, 1); return { x, y, L, n, ih };
}
function joinCoach(m, x, y, ih = 7) { const c = y + 1 + (ih >> 1); m.carve(x - 1, c - 1, 4, 3, 'x'); for (let i = x - 2; i < x + 4; i++) for (let j = c - 1; j < c + 2; j++) m.res(i, j); }   // bellows between two coaches
const openEnds = (m, c, ys, f) => { for (const x of [c.x + 4, c.x + c.L - 5]) for (const y of ys) { m.carve(x, y, 1, 1, f); m.res(x, y); m.res(x - 1, y); m.res(x + 1, y); } };
// closed compartments on one side, the corridor with its runner on the other
// kinds 'vojska' / 'stab': two soldiers (or an officer and a soldier) who wait inside
function kupe(m, rng, x, n, kinds) {
  const c = shell(m, x, n, 'n'), y = c.y; m.wall(x + 5, y + 5, c.L - 10, 1); openEnds(m, c, [y + 6, y + 7], 'n');
  for (let k = 0; k < n; k++) {
    const a = x + 5 + k * 4, kd = (kinds && kinds[k]) || (k === 0 ? 'crew' : k === n - 1 ? 'wc' : 'kupe'); if (k < n - 1) m.wall(a + 3, y + 1, 1, 4); const f = kd === 'wc' ? ';' : '='; m.carve(a, y + 1, 3, 4, f); m.door(a + 1, y + 5, f, true);
    if (kd === 'kupe') { m.prop('berth', a, y + 1); m.prop('berth', a + 2, y + 1); m.prop('teatable', a + 1, y + 1); if (rng() < 0.4) m.prop('luggage', a + (rng() < 0.5 ? 0 : 2), y + 3); m.light((a + 1.5) * 16, (y + 2.8) * 16, 46, WARM, rng() < 0.3 ? 0.35 : 0.75, rng() < 0.2 ? 1 : 0); }
    else if (kd === 'vojska' || kd === 'stab') {
      m.prop('berth', a, y + 1); m.prop('berth', a + 2, y + 1); m.prop('teatable', a + 1, y + 1); m.light((a + 1.5) * 16, (y + 2.8) * 16, 46, WARM, 0.7, 0); for (let j = 3; j < 6; j++) for (let i = 0; i < 3; i++) m.res(a + i, y + j); m.res(a + 1, y + 6); m.res(a + 1, y + 7); if (kd === 'stab') bottleOn(m, a + 1, y + 1); else m.deco('bottle', (a + 1) * 16 + 4, (y + 3) * 16);
      for (const [q, i] of [[0.5, 0], [2.5, 1]]) m.enemies.push({ kind: kd === 'stab' && !i ? 'oficir' : 'vojnik', x: (a + q) * 16, y: (y + 3.5 + i * 0.6) * 16, ang: i ? Math.PI : 0, room: k });
    }
    else if (kd === 'arms') { m.prop('crate', a, y + 1); m.prop('locker', a + 1, y + 1); m.prop('locker', a + 2, y + 1); m.prop('crate', a, y + 2); m.light((a + 1.5) * 16, (y + 3) * 16, 40, COLD, 0.5, 1); }
    else if (kd === 'wc') { m.prop('toilet', a, y + 1); m.prop('sink', a + 2, y + 1); m.deco('puddle', (a + 1) * 16, (y + 3) * 16); m.light((a + 1.5) * 16, (y + 3) * 16, 40, COLD, 0.6, 1); }
    else if (kd === 'crew') { m.prop('berth', a, y + 1); m.prop('teatable', a + 1, y + 1); m.prop('titan', a + 2, y + 1); m.light((a + 1.5) * 16, (y + 3) * 16, 46, WARM, 0.8, 0); }
    else if (kd === 'police') { m.prop('desk', a, y + 1); m.prop('chair', a + 1, y + 2); m.prop('locker', a + 2, y + 2); m.light((a + 1.5) * 16, (y + 3) * 16, 46, WARM, 0.8, 0); }
    else if (kd === 'radio') { m.prop('panel', a, y + 1); m.prop('elec', a + 2, y + 1); m.prop('chair', a + 1, y + 2); m.light((a + 1.5) * 16, (y + 3) * 16, 46, [150, 230, 170], 0.7, 1); }
    else if (kd === 'bags') { m.prop('luggage', a, y + 1); m.prop('luggage', a + 1, y + 1); m.prop('luggage', a + 2, y + 1); m.prop('luggage', a, y + 2); m.light((a + 1.5) * 16, (y + 3) * 16, 40, WARM, 0.5, 0); }
  }
  for (let i = x + 9; i < x + c.L - 5; i += 9) m.light(i * 16, (y + 7) * 16, 58, WARM, 0.62, rng() < 0.3 ? 1 : 0);
  return c;
}
// plackart: bays without doors, side berths along the other wall, one aisle for everybody
function plackart(m, rng, x, n) {
  const c = shell(m, x, n, '.'), y = c.y; openEnds(m, c, [y + 5, y + 6], '.'); m.carve(x + 5, y + 5, c.L - 10, 2, 'n');
  for (let k = 0; k < n; k++) {
    const a = x + 5 + k * 4; if (k < n - 1) m.wall(a + 3, y + 1, 1, 3);
    if (k === 0) { m.prop('titan', a + 2, y + 1); m.prop('berth', a, y + 1); m.prop('teatable', a + 1, y + 1); } else if (k === n - 1) { m.wall(a - 1, y + 1, 1, 4); m.wall(a, y + 4, 3, 1); m.carve(a, y + 1, 3, 3, ';'); m.door(a + 1, y + 4, ';', true); m.prop('toilet', a, y + 1); m.prop('sink', a + 2, y + 1); }
    else { m.prop('berth', a, y + 1); m.prop('berth', a + 2, y + 1); m.prop('teatable', a + 1, y + 1); if (rng() < 0.45) m.prop('luggage', a + (rng() < 0.5 ? 0 : 2), y + 3); }
    if (k && k < n - 1 && rng() < 0.86) m.prop('sideberth', a + (rng() < 0.5 ? 0 : 1), y + 7); m.deco(rng() < 0.6 ? 'shoes' : 'clothes', (a + 1) * 16 + 6, (y + 4) * 16 + 2);
    m.light((a + 1.5) * 16, (y + 3.4) * 16, 54, k % 3 === 1 ? COLD : WARM, 0.62, rng() < 0.25 ? 1 : 0);
  }
  return c;
}
function seats(m, rng, x, n) {   // rows of armchairs with an aisle
  const c = shell(m, x, n, '='), y = c.y; openEnds(m, c, [y + 4], 'n'); m.carve(x + 5, y + 4, c.L - 10, 1, 'n');
  for (let i = x + 6, k = 0; i < x + c.L - 7; i += 2, k++) { if (k % 6 === 5) { m.prop('teatable', i, y + 1); m.prop('teatable', i, y + 7); continue; } const v = k % 6 > 2 ? 'w' : 'e'; for (const j of [y + 1, y + 2, y + 6, y + 7]) if (rng() < 0.93) m.prop('seat', i, j, v); }
  for (let i = x + 9; i < x + c.L - 6; i += 8) m.light(i * 16, (y + 4.5) * 16, 74, WARM, 0.68, 0); return c;
}
const kinds_ = (rng, a, n) => { const o = []; for (let k = 0; k < n; k++) o.push(pick(rng, a)); return o; };
// people spread over a coach
function crewCoach(m, rng, c, list, av, folk = 0) { crewIn(m, rng, list, c.x + 5, c.y + 1, c.x + c.L - 6, c.y + c.ih, av); for (let k = 0; k < folk; k++) { const s = m.freeSpot(c.x + 6, c.y + 1, c.x + c.L - 7, c.y + c.ih, rng, av); if (s) m.npc(pick(rng, ['putnik', 'putnik', 'babka', 'buyer', 'provodnica']), s.x, s.y, { role: 'act', act: pick(rng, ['smoke', 'drink', 'drink']), ang: rng() * 6.28 }); } }
const trStart = (m, c) => { const y = c.y + 1 + (c.ih >> 1); zStart(m, c.x + 2, y); for (let i = c.x + 1; i < c.x + 9; i++) for (let j = c.y + 1; j < c.y + 1 + c.ih; j++) if (i < c.x + 5) m.res(i, j); };
const trEnd = (m, c, d) => { m.trigger(c.x + c.L - 3, c.y + 1, 2, c.ih, 'next'); for (let j = c.y + 1; j <= c.y + c.ih; j++) { if (d) m.deco(d, (c.x + c.L - 3) * 16 + 2, j * 16 + 2); for (let i = 5; i > 1; i--) m.res(c.x + c.L - i, j); } m.light((c.x + c.L - 2.5) * 16, (c.y + 4.5) * 16, 60, [255, 236, 190], 0.8, 0); };

function trPlatform(rng) {   // the waiting hall, then the platform along the train, back to the last coach
  const m = new MB(122, 38); m.carve(0, 0, 122, 38, 'W'); m.wall(0, 0, 122, 14);
  m.carve(84, 3, 32, 10, '%'); zStart(m, 112, 8); m.wall(96, 3, 1, 3); m.wall(96, 10, 1, 3); m.wall(109, 10, 1, 1); m.wall(92, 8, 1, 1); for (const x of [90, 104]) { m.carve(x, 13, 3, 1, ','); for (let i = 0; i < 3; i++) { m.res(x + i, 12); m.res(x + i, 14); } }
  for (const [t, x, y] of [['counter', 99, 3], ['counter', 100, 3], ['counter', 101, 3], ['counter', 102, 3], ['bench', 86, 6], ['bench', 86, 8], ['bench', 100, 7], ['bench', 100, 9], ['bench', 107, 5], ['kiosk', 88, 3], ['plant', 97, 3], ['honor', 106, 3], ['bags', 87, 11], ['luggage', 102, 6], ['luggage', 99, 9], ['bags', 95, 11], ['bench', 92, 6], ['luggage', 93, 11], ['luggage', 113, 11], ['crate', 114, 3], ['plant', 110, 3]]) m.prop(t, x, y);
  for (const x of [88, 98, 108]) m.light(x * 16, 8 * 16, 92, WARM, 0.74, x === 98 ? 1 : 0);
  m.carve(4, 14, 116, 9, ','); m.carve(4, 21, 116, 1, '%'); for (const x of [4, 60]) { m.carve(x, 9, 18, 5, ','); }   // yards behind the platform
  for (let x = 10; x < 118; x += 12) { m.prop('platlamp', x, 17); m.light(x * 16 + 8, 18 * 16, 88, [230, 225, 200], 0.72, rng() < 0.2 ? 1 : 0); }
  for (const [t, x, y] of [['kiosk', 28, 14], ['kiosk', 52, 14], ['kiosk', 78, 14], ['bench', 15, 14], ['bench', 40, 14], ['bench', 70, 14], ['bench', 112, 14], ['luggage', 46, 18], ['luggage', 47, 18], ['luggage', 47, 19], ['cart', 64, 17], ['bags', 33, 15], ['container', 6, 9], ['crate', 12, 10], ['crate', 13, 10], ['barrel', 15, 9], ['timber', 62, 10], ['mailcage', 72, 10], ['mailcage', 74, 10], ['crate', 67, 12], ['luggage', 88, 18], ['luggage', 24, 18], ['luggage', 25, 19], ['bench', 102, 14], ['bench', 58, 14], ['crate', 35, 15], ['crate', 36, 15], ['cart', 92, 18], ['bags', 83, 15], ['luggage', 18, 18], ['mailcage', 100, 18], ['barrel', 45, 15], ['bags', 72, 18], ['luggage', 56, 18]]) m.prop(t, x, y);
  // the train stands along the platform; only the last coach has its door open
  const y = 23; let x = 6; for (let k = 0; k < 3; k++) { m.wall(x, y, 37, 9); x += 38; } m.wall(43, y + 3, 1, 3); m.wall(81, y + 3, 1, 3);
  m.ws = new Array(m.w * m.h); for (let q = 22 * m.w; q < m.w * m.h; q++) m.ws[q] = 'wagon';
  const M = new MB(37, 23); M.carve(0, 0, 37, 23, 'W'); const c = plackart(M, rng, 0, 7), dy = y - TY;   // built apart and set in
  for (let j = 0; j < 9; j++) for (let i = 0; i < 37; i++) { m.g[y + j][6 + i] = M.g[TY + j][i]; m.occ[6 + i + (y + j) * m.w] = M.occ[i + (TY + j) * M.w]; }
  for (const p of M.props) m.props.push(Object.assign({}, p, { x: p.x + 6, y: p.y + dy })); for (const d of M.decor) m.deco(d.type, d.x + 96, d.y + dy * 16); for (const l of M.lights) m.light(l.x + 96, l.y + dy * 16, l.r, l.col, l.i, l.flicker);
  for (const i of [7, 8, 9]) { m.carve(i, y, 1, 1, 'k'); m.res(i, y - 1); m.res(i, y + 1); } c.x = 6; c.y = y; trEnd(m, c); zDirt(m, rng, 170, ['butt', 'butt', 'paper', 'dirt', 'puddle', 'bottle', 'shoes', 'leaf'].filter(t => DECOR[t]));
  const av = { x: 112, y: 8, d: 11 }; zCrew(m, rng, av, [[['kartas', 'kartas'], 85, 4, 95, 11], [['transpol'], 97, 4, 102, 11], [['vojnik', 'dembel', 'transpol', 'vojnik'], 76, 15, 94, 21], [['kartas', 'dembel'], 56, 14, 74, 21], [['kartas'], 61, 9, 77, 13], [['vojnik', 'padobranac', 'vojnik'], 36, 15, 54, 21], [['dembel', 'kondukter'], 16, 15, 34, 21], [['zaceper'], 5, 10, 20, 13], [['kondukter'], 5, 16, 14, 21], [['vojnik', 'vojnik', 'kondukter', 'padobranac'], 14, 25, 38, 30]]);
  zFolk(m, rng, ['putnik', 'putnik', 'babka', 'provodnica', 'buyer', 'putnik'], 60, 14, 116, 21); zFolk(m, rng, ['putnik', 'provodnica', 'babka'], 16, 14, 56, 21); zFolk(m, rng, ['babka', 'putnik'], 85, 4, 108, 11); return m;
}
function trOpen(rng) {
  const ns = [8, 8, 7], m = trackMap(ns.reduce((a, n) => a + cLen(n) + 2, 0) + 22, 7); let x = 11; const cs = []; ns.forEach((n, k) => { if (k) joinCoach(m, x - 2, TY); cs.push(plackart(m, rng, x, n)); x += cLen(n) + 2; });
  trStart(m, cs[0]); trEnd(m, cs[2]); cDirt(m, rng, 260); const av = { x: cs[0].x + 2, y: 11, d: 11 };
  crewCoach(m, rng, cs[0], ['dembel', 'dembel', 'kartas', 'dembel', 'kondukter', 'padobranac'], av, 5); crewCoach(m, rng, cs[1], ['padobranac', 'padobranac', 'dembel', 'dembel', 'kartas', 'transpol', 'dembel', 'vojnik'], av, 5); crewCoach(m, rng, cs[2], ['vojnik', 'vojnik', 'vojnik', 'padobranac', 'vojnik', 'padobranac', 'vojnik', 'vojnik'], av, 0); return m;
}
const V_ = 'vojska', AR_ = 'arms';
function trLower(rng) {   // the lower floor of the two-floor coaches: a whole company travels here
  const ns = [8, 8, 8, 8], m = trackMap(ns.reduce((a, n) => a + cLen(n) + 2, 0) + 22, 7); let x = 11; const cs = [];
  const K = [['crew', 'bags', V_, AR_, V_, 'kupe', V_, 'wc'], ['crew', V_, 'kupe', V_, AR_, V_, 'kupe', 'wc'], [AR_, V_, V_, 'bags', 'kupe', V_, AR_, 'wc'], ['crew', V_, AR_, V_, 'kupe', V_, 'bags', 'wc']]; ns.forEach((n, k) => { if (k) joinCoach(m, x - 2, TY); cs.push(kupe(m, rng, x, n, K[k])); x += cLen(n) + 2; });
  trStart(m, cs[0]); trEnd(m, cs[3], 'stairs'); cDirt(m, rng, 260); const av = { x: cs[0].x + 2, y: 11, d: 14 };
  cs.forEach((c, k) => crewIn(m, rng, [['vojnik', 'kondukter'], ['vojnik', 'padobranac'], ['padobranac', 'vojnik'], ['vojnik', 'padobranac', 'vojnik']][k], c.x + 5, c.y + 6, c.x + c.L - 6, c.y + 7, av)); return m;
}
function trUpper(rng) {   // upstairs: armchairs, compartments, armchairs, and a ladder to the roof
  const ns = [8, 8, 9], m = trackMap(ns.reduce((a, n) => a + cLen(n) + 2, 0) + 22, 7); let x = 11; const cs = []; ns.forEach((n, k) => { if (k) joinCoach(m, x - 2, TY); cs.push(k === 1 ? kupe(m, rng, x, n, ['crew', V_, AR_, V_, 'kupe', V_, V_, 'wc']) : seats(m, rng, x, n)); x += cLen(n) + 2; });
  trStart(m, cs[0]); for (let j = 8; j < 15; j++) m.deco('stairs', (cs[0].x + 1) * 16 + 2, j * 16 + 2); trEnd(m, cs[2]); m.prop('hatch', cs[2].x + cs[2].L - 3, 11); cDirt(m, rng, 200); const av = { x: cs[0].x + 2, y: 11, d: 12 };
crewCoach(m, rng, cs[0], ['vojnik', 'vojnik', 'padobranac', 'vojnik', 'vojnik', 'kondukter', 'vojnik'], av, 2); crewIn(m, rng, ['vojnik', 'padobranac'], cs[1].x + 5, cs[1].y + 6, cs[1].x + cs[1].L - 6, cs[1].y + 7, av); crewCoach(m, rng, cs[2], ['vojnik', 'padobranac', 'vojnik', 'zaceper', 'vojnik', 'oficir', 'padobranac', 'vojnik'], av, 0); return m;
}
function trRoof(rng) {   // on top, in the wind. Poles and signals stand close to the track
  const n = 4, len = 31, gap = 2, m = trackMap(n * (len + gap) + 20, 7), y = TY, cs = [];
  for (let k = 0; k < n; k++) {
    const x = 10 + k * (len + gap); cs.push(x); m.carve(x, y, len, 9, 'r'); if (k) { m.carve(x - gap, y + 3, gap, 3, 'x'); for (let i = x - gap - 1; i < x + 1; i++) for (let j = 3; j < 6; j++) m.res(i, y + j); }
    for (let i = x + 3; i < x + len - 3; i += 5) { m.prop('ventbox', i, y + 4); if (rng() < 0.4) m.prop('ventbox', i + 2, y + (rng() < 0.5 ? 2 : 6)); } if (k !== 1) m.prop('airunit', x + 10 + k * 3, y + 1); if (k % 2) m.prop('airunit', x + 20, y + 6); m.prop('hatch', x + 15, y + 4);
    for (const i of [x + 5, x + 15, x + 25]) m.light(i * 16, (y + 4.5) * 16, 96, [150, 170, 215], 0.55, 0);
  }
  zStart(m, cs[0] + 1, y + 4); m.deco('stairs', (cs[0]) * 16 + 2, (y + 4) * 16 + 2); const ex = cs[3] + len - 3; m.trigger(ex, y + 2, 2, 5, 'next'); m.prop('hatch', ex, y + 4); m.light(ex * 16 + 16, (y + 4.5) * 16, 60, WARM, 0.8, 0); for (let j = 2; j < 7; j++) { m.res(ex, y + j); m.res(ex + 1, y + j); }
  mast(m, true, y, 2.7, 11, cs[0] + 8, ex); mast(m, false, y + 6.3, 2.7, 14, cs[0] + 8, ex); m.wind = true; m.ledge = true;   // ledge: nothing at the side, he falls off
  const av = { x: cs[0] + 1, y: y + 4, d: 12 }; [['zaceper', 'zaceper', 'vojnik', 'zaceper'], ['zaceper', 'padobranac', 'vojnik', 'zaceper', 'vojnik', 'zaceper'], ['padobranac', 'zaceper', 'padobranac', 'zaceper', 'vojnik', 'vojnik'], ['zaceper', 'zaceper', 'vojnik', 'padobranac', 'padobranac', 'vojnik', 'oficir']].forEach((l, k) => crewIn(m, rng, l, cs[k] + 1, y + 1, cs[k] + len - 2, y + 7, av)); return m;
}
function trDiner(rng) {   // tables, the bar, the kitchen, then the coach where the staff sleeps
  const ns = [10, 7, 8], m = trackMap(ns.reduce((a, n) => a + cLen(n) + 2, 0) + 22, 7); let x = 11; const cs = [], y = TY;
  { const c = shell(m, x, ns[0], ':'); openEnds(m, c, [y + 4], ':'); for (let i = x + 6; i < x + c.L - 7; i += 4) for (const j of [y + 1, y + 7]) { m.prop('table', i + 1, j, 'cloth'); if (rng() < 0.7) bottleOn(m, i + 1, j); m.prop('chair', i, j); m.prop('chair', i + 2, j); m.light((i + 1.5) * 16, (j + 0.5) * 16, 40, [255, 190, 110], 0.6, 0); } for (let i = x + 9; i < x + c.L - 5; i += 9) m.light(i * 16, (y + 4.5) * 16, 74, WARM, 0.55, 0); cs.push(c); x += c.L + 2; }
  { joinCoach(m, x - 2, TY); const c = shell(m, x, ns[1], ';'); openEnds(m, c, [y + 6, y + 7], ';'); for (let i = x + 6; i < x + 14; i++) m.prop('counter', i, y + 5); m.wall(x + 15, y + 1, 1, 5); m.wall(x + 16, y + 5, 13, 1); m.door(x + 15, y + 3, ';', false); m.door(x + 24, y + 5, ';', true); m.wall(x + 29, y + 1, 1, 5);
    for (let i = x + 16; i < x + 29; i++) if (rng() < 0.8) m.prop(pick(rng, ['stove', 'stove', 'sink', 'fridge', 'steeltable']), i, y + 1); m.prop('steeltable', x + 19, y + 3); m.prop('steeltable', x + 22, y + 3); m.prop('fridge', x + 6, y + 1); m.prop('fridge', x + 7, y + 1); m.prop('crate', x + 10, y + 1); m.prop('crate', x + 11, y + 1); m.prop('tv', x + 12, y + 1); for (const [a, b] of [[8, 3], [20, 3], [26, 3], [10, 7], [24, 7]]) m.light((x + a) * 16, (y + b) * 16, 64, WARM, 0.66, a === 26 ? 1 : 0); m.carve(x + 30, y + 1, 2, 7, ';'); cs.push(c); x += c.L + 2; }
  joinCoach(m, x - 2, TY); cs.push(kupe(m, rng, x, ns[2], ['crew', 'stab', 'bags', 'stab', 'kupe', 'stab', 'bags', 'wc'])); trStart(m, cs[0]); trEnd(m, cs[2]); cDirt(m, rng, 200); steam(m, cs[1].x + 27, y + 2, 0, 1, 2.6);
  const av = { x: cs[0].x + 2, y: 11, d: 12 }; crewCoach(m, rng, cs[0], ['oficir', 'oficir', 'oficir', 'oficir', 'oficir', 'oficir', 'oficir', 'oficir'], av, 3); crewCoach(m, rng, cs[1], ['kuvar', 'oficir', 'kuvar', 'kuvar', 'oficir', 'kuvar'], av, 1); crewIn(m, rng, ['oficir', 'vojnik', 'vojnik'], cs[2].x + 5, y + 6, cs[2].x + cs[2].L - 6, y + 7, av); return m;
}
function trFreight(rng) {   // open wagons: cars, timber, a tank with a plank beside it, a covered van
  const m = trackMap(148, 7), y = TY; let x = 10; const at = []; const link = (a, w = 3) => { m.carve(a, y + 3, w, 3, 'g'); for (let i = a - 1; i <= a + w; i++) for (let j = 3; j < 6; j++) m.res(i, y + j); };
  const flat = (len, f = ',') => { const a = x; m.carve(a, y + 1, len, 7, f); at.push([a, len]); x += len + 3; link(a + len); for (let i = a + 5; i < a + len; i += 9) m.light(i * 16, (y + 4.5) * 16, 88, [160, 175, 215], 0.55, 0); return a; };
  let a = flat(24); m.prop('ziguli', a + 6, y + 1); m.prop('ziguli', a + 11, y + 1); m.prop('ziguli', a + 7, y + 6); m.prop('ziguli', a + 13, y + 6); m.prop('ziguli', a + 18, y + 1); zStart(m, a + 1, y + 4); m.deco('stairs', a * 16 + 2, (y + 4) * 16 + 2);
  a = flat(24, 'p'); for (const j of [1, 2, 6, 7]) for (let i = a + 2; i < a + 21; i += 3) if (rng() < 0.75) m.prop('timber', i, y + j); m.prop('timber', a + 9, y + 4);
  a = x; m.carve(a, y + 1, 20, 1, 'g'); m.carve(a, y + 7, 20, 1, 'g'); m.carve(a, y + 1, 3, 7, 'g'); m.carve(a + 17, y + 1, 3, 7, 'g'); m.carve(a + 3, y + 2, 14, 5, 'k'); for (let i = a + 3; i < a + 16; i += PROPS.fueltank.w) for (let j = 0; j < 5; j += PROPS.fueltank.h) m.prop('fueltank', i, y + 2 + j); at.push([a, 20]); x += 23; link(a + 20); m.light((a + 10) * 16, (y + 4.5) * 16, 110, [160, 175, 215], 0.55, 0);   // tank wagon
  a = x; m.wall(a, y, 28, 9); m.carve(a + 1, y + 1, 26, 7, '='); for (const i of [a, a + 27]) m.carve(i, y + 3, 1, 3, 'g'); m.carve(a + 11, y, 5, 1, 'g'); m.carve(a + 11, y + 8, 5, 1, 'g'); for (let i = a + 3; i < a + 25; i++) if (i < a + 10 || i > a + 16) { if (rng() < 0.6) m.prop(pick(rng, ['crate', 'crate', 'sack', 'barrel', 'mailcage']), i, y + 1); if (rng() < 0.6) m.prop(pick(rng, ['crate', 'sack', 'crate', 'barrel']), i, y + 7); } at.push([a, 28]); x += 31; link(a + 28); for (const i of [6, 14, 22]) m.light((a + i) * 16, (y + 4.5) * 16, 70, WARM, 0.55, i === 14 ? 0 : 1);
  a = flat(24); m.prop('container', a + 4, y + 1); m.prop('container', a + 9, y + 6); m.prop('container', a + 13, y + 1); m.prop('crate', a + 5, y + 6); m.prop('crate', a + 6, y + 6); m.prop('timber', a + 14, y + 7);
  m.carve(a + 24, y + 3, 3, 3, 'W'); m.trigger(a + 22, y + 1, 2, 7, 'next'); for (let j = 1; j < 8; j++) { m.res(a + 22, y + j); m.res(a + 23, y + j); m.res(a + 21, y + j); m.deco('stripes', (a + 23) * 16, (y + j) * 16); } m.light((a + 22) * 16, (y + 4.5) * 16, 66, WARM, 0.8, 0);
  mast(m, true, y, 3, 16, at[0][0] + 8, at[1][0] + 24); m.wind = true; zDirt(m, rng, 130, ['dirt', 'butt', 'bottle', 'leaf', 'paper', 'puddle'].filter(t => DECOR[t])); const av = { x: at[0][0] + 1, y: y + 4, d: 12 };
  [['zaceper', 'padobranac', 'vojnik', 'zaceper'], ['lozac', 'vojnik', 'zaceper', 'padobranac', 'vojnik', 'lozac'], ['zaceper', 'zaceper', 'vojnik'], ['lozac', 'padobranac', 'vojnik', 'lozac', 'vojnik', 'oficir'], ['padobranac', 'padobranac', 'vojnik', 'zaceper', 'vojnik', 'vojnik']].forEach((l, k) => crewIn(m, rng, l, at[k][0] + 1, y + 1, at[k][0] + at[k][1] - 2, y + 7, av)); return m;
}
function trStaff(rng) {   // the train chief, the police compartment with its cage, the post, the guard, and the wagon that is on no list
  const ns = [9, 7], m = trackMap(cLen(9) * 2 + cLen(7) + cLen(8) + 30, 7), y = TY; let x = 11; const cs = []; cs.push(kupe(m, rng, x, ns[0], ['crew', 'radio', 'kupe', 'police', 'cell', 'police', 'kupe', 'bags', 'wc'])); x += cLen(ns[0]) + 2;
  { const a = cs[0].x + 5 + 4 * 4; m.prop('bench', a, y + 1); m.npc('putnik', a + 1, y + 2, { role: 'caged', ang: 1.57 }); m.light((a + 1.5) * 16, (y + 3) * 16, 40, COLD, 0.5, 1); gate(m, a + 1, y + 5, 1, 1, 'arrest', { cell: true }); lever(m, a + 4, y + 4, 'arrest', { ord: 1 }); }
  for (const n of ns.slice(1)) { joinCoach(m, x - 2, TY); const c = shell(m, x, n, '='); openEnds(m, c, [y + 3, y + 4, y + 5], '='); cs.push(c); for (let i = x + 6; i < x + c.L - 8; i += 3) for (const j of [y + 1, y + 6]) if (rng() < 0.82) { if (rng() < 0.55) m.prop('mailcage', i, j); else { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (rng() < 0.75) m.prop(pick(rng, ['luggage', 'crate', 'sack', 'bags', 'luggage']), i + a, j + b); } } m.wall(x + 17, y + 1, 1, 2); m.wall(x + 17, y + 6, 1, 2); for (let i = x + 9; i < x + c.L - 5; i += 8) m.light(i * 16, (y + 4.5) * 16, 72, WARM, 0.56, rng() < 0.4 ? 1 : 0); x += c.L + 2; }
  joinCoach(m, x - 2, TY); cs.push(kupe(m, rng, x, 8, ['stab', V_, AR_, 'kupe', V_, 'bags', V_, 'wc'])); x += cLen(8) + 2;
  {   // the last wagon: painted like a refrigerator, and what lies in it must not be hit
    joinCoach(m, x - 2, TY); const c = shell(m, x, 9, 'k'); openEnds(m, c, [y + 3, y + 4, y + 5], 'k'); cs.push(c); const rx = x + 17; m.prop('raketa', rx, y + 3); m.weapon = { x: rx, y: y + 3, w: 12, h: 3 };
    for (let i = rx - 1; i < rx + 13; i++) for (const j of [y + 2, y + 6]) m.deco('stripes', i * 16, j * 16); for (const [t, i, j] of [['console', 7, 1], ['console', 8, 1], ['locker', 7, 7], ['locker', 8, 7], ['crate', 12, 2], ['crate', 12, 6], ['crate', 32, 2], ['crate', 32, 6], ['cablereel', 36, 1], ['oxy', 37, 7], ['toolcart', 36, 7]]) m.prop(t, x + i, y + j);
    for (const i of [10, 18, 26, 34]) m.light((x + i) * 16, (y + 4.5) * 16, 80, i % 4 ? [255, 90, 70] : COLD, 0.62, 0);
  }
  trStart(m, cs[0]); trEnd(m, cs[3]); cDirt(m, rng, 240); const av = { x: cs[0].x + 2, y: 11, d: 12 };
  crewCoach(m, rng, cs[0], ['transpol', 'vojnik', 'transpol', 'oficir', 'vojnik', 'transpol', 'transpol'], av, 2); crewCoach(m, rng, cs[1], ['vojnik', 'padobranac', 'lozac', 'vojnik', 'padobranac'], av, 0); crewIn(m, rng, ['vojnik', 'padobranac'], cs[2].x + 5, y + 6, cs[2].x + cs[2].L - 6, y + 7, av);
  { const c = cs[3], put = (kind, weapon, i, j) => m.enemies.push({ kind, weapon, x: (c.x + i + 0.5) * 16, y: (y + j + 0.5) * 16 }); put('padobranac', 'knife', 13, 1); put('vojnik', 'aksu', 20, 1); put('padobranac', 'knife', 24, 7); put('vojnik', 'ak74', 28, 7); put('oficir', 'aps', 33, 4); put('padobranac', 'knife', 31, 1); put('vojnik', 'aksu', 35, 3); put('padobranac', 'knife', 35, 6); }   // guards who know what they stand next to
  { const a = cs[0].x + 21; for (const e of m.enemies) if (e.x >= a * 16 && e.x < (a + 3) * 16 && e.y < (y + 5) * 16) e.y = (y + 6) * 16 + 8; } return m;
}
function trLoco(rng) {   // two sections back to back: machine room, machine room, cab
  const ih = 11, m = trackMap(98, ih), y = TY, A = 10, B = 42, c = y + 1 + (ih >> 1); m.wall(A, y, 30, ih + 2); m.carve(A + 1, y + 1, 28, ih, 'k'); m.carve(A + 5, y + 1, 1, ih, 'k'); joinCoach(m, A + 30, TY, ih);
  m.wall(A + 5, y + 1, 1, 4); m.wall(A + 5, y + 8, 1, 4); m.wall(B, y, 44, ih + 2); m.carve(B + 1, y + 1, 42, ih, 'k'); m.carve(B - 1, c - 1, 2, 3, 'x'); m.wall(B + 33, y + 1, 1, 4); m.wall(B + 33, y + 8, 1, 4);
  for (const [t, x, j] of [['fanunit', A + 8, 1], ['fanunit', A + 12, 1], ['hvcab', A + 9, 5], ['hvcab', A + 11, 5], ['hvcab', A + 9, 6], ['hvcab', A + 11, 6], ['hvcab', A + 17, 5], ['hvcab', A + 19, 5], ['hvcab', A + 17, 6], ['hvcab', A + 19, 6], ['fanunit', A + 16, 10], ['fanunit', A + 21, 10], ['panel', A + 24, 1], ['elec', A + 25, 1], ['locker', A + 6, 11], ['barrel', A + 7, 11], ['elec', A + 26, 11], ['workbench', A + 13, 11], ['toolcart', A + 15, 3], ['cablereel', A + 27, 2], ['barrel', A + 28, 11], ['barrel', A + 8, 9], ['toolcart', A + 22, 8], ['crate', A + 6, 1], ['oxy', A + 14, 8],
    ['fanunit', B + 4, 1], ['fanunit', B + 8, 10], ['fanunit', B + 28, 1], ['fanunit', B + 28, 10], ['hvcab', B + 8, 1], ['hvcab', B + 22, 11], ['hvcab', B + 13, 11], ['hvcab', B + 20, 1], ['elec', B + 1, 1], ['elec', B + 1, 11], ['panel', B + 16, 1], ['locker', B + 18, 11], ['barrel', B + 12, 1], ['oxy', B + 25, 1],
    ['toolcart', B + 11, 6], ['workbench', B + 4, 11], ['cablereel', B + 14, 1], ['barrel', B + 32, 11], ['toolcart', B + 26, 7], ['pipestack', B + 24, 10], ['crate', B + 2, 9], ['driverdesk', B + 42, 2], ['driverdesk', B + 42, 9], ['driverdesk', B + 42, 5], ['chair', B + 40, 3], ['chair', B + 40, 9], ['locker', B + 34, 1], ['locker', B + 34, 11]]) m.prop(t, x, y + j);
  const bx = B + 18; for (const px of [B + 10, B + 25]) { m.prop('column', px, y + 4); m.prop('column', px, y + 8); }   // posts that carry the roof
  // iron plates in the floor; the driver can put the traction current on them
  for (const [x, j, w, h] of [[B + 3, 5, 6, 3], [B + 12, 3, 5, 2], [B + 12, 8, 5, 2], [B + 19, 3, 5, 2], [B + 19, 8, 5, 2], [B + 27, 5, 6, 3]]) { const cells = []; for (let b = y + j; b < y + j + h; b++) for (let a = x; a < x + w; a++) if (m.occ[a + b * m.w] !== 2) { m.g[b][a] = 'g'; cells.push([a, b]); } (m.hz ||= []).push({ t: 'arc', cells, hold: true, off: 99, warn: 1, on: 1.1, cx: (x + w / 2) * 16, cy: (y + j + h / 2) * 16 }); }
  m.vents = [{ x: B + 5, y: y + 9 }, { x: B + 16, y: y + 2 }, { x: B + 30, y: y + 6 }, { x: B + 16, y: y + 10 }, { x: A + 26, y: y + 6 }]; zStart(m, A + 2, c); m.trigger(B + 38, y + 1, 3, ih, 'next');
  zLamps(m, rng, [[A + 3, c], [A + 10, y + 4], [A + 20, y + 9], [A + 27, c], [B + 4, c], [B + 12, y + 6], [B + 20, y + 6], [B + 29, y + 6], [B + 38, y + 6]], WARM, 86, 0.7); zDirt(m, rng, 150, ['oil', 'oil', 'dirt', 'cable', 'butt', 'bolt', 'puddle'].filter(t => DECOR[t]));
  m.enemies.push({ kind: 'masinist', x: (bx + 3) * 16, y: (c + 0.5) * 16, ang: Math.PI, fixed: true }); for (let j = c - 2; j < c + 3; j++) for (let i = bx; i < bx + 7; i++) m.occ[i + j * m.w] = 2;
  const av = { x: A + 2, y: c, d: 11 }; crewIn(m, rng, ['lozac', 'vojnik', 'vojnik', 'transpol'], A + 14, y + 1, A + 28, y + 11, av); crewIn(m, rng, ['lozac', 'vojnik'], B + 1, y + 1, B + 8, y + 11, av); crewIn(m, rng, ['lozac', 'vojnik', 'transpol'], B + 26, y + 1, B + 41, y + 11, av); return m;
}

LEVELS.push({ name: 'Voz Kuzma Veliki', sub: 'železnice Serboslavije', sections: 9, build: buildTrain, songs: [12, 12, 12, 12, 12, 12, 13, 13, 13] });
