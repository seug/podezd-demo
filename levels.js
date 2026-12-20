'use strict';
// Level builders. Each section build returns a MapBuilder with grid, props, decor, spawns, lights, triggers.
// Floors: # wall  . linoleum  , concrete  : carpet  = parquet  ; tiles  ~ stairs  % mud
class MB {
  constructor(w, h) {
    this.w = w; this.h = h; this.g = [];
    for (let y = 0; y < h; y++) this.g.push(new Array(w).fill('#'));
    this.occ = new Uint8Array(w * h); // 0 free, 1 reserved (no props), 2 taken
    this.props = []; this.decor = []; this.enemies = []; this.npcs = []; this.lights = []; this.emitters = []; this.triggers = [];
    this.zones = null; this.ambient = 0.3; this.start = null; this.label = ''; this.goal = '';
  }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  carve(x, y, w, h, f) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.in(i, j)) this.g[j][i] = f; }
  wall(x, y, w, h) { this.carve(x, y, w, h, '#'); }
  res(x, y) { if (this.in(x, y) && !this.occ[x + y * this.w]) this.occ[x + y * this.w] = 1; }
  door(x, y, f, inHorizWall) { this.g[y][x] = f; this.res(x, y); if (inHorizWall) { this.res(x, y - 1); this.res(x, y + 1); } else { this.res(x - 1, y); this.res(x + 1, y); } }
  floor(x, y) { return this.in(x, y) && this.g[y][x] !== '#'; }
  canProp(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (!this.floor(i, j) || this.occ[i + j * this.w]) return false; return true; }
  prop(type, x, y, v) {
    const P = PROPS[type]; if (!P || !this.canProp(x, y, P.w, P.h)) return false;
    this.props.push({ type, x, y, v });
    for (let j = y; j < y + P.h; j++) for (let i = x; i < x + P.w; i++) this.occ[i + j * this.w] = 2;
    const cx = (x + P.w / 2) * 16, cy = (y + P.h / 2) * 16;
    if (P.light) this.lights.push(Object.assign({}, P.light, { x: cx, y: cy }));
    if (P.emit) this.emitters.push({ type: P.emit, x: cx, y: cy });
    return true;
  }
  deco(type, px, py) { this.decor.push({ type, x: px | 0, y: py | 0 }); }
  canStand(x, y) { return this.floor(x, y) && this.occ[x + y * this.w] < 2; }
  freeSpot(x0, y0, x1, y1, rng, avoid) {
    for (let t = 0; t < 80; t++) {
      const x = x0 + (rng() * (x1 - x0 + 1) | 0), y = y0 + (rng() * (y1 - y0 + 1) | 0);
      if (!this.canStand(x, y)) continue;
      if (avoid && Math.hypot(x - avoid.x, y - avoid.y) < avoid.d) continue;
      return { x, y };
    }
    return null;
  }
  enemy(kind, x, y, weapon, o = {}) {
    if (o.patrol) o.patrol = { x: o.patrol.x * 16 + 8, y: o.patrol.y * 16 + 8 };
    this.enemies.push(Object.assign({ kind, x: x * 16 + 8, y: y * 16 + 8, weapon }, o)); this.occ[x + y * this.w] = 2;
  }
  npc(kind, x, y, o = {}) { this.npcs.push(Object.assign({ kind, x: x * 16 + 8, y: y * 16 + 8 }, o)); this.occ[x + y * this.w] = 2; }
  light(px, py, r, col, i, flicker) { this.lights.push({ x: px, y: py, r, col, i, flicker: flicker || 0 }); }
  trigger(x, y, w, h, kind) { this.triggers.push({ x: x * 16, y: y * 16, w: w * 16, h: h * 16, kind }); }
}

// ======================================================================= Level 1: МЁРТВАЯ ДЕВЯТИНА
const KH_CFG = {
  9: { thug: 3, gun: 0, cop: 0, civ: 0 }, 8: { thug: 2, gun: 1, cop: 0, civ: 2 }, 7: { thug: 3, gun: 1, cop: 0, civ: 1 },
  6: { thug: 1, gun: 1, cop: 0, civ: 4 }, 5: { thug: 2, gun: 0, cop: 2, civ: 1 }, 4: { thug: 2, gun: 2, cop: 0, civ: 2 },
  3: { thug: 1, gun: 1, cop: 2, civ: 2 }, 2: { thug: 3, gun: 2, cop: 0, civ: 1 }, 1: { thug: 0, gun: 1, cop: 4, civ: 2 },
};
const FLATS = [{ x0: 1, y0: 1, mx: false, my: false }, { x0: 1, y0: 13, mx: false, my: true }, { x0: 23, y0: 1, mx: true, my: false }, { x0: 23, y0: 13, mx: true, my: true }];

// A flat is 12x10 tiles in local coords: big room (0-6 x 0-9), kitchen (8-11 x 0-2), hall (8-11 x 4-6), bathroom (8-11 x 8-9), entrance at x=12,y=5.
function flatShell(m, f, rng, style) {
  f.T = (lx, ly, w = 1, h = 1) => [f.x0 + (f.mx ? 11 - (lx + w - 1) : lx), f.y0 + (f.my ? 9 - (ly + h - 1) : ly)];
  f.style = style;
  const C = (lx, ly, w, h, fl) => { const [x, y] = f.T(lx, ly, w, h); m.carve(x, y, w, h, fl); };
  const D = (lx, ly, fl, hz) => { const [x, y] = f.T(lx, ly); m.door(x, y, fl, hz); };
  const roomF = style === 'trashed' ? '.' : style === 'babka' ? ':' : (rng() < 0.5 ? '=' : '.');
  C(0, 0, 7, 10, roomF); C(8, 4, 4, 3, '.'); C(8, 0, 4, 3, ';'); C(8, 8, 4, 2, ';');
  D(7, 5, roomF, false); D(9, 3, ';', true); D(9, 7, ';', true); D(12, 5, '.', false);
}
function furnish(m, f, rng, lit) {
  const Pp = (type, lx, ly, v) => { const P = PROPS[type]; const [x, y] = f.T(lx, ly, P.w, P.h); return m.prop(type, x, y, v); };
  const Dc = (type, lx, ly, n = 1) => { for (let k = 0; k < n; k++) { const [x, y] = f.T(lx, ly); m.deco(type, x * 16 + 2 + rng() * 12, y * 16 + 2 + rng() * 12); } };
  const s = f.style;
  if (s === 'living') { Pp('sofa', 1, 0); Pp('wardrobe', 5, 0); Pp('wardrobe', 6, 0); Pp('table', 3, 4); Pp('chair', 2, 4); Pp('chair', 4, 4); Pp('tv', 2, 9); Pp('plant', 6, 9); Dc('paper', 4, 7); }
  else if (s === 'bedroom') { Pp('bed', 0, 0); Pp('bed', 2, 0); Pp('wardrobe', 6, 0); Pp('wardrobe', 6, 1); Pp('table', 5, 8); Pp('chair', 4, 8); Dc('clothes', 3, 5, 2); Dc('clothes', 1, 3); Dc('shoes', 1, 8); }
  else if (s === 'trashed') {
    Pp('mattress', 0, 8); Pp('bags', 0, 0); Pp('bags', 6, 0); Pp('table', 4, 2); Pp('chair', 3, 2);
    for (let k = 0; k < 14; k++) Dc(['bottle', 'trash', 'butt', 'dirt', 'paper', 'glass', 'clothes'][k % 7], rng() * 7 | 0, rng() * 10 | 0);
    for (let k = 0; k < 2; k++) { const [x, y] = f.T(rng() * 7 | 0, rng() * 10 | 0); m.deco('cable', x * 16 + 8, y * 16 + 8); }
  } else { Pp('sofa', 2, 0); Pp('wardrobe', 0, 0); Pp('wardrobe', 0, 1); Pp('tv', 6, 9); Pp('table', 3, 5, 'cloth'); Pp('chair', 2, 5); Pp('plant', 6, 0); Pp('plant', 0, 9); }
  // kitchen, bathroom, hall
  Pp('stove', 8, 0); Pp('sink', 9, 0); Pp('fridge', 11, 0); Pp('table', 11, 2, rng() < 0.5 ? 'cloth' : ''); Pp('chair', 10, 2);
  Pp('tub', 10, 8); Pp('toilet', 8, 9); Pp('sink', 11, 9);
  if (rng() < 0.5) Pp('bike', 11, 4);
  Dc('shoes', 8, 6); Dc('clothes', 10, 6);
  for (let k = 0; k < 5; k++) Dc(['trash', 'butt', 'paper', 'dirt', 'bottle'][rng() * 5 | 0], rng() * 12 | 0, rng() * 10 | 0);
  if (lit) { const [x, y] = f.T(3, 4); m.light((x + 0.5) * 16, (y + 0.5) * 16, 85, [255, 210, 140], 0.8, rng() < 0.25 ? 1 : 0); m.deco('bulb', (x + 0.5) * 16, (y + 0.5) * 16); }
  if (rng() < 0.6) { const [x, y] = f.T(9, 1); m.light((x + 0.5) * 16, (y + 0.5) * 16, 50, [220, 230, 255], 0.6, 0); }
}

function buildKhrushchevka(si) {
  const n = 9 - si, cfg = KH_CFG[n], rng = mkRng(9000 + n * 131);
  const m = new MB(36, 24);
  m.ambient = 0.45; m.label = n + ' ЭТАЖ'; m.goal = n > 1 ? 'вниз по лестнице' : 'выход на улицу';
  m.carve(14, 4, 8, 14, ','); m.carve(14, 18, 8, 5, '~'); m.wall(17, 19, 2, 4);
  for (let x = 14; x <= 21; x++) { m.res(x, 16); m.res(x, 17); m.res(x, 18); }
  const styles = ['living', 'bedroom', 'trashed', 'babka'];
  const flats = FLATS.map(f => Object.assign({}, f));
  flats.forEach((f, i) => flatShell(m, f, rng, (n === 9 && i === 0) ? 'trashed' : styles[rng() * 4 | 0]));
  if (n === 9) {
    const [px, py] = flats[0].T(3, 5);
    m.props.push({ type: 'chair', x: px, y: py }); m.occ[px + py * m.w] = 2;
    m.start = { x: px * 16 + 8, y: py * 16 + 8, ang: 0, tied: true };
    const [gx, gy] = flats[0].T(5, 5); m.enemy('thug', gx, gy, 'pipe', { ang: 0 });
  } else m.start = { x: 20 * 16 + 8, y: 20 * 16 + 8, ang: -Math.PI / 2 };
  flats.forEach((f, i) => furnish(m, f, rng, (n === 9 && i === 0) || rng() < 0.6));

  // landing
  m.prop('lift', 19, 4); m.prop('chute', 14, 4); m.prop('elec', 21, 10); m.prop('mailbox', 14, 9);
  if (rng() < 0.6) m.prop('bike', 21, 14); if (rng() < 0.7) m.prop('bags', 14, 14); if (rng() < 0.4) m.prop('plant', 21, 7);
  m.light(18 * 16, 8 * 16, 90, [255, 220, 160], 0.75, rng() < 0.5 ? 1 : 0); m.deco('bulb', 18 * 16, 8 * 16);
  m.light(18 * 16, 15 * 16, 80, [255, 220, 160], 0.7, 1); m.deco('bulb', 18 * 16, 15 * 16);
  m.light(18 * 16, 20 * 16, 60, [200, 220, 255], 0.5, rng() < 0.5 ? 1 : 0);
  for (let k = 0; k < 26; k++) m.deco(['trash', 'butt', 'bottle', 'dirt', 'paper', 'puddle', 'glass', 'butt'][rng() * 8 | 0], (14 + rng() * 8) * 16, (4 + rng() * 19) * 16);
  for (let k = 0; k < 3; k++) m.deco('cable', 21 * 16 + 8, 10 * 16 + 8);
  if (n > 1) m.trigger(14, 21, 3, 2, 'next');
  else { m.carve(14, 23, 3, 1, ','); m.trigger(14, 21, 3, 3, 'exit'); m.light(15.5 * 16, 22.5 * 16, 60, [120, 255, 140], 0.7, 0); }

  // enemies
  const avoid = n === 9 ? null : { x: 20, y: 20, d: 8 };
  const flatSpot = fi => { const [x0, y0] = flats[fi].T(0, 0, 12, 10); return m.freeSpot(x0, y0, x0 + 11, y0 + 9, rng, avoid); };
  const okFlats = n === 9 ? [1, 2, 3] : [0, 1, 2, 3];
  const place = (kind, weapon) => {
    for (let t = 0; t < 8; t++) {
      const s = flatSpot(okFlats[rng() * okFlats.length | 0]);
      if (s) { m.enemy(kind, s.x, s.y, weapon, { ang: Math.floor(rng() * 4) * Math.PI / 2 }); return; }
    }
  };
  for (let k = 0; k < cfg.thug; k++) place('thug', rng() < 0.5 ? 'pipe' : 'knife');
  for (let k = 0; k < cfg.gun; k++) place('gunman', 'pistol');
  for (let k = 0; k < cfg.cop; k++) {
    const w = k % 2 ? 'baton' : 'pistol';
    if (k % 2 === 0) {
      const s = m.freeSpot(14, 6, 21, 15, rng, avoid);
      if (s) { m.enemy('cop', s.x, s.y, w, { ang: Math.PI / 2, patrol: rng() < 0.6 ? { x: s.x, y: s.y < 10 ? s.y + 5 : s.y - 5 } : null }); continue; }
    }
    place('cop', w);
  }
  // neutral residents
  const civKinds = ['babka', 'drunk', 'worker', 'dog', 'cat', 'babka'];
  for (let k = 0; k < cfg.civ; k++) {
    const kind = civKinds[rng() * civKinds.length | 0];
    if (kind === 'worker') { const s = m.freeSpot(19, 9, 21, 12, rng); if (s) m.npc('worker', s.x, s.y, { role: 'idle', ang: 0 }); continue; }
    if (kind === 'drunk') { const s = m.freeSpot(14, 6, 21, 15, rng, avoid); if (s) m.npc('drunk', s.x, s.y, { role: 'sitter', ang: rng() * 6.28 }); continue; }
    const s = flatSpot(rng() * 4 | 0);
    if (s) m.npc(kind, s.x, s.y, { role: kind === 'babka' && rng() < 0.5 ? 'sitter' : 'wander', wr: 3 });
  }
  return m;
}

// ======================================================================= Level 2: РЫНОК
const MZ = [
  { name: 'Овощи', dark: 0.05, open: true, fill: 'veg', en: [['thug', 1]] },
  { name: 'Зверьё', dark: 0.12, open: true, fill: 'pets', en: [['thug', 2]] },
  { name: 'Птица', dark: 0.2, open: true, fill: 'birds', en: [['thug', 1], ['gunman', 1]] },
  { name: 'Мясо', dark: 0.3, open: true, fill: 'meat', floor: ';', en: [['thug', 2], ['gunman', 1]] },
  { name: 'Скот', dark: 0.4, open: true, fill: 'cows', floor: '%', aisle: '%', en: [['thug', 2], ['gunman', 1]] },
  { name: 'Грязь', dark: 0.52, open: false, fill: 'junk', floor: '%', aisle: '%', en: [['thug', 2], ['gunman', 1]] },
  { name: 'Барахолка', dark: 0.62, open: false, fill: 'weird', en: [['thug', 2], ['gunman', 2]] },
  { name: 'Метеориты', dark: 0.72, open: false, fill: 'meteor', en: [['thug', 1], ['gunman', 2]] },
  { name: 'Не отсюда', dark: 0.8, open: false, fill: 'alien', en: [['thug', 2], ['gunman', 2]] },
  { name: 'Конец ряда', dark: 0.86, open: false, fill: 'end', en: [['gunman', 2], ['thug', 1]] },
];
const GAPS = new Set([4, 5, 12, 13]);
function stallRows(m, x0, r, cv, goods, sellers, density = 0.42, sides = [true, false]) {
  for (const top of sides) {
    const cy = top ? 7 : 15, sy = top ? 6 : 16, g0 = top ? 1 : 17, g1 = top ? 5 : 20;
    for (let dx = 0; dx < 18; dx++) if (!GAPS.has(dx)) m.prop('counter', x0 + dx, cy, cv);
    for (const sx of [x0 + 1 + (r() * 2 | 0), x0 + 8 + (r() * 2 | 0), x0 + 15 + (r() * 2 | 0)]) {
      if (r() < 0.75 && m.canStand(sx, sy)) m.npc(pick(r, sellers), sx, sy, { role: 'seller', ang: top ? Math.PI / 2 : -Math.PI / 2 });
    }
    for (let y = g0; y <= g1; y++) for (let dx = 0; dx < 18; dx++) if (!GAPS.has(dx) && r() < density) goods(x0 + dx, y);
  }
}
function interior(m, x0, r, list, n) {
  for (let k = 0; k < n; k++) {
    const top = r() < 0.5, s = m.freeSpot(x0, top ? 1 : 15, x0 + 17, top ? 7 : 20, r);
    if (s) m.prop(pick(r, list), s.x, s.y);
  }
}
function aisleProps(m, x0, r, list, n) {
  for (let k = 0; k < n; k++) { const x = x0 + 1 + (r() * 16 | 0), y = r() < 0.5 ? 9 : 13; m.prop(pick(r, list), x, y); }
}
function scatterZone(m, x0, r, list, n, y0 = 1, y1 = 20) {
  for (let k = 0; k < n; k++) m.deco(pick(r, list), (x0 + r() * 19) * 16, (y0 + r() * (y1 - y0 + 1)) * 16);
}
function animals(m, x0, r, kind, n, y0 = 9, y1 = 13, wr = 4) {
  for (let k = 0; k < n; k++) { const s = m.freeSpot(x0, y0, x0 + 17, y1, r); if (s) m.npc(kind, s.x, s.y, { role: 'wander', wr }); }
}
const FILL = {
  veg(m, x0, r) {
    stallRows(m, x0, r, 'veg', (x, y) => m.prop(r() < 0.8 ? 'crate' : 'sack', x, y, pick(r, ['potato', 'cabbage', 'carrot', 'apple', 'tomato', 'melon', 'onion'])), ['babka', 'trader', 'babka']);
    aisleProps(m, x0, r, ['crate', 'sack', 'cart'], 3); scatterZone(m, x0, r, ['leaf', 'leaf', 'trash', 'paper', 'butt'], 40);
  },
  pets(m, x0, r) {
    stallRows(m, x0, r, 'pets', (x, y) => m.prop(r() < 0.75 ? 'cage' : 'aquarium', x, y), ['babka', 'trader', 'drunk']);
    animals(m, x0, r, 'dog', 2); animals(m, x0, r, 'cat', 2); scatterZone(m, x0, r, ['straw', 'feather', 'dirt', 'trash'], 30);
  },
  birds(m, x0, r) {
    stallRows(m, x0, r, 'pets', (x, y) => m.prop('cage', x, y, pick(r, ['bird', 'bird', 'parrot'])), ['babka', 'trader']);
    animals(m, x0, r, 'chicken', 6, 8, 14, 5); scatterZone(m, x0, r, ['feather', 'feather', 'seeds', 'straw', 'manure'], 60);
  },
  meat(m, x0, r) {
    stallRows(m, x0, r, 'meat', (x, y) => m.prop(r() < 0.65 ? 'carcass' : 'butcher', x, y), ['butcher'], 0.5);
    scatterZone(m, x0, r, ['blood', 'blood', 'puddle', 'trash'], 30); animals(m, x0, r, 'dog', 1);
  },
  cows(m, x0, r) {
    stallRows(m, x0, r, 'dairy', (x, y) => m.prop(pick(r, ['milk', 'milk', 'hay', 'sack']), x, y), ['babka', 'worker'], 0.4, [true]);
    for (let dx = 0; dx < 18; dx++) m.prop('fence', x0 + dx, 14);
    interior(m, x0 + 0, r, ['hay', 'trough'], 0);
    for (let k = 0; k < 3; k++) { const s = m.freeSpot(x0 + 1, 17, x0 + 16, 20, r); if (s) m.prop(k ? 'hay' : 'trough', s.x, s.y); }
    for (let k = 0; k < 3; k++) { const s = m.freeSpot(x0 + 2, 16, x0 + 15, 19, r); if (s) m.npc('cow', s.x, s.y, { role: 'wander', wr: 5 }); }
    scatterZone(m, x0, r, ['manure', 'manure', 'straw', 'straw', 'dirt', 'puddle'], 70);
  },
  junk(m, x0, r) {
    interior(m, x0, r, ['tyre', 'scrap', 'tvpile', 'bags', 'barrel', 'scrap'], 22);
    aisleProps(m, x0, r, ['barrelfire'], 1); aisleProps(m, x0, r, ['tyre', 'bags', 'scrap'], 3);
    for (let k = 0; k < 2; k++) { const s = m.freeSpot(x0, 9, x0 + 17, 13, r); if (s) m.npc('drunk', s.x, s.y, { role: 'sitter', ang: r() * 6.28 }); }
    for (let k = 0; k < 6; k++) m.deco('cable', (x0 + r() * 18) * 16, (2 + r() * 18) * 16);
    scatterZone(m, x0, r, ['puddle', 'oil', 'trash', 'glass', 'bottle', 'dirt'], 50);
  },
  weird(m, x0, r) {
    for (const y of [3, 18]) for (let dx = 2; dx < 16; dx++) if (dx !== 8 && dx !== 9) m.prop('counter', x0 + dx, y, 'weird');
    interior(m, x0, r, ['radio', 'tvpile', 'crystal', 'scrap', 'alienjar'], 10);
    for (const y of [2, 17]) { const s = m.freeSpot(x0 + 2, y, x0 + 15, y, r); if (s) m.npc('weird', s.x, s.y, { role: 'seller', ang: Math.PI / 2 }); }
    aisleProps(m, x0, r, ['barrelfire'], 1);
    for (let k = 0; k < 8; k++) m.deco('cable', (x0 + r() * 18) * 16, (2 + r() * 18) * 16);
    scatterZone(m, x0, r, ['paper', 'trash', 'glass', 'ash'], 40);
  },
  meteor(m, x0, r) {
    interior(m, x0, r, ['meteor', 'meteor', 'crystal', 'scrap'], 16);
    aisleProps(m, x0, r, ['meteor'], 2);
    const s = m.freeSpot(x0 + 2, 2, x0 + 15, 6, r); if (s) m.npc('weird', s.x, s.y, { role: 'seller', ang: Math.PI / 2 });
    scatterZone(m, x0, r, ['ash', 'ash', 'dirt', 'glass'], 60);
  },
  alien(m, x0, r) {
    interior(m, x0, r, ['alienjar', 'alienjar', 'alienbody', 'crystal'], 12);
    const s = m.freeSpot(x0 + 3, 16, x0 + 13, 18, r); if (s) m.prop('ufopart', s.x, s.y);
    aisleProps(m, x0, r, ['alienjar'], 2);
    scatterZone(m, x0, r, ['slime', 'slime', 'tentacle', 'tentacle', 'ash'], 50);
  },
  end(m, x0, r) {
    interior(m, x0, r, ['bags', 'scrap', 'barrel', 'tyre'], 12);
    aisleProps(m, x0, r, ['barrelfire'], 2);
    scatterZone(m, x0, r, ['tentacle', 'slime', 'trash', 'blood', 'ash'], 40);
  },
};

function buildMarket() {
  const rng = mkRng(4242), ZW = 19, W = MZ.length * ZW + 2, H = 22;
  const m = new MB(W, H);
  m.label = 'Рынок'; m.goal = 'иди направо →';
  m.zones = MZ.map((z, i) => ({ name: z.name, dark: z.dark, x0: (1 + i * ZW) * 16 }));
  m.start = { x: 2 * 16 + 8, y: 11 * 16 + 8, ang: 0 };
  MZ.forEach((z, i) => {
    const x0 = 1 + i * ZW, fl = z.floor || ',', af = z.aisle || ',';
    m.carve(x0, 9, ZW, 5, af); m.carve(x0, 1, 18, 7, fl); m.carve(x0, 15, 18, 6, fl);
    if (z.open) { m.carve(x0, 8, 18, 1, af); m.carve(x0, 14, 18, 1, af); }
    else { for (const dx of [3, 4, 13, 14]) m.door(x0 + dx, 8, fl, true); for (const dx of [5, 6, 11, 12]) m.door(x0 + dx, 14, fl, true); }
    for (let y = 9; y <= 13; y++) m.res(x0, y); // keep aisle start of each zone clear
    for (const dx of [4, 13]) {
      if (z.dark > 0.75 && rng() < 0.4) continue;
      m.light((x0 + dx + 0.5) * 16, 11.5 * 16, 85, [255, 200, 130], 0.85, z.dark > 0.45 && rng() < 0.7 ? 1 : 0);
      m.deco('bulb', (x0 + dx + 0.5) * 16, 11.5 * 16); m.occ[(x0 + dx) + 11 * W] = 2;
    }
    if (z.dark < 0.45) for (const [dx, y] of [[8, 4], [8, 18]]) m.light((x0 + dx) * 16, y * 16, 80, [255, 220, 170], 0.6, 0);
    FILL[z.fill](m, x0, rng, z);
    for (const [kind, cnt] of z.en) for (let k = 0; k < cnt; k++) {
      const xa = x0 + (i === 0 ? 9 : 0), inAisle = rng() < 0.5;
      const s = inAisle ? m.freeSpot(xa, 9, x0 + 17, 13, rng) : (rng() < 0.5 ? m.freeSpot(xa, 1, x0 + 17, 6, rng) : m.freeSpot(xa, 16, x0 + 17, 20, rng));
      if (!s) continue;
      const w = kind === 'gunman' ? 'pistol' : (rng() < 0.5 ? 'pipe' : 'knife');
      const o = { ang: rng() * 6.28 };
      if (inAisle && rng() < 0.6) o.patrol = { x: Math.min(W - 3, s.x + 4 + (rng() * 5 | 0)), y: s.y };
      m.enemy(kind, s.x, s.y, w, o);
    }
    const shoppers = z.dark < 0.45 ? 3 : z.dark < 0.7 ? 1 : 0;
    for (let k = 0; k < shoppers; k++) { const s = m.freeSpot(x0 + 1, 9, x0 + 17, 13, rng); if (s) m.npc(rng() < 0.3 ? 'worker' : 'buyer', s.x, s.y, { role: 'wander', wr: 5 }); }
  });
  m.trigger(W - 3, 9, 2, 5, 'exit'); m.light((W - 2) * 16, 11.5 * 16, 70, [120, 255, 140], 0.8, 0);
  return m;
}

const LEVELS = [
  { name: 'Мёртвая девятина', sub: 'хрущёвка · осень 1997', sections: 9, build: buildKhrushchevka },
  { name: 'Рынок', sub: 'от овощей — до того, чего не бывает', sections: 1, build: buildMarket },
];
