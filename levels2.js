'use strict';
// Levels 3 and 4. Extra floors: " grass  p needles/path  i sand  b boards  g deck grating  v wet floor  q shower tiles
//                               s mire (drags under)  w shallow water  W deep water (nobody walks there)

// ======================================================================= Level 3: KLIMOVSKI KARJERI
// Forest → swamp → flooded quarry → hidden dock → submarine → reactor.
const KK = [
  { name: 'Borova šuma', dark: 0.22, floor: '"', path: 'p', edge: 'land', mire: 0, water: 0.9, crew: { lovac: 5, drvoseca: 4, bomzh: 1, dog: 2 }, civ: ['babka', 'ribar'], props: ['tree', 'tree', 'birch', 'bush', 'bush', 'stump', 'log', 'boulder'], dec: ['needles', 'needles', 'mushroom', 'tuft', 'tuft'], traps: 5, huts: 1, camp: 1 },
  { name: 'Lovište', dark: 0.28, floor: '"', path: 'p', edge: 'land', mire: 0.12, water: 0.82, crew: { sumar: 5, lovac: 4, drvoseca: 3, dog: 2 }, civ: ['ribar', 'drunk'], props: ['tree', 'birch', 'bush', 'stump', 'log', 'boulder'], dec: ['needles', 'mushroom', 'tuft', 'shell', 'shell'], traps: 8, huts: 3, camp: 1 },
  { name: 'Ivica močvare', dark: 0.42, floor: '"', path: '%', edge: 'mix', mire: 0.4, water: 0.68, crew: { sumar: 3, lovac: 4, drvoseca: 2, dog: 1 }, lurk: { zabac: 3, utopljenik: 2 }, civ: ['ribar'], props: ['bush', 'reeds', 'reeds', 'log', 'tree', 'stump'], dec: ['tuft', 'bones', 'puddle'], traps: 5, huts: 1, planks: 0.5, camp: 1 },
  { name: 'Močvara', dark: 0.5, floor: '%', path: '%', edge: 'water', mire: 0.62, water: 0.6, crew: { lovac: 3, ronilac: 2, bomzh: 1, drvoseca: 1 }, lurk: { zabac: 5, utopljenik: 4 }, hydra: 1, civ: [], props: ['reeds', 'reeds', 'reeds', 'log', 'bush'], dec: ['tuft', 'bones', 'puddle', 'slime'], traps: 3, huts: 1, planks: 0.4 },
  { name: 'Karjer', dark: 0.34, floor: 'i', path: 'i', edge: 'water', mire: 0.1, water: 0.55, crew: { ronilac: 5, lovac: 2, mornar: 2, sumar: 1 }, lurk: { zabac: 4, ronilac: 2 }, hydra: 1, civ: ['ribar'], props: ['boulder', 'boulder', 'boat', 'crane', 'barrel', 'scrap', 'tyre'], dec: ['dirt', 'bones', 'trash', 'rubble'], traps: 0, huts: 2, planks: 0.6, camp: 1 },
  { name: 'Hidrino leglo', dark: 0.6, floor: '%', path: '%', edge: 'water', mire: 0.6, water: 0.52, crew: { ronilac: 3, mornar: 2 }, lurk: { zabac: 5, utopljenik: 4 }, hydra: 4, civ: [], props: ['reeds', 'reeds', 'log', 'boulder', 'alienjar'], dec: ['bones', 'bones', 'slime', 'puddle', 'tuft'], traps: 0, huts: 0, planks: 0.45 },
  { name: 'Tajni dok', dark: 0.5, build: buildDock },
  { name: 'Podmornica', dark: 0.62, build: buildSub },
  { name: 'Reaktor', dark: 0.55, build: buildReactor },
];
function noise2(rng, w, h, cell) {   // smooth value noise on a w x h grid
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = Array.from({ length: gw * gh }, () => rng());
  return (x, y) => { const u = x / cell, v = y / cell, a = u | 0, b = v | 0, fu = u - a, fv = v - b, s = t => t * t * (3 - 2 * t), q = (i, j) => g[i + j * gw]; return (q(a, b) * (1 - s(fu)) + q(a + 1, b) * s(fu)) * (1 - s(fv)) + (q(a, b + 1) * (1 - s(fu)) + q(a + 1, b + 1) * s(fu)) * s(fv); };
}
function buildKarjeri(si) {
  if (si < 0) return buildKolektor();   // the way there: see story.js
  const Z = KK[si], rng = mkRng(9100 + si * 517); if (Z.build) { const m = Z.build(rng); if (Z.build !== buildReactor) weakWalls(m, mkRng(5100 + si)); m.label = `${si + 1}. ${Z.name}`; m.ambient = Z.dark; return m; }
  const W = 80, H = 50, m = new MB(W, H); m.label = `${si + 1}. ${Z.name}`; m.ambient = Z.dark; m.water = true; m.traps = []; m.ws = new Array(W * H).fill(null);
  // the route: a chain of clearings that swings north and south, plus side clearings
  const nodes = [], N = 7; let up = rng() < 0.5;
  for (let k = 0; k < N; k++) { nodes.push({ x: 6 + Math.round(k * (W - 14) / (N - 1)), y: up ? 9 + (rng() * 9 | 0) : H - 10 - (rng() * 9 | 0), r: k === 0 ? 4 : 4.5 + rng() * 2 }); up = !up; }
  nodes[N - 1].x = W - 8;
  const nz = noise2(rng, W, H, 3), n5 = noise2(rng, W, H, 6), nm = noise2(rng, W, H, 5), spine = [], blob = (cx, cy, r, f) => { for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) if (x > 1 && y > 1 && x < W - 2 && y < H - 2 && Math.hypot(x - cx, (y - cy) * 1.1) < r * (0.7 + nz(x, y) * 0.65)) m.g[y][x] = f; };
  const trail = (a, b, r, keep) => {   // a wobbling path between two clearings
    let x = a.x, y = a.y, dir = Math.atan2(b.y - a.y, b.x - a.x);
    for (let k = 0; k < 200 && Math.hypot(b.x - x, b.y - y) > 1; k++) { const want = Math.atan2(b.y - y, b.x - x); dir = want + Math.sin(k * 0.35 + a.x) * 0.75; x += Math.cos(dir); y += Math.sin(dir); x = clamp(x, 4, W - 5); y = clamp(y, 4, H - 5); blob(x, y, r, Z.floor); if (keep) spine.push([Math.round(x), Math.round(y)]); }
  };
  for (const n of nodes) blob(n.x, n.y, n.r, Z.floor);
  for (let k = 0; k + 1 < N; k++) trail(nodes[k], nodes[k + 1], 2.3, true);
  for (let k = 1; k < N - 1; k++) if (rng() < 0.75) { const s = { x: clamp(nodes[k].x + (rng() * 14 - 7 | 0), 8, W - 9), y: nodes[k].y < H / 2 ? H - 9 - (rng() * 8 | 0) : 8 + (rng() * 8 | 0) }; blob(s.x, s.y, 4.5, Z.floor); trail(nodes[k], s, 1.8, false); if (rng() < 0.6) trail(s, nodes[k + 1], 1.8, false); }
  const onSpine = new Uint8Array(W * H), dSp = new Float32Array(W * H).fill(99);
  for (const [x, y] of spine) { onSpine[x + y * W] = 1; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (m.in(x + i, y + j)) { const q = x + i + (y + j) * W; dSp[q] = Math.min(dSp[q], Math.hypot(i, j)); } }
  for (const n of nodes) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = n.x + i + (n.y + j) * W; dSp[q] = 0; m.g[n.y + j][n.x + i] = Z.floor; }
  // open water instead of forest where the land is low
  const lakeK = Z.edge === 'water' ? 0.3 : Z.edge === 'mix' ? 0.55 : 0.78;
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const q = x + y * W, wall = m.g[y][x] === '#', d = dSp[q];
    if (wall) { if (n5(x, y) > lakeK) m.g[y][x] = 'W'; continue; }
    const st = Math.hypot(x - nodes[0].x, y - nodes[0].y) < 6 || Math.hypot(x - nodes[N - 1].x, y - nodes[N - 1].y) < 4;
    if (d < 1.3) m.g[y][x] = Z.path;
    if (!st && d > 1.8 && n5(x, y) > Z.water) m.g[y][x] = 'W';
    else if (!st && Z.mire && nm(x, y) > 1 - Z.mire * 0.92) m.g[y][x] = 's';
  }
  // keep every passage wide enough for people, then bring in shallows and boards
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (m.g[y][x] !== 'W' && m.g[y][x] !== '#' && m.g[y][x] !== 's' && dSp[x + y * W] > 1.2 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => m.g[y + j][x + i] === 'W')) m.g[y][x] = 'w';
  if (Z.planks) { let on = false, left = 0; for (const [x, y] of spine) { if (--left <= 0) { on = rng() < Z.planks; left = 6 + (rng() * 7 | 0); } if (on) for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) if (m.g[y + j] && 'sw'.includes(m.g[y + j][x + i])) m.g[y + j][x + i] = 'b'; } }
  // no stretch of mire on the route so long that it cannot be crossed in one go: a firm hummock every few steps
  let run = 0; for (const [x, y] of spine) { run = m.g[y][x] === 's' ? run + 1 : 0; if (run >= 7) { m.g[y][x] = Z.path; if (m.g[y][x + 1] === 's') m.g[y][x + 1] = '"'; run = 0; } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (m.g[y][x] === 'W') m.occ[x + y * W] = 2; else if (dSp[x + y * W] < 1.3) m.res(x, y); }
  // way in, way out
  const S = nodes[0], E = nodes[N - 1]; m.start = { x: S.x * 16 + 8, y: S.y * 16 + 8, ang: 0 }; m.occ[S.x + S.y * W] = 2;
  const boatOut = si === 4; m.carve(E.x, E.y - 1, W - 1 - E.x, 3, boatOut ? 'b' : Z.path); m.trigger(W - 3, E.y - 1, 2, 3, 'next'); m.light((W - 3) * 16, (E.y + 0.5) * 16, 80, [255, 220, 160], 0.8, 0);
  for (let x = E.x - 1; x < W; x++) for (let j = -1; j <= 1; j++) m.res(x, E.y + j);
  // hunters' huts: planks walls on a clearing, door to the south or north
  const far = (x, y, d) => Math.hypot(x - S.x, y - S.y) > d;
  for (let k = 0, t = 0; k < (Z.huts || 0) && t < 200; t++) {
    const x = 8 + (rng() * (W - 18) | 0), y = 5 + (rng() * (H - 14) | 0); let ok = far(x + 3, y + 2, 10), land = 0;
    for (let j = -1; j <= 5 && ok; j++) for (let i = -1; i <= 7; i++) { const q = x + i + (y + j) * W; if (dSp[q] < 1.4 || m.occ[q] === 2 && m.g[y + j][x + i] !== 'W') { ok = false; break; } if (m.g[y + j][x + i] !== '#' && m.g[y + j][x + i] !== 'W') land++; }
    if (!ok || land < 14) continue;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const q = x + i + (y + j) * W, w = i === 0 || j === 0 || i === 6 || j === 4; m.g[y + j][x + i] = w ? '#' : '='; m.occ[q] = 0; if (w) m.ws[q] = 'planks'; }
    // door on the side that meets walkable land
    const sides = [[3, 4, 0, 1], [3, 0, 0, -1], [0, 2, -1, 0], [6, 2, 1, 0]].filter(([i, j, dx, dy]) => !'#W'.includes(m.g[y + j + dy][x + i + dx])); if (!sides.length) sides.push([3, 4, 0, 1]);
    for (const [i, j, dx, dy] of sides.slice(0, 2)) { m.g[y + j][x + i] = '='; m.ws[x + i + (y + j) * W] = null; for (let s = 0; s < 6; s++) { const gx = x + i + dx * (s + 1), gy = y + j + dy * (s + 1); if (gx < 2 || gy < 2 || gx > W - 3 || gy > H - 3 || !'#W'.includes(m.g[gy][gx])) break; m.g[gy][gx] = Z.path; m.occ[gx + gy * W] = 1; } m.res(x + i, y + j); m.res(x + i + dx, y + j + dy); m.res(x + i - dx, y + j - dy); }
    m.prop('table', x + 4, y + 1, 'cloth'); m.prop('chair', x + 3, y + 1); m.prop(pick(rng, ['stove', 'wardrobe', 'crate']), x + 1, y + 1, 'potato'); m.prop('bunk', x + 5, y + 2);
    m.light((x + 3.5) * 16, (y + 2.5) * 16, 80, [255, 200, 120], 0.85, rng() < 0.3 ? 1 : 0); k++;
  }
  // only what can be walked to counts as land from here on
  const seen = floodLand(m, S.x, S.y);
  const spot = (minD, okF = '"p%i=b') => { for (let t = 0; t < 400; t++) { const x = 2 + (rng() * (W - 4) | 0), y = 2 + (rng() * (H - 4) | 0); if (seen[x + y * W] && m.canStand(x, y) && okF.includes(m.g[y][x]) && far(x, y, minD)) return { x, y }; } return null; };
  if (Z.camp) for (const k of [2, 4]) { const n = nodes[k], c = { x: n.x + 2, y: n.y - 2 }; if (m.prop('campfire', c.x, c.y)) { m.prop('log', c.x - 1, c.y - 2); m.prop('log', c.x - 1, c.y + 2); if (rng() < 0.8) m.prop('tent', c.x + 3, c.y - 1); } }
  const block0 = m.props.length;
  for (let k = 0; k < 130; k++) { const s = spot(3, '"p%iws'); if (!s) break; const type = pick(rng, Z.props), P = PROPS[type]; if (P.block && dSp[s.x + s.y * W] < 2) continue; if ('ws'.includes(m.g[s.y][s.x]) && !['reeds', 'log', 'boat'].includes(type)) continue; m.prop(type, s.x, s.y, type === 'crate' ? 'potato' : undefined); }
  // drop clutter that would cut somebody off
  const full = countLand(floodLand(m, S.x, S.y)); let now = countLand(floodBlocked(m, S.x, S.y)); while (m.props.length > block0 && now < (full - m.props.length * 1.5) * 0.93) { const p = m.props.pop(), P = PROPS[p.type]; for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) m.occ[p.x + i + (p.y + j) * W] = 0; now = countLand(floodBlocked(m, S.x, S.y)); }
  for (let k = 0; k < 420; k++) { const x = rng() * W, y = rng() * H; if ('"p%i'.includes(m.g[y | 0][x | 0])) m.deco(pick(rng, Z.dec), x * 16, y * 16); }
  const open = floodBlocked(m, S.x, S.y);
  for (let k = 0; k < (Z.traps || 0); k++) { const s = spot(8, '"p%'); if (s) m.traps.push(s); }
  const put = (kind, n) => { for (let k = 0; k < n; k++) for (let t = 0; t < 30; t++) { const s = spot(13); if (!s) break; if (!open[s.x + s.y * W]) continue; m.enemy(kind, s.x, s.y, null, { ang: rng() * 6.28 }); break; } };
  for (const [kind, n] of Object.entries(Z.crew)) put(kind, n);
  // things that wait under the surface, close enough to the bank to climb out
  const wet = []; for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const g = m.g[y][x]; if (!'Ws'.includes(g) || !far(x, y, 12)) continue; let b = 9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (open[x + i + (y + j) * W] && !'Ws'.includes((m.g[y + j] || '')[x + i])) b = Math.min(b, Math.hypot(i, j)); if (b <= 3) wet.push({ x, y, g, b }); }
  const lair = (f, sep, list) => { for (let t = 0; t < 200; t++) { const s = pick(rng, wet); if (s && f(s) && list.every(o => Math.hypot(o.x - s.x, o.y - s.y) > sep)) { list.push(s); return s; } } return null; };
  const used = [];
  for (let k = 0; k < (Z.hydra || 0); k++) { const s = lair(q => q.g === 'W' && q.b <= 1.5 && dSp[q.x + q.y * W] < 5, 9, used); if (s) m.enemies.push({ kind: 'hidra', x: s.x * 16 + 8, y: s.y * 16 + 8, fixed: true }); }
  for (const [kind, n] of Object.entries(Z.lurk || {})) for (let k = 0; k < n; k++) { const s = lair(q => kind === 'utopljenik' ? q.g === 's' : q.g === 'W', 4, used); if (s) m.enemies.push({ kind, x: s.x * 16 + 8, y: s.y * 16 + 8, lurk: kind === 'utopljenik' ? 46 : 88, ang: 0 }); }
  for (const kind of Z.civ) { const s = spot(6); if (s) m.npc(kind, s.x, s.y, { role: 'act', act: pick(rng, ['smoke', 'drink']), ang: rng() * 6.28 }); }
  for (let k = 1; k < N - 1; k++) if (rng() < 0.6) m.light((nodes[k].x + 0.5) * 16, (nodes[k].y + 0.5) * 16, 95, si < 2 || si === 4 ? [200, 210, 170] : [120, 170, 150], 0.45, 0);
  return m;
}
const flood = (m, sx, sy, bad) => { const seen = new Uint8Array(m.w * m.h), q = [[sx, sy]]; seen[sx + sy * m.w] = 1; while (q.length) { const [x, y] = q.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + i, b = y + j; if (m.in(a, b) && !seen[a + b * m.w] && !'#W'.includes(m.g[b][a]) && !(bad && bad[a + b * m.w])) { seen[a + b * m.w] = 1; q.push([a, b]); } } } return seen; };
const floodLand = (m, x, y) => flood(m, x, y, null);
const floodBlocked = (m, x, y) => { const bad = new Uint8Array(m.w * m.h); for (const p of m.props) { const P = PROPS[p.type]; if (P.block) for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) bad[p.x + i + (p.y + j) * m.w] = 1; } return flood(m, x, y, bad); };
const countLand = a => a.reduce((s, v) => s + v, 0);

// ---- machinery helpers (dock, submarine, prison)
const steam = (m, x, y, dx, dy, len, off = 2.6, on = 1.3) => { (m.hz ||= []).push({ t: 'steam', x, y, dx, dy, len, off, on, warn: 0.75, cx: (x + dx * len / 2 + 0.5) * 16, cy: (y + dy * len / 2 + 0.5) * 16 }); };
function wetFloor(m, x, y, w, h, bx, by, rng, off = 4) {   // a flooded patch with a fuse box that is not quite dead
  const cells = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const corner = (i === 0 || i === w - 1) && (j === 0 || j === h - 1); if (m.floor(x + i, y + j) && !(corner && w > 2 && h > 2 && rng() < 0.7)) { m.g[y + j][x + i] = 'v'; cells.push([x + i, y + j]); } }
  m.prop('panel', bx, by); (m.hz ||= []).push({ t: 'arc', cells, box: [bx, by], off, on: 1.2, warn: 0.9, cx: (x + w / 2) * 16, cy: (y + h / 2) * 16 }); m.emitters.push({ type: 'spark', x: bx * 16 + 8, y: by * 16 + 8 });
}
// a prison shower: no tubs, no laundry, only pipes, tiled pillars, drains and soap underfoot
function showerRoom(m, rng, x, y, w, h) {
  m.carve(x, y, w, h, 'q'); m.ws ||= new Array(m.w * m.h).fill(null);
  for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) if (m.in(i, j) && m.g[j][i] === '#') m.ws[i + j * m.w] = 'shower';
  const drip = (a, b, s) => { if (rng() < 0.45) m.emitters.push({ type: 'shower', x: a * 16 + 8, y: b * 16 + (s ? 6 : 10) }); };
  for (let i = x + 1; i < x + w - 1; i++) for (const s of [0, 1]) {
    const b = s ? y + h - 1 : y; if (m.g[s ? b + 1 : b - 1][i] !== '#') continue;
    if ((i - x) % 5 === 4) m.prop('stall', i, b); else if (m.prop('shower', i, b, s ? 's' : 'n')) drip(i, b, s);
  }
  for (let i = x + 4; i < x + w - 3; i += 4) { m.prop('showerpost', i, y + (h >> 1)); m.deco('drain', i * 16 + 40, (y + (h >> 1)) * 16 + 8); }
  const at = (t, n) => { for (let k = 0; k < n; k++) m.deco(t, (x + 0.5 + rng() * (w - 1)) * 16, (y + 0.6 + rng() * (h - 1.2)) * 16); };
  const n = w * h; at('mold', n / 3); at('puddle', n / 4); at('soap', n / 13); at('dirt', n / 16); at('rust', n / 14); at('clothes', 3);
  for (let i = x + 3; i < x + w; i += 6) m.light(i * 16, (y + h / 2) * 16, 62, [120, 190, 110], 0.42, rng() < 0.5 ? 1 : 0);
}
// thin interior walls that give way: a pipe or a cable runs inside, and lets go when the wall comes down.
// Never a way round a closed gate: both sides must already be connected with every gate shut.
function weakWalls(m, rng, n = 4) {
  const W = m.w, bad = new Uint8Array(W * m.h), comp = new Int32Array(W * m.h), size = [0];
  for (const p of m.props) { const P = PROPS[p.type]; if (P.block) for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) bad[p.x + i + (p.y + j) * W] = 1; }
  for (const g of m.gates || []) for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) bad[g.x + i + (g.y + j) * W] = 1;
  for (const l of m.levers || []) bad[l.x + l.y * W] = 1;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < W; x++) if (!comp[x + y * W] && !bad[x + y * W] && !'#W'.includes(m.g[y][x])) { const f = flood(m, x, y, bad), id = size.length; size.push(countLand(f)); f.forEach((v, q) => { if (v) comp[q] = id; }); }
  const wall = (x, y) => m.in(x, y) && m.g[y][x] === '#', c = [];
  for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < W - 2; x++) if (wall(x, y)) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const a = comp[x - dx + (y - dy) * W], b = comp[x + dx + (y + dy) * W];
    if (a && a === b && size[a] > 40 && [1, 2, -1, -2].every(k => wall(x + dy * k, y + dx * k)) && Math.hypot(x - m.start.x / 16, y - m.start.y / 16) > 6) c.push({ x, y, dx, dy });
  }
  m.weak = []; for (let t = 0; t < 300 && c.length && m.weak.length < n; t++) { const s = pick(rng, c); if (m.weak.every(o => Math.hypot(o.x - s.x, o.y - s.y) > 9)) m.weak.push(Object.assign({ t: m.weak.length % 2 ? 'arc' : 'steam' }, s)); }
}
const crewIn = (m, rng, list, x0, y0, x1, y1, avoid, o) => { for (const kind of list) { const s = m.freeSpot(x0, y0, x1, y1, rng, avoid); if (s) m.enemy(kind, s.x, s.y, null, Object.assign({ ang: rng() * 6.28 }, o)); } };

function buildDock(rng) {
  const m = new MB(74, 40); m.water = true; m.traps = [];
  m.carve(2, 16, 10, 8, '%'); for (let k = 0; k < 6; k++) m.prop('reeds', 2 + k, 16 + (k * 5 % 8));               // from the quarry through a blasted wall
  m.door(12, 19, ',', false); m.door(12, 20, ',', false);
  m.carve(13, 4, 56, 32, ',');                                                                                 // the hall
  m.carve(27, 13, 38, 13, 'W'); m.carve(24, 17, 3, 5, 'W');                                                       // basin
  m.wall(13, 13, 9, 1); m.wall(21, 4, 1, 6); m.wall(13, 26, 9, 1); m.wall(21, 30, 1, 6); m.wall(38, 4, 1, 5); m.wall(52, 7, 1, 5); m.wall(38, 31, 1, 5); m.wall(52, 27, 1, 5);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.g[y][x] === 'W') m.occ[x + y * m.w] = 2;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 20; i++) { m.occ[36 + i + (17 + j) * m.w] = 0; m.g[17 + j][36 + i] = ','; } m.prop('sub', 36, 17);
  m.carve(47, 13, 2, 4, 'b'); for (let y = 12; y < 17; y++) for (let x = 47; x < 49; x++) { m.occ[x + y * m.w] = 1; } m.trigger(47, 15, 2, 2, 'next');                  // gangway to the conning tower
  m.carve(57, 26, 2, 1, 'b'); m.carve(30, 13, 2, 3, 'b');
  m.start = { x: 4 * 16 + 8, y: 20 * 16 + 8, ang: 0 }; m.occ[4 + 20 * m.w] = 2;
   wetFloor(m, 40, 28, 8, 4, 39, 35, rng, 4);
  steam(m, 38, 9, 0, 1, 4);
  for (const [t, x, y] of [['torpedo', 15, 5], ['torpedo', 15, 7], ['torpedo', 15, 9], ['torpedo', 42, 5], ['torpedo', 42, 7], ['torpedo', 45, 5], ['crane', 32, 5], ['crane', 60, 29], ['container', 25, 29], ['container', 66, 5], ['console', 14, 33], ['console', 15, 33], ['console', 16, 33], ['bunk', 14, 28], ['bunk', 16, 28], ['bunk', 18, 28], ['table', 18, 32], ['chair', 17, 32], ['barrel', 34, 10], ['barrel', 35, 10], ['barrel', 55, 33], ['scrap', 30, 33], ['alienjar', 66, 33], ['alienjar', 67, 32], ['alienjar', 27, 34]]) m.prop(t, x, y);
  for (let k = 0; k < 26; k++) { const s = m.freeSpot(22, 4, 67, 35, rng); if (s && (s.y < 11 || s.y > 27)) m.prop(pick(rng, ['crate', 'barrel', 'scrap', 'boulder', 'tyre', 'crate']), s.x, s.y, 'potato'); }
  for (let k = 0; k < 90; k++) m.deco(pick(rng, ['rust', 'rust', 'oil', 'puddle', 'cable', 'dirt', 'butt']), (13 + rng() * 55) * 16, (4 + rng() * 31) * 16);
  for (const [x, y] of [[17, 9], [17, 30], [30, 8], [45, 9], [60, 10], [30, 30], [45, 31], [60, 30], [25, 24]]) m.light(x * 16, y * 16, 88, [200, 230, 220], 0.7, rng() < 0.4 ? 1 : 0);
  for (const [x, y] of [[31, 15], [60, 17], [33, 24], [58, 24]]) m.light(x * 16, y * 16, 80, [70, 160, 190], 0.45, 0);
  const av = { x: 4, y: 20, d: 13 };
  crewIn(m, rng, ['mornar', 'mornar', 'ronilac'], 14, 4, 20, 12, av); crewIn(m, rng, ['mornar', 'mornar'], 14, 27, 20, 34, av);
  crewIn(m, rng, ['mornar', 'ronilac', 'mornar', 'mutant', 'mornar'], 28, 4, 67, 11, av); crewIn(m, rng, ['mornar', 'ronilac', 'mutant', 'mornar'], 28, 28, 67, 35, av);
  for (const [k, x, y] of [['zabac', 28, 15], ['zabac', 33, 24], ['zabac', 60, 15], ['ronilac', 62, 23], ['zabac', 50, 24]]) m.enemies.push({ kind: k, x: x * 16 + 8, y: y * 16 + 8, lurk: 90, ang: 0 });
  m.enemies.push({ kind: 'hidra', x: 64 * 16 + 8, y: 19 * 16 + 8, fixed: true, ang: 0 });
  return m;
}
function buildSub(rng) {
  const m = new MB(92, 26);
  // eight compartments; hatches never line up, so nobody shoots through the whole boat
  const C = [[2, 9, 9, 'berth'], [12, 6, 10, 'torp'], [23, 4, 11, 'bunks'], [35, 4, 10, 'mess'], [46, 3, 13, 'ctrl'], [60, 4, 10, 'batt'], [71, 5, 10, 'pipes'], [82, 8, 7, 'lock']], H = 26, hatch = [];
  C.forEach(([x, y, w]) => m.carve(x, y, w, H - 2 * y, 'g'));
  C.forEach(([x, y, w], k) => { if (k + 1 === C.length) return; const ny = Math.max(y, C[k + 1][1]), hy = [12, 8, 16, 7, 18, 7, 13][k], q = clamp(hy, ny + 1, H - ny - 2); m.door(x + w, q, 'g', false); m.door(x + w, q + 1, 'g', false); hatch.push([x + w, q]); });
  const P = (t, x, y, v) => m.prop(t, x, y, v);
  P('crate', 3, 10, 'potato'); P('barrel', 3, 15); P('bags', 9, 10);
  for (const y of [7, 9, 16, 18]) { P('torpedo', 13, y); P('torpedo', 16, y); } P('console', 20, 6); P('console', 20, 19);
  for (let k = 0; k < 4; k++) { P('bunk', 24 + k * 2, 4); P('bunk', 24 + k * 2, 20); P('bunk', 24 + k * 2, 11); } P('table', 33, 13, 'cloth'); P('chair', 33, 14);
  P('stove', 35, 4); P('sink', 36, 4); P('fridge', 38, 4); for (const [x, y] of [[37, 9], [41, 9], [37, 15], [41, 15]]) { P('steeltable', x, y); P('chair', x - 1, y); } P('fridge', 44, 21); P('sack', 35, 21);
  for (const x of [48, 49, 50, 54, 55, 56]) { P('console', x, 3); P('console', x, 22); } P('console', 51, 11); P('console', 53, 11); P('console', 51, 14); P('console', 53, 14); P('ufopart', 47, 18);
  for (const y of [6, 8, 16, 18]) { P('washer', 63, y); P('washer', 64, y); P('washer', 67, y); }
  P('boiler', 74, 6); P('boiler', 77, 17); P('barrel', 72, 19); P('alienjar', 79, 6); P('alienjar', 72, 6);
  P('alienbody', 83, 9); P('alienjar', 87, 16);
  wetFloor(m, 61, 10, 8, 6, 60, 4, rng, 3);
   steam(m, 28, 3, 0, 1, 7, 2.6);
  m.start = { x: 4 * 16 + 8, y: 13 * 16, ang: 0 }; m.occ[4 + 13 * m.w] = 2; m.occ[4 + 12 * m.w] = 2;
  m.trigger(87, 11, 2, 4, 'next'); m.light(88 * 16, 13 * 16, 70, [90, 255, 140], 0.9, 0); for (let y = 11; y < 15; y++) for (let x = 85; x < 89; x++) m.res(x, y);
  C.forEach(([x, y, w, t], k) => { m.light((x + w / 2) * 16, (y + 2) * 16, 76, k % 3 === 1 ? [255, 70, 50] : [190, 230, 210], 0.75, rng() < 0.4 ? 1 : 0); m.light((x + w / 2) * 16, (H - y - 2) * 16, 76, k % 3 === 1 ? [255, 70, 50] : [190, 230, 210], 0.65, rng() < 0.3 ? 1 : 0); });
  for (let k = 0; k < 110; k++) m.deco(pick(rng, ['rust', 'rust', 'cable', 'oil', 'blood', 'puddle', 'slime', 'paper']), (2 + rng() * 86) * 16, (4 + rng() * 18) * 16);
  const av = { x: 4, y: 13, d: 10 }; crewIn(m, rng, ['mornar', 'mornar'], 13, 7, 21, 18, av);
  const L = [[2, ['mornar', 'mornar', 'mutant']], [3, ['mornar', 'mornar']], [4, ['mornar', 'mornar', 'ronilac', 'mutant']], [5, ['mutant', 'mutant']], [6, ['mutant', 'mornar', 'mutant']], [7, ['mutant']]];
  for (const [k, l] of L) crewIn(m, rng, l, C[k][0], C[k][1] + 1, C[k][0] + C[k][2] - 1, H - C[k][1] - 2, av);
  return m;
}
function buildReactor(rng) {
  const m = new MB(54, 40); m.water = true;
  const cx = 30, cy = 20; for (let y = 3; y < 37; y++) for (let x = 12; x < 49; x++) if (Math.hypot((x - cx) / 18, (y - cy) / 16.4) < 1) m.g[y][x] = 'g';
  m.carve(2, 17, 11, 6, 'g'); m.wall(9, 17, 1, 2); m.wall(9, 21, 1, 2);                                              // airlock
  for (const [x, y] of [[21, 7], [38, 7], [21, 31], [38, 31]]) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i, j) < 2.4 && m.g[y + j][x + i] === 'g') m.g[y + j][x + i] = Math.hypot(i, j) < 1.3 ? 'W' : 'w';
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.g[y][x] === 'W') m.occ[x + y * m.w] = 2;
  m.prop('reactor', cx - 2, cy - 2);
  for (const [x, y] of [[30, 5], [45, 20], [30, 34], [17, 14]]) m.prop('pump', x, y);
  for (const [x, y] of [[23, 13], [37, 13], [23, 26], [37, 26]]) { m.wall(x, y, 2, 1); m.wall(x, y, 1, 2); }                  // cover
  for (const [t, x, y] of [['console', 26, 12], ['console', 33, 12], ['console', 26, 28], ['console', 34, 28], ['barrel', 42, 15], ['barrel', 18, 26], ['torpedo', 41, 25], ['crate', 5, 17, 'potato'], ['crate', 6, 22, 'potato']]) m.prop(t, x, y, 'potato');
 
  m.vents = [{ x: 24, y: 8 }, { x: 36, y: 9 }, { x: 24, y: 31 }, { x: 36, y: 30 }];
  m.start = { x: 4 * 16 + 8, y: 20 * 16, ang: 0 }; m.occ[4 + 19 * m.w] = m.occ[4 + 20 * m.w] = 2;
  m.carve(48, 19, 4, 3, 'g'); m.carve(44, 21, 5, 1, 'g'); m.trigger(50, 19, 2, 3, 'next'); m.light(51 * 16, 20.5 * 16, 70, [255, 240, 200], 0.9, 0);
  for (const [x, y] of [[20, 10], [40, 10], [20, 30], [40, 30]]) m.light(x * 16, y * 16, 90, [255, 60, 40], 0.7, 1);
  m.light(5 * 16, 20 * 16, 80, [200, 230, 220], 0.7, 0);
  for (let k = 0; k < 90; k++) m.deco(pick(rng, ['rust', 'cable', 'blood', 'slime', 'bones', 'puddle']), (13 + rng() * 34) * 16, (4 + rng() * 32) * 16);
  m.enemies.push({ kind: 'kapetan', x: 37 * 16, y: 20 * 16, ang: Math.PI, fixed: true });
  m.enemy('mornar', 19, 11, 'ak74', { ang: -1.2 }); m.enemy('mornar', 20, 29, 'pkm', { ang: 1.2 }); m.enemy('ronilac', 26, 24, null, { ang: 0.4 });
  return m;
}

// ======================================================================= Level 4: KOROVNIKI
// Four buildings on the way in (guards only) and the isolation block with the VIP. The way out is another one: back into the
// boiler house and down a hole in its floor, through the sewers, over the prison dump and out by the gatehouse, where the last guard waits.
// Nobody but him has to be killed: levers open the bars, the exit needs the VIP beside the hero.
const KV = [
  { name: 'KPP', f: prisonGate, dark: 0.36 }, { name: 'Dvorište', f: prisonYard, dark: 0.55 }, { name: 'Blok A', f: prisonBlock, dark: 0.42 }, { name: 'Kotlarnica', f: prisonBoiler, dark: 0.56 },
  { name: 'Karcer', f: prisonIso, dark: 0.55 },
];
const KOUT = { 6: { name: 'Kanalizacija', f: prisonSewer, dark: 0.62 }, 7: { name: 'Smetlište', f: prisonDump, dark: 0.5 } };
function buildKorovniki(si) {
  if (KOUT[si]) {
    const Z = KOUT[si], m = Z.f(mkRng(15100 + si * 331)); m.label = `${si + 1}. ${Z.name}`; m.ambient = Z.dark; m.freeExit = true; m.riot = false; m.vipAim = 0.03;
    m.npc('vip', (m.start.x >> 4) - 1, (m.start.y >> 4) + 1, { vip: true, free: true, role: 'wander' });
    m.decor = m.decor.filter(d => m.floor(d.x >> 4, d.y >> 4) && m.g[d.y >> 4][d.x >> 4] !== 'W'); return m;
  }
  const back = si > 4, k = back ? 8 - si : si, Z = KV[k], rng = mkRng(12400 + k * 331), m = Z.f(rng, back), r2 = mkRng(777 + si * 41);
  m.label = `${si + 1}. ${Z.name}`; m.ambient = Math.min(0.72, Z.dark + (back ? 0.12 : 0)); m.freeExit = true;
  if (back) {
    m.riot = true; const E = m.exitAt, S = m.start, sx = Math.floor(S.x / 16), sy = Math.floor(S.y / 16);
    m.triggers = [{ x: m.inAt[0] * 16, y: m.inAt[1] * 16, w: m.inAt[2] * 16, h: m.inAt[3] * 16, kind: 'next' }];
    m.start = { x: E[0] * 16 + 8, y: E[1] * 16 + 8, ang: Math.PI }; m.occ[sx + sy * m.w] = 0;
    for (const g of m.gates || []) g.open = true; for (const l of m.levers || []) l.on = true;
    if (si === 5) boilerOut(m);
    m.npcs = m.npcs.filter(n => !n.caged); m.npc('vip', E[0], E[1] + 1, { vip: true, free: true, role: 'wander' });
    const av = { x: E[0], y: E[1], d: 16 }, crew = []; for (const [kind, n] of Object.entries(m.riotCrew)) for (let q = 0; q < n; q++) crew.push(kind);
    m.enemies = []; for (const kind of crew) { const s = m.freeSpot(1, 1, m.w - 2, m.h - 2, r2, av); if (s) m.enemy(kind, s.x, s.y, null, { ang: r2() * 6.28, war: true }); }
    if (si === 8) { m.enemies.push({ kind: 'robokop', x: 31 * 16, y: 16 * 16, ang: 0, fixed: true }); m.vents = [{ x: 24, y: 5 }, { x: 40, y: 5 }, { x: 40, y: 26 }, { x: 5, y: 15 }]; }   // the last guard of the last gate; his men come from the staff rooms
    for (let q = 0; q < 5; q++) { const s = m.freeSpot(1, 1, m.w - 2, m.h - 2, r2, av); if (s && roomy(m, s)) m.prop('barrelfire', s.x, s.y); }
    for (let q = 0; q < 160; q++) m.deco(pick(r2, ['blood', 'blood', 'trash', 'paper', 'clothes', 'glass', 'ash', 'shoes', 'shell']), r2() * m.w * 16, r2() * m.h * 16);
    m.lights.forEach((l, q) => { if (q % 2) { l.col = [255, 50, 40]; l.pulse = 1; l.flicker = 0; } else l.flicker = 1; });
    for (const h of m.hz || []) if (h.off < 50) h.off *= 0.7;
  }
  m.decor = m.decor.filter(d => m.floor(d.x >> 4, d.y >> 4)); weakWalls(m, mkRng(5300 + si));
  return m;
}
const roomy = (m, s) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!m.floor(s.x + i, s.y + j) || m.occ[s.x + i + (s.y + j) * m.w] === 2) return false; return true; };
const gate = (m, x, y, w, h, id, o) => { (m.gates ||= []).push(Object.assign({ x, y, w, h, id }, o)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m.occ[x + i + (y + j) * m.w] = 2; };
const lever = (m, x, y, opens, o) => { (m.levers ||= []).push(Object.assign({ x, y, opens }, o)); m.occ[x + y * m.w] = 2; };
// a row of cells along a hall; bars on the hall side. top = cells lie north of the hall
function cellRow(m, rng, x0, n, y, top, id) {
  for (let k = 0; k < n; k++) {
    const x = x0 + k * 4, ya = top ? y - 4 : y + 1; m.carve(x, ya, 3, 4, ','); m.carve(x, y, 3, 1, ',');
    gate(m, x, y, 3, 1, id, { cell: true });
    const by = top ? ya : ya + 2; m.prop('bunk', x, by); m.prop(rng() < 0.6 ? 'toilet' : 'sink', x + 2, top ? ya : ya + 3); m.deco('tally', x * 16 + 24, (top ? ya : ya + 3) * 16 + 6); for (let q = 0; q < 3; q++) m.deco(pick(rng, ['trash', 'butt', 'paper', 'dirt', 'clothes']), (x + rng() * 3) * 16, (ya + rng() * 4) * 16);
    const cnt = 1 + (rng() < 0.55 ? 1 : 0), bary = (top ? y - 1 : y + 1) * 16 + 8 + (top ? 3 : -3);
    for (let c = 0; c < cnt; c++) { const px = x + 1 + (c ? (rng() < 0.5 ? 1 : 0) : 0), py = top ? ya + 1 + c : ya + 1 + c; if (m.occ[px + py * m.w] === 2) continue; m.npc('zek', px, py, { caged: true, role: 'caged', ang: top ? Math.PI / 2 : -Math.PI / 2, bary, act: rng() < 0.2 ? 'stand' : null }); }
  }
}
const guardCrew = (m, rng, list, x0, y0, x1, y1, av) => crewIn(m, rng, list, x0, y0, x1, y1, av);
const hall = (m, xs, y, r = 82) => xs.forEach((x, k) => m.light(x * 16, y * 16, r, k % 3 ? [220, 230, 210] : [255, 225, 160], 0.75, k % 4 === 2 ? 1 : 0));

function prisonGate(rng) {
  const m = new MB(66, 32);
  m.carve(1, 9, 11, 14, '%'); m.carve(1, 14, 11, 4, ','); m.prop('booth', 8, 10); m.prop('container', 3, 10); for (let k = 0; k < 11; k++) if (k !== 5) { m.prop('netfence', 1 + k, 22); }
  m.door(12, 15, ',', false); m.door(12, 16, ',', false);
  m.carve(13, 10, 13, 12, ';'); m.carve(13, 2, 13, 7, '.'); m.carve(13, 23, 13, 7, '.'); m.door(17, 9, '.', true); m.door(20, 22, '.', true); m.prop('detector', 15, 15); m.prop('detector', 21, 15);
  m.carve(27, 11, 18, 10, ','); m.carve(26, 15, 1, 2, ','); gate(m, 26, 15, 1, 2, 'a', { vert: true });
  m.carve(27, 2, 8, 8, '.'); m.carve(36, 2, 9, 8, '='); m.door(31, 10, ',', true); m.door(40, 10, ',', true); m.door(35, 6, '.', false); m.carve(27, 22, 18, 8, ','); m.door(30, 21, ',', true); m.door(42, 21, ',', true);
  m.carve(45, 15, 1, 2, ','); gate(m, 45, 15, 1, 2, 'b', { vert: true }); m.carve(46, 8, 18, 16, '%'); m.carve(46, 14, 18, 4, ',');
  lever(m, 24, 3, 'a', { ord: 1 }); lever(m, 36, 28, 'b', { ord: 2 });
  for (const [t, x, y, v] of [['table', 14, 4, ''], ['chair', 15, 4], ['tv', 14, 2], ['sofa', 18, 2], ['wardrobe', 21, 2], ['wardrobe', 22, 2], ['radio', 25, 6], ['bench', 23, 11], ['bench', 23, 20], ['counter', 17, 12], ['counter', 18, 12], ['counter', 19, 12], ['wardrobe', 13, 29], ['wardrobe', 14, 29], ['wardrobe', 15, 29], ['wardrobe', 16, 29], ['steeltable', 21, 26], ['bench', 14, 25], ['table', 29, 4, ''], ['chair', 30, 4], ['mailbox', 27, 2], ['elec', 33, 2], ['table', 40, 4, 'cloth'], ['chair', 39, 4], ['sofa', 42, 2], ['plant', 44, 9], ['tv', 38, 2], ['boiler', 33, 24], ['boiler', 39, 24], ['barrel', 27, 29], ['scrap', 28, 29], ['container', 52, 9], ['container', 58, 20], ['tower', 60, 9], ['tyre', 50, 21], ['tyre', 51, 21], ['bags', 48, 22]]) m.prop(t, x, y, v);
  steam(m, 38, 21, 0, 1, 7, 2.4); wetFloor(m, 34, 13, 5, 6, 33, 11, rng, 4.6);
  hall(m, [6, 16, 22, 30, 37, 43, 50, 58], 15.5); hall(m, [18, 30, 40], 5, 70); hall(m, [18, 30, 41], 26, 70);
  m.start = { x: 2 * 16 + 8, y: 15 * 16 + 8, ang: 0 }; m.occ[2 + 15 * m.w] = 2; m.inAt = [1, 14, 1, 4]; m.exitAt = [60, 15]; m.trigger(62, 14, 2, 4, 'next'); for (let y = 14; y < 18; y++) for (let x = 46; x < 64; x++) m.res(x, y);
  const av = { x: 2, y: 15, d: 9 }; guardCrew(m, rng, ['cuvar', 'cuvar'], 13, 10, 25, 21, av); guardCrew(m, rng, ['cuvar', 'cuvar'], 14, 3, 24, 8, av); guardCrew(m, rng, ['cuvar'], 14, 23, 25, 28, av); guardCrew(m, rng, ['cuvar', 'stitar', 'cuvar'], 28, 11, 44, 20, av); guardCrew(m, rng, ['cuvar', 'cuvar'], 28, 3, 44, 9, av); guardCrew(m, rng, ['cuvar', 'cop', 'cuvar', 'cop'], 47, 9, 61, 22, av);
  m.riotCrew = { zatvorenik: 11, cuvar: 6, omon: 4, stitar: 2, cop: 2 };
  scatterP(m, rng); return m;
}
function scatterP(m, rng) { for (let k = 0; k < 130; k++) m.deco(pick(rng, ['dirt', 'butt', 'paper', 'trash', 'rust', 'puddle', 'cable']), rng() * m.w * 16, rng() * m.h * 16); }
function prisonYard(rng) {
  const m = new MB(72, 42);
  m.carve(1, 17, 4, 6, ','); m.carve(5, 3, 60, 36, '%'); m.carve(5, 18, 60, 4, ',');
  const F = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m.prop('netfence', x + i, y + j); };
  m.wall(5, 14, 9, 1); m.wall(17, 3, 1, 9); m.wall(17, 26, 1, 13); F(18, 14, 12, 1); F(18, 25, 12, 1);
  m.wall(32, 9, 9, 1); m.wall(32, 9, 1, 7); m.wall(32, 30, 9, 1); m.wall(32, 24, 1, 7); m.wall(40, 9, 1, 3); m.wall(40, 28, 1, 3);   // workshop walls
  m.wall(48, 3, 1, 12); m.wall(48, 25, 1, 14); m.wall(48, 15, 1, 3); m.wall(48, 22, 1, 3); gate(m, 48, 18, 1, 4, 'g', { vert: true });
  lever(m, 20, 36, 'g', { ord: 1 });
  m.wall(18, 33, 6, 1); m.wall(23, 33, 1, 3);                                                                          // the lever sits behind the woodshed
  for (const [t, x, y] of [['tower', 44, 5], ['tower', 44, 34], ['tower', 7, 5], ['tower', 60, 5], ['tower', 60, 34]]) m.prop(t, x, y);
  for (const [t, x, y] of [['bench', 20, 5], ['bench', 24, 5], ['bench', 20, 9], ['tyre', 22, 7], ['tyre', 23, 7], ['log', 34, 12], ['log', 34, 14], ['log', 36, 12], ['steeltable', 35, 26], ['steeltable', 35, 28], ['container', 52, 8], ['container', 56, 8], ['container', 54, 28], ['boiler', 26, 29], ['crane', 9, 29], ['container', 9, 34], ['barrel', 14, 37], ['bags', 6, 24], ['bags', 7, 24], ['hay', 38, 26], ['crate', 27, 36], ['crate', 28, 36], ['scrap', 30, 37]]) m.prop(t, x, y, t === 'crate' ? 'cabbage' : undefined);
  for (let k = 0; k < 24; k++) { const s = m.freeSpot(6, 4, 63, 37, rng); if (s && roomy(m, s)) m.prop(pick(rng, ['tyre', 'barrel', 'crate', 'scrap', 'bags', 'log']), s.x, s.y, 'potato'); }
  (m.hz ||= []).push({ t: 'spot', x0: 8 * 16, y0: 7 * 16, x1: 44 * 16, y1: 24 * 16, sp: 0.4 }, { t: 'spot', x0: 14 * 16, y0: 24 * 16, x1: 46 * 16, y1: 36 * 16, a: 2, sp: 0.33 }, { t: 'spot', x0: 50 * 16, y0: 8 * 16, x1: 63 * 16, y1: 34 * 16, a: 1, sp: 0.45 });
   steam(m, 27, 31, 1, 0, 3.5, 2.4); wetFloor(m, 50, 18, 5, 4, 49, 24, rng, 4.4);
  hall(m, [3, 12, 26, 40, 54, 63], 20); for (const [x, y] of [[21, 7], [36, 12], [36, 27], [21, 36], [56, 12], [56, 31], [10, 10], [10, 32]]) m.light(x * 16, y * 16, 74, [255, 220, 150], 0.55, rng() < 0.3 ? 1 : 0);
  m.start = { x: 2 * 16 + 8, y: 19 * 16 + 8, ang: 0 }; m.occ[2 + 19 * m.w] = 2; m.inAt = [1, 17, 1, 6]; m.carve(65, 18, 5, 4, ','); m.exitAt = [66, 19]; m.trigger(68, 18, 2, 4, 'next'); for (let y = 18; y < 22; y++) for (let x = 55; x < 70; x++) m.res(x, y);
  const av = { x: 2, y: 19, d: 13 }; guardCrew(m, rng, ['cuvar', 'cop', 'cuvar', 'cuvar', 'cop'], 18, 4, 46, 23, av); guardCrew(m, rng, ['cuvar', 'cuvar', 'stitar', 'cop'], 18, 24, 46, 37, av); guardCrew(m, rng, ['cuvar', 'stitar', 'cuvar', 'cop', 'cuvar'], 50, 5, 63, 36, av);
  scatterP(m, rng); return m;
}
function prisonBlock(rng) {
  const m = new MB(74, 40);
  m.carve(1, 17, 72, 5, ';'); m.wall(5, 17, 1, 5); m.carve(5, 18, 1, 3, ';'); m.wall(67, 17, 1, 5); m.carve(67, 18, 1, 3, ';');
  cellRow(m, rng, 7, 7, 16, true, 'c'); cellRow(m, rng, 40, 6, 16, true, 'c'); cellRow(m, rng, 7, 7, 22, false, 'c'); cellRow(m, rng, 40, 6, 22, false, 'c');
  m.wall(36, 17, 1, 5); m.carve(36, 18, 1, 3, ';'); gate(m, 36, 18, 1, 3, 'g', { vert: true });                         // the block is cut in half
  m.carve(3, 3, 62, 6, ','); m.carve(2, 3, 2, 14, ','); m.carve(64, 3, 2, 14, ','); m.wall(20, 3, 1, 3); m.wall(33, 6, 1, 3); m.wall(47, 3, 1, 3); // service corridor behind the cells
  m.wall(62, 3, 1, 6); m.carve(62, 5, 1, 2, ','); gate(m, 62, 5, 1, 2, 'g', { vert: true });
  m.carve(3, 29, 62, 9, ';'); m.wall(22, 29, 1, 9); m.carve(22, 33, 1, 2, ';'); m.wall(43, 29, 1, 9); m.carve(43, 33, 1, 2, ';'); m.carve(2, 22, 2, 8, ';'); m.carve(64, 22, 2, 8, ';');   // showers, canteen, laundry
  m.wall(59, 29, 1, 9); m.carve(59, 33, 1, 2, ';'); gate(m, 59, 33, 1, 2, 'g', { vert: true });
  lever(m, 41, 31, 'g', { ord: 1 });
  showerRoom(m, rng, 3, 29, 19, 9); m.carve(44, 29, 15, 9, ',');   // the laundry is another room on the far side of the canteen
  for (const [x, y] of [[26, 31], [30, 31], [34, 31], [26, 34], [30, 34], [34, 34], [38, 35]]) { m.prop('steeltable', x, y); m.prop('bench', x, y + 1); } m.prop('stove', 24, 37); m.prop('stove', 25, 37); m.prop('sink', 27, 37); m.prop('fridge', 29, 37);
  for (let k = 0; k < 6; k++) { m.prop('washer', 45 + k * 2, 29); m.prop('washer', 45 + k * 2, 37); } for (const [t, x, y] of [['cart', 48, 32], ['bags', 50, 34], ['cart', 55, 34], ['boiler', 9, 3], ['boiler', 26, 3], ['barrel', 40, 3], ['scrap', 41, 3], ['boiler', 53, 3], ['elec', 31, 3], ['bench', 1, 21], ['table', 69, 20, ''], ['chair', 70, 20], ['tv', 72, 17], ['wardrobe', 69, 17]]) m.prop(t, x, y);
   wetFloor(m, 34, 4, 5, 4, 34, 3, rng, 3.6);
  steam(m, 46, 30, 0, 1, 7, 2.6);
  hall(m, [3, 10, 18, 26, 33, 40, 48, 56, 63, 70], 19.5); hall(m, [8, 22, 36, 50, 60], 5.5, 66); hall(m, [28, 37, 48, 55, 62], 33, 72);
  m.start = { x: 2 * 16 + 8, y: 19 * 16 + 8, ang: 0 }; m.occ[2 + 19 * m.w] = 2; m.inAt = [1, 18, 1, 3]; m.exitAt = [69, 19]; m.trigger(71, 18, 2, 3, 'next'); for (let x = 60; x < 73; x++) for (let y = 18; y < 21; y++) m.res(x, y);
  const av = { x: 2, y: 19, d: 11 }; guardCrew(m, rng, ['cuvar', 'cuvar', 'stitar'], 12, 17, 35, 21, av); guardCrew(m, rng, ['cuvar', 'stitar', 'cuvar'], 40, 17, 66, 21, av); guardCrew(m, rng, ['cuvar', 'cuvar', 'cuvar'], 12, 3, 60, 8, av); guardCrew(m, rng, ['cuvar', 'cuvar'], 23, 30, 42, 36, av); guardCrew(m, rng, ['cuvar', 'cop'], 44, 30, 58, 36, av); guardCrew(m, rng, ['cuvar', 'cuvar'], 68, 17, 72, 21, av);
  scatterP(m, rng); return m;
}
function prisonBoiler(rng) {
  const m = new MB(68, 40);
  m.carve(1, 17, 7, 6, ','); m.carve(9, 3, 16, 14, ','); m.carve(9, 18, 16, 18, ','); m.carve(26, 3, 18, 20, ','); m.carve(26, 24, 18, 12, ','); m.carve(45, 3, 14, 16, ','); m.carve(45, 20, 14, 16, ','); m.carve(60, 16, 7, 7, ',');
  const D = (x, y, v) => { m.door(x, y, ',', !v); if (v) m.door(x, y + 1, ',', false); else m.door(x + 1, y, ',', true); };
  D(8, 19, true); m.carve(8, 14, 1, 1, '#'); D(15, 17, false); D(25, 9, true); D(25, 29, true); D(34, 23, false); D(44, 6, true); D(44, 31, true); D(51, 19, false);
  m.carve(59, 18, 1, 3, ','); gate(m, 59, 18, 1, 3, 'g', { vert: true }); m.carve(58, 17, 1, 5, ','); m.wall(58, 19, 1, 1); m.carve(57, 18, 2, 3, ',');
  lever(m, 57, 34, 'g', { ord: 2 }); m.carve(25, 14, 1, 2, ','); gate(m, 44, 6, 1, 2, 'k', { vert: true }); gate(m, 44, 31, 1, 2, 'k', { vert: true }); lever(m, 28, 4, 'k', { ord: 1 });
  for (const [t, x, y] of [['boiler', 11, 5], ['boiler', 15, 5], ['boiler', 19, 5], ['boiler', 11, 11], ['boiler', 19, 11], ['boiler', 29, 9], ['boiler', 33, 9], ['boiler', 37, 9], ['boiler', 29, 16], ['boiler', 37, 16], ['boiler', 48, 6], ['boiler', 53, 6], ['boiler', 48, 12], ['barrel', 9, 34], ['barrel', 10, 34], ['scrap', 23, 34], ['steeltable', 12, 22], ['steeltable', 12, 26], ['steeltable', 12, 30], ['steeltable', 18, 22], ['steeltable', 18, 26], ['steeltable', 18, 30], ['washer', 28, 24], ['washer', 30, 24], ['washer', 32, 24], ['washer', 38, 24], ['washer', 40, 24], ['washer', 28, 35], ['washer', 30, 35], ['washer', 32, 35], ['washer', 40, 35], ['cart', 35, 29], ['bags', 41, 29], ['container', 50, 24], ['container', 47, 29], ['console', 26, 3], ['console', 27, 3], ['wardrobe', 62, 16], ['bench', 63, 22], ['elec', 45, 3]]) m.prop(t, x, y);
  wetFloor(m, 52, 29, 6, 4, 45, 35, rng, 3.3);
  steam(m, 32, 2, 0, 1, 7, 2.2);
  hall(m, [4, 13, 21, 30, 39, 50, 56, 63], 19.5, 74); hall(m, [12, 20, 30, 40, 49, 56], 7, 62); hall(m, [12, 20, 31, 40, 49, 56], 31, 66);
  m.start = { x: 2 * 16 + 8, y: 19 * 16 + 8, ang: 0 }; m.occ[2 + 19 * m.w] = 2; m.inAt = [1, 17, 1, 6]; m.exitAt = [63, 19]; m.trigger(65, 17, 2, 5, 'next'); for (let y = 17; y < 22; y++) for (let x = 60; x < 67; x++) m.res(x, y);
  const av = { x: 2, y: 19, d: 11 }; guardCrew(m, rng, ['cuvar', 'cuvar'], 10, 4, 24, 16, av); guardCrew(m, rng, ['cuvar', 'stitar', 'cuvar'], 12, 19, 24, 35, av); guardCrew(m, rng, ['cuvar', 'cuvar', 'stitar'], 27, 4, 43, 22, av); guardCrew(m, rng, ['cuvar', 'cop', 'cuvar'], 27, 25, 43, 34, av); guardCrew(m, rng, ['cuvar', 'stitar'], 46, 4, 57, 17, av); guardCrew(m, rng, ['cuvar', 'cuvar', 'omon'], 46, 21, 57, 34, av);
  m.riotCrew = { zatvorenik: 11, cuvar: 8, omon: 3, stitar: 2, cop: 2 };
  scatterP(m, rng); return m;
}
function prisonIso(rng) {
  const m = new MB(66, 36);
  m.carve(1, 15, 64, 5, ','); m.wall(6, 15, 1, 5); m.carve(6, 16, 1, 3, ',');
  cellRow(m, rng, 8, 6, 14, true, 'c'); cellRow(m, rng, 8, 6, 20, false, 'c'); cellRow(m, rng, 40, 4, 14, true, 'c'); cellRow(m, rng, 40, 4, 20, false, 'c');
  m.carve(33, 2, 6, 32, ','); m.wall(33, 9, 6, 1); m.carve(35, 9, 2, 1, ','); m.wall(33, 25, 6, 1); m.carve(35, 25, 2, 1, ',');       // cross corridor
  m.carve(40, 2, 16, 7, '.'); m.door(39, 5, '.', false); m.carve(12, 2, 20, 6, ';'); m.door(32, 5, ';', false); m.carve(12, 27, 20, 7, ','); m.door(32, 30, ',', false); m.carve(40, 27, 22, 7, ','); m.door(39, 30, ',', false);
  // one cell has a single man in it: he sits on the floor by the wall (samacAI in game.js)
  m.npcs = m.npcs.filter(n => !(n.x > 20 * 16 && n.x < 23 * 16 && n.y > 20 * 16 && n.y < 25 * 16));
  m.npc('samac', 22, 22, { caged: true, role: 'caged', ang: Math.PI, bary: 21 * 16 + 8, cx: 21.5 * 16 }); m.light(21.5 * 16, 22 * 16, 44, [215, 220, 190], 0.6, 0);
  // the VIP's cell at the far end of the block
  m.carve(58, 13, 6, 9, ':'); m.wall(57, 13, 1, 2); m.wall(57, 20, 1, 2); gate(m, 57, 15, 1, 5, 'vip', { cell: true, vert: true });
  for (const [t, x, y, v] of [['bed', 63, 13, '#8a4a4a'], ['tv', 59, 13], ['table', 61, 13, 'cloth'], ['chair', 61, 14], ['fridge', 58, 21], ['sofa', 60, 21], ['plant', 63, 21]]) m.prop(t, x, y, v);
  m.npc('vip', 60, 17, { vip: true, caged: true, role: 'caged', ang: Math.PI });
  lever(m, 53, 3, 'all', { ord: 1, master: true });
  showerRoom(m, rng, 12, 2, 20, 6);
  for (const [t, x, y, v] of [['console', 48, 2], ['console', 49, 2], ['console', 50, 2], ['tvpile', 45, 2], ['tvpile', 46, 2], ['table', 43, 6, ''], ['chair', 42, 6], ['sofa', 47, 8], ['radio', 55, 8], ['boiler', 14, 28], ['boiler', 19, 28], ['washer', 26, 27], ['washer', 27, 27], ['barrel', 12, 33], ['wardrobe', 42, 33], ['wardrobe', 43, 33], ['bunk', 46, 27], ['bunk', 48, 27], ['bunk', 50, 27], ['table', 55, 30, ''], ['chair', 54, 30], ['bench', 58, 33]]) m.prop(t, x, y, v);
   wetFloor(m, 33, 10, 6, 4, 38, 2, rng, 3.8);
   steam(m, 39, 23, -1, 0, 6.5, 2.2);
  hall(m, [3, 11, 19, 27, 36, 44, 52, 61], 17.5); hall(m, [36, 45, 52], 5, 66); hall(m, [16, 26, 36, 46, 56], 30.5, 68);
  m.start = { x: 3 * 16 + 8, y: 17 * 16 + 8, ang: 0 }; m.occ[3 + 17 * m.w] = 2; m.inAt = [1, 15, 1, 5]; m.trigger(1, 15, 1, 5, 'next'); m.exitAt = [60, 17];
  const av = { x: 3, y: 17, d: 11 }; guardCrew(m, rng, ['cuvar', 'stitar', 'cuvar'], 14, 15, 32, 19, av); guardCrew(m, rng, ['cuvar', 'omon'], 33, 10, 38, 24, av); guardCrew(m, rng, ['cuvar', 'cuvar', 'stitar'], 40, 15, 55, 19, av); guardCrew(m, rng, ['omon', 'cuvar'], 41, 3, 55, 8, av); guardCrew(m, rng, ['cuvar'], 13, 3, 31, 7, av); guardCrew(m, rng, ['cuvar', 'cop'], 13, 27, 31, 33, av); guardCrew(m, rng, ['cuvar', 'cuvar'], 41, 28, 60, 33, av);
  m.reinforce = [['omon', 2, 16], ['stitar', 3, 18], ['omon', 4, 16]].map(([kind, x, y]) => ({ kind, x: x * 16 + 8, y: y * 16 + 8, ang: 0 }));
  scatterP(m, rng); return m;
}

// the boiler house on the way out: the old exit is walled off by the riot police, but there is a hole in the floor of the far room.
// One lever in the laundry store lets him into the middle, another in the workshop into the room with the hole.
function boilerOut(m) {
  m.levers = []; const shut = (id, l) => l.forEach(([x, y, w, h]) => { m.gates = m.gates.filter(g => !(g.x === x && g.y === y)); gate(m, x, y, w, h, id, w > h ? {} : { vert: true }); });
  shut('k', [[44, 6, 1, 2], [44, 31, 1, 2]]); shut('h', [[25, 9, 1, 2], [25, 14, 1, 2], [15, 17, 2, 1]]);
  lever(m, 57, 34, 'k', { ord: 1, crew: [['omon', 62, 18], ['cuvar', 62, 20], ['stitar', 63, 18]] }); lever(m, 9, 32, 'h', { ord: 2, crew: [['omon', 62, 18], ['stitar', 62, 20], ['omon', 63, 18]] });
  m.props.push({ type: 'hole', x: 14, y: 8 }); m.occ[14 + 8 * m.w] = 2; m.triggers = [{ x: 14 * 16, y: 8 * 16, w: 16, h: 16, kind: 'next' }]; m.light(14.5 * 16, 8.5 * 16, 60, [150, 190, 120], 0.7, 0);
  const r = mkRng(5); for (let k = 0; k < 9; k++) m.deco('rubble', 14 * 16 + 8 + (r() - 0.5) * 36, 8 * 16 + 8 + (r() - 0.5) * 36);
}
// Three main drains one under the other, joined at alternate ends: right, down, left, down, right. Every drain is closed by a grate
// whose lever is in a side room, and every lever brings a search party in from behind.
function prisonSewer(rng) {
  const m = new MB(78, 46); m.liq = 'sewage'; m.water = true; const Y = [4, 19, 34];
  for (const y of Y) { m.carve(2, y, 73, 7, 'h'); zLiquid(m, 7, y + 2, 63, 3); }
  m.carve(68, 11, 6, 8, 'h'); m.carve(3, 26, 6, 8, 'h'); zLiquid(m, 70, 7, 2, 14); zLiquid(m, 5, 22, 2, 14);
  for (const [y, xs] of [[4, [16, 27, 39, 52]], [19, [13, 30, 44, 60]], [34, [17, 30, 43, 54, 68]]]) for (const x of xs) zBridge(m, x, y + 2, 2, 3, 'g');
  zBridge(m, 70, 14, 2, 2, 'g'); zBridge(m, 5, 29, 2, 2, 'g');
  for (const [x, y, id] of [[61, 4, 'a'], [22, 19, 'b'], [62, 34, 'c']]) { zBridge(m, x, y + 2, 1, 3, 'g'); gate(m, x, y, 1, 7, id, { vert: true }); }
  zRoom(m, 19, 10, 17, 9, 'h', [[27, 10], [28, 10]]); zRoom(m, 42, 11, 17, 9, 'h', [[50, 19], [51, 19]]); m.carve(42, 19, 17, 1, 'h'); m.wall(43, 18, 15, 1); m.door(50, 18, 'h', true); m.door(51, 18, 'h', true);
  zRoom(m, 24, 26, 17, 9, 'h', [[32, 34], [33, 34]]); m.carve(24, 34, 17, 1, 'h'); m.wall(25, 33, 15, 1); m.door(32, 33, 'h', true); m.door(33, 33, 'h', true);
  zRoom(m, 47, 25, 15, 8, 'h', [[54, 25], [55, 25]]);
  m.wall(19, 10, 17, 1); m.carve(19, 10, 17, 1, 'h'); m.wall(20, 11, 15, 1); m.door(27, 11, 'h', true); m.door(28, 11, 'h', true); m.carve(47, 25, 15, 1, 'h'); m.wall(48, 26, 13, 1); m.door(54, 26, 'h', true); m.door(55, 26, 'h', true);
  m.start = { x: 4 * 16 + 8, y: 5 * 16, ang: 0 }; m.occ[4 + 4 * m.w] = m.occ[4 + 5 * m.w] = 2; for (let k = 0; k < 8; k++) m.deco('rubble', 4 * 16 + 8 + (rng() - 0.5) * 30, 5 * 16 + (rng() - 0.5) * 30);
  const back = [['omon', 3, 8], ['stitar', 3, 9], ['cuvar', 4, 9]], mid = [['omon', 72, 12], ['cuvar', 73, 12], ['omon', 72, 17]], low = [['omon', 4, 27], ['stitar', 3, 28], ['omon', 7, 27]];
  lever(m, 21, 16, 'a', { ord: 1, crew: back }); lever(m, 56, 13, 'b', { ord: 2, crew: mid }); lever(m, 26, 28, 'c', { ord: 3, crew: low });
  m.trigger(73, 34, 2, 7, 'next'); m.light(73.5 * 16, 37.5 * 16, 80, [170, 190, 230], 0.8, 0); for (let y = 34; y < 41; y++) for (let x = 70; x < 75; x++) m.res(x, y);
  for (const [t, x, y] of [['pump', 24, 13], ['pump', 30, 13], ['panel', 33, 12], ['workbench', 25, 17], ['locker', 34, 12], ['console', 46, 13], ['console', 47, 13], ['pump', 52, 14], ['bunk', 44, 16], ['steeltable', 48, 16], ['locker', 57, 17], ['mattress', 37, 28], ['bags', 39, 30], ['crate', 28, 31], ['pump', 34, 29], ['pipestack', 36, 31], ['barrelfire', 53, 30], ['mattress', 49, 29], ['bags', 59, 28], ['crate', 58, 31], ['pipestack', 50, 31]]) m.prop(t, x, y, 'potato');
  wetFloor(m, 28, 14, 5, 3, 22, 12, rng, 3.6); steam(m, 44, 33, 0, 1, 2.5, 2.2);
  for (let k = 0; k < 26; k++) { const s = m.freeSpot(9, 4, 72, 40, rng); if (s && roomy(m, s)) m.prop(pick(rng, ['barrel', 'bags', 'crate', 'pipestack', 'tyre']), s.x, s.y, 'potato'); }
  for (let k = 0; k < 340; k++) m.deco(pick(rng, ['slime', 'slime', 'puddle', 'dirt', 'rust', 'trash', 'mold', 'bones', 'paper']), (2 + rng() * 73) * 16, (4 + rng() * 37) * 16);
  for (const [x, y, c] of [[8, 5, 0], [22, 9, 0], [36, 5, 1], [50, 9, 0], [66, 6, 1], [71, 15, 0], [64, 24, 0], [50, 21, 1], [36, 24, 0], [20, 20, 1], [6, 30, 0], [14, 39, 1], [28, 36, 0], [42, 39, 0], [57, 36, 1], [66, 39, 0], [28, 14, 2], [50, 15, 2], [32, 30, 2], [54, 29, 2]]) m.light(x * 16, y * 16, c === 2 ? 88 : 74, [[180, 200, 130], [255, 190, 110], [255, 215, 150]][c], c === 2 ? 0.8 : 0.6, rng() < 0.35 ? 1 : 0);
  const av = { x: 4, y: 5, d: 12 }, C = (l, x0, y0, x1, y1) => crewIn(m, rng, l, x0, y0, x1, y1, av, { war: true });
  C(['cuvar', 'stitar'], 18, 4, 45, 10); C(['cuvar', 'cuvar'], 21, 12, 34, 17); C(['cuvar'], 47, 4, 60, 10); C(['cuvar', 'omon'], 63, 4, 73, 18);
  C(['cuvar', 'cuvar', 'cuvar'], 28, 19, 62, 25); C(['cuvar', 'omon'], 43, 12, 57, 17); C(['zatvorenik', 'zatvorenik', 'zatvorenik'], 48, 27, 60, 31);
  C(['zatvorenik', 'zatvorenik', 'zatvorenik'], 3, 19, 20, 33); C(['zatvorenik', 'cuvar'], 10, 34, 40, 40); C(['omon', 'cuvar'], 25, 27, 39, 32); C(['cuvar', 'cuvar'], 42, 34, 60, 40); C(['omon', 'stitar'], 64, 34, 70, 40);
  for (let k = 0; k < 9; k++) { const s = m.freeSpot(8, 4, 72, 40, rng); if (s) m.npc('rat', s.x, s.y); }
  return m;
}
// Night over the rubbish of the whole prison: two ridges of garbage from wall to wall, a barred gap in each, lamps from the towers, the last gate behind them.
function prisonDump(rng) {
  const m = new MB(74, 44), W = m.w; m.ws = new Array(W * m.h).fill(null); m.carve(6, 3, 62, 38, 'e');
  const n = noise2(rng, W, m.h, 3), edge = (x, y) => Math.min(x - 6, 67 - x, y - 3, 40 - y);
  for (let y = 3; y < 41; y++) for (let x = 6; x < 68; x++) if (edge(x, y) < n(x, y) * 2.6 - 0.4) m.g[y][x] = '#';
  const ridge = (cx, y0, y1) => { for (let y = 3; y < 41; y++) { const c = cx + Math.round(Math.sin(y * 0.4 + cx) * 1.6), r = 1 + Math.round(n(cx, y) * 1.5); for (let x = c - r; x <= c + r; x++) m.g[y][x] = '#'; } m.carve(cx - 5, y0, 11, y1 - y0 + 1, 'e'); m.wall(cx, y0 - 1, 1, 1); m.wall(cx, y1 + 1, 1, 1); };
  ridge(26, 7, 10); ridge(48, 32, 35); gate(m, 26, 7, 1, 4, 'a', { vert: true }); gate(m, 48, 32, 1, 4, 'b', { vert: true });
  const heap = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r - 1; i <= r + 1; i++) if (Math.hypot(i * 0.8, j) < r * (0.75 + n(x + i, y + j) * 0.5)) m.g[y + j][x + i] = '#'; };
  for (const [x, y, r] of [[15, 14, 2], [18, 29, 3], [35, 13, 3], [40, 23, 2], [33, 27, 2], [56, 12, 3], [59, 31, 3], [55, 22, 2]]) heap(x, y, r);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < W; x++) if (m.g[y][x] === '#') m.ws[x + y * W] = 'trash';
  const lane = (x, y, w, h, f = 'e') => m.carve(x, y, w, h, f), stone = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) m.ws[i + j * W] = 'beton'; };
  lane(1, 20, 12, 4, 'h'); stone(0, 18, 7, 8); lane(7, 19, 4, 6); m.start = { x: 3 * 16 + 8, y: 21 * 16 + 8, ang: 0 }; m.occ[3 + 21 * W] = 2;                 // out of the mouth of the drain
  const hut = (x, y, dx, dy) => { m.wall(x, y, 8, 6); m.carve(x + 1, y + 1, 6, 4, '='); for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { m.occ[x + i + (y + j) * W] = 0; m.ws[x + i + (y + j) * W] = 'planks'; } const X = x + dx, Q = y + dy; m.door(X, Q, '=', true); m.door(X + 1, Q, '=', true); const o = dy ? 1 : -1; lane(X - 1, Q + o, 4, 2, 'e'); m.res(X, Q + o); m.res(X + 1, Q + o); m.light((x + 4) * 16, (y + 3) * 16, 78, [255, 205, 130], 0.85, 0); };
  hut(10, 33, 3, 0); hut(37, 5, 3, 5); hut(58, 4, 3, 5);
  lane(12, 24, 3, 9, 'e'); lane(12, 7, 14, 4, 'e'); lane(12, 9, 2, 12, 'e'); lane(27, 8, 3, 26, 'e'); lane(29, 17, 17, 3, 'e'); lane(40, 11, 3, 7, 'e'); lane(29, 32, 19, 3, 'e'); lane(49, 32, 4, 4, 'e'); lane(51, 10, 2, 24, 'e'); lane(51, 17, 15, 3, 'e'); lane(61, 10, 3, 8, 'e');
  lane(63, 20, 9, 4); lane(62, 17, 4, 6, 'e'); m.wall(68, 18, 1, 8); lane(68, 20, 4, 4, 'h'); stone(68, 0, 6, m.h); gate(m, 68, 20, 1, 4, 'c', { vert: true }); m.trigger(70, 20, 2, 4, 'next'); m.light(71 * 16, 22 * 16, 84, [255, 220, 160], 0.85, 0);
  for (let y = 20; y < 24; y++) for (let x = 64; x < 72; x++) m.res(x, y);
  const back = [['omon', 2, 20], ['stitar', 2, 22], ['cuvar', 2, 23]], guard = [['omon', 27, 8], ['stitar', 28, 9], ['omon', 28, 10]], last = [['omon', 49, 33], ['omon', 50, 34], ['stitar', 50, 33]];
  lever(m, 16, 37, 'a', { ord: 1, crew: back }); lever(m, 38, 6, 'b', { ord: 2, crew: guard }); lever(m, 64, 5, 'c', { ord: 3, crew: last });
  for (const [t, x, y] of [['table', 12, 36], ['chair', 13, 36], ['stove', 11, 34], ['bunk', 43, 6], ['table', 41, 6], ['chair', 41, 7], ['radio', 59, 5], ['table', 61, 5], ['chair', 61, 6], ['tower', 31, 5], ['tower', 20, 22], ['tower', 62, 26], ['tower', 44, 37], ['crane', 20, 12], ['crane', 36, 37], ['ziguli', 32, 22], ['container', 9, 27], ['container', 44, 13], ['container', 64, 12], ['barrelfire', 22, 9], ['barrelfire', 31, 31], ['barrelfire', 43, 20], ['barrelfire', 53, 27], ['barrelfire', 65, 25]]) m.prop(t, x, y);
  for (let k = 0; k < 90; k++) { const s = m.freeSpot(7, 4, 66, 39, rng); if (s && roomy(m, s)) m.prop(pick(rng, ['bags', 'bags', 'bags', 'tyre', 'tyre', 'fridge', 'washer', 'tvpile', 'sofa', 'mattress', 'mattress', 'scrap', 'scrap', 'barrel', 'bush', 'cart', 'rubble']), s.x, s.y); }
  for (let k = 0; k < 620; k++) m.deco(pick(rng, ['trash', 'trash', 'trash', 'paper', 'paper', 'glass', 'rust', 'dirt', 'bones', 'shoes', 'clothes', 'puddle', 'slime', 'ash']), (6 + rng() * 62) * 16, (3 + rng() * 38) * 16);
  (m.hz ||= []).push({ t: 'spot', x0: 9 * 16, y0: 8 * 16, x1: 23 * 16, y1: 36 * 16, sp: 0.4 }, { t: 'spot', x0: 29 * 16, y0: 9 * 16, x1: 45 * 16, y1: 37 * 16, a: 2, sp: 0.36 }, { t: 'spot', x0: 51 * 16, y0: 8 * 16, x1: 66 * 16, y1: 36 * 16, a: 1, sp: 0.42 });
  for (const [x, y] of [[14, 8], [10, 22], [15, 31], [32, 9], [38, 18], [31, 33], [45, 28], [54, 8], [57, 18], [53, 34], [65, 20]]) m.light(x * 16, y * 16, 84, [200, 210, 220], 0.5, rng() < 0.25 ? 1 : 0);
  const av = { x: 3, y: 21, d: 12 }, C = (l, x0, y0, x1, y1) => crewIn(m, rng, l, x0, y0, x1, y1, av, { war: true });
  C(['cuvar', 'stitar', 'cop'], 8, 5, 23, 17); C(['cuvar', 'cuvar'], 9, 25, 23, 39); C(['cuvar'], 11, 34, 16, 36);
  C(['cuvar', 'stitar', 'cop'], 29, 5, 46, 20); C(['cuvar'], 38, 6, 43, 9); C(['zatvorenik', 'zatvorenik', 'zatvorenik', 'zatvorenik'], 28, 21, 46, 38);
  C(['cuvar', 'cop'], 50, 6, 66, 19); C(['cuvar'], 59, 5, 64, 8); C(['omon', 'stitar', 'cuvar'], 58, 19, 66, 30); C(['cuvar', 'cop'], 50, 25, 66, 38);
  for (const [x, y] of [[22, 34], [42, 30]]) { const s = m.freeSpot(x - 2, y - 2, x + 2, y + 2, rng); if (s) m.npc('zek', s.x, s.y); }
  for (let k = 0; k < 7; k++) { const s = m.freeSpot(8, 5, 65, 38, rng, av); if (s) m.npc('rat', s.x, s.y); }
  return m;
}

LEVELS.push(
  { name: 'Klimovski karjeri', sub: 'šuma · močvara · ono ispod vode', sections: 9, build: buildKarjeri, songs: [4, 4, 4, 4, 4, 4, 5, 5, 5] },
  { name: 'Korovniki', sub: 'uđi po njega · izađi s njim', sections: 9, build: buildKorovniki, songs: [6, 6, 6, 6, 6, 7, 7, 7, 7] },
);
