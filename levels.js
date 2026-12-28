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

// ======================================================================= Level 1: MRTVA DEVETINA
// Floor = 72x32: north flats (4) + stairwell, a long corridor, south flats (5), fire stairs on the east end.
// The way down changes every floor and only opens once everyone on the floor is dead.
const EXIT_PLAN = { 9: 'stairs', 8: 'fire', 7: 'lift', 6: 'hole', 5: 'balcony', 4: 'stairs', 3: 'hole', 2: 'fire', 1: 'front' };
const KH_EN = {
  9: { thug: 2, skin: 1, bomzh: 1, gopnik: 2, gunman: 1, dog: 1 },
  8: { thug: 2, skin: 1, gopnik: 2, gunman: 1, kozhan: 1, bratok: 1, dog: 1 },
  7: { thug: 2, bomzh: 1, gunman: 1, kozhan: 1, bratok: 1, brute: 1, grenadier: 1, dog: 2 },
  6: { thug: 2, skin: 1, gopnik: 2, gunman: 1, kozhan: 1, rifleman: 1, brute: 1, dog: 1 },
  5: { cop: 3, omon: 1, thug: 2, bomzh: 1, gunman: 2, bratok: 1, dog: 1 },
  4: { thug: 2, skin: 1, gunman: 1, kozhan: 1, rifleman: 1, vet: 1, brute: 1, grenadier: 1, dog: 2, gopnik: 1 },
  3: { cop: 3, omon: 2, thug: 2, kozhan: 2, bratok: 2, grenadier: 1 },
  2: { thug: 2, skin: 1, gunman: 1, kozhan: 1, rifleman: 1, vet: 1, brute: 2, grenadier: 1, bratok: 1, dog: 2 },
  1: { cop: 4, omon: 3, thug: 2, kozhan: 2, vet: 1, bratok: 1 },
};
const CIV_N = { 9: 1, 8: 3, 7: 2, 6: 4, 5: 2, 4: 3, 3: 2, 2: 2, 1: 3 };
const exitInfo = n => ({ type: EXIT_PLAN[n], flat: (n * 7 + 3) % 9 });

// Flat local layout 12x10: big room x0-6; kitchen x8-11 y0-2; bath x8-11 y4-5; hall x8-11 y7-9;
// entrance (10,10) to the corridor; balcony y=-2 (x1-6) through door (3,-1).
function flatShell(m, f, rng, style) {
  f.T = (lx, ly, w = 1, h = 1) => [f.x0 + (f.mx ? 11 - (lx + w - 1) : lx), f.y0 + (f.my ? 9 - (ly + h - 1) : ly)];
  f.style = style;
  const C = (lx, ly, w, h, fl) => { const [x, y] = f.T(lx, ly, w, h); m.carve(x, y, w, h, fl); };
  const D = (lx, ly, fl, hz) => { const [x, y] = f.T(lx, ly); m.door(x, y, fl, hz); };
  const roomF = style === 'trashed' ? '.' : style === 'babka' ? ':' : (rng() < 0.5 ? '=' : '.');
  C(0, 0, 7, 10, roomF); C(8, 0, 4, 3, ';'); C(8, 4, 4, 2, ';'); C(8, 7, 4, 3, '.'); C(1, -2, 6, 1, ',');
  D(7, 1, ';', false); D(9, 6, ';', true); D(7, 8, roomF, false); D(10, 10, '.', true); D(3, -1, roomF, true);
}
function furnish(m, f, rng, lit) {
  const Pp = (type, lx, ly, v) => { const P = PROPS[type]; const [x, y] = f.T(lx, ly, P.w, P.h); return m.prop(type, x, y, v); };
  const Dc = (type, lx, ly, n = 1) => { for (let k = 0; k < n; k++) { const [x, y] = f.T(lx, ly); m.deco(type, x * 16 + 2 + rng() * 12, y * 16 + 2 + rng() * 12); } };
  const s = f.style;
  // activity spots for residents: [act, local x, local y, facing dx, dy]
  f.acts = [];
  const S = (act, lx, ly, dx, dy) => { const [x, y] = f.T(lx, ly); f.acts.push({ act, x, y, ang: Math.atan2(f.my ? -dy : dy, f.mx ? -dx : dx) }); };
  if (s === 'living') { S('tv', 2, 7, 0, 1); S('eat', 2, 4, 1, 0); S('eat', 4, 4, -1, 0); }
  else if (s === 'bedroom') S('eat', 4, 9, 1, 0);
  else if (s === 'trashed') S('drink', 3, 3, 1, 0);
  else { S('tv', 6, 7, 0, 1); S('eat', 2, 5, 1, 0); }
  S('cook', 8, 1, 0, -1); S('wash', 9, 1, 0, -1); S('eat', 10, 2, 1, 0); S('toilet', 8, 4, 1, 0); S('wash', 10, 5, 1, 0); S('smoke', 4, -2, 0, -1);
  if (s === 'living') { Pp('sofa', 1, 0); Pp('wardrobe', 5, 0); Pp('wardrobe', 6, 0); Pp('table', 3, 4); Pp('chair', 2, 4); Pp('chair', 4, 4); Pp('tv', 2, 9); Pp('plant', 6, 9); Dc('paper', 4, 7); }
  else if (s === 'bedroom') { Pp('bed', 0, 0); Pp('bed', 2, 0); Pp('wardrobe', 6, 3); Pp('wardrobe', 6, 4); Pp('table', 5, 9); Pp('chair', 4, 9); Dc('clothes', 3, 5, 2); Dc('clothes', 1, 3); Dc('shoes', 1, 8); }
  else if (s === 'trashed') {
    Pp('mattress', 0, 8); Pp('bags', 0, 0); Pp('bags', 6, 0); Pp('table', 4, 3); Pp('chair', 3, 3);
    for (let k = 0; k < 14; k++) Dc(['bottle', 'trash', 'butt', 'dirt', 'paper', 'glass', 'clothes'][k % 7], rng() * 7 | 0, rng() * 10 | 0);
    for (let k = 0; k < 2; k++) { const [x, y] = f.T(rng() * 7 | 0, rng() * 10 | 0); m.deco('cable', x * 16 + 8, y * 16 + 8); }
  } else { Pp('sofa', 4, 0); Pp('wardrobe', 0, 0); Pp('wardrobe', 0, 1); Pp('tv', 6, 9); Pp('table', 3, 5, 'cloth'); Pp('chair', 2, 5); Pp('plant', 6, 3); Pp('plant', 0, 9); }
  Pp('stove', 8, 0); Pp('sink', 9, 0); Pp('fridge', 11, 0); Pp('table', 11, 2, rng() < 0.5 ? 'cloth' : ''); Pp('chair', 10, 2);
  Pp('tub', 10, 4); Pp('toilet', 8, 4); Pp('sink', 11, 5);
  if (rng() < 0.5) Pp('bags', 11, 7);
  Dc('shoes', 8, 9); Dc('clothes', 9, 8);
  // balcony junk
  if (rng() < 0.6) Pp(pick(rng, ['bags', 'plant', 'scrap', 'tyre']), 5, -2); if (rng() < 0.5) Pp(pick(rng, ['bags', 'barrel']), 1, -2);
  Dc('clothes', 2 + (rng() * 3 | 0), -2);
  for (let k = 0; k < 5; k++) Dc(['trash', 'butt', 'paper', 'dirt', 'bottle'][rng() * 5 | 0], rng() * 12 | 0, rng() * 10 | 0);
  if (lit) { const [x, y] = f.T(3, 4); m.light((x + 0.5) * 16, (y + 0.5) * 16, 85, [255, 210, 140], 0.8, rng() < 0.25 ? 1 : 0); m.deco('bulb', (x + 0.5) * 16, (y + 0.5) * 16); }
  if (rng() < 0.6) { const [x, y] = f.T(9, 1); m.light((x + 0.5) * 16, (y + 0.5) * 16, 50, [220, 230, 255], 0.6, 0); }
}

function buildKhrushchevka(si) {
  if (si < 0) return buildUlica();   // the story begins in the street: see story.js
  const n = 9 - si, rng = mkRng(7000 + n * 313), ex = exitInfo(n), ar = n < 9 ? exitInfo(n + 1) : { type: 'tied', flat: 0 };
  const m = new MB(72, n === 9 ? 76 : 32);
  m.ambient = 0.5; m.label = n + '. sprat';
  m.carve(1, 14, 64, 4, ',');                                   // corridor
  const flats = [];
  for (const k of [0, 1, 3, 4]) flats.push({ x0: 1 + 13 * k, y0: 3, mx: rng() < 0.5, my: false });
  for (const k of [0, 1, 2, 3, 4]) flats.push({ x0: 1 + 13 * k, y0: 19, mx: rng() < 0.5, my: true });
  if (n === 9) flats[0].mx = false;
  const styles = ['living', 'bedroom', 'trashed', 'babka'];
  flats.forEach((f, i) => flatShell(m, f, rng, (n === 9 && i === 0) ? 'trashed' : styles[rng() * 4 | 0]));
  // main stairwell (north slot 2): down stairs x27-30, up stairs x33-35, lift x36-37
  m.carve(27, 8, 12, 5, ','); for (let x = 30; x <= 35; x++) m.door(x, 13, ',', true);
  m.carve(27, 3, 4, 5, '~'); m.carve(33, 3, 3, 5, '~'); m.carve(36, 4, 2, 2, ','); m.carve(36, 6, 3, 2, ',');
  for (let x = 27; x <= 38; x++) { m.res(x, 7); m.res(x, 8); }
  m.prop(ex.type === 'lift' ? 'liftopen' : 'lift', 36, 4);
  if (ex.type === 'stairs') m.trigger(27, 3, 4, 2, 'next');
  else { for (let x = 27; x <= 30; x++) { m.occ[x + 6 * m.w] = 0; m.prop('rubble', x, 6); } for (let k = 0; k < 10; k++) m.deco('rubble', (27 + rng() * 4) * 16, (5 + rng() * 4) * 16); }
  if (ex.type === 'lift') m.trigger(36, 6, 2, 1, 'next');
  // fire stairs (east), only opened when used
  if (ex.type === 'fire' || ar.type === 'fire') {
    m.carve(66, 9, 5, 4, '~'); m.carve(66, 13, 5, 6, ','); m.carve(66, 19, 5, 4, '~');
    m.door(65, 15, ',', false); m.door(65, 16, ',', false);
    m.light(68.5 * 16, 15.5 * 16, 70, [200, 220, 255], 0.6, 1);
    if (ex.type === 'fire') m.trigger(66, 21, 5, 2, 'next');
  }
  if (ex.type === 'front') { m.carve(0, 15, 1, 2, ','); m.trigger(0, 14, 2, 4, 'next'); m.light(0, 15.5 * 16, 80, [255, 200, 120], 0.7, 0); }
  if (ex.type === 'hole') { const [x, y] = flats[ex.flat].T(3, 5); m.prop('hole', x, y); m.trigger(x, y, 1, 1, 'next'); }
  if (ex.type === 'balcony') {
    const f = flats[ex.flat], [x, y] = f.T(1, -2, 6, 1); m.trigger(x, y, 6, 1, 'next');
    const [rx, ry] = f.T(6, -2); m.prop('rope', rx, ry);
  }
  // arrival
  let sx, sy, sang = Math.PI / 2;
  if (ar.type === 'tied') {
    const [px, py] = flats[0].T(3, 5); sx = px; sy = py; sang = 0;
    m.props.push({ type: 'chair', x: px, y: py }); m.occ[px + py * m.w] = 2;
    const [gx, gy] = flats[0].T(5, 5); m.enemy('thug', gx, gy, 'pipe', { ang: 0 });
  } else if (ar.type === 'stairs') { sx = 34; sy = 5; }
  else if (ar.type === 'fire') { sx = 68; sy = 11; }
  else if (ar.type === 'lift') { sx = 36; sy = 6; }
  else if (ar.type === 'hole') { [sx, sy] = flats[ar.flat].T(3, 5); for (let k = 0; k < 8; k++) m.deco('rubble', sx * 16 + 8 + (rng() - 0.5) * 30, sy * 16 + 8 + (rng() - 0.5) * 30); }
  else if (ar.type === 'balcony') { [sx, sy] = flats[ar.flat].T(2, -2); sang = flats[ar.flat].my ? -Math.PI / 2 : Math.PI / 2; }
  m.start = { x: sx * 16 + 8, y: sy * 16 + 8, ang: sang, tied: ar.type === 'tied' };
  m.occ[sx + sy * m.w] = 2;
  const startFlat = ar.type === 'tied' || ar.type === 'hole' || ar.type === 'balcony' ? ar.flat : -1;

  flats.forEach((f, i) => { if (n === 9 && i === 0) furnishMucenje(m, f); else furnish(m, f, rng, i === startFlat || rng() < 0.55); });
  if (n === 9) addKrov(m);
  // stairwell + corridor stuff
  m.prop('chute', 38, 8); m.prop('mailbox', 27, 12); m.prop('elec', 38, 11);
  for (const x of [8, 22, 46, 60]) m.prop(rng() < 0.5 ? 'elec' : 'mailbox', x, 14);
  for (let k = 0; k < 10; k++) m.prop(pick(rng, ['bags', 'bags', 'bags', 'plant', 'barrel', 'scrap']), 2 + (rng() * 62 | 0), rng() < 0.5 ? 14 : 17);
  for (let x = 4; x < 64; x += 8) { const on = rng() < 0.8; if (on) { m.light(x * 16, 15.5 * 16, 80, [255, 215, 150], 0.7, rng() < 0.4 ? 1 : 0); m.deco('bulb', x * 16, 15.5 * 16); } }
  m.light(32 * 16, 10 * 16, 80, [255, 220, 160], 0.7, rng() < 0.5 ? 1 : 0); m.deco('bulb', 32 * 16, 10 * 16);
  for (let k = 0; k < 60; k++) m.deco(pick(rng, ['trash', 'butt', 'bottle', 'dirt', 'paper', 'puddle', 'glass', 'butt']), (1 + rng() * 64) * 16, (14 + rng() * 4) * 16);
  for (let k = 0; k < 6; k++) m.deco('cable', (1 + rng() * 64) * 16, 14.3 * 16);

  // enemies — lots, mixed factions
  const avoid = { x: sx, y: sy, d: 9 };
  const flatSpot = fi => { const [x0, y0] = flats[fi].T(0, 0, 12, 10); return m.freeSpot(x0, y0, x0 + 11, y0 + 9, rng, avoid); };
  const okFlats = [...Array(9).keys()].filter(i => i !== startFlat);
  const placeOne = (kind) => {
    const roll = rng();
    let s = null, o = { ang: Math.floor(rng() * 4) * Math.PI / 2 };
    if (roll < 0.25) { s = m.freeSpot(1, 14, 64, 17, rng, avoid); if (s && rng() < 0.6) o.patrol = { x: clamp(s.x + (rng() < 0.5 ? -8 : 8), 2, 63), y: s.y }; }
    else if (roll < 0.35) s = m.freeSpot(27, 8, 38, 12, rng, avoid);
    for (let t = 0; t < 6 && !s; t++) s = flatSpot(pick(rng, okFlats));
    if (s) m.enemy(kind, s.x, s.y, null, o);
  };
  if (n === 1) { m.enemies.push({ kind: 'nacelnik', x: 5 * 16, y: 16 * 16, ang: 0, fixed: true }); for (const y of [15, 16]) for (const x of [4, 5]) m.occ[x + y * m.w] = 2; m.vents = [{ x: 34, y: 10 }, { x: 32, y: 10 }]; }   // the chief himself holds the front door
  if (ar.type === 'tied') m.enemies[0].kind = 'thug';
  for (const [kind, cnt] of Object.entries(KH_EN[n])) for (let k = 0; k < cnt; k++) placeOne(kind);
  // neutral residents, each busy with something: TV, cooking, washing, eating, on the toilet, smoking, drinking
  const LIKES = { babka: ['tv', 'cook', 'wash', 'eat', 'tv'], drunk: ['drink', 'toilet', 'smoke', 'tv'], worker: ['smoke', 'eat', 'toilet', 'wash'], buyer: ['tv', 'eat', 'toilet', 'smoke', 'cook'] };
  const spots = []; for (const fi of okFlats) for (const a of flats[fi].acts) if (Math.hypot(a.x - sx, a.y - sy) > 6) spots.push(a);
  for (let k = 0; k < CIV_N[n] + 3; k++) {
    const kind = pick(rng, ['babka', 'babka', 'drunk', 'worker', 'cat', 'buyer', 'buyer']);
    if (kind === 'cat') { const s = flatSpot(pick(rng, okFlats)); if (s) m.npc('cat', s.x, s.y, { role: 'wander', wr: 3 }); continue; }
    const ok = spots.filter(a => LIKES[kind].includes(a.act));
    if (!ok.length) continue;
    const a = pick(rng, ok); spots.splice(spots.indexOf(a), 1);
    m.npc(kind, a.x, a.y, { role: 'act', act: a.act, ang: a.ang });
  }
  // somebody fixing the wiring in the corridor
  if (rng() < 0.7) { const ex = m.props.filter(p => p.type === 'elec' && p.y === 14); if (ex.length) { const p = pick(rng, ex); if (m.canStand(p.x, 15)) m.npc('worker', p.x, 15, { role: 'act', act: 'fix', ang: -Math.PI / 2 }); } }
  return m;
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// ======================================================================= Level 2: РЫНОК
const MZ = [
  { name: 'Povrće', dark: 0.05, open: true, fill: 'veg', race: 'kavkaz', en: [['kavkaz', 2], ['thug', 2], ['gopnik', 1], ['gunman', 1]],
    goods: ['crate', 'crate', 'sack', 'cart'], dec: ['leaf', 'leaf', 'trash', 'paper', 'butt'] },
  { name: 'Životinje', dark: 0.12, open: true, fill: 'pets', race: 'psoglav', en: [['psoglav', 2], ['thug', 1], ['dog', 2], ['gopnik', 1]],
    goods: ['cage', 'cage', 'aquarium'], dec: ['straw', 'feather', 'dirt', 'trash'] },
  { name: 'Ptice', dark: 0.2, open: true, fill: 'birds', race: 'ptica', en: [['ptica', 3], ['thug', 1], ['gunman', 1], ['skin', 1]],
    goods: ['cage', 'cage', 'sack'], dec: ['feather', 'feather', 'seeds', 'straw', 'manure'] },
  { name: 'Meso', dark: 0.3, open: true, fill: 'meat', floor: ';', race: 'mesar', en: [['mesar', 3], ['thug', 1], ['kozhan', 1], ['bratok', 1]],
    goods: ['carcass', 'carcass', 'butcher', 'carcass'], dec: ['blood', 'blood', 'puddle', 'trash'] },
  { name: 'Stoka', dark: 0.4, open: true, fill: 'cows', floor: '%', aisle: '%', race: 'bik', en: [['bik', 2], ['cop', 2], ['omon', 1], ['thug', 1], ['gunman', 1]],
    goods: ['hay', 'hay', 'trough', 'milk', 'fence'], dec: ['manure', 'manure', 'straw', 'dirt', 'puddle'] },
  { name: 'Blato', dark: 0.52, open: false, fill: 'junk', floor: '%', aisle: '%', race: 'blatar', en: [['blatar', 3], ['bomzh', 1], ['brute', 1], ['grenadier', 1], ['dog', 1]],
    goods: ['tyre', 'scrap', 'bags', 'barrel'], dec: ['puddle', 'oil', 'trash', 'glass', 'bottle', 'dirt'] },
  { name: 'Buvljak', dark: 0.62, open: false, fill: 'weird', race: 'tvglav', en: [['tvglav', 3], ['rifleman', 1], ['kozhan', 1], ['thug', 1], ['brute', 1]],
    goods: ['radio', 'tvpile', 'scrap', 'tvpile'], dec: ['paper', 'trash', 'glass', 'ash', 'cable'] },
  { name: 'Meteoriti', dark: 0.72, open: false, fill: 'meteor', race: 'magma', en: [['magma', 3], ['rifleman', 1], ['grenadier', 1], ['vet', 1]],
    goods: ['meteor', 'meteor', 'crystal', 'scrap'], dec: ['ash', 'ash', 'dirt', 'glass'] },
  { name: 'Nije odavde', dark: 0.8, open: false, fill: 'alien', race: 'folijas', en: [['folijas', 3], ['omon', 1], ['cop', 1], ['rifleman', 1], ['bratok', 1]],
    goods: ['alienjar', 'alienjar', 'alienbody', 'crystal'], dec: ['slime', 'slime', 'tentacle', 'ash'] },
  { name: 'Kraj reda', dark: 0.86, open: false, fill: 'end', race: 'folijas', en: [['folijas', 2], ['magma', 1], ['brute', 1], ['vet', 1], ['grenadier', 1], ['bratok', 1]],
    goods: ['bags', 'scrap', 'barrel', 'tyre', 'alienjar'], dec: ['tentacle', 'slime', 'trash', 'blood', 'ash'] },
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
    stallRows(m, x0, r, 'meat', (x, y) => m.prop(r() < 0.7 ? 'carcass' : 'butcher', x, y), ['butcher', 'butcher', 'babka'], 0.78);
    aisleProps(m, x0, r, ['carcass', 'butcher', 'carcass'], 5);
    for (let k = 0; k < 2; k++) { const s = m.freeSpot(x0 + 1, 9, x0 + 17, 13, r); if (s) m.npc('butcher', s.x, s.y, { role: 'act', act: 'smoke', ang: r() * 6.28 }); }
    scatterZone(m, x0, r, ['blood', 'blood', 'blood', 'puddle', 'trash', 'blood'], 70); animals(m, x0, r, 'dog', 2); animals(m, x0, r, 'cat', 1);
  },
  cows(m, x0, r) {
    stallRows(m, x0, r, 'dairy', (x, y) => m.prop(pick(r, ['milk', 'milk', 'hay', 'sack']), x, y), ['babka', 'worker'], 0.4, [true]);
    for (let dx = 0; dx < 18; dx++) if (dx < 11 || dx > 13) m.prop('fence', x0 + dx, 14);
    interior(m, x0 + 0, r, ['hay', 'trough'], 0);
    for (let k = 0; k < 3; k++) { const s = m.freeSpot(x0 + 1, 17, x0 + 16, 20, r); if (s) m.prop(k ? 'hay' : 'trough', s.x, s.y); }
    for (let k = 0; k < 3; k++) { const s = m.freeSpot(x0 + 2, 16, x0 + 15, 19, r); if (s) m.npc('cow', s.x, s.y, { role: 'wander', wr: 5 }); }
    scatterZone(m, x0, r, ['manure', 'manure', 'straw', 'straw', 'dirt', 'puddle'], 70);
  },
  junk(m, x0, r) {
    interior(m, x0, r, ['tyre', 'scrap', 'tvpile', 'bags', 'barrel', 'scrap'], 22);
    aisleProps(m, x0, r, ['barrelfire'], 1); aisleProps(m, x0, r, ['tyre', 'bags', 'scrap'], 3);
    for (let k = 0; k < 2; k++) { const s = m.freeSpot(x0, 9, x0 + 17, 13, r); if (s) m.npc('drunk', s.x, s.y, { role: 'act', act: 'drink', ang: r() * 6.28 }); }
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

// Pijaca is 9 parts. Each part = two halves of one zone (~2.5 screens); clear it, then leave through
// a different kind of passage every time.
const PIJ = [
  { z: [0, 0], exit: 'gate' },       // open market → iron gate in the fence
  { z: [1, 1], exit: 'door' },       // pets → door into the covered hall
  { z: [2, 2], exit: 'north' },      // bird hall → back door, north
  { z: [3, 3], exit: 'south' },      // meat → cold-store corridor, south
  { z: [4, 4], exit: 'hole' },       // livestock → hole in the fence
  { z: [5, 5], exit: 'tunnel' },     // mud → underpass stairs
  { z: [6, 6], exit: 'border' },     // flea market → border checkpoint
  { z: [7, 7], exit: 'container' },  // meteorites → through a shipping container
  { z: [8, 9], exit: 'final' },      // not from here → end of the line
];
// Each part is a winding chain of market blocks laid on a 3x3 grid (never a straight line).
const PG = { cols: 3, rows: 3, cw: 20, ch: 21 };
function marketPath(rng, len) {
  const all = [], dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const walk = path => {
    if (path.length === len) { if (path[len - 1][0] === PG.cols - 1) all.push(path.slice()); return; }
    const [x, y] = path[path.length - 1];
    for (const [dx, dy] of dirs) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= PG.cols || ny >= PG.rows || path.some(q => q[0] === nx && q[1] === ny)) continue;
      path.push([nx, ny]); walk(path); path.pop();
    }
  };
  for (let y = 0; y < PG.rows; y++) for (let x = 0; x < PG.cols - 1; x++) walk([[x, y]]);
  const turns = p => { let t = 0; for (let k = 2; k < p.length; k++) if (p[k][0] - p[k - 1][0] !== p[k - 1][0] - p[k - 2][0] || p[k][1] - p[k - 1][1] !== p[k - 1][1] - p[k - 2][1]) t++; return t; };
  const best = Math.max(...all.map(turns)), pool = all.filter(p => turns(p) >= Math.min(best, 2));
  return pool[rng() * pool.length | 0];
}
// copy a block builder into the big map at tile offset (ox, oy); walls never overwrite floor
function blit(m, b, ox, oy) {
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    if (!m.in(ox + x, oy + y)) continue;
    if (b.g[y][x] !== '#') m.g[oy + y][ox + x] = b.g[y][x];
    const k = ox + x + (oy + y) * m.w; if (b.occ[x + y * b.w] > m.occ[k]) m.occ[k] = b.occ[x + y * b.w];
  }
  const px = ox * 16, py = oy * 16, mv = o => Object.assign({}, o, { x: o.x + px, y: o.y + py });
  for (const p of b.props) m.props.push(Object.assign({}, p, { x: p.x + ox, y: p.y + oy }));
  for (const d of b.decor) m.decor.push(mv(d));
  for (const e of b.enemies) m.enemies.push(Object.assign(mv(e), { patrol: e.patrol && { x: e.patrol.x + px, y: e.patrol.y + py } }));
  b.npcs.forEach(n => m.npcs.push(mv(n))); b.lights.forEach(l => m.lights.push(mv(l)));
  b.emitters.forEach(e => m.emitters.push(mv(e))); b.triggers.forEach(t => m.triggers.push(mv(t)));
}
// one 19x20 market block (local coords, x0 = 1); o.conn = sides that open to neighbours
function marketBlock(z, rng, o) {
  const W = o.last ? 24 : 21, H = 22, x0 = 1, m = new MB(W, H);
  const fl = z.floor || ',', af = z.aisle || ',';
  m.carve(x0, 9, 19, 5, af); m.carve(x0, 1, 18, 7, fl); m.carve(x0, 15, 18, 6, fl);
  if (z.open) { m.carve(x0, 8, 18, 1, af); m.carve(x0, 14, 18, 1, af); }
  else { for (const dx of [3, 4, 13, 14]) m.door(x0 + dx, 8, fl, true); for (const dx of [5, 6, 11, 12]) m.door(x0 + dx, 14, fl, true); }
  for (let y = 9; y <= 13; y++) { m.res(1, y); m.res(2, y); }
  // passages to the neighbouring blocks
  if (o.conn.E) for (let y = 10; y <= 12; y++) { m.res(18, y); m.res(19, y); }
  if (o.conn.N) { m.carve(13, 1, 2, 8, af); for (let y = 1; y <= 8; y++) { m.res(13, y); m.res(14, y); } }
  if (o.conn.S) { m.carve(13, 14, 2, 7, af); for (let y = 14; y <= 20; y++) { m.res(13, y); m.res(14, y); } }
  // kiosks in the aisle force a zig-zag
  const chic = !o.first && !o.last && rng() < 0.7;
  if (chic) { const top = rng() < 0.5, xa = 7 + (rng() * 2 | 0), xb = xa + 4; m.wall(xa, top ? 9 : 11, 1, 3); m.wall(xb, top ? 11 : 9, 1, 3); }
  for (const dx of [4, 13]) {
    if (z.dark > 0.75 && rng() < 0.4) continue;
    m.light((x0 + dx + 0.5) * 16, 11.5 * 16, 85, [255, 200, 130], 0.85, z.dark > 0.45 && rng() < 0.7 ? 1 : 0);
    m.deco('bulb', (x0 + dx + 0.5) * 16, 11.5 * 16); m.occ[(x0 + dx) + 11 * W] = 2;
  }
  if (z.dark < 0.45) for (const [dx, y] of [[8, 4], [8, 18]]) m.light((x0 + dx) * 16, y * 16, 80, [255, 220, 170], 0.6, 0);
  if (o.last) for (let y = 0; y < H; y++) for (let x = 17; x < W; x++) m.res(x, y);
  const lay = o.layout || 'stalls';
  if (lay === 'stalls') FILL[z.fill](m, x0, rng, z);
  else if (lay === 'arena') {   // an empty square at the end of the line, four kiosks to run into
    m.carve(x0, 1, 19, 20, fl); for (const [x, y] of [[4, 4], [15, 4], [4, 16], [15, 16], [9, 7], [9, 14]]) m.wall(x, y, 2, 2);
    for (const [t, x, y] of [['crystal', 1, 1], ['alienjar', 18, 1], ['crystal', 1, 20], ['alienbody', 17, 20], ['barrelfire', 7, 2], ['barrelfire', 12, 19]]) m.prop(t, x, y);
    m.enemies.push({ kind: 'kentaur', x: 16 * 16, y: 11.5 * 16, ang: Math.PI, fixed: true }); for (let y = 10; y < 13; y++) for (let x = 12; x < 18; x++) m.occ[x + y * W] = 2;
  } else marketLayout(m, z, rng, lay);
  scatterZone(m, x0, rng, z.dec, 30);
  // start block: 2 knife/pipe guys, away from the entrance; later blocks: some of the zone's crew
  const crew = [];
  if (o.first) crew.push(MELEE_RACE.has(z.race) ? z.race : 'thug', 'thug');
  else {
    const pool = []; for (const [kind, cnt] of z.en) for (let k = 0; k < cnt; k++) if (kind !== z.race || k > 0) pool.push(kind);
    crew.push(z.race); while (crew.length < o.crew && pool.length) crew.push(pool.splice(rng() * pool.length | 0, 1)[0]);
  }
  for (const kind of crew) {
    const xa = x0 + (o.first ? 12 : 0), inAisle = !o.first && rng() < 0.5;
    const s = inAisle ? m.freeSpot(xa + 2, 9, x0 + 17, 13, rng) : (rng() < 0.5 ? m.freeSpot(xa, 1, x0 + 17, 6, rng) : m.freeSpot(xa, 16, x0 + 17, 20, rng));
    if (!s) continue;
    const eo = { ang: rng() * 6.28 };
    if (inAisle && !chic && rng() < 0.6) eo.patrol = { x: Math.min(17, s.x + 4 + (rng() * 5 | 0)), y: s.y };
    m.enemy(kind, s.x, s.y, null, eo);
  }
  const shoppers = z.dark < 0.45 ? 6 : z.dark < 0.7 ? 4 : 3;
  for (let k = 0; k < shoppers; k++) {
    const s = rng() < 0.6 ? m.freeSpot(x0 + 1, 9, x0 + 17, 13, rng) : m.freeSpot(x0 + 1, 1, x0 + 17, 20, rng); if (!s) continue;
    const q = rng();
    if (z.dark >= 0.7) m.npc(q < 0.6 ? 'weird' : 'drunk', s.x, s.y, q < 0.6 ? { role: 'wander', wr: 4 } : { role: 'act', act: 'drink', ang: rng() * 6.28 });
    else if (q < 0.2) m.npc('worker', s.x, s.y, { role: 'act', act: 'smoke', ang: rng() * 6.28 });
    else if (q < 0.32) m.npc('drunk', s.x, s.y, { role: 'act', act: 'drink', ang: rng() * 6.28 });
    else if (q < 0.45) m.npc('babka', s.x, s.y, { role: 'wander', wr: 3 });
    else m.npc('buyer', s.x, s.y, { role: 'wander', wr: 6 });
  }
  if (o.last) marketExit(m, o.exit);
  return m;
}
function marketExit(m, type) {
  const W = m.w; for (let y = 0; y < m.h; y++) for (let x = 16; x < W; x++) if (m.occ[x + y * W] === 1) m.occ[x + y * W] = 0;
  const ex = 20, warm = [255, 200, 120];
  const lit = (x, y, col, i) => m.light(x * 16, y * 16, 70, col || warm, i || 0.8, 0);
  switch (type) {
    case 'gate':
      m.carve(ex, 9, 4, 5, ','); m.prop('gatepost', ex + 1, 9); m.prop('gatepost', ex + 1, 13); m.prop('gate', ex + 2, 9);
      m.trigger(ex + 2, 10, 2, 3, 'next'); lit(ex + 2, 11.5); break;
    case 'door':
      m.carve(ex, 9, 2, 5, ','); m.carve(ex + 2, 10, 2, 2, '.'); m.trigger(ex + 2, 10, 2, 2, 'next'); lit(ex + 2.5, 11, [255, 230, 180]); break;
    case 'north':
      m.carve(ex, 1, 2, 13, ';'); m.carve(ex, 0, 2, 1, '.'); m.trigger(ex, 0, 2, 1, 'next'); lit(ex + 1, 1.5, [200, 220, 255]); break;
    case 'south':
      m.carve(ex, 9, 2, 13, ';'); m.trigger(ex, 21, 2, 1, 'next'); lit(ex + 1, 20.5, [170, 220, 255], 0.9);
      m.prop('carcass', ex - 0, 17); m.prop('carcass', ex + 1, 15); break;
    case 'hole':
      m.carve(ex, 9, 4, 5, '%'); for (const y of [9, 10, 12, 13]) m.prop('fence', ex + 1, y);
      m.deco('rubble', (ex + 1.5) * 16, 11.5 * 16); m.trigger(ex + 2, 11, 2, 1, 'next'); lit(ex + 2, 11.5, [255, 180, 100], 0.5); break;
    case 'tunnel':
      m.carve(ex, 9, 2, 5, '%'); m.carve(ex + 2, 9, 2, 5, '~'); m.trigger(ex + 2, 9, 2, 5, 'next'); lit(ex + 2, 11.5, [255, 160, 90], 0.6); break;
    case 'border':
      m.carve(ex - 3, 5, 3, 4, ','); m.prop('booth', ex - 2, 6);
      m.carve(ex, 9, 4, 5, ','); for (let y = 9; y <= 13; y++) m.prop('boom', ex + 1, y);
      m.trigger(ex + 2, 9, 2, 5, 'next'); lit(ex + 2, 11.5, [255, 255, 220], 0.9); break;
    case 'container':
      m.carve(ex - 2, 4, 6, 14, ';'); m.prop('container', ex, 5); m.prop('container', ex, 15);
      m.carve(ex + 2, 10, 2, 3, ';'); m.trigger(ex + 2, 10, 2, 3, 'next'); lit(ex + 2, 11.5, [120, 255, 170], 0.7); break;
    case 'final':
      m.carve(ex, 9, 4, 5, ','); m.trigger(ex + 2, 9, 2, 5, 'next'); m.light((ex + 3) * 16, 11.5 * 16, 110, [230, 255, 255], 1, 0); break;
  }
}
const MELEE_RACE = new Set(['kavkaz', 'psoglav', 'ptica', 'mesar', 'bik', 'blatar', 'magma']);
// alternative block layouts: a yard of kiosks with narrow alleys, or a covered hall with pillars and stall islands
function marketLayout(m, z, r, lay) {
  const fl = z.floor || ',';
  m.carve(1, 1, 19, 20, lay === 'hall' ? (z.floor === '%' ? '%' : ';') : (z.aisle || fl));
  const seller = (x, y, ang) => { if (m.canStand(x, y) && r() < 0.7) m.npc(pick(r, z.dark > 0.6 ? ['weird', 'drunk'] : ['babka', 'trader', 'babka']), x, y, { role: 'seller', ang }); };
  const goods = (x, y) => m.prop(pick(r, z.goods), x, y);
  if (lay === 'yard') {
    for (const x of [3, 8, 16]) for (const y of [2, 5, 16, 19]) {
      if (r() < 0.2) continue;
      m.wall(x, y, 3, 2);
      if (r() < 0.6) m.light((x + 1.5) * 16, (y + (y < 10 ? 2.5 : -0.5)) * 16, 50, z.dark > 0.6 ? [120, 255, 170] : [255, 220, 150], 0.7, z.dark > 0.45 ? 1 : 0);
      const fy = y < 10 ? y + 2 : y - 1;   // kiosk window faces the aisle
      if (m.canProp(x + 1, fy, 1, 1) && r() < 0.6) goods(x + 1, fy);
      seller(x + 1, y < 10 ? y - 1 : y + 2, y < 10 ? Math.PI / 2 : -Math.PI / 2);
    }
    for (let k = 0; k < 10; k++) { const s = m.freeSpot(1, 1, 18, 20, r); if (s) m.prop(pick(r, ['bags', 'bags', 'crate', 'tyre', 'barrel', 'cart']), s.x, s.y); }
    if (z.dark > 0.3) { const s = m.freeSpot(3, 1, 16, 20, r); if (s) m.prop('barrelfire', s.x, s.y); }
  } else {
    for (const x of [4, 8, 11, 17]) for (const y of [3, 7, 15, 19]) m.wall(x, y, 1, 1);
    for (const [x, y] of [[5, 4], [5, 16], [15, 4], [15, 16]]) {
      for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) { if (dx === 1 && dy === 1) continue; goods(x + dx, y + dy); }
      seller(x + 2, y + 1, Math.PI);
    }
    for (const [x, y] of [[6, 5], [16, 5], [6, 17], [16, 17]]) m.light(x * 16, y * 16, 70, z.dark > 0.6 ? [150, 255, 190] : [255, 230, 190], 0.6, z.dark > 0.45 ? 1 : 0);
    for (let k = 0; k < 6; k++) { const s = m.freeSpot(1, 1, 18, 20, r); if (s) goods(s.x, s.y); }
  }
  if (z.fill === 'pets') { animals(m, 1, r, 'dog', 1, 1, 20); animals(m, 1, r, 'cat', 2, 1, 20); }
  if (z.fill === 'birds') animals(m, 1, r, 'chicken', 6, 1, 20, 6);
  if (z.fill === 'cows') animals(m, 1, r, 'cow', 2, 1, 20, 5);
  if (z.fill === 'meat') { for (let k = 0; k < 8; k++) { const s = m.freeSpot(1, 1, 18, 20, r); if (s) m.prop('carcass', s.x, s.y); } }
  for (let k = 0; k < 6; k++) m.deco('cable', (1 + r() * 18) * 16, (1 + r() * 19) * 16);
}
// behind a barred gate a few steps from the way out: a back yard with thirty bald men in leather. Nobody has to open it
function marketGang(m, rng) {
  m.carve(43, 11, 16, 10, ','); m.carve(54, 21, 3, 1, ','); clearAt(m, 54, 22); clearAt(m, 55, 22); clearAt(m, 56, 22); clearAt(m, 57, 22); clearAt(m, 55, 23);
  for (const [x, y] of [[54, 22], [55, 22], [56, 22], [55, 23], [54, 20], [55, 20], [56, 20]]) m.res(x, y);
  gate(m, 54, 21, 3, 1, 'mob'); lever(m, 57, 22, 'mob', {}); m.mob = {};
  for (const [t, x, y] of [['container', 43, 11], ['tyre', 58, 11], ['barrelfire', 46, 16], ['bags', 58, 20]]) if (PROPS[t]) m.prop(t, x, y);
  let n = 0; for (let y = 20; y > 10 && n < 30; y--) for (let x = 58; x > 43 && n < 30; x--) if (m.floor(x, y) && m.occ[x + y * m.w] < 2 && ((x + y) & 1) === 0) { m.enemies.push({ kind: 'lisac', x: x * 16 + 8 + (rng() - 0.5) * 5, y: y * 16 + 8 + (rng() - 0.5) * 5, ang: Math.PI / 2, fixed: true, mob: true }); m.occ[x + y * m.w] = 2; n++; }
  m.light(51 * 16, 15 * 16, 120, [255, 200, 130], 0.75, 1); m.light(55.5 * 16, 19.5 * 16, 60, [255, 220, 170], 0.7, 0); for (let k = 0; k < 40; k++) m.deco(pick(rng, ['butt', 'butt', 'bottle', 'dirt', 'trash', 'puddle']), (43 + rng() * 15) * 16, (11 + rng() * 9) * 16);
}
function buildMarket(si) {
  const P = PIJ[si], rng = mkRng(4242 + si * 977), zA = MZ[P.z[0]], zB = MZ[P.z[1]];
  const len = si < 3 ? 4 : 5, path = marketPath(rng, len);
  const m = new MB(PG.cols * PG.cw + 4, PG.rows * PG.ch + 1);
  m.label = `${si + 1}. ${zA.name}`;
  m.ambient = (zA.dark + zB.dark) / 2;
  // graph: the main path, a few extra openings between neighbouring blocks (loops), and a dead-end side yard
  const key = c => c[0] + ',' + c[1], nodes = path.map((c, k) => ({ c, k, z: k < len / 2 ? zA : zB, first: k === 0, last: k === len - 1 }));
  const edges = []; for (let k = 0; k + 1 < len; k++) edges.push([nodes[k], nodes[k + 1]]);
  for (let i = 0; i < len; i++) for (let j = i + 2; j < len; j++) {
    const a = path[i], b = path[j];
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1 && rng() < 0.7) edges.push([nodes[i], nodes[j]]);
  }
  const used = new Set(path.map(key));
  for (let k = 1; k < len - 1 && nodes.length === len; k++) {
    const [cx, cy] = path[(k + (si % 2)) % (len - 2) + 1];
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0]]) {
      const c = [cx + dx, cy + dy]; if (c[0] < 0 || c[1] < 0 || c[0] >= PG.cols || c[1] >= PG.rows || used.has(key(c))) continue;
      const br = { c, k: -1, z: zB, side: true }; nodes.push(br); edges.push([nodes.find(n => key(n.c) === key([cx, cy])), br]); used.add(key(c)); break;
    }
  }
  const side = (a, b) => b.c[0] > a.c[0] ? 'E' : b.c[0] < a.c[0] ? 'W' : b.c[1] > a.c[1] ? 'S' : 'N';
  for (const n of nodes) n.conn = {};
  for (const [a, b] of edges) { a.conn[side(a, b)] = true; b.conn[side(b, a)] = true; }
  for (const n of nodes) {
    const [cx, cy] = n.c, ox = cx * PG.cw, oy = cy * PG.ch;
    const layout = si === 8 && n.last ? 'arena' : n.first || n.last ? 'stalls' : pick(rng, ['stalls', 'yard', 'hall', 'yard']);
    blit(m, marketBlock(n.z, rng, { conn: n.conn, first: n.first, last: n.last, exit: P.exit, crew: n.side ? 2 : 3, layout }), ox, oy);
    if (layout === 'arena') m.vents = [[2, 3], [18, 3], [2, 18], [18, 18]].map(([x, y]) => ({ x: ox + x, y: oy + y }));
    if (n.first) m.start = { x: (ox + 2) * 16 + 8, y: (oy + 11) * 16 + 8, ang: n.conn.E ? 0 : n.conn.N ? -Math.PI / 2 : n.conn.S ? Math.PI / 2 : Math.PI };
  }
  for (const [a, b] of edges) {   // open the shared walls
    const [ax, ay] = a.c, [bx, by] = b.c, f = a.z.aisle || ',';
    if (ax !== bx) m.carve(Math.max(ax, bx) * PG.cw, ay * PG.ch + 10, 1, 3, f);
    else m.carve(ax * PG.cw + 13, Math.max(ay, by) * PG.ch, 2, 1, f);
  }
  if (si === 0) marketGang(m, rng);
  return m;
}

const LEVELS = [
  { name: 'Mrtva devetina', sub: 'hruščovka · zima 1997', sections: 9, build: buildKhrushchevka },
  { name: 'Pijaca', sub: 'od povrća do onoga čega nema', sections: 9, build: buildMarket, music: 1 },
];
