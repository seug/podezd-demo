'use strict';
(() => {
const W = 320, H = 180, T = 16, TAU = Math.PI * 2;
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d');
ctx.imageSmoothingEnabled = false;
const $ = id => document.getElementById(id);
const wrap = $('wrap');

// ---------------------------------------------------------------- utils
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
const turnTo = (a, target, step) => a + clamp(angDiff(a, target), -step, step);

// ---------------------------------------------------------------- palette
const C = {
  lino1: '#8a7350', lino2: '#7f6a4a', linoLine: '#6a5739', linoSpeck: '#5e4d33',
  conc1: '#5a5f5a', conc2: '#525752', conc3: '#646964', crack: '#3f433f',
  carp1: '#7a2624', carpPat: '#a8503a', carpDark: '#4e1414', carpEdge: '#c9a24a',
  park1: '#6e4c2c', park2: '#634427', parkLine: '#4a3420',
  tile1: '#b4b8b0', tileGrout: '#8a8e86',
  mud1: '#4a3a28', mud2: '#3e3020', mud3: '#58462f',
  wallTop: '#6b6672', wallTop2: '#625d69', wallFace: '#3d3a44', wallFaceHi: '#4d4a55', wallEdge: '#1a181e',
  blood: '#8a0e0e', blood2: '#5c0808',
};
const PAL = {
  player:   { id: 'player', j: '#4a5a3c', s: '#28321f', hair: '#3a2a1c', skin: '#d8a47c', legs: '#1d1d22' },
  thug:     { id: 'thug', j: '#2b44a0', s: '#18286a', hair: '#b98a6a', skin: '#d8a47c', legs: '#1a1f40', stripe: '#e8e8e8' },
  gopnik:   { id: 'gopnik', j: '#1e1e24', s: '#0c0c10', hair: '#2a2a30', skin: '#d8a47c', legs: '#111', stripe: '#e8e8e8', cap: '#3a3a44' },
  gunman:   { id: 'gunman', j: '#2e2525', s: '#120e0e', hair: '#1c1612', skin: '#cf9a74', legs: '#111' },
  bratok:   { id: 'bratok', j: '#8a1a2e', s: '#4a0c18', hair: '#1a1410', skin: '#d8a47c', legs: '#111', stripe: '#e8c020' },
  rifleman: { id: 'rifleman', j: '#55603a', s: '#323a20', hair: '#3a3020', skin: '#c89070', legs: '#2a2a1a', stripe: '#3a4228' },
  brute:    { id: 'brute', j: '#d8d0c0', s: '#a09888', hair: '#c89878', skin: '#e0a888', legs: '#2a2a3a' },
  grenadier:{ id: 'grenadier', j: '#5a5040', s: '#36301e', hair: '#5a4a3a', skin: '#d8a47c', legs: '#222' },
  cop:      { id: 'cop', j: '#3e4d63', s: '#222c3c', hair: '#26303f', skin: '#d8a47c', legs: '#1a2230', cap: '#b03030' },
  omon:     { id: 'omon', j: '#2a322a', s: '#141a14', hair: '#3a463a', skin: '#d8a47c', legs: '#111', hat: 1, visor: '#0c0c0c' },
  kozhan:   { id: 'kozhan', j: '#1a1412', s: '#0a0808', hair: '#1a1410', skin: '#d8a47c', legs: '#111' },
  skin:     { id: 'skin', j: '#2e3a22', s: '#161e10', hair: '#d8a47c', skin: '#d8a47c', legs: '#1a2a3a' },
  bomzh:    { id: 'bomzh', j: '#4a3e30', s: '#2a2018', hair: '#6a6a6a', skin: '#c8907a', legs: '#2a2a22' },
  vet:      { id: 'vet', j: '#5a6040', s: '#343a24', hair: '#3a3020', skin: '#c89070', legs: '#2a2a1a' },
  kupus:    { id: 'kupus', j: '#5a4a3a', s: '#3a2a1a', hair: '#6aa040', skin: '#d8a47c', legs: '#2a2a2a' },
  psoglav:  { id: 'psoglav', j: '#3a2a1a', s: '#1a120a', hair: '#6a4020', skin: '#d8a47c', legs: '#1a1a1a' },
  ptica:    { id: 'ptica', j: '#3a3a4a', s: '#1a1a2a', hair: '#e8e8e0', skin: '#d8a47c', legs: '#c8a020' },
  mesar:    { id: 'mesar', j: '#d8d0c8', s: '#9a8a80', hair: '#3a2a1a', skin: '#d8a47c', legs: '#333' },
  bik:      { id: 'bik', j: '#2a1a12', s: '#120a06', hair: '#3a2418', skin: '#5a3a2a', legs: '#1a1a1a' },
  blatar:   { id: 'blatar', j: '#4a3a28', s: '#2a2014', hair: '#4a3a28', skin: '#5a4630', legs: '#3a2a18' },
  tvglav:   { id: 'tvglav', j: '#2a2a30', s: '#141418', hair: '#3a3a3a', skin: '#d8a47c', legs: '#111' },
  magma:    { id: 'magma', j: '#3a1a10', s: '#1a0804', hair: '#ff7a20', skin: '#ff7a20', legs: '#2a0a04' },
  vanzem:   { id: 'vanzem', j: '#5a6a70', s: '#2a3a40', hair: '#9ab8a0', skin: '#9ab8a0', legs: '#2a3a40' },
  babka:    { id: 'babka', j: '#5a3a32', s: '#35211c', hair: '#a83a4a', skin: '#d8a47c', legs: '#2a2020' },
  trader:   { id: 'trader', j: '#6a5a4a', s: '#3e342a', hair: '#2a2a2a', skin: '#c89070', legs: '#222' },
  butcher:  { id: 'butcher', j: '#d8d0c8', s: '#9a8a80', hair: '#3a2a1a', skin: '#d8a47c', legs: '#333', stripe: '#a02020' },
  worker:   { id: 'worker', j: '#d8701c', s: '#8a4410', hair: '#e8c020', skin: '#d8a47c', legs: '#2a2a3a', hat: 1, visor: '#c8a010', hatDot: '#fff080' },
  drunk:    { id: 'drunk', j: '#6a6a72', s: '#3a3a42', hair: '#5a4030', skin: '#d89a80', legs: '#333' },
  buyer:    { id: 'buyer', j: '#5a4a6a', s: '#332a3e', hair: '#5a3a20', skin: '#d8a47c', legs: '#222' },
  weird:    { id: 'weird', j: '#2a2030', s: '#140e18', hair: '#1a1420', skin: '#b8c0a8', legs: '#111' },
};
// per-enemy looks: every enemy gets one of several outfits of his kind
const LOOKS = {
  thug:     { j: ['#2b44a0', '#1e1e24', '#6a1a1a', '#1a5a3a', '#4a4a52', '#2a6a8a'], stripe: ['#e8e8e8', '#e8e8e8', '#e8c020', null], head: ['hair', 'bald', 'beanie', 'kepka', 'hair'], hair: ['#b98a6a', '#2a1a10', '#6a4a2a', '#c8a060'] },
  gopnik:   { j: ['#1e1e24', '#2a2a6a', '#3a3a3a', '#5a1a1a'], stripe: ['#e8e8e8', '#e8e8e8', null], head: ['kepka', 'beanie', 'bald', 'kepka'], hair: ['#2a2a30', '#3a2a1a'], cap: ['#3a3a44', '#1a1a1a', '#6a6a6a'] },
  gunman:   { j: ['#2e2525', '#1a1a1a', '#3a2a1a', '#4a3a2a', '#232838'], head: ['hair', 'bald', 'hair'], shades: 0.5, hair: ['#1c1612', '#3a2a1a', '#0a0a0a'] },
  kozhan:   { j: ['#1a1412', '#2a1a12', '#121214'], head: ['hair', 'bald', 'kepka'], shades: 0.6, chain: 0.5, hair: ['#1a1410', '#4a3a2a'], cap: ['#1a1a1a'] },
  skin:     { j: ['#2e3a22', '#1a1a1a', '#22301a'], head: ['bald'], braces: '#b02020' },
  bomzh:    { j: ['#4a3e30', '#3a3a32', '#5a4a3a'], head: ['ushanka', 'hair', 'beanie'], hair: ['#6a6a6a', '#5a4a3a'], beard: 1 },
  bratok:   { j: ['#8a1a2e', '#1a1a1a', '#3a1a4a', '#6a5a20', '#2a2a5a'], stripe: [null, '#e8c020'], head: ['bald', 'hair'], shades: 0.4, chain: 0.8, hair: ['#1a1410'] },
  rifleman: { j: ['#55603a', '#4a4a3a', '#3a4a30', '#5a5a40'], head: ['hair', 'ushanka', 'beanie'], tel: 0.4, hair: ['#3a3020', '#1a1a1a'] },
  vet:      { j: ['#5a6040', '#4a5038'], head: ['beret', 'hair', 'bald'], tel: 1, hair: ['#3a3020'] },
  brute:    { j: ['#d8d0c0', '#3a3a3a', '#6a2020'], head: ['bald', 'hair'], tel: 0.3, hair: ['#c89878'] },
  grenadier:{ j: ['#5a5040', '#3a3a2a'], head: ['hair', 'beanie', 'ushanka'], hair: ['#5a4a3a'] },
  cop:      { j: ['#3e4d63', '#3a4a5a'], head: ['cop'] },
  omon:     { j: ['#2a322a', '#1a1a20', '#3a3a30'], head: ['helmet'] },
  kupus:    { j: ['#5a4a3a', '#4a5a3a', '#6a5a4a'], head: ['cabbage'] },
  psoglav:  { j: ['#3a2a1a', '#2a2a2a', '#5a3a2a'], head: ['dog'], hair: ['#6a4020', '#1c1614', '#8a6a4a'] },
  ptica:    { j: ['#3a3a4a', '#2a3a3a', '#4a2a2a'], head: ['beak'], hair: ['#e8e8e0', '#8a8a9a', '#2a2a30', '#c84a20'] },
  mesar:    { j: ['#d8d0c8', '#c8c0b8'], head: ['hair', 'bald'], apron: 1, hair: ['#3a2a1a'] },
  bik:      { j: ['#2a1a12', '#3a2a1a', '#1a1a1a'], head: ['horns'], hair: ['#3a2418', '#1a1210'] },
  blatar:   { j: ['#4a3a28', '#3e3020'], head: ['mud'], hair: ['#4a3a28'] },
  tvglav:   { j: ['#2a2a30', '#3a2a3a', '#2a3a3a'], head: ['tv'] },
  magma:    { j: ['#3a1a10', '#2a1008'], head: ['magma'], glow: 1 },
  vanzem:   { j: ['#5a6a70', '#3a4a50', '#2a3a40'], head: ['alien'] },
};
const looksCache = {};
function lookFor(kind, seed) {
  const L = LOOKS[kind]; if (!L) return PAL[kind] || PAL.thug;
  const n = (L.j.length * 3) | 0, k = seed % n, key = kind + '#' + k;
  if (looksCache[key]) return looksCache[key];
  const r = mkRng(k * 7919 + kind.length * 31), base = PAL[kind] || PAL.thug, o = Object.assign({}, base, { id: key });
  o.j = L.j[k % L.j.length]; o.s = shade(o.j, -40);
  if (L.stripe) o.stripe = pick(r, L.stripe); else if (!base.stripe) o.stripe = null;
  if (L.hair) o.hair = pick(r, L.hair);
  if (L.cap) o.capc = pick(r, L.cap);
  o.head = pick(r, L.head);
  o.shades = r() < (L.shades || 0); o.chain = r() < (L.chain || 0); o.tel = r() < (L.tel || 0);
  o.braces = L.braces; o.apron = L.apron; o.beard = L.beard && r() < 0.7; o.glow = L.glow;
  o.skin = pick(r, ['#d8a47c', '#e0b090', '#c89070', '#d0a080']);
  if (o.head === 'magma') o.skin = '#ff7a20';
  if (o.head === 'alien') o.skin = '#9ab8a0';
  return (looksCache[key] = o);
}
// enemy roster: faction 'band' (bandits) vs 'cop' — they shoot each other on sight
const ETYPES = {
  thug:      { faction: 'band', weapons: ['knife', 'pipe', 'bat'] },
  gopnik:    { faction: 'band', weapons: ['pm', 'knife', 'pm', 'tt'] },
  gunman:    { faction: 'band', weapons: ['pm', 'tt', 'tt'] },
  kozhan:    { faction: 'band', weapons: ['tt', 'aps'] },
  skin:      { faction: 'band', weapons: ['bat', 'pipe'], speed: 92 },
  bomzh:     { faction: 'band', weapons: ['knife', 'zipgun', 'knife'], speed: 70 },
  bratok:    { faction: 'band', weapons: ['shotgun', 'aps'] },
  rifleman:  { faction: 'band', weapons: ['ak47', 'aksu', 'rifle'] },
  vet:       { faction: 'band', weapons: ['ak74', 'ak47'], hp: 2 },
  brute:     { faction: 'band', weapons: ['pipe', 'bat'], hp: 3, r: 6.5, speed: 66, scale: 1.3 },
  grenadier: { faction: 'band', weapons: ['grenade', 'molotov'], ammo: 2 },
  dog:       { faction: 'band', weapons: [null], dog: true, r: 3.5, speed: 128 },
  cop:       { faction: 'cop', weapons: ['baton', 'pm', 'pm'] },
  omon:      { faction: 'cop', weapons: ['aksu', 'ak74'], hp: 2 },
  // Pijaca locals — one kind per part
  kupus:     { faction: 'band', weapons: ['knife', 'cleaver'] },
  psoglav:   { faction: 'band', weapons: ['claw'], speed: 118, sense: true },
  ptica:     { faction: 'band', weapons: ['claw'], speed: 126, sense: true, r: 4 },
  mesar:     { faction: 'band', weapons: ['cleaver'], hp: 2, scale: 1.15, r: 5.5 },
  bik:       { faction: 'band', weapons: ['claw'], hp: 3, r: 6.5, speed: 100, scale: 1.35 },
  blatar:    { faction: 'band', weapons: ['claw'], hp: 2, speed: 58, mud: true },
  tvglav:    { faction: 'band', weapons: ['tt', 'pm', 'aps'] },
  magma:     { faction: 'band', weapons: ['claw'], speed: 80, magma: true, fireproof: true },
  vanzem:    { faction: 'band', weapons: ['ray'] },
};
const WEAP = {
  knife:   { melee: true, reach: 17, cd: 0.26 },
  pipe:    { melee: true, reach: 21, cd: 0.4 },
  bat:     { melee: true, reach: 22, cd: 0.42 },
  cleaver: { melee: true, reach: 18, cd: 0.3 },
  baton:   { melee: true, reach: 19, cd: 0.36 },
  claw:    { melee: true, reach: 13, cd: 0.3 },   // beaks, horns, magma hands — never dropped
  none:    { melee: true, reach: 14, cd: 0.32 },
  pm:      { gun: true, cd: 0.2,  mag: 8,  spread: 0.03, speed: 470, pellets: 1, life: 1.2, auto: true, noise: 220, ecd: [0.55, 0.95], range: 165, drop: [3, 8], snd: 'shot', len: 9 },
  tt:      { gun: true, cd: 0.24, mag: 8,  spread: 0.018, speed: 560, pellets: 1, life: 1.3, auto: true, noise: 260, ecd: [0.6, 1.0], range: 180, drop: [3, 8], snd: 'tt', len: 10, kick: 3 },
  aps:     { gun: true, cd: 0.065, mag: 20, spread: 0.075, speed: 470, pellets: 1, life: 1.1, auto: true, noise: 240, ecd: [0.07, 0.09], burst: [3, 5], pause: [0.7, 1.2], range: 150, drop: [6, 16], snd: 'shot', len: 11 },
  zipgun:  { gun: true, cd: 0.55, mag: 2,  spread: 0.12, speed: 420, pellets: 1, life: 1.0, noise: 260, ecd: [1.1, 1.7], range: 130, drop: [1, 2], snd: 'zip', len: 10 },
  shotgun: { gun: true, cd: 0.7,  mag: 2,  spread: 0.22, speed: 420, pellets: 7, life: 0.24, noise: 280, ecd: [0.9, 1.3], range: 85, drop: [2, 2], snd: 'shotgun', kick: 4, len: 13 },
  aksu:    { gun: true, cd: 0.075, mag: 30, spread: 0.085, speed: 500, pellets: 1, life: 1.0, auto: true, noise: 290, ecd: [0.08, 0.1], burst: [4, 8], pause: [0.6, 1.0], range: 150, drop: [8, 20], snd: 'ak', len: 12 },
  ak47:    { gun: true, cd: 0.1,  mag: 30, spread: 0.055, speed: 540, pellets: 1, life: 1.25, auto: true, noise: 310, ecd: [0.1, 0.12], burst: [3, 6], pause: [0.6, 1.1], range: 185, drop: [8, 20], snd: 'ak47', len: 15, kick: 2.8 },
  ak74:    { gun: true, cd: 0.09, mag: 30, spread: 0.04, speed: 590, pellets: 1, life: 1.3, auto: true, noise: 300, ecd: [0.09, 0.11], burst: [3, 6], pause: [0.6, 1.1], range: 195, drop: [8, 20], snd: 'ak', len: 15 },
  rifle:   { gun: true, cd: 0.45, mag: 10, spread: 0.01, speed: 720, pellets: 1, life: 1.4, noise: 300, ecd: [1.0, 1.5], range: 210, drop: [3, 8], snd: 'rifle', kick: 3, len: 16 },
  ray:     { gun: true, cd: 0.35, mag: 12, spread: 0.02, speed: 300, pellets: 1, life: 1.6, auto: true, noise: 160, ecd: [0.8, 1.3], range: 170, drop: [4, 10], snd: 'ray', len: 11, col: '#70ff90' },
  grenade: { throwable: true, cd: 0.6, mag: 3, drop: [1, 2] },
  molotov: { throwable: true, cd: 0.6, mag: 3, drop: [1, 2] },
};
WEAP.pistol = WEAP.pm; WEAP.ak = WEAP.ak47;   // old names (saves)
const WNAME = { knife: 'KNIFE', pipe: 'PIPE', bat: 'BAT', cleaver: 'CLEAVER', baton: 'BATON', claw: 'BARE HANDS', pm: 'PM', pistol: 'PM', tt: 'TT', aps: 'STECHKIN', zipgun: 'ZIP GUN', shotgun: 'SAWN-OFF',
  aksu: 'AKS-74U', ak: 'AK-47', ak47: 'AK-47', ak74: 'AK-74', rifle: 'RIFLE', ray: 'RAY GUN', grenade: 'GRENADE', molotov: 'MOLOTOV', none: 'FISTS' };
const ANIMALS = { cow: { r: 7, speed: 20 }, dog: { r: 3.5, speed: 45 }, cat: { r: 3, speed: 40 }, chicken: { r: 2.5, speed: 32 } };

// ---------------------------------------------------------------- state
let L = null, levelIdx = 0, sectionIdx = 0;
let map = null, block = null, mw = 0, mh = 0, levelCanvas = null, decal = null, dctx = null;
let liveProps = [], propGrid = null;
let player = null, enemies = [], npcs = [], items = [], bullets = [], particles = [], corpses = [], lights = [], tempLights = [], emitters = [], triggers = [], throws = [], fires = [];
const cam = { x: 0, y: 0 }, view = { x: 0, y: 0 };
let shake = 0, hitstop = 0, time = 0, fadeIn = 0, redFlash = 0;
let score = 0, combo = 0, comboTimer = 0, note = '', noteTimer = 0;
let phase = 'title', phaseTimer = 0, flow = null, flowTimer = 0, pending = null, zoneIdx = -1, tiedDone = false, cleared = false;
let sectionStart = { score: 0, weapon: 'knife', ammo: 0 };
let clickQ = false, rightQ = false, swapQ = false, bashQ = false;

const solid = (tx, ty) => tx < 0 || ty < 0 || tx >= mw || ty >= mh || map[ty][tx] === '#' || block[tx + ty * mw] > 0;
const opaque = (tx, ty) => tx < 0 || ty < 0 || tx >= mw || ty >= mh || map[ty][tx] === '#' || block[tx + ty * mw] === 2;
const isWall = (tx, ty) => tx < 0 || ty < 0 || tx >= mw || ty >= mh || map[ty][tx] === '#';
const solidAt = (x, y) => solid(Math.floor(x / T), Math.floor(y / T));
const opaqueAt = (x, y) => opaque(Math.floor(x / T), Math.floor(y / T));

function loadSection(li, si, carry) {
  const def = LEVELS[li], b = def.build(si);
  AudioSys.setSong(def.music || 0);
  L = b; levelIdx = li; sectionIdx = si; mw = b.w; mh = b.h; map = b.g;
  block = new Uint8Array(mw * mh);
  for (const p of b.props) { const P = PROPS[p.type]; if (P.block) for (let j = p.y; j < p.y + P.h; j++) for (let i = p.x; i < p.x + P.w; i++) block[i + j * mw] = Math.max(block[i + j * mw], P.block); }
  liveProps = b.props.map(p => Object.assign({ hits: 0, broken: false }, p));
  propGrid = new Int32Array(mw * mh).fill(-1);
  liveProps.forEach((p, k) => { const P = PROPS[p.type]; if (P.block) for (let j = p.y; j < p.y + P.h; j++) for (let i = p.x; i < p.x + P.w; i++) propGrid[i + j * mw] = k; });
  // drop any enemy the player could never reach (the exit needs everyone dead)
  const reach = new Uint8Array(mw * mh), q = [Math.floor(b.start.x / T) + Math.floor(b.start.y / T) * mw]; reach[q[0]] = 1;
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % mw, y = (i / mw) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!solid(nx, ny) && !reach[nx + ny * mw]) { reach[nx + ny * mw] = 1; q.push(nx + ny * mw); } }
  }
  enemies = b.enemies.filter(s => reach[Math.floor(s.x / T) + Math.floor(s.y / T) * mw]).map(mkEnemy);
  npcs = b.npcs.map(mkNpc);
  items = []; bullets = []; particles = []; corpses = []; tempLights = []; throws = []; fires = [];
  lights = b.lights.map(l => Object.assign({ cur: l.i, ft: 0, on: true }, l));
  emitters = b.emitters.map(e => Object.assign({ t: Math.random() * 3 }, e));
  triggers = b.triggers;
  const tied = !!b.start.tied && !tiedDone;
  player = { x: b.start.x, y: b.start.y, r: 4.5, ang: b.start.ang || 0, weapon: carry.weapon, ammo: carry.ammo,
    alive: true, cd: 0, swing: 0, walk: 0, flash: 0, tied, cuts: 0 };
  sectionStart = { score, weapon: carry.weapon, ammo: carry.ammo };
  buildLevelCanvas();
  decal = document.createElement('canvas'); decal.width = mw * T; decal.height = mh * T; dctx = decal.getContext('2d');
  cam.x = player.x; cam.y = player.y;
  clickQ = rightQ = swapQ = bashQ = false;
  phase = 'play'; phaseTimer = 0; combo = 0; comboTimer = 0; flow = null; flowTimer = 0; zoneIdx = -1; fadeIn = 0.35; cleared = false;
  hideMsg();
  if (si === 0) banner(def.name, b.zones ? def.sub : `${b.label} · ${def.sub}`); else banner(b.label, '');
  if (saveOn) writeSave(li, si, carry);
}

function mkEnemy(s) {
  const et = ETYPES[s.kind] || ETYPES.thug;
  const a = s.ang ?? Math.floor(Math.random() * 4) * Math.PI / 2;
  const weapon = s.weapon !== undefined && s.weapon !== null ? s.weapon : et.weapons[Math.random() * et.weapons.length | 0];
  const seed = Math.random() * 1e6 | 0;
  return { kind: s.kind, pal: lookFor(s.kind, seed), sense: !!et.sense, magma: !!et.magma, mud: !!et.mud, fireproof: !!et.fireproof, faction: et.faction, dog: !!et.dog, hp: et.hp || 1, scale: et.scale || 1, speed: et.speed || 84,
    x: s.x, y: s.y, r: et.r || 4.5, ang: a, look: a, weapon, ammo: et.ammo || 0, alive: true, state: 'idle', cd: 0, react: 0, down: 0, stun: 0,
    swing: 0, windup: 0, walk: 0, flash: 0, seed: Math.random() * 10, pid: Math.random() * 997 | 0, flank: Math.random() < 0.5 ? 1 : -1, scan: Math.random() * 0.3, target: null, burst: 0,
    patrol: s.patrol ? { ax: s.x, ay: s.y, bx: s.patrol.x, by: s.patrol.y, toB: true, t: 0 } : null };
}
function mkNpc(s) {
  const an = ANIMALS[s.kind];
  return { kind: s.kind, human: !an, pal: PAL[s.kind] || PAL.buyer, x: s.x, y: s.y, r: an ? an.r : 4.5,
    speed: an ? an.speed : 28, ang: s.ang ?? Math.random() * TAU, baseAng: s.ang ?? 0, role: s.role || 'wander', act: s.act || null, ft: Math.random(),
    state: 'calm', t: Math.random() * 2, alive: true, walk: 0, homeX: s.x, homeY: s.y, wr: (s.wr || 3) * T, moving: false, fx: 0, fy: 0 };
}
const mkItem = (type, x, y, ammo) => ({ type, x, y, ammo, vx: 0, vy: 0, rot: Math.random() * TAU, spin: 0, flying: false, t: 0 });

// ---------------------------------------------------------------- level art
function buildLevelCanvas() {
  const c = document.createElement('canvas'); c.width = mw * T; c.height = mh * T;
  const g = c.getContext('2d');
  const rnd = mkRng(levelIdx * 9973 + sectionIdx * 101 + 7);
  const px = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const isT = (x, y, t) => x >= 0 && y >= 0 && x < mw && y < mh && map[y][x] === t;
  const sp = (X, Y, n, cols) => { for (let k = 0; k < n; k++) px(X + (rnd() * T | 0), Y + (rnd() * T | 0), cols[rnd() * cols.length | 0]); };
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    const t = map[y][x], X = x * T, Y = y * T;
    if (t === '.') {
      px(X, Y, ((x + y) & 1) ? C.lino1 : C.lino2, T, T); px(X, Y, C.linoLine, T, 1); px(X, Y, C.linoLine, 1, T); sp(X, Y, 5, [C.linoSpeck]);
    } else if (t === ',') {
      px(X, Y, C.conc1, T, T); sp(X, Y, 12, [C.conc2, C.conc3]);
      if (rnd() < 0.15) { let cx = X + rnd() * T | 0, cy = Y + rnd() * T | 0;
        for (let k = 0; k < 7; k++) { px(cx, cy, C.crack); cx = clamp(cx + (rnd() < 0.5 ? 1 : 0), X, X + T - 1); cy = clamp(cy + (rnd() < 0.5 ? 1 : -1), Y, Y + T - 1); } }
    } else if (t === ':') {
      px(X, Y, C.carp1, T, T);
      for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) { const m = Math.abs(u - 7.5) + Math.abs(v - 7.5); if (m > 5.5 && m < 6.6) px(X + u, Y + v, C.carpPat); else if (m < 2) px(X + u, Y + v, C.carpDark); }
      if (!isT(x - 1, y, ':')) px(X, Y, C.carpEdge, 2, T); if (!isT(x + 1, y, ':')) px(X + T - 2, Y, C.carpEdge, 2, T);
      if (!isT(x, y - 1, ':')) px(X, Y, C.carpEdge, T, 2); if (!isT(x, y + 1, ':')) px(X, Y + T - 2, C.carpEdge, T, 2);
    } else if (t === '=') {
      for (let r = 0; r < 4; r++) { px(X, Y + r * 4, (r + x) % 2 ? C.park1 : C.park2, T, 4); px(X, Y + r * 4 + 3, C.parkLine, T, 1); px(X + ((r * 5 + x * 3) % 16), Y + r * 4, C.parkLine, 1, 3); }
    } else if (t === ';') {
      px(X, Y, C.tile1, T, T); for (let k = 0; k < 16; k += 4) { px(X + k, Y, C.tileGrout, 1, T); px(X, Y + k, C.tileGrout, T, 1); } sp(X, Y, 4, ['#9a9e96', '#a89c80']);
    } else if (t === '~') {
      px(X, Y, '#55595a', T, T); for (let k = 0; k < 16; k += 4) { px(X, Y + k, '#6a6e6e', T, 1); px(X, Y + k + 3, '#3a3e3e', T, 1); } sp(X, Y, 4, ['#4a4e4e']);
    } else if (t === '%') {
      px(X, Y, C.mud1, T, T); sp(X, Y, 22, [C.mud2, C.mud3, C.mud2]);
    }
    if (t !== '#') { if (isWall(x, y - 1)) px(X, Y, 'rgba(0,0,0,0.32)', T, 3); if (isWall(x - 1, y)) px(X, Y, 'rgba(0,0,0,0.2)', 2, T); }
  }
  const isFloorPx = (x, y) => !isWall(Math.floor(x / T), Math.floor(y / T));
  for (const d of L.decor) { const f = DECOR[d.type]; if (f) f(g, d.x, d.y, mkRng(d.x * 73 + d.y * 151 + 1), isFloorPx); }
  for (const p of L.props) PROPS[p.type].draw(g, p.x * T, p.y * T, mkRng(p.x * 977 + p.y * 331 + 7), p.v);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    if (map[y][x] !== '#') continue;
    const X = x * T, Y = y * T;
    px(X, Y, C.wallTop, T, T); sp(X, Y, 6, [C.wallTop2]);
    if (!isWall(x, y + 1)) { px(X, Y + T - 5, C.wallFace, T, 5); px(X, Y + T - 5, C.wallFaceHi, T, 1); }
    if (!isWall(x - 1, y)) px(X, Y, C.wallEdge, 1, T); if (!isWall(x + 1, y)) px(X + T - 1, Y, C.wallEdge, 1, T);
    if (!isWall(x, y - 1)) px(X, Y, C.wallEdge, T, 1); if (!isWall(x, y + 1)) px(X, Y + T - 1, C.wallEdge, T, 1);
  }
  levelCanvas = c;
}

// ---------------------------------------------------------------- sprites
const spriteCache = {};
function getSprite(pal, wk) {
  const key = pal.id + wk;
  if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d'), O = 16;
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(O + x, O + y, 1, 1); };
  const line = (x0, y0, x1, y1, col) => {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { px(x0, y0, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  const arm = pal.j;
  const oneHand = () => { line(0, -5, 3, -4, arm); px(4, -4, pal.skin); line(0, 5, 4, 4, arm); px(5, 4, pal.skin); };
  const twoHand = () => { line(0, -5, 5, -1, arm); line(0, 5, 5, 1, arm); px(6, -1, pal.skin); px(6, 1, pal.skin); px(6, 0, pal.skin); };
  if (wk === 'none') { line(0, -5, 3, -4, arm); px(4, -4, pal.skin); line(0, 5, 3, 4, arm); px(4, 4, pal.skin); }
  if (wk === 'knife') { oneHand(); px(6, 4, '#4a3020'); for (let x = 7; x <= 9; x++) px(x, 4, '#d8d8e0'); }
  if (wk === 'pipe') { oneHand(); for (let x = 6; x <= 12; x++) { px(x, 4, '#8a8a80'); px(x, 3, '#a8a89c'); } }
  if (wk === 'baton') { oneHand(); for (let x = 6; x <= 11; x++) px(x, 4, '#151515'); px(7, 5, '#151515'); }
  if (wk === 'grenade') { oneHand(); px(6, 4, '#3a5a2a'); px(7, 4, '#3a5a2a'); px(6, 5, '#2a4a1a'); px(7, 3, '#999'); }
  if (wk === 'molotov') { oneHand(); for (let x = 6; x <= 8; x++) px(x, 4, '#3a6a3a'); px(9, 4, '#ff8a20'); px(10, 4, '#ffd040'); }
  const barrel = (x0, x1, col, y = 0) => { for (let x = x0; x <= x1; x++) px(x, y, col); };
  if (wk === 'pm' || wk === 'pistol') { twoHand(); barrel(7, 9, '#222226'); px(7, -1, '#3a3a40'); }
  if (wk === 'tt') { twoHand(); barrel(7, 10, '#1a1a1c'); px(7, -1, '#4a4a50'); px(8, -1, '#4a4a50'); }
  if (wk === 'aps') { twoHand(); barrel(7, 10, '#1e1e22'); px(7, 1, '#5a3a20'); px(6, 1, '#5a3a20'); px(9, -1, '#3a3a40'); }
  if (wk === 'ray') { twoHand(); barrel(7, 10, '#8a9aa0'); px(11, 0, '#70ff90'); px(8, -1, '#c0d0d8'); px(8, 1, '#c0d0d8'); }
  if (wk === 'zipgun') { twoHand(); barrel(7, 10, '#6a6a60'); px(8, 0, '#c8b060'); px(7, 1, '#5a3a20'); }
  if (wk === 'shotgun') { twoHand(); barrel(5, 8, '#5a3a20'); barrel(9, 12, '#2a2a2a'); barrel(9, 12, '#3a3a3a', -1); }
  if (wk === 'aksu') { twoHand(); barrel(5, 11, '#1c1c1c'); px(12, 0, '#3a3a3a'); px(8, 1, '#7a4a20'); px(8, 2, '#7a4a20'); px(4, 0, '#2a2a2a'); }
  if (wk === 'ak' || wk === 'ak47') { twoHand(); barrel(5, 14, '#1c1c1c'); px(9, 1, '#2a2a2a'); px(9, 2, '#2a2a2a'); px(10, 2, '#2a2a2a'); barrel(3, 5, '#7a4820'); barrel(10, 12, '#7a4820', -1); }
  if (wk === 'ak74') { twoHand(); barrel(5, 15, '#1c1c1c'); px(9, 1, '#8a4a1a'); px(9, 2, '#8a4a1a'); px(10, 2, '#8a4a1a'); barrel(3, 5, '#5a3418'); px(15, -1, '#2a2a2a'); }
  if (wk === 'rifle') { twoHand(); barrel(4, 11, '#6a4020'); barrel(12, 15, '#2a2a2a'); px(9, -1, '#222'); }
  if (wk === 'bat') { oneHand(); barrel(6, 13, '#a07040', 4); barrel(10, 13, '#b88050', 3); }
  if (wk === 'cleaver') { oneHand(); px(6, 4, '#4a3020'); barrel(7, 10, '#c8c8d0', 4); barrel(7, 10, '#e0e0e8', 3); px(10, 5, '#8a1010'); }
  if (wk === 'claw') { line(0, -5, 4, -4, arm); line(0, 5, 4, 4, arm); px(5, -4, pal.claw || pal.skin); px(5, 4, pal.claw || pal.skin); px(6, -4, pal.claw || pal.skin); px(6, 4, pal.claw || pal.skin); }
  if (wk.startsWith('dead')) {   // lying flat, full length: legs toward -x, head flung toward +x
    const v = +wk[4] || 0, legs = pal.legs || '#1d1d22', shoe = '#0c0c0e';
    const L = [[[-2, -4], [2, 3]], [[-2, -1], [2, 5]], [[-2, -5], [2, 0]]][v];
    for (const [y0, dy] of L) { line(-3, y0, -11, y0 + dy, legs); line(-3, y0 + 1, -11, y0 + dy + 1, legs); px(-12, y0 + dy, shoe); px(-12, y0 + dy + 1, shoe); }
    const A = [[[2, -3, 5, -9], [2, 3, 9, 7]], [[2, -3, -1, -8], [2, 3, 7, 8]], [[2, -3, 9, -6], [1, 3, -4, 5]]][v];
    for (const [x0, y0, x1, y1] of A) { line(x0, y0, x1, y1, arm); line(x0 + 1, y0, x1 + 1, y1, pal.s); px(x1 + (x1 > x0 ? 1 : -1), y1, pal.skin); }
    const inT = (x, y) => ((x - 1) / 5.2) ** 2 + (y / 3.8) ** 2 <= 1;
    for (let y = -4; y <= 4; y++) for (let x = -5; x <= 7; x++) {
      if (!inT(x, y)) continue;
      const edge = !inT(x - 1, y) || !inT(x + 1, y) || !inT(x, y - 1) || !inT(x, y + 1);
      px(x, y, edge ? pal.s : pal.j);
    }
    if (pal.stripe) for (let x = -3; x <= 5; x++) px(x, 0, pal.stripe);
    const hy = v === 1 ? 1 : v === 2 ? -1 : 0;
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 6.5) px(9 + x, hy + y, pal.hair);
    if (!pal.hat) { px(10, hy - 1, pal.skin); px(10, hy, pal.skin); px(11, hy, pal.skin); px(9, hy + 1, pal.skin); }
    else { px(12, hy, pal.visor || '#222'); px(12, hy - 1, pal.visor || '#222'); }
    if (pal.cap) px(9, hy, pal.cap);
    return (spriteCache[key] = c);
  }
  if (wk === 'tied') { line(0, -5, -4, -2, arm); px(-5, -1, pal.skin); line(0, 5, -4, 2, arm); px(-5, 1, pal.skin); }
  const inBody = (x, y) => ((x + 1) / 2.7) ** 2 + (y / 6.4) ** 2 <= 1;
  for (let y = -7; y <= 7; y++) for (let x = -5; x <= 3; x++) {
    if (!inBody(x, y)) continue;
    const edge = !inBody(x - 1, y) || !inBody(x + 1, y) || !inBody(x, y - 1) || !inBody(x, y + 1);
    px(x, y, edge ? pal.s : pal.j);
  }
  if (pal.stripe) { px(-1, -5, pal.stripe); px(-1, -4, pal.stripe); px(-1, 4, pal.stripe); px(-1, 5, pal.stripe); }
  if (pal.tel) for (let y = -6; y <= 6; y += 2) for (let x = -4; x <= 2; x++) if (inBody(x, y) && inBody(x, y + 1)) px(x, y, '#e8e8f0');
  if (pal.braces) { line(-4, -3, 2, -3, pal.braces); line(-4, 3, 2, 3, pal.braces); }
  if (pal.apron) { for (let y = -4; y <= 4; y++) { px(2, y, '#f0ece4'); px(3, y, '#e8e4dc'); } for (const [x, y] of [[2, -2], [3, 1], [2, 3], [3, -3], [2, 0]]) px(x, y, '#9a1010'); }
  if (pal.chain) for (const y of [-2, -1, 1, 2]) px(3, y, '#e8c020');
  if (pal.glow) for (const [x, y] of [[-3, -3], [-1, 2], [0, -5], [-2, 4], [1, -1]]) px(x, y, '#ff9a30');
  const hd = pal.head || 'hair', H = (x, y, c) => px(x + 1, y, c);
  const ball = (r2, col, face) => { for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= r2) H(x, y, face && x >= 2 && Math.abs(y) <= 1 ? face : col); };
  if (hd === 'hair') ball(7.5, pal.hair, pal.hat ? null : pal.skin);
  else if (hd === 'bald') { ball(7.5, pal.skin); H(-1, -1, shade(pal.skin, 25)); H(-2, 0, shade(pal.skin, -20)); }
  else if (hd === 'beanie') { ball(7.5, pal.hair, pal.skin); for (let y = -3; y <= 3; y++) if (y * y <= 6) { H(-1, y, pal.capc || '#2a2a6a'); H(-2, y, pal.capc || '#2a2a6a'); H(0, y, pal.capc || '#2a2a6a'); } H(-2, 0, '#e8e8e8'); }
  else if (hd === 'kepka') { ball(7.5, pal.capc || '#3a3a44', pal.skin); H(3, -1, pal.capc || '#3a3a44'); H(4, -1, shade(pal.capc || '#3a3a44', -20)); H(4, 0, shade(pal.capc || '#3a3a44', -20)); H(4, 1, shade(pal.capc || '#3a3a44', -20)); }
  else if (hd === 'ushanka') { ball(7.5, '#5a4a3a', pal.skin); for (const y of [-4, 4]) { H(0, y, '#6a5a48'); H(1, y, '#6a5a48'); } H(-2, -1, '#7a6a58'); }
  else if (hd === 'beret') { ball(7.5, pal.hair, pal.skin); for (let y = -3; y <= 2; y++) { H(-1, y, '#3a6ac0'); H(-2, y, '#3a6ac0'); H(0, y - 1 > -3 ? y : y, '#3a6ac0'); } }
  else if (hd === 'cop') ball(7.5, pal.hair, pal.skin);
  else if (hd === 'helmet') { ball(8.5, '#3a463a'); for (let y = -1; y <= 1; y++) H(3, y, '#0c0c0c'); }
  else if (hd === 'cabbage') { ball(9.5, '#6aa040'); for (const [x, y] of [[-2, -2], [0, 2], [1, -2], [-1, 0], [2, 1]]) H(x, y, '#9ad060'); H(3, -1, '#2a3a10'); H(3, 1, '#2a3a10'); }
  else if (hd === 'dog') { ball(7.5, pal.hair); H(3, -1, pal.hair); H(3, 0, pal.hair); H(3, 1, pal.hair); H(4, 0, pal.hair); H(5, 0, '#111'); H(-2, -4, shade(pal.hair, -30)); H(-1, -4, shade(pal.hair, -30)); H(-2, 4, shade(pal.hair, -30)); H(-1, 4, shade(pal.hair, -30)); H(2, -2, '#ffe040'); H(2, 2, '#ffe040'); }
  else if (hd === 'beak') { ball(7.5, pal.hair); H(3, 0, '#e8b020'); H(4, 0, '#e8b020'); H(5, 0, '#c89010'); H(3, -1, '#e8b020'); H(1, -2, '#111'); H(1, 2, '#111'); H(-3, 0, '#c02020'); H(-4, 0, '#c02020'); }
  else if (hd === 'horns') { ball(7.5, pal.hair); H(3, -1, '#5a3a2a'); H(3, 1, '#5a3a2a'); H(4, 0, '#d8a0a0'); for (const sy of [-1, 1]) { H(0, 4 * sy, '#e8e0c8'); H(1, 5 * sy, '#e8e0c8'); H(2, 5 * sy, '#e8e0c8'); H(3, 4 * sy, '#c8c0a8'); } H(2, -2, '#c02020'); H(2, 2, '#c02020'); }
  else if (hd === 'mud') { ball(9.5, '#4a3a28'); for (const [x, y] of [[-2, -2], [1, 2], [0, -1], [-3, 1]]) H(x, y, '#5e4a32'); H(2, -1, '#d8c040'); H(2, 1, '#d8c040'); }
  else if (hd === 'tv') { for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) H(x, y, '#3a2a20'); for (let y = -2; y <= 2; y++) for (let x = 0; x <= 2; x++) H(x, y, (x + y) % 2 ? '#7ab0d0' : '#a8d8f0'); H(-3, -3, '#888'); H(-4, -4, '#aaa'); H(-3, 3, '#888'); H(-4, 4, '#aaa'); }
  else if (hd === 'magma') { ball(7.5, '#2a0a04'); for (const [x, y] of [[-2, -1], [0, 1], [1, -2], [-1, 2], [2, 0], [0, -1]]) H(x, y, '#ff8a20'); H(2, -1, '#fff080'); H(2, 1, '#fff080'); }
  else if (hd === 'alien') { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 3; x++) if ((x / 4) ** 2 + (y / 4.2) ** 2 <= 1) H(x, y, pal.skin); H(2, -2, '#0a0a0a'); H(2, -1, '#0a0a0a'); H(1, -2, '#0a0a0a'); H(2, 2, '#0a0a0a'); H(2, 1, '#0a0a0a'); H(1, 2, '#0a0a0a'); }
  if (pal.shades) { H(3, -1, '#0a0a0a'); H(3, 1, '#0a0a0a'); H(3, 0, '#2a2a2a'); }
  if (pal.beard) { H(3, 0, '#6a6a6a'); H(3, -1, '#5a5a5a'); H(3, 1, '#5a5a5a'); }
  if (pal.cap) { for (let y = -2; y <= 2; y++) px(4, y, '#151a22'); px(-2, 0, pal.cap); px(1, -3, pal.cap); px(1, 3, pal.cap); }
  if (pal.hat) { for (let y = -1; y <= 1; y++) px(4, y, pal.visor); if (pal.hatDot) px(1, 0, pal.hatDot); }
  return (spriteCache[key] = c);
}
const animalCache = {};
function animalSprite(kind) {
  if (animalCache[kind]) return animalCache[kind];
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (kind === 'cow') {
    c.width = 28; c.height = 18;
    for (let y = 0; y < 18; y++) for (let x = 0; x < 24; x++) { const d = ((x - 12) / 9.5) ** 2 + ((y - 9) / 6.2) ** 2; if (d <= 1) R(x, y, 1, 1, d > 0.8 ? '#b8b2a8' : '#e6e2da'); }
    for (const [x, y, r] of [[9, 6, 2], [14, 11, 2], [6, 11, 1], [16, 6, 1], [11, 9, 1]]) R(x - r, y - r, r * 2, r * 2, '#1e1e1e');
    R(20, 6, 5, 6, '#e6e2da'); R(25, 7, 2, 4, '#d8a0a0'); R(20, 4, 1, 2, '#d8d0a8'); R(20, 12, 1, 2, '#d8d0a8'); R(19, 4, 1, 1, '#c8c2b8'); R(19, 13, 1, 1, '#c8c2b8'); R(0, 8, 3, 1, '#1e1e1e');
  } else if (kind === 'dog' || kind === 'rott') {
    const b = kind === 'rott' ? '#1c1614' : '#8a5a30', d = kind === 'rott' ? '#8a5a2a' : '#6a4020';
    c.width = 16; c.height = 10;
    R(3, 3, 8, 4, b); R(3, 3, 8, 1, d); R(11, 3, 3, 4, b); R(13, 4, 2, 2, d); R(15, 4, 1, 2, '#111'); R(11, 2, 1, 1, d); R(11, 7, 1, 1, d); R(0, 4, 3, 1, b);
  } else if (kind === 'cat') {
    c.width = 14; c.height = 8;
    R(3, 2, 6, 3, '#8a8a8a'); for (const x of [4, 6, 8]) R(x, 2, 1, 3, '#6a6a6a'); R(9, 2, 3, 3, '#8a8a8a'); R(10, 1, 1, 1, '#777'); R(10, 5, 1, 1, '#777'); R(0, 1, 3, 1, '#777'); R(0, 2, 1, 1, '#777');
  } else {
    c.width = 8; c.height = 8;
    R(1, 2, 4, 4, '#f0f0e8'); R(2, 1, 2, 6, '#f0f0e8'); R(5, 3, 1, 1, '#d02020'); R(6, 4, 1, 1, '#e8c020'); R(0, 3, 1, 2, '#d8d8d0');
  }
  return (animalCache[kind] = c);
}

// ---------------------------------------------------------------- input
const keys = {}; const mouse = { x: W / 2, y: H / 2, down: false };
// ---------------------------------------------------------------- Esc menu
let paused = false, pauseSel = 0;
const PAUSE_ITEMS = [
  ['RESUME', () => setPause(false)],
  ['RESTART', () => { setPause(false); restart(); }],
  [() => 'MUSIC: ' + (AudioSys.musicOn ? 'ON' : 'OFF'), () => { AudioSys.toggleMusic(); drawPause(); }],
  ['MAIN MENU', () => { setPause(false); toTitle(); }],
];
function drawPause() {
  const m = $('pmenu'); m.innerHTML = '';
  PAUSE_ITEMS.forEach(([t], i) => { const d = document.createElement('div'); d.textContent = typeof t === 'function' ? t() : t; if (i === pauseSel) d.className = 'sel'; m.appendChild(d); });
}
function setPause(on) {
  if (on && (phase === 'title' || phase === 'trans')) return;
  paused = on; pauseSel = 0; $('pause').classList.toggle('on', on);
  for (const k in keys) keys[k] = false; mouse.down = false; clickQ = rightQ = swapQ = bashQ = false;
  if (on) drawPause();
}
function pauseHit(e) {
  const els = $('pmenu').children;
  for (let i = 0; i < els.length; i++) { const r = els[i].getBoundingClientRect(); if (e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4 && e.clientX >= r.left - 30 && e.clientX <= r.right + 30) return i; }
  return -1;
}
function toTitle() {
  phase = 'title'; hideMsg(); $('banner').classList.remove('on');
  $('title').style.display = ''; buildMenu();
}

addEventListener('keydown', e => {
  if (phase === 'title') { if (!e.repeat) titleKey(e); return; }
  if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) setPause(!paused); return; }
  if (paused) {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') { pauseSel = (pauseSel + PAUSE_ITEMS.length - 1) % PAUSE_ITEMS.length; drawPause(); }
    if (e.code === 'KeyS' || e.code === 'ArrowDown') { pauseSel = (pauseSel + 1) % PAUSE_ITEMS.length; drawPause(); }
    if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); PAUSE_ITEMS[pauseSel][1](); }
    return;
  }
  keys[e.code] = true;
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'KeyR') restart();
  if (e.code === 'KeyM') AudioSys.toggleMusic();
  if (e.code === 'KeyE') swapQ = true;
  if (e.code === 'KeyF') bashQ = true;
  if (e.code === 'Space' && player && player.tied) clickQ = true;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('mousemove', e => {
  if (paused) { const i = pauseHit(e); if (i >= 0 && i !== pauseSel) { pauseSel = i; drawPause(); } }
  if (phase === 'title') { const go = menuHit(e), it = titleItems(), i = it.findIndex(el => el.dataset.go === go); if (i >= 0 && i !== titleSel) { titleSel = i; markTitleSel(); } }
  const r = cvs.getBoundingClientRect();
  mouse.x = clamp((e.clientX - r.left) / r.width * W, 0, W - 1);
  mouse.y = clamp((e.clientY - r.top) / r.height * H, 0, H - 1);
});
addEventListener('mousedown', e => {
  AudioSys.init();
  if (paused) { const i = pauseHit(e); if (i >= 0 && e.button === 0) PAUSE_ITEMS[i][1](); return; }
  if (phase === 'title') { titleClick(e); return; }
  if (e.button === 0) { mouse.down = true; clickQ = true; }
  if (e.button === 2) rightQ = true;
});
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; if (phase === 'play' && !paused) setPause(true); });

// ---------------------------------------------------------------- save (localStorage)
const SAVE_KEY = 'podezd.save.v1';
let saveOn = false;
function readSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || null; } catch (e) { return null; } }
function writeSave(li, si, carry) {
  try {
    const old = readSave() || {};
    localStorage.setItem(SAVE_KEY, JSON.stringify({ li, si, weapon: carry.weapon || 'knife', ammo: carry.ammo || 0, unlocked: Math.max(old.unlocked || 0, li) }));
  } catch (e) { /* private mode etc. */ }
}
function sectionLabel(li, si) { return li === 0 ? `${9 - si}. sprat` : LEVELS[li].build(si).label; }
// title menu: CONTINUE (if there's progress) + every level reached so far
let resetArmed = false;
function buildMenu() {
  const sv = readSave(), m = $('menu'); m.innerHTML = '';
  const add = (cls, text, go) => { const d = document.createElement('div'); d.className = cls; d.textContent = text; if (go) d.dataset.go = go; m.appendChild(d); return d; };
  const hasCont = sv && (sv.li > 0 || sv.si > 0);
  if (hasCont) add('go', `▶ CONTINUE · ${LEVELS[sv.li].name} · ${sectionLabel(sv.li, sv.si)}`, 'c');
  add(hasCont ? 'lv hot' : 'go', '▶ NEW GAME', 'L0');
  const row = add('lv sel', 'LEVEL: ');
  LEVELS.forEach((L, i) => {
    const open = i === 0 || (sv && sv.unlocked >= i);
    const sp = document.createElement('span'); sp.className = open ? 'hot' : 'locked'; sp.textContent = `${i + 1}. ${L.name}`;
    if (open) sp.dataset.go = 'L' + i;
    if (i) row.appendChild(document.createTextNode('  ·  '));
    row.appendChild(sp);
  });
  if (sv) add('lv reset', resetArmed ? 'RESET PROGRESS? AGAIN TO CONFIRM' : 'RESET PROGRESS', 'R');
  markTitleSel();
}
let titleSel = 0;
const titleItems = () => [...$('menu').querySelectorAll('[data-go]')];
function markTitleSel() {
  const it = titleItems(); titleSel = Math.max(0, Math.min(titleSel, it.length - 1));
  it.forEach((el, i) => el.classList.toggle('cur', i === titleSel));
}
function titleGo(go) {
  if (go === 'R') {
    if (!resetArmed) { resetArmed = true; buildMenu(); return; }
    try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
    resetArmed = false; titleSel = 0; buildMenu(); return;
  }
  if (resetArmed) { resetArmed = false; buildMenu(); }
  if (go) startGame(go);
}
function titleKey(e) {
  const it = titleItems(), n = it.length;
  if (e.code === 'KeyW' || e.code === 'ArrowUp' || e.code === 'ArrowLeft' || e.code === 'KeyA') { titleSel = (titleSel + n - 1) % n; markTitleSel(); }
  else if (e.code === 'KeyS' || e.code === 'ArrowDown' || e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Tab') { e.preventDefault(); titleSel = (titleSel + 1) % n; markTitleSel(); }
  else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); AudioSys.init(); titleGo(it[titleSel] && it[titleSel].dataset.go); }
  else if (e.code === 'KeyN') { AudioSys.init(); titleGo('L0'); }
  else if (e.code === 'KeyC' && readSave()) { AudioSys.init(); const sv = readSave(); titleGo(sv.li > 0 || sv.si > 0 ? 'c' : 'L0'); }
}
function menuHit(e) {
  for (const el of $('menu').querySelectorAll('[data-go]')) {
    const r = el.getBoundingClientRect();
    if (e.clientX >= r.left - 6 && e.clientX <= r.right + 6 && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4) return el.dataset.go;
  }
  return null;
}
function titleClick(e) {
  const go = menuHit(e);
  if (go) { titleGo(go); return; }
  if (!readSave()) startGame('L0');   // first time ever: click anywhere starts
}
function startGame(go) {
  const sv = readSave();
  if (!go) go = sv && (sv.li > 0 || sv.si > 0) ? 'c' : 'L0';
  $('title').style.display = 'none';
  AudioSys.startMusic();
  score = 0; saveOn = true;
  if (go === 'c' && sv) { tiedDone = true; loadSection(sv.li, sv.si, { weapon: sv.weapon, ammo: sv.ammo }); }
  else { const li = +go.slice(1) || 0; tiedDone = li > 0; loadSection(li, 0, { weapon: 'knife', ammo: 0 }); }
}
function restart() {
  if (phase === 'title' || phase === 'trans') return;
  if (phase === 'end') { score = 0; tiedDone = false; loadSection(0, 0, { weapon: 'knife', ammo: 0 }); return; }
  score = sectionStart.score; loadSection(levelIdx, sectionIdx, sectionStart);
}
function transition(fn) { if (phase === 'trans') return; phase = 'trans'; phaseTimer = 0; pending = fn; }

// ---------------------------------------------------------------- physics helpers
function hitsWall(x, y, r) {
  const x0 = Math.floor((x - r) / T), x1 = Math.floor((x + r) / T), y0 = Math.floor((y - r) / T), y1 = Math.floor((y + r) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!solid(tx, ty)) continue;
    const nx = clamp(x, tx * T, tx * T + T), ny = clamp(y, ty * T, ty * T + T);
    if ((x - nx) ** 2 + (y - ny) ** 2 < r * r) return true;
  }
  return false;
}
function moveActor(a, dx, dy) {
  if (a.act && hitsWall(a.x, a.y, a.r)) { a.x += dx; a.y += dy; return; }   // getting up off a toilet / chair
  const guard = a !== player && fires.length > 0;
  if (dx) { const d0 = guard ? fireDanger(a.x, a.y) : 0; a.x += dx; if (hitsWall(a.x, a.y, a.r) || (guard && fireDanger(a.x, a.y) > d0 + 1e-3)) a.x -= dx; }
  if (dy) { const d0 = guard ? fireDanger(a.x, a.y) : 0; a.y += dy; if (hitsWall(a.x, a.y, a.r) || (guard && fireDanger(a.x, a.y) > d0 + 1e-3)) a.y -= dy; }
}
// how deep (px) a point is inside a fire's danger zone (full radius + pad)
function fireDanger(x, y, pad = 9) {
  let m = 0;
  for (const f of fires) { const d = f.R + pad - dist(x, y, f.x, f.y); if (d > m) m = d; }
  return m;
}
function fleeFire(a, s) {
  let best = null, bd = 1e9;
  for (const f of fires) { const d = dist(a.x, a.y, f.x, f.y) - f.R; if (d < bd) { bd = d; best = f; } }
  if (!best) return;
  const an = Math.atan2(a.y - best.y, a.x - best.x);
  if (!tryMove(a, an, s) && !tryMove(a, an + 0.9, s) && !tryMove(a, an - 0.9, s)) tryMove(a, an + Math.PI / 2 * (a.flank || 1), s);
  a.walk += s * 0.16;
}
// is an ally standing in the line of fire between e and its target?
function allyInLine(e, tg, d, width) {
  if (d < 1) return null;
  const ux = (tg.x - e.x) / d, uy = (tg.y - e.y) / d;
  for (const o of enemies) {
    if (!o.alive || o === e || o === tg || o.faction !== e.faction) continue;
    const rx = o.x - e.x, ry = o.y - e.y, along = rx * ux + ry * uy;
    if (along <= 0 || along >= d + 4) continue;
    if (Math.abs(rx * uy - ry * ux) < width + o.r) return o;
  }
  return null;
}
function stepToward(a, tx, ty, s) {
  const an = Math.atan2(ty - a.y, tx - a.x);
  moveActor(a, Math.cos(an) * s, Math.sin(an) * s); a.walk += s * 0.16;
}
function tryMove(a, ang, s) {
  const ox = a.x, oy = a.y; moveActor(a, Math.cos(ang) * s, Math.sin(ang) * s);
  return dist(ox, oy, a.x, a.y) > s * 0.4;
}
function los(ax, ay, bx, by) {
  const n = Math.ceil(dist(ax, ay, bx, by) / 4);
  for (let i = 1; i < n; i++) if (opaqueAt(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false;
  return true;
}
function computeFlow() {
  if (!player.alive) return;
  const N = mw * mh;
  flow = new Int32Array(N).fill(-1);
  const cost = new Int32Array(N).fill(10);
  // tiles already taken by a fighter cost more, so the next one routes around instead of queueing behind
  for (const e of enemies) if (e.alive) {
    const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = tx + dx, y = ty + dy; if (x < 0 || y < 0 || x >= mw || y >= mh) continue;
      cost[x + y * mw] += dx || dy ? 6 : 30;
    }
  }
  for (const f of fires) {
    const rr = f.R + 9, x0 = Math.max(0, Math.floor((f.x - rr) / T)), x1 = Math.min(mw - 1, Math.floor((f.x + rr) / T));
    const y0 = Math.max(0, Math.floor((f.y - rr) / T)), y1 = Math.min(mh - 1, Math.floor((f.y + rr) / T));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (dist(x * T + T / 2, y * T + T / 2, f.x, f.y) < rr) cost[x + y * mw] = -1;
  }
  const sx = Math.floor(player.x / T), sy = Math.floor(player.y / T), s0 = sx + sy * mw;
  if (s0 < 0 || s0 >= N) return;
  flow[s0] = 0;
  const heap = [s0];   // binary heap keyed by flow[]
  const push = i => { heap.push(i); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (flow[heap[p]] <= flow[heap[c]]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = c * 2 + 1, r = l + 1; let m = c; if (l < heap.length && flow[heap[l]] < flow[heap[m]]) m = l; if (r < heap.length && flow[heap[r]] < flow[heap[m]]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
  const done = new Uint8Array(N);
  while (heap.length) {
    const i = pop(); if (done[i]) continue; done[i] = 1;
    const x = i % mw, y = (i / mw) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (solid(nx, ny)) continue;
      const ni = nx + ny * mw, c = cost[ni];
      if (c < 0 || done[ni]) continue;
      const v = flow[i] + c;
      if (flow[ni] < 0 || v < flow[ni]) { flow[ni] = v; push(ni); }
    }
  }
}
function followFlow(e, s) {
  if (!flow) return;
  const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T), here = flow[tx + ty * mw];
  if (Math.abs(tx - Math.floor(player.x / T)) <= 1 && Math.abs(ty - Math.floor(player.y / T)) <= 1 && los(e.x, e.y, player.x, player.y)) {
    e.ang = turnTo(e.ang, Math.atan2(player.y - e.y, player.x - e.x), 0.3);
    stepToward(e, player.x, player.y, s); return;
  }
  let best = null, bv = 1e12;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = tx + dx, ny = ty + dy;
    if (solid(nx, ny) || (dx && dy && (solid(tx + dx, ty) || solid(tx, ty + dy)))) continue;
    const v = flow[nx + ny * mw];
    if (v < 0 || (here >= 0 && v >= here)) continue;
    // personal tie-break: equally short routes get split between different enemies
    const sc = v + ((nx * 7 + ny * 13 + e.pid) % 5) * 2 + (dx && dy ? 3 : 0);
    if (sc < bv) { bv = sc; best = [nx, ny]; }
  }
  if (best) {
    const cx = best[0] * T + T / 2, cy = best[1] * T + T / 2;
    e.ang = turnTo(e.ang, Math.atan2(cy - e.y, cx - e.x), 0.3);
    stepToward(e, cx, cy, s);
  }
}
function makeNoise(x, y, r) {
  for (const e of enemies) if (e.alive && e.state === 'idle' && dist(x, y, e.x, e.y) < r) e.state = 'hunt';
}
// violence nearby: people drop what they're doing and run (a few freeze behind their counters)
function scare(x, y, r) {
  let moo = false;
  for (const n of npcs) {
    if (!n.alive || dist(x, y, n.x, n.y) > r) continue;
    if (n.role === 'act' || n.role === 'sitter' || n.role === 'idle') { n.role = 'wander'; n.wr = 4 * T; }
    if (n.human && n.role === 'seller' && n.state !== 'flee' && Math.random() < 0.25) { n.state = 'cower'; n.t = rand(4, 8); }
    else { n.state = 'flee'; n.fx = x; n.fy = y; n.t = n.human ? rand(4.5, 8) : rand(2, 4); if (n.role === 'seller') n.role = 'wander'; }
    if (n.kind === 'cow') moo = true;
  }
  if (moo) AudioSys.sfx('moo');
}

// ---------------------------------------------------------------- combat
function fireBullet(a, ang, isPlayer, w) {
  const sp = isPlayer ? w.speed : Math.min(w.speed * 0.56, 420);
  const x = a.x + Math.cos(ang) * 6, y = a.y + Math.sin(ang) * 6;
  bullets.push({ x, y, px: x, py: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, isPlayer, shooter: a, life: w.life * (isPlayer ? 1 : 1.6), col: w.col });
}
function shoot(a, wname, ang, isPlayer) {
  const w = WEAP[wname];
  for (let k = 0; k < w.pellets; k++) fireBullet(a, ang + rand(-1, 1) * (w.spread + (isPlayer ? 0 : 0.04)), isPlayer, w);
  particles.push({ x: a.x, y: a.y, vx: Math.cos(ang + 1.6) * rand(40, 70), vy: Math.sin(ang + 1.6) * rand(40, 70), life: rand(0.15, 0.3), col: wname === 'shotgun' ? '#c03020' : '#d4a640', decal: true, size: 1 });
  tempLights.push({ x: a.x + Math.cos(ang) * 10, y: a.y + Math.sin(ang) * 10, r: wname === 'shotgun' ? 90 : 70, i: 1, ttl: 0.06 });
  a.flash = 0.05;
  AudioSys.sfx(w.snd, !isPlayer);
  makeNoise(a.x, a.y, w.noise); scare(a.x, a.y, 220);
  if (isPlayer) shake = Math.max(shake, w.kick || 2.5);
}
function throwObj(a, type, tx, ty, isPlayer) {
  const an = Math.atan2(ty - a.y, tx - a.x), d = clamp(dist(a.x, a.y, tx, ty), 20, 160);
  const x = a.x + Math.cos(an) * 6, y = a.y + Math.sin(an) * 6;
  if (type === 'grenade') { const v = d * 3; throws.push({ type, x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, fuse: 1.3, isPlayer, rot: 0 }); }
  else throws.push({ type, x, y, vx: Math.cos(an) * 230, vy: Math.sin(an) * 230, t: d / 230, isPlayer, rot: 0 });
  AudioSys.sfx('swing');
}
function dropWeapon(e, ang) {
  if (!e.weapon) return;
  if (e.weapon === 'claw') { if (e.alive) e.stun = 0.6; return; }
  const w = WEAP[e.weapon];
  const ammo = w.drop ? (WEAP[e.weapon].throwable ? Math.max(1, e.ammo) : randi(w.drop[0], w.drop[1])) : 0;
  const it = mkItem(e.weapon, e.x, e.y, ammo);
  const s = rand(40, 90), a = ang + rand(-0.8, 0.8);
  it.vx = Math.cos(a) * s; it.vy = Math.sin(a) * s; it.spin = rand(-12, 12);
  items.push(it); e.weapon = null;
}
function bloodSplat(x, y, ang, power) {
  for (let i = 0; i < 70 * power; i++) {
    const r = Math.sqrt(Math.random()) * 6.5 * Math.sqrt(power), a = Math.random() * TAU;
    dpx(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.random() < 0.5 ? C.blood : C.blood2, 2);
  }
  for (let i = 0; i < 22 * power; i++) {
    const a = ang + rand(-0.55, 0.55), s = rand(40, 150) * power;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.08, 0.35), col: Math.random() < 0.6 ? C.blood : C.blood2, decal: true, size: Math.random() < 0.3 ? 2 : 1 });
  }
}
function gibs(x, y, ang, n) {
  for (let k = 0; k < n; k++) {
    const a = ang + rand(-1.1, 1.1), v = rand(50, 170);
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.2, 0.5), col: ['#7a0c0c', '#a01818', '#c86060', '#e8c8b0', '#4a0606'][randi(0, 4)], decal: true, size: randi(2, 3) });
  }
}
function gore(x, y, ang, power) {
  emitters.push({ type: 'spurt', x, y, ang: ang + rand(-0.6, 0.6), t: 0, ttl: 1.6, age: 0 });
  emitters.push({ type: 'pool', x: x + Math.cos(ang) * 4, y: y + Math.sin(ang) * 4, t: 0, ttl: 6, age: 0, max: 7 + power * 3 });
  for (let k = 0; k < 30 * power; k++) { const a = Math.random() * TAU, v = rand(10, 50); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.2, 0.6), col: 'rgba(150,10,10,0.5)', size: 1 }); }
}
function dpx(x, y, col, size) {
  if (isWall(Math.floor(x / T), Math.floor(y / T))) return;
  dctx.fillStyle = col; dctx.fillRect(Math.floor(x), Math.floor(y), size, size);
}
// ---------------------------------------------------------------- props react to bullets & blasts
const PROP_FX = {
  toilet: 'water', sink: 'water', tub: 'water', trough: 'water', aquarium: 'tank', milk: 'milk',
  bags: 'garbage', chute: 'garbage', mailbox: 'paper', tv: 'elec', tvpile: 'elec', radio: 'elec', elec: 'elec', ufopart: 'elec',
  fridge: 'metal', stove: 'metal', bike: 'metal', scrap: 'metal', container: 'metal', gatepost: 'metal', cart: 'metal', lift: 'metal', liftopen: 'metal',
  booth: 'glassbox', sofa: 'stuffing', bed: 'feathers', wardrobe: 'wood', table: 'wood', counter: 'wood', bench: 'wood', fence: 'wood',
  plant: 'plant', crate: 'produce', sack: 'grain', hay: 'straw', cage: 'cage', carcass: 'meat', butcher: 'meat', tyre: 'rubber',
  barrel: 'oil', barrelfire: 'embers', crystal: 'crystal', meteor: 'rock', rubble: 'rock', alienjar: 'slime', alienbody: 'slime',
};
function propAt(x, y) {
  const tx = Math.floor(x / T), ty = Math.floor(y / T);
  if (!propGrid || tx < 0 || ty < 0 || tx >= mw || ty >= mh) return null;
  const k = propGrid[tx + ty * mw]; return k >= 0 ? liveProps[k] : null;
}
function propHit(pr, x, y, ang, big) {
  const kind = PROP_FX[pr.type]; if (!kind || !dctx) return;
  pr.hits++;
  const P = PROPS[pr.type], cx = (pr.x + P.w / 2) * T, cy = (pr.y + P.h / 2) * T, n = big ? 3 : 1, first = !pr.broken;
  const spray = (cols, cnt, spd, life, decal, size = 1, spread = 1.5) => {
    for (let k = 0; k < cnt * n; k++) { const a = ang + Math.PI + rand(-spread, spread), v = rand(spd * 0.3, spd);
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(life * 0.5, life), col: cols[randi(0, cols.length - 1)], decal, size }); }
  };
  const scatter = (type, cnt, rad, ox = cx, oy = cy) => {
    for (let k = 0; k < cnt * n; k++) { const a = Math.random() * TAU, d = rad * (0.4 + Math.random() * 0.8);
      const px = ox + Math.cos(a) * d, py = oy + Math.sin(a) * d; if (!isWall(Math.floor(px / T), Math.floor(py / T)) && !propAt(px, py)) DECOR[type](dctx, px, py, mkRng(Math.random() * 1e9 | 0)); }
  };
  const hole = () => { dpx(x, y, '#120e0c', 1); dpx(x + 1, y, 'rgba(0,0,0,0.5)', 1); };
  const killLight = () => { for (const l of lights) if (dist(l.x, l.y, cx, cy) < 14) { l.i = 0; l.cur = 0; l.flicker = 0; l.pulse = 0; } };
  const leak = (col, ttl) => { if (first) emitters.push({ type: 'leak', x: cx, y: cy, t: 0, ttl, col, puddle: col === 'oil' ? 'oil' : col === 'milk' ? 'milk' : 'puddle', age: 0 }); };
  switch (kind) {
    case 'water': case 'milk': {
      const cols = kind === 'milk' ? ['#f4f4ee', '#ffffff', '#dcdcd4'] : ['#a8d0ff', '#d8ecff', '#6aa0e0'];
      spray(cols, 14, 120, 0.45, false); scatter('puddle', 2, 14); hole();
      if (first && pr.type !== 'trough') AudioSys.sfx('glass');
      leak(kind === 'milk' ? 'milk' : 'water', pr.type === 'tub' ? 10 : 7);
      break; }
    case 'tank':
      spray(['#a8d0ff', '#d8ecff'], 14, 130, 0.45, false); spray(['#ff9020', '#ffb040', '#e0e040'], 3, 60, 0.9, true, 2);
      scatter('glass', 4, 12); scatter('puddle', 3, 16); if (first) AudioSys.sfx('glass'); leak('water', 5); break;
    case 'garbage':
      spray(['#8a7a5a', '#c8b8a0', '#3a6a3a', '#d0c8b0'], 10, 110, 0.4, true, 2);
      scatter('trash', 5, 18); scatter('paper', 2, 18); scatter('bottle', 1, 16); scatter('butt', 3, 14); scatter('dirt', 1, 10); break;
    case 'paper':
      spray(['#e8e0c8', '#d8d0b8', '#ffffff'], 10, 70, 0.9, true); scatter('paper', 4, 18); hole(); break;
    case 'elec':
      spray(['#bfe0ff', '#ffffff', '#ffe080'], 14, 150, 0.25, false); tempLights.push({ x: cx, y: cy, r: 70, i: 1, ttl: 0.1, col: [140, 190, 255] });
      AudioSys.sfx('zap'); if (pr.type !== 'elec') scatter('glass', 3, 10);
      if (first) { killLight(); emitters.push({ type: 'spark', x: cx, y: cy, t: 0.3, ttl: 6 }); }
      break;
    case 'metal':
      spray(['#ffe080', '#ffffff'], 5, 140, 0.15, false); hole(); break;
    case 'glassbox':
      spray(['#b8d0d8', '#e0f0f8'], 10, 110, 0.3, true); scatter('glass', 4, 18); if (first) { AudioSys.sfx('glass'); killLight(); } break;
    case 'stuffing':
      spray(['#e8e4d8', '#c8c4b8', '#f8f8f0'], 10, 60, 1.0, true, 1, 2.5); hole(); break;
    case 'feathers':
      spray(['#f0f0f0', '#d8d8d8'], 12, 50, 1.4, true, 1, 3); scatter('feather', 4, 16); break;
    case 'wood':
      spray(['#8a5a30', '#6a4020', '#b07a48'], 8, 120, 0.3, true); hole(); break;
    case 'plant':
      spray(['#5a8a3a', '#7aa04a', '#4a3a28'], 10, 90, 0.4, true, 2); scatter('leaf', 4, 14); scatter('dirt', 2, 10); break;
    case 'produce':
      spray(['#c83020', '#e8a020', '#6a9a30', '#e0d060', '#8a4a8a'], 12, 110, 0.4, true, 2); scatter('leaf', 2, 14); break;
    case 'grain':
      spray(['#d8c890', '#b8a870'], 14, 80, 0.5, true); scatter('seeds', 4, 14); leak('grain', 4); break;
    case 'straw':
      spray(['#d8b850', '#c8a040'], 12, 80, 0.7, true, 1, 2.5); scatter('straw', 5, 18); break;
    case 'cage':
      spray(['#f0f0f0', '#e8d040', '#40a060'], 10, 60, 1.2, true, 1, 3); scatter('feather', 5, 18); AudioSys.sfx('glass'); break;
    case 'meat':
      spray(['#8a1010', '#5a0c0c', '#c84040'], 14, 120, 0.4, true, 2); scatter('blood', 3, 14); break;
    case 'rubber':
      spray(['#1a1a1a', '#2a2a2a'], 8, 100, 0.3, true); break;
    case 'oil':
      spray(['#ffe080', '#ffffff'], 4, 140, 0.12, false); spray(['#0a0a10', '#1a1a22'], 8, 90, 0.4, true, 2); scatter('oil', 1, 6); hole(); leak('oil', 9); break;
    case 'embers':
      spray(['#ffd040', '#ff8a20', '#e04010'], 18, 140, 0.6, false); tempLights.push({ x: cx, y: cy, r: 80, i: 1, ttl: 0.12, col: [255, 150, 50] }); scatter('ash', 2, 14); break;
    case 'crystal':
      spray(['#80ffff', '#c0ffff', '#40c0ff'], 16, 120, 0.5, true); tempLights.push({ x: cx, y: cy, r: 60, i: 1, ttl: 0.15, col: [80, 255, 255] }); scatter('glass', 3, 14); AudioSys.sfx('glass'); break;
    case 'rock':
      spray(['#7a7a74', '#5a5a54', '#9a948a'], 10, 110, 0.3, true, 2); scatter('rubble', 1, 10); break;
    case 'slime':
      spray(['#60e080', '#b0ffc8', '#7a3a90'], 14, 90, 0.6, true, 2); scatter('slime', 4, 16); if (pr.type === 'alienbody') scatter('tentacle', 1, 10); else { scatter('glass', 3, 12); AudioSys.sfx('glass'); } leak('slime', 5); break;
  }
  pr.broken = true;
}

function kill(e, ang, how, byPlayer) {
  if (!e.alive) return;
  e.alive = false; e.down = 0;
  dropWeapon(e, ang);
  corpses.push({ v: randi(0, 2), x: e.x + Math.cos(ang) * 3, y: e.y + Math.sin(ang) * 3, ang: ang + rand(-0.4, 0.4), pal: e.pal, animal: e.dog ? 'rott' : null, scale: e.scale, burnt: how === 'fire' });
  const cp = corpses[corpses.length - 1], slide = how === 'boom' ? rand(120, 200) : how === 'gun' ? rand(50, 110) : rand(25, 60);
  cp.vx = Math.cos(ang) * slide; cp.vy = Math.sin(ang) * slide; cp.smear = how !== 'fire';
  if (e.magma) { cp.burnt = true; for (let k = 0; k < 20; k++) particles.push({ x: e.x, y: e.y, vx: rand(-90, 90), vy: rand(-90, 90), life: rand(0.2, 0.7), col: ['#ffd040', '#ff8a20', '#e04010'][k % 3], decal: k % 3 === 2, size: 2 }); }
  else if (how !== 'fire' && !e.dog) { bloodSplat(e.x, e.y, ang, how === 'boom' ? 2.2 : how === 'melee' ? 1.5 : 1.7); gore(e.x, e.y, ang, how === 'boom' ? 2 : 1); gibs(e.x, e.y, ang, how === 'boom' ? 26 : how === 'melee' ? 8 : 5); }
  else bloodSplat(e.x, e.y, ang, 1);
  if (byPlayer) redFlash = 0.14;
  AudioSys.sfx(how === 'melee' ? 'stab' : 'death'); AudioSys.sfx('death');
  hitstop = Math.max(hitstop, byPlayer ? 0.055 : 0.02); shake = Math.max(shake, byPlayer ? 3 : 1.5);
  if (byPlayer) { combo = comboTimer > 0 ? combo + 1 : 1; comboTimer = 2.5; score += 100 * combo; }
  scare(e.x, e.y, 260);
}
// returns true if the hit killed
function hurt(e, ang, how, byPlayer) {
  if (!e.alive) return false;
  if (how !== 'boom' && how !== 'fire' && e.hp > 1) {
    e.hp--; e.stun = 0.25; bloodSplat(e.x, e.y, ang, 0.7); gibs(e.x, e.y, ang, 3); emitters.push({ type: 'spurt', x: e.x, y: e.y, ang: ang, t: 0, ttl: 0.4, age: 0 }); moveActor(e, Math.cos(ang) * 4, Math.sin(ang) * 4);
    AudioSys.sfx('punch'); if (e.state === 'idle') e.state = 'hunt';
    return false;
  }
  kill(e, ang, how, byPlayer); return true;
}
function killNpc(n, ang, byPlayer) {
  if (!n.alive) return;
  n.alive = false;
  corpses.push({ v: randi(0, 2), x: n.x, y: n.y, ang: ang + rand(-0.4, 0.4), pal: n.pal, animal: n.human ? null : n.kind });
  bloodSplat(n.x, n.y, ang, n.kind === 'cow' ? 2 : n.human ? 1.5 : 0.7);
  if (n.human || n.kind === 'cow') { gore(n.x, n.y, ang, n.kind === 'cow' ? 2 : 1); gibs(n.x, n.y, ang, 5); }
  const cp = corpses[corpses.length - 1]; cp.vx = Math.cos(ang) * 50; cp.vy = Math.sin(ang) * 50; cp.smear = true;
  AudioSys.sfx(n.kind === 'cow' ? 'moo' : 'death'); shake = Math.max(shake, 1.5);
  if (n.human && byPlayer) { score = Math.max(0, score - 300); note = 'CIVILIAN −300'; noteTimer = 1.8; }
  scare(n.x, n.y, 260);
}
function knockDown(e, ang) {
  if (e.kind === 'brute') { e.stun = 0.35; AudioSys.sfx('punch'); return; }
  e.down = 1.8; e.state = 'hunt'; e.windup = 0;
  dropWeapon(e, ang);
  moveActor(e, Math.cos(ang) * 5, Math.sin(ang) * 5);
  AudioSys.sfx('punch'); shake = Math.max(shake, 1.5);
}
function killPlayer(ang, how) {
  const p = player; if (!p.alive) return;
  p.alive = false;
  corpses.push({ v: randi(0, 2), x: p.x, y: p.y, ang: ang + rand(-0.4, 0.4), pal: PAL.player });
  bloodSplat(p.x, p.y, ang, 1.8); gore(p.x, p.y, ang, 1); gibs(p.x, p.y, ang, 8); redFlash = 0.35;
  const cp = corpses[corpses.length - 1]; cp.vx = Math.cos(ang) * 60; cp.vy = Math.sin(ang) * 60; cp.smear = true; if (how === 'fire') cp.burnt = true;
  AudioSys.sfx('death'); AudioSys.sfx('die');
  shake = 5; hitstop = 0.1;
  if (phase === 'play') { phase = 'dead'; phaseTimer = 0; showMsg('DEAD', '[R]'); }
}
// generic: something hits an actor (player / enemy / npc)
function hitActor(o, ang, how, byPlayer) {
  if (o === player) killPlayer(ang);
  else if (o.human !== undefined) killNpc(o, ang, byPlayer);
  else hurt(o, ang, how, byPlayer);
}
function explode(x, y, byPlayer) {
  const R = 46;
  const hit = o => o.alive && dist(x, y, o.x, o.y) < R + o.r && los(x, y, o.x, o.y);
  for (const e of enemies) if (hit(e)) kill(e, Math.atan2(e.y - y, e.x - x), 'boom', byPlayer);
  for (const n of npcs) if (hit(n)) killNpc(n, Math.atan2(n.y - y, n.x - x), byPlayer);
  if (hit(player)) killPlayer(Math.atan2(player.y - y, player.x - x));
  dctx && DECOR.scorch(dctx, x, y, mkRng(x * 7 + y * 13));
  for (const pr of liveProps) { const P = PROPS[pr.type], px = (pr.x + P.w / 2) * T, py = (pr.y + P.h / 2) * T; if (dist(x, y, px, py) < R + 10) propHit(pr, px, py, Math.atan2(y - py, x - px), true); }
  for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, s = rand(30, 200); particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.1, 0.5), col: ['#ffd040', '#ff8a20', '#e04010', '#555'][k % 4], size: k % 3 ? 1 : 2 }); }
  tempLights.push({ x, y, r: 150, i: 1, ttl: 0.18, col: [255, 160, 60] });
  AudioSys.sfx('boom'); shake = Math.max(shake, 8); hitstop = Math.max(hitstop, 0.08);
  makeNoise(x, y, 320); scare(x, y, 300);
}
function ignite(x, y, byPlayer) {
  const R = 26, tongues = [];
  for (let k = 0; k < 56; k++) {
    const a = Math.random() * TAU, rr = Math.sqrt(Math.random());
    tongues.push({ dx: Math.cos(a) * rr, dy: Math.sin(a) * rr * 0.8, rr, ph: Math.random() * TAU, h: rand(8, 17), w: randi(2, 5) });
  }
  tongues.sort((a, b) => a.dy - b.dy);
  fires.push({ x, y, r: 15, R, t: 6.5, byPlayer, tongues });
  for (let k = 0; k < 12; k++) particles.push({ x, y, vx: rand(-80, 80), vy: rand(-80, 80), life: rand(0.1, 0.3), col: '#b8d0d8', size: 1 });
  AudioSys.sfx('glass'); makeNoise(x, y, 200); scare(x, y, 200);
}

function playerAttack(clicked) {
  const p = player; if (p.cd > 0) return;
  const wp = p.weapon || 'none', w = WEAP[wp];
  if (w.gun) {
    if (p.ammo <= 0) { if (clicked) { AudioSys.sfx('click'); p.cd = 0.15; } return; }
    p.ammo--; p.cd = w.cd; shoot(p, wp, p.ang, true);
    return;
  }
  if (w.throwable) {
    if (p.ammo <= 0) { p.weapon = null; return; }
    p.ammo--; p.cd = w.cd; throwObj(p, wp, mouse.x + view.x, mouse.y + view.y, true);
    if (p.ammo <= 0) p.weapon = null;
    return;
  }
  p.cd = w.cd; p.swing = 0.14; AudioSys.sfx('swing');
  const inArc = (o, extra) => {
    const d = dist(p.x, p.y, o.x, o.y);
    if (d > w.reach + o.r + extra) return -1;
    if (d > 8 && Math.abs(angDiff(p.ang, Math.atan2(o.y - p.y, o.x - p.x))) > 1.1) return -1;
    return los(p.x, p.y, o.x, o.y) ? d : -1;
  };
  const inReach = [];
  for (const e of enemies) { if (!e.alive) continue; const d = inArc(e, 0); if (d >= 0) inReach.push([d, e]); }
  inReach.sort((a, b) => a[0] - b[0]);
  const best = inReach.length ? inReach[0][1] : null;
  if (best) {
    if (wp !== 'none' || best.down > 0) hurt(best, p.ang, 'melee', true); else knockDown(best, p.ang);
    // the same swing carries on into everyone else in the arc: 75% each with a weapon
    if (wp !== 'none') for (let k = 1; k < inReach.length; k++) if (Math.random() < 0.75) hurt(inReach[k][1], p.ang, 'melee', true);
  }
  else {
    let bn = null, bd = 1e9;
    for (const n of npcs) { if (!n.alive) continue; const d = inArc(n, -2); if (d >= 0 && d < bd) { bd = d; bn = n; } }
    if (bn) killNpc(bn, p.ang, true);
    else meleeProp(p, w.reach, wp === 'pipe' || wp === 'bat' || wp === 'cleaver');
  }
  makeNoise(p.x, p.y, 40);
}
// a swing that hits no one smashes whatever stands in front: bags burst, sinks crack, crates split
function meleeProp(p, reach, heavy) {
  for (let d = 6; d <= reach; d += 3) {
    const x = p.x + Math.cos(p.ang) * d, y = p.y + Math.sin(p.ang) * d, pr = propAt(x, y);
    if (!pr) continue;
    if (!PROP_FX[pr.type]) return false;
    propHit(pr, x, y, p.ang + Math.PI, heavy);
    AudioSys.sfx(heavy ? 'thud' : 'punch'); shake = Math.max(shake, heavy ? 2 : 1); makeNoise(p.x, p.y, 70);
    return true;
  }
  return false;
}
function nearestItem(p, r) {
  let best = null, bd = r;
  for (const it of items) { if (it.flying) continue; const d = dist(p.x, p.y, it.x, it.y); if (d < bd) { bd = d; best = it; } }
  return best;
}
function take(p, it) { p.weapon = it.type; p.ammo = it.ammo; items.splice(items.indexOf(it), 1); AudioSys.sfx('pickup'); }
// F: hit with whatever is in your hands (gun butt, bottle, fists) — knocks down, enemy drops his weapon
function playerBash() {
  const p = player; if (p.bashCd > 0 || p.tied) return;
  p.bashCd = 0.4; p.swing = 0.14; p.bash = 0.14; AudioSys.sfx('swing');
  let best = null, bd = 1e9;
  for (const e of enemies) {
    if (!e.alive || e.down > 0) continue;
    const d = dist(p.x, p.y, e.x, e.y);
    if (d > 15 + e.r) continue;
    if (d > 8 && Math.abs(angDiff(p.ang, Math.atan2(e.y - p.y, e.x - p.x))) > 1.1) continue;
    if (los(p.x, p.y, e.x, e.y) && d < bd) { bd = d; best = e; }
  }
  if (best) knockDown(best, p.ang); else meleeProp(p, 16, true);
  makeNoise(p.x, p.y, 40);
}
function throwWeapon(p) {
  const it = mkItem(p.weapon, p.x + Math.cos(p.ang) * 5, p.y + Math.sin(p.ang) * 5, p.ammo);
  it.vx = Math.cos(p.ang) * 330; it.vy = Math.sin(p.ang) * 330; it.spin = 28; it.flying = true;
  items.push(it); p.weapon = null; p.ammo = 0; AudioSys.sfx('swing');
}

// ---------------------------------------------------------------- update
function updatePlayer(dt) {
  const p = player; if (!p.alive) { clickQ = rightQ = swapQ = bashQ = false; return; }
  if (p.tied) {
    if (clickQ) {
      p.cuts++; AudioSys.sfx('swing'); shake = Math.max(shake, 1);
      for (let k = 0; k < 4; k++) particles.push({ x: p.x, y: p.y, vx: rand(-50, 50), vy: rand(-50, 50), life: rand(0.2, 0.4), col: '#b8945a', decal: true, size: 1 });
      if (p.cuts >= 6) { p.tied = false; tiedDone = true; AudioSys.sfx('pickup'); phaseTimer = 0; }
    }
    clickQ = rightQ = swapQ = bashQ = false;
    return;
  }
  let mx = 0, my = 0;
  if (keys.KeyW || keys.ArrowUp) my--; if (keys.KeyS || keys.ArrowDown) my++;
  if (keys.KeyA || keys.ArrowLeft) mx--; if (keys.KeyD || keys.ArrowRight) mx++;
  const len = Math.hypot(mx, my), sp = 100;
  p.moving = !!len;
  if (len) { moveActor(p, mx / len * sp * dt, my / len * sp * dt); p.walk += sp * dt * 0.16; }
  p.ang = Math.atan2(mouse.y + view.y - p.y, mouse.x + view.x - p.x);
  p.cd -= dt; p.swing -= dt; p.flash -= dt; p.bashCd = (p.bashCd || 0) - dt; p.bash = (p.bash || 0) - dt;
  const w = WEAP[p.weapon || 'none'];
  if (w.auto ? (mouse.down || clickQ) : clickQ) playerAttack(clickQ);
  clickQ = false;
  if (rightQ) { rightQ = false; if (p.weapon) throwWeapon(p); else { const it = nearestItem(p, 16); if (it) take(p, it); } }
  if (bashQ) { bashQ = false; playerBash(); }
  if (swapQ) {
    swapQ = false; const it = nearestItem(p, 16);
    if (it) { if (p.weapon) items.push(mkItem(p.weapon, p.x, p.y, p.ammo)); take(p, it); }
  }
}

function seesPlayer(e, d, toP) {
  if (!player.alive || phaseTimer < 1.2 || player.tied) return false;
  if (d > ((e.dog || e.sense) && e.state !== 'idle' ? 230 : 180)) return false;
  // close range: footsteps / breathing — noticed from any side. Dogs sense you much further and see all around.
  const near = e.dog ? (player.moving ? 120 : 70) : e.sense ? (player.moving ? 90 : 50) : (player.moving ? 42 : 24);
  if (d > near && !e.dog) {
    const cone = e.state === 'idle' ? 1.3 : 2.2;
    if (Math.abs(angDiff(e.ang, toP)) > cone) return false;
  }
  return los(e.x, e.y, player.x, player.y);
}
function findHostile(e) {
  if (phaseTimer < 1.2) return null;
  let best = null, bd = 170;
  const cone = e.state === 'idle' ? 1.15 : 2.4;
  for (const o of enemies) {
    if (!o.alive || o === e || o.faction === e.faction) continue;
    const d = dist(e.x, e.y, o.x, o.y); if (d >= bd) continue;
    if (d > 18 && Math.abs(angDiff(e.ang, Math.atan2(o.y - e.y, o.x - e.x))) > cone) continue;
    if (los(e.x, e.y, o.x, o.y)) { bd = d; best = o; }
  }
  return best;
}
function updateEnemies(dt) {
  const p = player;
  for (const e of enemies) {
    if (!e.alive) continue;
    e.cd -= dt; e.swing -= dt; e.flash -= dt; e.scan -= dt; e.stun -= dt;
    if (e.magma) {   // glows, drips embers, scorches the floor
      tempLights.push({ x: e.x, y: e.y, r: 46, i: 0.7, ttl: 0.02, col: [255, 120, 30] });
      if (Math.random() < 0.25) particles.push({ x: e.x + rand(-3, 3), y: e.y + rand(-3, 3), vx: rand(-10, 10), vy: rand(-25, -8), life: rand(0.2, 0.6), col: Math.random() < 0.5 ? '#ff8a20' : '#ffd040', decal: Math.random() < 0.2, size: 1 });
    }
    if (e.mud && Math.random() < 0.3 && dctx) dpx(e.x + rand(-3, 3), e.y + rand(-3, 3), Math.random() < 0.5 ? '#3e3020' : '#4a3a28', 2);
    if (e.down > 0) { e.down -= dt; if (e.down <= 0) { e.state = 'hunt'; e.react = 0.2; } continue; }
    if (e.stun > 0) continue;
    if (fires.length && !e.fireproof && fireDanger(e.x, e.y) > 0) fleeFire(e, (e.dog ? 130 : 90) * dt);
    // choose a target: the player first, otherwise the other faction
    const dP = dist(e.x, e.y, p.x, p.y), toP = Math.atan2(p.y - e.y, p.x - e.x);
    let tgt = null;
    if (seesPlayer(e, dP, toP)) tgt = p;
    else if (e.target && e.target !== p && e.target.alive && e.scan > 0) tgt = e.target;
    else if (e.scan <= 0) { e.scan = 0.25; tgt = findHostile(e); }
    if (!tgt && e.dog && e.state === 'idle' && dP < 140 && p.alive && !p.tied && phaseTimer >= 1.2) e.state = 'hunt';
    if (tgt) { if (e.state !== 'alert') { e.state = 'alert'; e.react = e.dog ? rand(0.04, 0.1) : rand(0.18, 0.34); } e.target = tgt; }
    else if (e.state === 'alert') { e.state = 'hunt'; e.target = null; }

    const tg = e.state === 'alert' ? e.target : p;
    const d = dist(e.x, e.y, tg.x, tg.y), toT = Math.atan2(tg.y - e.y, tg.x - e.x);
    if (e.windup > 0) {
      e.windup -= dt; const wt = e.wt || tg; const toW = Math.atan2(wt.y - e.y, wt.x - e.x);
      e.ang = turnTo(e.ang, toW, dt * 6);
      if (e.windup <= 0) {
        e.swing = 0.14; AudioSys.sfx('swing');
        const reach = (e.dog ? 12 : WEAP[e.weapon || 'none'].reach) + (wt.r || 4.5);
        if (wt.alive && dist(e.x, e.y, wt.x, wt.y) < reach + 2 && Math.abs(angDiff(e.ang, toW)) < 1.2 && los(e.x, e.y, wt.x, wt.y)) { if (e.magma && wt === player) killPlayer(e.ang, 'fire'); else hitActor(wt, e.ang, e.magma ? 'fire' : 'melee', false); }
      }
      continue;
    }
    if (e.state === 'idle') {
      const pt = e.patrol;
      if (pt) {
        const tx = pt.toB ? pt.bx : pt.ax, ty = pt.toB ? pt.by : pt.ay;
        pt.t += dt; e.ang = turnTo(e.ang, Math.atan2(ty - e.y, tx - e.x), dt * 5); stepToward(e, tx, ty, 32 * dt);
        if (dist(e.x, e.y, tx, ty) < 3 || pt.t > 6) { pt.toB = !pt.toB; pt.t = 0; }
      } else {
        const back = ((time * 0.2 + e.seed) % 5) < 0.9;
        e.ang = turnTo(e.ang, e.look + (back ? Math.PI : 0) + Math.sin(time * 0.7 + e.seed) * 0.6, dt * 4);
      }
      continue;
    }
    if (e.state === 'alert') {
      e.ang = turnTo(e.ang, toT, dt * 10);
      if (e.react > 0) { e.react -= dt; continue; }
      const w = WEAP[e.weapon || 'none'];
      if (e.dog || w.melee) {
        const reach = e.dog ? 12 : w.reach;
        const sp = (e.dog ? e.speed : e.weapon ? e.speed : 76) * dt;
        if (d > reach - 3) { if (tg === p && fires.length && fireDanger(e.x + (tg.x - e.x) * 0.5, e.y + (tg.y - e.y) * 0.5, 14) > 0) followFlow(e, sp); else stepToward(e, tg.x, tg.y, sp); }
        if (d < reach + (tg.r || 4.5) && e.cd <= 0) { e.windup = e.dog ? 0.12 : 0.17; e.cd = e.dog ? 0.5 : 0.6; e.wt = tg; }
      } else if (w.throwable) {
        if (d > 150) stepToward(e, tg.x, tg.y, 55 * dt);
        else if (d < 45) stepToward(e, e.x * 2 - tg.x, e.y * 2 - tg.y, 60 * dt);
        else if (e.cd <= 0 && !enemies.some(o => o.alive && o !== e && o.faction === e.faction && dist(o.x, o.y, tg.x, tg.y) < 40)) {
          throwObj(e, e.weapon, tg.x + rand(-10, 10), tg.y + rand(-10, 10), false); e.cd = rand(2.4, 3.4); e.swing = 0.14;
          if (--e.ammo <= 0) e.weapon = 'knife';
        }
      } else {
        const buddy = allyInLine(e, tg, d, e.weapon === 'shotgun' ? 9 : 4);
        if (buddy) { if (!tryMove(e, toT + Math.PI / 2 * e.flank, 60 * dt)) e.flank = -e.flank; else e.walk += 60 * dt * 0.16; }
        else if (d > w.range * 0.8) stepToward(e, tg.x, tg.y, 55 * dt);
        if (!buddy && e.cd <= 0 && Math.abs(angDiff(e.ang, toT)) < 0.25 && d < w.range + 20) {
          shoot(e, e.weapon, e.ang, false);
          if (w.burst) { if (e.burst <= 0) e.burst = randi(w.burst[0], w.burst[1]); e.burst--; e.cd = e.burst > 0 ? rand(w.ecd[0], w.ecd[1]) : rand(w.pause[0], w.pause[1]); }
          else e.cd = rand(w.ecd[0], w.ecd[1]);
        }
      }
    } else if (e.state === 'hunt' && p.alive) followFlow(e, (e.dog ? 110 : 70) * dt);
  }
  for (let i = 0; i < enemies.length; i++) for (let j = i + 1; j < enemies.length; j++) {
    const a = enemies[i], b = enemies[j]; if (!a.alive || !b.alive) continue;
    const d = dist(a.x, a.y, b.x, b.y), m = a.r + b.r;
    if (d < m && d > 0.01) {
      const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, push = (m - d) / 2;
      moveActor(a, -nx * push, -ny * push); moveActor(b, nx * push, ny * push);
    }
  }
}
function updateNpcs(dt) {
  for (const n of npcs) {
    if (!n.alive) continue;
    n.t -= dt;
    if (fires.length && fireDanger(n.x, n.y) > 0) { fleeFire(n, Math.max(40, n.speed * 2.5) * dt); n.ang = turnTo(n.ang, Math.atan2(n.y - fires[0].y, n.x - fires[0].x), dt * 8); continue; }
    if (n.state === 'flee') {
      const away = Math.atan2(n.y - n.fy, n.x - n.fx), s = n.speed * (n.human ? 3.3 : 2.8) * dt;
      let moved = false;
      for (const off of [0, 0.5, -0.5, 1.1, -1.1, 1.7, -1.7]) { const a = away + off + Math.sin(time * 3 + n.homeX) * 0.25; if (tryMove(n, a, s)) { n.ang = turnTo(n.ang, a, dt * 10); moved = true; break; } }
      if (!moved) n.ang += 0.5;
      n.walk += s * 0.2;
      if (n.t <= 0) { n.state = 'calm'; n.t = rand(1, 3); n.homeX = n.x; n.homeY = n.y; }
      continue;
    }
    if (n.state === 'cower') { if (n.t <= 0) n.state = 'calm'; continue; }
    if (n.role === 'act') {
      n.ang = n.baseAng + Math.sin(time * 0.4 + n.homeX) * 0.12;
      n.ft -= dt; if (n.ft <= 0) actFx(n);
      continue;
    }
    if (n.role !== 'wander') { n.ang = n.baseAng + Math.sin(time * 0.5 + n.homeX) * 0.5; continue; }
    if (n.t <= 0) {
      n.moving = !n.moving || Math.random() < 0.3; n.t = n.moving ? rand(0.6, 2) : rand(0.8, 3);
      n.ang = dist(n.x, n.y, n.homeX, n.homeY) > n.wr ? Math.atan2(n.homeY - n.y, n.homeX - n.x) + rand(-0.4, 0.4) : Math.random() * TAU;
    }
    if (n.moving) { if (!tryMove(n, n.ang, n.speed * dt)) n.ang += rand(1, 2.5); n.walk += n.speed * dt * 0.16; }
  }
}
function actFx(n) {
  const c = Math.cos(n.ang), sn = Math.sin(n.ang), at = (f, sd) => [n.x + c * f - sn * sd, n.y + sn * f + c * sd];
  if (n.act === 'smoke') {
    n.ft = rand(0.35, 0.9); const [x, y] = at(5, 4);
    particles.push({ x, y, vx: rand(-4, 4), vy: rand(-14, -6), life: rand(0.8, 1.6), col: ['rgba(200,200,200,0.35)', 'rgba(170,170,170,0.3)'][randi(0, 1)], size: 2 });
  } else if (n.act === 'cook') {
    n.ft = rand(0.15, 0.35); const [x, y] = at(13, 0);
    particles.push({ x: x + rand(-3, 3), y, vx: rand(-4, 4), vy: rand(-18, -8), life: rand(0.6, 1.2), col: 'rgba(230,230,235,0.3)', size: 2 });
  } else if (n.act === 'wash') {
    n.ft = rand(0.05, 0.15); const [x, y] = at(11, 0);
    particles.push({ x: x + rand(-2, 2), y: y + rand(-2, 2), vx: rand(-15, 15), vy: rand(-15, 15), life: rand(0.1, 0.25), col: ['#a8d0ff', '#d8ecff'][randi(0, 1)], size: 1 });
  } else if (n.act === 'fix') {
    n.ft = rand(1.2, 3.5); const [x, y] = at(11, 0);
    for (let k = 0; k < 6; k++) particles.push({ x, y, vx: rand(-70, 70), vy: rand(-70, 70), life: rand(0.05, 0.18), col: Math.random() < 0.5 ? '#bfe0ff' : '#fff', size: 1 });
    tempLights.push({ x, y, r: 40, i: 0.8, ttl: 0.07, col: [140, 190, 255] });
  } else n.ft = 1;
}
function updateBullets(dt) {
  for (const b of bullets) {
    b.px = b.x; b.py = b.y; b.life -= dt;
    const steps = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 3);
    for (let s = 0; s < steps && b.life > 0; s++) {
      b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
      const tix = Math.floor(b.x / T) + Math.floor(b.y / T) * mw;
      if (opaqueAt(b.x, b.y)) {
        const pr = propAt(b.x, b.y); if (pr) propHit(pr, b.x, b.y, Math.atan2(b.vy, b.vx), false);
        for (let k = 0; k < 5; k++) particles.push({ x: b.x - b.vx * 0.005, y: b.y - b.vy * 0.005, vx: rand(-60, 60), vy: rand(-60, 60), life: rand(0.05, 0.15), col: '#ffd080', size: 1 });
        b.life = 0; break;
      }
      const ang = Math.atan2(b.vy, b.vx);
      if (tix !== b.lt) {   // crossing a low prop: half the time the bullet clips it (and flies on)
        b.lt = tix; const pr = propAt(b.x, b.y);
        if (pr && PROPS[pr.type].block === 1 && Math.random() < 0.5) propHit(pr, b.x, b.y, ang, false);
      }
      for (const e of enemies) if (e.alive && e !== b.shooter && dist(b.x, b.y, e.x, e.y) < e.r + 1) { hurt(e, ang, 'gun', b.isPlayer); b.life = 0; break; }
      if (b.life > 0 && !b.isPlayer && player.alive && dist(b.x, b.y, player.x, player.y) < player.r) { killPlayer(ang); b.life = 0; }
      if (b.life > 0) for (const n of npcs) if (n.alive && dist(b.x, b.y, n.x, n.y) < n.r + 0.5) { killNpc(n, ang, b.isPlayer); b.life = 0; break; }
    }
  }
  bullets = bullets.filter(b => b.life > 0);
}
function updateThrows(dt) {
  for (const o of throws) {
    o.rot += dt * 20;
    const steps = Math.ceil(Math.hypot(o.vx, o.vy) * dt / 3) || 1;
    for (let s = 0; s < steps; s++) {
      const nx = o.x + o.vx * dt / steps, ny = o.y + o.vy * dt / steps;
      if (opaqueAt(nx, o.y)) { if (o.type === 'molotov') { o.done = true; break; } o.vx *= -0.5; } else o.x = nx;
      if (opaqueAt(o.x, ny)) { if (o.type === 'molotov') { o.done = true; break; } o.vy *= -0.5; } else o.y = ny;
    }
    if (o.type === 'grenade') { const f = Math.exp(-3 * dt); o.vx *= f; o.vy *= f; o.fuse -= dt; if (o.fuse <= 0) { o.dead = true; explode(o.x, o.y, o.isPlayer); } }
    else { o.t -= dt; if (o.t <= 0 || o.done) { o.dead = true; ignite(o.x, o.y, o.isPlayer); } }
  }
  throws = throws.filter(o => !o.dead);
  for (const f of fires) {
    f.t -= dt;
    f.r = f.t < 1 ? f.R * Math.max(0.1, f.t) : Math.min(f.R, f.r + dt * 130);
    for (let k = 0; k < 3; k++) {
      const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * f.r;
      if (k === 0) particles.push({ x: f.x + Math.cos(a) * r, y: f.y + Math.sin(a) * r * 0.8 - 8, vx: rand(-8, 8), vy: rand(-26, -14), life: rand(0.6, 1.3), col: ['rgba(30,26,24,0.55)', 'rgba(50,44,40,0.45)'][randi(0, 1)], size: randi(2, 4) });
      else if (Math.random() < 0.5) particles.push({ x: f.x + Math.cos(a) * r, y: f.y + Math.sin(a) * r * 0.8 - 4, vx: rand(-14, 14), vy: rand(-60, -25), life: rand(0.2, 0.6), col: ['#ffd040', '#ff8a20', '#fff0a0'][randi(0, 2)], size: 1 });
    }
    const burns = o => o.alive && dist(f.x, f.y, o.x, o.y) < f.r - 1;
    for (const e of enemies) if (burns(e) && !e.fireproof) kill(e, Math.random() * TAU, 'fire', f.byPlayer);
    for (const n of npcs) if (burns(n)) killNpc(n, Math.random() * TAU, f.byPlayer);
    if (burns(player)) killPlayer(Math.random() * TAU);
    if (f.t <= 0) DECOR.scorch(dctx, f.x, f.y, mkRng(f.x * 3 + f.y));
  }
  fires = fires.filter(f => f.t > 0);
}
function updateItems(dt) {
  for (const it of items) {
    const sp = Math.hypot(it.vx, it.vy);
    if (sp < 4 && !it.flying) { it.vx = it.vy = 0; continue; }
    const steps = Math.ceil(sp * dt / 3);
    for (let s = 0; s < steps; s++) {
      const nx = it.x + it.vx * dt / steps;
      if (opaqueAt(nx, it.y)) { it.vx *= -0.3; it.flying = false; AudioSys.sfx('thud'); } else it.x = nx;
      const ny = it.y + it.vy * dt / steps;
      if (opaqueAt(it.x, ny)) { it.vy *= -0.3; it.flying = false; } else it.y = ny;
      if (it.flying) for (const e of enemies) {
        if (!e.alive || e.down > 0 || dist(it.x, it.y, e.x, e.y) > e.r + 3) continue;
        const an = Math.atan2(it.vy, it.vx);
        // a thrown knife sticks in 50% of the time; anything else (or a miss of the blade) just knocks down
        if (it.type === 'knife' && Math.random() < 0.5) { hurt(e, an, 'melee', true); if (!e.alive) { it.vx *= 0.15; it.vy *= 0.15; it.flying = false; break; } }
        else knockDown(e, an);
        it.flying = false; it.vx *= -0.25; it.vy *= -0.25; break;
      }
    }
    it.rot += it.spin * dt;
    if (it.flying) { it.t += dt; if (it.t > 0.45) it.flying = false; }
    else { const f = Math.exp(-6 * dt); it.vx *= f; it.vy *= f; it.spin *= f; }
  }
}
function updateCorpses(dt) {
  for (const c of corpses) {
    if (!c.vx && !c.vy) continue;
    const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt;
    if (solidAt(nx, c.y)) c.vx = 0; else c.x = nx;
    if (solidAt(c.x, ny)) c.vy = 0; else c.y = ny;
    if (c.smear && dctx) for (let k = 0; k < 3; k++) dpx(c.x + rand(-2.5, 2.5), c.y + rand(-2.5, 2.5), Math.random() < 0.5 ? C.blood : C.blood2, 2);
    const f = Math.exp(-7 * dt); c.vx *= f; c.vy *= f;
    if (Math.hypot(c.vx, c.vy) < 3) c.vx = c.vy = 0;
  }
}
function updateParticles(dt) {
  for (const q of particles) {
    q.life -= dt;
    const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt;
    if (opaqueAt(nx, ny)) { q.vx = q.vy = 0; } else { q.x = nx; q.y = ny; }
    q.vx *= Math.exp(-4 * dt); q.vy *= Math.exp(-4 * dt);
    if (q.life <= 0 && q.decal) dpx(q.x, q.y, q.col, q.size);
  }
  particles = particles.filter(q => q.life > 0);
}
function updateWorldFx(dt) {
  for (const l of lights) {
    if (l.flicker === 1) { l.ft -= dt; if (l.ft <= 0) { l.on = Math.random() < (l.on ? 0.25 : 0.9) ? !l.on : l.on; l.ft = l.on ? rand(0.3, 3) : rand(0.04, 0.25); } l.cur = l.on ? l.i : l.i * 0.1; }
    else if (l.flicker === 2) l.cur = l.i * (0.8 + Math.random() * 0.2);
    else if (l.pulse) l.cur = l.i * (0.7 + 0.3 * Math.sin(time * 2.2 + l.x * 0.05));
    else l.cur = l.i;
  }
  for (const t of tempLights) t.ttl -= dt;
  tempLights = tempLights.filter(t => t.ttl > 0);
  for (const e of emitters) {
    e.t -= dt;
    if (e.ttl !== undefined) { e.ttl -= dt; if (e.ttl <= 0) { e.dead = true; continue; } }
    if (e.type === 'leak') {   // broken pipe / barrel: a jet plus a slowly spreading pool
      e.age += dt;
      if (e.t <= 0) {
        e.t = e.col === 'oil' || e.col === 'grain' ? 0.12 : 0.04;
        const cols = { water: ['#a8d0ff', '#d8ecff'], milk: ['#f4f4ee', '#ffffff'], oil: ['#0a0a10', '#22222a'], grain: ['#d8c890', '#b8a870'], slime: ['#60e080', '#b0ffc8'] }[e.col];
        const a = rand(0, TAU), v = rand(20, e.col === 'water' || e.col === 'milk' ? 90 : 35);
        particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: rand(0.2, 0.5), col: cols[randi(0, 1)], decal: e.col !== 'water' && e.col !== 'milk', size: 1 });
        if (Math.random() < 0.35 && dctx) {
          const rr = Math.min(44, 6 + e.age * 4.5), a2 = Math.random() * TAU, d = Math.sqrt(Math.random()) * rr;
          const px = e.x + Math.cos(a2) * d, py = e.y + Math.sin(a2) * d;
          if (!isWall(Math.floor(px / T), Math.floor(py / T)) && !propAt(px, py)) {
            const fn = e.col === 'oil' ? 'oil' : e.col === 'slime' ? 'slime' : e.col === 'grain' ? 'seeds' : 'puddle';
            if (e.col === 'milk') { dctx.fillStyle = 'rgba(240,240,230,0.5)'; dctx.fillRect(px - 3 | 0, py - 1 | 0, 6, 3); }
            else DECOR[fn](dctx, px, py, mkRng(Math.random() * 1e9 | 0));
          }
        }
      }
      continue;
    }
    if (e.type === 'spurt') {   // arterial spray from a fresh body, pulsing with the last heartbeats
      e.age += dt;
      if (e.t <= 0) {
        e.t = 0.025; const beat = Math.max(0, Math.sin(e.age * 9)), v = 40 + 120 * beat * Math.max(0, 1 - e.age / 1.6);
        if (v > 45) for (let k = 0; k < 2; k++) { const a = e.ang + rand(-0.25, 0.25); particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * v * rand(0.6, 1), vy: Math.sin(a) * v * rand(0.6, 1), life: rand(0.12, 0.35), col: Math.random() < 0.6 ? C.blood : '#b01414', decal: true, size: Math.random() < 0.3 ? 2 : 1 }); }
      }
      continue;
    }
    if (e.type === 'pool') {   // blood pool spreading under a body
      e.age += dt;
      if (e.t <= 0 && dctx) {
        e.t = 0.05; const rr = Math.min(e.max, 2 + e.age * 2.2);
        for (let k = 0; k < 4; k++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * rr; dpx(e.x + Math.cos(a) * d * 1.2, e.y + Math.sin(a) * d * 0.85, Math.random() < 0.7 ? '#5a0606' : '#6e0a0a', 2); }
      }
      continue;
    }
    if (Math.abs(e.x - cam.x) > W || Math.abs(e.y - cam.y) > H) continue;
    if (e.type === 'spark' && e.t <= 0) {
      e.t = rand(1.2, 4);
      for (let k = 0; k < 8; k++) particles.push({ x: e.x, y: e.y, vx: rand(-90, 90), vy: rand(-90, 90), life: rand(0.05, 0.2), col: Math.random() < 0.5 ? '#bfe0ff' : '#ffffff', size: 1 });
      tempLights.push({ x: e.x, y: e.y, r: 55, i: 0.9, ttl: 0.08, col: [140, 190, 255] });
      if (player && dist(e.x, e.y, player.x, player.y) < 140) AudioSys.sfx('zap');
    } else if (e.type === 'fire' && e.t <= 0) {
      e.t = 0.06;
      particles.push({ x: e.x + rand(-3, 3), y: e.y + rand(-3, 3), vx: rand(-8, 8), vy: rand(-30, -14), life: rand(0.3, 0.7), col: Math.random() < 0.5 ? '#ff8a20' : '#ffd040', size: 1 });
    }
  }
  if (emitters.some(e => e.dead)) emitters = emitters.filter(e => !e.dead);
}

function zoneAt(x) {
  if (!L.zones) return -1;
  let zi = 0; for (let i = 0; i < L.zones.length; i++) if (x >= L.zones[i].x0) zi = i;
  return zi;
}
function ambientDark() {
  if (!L.zones) return L.ambient;
  const zs = L.zones, f = (cam.x - zs[0].x0) / (zs[1].x0 - zs[0].x0) - 0.5;
  const i = clamp(Math.floor(f), 0, zs.length - 1), j = Math.min(zs.length - 1, i + 1), k = clamp(f - i, 0, 1);
  return zs[i].dark + (zs[j].dark - zs[i].dark) * k;
}

function update(dt) {
  time += dt; fadeIn = Math.max(0, fadeIn - dt);
  if (phase === 'title') { view.x = Math.round(cam.x - W / 2 + Math.sin(time * 0.2) * 30); view.y = Math.round(cam.y - H / 2); updateWorldFx(dt); return; }
  phaseTimer += dt;
  if (phase === 'trans') { if (phaseTimer >= 0.3 && pending) { const f = pending; pending = null; f(); } return; }
  comboTimer -= dt; noteTimer -= dt;
  updatePlayer(dt);
  flowTimer -= dt; if (flowTimer <= 0) { computeFlow(); flowTimer = 0.2; }
  updateEnemies(dt); updateNpcs(dt); updateBullets(dt); updateThrows(dt); updateItems(dt); updateParticles(dt); updateCorpses(dt); updateWorldFx(dt); if (redFlash > 0) redFlash -= dt;
  if (player.alive) {
    const tx = player.x + (mouse.x - W / 2) * 0.35, ty = player.y + (mouse.y - H / 2) * 0.35;
    const k = Math.min(1, dt * 8); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  }
  view.x = Math.round(cam.x - W / 2); view.y = Math.round(cam.y - H / 2);
  shake = Math.max(0, shake - dt * 12);

  const zi = zoneAt(player.x);
  if (zi !== zoneIdx) { if (zoneIdx >= 0) banner(L.zones[zi].name, ''); zoneIdx = zi; }

  if (!cleared && enemies.every(e => !e.alive)) { cleared = true; AudioSys.sfx('clear'); }
  if (phase === 'play' && cleared && player.alive && !player.tied) for (const t of triggers) {
    if (player.x < t.x || player.y < t.y || player.x > t.x + t.w || player.y > t.y + t.h) continue;
    const carry = { weapon: player.weapon, ammo: player.ammo };
    if (sectionIdx + 1 < LEVELS[levelIdx].sections) { AudioSys.sfx('pickup'); transition(() => loadSection(levelIdx, sectionIdx + 1, carry)); }
    else if (levelIdx + 1 < LEVELS.length) transition(() => { tiedDone = true; loadSection(levelIdx + 1, 0, { weapon: 'knife', ammo: 0 }); });
    else { phase = 'end'; showMsg('END OF DEMO', `SCORE ${score} · [R]`); }
    break;
  }
}

// ---------------------------------------------------------------- render
const vignette = (() => {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.62)');
  g.fillStyle = 'rgba(25,10,45,0.13)'; g.fillRect(0, 0, W, H);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,0.09)'; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);   // CRT lines
  return c;
})();
const lightCvs = document.createElement('canvas'); lightCvs.width = W; lightCvs.height = H;
const lctx = lightCvs.getContext('2d');

function renderLighting() {
  const amb = ambientDark(); if (amb <= 0.01) return;
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, W, H);
  lctx.fillStyle = `rgba(4,3,10,${amb})`; lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'destination-out';
  const punch = (x, y, r, i) => {
    const sx = x - view.x, sy = y - view.y; if (sx < -r || sy < -r || sx > W + r || sy > H + r || i <= 0) return;
    const g = lctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    g.addColorStop(0, `rgba(0,0,0,${Math.min(1, i)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g; lctx.fillRect(sx - r, sy - r, r * 2, r * 2);
  };
  if (player.alive) punch(player.x, player.y, 64, 0.8);
  for (const l of lights) punch(l.x, l.y, l.r, l.cur);
  for (const t of tempLights) punch(t.x, t.y, t.r, t.i);
  for (const f of fires) punch(f.x, f.y, (f.r * 3 + 30) * (0.9 + Math.random() * 0.15), 1);
  ctx.drawImage(lightCvs, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, col, a) => {
    const sx = x - view.x, sy = y - view.y; if (sx < -r || sy < -r || sx > W + r || sy > H + r) return;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
  };
  for (const l of lights) if (l.col) glow(l.x, l.y, l.r * 0.8, l.col, 0.16 * l.cur * (0.4 + amb));
  for (const t of tempLights) if (t.col) glow(t.x, t.y, t.r, t.col, 0.3);
  for (const f of fires) { glow(f.x, f.y, f.r * 3 + 20, [255, 110, 20], 0.3 + Math.random() * 0.06); glow(f.x, f.y - 4, f.r * 1.3, [255, 200, 80], 0.25); }
  ctx.globalCompositeOperation = 'source-over';
}

// pixel flame tongues, drawn after lighting so the fire is self-lit
function drawFires() {
  const rows = ['#fff6c0', '#ffe070', '#ffb030', '#ff7a18', '#e8400c', '#a81c08'];
  for (const f of fires) {
    const ox = f.x - view.x, oy = f.y - view.y;
    if (ox < -60 || oy < -60 || ox > W + 60 || oy > H + 60) continue;
    const k = f.r / f.R, fade = Math.min(1, f.t);
    for (const t of f.tongues) {
      if (t.rr > k + 0.05) continue;
      const bx = Math.round(ox + t.dx * f.R), by = Math.round(oy + t.dy * f.R);
      const fl = 0.55 + 0.45 * Math.sin(time * 13 + t.ph) * Math.sin(time * 7.3 + t.ph * 2);
      const h = Math.max(2, Math.round(t.h * (0.55 + 0.6 * fl) * (1.15 - t.rr * 0.5) * fade));
      const sw = Math.sin(time * 9 + t.ph) * 2;
      for (let i = 0; i < h; i++) {
        const fr = i / h, w = Math.max(0, Math.round(t.w * Math.pow(1 - fr, 0.8)));
        const x = bx + Math.round(sw * fr * fr);
        // outer shell
        ctx.fillStyle = rows[Math.min(5, 3 + Math.floor(fr * 3))];
        ctx.fillRect(x - w, by - i, w * 2 + 1, 1);
        // hot core
        const cw = w - 1;
        if (cw >= 0 && fr < 0.75) { ctx.fillStyle = rows[Math.min(3, Math.floor(fr * 3) + (cw > 1 ? 0 : 1))]; ctx.fillRect(x - cw, by - i, cw * 2 + 1, 1); }
      }
    }
  }
}
const BURNT = { id: 'burnt', j: '#231a15', s: '#0e0907', hair: '#0a0705', skin: '#3a2218', legs: '#160f0c' };
function drawActor(a, pal, wk, dead, scale) {
  ctx.save(); ctx.translate(Math.round(a.x), Math.round(a.y));
  let ang = a.ang;
  if (!dead && a.swing > 0) ang += -0.7 + 1.5 * (a.swing / 0.14);
  ctx.rotate(ang);
  if (scale && scale !== 1) ctx.scale(scale, scale);
  if (!dead && wk !== 'tied') {
    const s = Math.round(Math.sin(a.walk) * 2.5);
    ctx.fillStyle = pal.legs; ctx.fillRect(s - 1, -3, 3, 2); ctx.fillRect(-s - 1, 1, 3, 2);
  }
  ctx.drawImage(getSprite(a.burnt ? BURNT : pal, wk), -16, -16);
  if (wk === 'tied') { ctx.fillStyle = '#b8945a'; ctx.fillRect(-2, -7, 1, 15); ctx.fillRect(1, -7, 1, 15); ctx.fillRect(-4, -1, 2, 3); }
  if (a.flash > 0) { const fx = (WEAP[wk] && WEAP[wk].len) || 10; ctx.fillStyle = '#ffe680'; ctx.fillRect(fx, -1, 3, 3); ctx.fillStyle = '#fff'; ctx.fillRect(fx, 0, 2, 1); }
  ctx.restore();
  if (!dead && a.swing > 0 && WEAP[wk] && (WEAP[wk].melee || a.bash > 0)) {
    const r = (WEAP[wk].reach || 15) - 2; ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let t = -0.9; t <= 0.9; t += 0.11) ctx.fillRect(Math.round(a.x + Math.cos(a.ang + t) * r), Math.round(a.y + Math.sin(a.ang + t) * r), 1, 1);
  }
}
function drawAnimal(n, dead) {
  const s = animalSprite(n.kind);
  ctx.save(); ctx.translate(Math.round(n.x), Math.round(n.y)); ctx.rotate(n.ang + (dead ? 0.4 : 0));
  if (!dead && n.kind === 'chicken' && n.state === 'flee') ctx.translate(0, Math.round(Math.sin(time * 40)));
  if (!dead && n.kind === 'rott') ctx.translate(Math.round(Math.sin(n.walk * 2)), 0);
  ctx.drawImage(s, -Math.floor(s.width / 2), -Math.floor(s.height / 2));
  if (dead) { ctx.fillStyle = 'rgba(60,0,0,0.35)'; ctx.fillRect(-s.width / 2, -s.height / 2, s.width, s.height); }
  ctx.restore();
}
function drawNpc(n) {
  if (!n.human) { drawAnimal(n, false); return; }
  if (n.state === 'cower') {
    ctx.save(); ctx.translate(Math.round(n.x + Math.sin(time * 50) * 0.6), Math.round(n.y)); ctx.rotate(n.ang);
    ctx.drawImage(getSprite(n.pal, 'tied'), -16, -16); ctx.restore(); return;
  }
  const seated = (n.role === 'sitter' && n.state !== 'flee') || (n.role === 'act' && /^(tv|eat|toilet|drink)$/.test(n.act));
  drawActor(n, n.pal, 'none', seated);
  if (n.role === 'act') drawAct(n);
  if (n.state === 'flee' && Math.sin(time * 14) > -0.3) { ctx.fillStyle = '#ff3030'; const X = Math.round(n.x), Y = Math.round(n.y) - 11; ctx.fillRect(X, Y, 1, 3); ctx.fillRect(X, Y + 4, 1, 1); }
}
// what a busy resident holds / does, drawn in their own rotated frame
function drawAct(n) {
  ctx.save(); ctx.translate(Math.round(n.x), Math.round(n.y)); ctx.rotate(n.ang);
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const ph = time + n.homeX * 0.37;
  switch (n.act) {
    case 'smoke': { const up = Math.sin(ph * 0.9) > 0.7; R(up ? 3 : 5, up ? 0 : 4, 2, 1, '#e8e0c8'); R(up ? 5 : 7, up ? 0 : 4, 1, 1, Math.sin(ph * 9) > 0 ? '#ff8a20' : '#ffd040'); break; }
    case 'drink': { const up = Math.sin(ph * 0.7) > 0.75; R(up ? 3 : 5, up ? -1 : 3, 4, 2, '#3a6a3a'); R(up ? 7 : 9, up ? -1 : 3, 1, 2, '#c8d8e0'); break; }
    case 'eat': { R(10, -2, 5, 5, '#e8e6dc'); R(11, -1, 3, 3, '#c89040'); const up = Math.sin(ph * 2.2) > 0.4; R(up ? 3 : 7, up ? 0 : 3, 2, 1, '#c8c8d0'); break; }
    case 'toilet': R(5, -4, 4, 9, '#d8d0b8'); R(6, -3, 2, 1, '#6a6458'); R(6, -1, 2, 1, '#6a6458'); R(6, 1, 2, 1, '#6a6458'); break;
    case 'wash': { const s = Math.round(Math.sin(ph * 8) * 1.5); R(6, -3 + s, 2, 2, n.pal.skin); R(6, 2 - s, 2, 2, n.pal.skin); R(8, -1, 2, 2, '#e8e870'); break; }
    case 'cook': { const s = Math.round(Math.sin(ph * 3) * 1.5); R(5, 3 + s, 6, 1, '#8a6a40'); break; }
    case 'fix': R(6, 3, 4, 1, '#9a9aa0'); R(9, 2, 1, 3, '#9a9aa0'); break;
    case 'tv': if (Math.sin(ph * 6) > 0.3) R(3, -1, 2, 3, 'rgba(150,190,255,0.35)'); break;
  }
  ctx.restore();
}
function drawWeaponShape(type) {
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  if (type === 'pistol' || type === 'pm') { R(-3, -1, 7, 2, '#1e1e22'); R(-3, 1, 2, 2, '#1e1e22'); R(-2, -1, 5, 1, '#4a4a55'); }
  else if (type === 'tt') { R(-3, -1, 8, 2, '#18181a'); R(-3, 1, 2, 3, '#3a2a1a'); R(-2, -1, 6, 1, '#505058'); }
  else if (type === 'aps') { R(-4, -1, 9, 2, '#1e1e22'); R(-3, 1, 2, 3, '#5a3a20'); R(-6, 0, 2, 1, '#5a3a20'); }
  else if (type === 'ray') { R(-3, -1, 7, 3, '#8a9aa0'); R(4, 0, 2, 1, '#70ff90'); R(-3, 2, 2, 2, '#5a6a70'); }
  else if (type === 'knife') { R(0, 0, 4, 1, '#d8d8e0'); R(-3, 0, 3, 1, '#5a3a20'); }
  else if (type === 'cleaver') { R(0, -2, 4, 3, '#c8c8d0'); R(-3, 0, 3, 1, '#4a3020'); R(3, 0, 1, 1, '#8a1010'); }
  else if (type === 'bat') { R(-5, 0, 11, 2, '#a07040'); R(1, -1, 5, 1, '#b88050'); }
  else if (type === 'baton') { R(-4, -1, 9, 2, '#151515'); R(-4, -1, 9, 1, '#3a3a3a'); }
  else if (type === 'pipe') { R(-5, -1, 10, 2, '#8a8a80'); R(-5, -1, 10, 1, '#a8a89c'); }
  else if (type === 'zipgun') { R(-3, -1, 7, 2, '#6a6a60'); R(-1, -1, 2, 2, '#c8b060'); R(-3, 1, 2, 2, '#5a3a20'); }
  else if (type === 'shotgun') { R(-6, -1, 5, 2, '#5a3a20'); R(-1, -1, 7, 2, '#2a2a2a'); R(-1, -1, 7, 1, '#4a4a4a'); }
  else if (type === 'aksu') { R(-5, -1, 3, 2, '#2a2a2a'); R(-2, -1, 8, 2, '#1c1c1c'); R(0, 1, 2, 2, '#7a4a20'); }
  else if (type === 'ak' || type === 'ak47') { R(-7, -1, 4, 2, '#7a4820'); R(-3, -1, 11, 2, '#1c1c1c'); R(1, 1, 2, 2, '#2a2a2a'); R(3, -1, 3, 1, '#7a4820'); }
  else if (type === 'ak74') { R(-7, -1, 4, 2, '#5a3418'); R(-3, -1, 12, 2, '#1c1c1c'); R(1, 1, 2, 2, '#8a4a1a'); }
  else if (type === 'rifle') { R(-8, -1, 10, 2, '#6a4020'); R(2, -1, 6, 1, '#2a2a2a'); }
  else if (type === 'grenade') { R(-2, -2, 4, 4, '#3a5a2a'); R(-1, -3, 2, 1, '#999'); R(-2, -2, 4, 1, '#4a6a3a'); }
  else if (type === 'molotov') { R(-3, -1, 5, 3, '#3a6a3a'); R(2, 0, 2, 1, '#c8a060'); R(4, 0, 1, 1, '#ff8a20'); }
}
function drawItem(it) {
  ctx.save(); ctx.translate(Math.round(it.x), Math.round(it.y)); ctx.rotate(it.rot); drawWeaponShape(it.type); ctx.restore();
  if (!it.flying && Math.sin(time * 6 + it.x) > 0.85) { ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(it.x), Math.round(it.y) - 4, 1, 1); }
}
function drawCursor() {
  const x = Math.round(mouse.x), y = Math.round(mouse.y);
  const col = Math.sin(time * 10) > 0 ? '#ff3040' : '#ffffff';
  const arms = [[-4, 0, 3, 1], [2, 0, 3, 1], [0, -4, 1, 3], [0, 2, 1, 3]];
  ctx.fillStyle = '#000'; for (const [dx, dy, w, h] of arms) ctx.fillRect(x + dx - 1, y + dy - 1, w + 2, h + 2);
  ctx.fillStyle = col; for (const [dx, dy, w, h] of arms) ctx.fillRect(x + dx, y + dy, w, h);
  ctx.fillRect(x, y, 1, 1);
}
// arrow at the screen edge: red -> nearest enemy still alive, yellow -> exit once the floor is clear
function drawGuide() {
  if (phase !== 'play' || !player.alive || player.tied) return;
  let tx, ty, col, area = null;
  if (cleared) {
    if (!triggers.length) return;
    let bd = 1e9;
    for (const t of triggers) { const cx = t.x + t.w / 2, cy = t.y + t.h / 2, d = dist(player.x, player.y, cx, cy); if (d < bd) { bd = d; tx = cx; ty = cy; area = t; } }
    col = Math.sin(time * 6) > 0 ? '#ffd040' : '#a07010';
  } else {
    let bd = 1e9;
    for (const e of enemies) { if (!e.alive) continue; const d = dist(player.x, player.y, e.x, e.y); if (d < bd) { bd = d; tx = e.x; ty = e.y; } }
    if (tx === undefined) return;
    col = Math.sin(time * 4) > 0 ? '#ff3040' : '#8a1020';
  }
  const sx = tx - view.x, sy = ty - view.y;
  if (sx > 10 && sy > 10 && sx < W - 10 && sy < H - 10) {
    if (area && Math.sin(time * 6) > 0) {
      ctx.fillStyle = 'rgba(255,210,60,0.85)';
      for (let x = area.x; x < area.x + area.w; x += 3) { ctx.fillRect(x - view.x, area.y - view.y, 1, 1); ctx.fillRect(x - view.x, area.y + area.h - 1 - view.y, 1, 1); }
      for (let y = area.y; y < area.y + area.h; y += 3) { ctx.fillRect(area.x - view.x, y - view.y, 1, 1); ctx.fillRect(area.x + area.w - 1 - view.x, y - view.y, 1, 1); }
    }
    return;
  }
  const a = Math.atan2(sy - H / 2, sx - W / 2);
  const k = Math.min((W / 2 - 10) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 10) / Math.abs(Math.sin(a) || 1e-6));
  ctx.save(); ctx.translate(Math.round(W / 2 + Math.cos(a) * k), Math.round(H / 2 + Math.sin(a) * k)); ctx.rotate(a);
  ctx.fillStyle = '#000'; for (let i = -1; i < 6; i++) ctx.fillRect(i - 3, -(5 - i), 1, (5 - i) * 2 + 1);
  ctx.fillStyle = col; for (let i = 0; i < 5; i++) ctx.fillRect(i - 2, -(4 - i), 1, (4 - i) * 2 + 1);
  ctx.restore();
}
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0a0d'; ctx.fillRect(0, 0, W, H);
  if (!map) return;
  const sx = shake > 0 ? Math.round(rand(-shake, shake)) : 0, sy = shake > 0 ? Math.round(rand(-shake, shake)) : 0;
  ctx.translate(-view.x + sx, -view.y + sy);
  const bx = clamp(view.x - 8, 0, levelCanvas.width), by = clamp(view.y - 8, 0, levelCanvas.height);
  const bw = Math.min(W + 16, levelCanvas.width - bx), bh = Math.min(H + 16, levelCanvas.height - by);
  if (bw > 0 && bh > 0) { ctx.drawImage(levelCanvas, bx, by, bw, bh, bx, by, bw, bh); ctx.drawImage(decal, bx, by, bw, bh, bx, by, bw, bh); }
  const vis = o => o.x > view.x - 24 && o.x < view.x + W + 24 && o.y > view.y - 24 && o.y < view.y + H + 24;
  for (const c of corpses) if (vis(c)) { if (c.animal) drawAnimal({ kind: c.animal, x: c.x, y: c.y, ang: c.ang }, true); else drawActor(c, c.pal, 'dead' + (c.v || 0), true, c.scale); }
  for (const it of items) if (!it.flying && vis(it)) drawItem(it);
  for (const f of fires) {   // scorched, glowing ground under the blaze
    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r + 4);
    g.addColorStop(0, 'rgba(255,170,40,0.55)'); g.addColorStop(0.6, 'rgba(200,50,10,0.45)'); g.addColorStop(1, 'rgba(40,10,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r + 4, (f.r + 4) * 0.8, 0, 0, TAU); ctx.fill();
  }
  for (const n of npcs) if (n.alive && vis(n)) drawNpc(n);
  for (const e of enemies) if (e.alive && e.down > 0 && vis(e)) {
    if (e.dog) drawAnimal({ kind: 'rott', x: e.x, y: e.y, ang: e.ang, walk: 0 }, true);
    else drawActor(e, e.pal, 'dead0', true, e.scale);
    ctx.fillStyle = '#ffe060';
    for (let k = 0; k < 2; k++) ctx.fillRect(Math.round(e.x + Math.cos(time * 7 + k * Math.PI) * 5), Math.round(e.y + Math.sin(time * 7 + k * Math.PI) * 3) - 5, 1, 1);
  }
  for (const e of enemies) if (e.alive && e.down <= 0 && vis(e)) {
    if (e.dog) drawAnimal({ kind: 'rott', x: e.x, y: e.y, ang: e.ang, walk: e.walk, state: e.state }, false);
    else drawActor(e, e.pal, e.weapon || 'none', false, e.scale);
  }
  if (player.alive) drawActor(player, PAL.player, player.tied ? 'tied' : (player.weapon || 'none'), false);
  for (const it of items) if (it.flying) drawItem(it);
  for (const o of throws) { ctx.save(); ctx.translate(Math.round(o.x), Math.round(o.y)); ctx.rotate(o.rot); drawWeaponShape(o.type); ctx.restore(); }
  for (const b of bullets) {
    ctx.fillStyle = b.col || (b.isPlayer ? '#fff2a0' : '#ffb060');
    const n = Math.max(1, Math.ceil(dist(b.px, b.py, b.x, b.y) / 1.5));
    for (let k = 0; k <= n; k++) ctx.fillRect(Math.round(b.px + (b.x - b.px) * k / n), Math.round(b.py + (b.y - b.py) * k / n), 1, 1);
  }
  for (const q of particles) { ctx.fillStyle = q.col; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  renderLighting();
  drawFires();
  if (redFlash > 0) { ctx.fillStyle = `rgba(140,0,0,${Math.min(0.35, redFlash * 1.6)})`; ctx.fillRect(0, 0, W, H); }
  ctx.drawImage(vignette, 0, 0);
  drawGuide();
  const fa = phase === 'trans' ? Math.min(1, phaseTimer / 0.3) : fadeIn / 0.35;
  if (fa > 0) { ctx.fillStyle = `rgba(0,0,0,${fa})`; ctx.fillRect(0, 0, W, H); }
  if (phase !== 'title') drawCursor();
}

// ---------------------------------------------------------------- HUD
function showMsg(t, s) { const m = $('msg'); m.querySelector('.t').textContent = t; m.querySelector('.s').textContent = s; m.style.display = 'block'; }
function hideMsg() { $('msg').style.display = 'none'; }
function banner(t, s) {
  const b = $('banner'); b.querySelector('.t').textContent = t; b.querySelector('.s').textContent = s;
  b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
}
function updateHud() {
  if (phase === 'title' || !player) return;
  const def = LEVELS[levelIdx];
  const where = L.zones ? L.zones[Math.max(0, zoneIdx)].name : L.label;
  $('hl').textContent = `${def.name} · ${where}`;
  $('hs').textContent = String(score).padStart(6, '0');
  $('hc').textContent = noteTimer > 0 ? note : (comboTimer > 0 && combo > 1 ? `x${combo} combo` : '');
  $('hc').style.color = noteTimer > 0 ? '#ff6060' : '#ffd060';
  const w = player.weapon || 'none', W_ = WEAP[w];
  $('hw').textContent = WNAME[w] + (W_.gun ? ` ${player.ammo}/${W_.mag}` : W_.throwable ? ` ×${player.ammo}` : '');
  const sec = 23 * 3600 + 41 * 60 + Math.floor(time), hh = Math.floor(sec / 3600) % 24, mm = Math.floor(sec / 60) % 60, ss = sec % 60;
  $('clock').textContent = `12.10.97 ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  const si = s >= 1 ? Math.floor(s) : s;
  wrap.style.width = W * si + 'px'; wrap.style.height = H * si + 'px';
  wrap.style.fontSize = Math.max(8, si * 6) + 'px';
}
addEventListener('resize', fit); fit();

// ---------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  requestAnimationFrame(frame);   // schedule first: one bad frame must never freeze the game
  const inMenu = phase === 'title' || paused; if (document.body.classList.contains('menu') !== inMenu) document.body.classList.toggle('menu', inMenu);
  try { if (!paused) { if (hitstop > 0) hitstop -= dt; else update(dt); } render(); updateHud(); }
  catch (err) { console.error(err); }
}
loadSection(0, 0, { weapon: 'knife', ammo: 0 }); phase = 'title'; hideMsg(); $('banner').classList.remove('on'); buildMenu();
requestAnimationFrame(frame);

window.__game = { mkEnemy,
  get state() { return { phase, levelIdx, sectionIdx, score, player, enemies, npcs, items, L, cleared, throws, fires, liveProps, emitters }; },
  goto(li, si) { tiedDone = true; loadSection(li, si, { weapon: 'knife', ammo: 0 }); },
  step(n, input) { for (let i = 0; i < n; i++) { if (input) input(i); if (hitstop > 0) hitstop -= 1 / 60; else update(1 / 60); } render(); updateHud(); },
  give(w, ammo) { player.weapon = w; player.ammo = ammo; },
  aim(x, y) { mouse.x = clamp(x - view.x, 0, W - 1); mouse.y = clamp(y - view.y, 0, H - 1); },
  click() { clickQ = true; }, keys,
};
})();
