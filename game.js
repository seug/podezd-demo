'use strict';
(() => {
const W = 320, H = 180, T = 16, TAU = Math.PI * 2;
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d');
ctx.imageSmoothingEnabled = false;
const $ = id => document.getElementById(id);
const wrap = $('wrap');

// ---------------------------------------------------------------- utils
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
const turnTo = (a, target, step) => a + clamp(angDiff(a, target), -step, step);

// ---------------------------------------------------------------- palette
const C = {
  lino1: '#8a7350', lino2: '#7f6a4a', linoLine: '#6a5739', linoSpeck: '#5e4d33',
  conc1: '#5a5f5a', conc2: '#525752', conc3: '#646964', crack: '#3f433f',
  carp1: '#7a2624', carpPat: '#a8503a', carpDark: '#4e1414', carpEdge: '#c9a24a',
  wallTop: '#6b6672', wallTop2: '#625d69', wallFace: '#3d3a44', wallFaceHi: '#4d4a55', wallEdge: '#1a181e',
  blood: '#8a0e0e', blood2: '#5c0808',
};
const PAL = {
  player: { id: 'player', j: '#4a5a3c', s: '#28321f', hair: '#3a2a1c', skin: '#d8a47c', legs: '#1d1d22' },
  thug:   { id: 'thug', j: '#2b44a0', s: '#18286a', hair: '#b98a6a', skin: '#d8a47c', legs: '#1a1f40', stripe: '#e8e8e8' },
  gunman: { id: 'gunman', j: '#2e2525', s: '#120e0e', hair: '#1c1612', skin: '#cf9a74', legs: '#111' },
};
const WEAP = {
  knife:  { melee: true, reach: 17, cd: 0.26 },
  pipe:   { melee: true, reach: 21, cd: 0.4 },
  none:   { melee: true, reach: 14, cd: 0.32 },
  pistol: { melee: false, cd: 0.2, mag: 8 },
};
const WNAME = { knife: 'НОЖ', pipe: 'ТРУБА', pistol: 'ПМ', none: 'КУЛАКИ' };

// ---------------------------------------------------------------- levels
// # wall  . linoleum  , concrete  : carpet  P player  k thug  g gunman  p pistol  n knife  t pipe
const LEVELS = [
  { name: 'Хрущёвка', sub: '3 этаж · осень 1997', map: [
    '##############################',
    '#::::::#........#,,,,,,,,,,,,#',
    '#::P:::#....k...#,,,,,,,,g,,,#',
    '#::::::#........#,,,,,,,,,,,,#',
    '#::::::.........#,,,,,,,,,,,,#',
    '#::::::#........#,,,,,,,,,,,,#',
    '###.#####.#######,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,k,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,k,,,,,,,,,,,,,,,,,,,,,,,,#',
    '######.#######.#######.#######',
    '#........#:::::::::#.........#',
    '#...g....#:::::::::#....k....#',
    '#........#::::p::::#.........#',
    '#........::::::::::.....g....#',
    '#........#:::::::::#.........#',
    '##############################',
  ]},
  { name: 'Рынок', sub: 'подсобка · ночь', map: [
    '##################################',
    '#,,,,,,,,,#,,,,,,,,,,,,,,#,,,,,,,#',
    '#,,P,,,,,,#,,,,,,,,,,,,,,#,,,g,,,#',
    '#,,,,,,,,,,,,,,,,k,,,,,,,,,,,,,,,#',
    '#,,,,,,,,p#,,,,,,,,,,,,,,#,,,,,,,#',
    '#####,#####,,,##,,,,##,,,#####,###',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,##,,,,##,,,,##,,,,##,,,,##,,,,#',
    '#,,##,,,,##,,,,##,,g,##,,,,##,k,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,g,,,,,,,,,,,,,k,,,,,,#',
    '##################################',
  ]},
];

// ---------------------------------------------------------------- state
let levelIdx = 0, map = null, mw = 0, mh = 0, levelCanvas = null, decal = null, dctx = null;
let player = null, enemies = [], items = [], bullets = [], particles = [], corpses = [];
const cam = { x: 0, y: 0 }, view = { x: 0, y: 0 };
let shake = 0, hitstop = 0, time = 0;
let score = 0, combo = 0, comboTimer = 0, levelScoreStart = 0;
let phase = 'title', phaseTimer = 0, flow = null, flowTimer = 0;

const solid = (tx, ty) => tx < 0 || ty < 0 || tx >= mw || ty >= mh || map[ty][tx] === '#';
const solidAt = (x, y) => solid(Math.floor(x / T), Math.floor(y / T));

function loadLevel(i) {
  levelIdx = i; const L = LEVELS[i];
  mh = L.map.length; mw = Math.max(...L.map.map(r => r.length));
  map = []; enemies = []; items = []; bullets = []; particles = []; corpses = [];
  for (let y = 0; y < mh; y++) {
    const row = [];
    for (let x = 0; x < mw; x++) {
      const ch = L.map[y][x] || '#'; let t = ch;
      if (!'#.,:'.includes(ch)) {
        const l = L.map[y][x - 1]; t = l && '.,:'.includes(l) ? l : ',';
        spawn(ch, x * T + T / 2, y * T + T / 2);
      }
      row.push(t);
    }
    map.push(row);
  }
  buildLevelCanvas();
  decal = document.createElement('canvas'); decal.width = mw * T; decal.height = mh * T; dctx = decal.getContext('2d');
  cam.x = player.x; cam.y = player.y;
  clickQ = rightQ = swapQ = false;
  phase = 'play'; phaseTimer = 0; levelScoreStart = score; combo = 0; comboTimer = 0; flow = null; flowTimer = 0;
  hideMsg(); banner(L.name, L.sub);
}

function spawn(ch, x, y) {
  if (ch === 'P') player = { x, y, r: 4.5, ang: 0, weapon: 'knife', ammo: 0, alive: true, cd: 0, swing: 0, walk: 0, flash: 0 };
  else if (ch === 'k') enemies.push(mkEnemy('thug', x, y, Math.random() < 0.5 ? 'pipe' : 'knife'));
  else if (ch === 'g') enemies.push(mkEnemy('gunman', x, y, 'pistol'));
  else if (ch === 'p') items.push(mkItem('pistol', x, y, 8));
  else if (ch === 'n') items.push(mkItem('knife', x, y, 0));
  else if (ch === 't') items.push(mkItem('pipe', x, y, 0));
}
function mkEnemy(kind, x, y, weapon) {
  const a = Math.floor(Math.random() * 4) * Math.PI / 2;
  return { kind, x, y, r: 4.5, ang: a, look: a, weapon, alive: true, state: 'idle', cd: 0, react: 0, down: 0,
    swing: 0, windup: 0, walk: 0, flash: 0, seed: Math.random() * 10 };
}
const mkItem = (type, x, y, ammo) => ({ type, x, y, ammo, vx: 0, vy: 0, rot: Math.random() * TAU, spin: 0, flying: false, t: 0 });

// ---------------------------------------------------------------- level art
function buildLevelCanvas() {
  const c = document.createElement('canvas'); c.width = mw * T; c.height = mh * T;
  const g = c.getContext('2d');
  let seed = levelIdx * 9973 + 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const px = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const isT = (x, y, t) => x >= 0 && y >= 0 && x < mw && y < mh && map[y][x] === t;
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    const t = map[y][x], X = x * T, Y = y * T;
    if (t === '.') {
      px(X, Y, ((x + y) & 1) ? C.lino1 : C.lino2, T, T);
      px(X, Y, C.linoLine, T, 1); px(X, Y, C.linoLine, 1, T);
      for (let k = 0; k < 5; k++) px(X + (rnd() * T | 0), Y + (rnd() * T | 0), C.linoSpeck);
    } else if (t === ',') {
      px(X, Y, C.conc1, T, T);
      for (let k = 0; k < 12; k++) px(X + (rnd() * T | 0), Y + (rnd() * T | 0), rnd() < 0.5 ? C.conc2 : C.conc3);
      if (rnd() < 0.15) { let cx = X + rnd() * T | 0, cy = Y + rnd() * T | 0;
        for (let k = 0; k < 7; k++) { px(cx, cy, C.crack); cx += rnd() < 0.5 ? 1 : 0; cy += rnd() < 0.5 ? 1 : -1; cx = clamp(cx, X, X + T - 1); cy = clamp(cy, Y, Y + T - 1); } }
    } else if (t === ':') {
      px(X, Y, C.carp1, T, T);
      for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) {
        const m = Math.abs(u - 7.5) + Math.abs(v - 7.5);
        if (m > 5.5 && m < 6.6) px(X + u, Y + v, C.carpPat);
        else if (m < 2) px(X + u, Y + v, C.carpDark);
      }
      if (!isT(x - 1, y, ':')) px(X, Y, C.carpEdge, 2, T);
      if (!isT(x + 1, y, ':')) px(X + T - 2, Y, C.carpEdge, 2, T);
      if (!isT(x, y - 1, ':')) px(X, Y, C.carpEdge, T, 2);
      if (!isT(x, y + 1, ':')) px(X, Y + T - 2, C.carpEdge, T, 2);
    }
    if (t !== '#') {
      if (solid(x, y - 1)) px(X, Y, 'rgba(0,0,0,0.32)', T, 3);
      if (solid(x - 1, y)) px(X, Y, 'rgba(0,0,0,0.2)', 2, T);
    }
  }
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    if (map[y][x] !== '#') continue;
    const X = x * T, Y = y * T;
    px(X, Y, C.wallTop, T, T);
    for (let k = 0; k < 6; k++) px(X + (rnd() * T | 0), Y + (rnd() * T | 0), C.wallTop2);
    if (!solid(x, y + 1)) { px(X, Y + T - 5, C.wallFace, T, 5); px(X, Y + T - 5, C.wallFaceHi, T, 1); }
    if (!solid(x - 1, y)) px(X, Y, C.wallEdge, 1, T);
    if (!solid(x + 1, y)) px(X + T - 1, Y, C.wallEdge, 1, T);
    if (!solid(x, y - 1)) px(X, Y, C.wallEdge, T, 1);
    if (!solid(x, y + 1)) px(X, Y + T - 1, C.wallEdge, T, 1);
  }
  levelCanvas = c;
}

// ---------------------------------------------------------------- sprites (procedural placeholders)
const spriteCache = {};
function getSprite(pal, wk) {
  const key = pal.id + wk;
  if (spriteCache[key]) return spriteCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 22;
  const g = c.getContext('2d'), O = 11;
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(O + x, O + y, 1, 1); };
  const line = (x0, y0, x1, y1, col) => {
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) { px(x0, y0, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  // arms first (under body)
  const arm = pal.j;
  if (wk === 'none') { line(0, -5, 3, -4, arm); px(4, -4, pal.skin); line(0, 5, 3, 4, arm); px(4, 4, pal.skin); }
  if (wk === 'knife' || wk === 'pipe') {
    line(0, -5, 3, -4, arm); px(4, -4, pal.skin);
    line(0, 5, 4, 4, arm); px(5, 4, pal.skin);
    if (wk === 'knife') { px(6, 4, '#4a3020'); for (let x = 7; x <= 9; x++) px(x, 4, '#d8d8e0'); }
    else { for (let x = 6; x <= 12; x++) { px(x, 4, '#8a8a80'); px(x, 3, '#a8a89c'); } }
  }
  if (wk === 'pistol') {
    line(0, -5, 5, -1, arm); line(0, 5, 5, 1, arm);
    px(6, -1, pal.skin); px(6, 1, pal.skin); px(6, 0, pal.skin);
    for (let x = 7; x <= 9; x++) px(x, 0, '#222226'); px(7, -1, '#3a3a40');
  }
  if (wk === 'dead') { line(0, -5, -3, -8, arm); px(-4, -9, pal.skin); line(0, 5, 3, 8, arm); px(4, 9, pal.skin); }
  // shoulders: ellipse with shaded rim
  const inBody = (x, y) => ((x + 1) / 2.7) ** 2 + (y / 6.4) ** 2 <= 1;
  for (let y = -7; y <= 7; y++) for (let x = -5; x <= 3; x++) {
    if (!inBody(x, y)) continue;
    const edge = !inBody(x - 1, y) || !inBody(x + 1, y) || !inBody(x, y - 1) || !inBody(x, y + 1);
    px(x, y, edge ? pal.s : pal.j);
  }
  if (pal.stripe) { px(-1, -5, pal.stripe); px(-1, -4, pal.stripe); px(-1, 4, pal.stripe); px(-1, 5, pal.stripe); }
  // head
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
    if (x * x + y * y > 7.5) continue;
    px(x + 1, y, (x >= 2 && Math.abs(y) <= 1) ? pal.skin : pal.hair);
  }
  return (spriteCache[key] = c);
}

// ---------------------------------------------------------------- input
const keys = {}; const mouse = { x: W / 2, y: H / 2, down: false };
let clickQ = false, rightQ = false, swapQ = false;
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'KeyR') restart();
  if (e.code === 'KeyM') AudioSys.toggleMusic();
  if (e.code === 'KeyE') swapQ = true;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('mousemove', e => {
  const r = cvs.getBoundingClientRect();
  mouse.x = clamp((e.clientX - r.left) / r.width * W, 0, W - 1);
  mouse.y = clamp((e.clientY - r.top) / r.height * H, 0, H - 1);
});
addEventListener('mousedown', e => {
  AudioSys.init();
  if (phase === 'title') { startGame(); return; }
  if (e.button === 0) { mouse.down = true; clickQ = true; }
  if (e.button === 2) rightQ = true;
});
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; });

function startGame() {
  $('title').style.display = 'none';
  AudioSys.startMusic();
  score = 0; loadLevel(0);
}
function restart() {
  if (phase === 'title') return;
  if (phase === 'end') { score = 0; loadLevel(0); return; }
  score = levelScoreStart; loadLevel(levelIdx);
}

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
  if (dx) { a.x += dx; if (hitsWall(a.x, a.y, a.r)) a.x -= dx; }
  if (dy) { a.y += dy; if (hitsWall(a.x, a.y, a.r)) a.y -= dy; }
}
function stepToward(a, tx, ty, s) {
  const an = Math.atan2(ty - a.y, tx - a.x);
  moveActor(a, Math.cos(an) * s, Math.sin(an) * s); a.walk += s * 0.16;
}
function los(ax, ay, bx, by) {
  const n = Math.ceil(dist(ax, ay, bx, by) / 4);
  for (let i = 1; i < n; i++) if (solidAt(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false;
  return true;
}
function computeFlow() {
  if (!player.alive) return;
  flow = new Int32Array(mw * mh).fill(-1);
  const sx = Math.floor(player.x / T), sy = Math.floor(player.y / T);
  const q = [sx + sy * mw]; flow[q[0]] = 0;
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % mw, y = (i / mw) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (solid(nx, ny) || flow[nx + ny * mw] >= 0) continue;
      flow[nx + ny * mw] = flow[i] + 1; q.push(nx + ny * mw);
    }
  }
}
function followFlow(e, s) {
  if (!flow) return;
  const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T), here = flow[tx + ty * mw];
  if (here >= 0 && here <= 1 && los(e.x, e.y, player.x, player.y)) {
    e.ang = turnTo(e.ang, Math.atan2(player.y - e.y, player.x - e.x), 0.3);
    stepToward(e, player.x, player.y, s); return;
  }
  let best = null, bv = here < 0 ? 1e9 : here;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = tx + dx, ny = ty + dy;
    if (solid(nx, ny) || (dx && dy && (solid(tx + dx, ty) || solid(tx, ty + dy)))) continue;
    const v = flow[nx + ny * mw];
    if (v >= 0 && v < bv) { bv = v; best = [nx, ny]; }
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

// ---------------------------------------------------------------- combat
function fireBullet(a, ang, owner) {
  const sp = owner === 'player' ? 480 : 270;
  const x = a.x + Math.cos(ang) * 6, y = a.y + Math.sin(ang) * 6;
  bullets.push({ x, y, px: x, py: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, owner, life: 1.2 });
  particles.push({ x: a.x, y: a.y, vx: Math.cos(ang + 1.6) * rand(40, 70), vy: Math.sin(ang + 1.6) * rand(40, 70),
    life: rand(0.15, 0.3), col: '#d4a640', decal: true, size: 1 });
}
function dropWeapon(e, ang) {
  if (!e.weapon) return;
  const it = mkItem(e.weapon, e.x, e.y, e.weapon === 'pistol' ? 3 + (Math.random() * 5 | 0) : 0);
  const s = rand(40, 90), a = ang + rand(-0.8, 0.8);
  it.vx = Math.cos(a) * s; it.vy = Math.sin(a) * s; it.spin = rand(-12, 12);
  items.push(it); e.weapon = null;
}
function bloodSplat(x, y, ang, power) {
  for (let i = 0; i < 70; i++) {
    const r = Math.sqrt(Math.random()) * 6.5, a = Math.random() * TAU;
    dpx(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.random() < 0.5 ? C.blood : C.blood2, 2);
  }
  for (let i = 0; i < 22 * power; i++) {
    const a = ang + rand(-0.55, 0.55), s = rand(40, 150) * power;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.08, 0.35),
      col: Math.random() < 0.6 ? C.blood : C.blood2, decal: true, size: Math.random() < 0.3 ? 2 : 1 });
  }
}
function dpx(x, y, col, size) {
  if (solidAt(x, y)) return;
  dctx.fillStyle = col; dctx.fillRect(Math.floor(x), Math.floor(y), size, size);
}
function kill(e, ang, how) {
  e.alive = false; e.down = 0;
  dropWeapon(e, ang);
  corpses.push({ x: e.x + Math.cos(ang) * 3, y: e.y + Math.sin(ang) * 3, ang: ang + rand(-0.4, 0.4), pal: PAL[e.kind] });
  bloodSplat(e.x, e.y, ang, how === 'pistol' ? 1.3 : 1);
  AudioSys.sfx(how === 'pistol' ? 'death' : 'stab'); AudioSys.sfx('death');
  hitstop = 0.055; shake = Math.max(shake, 3);
  combo = comboTimer > 0 ? combo + 1 : 1; comboTimer = 2.5; score += 100 * combo;
}
function knockDown(e, ang) {
  e.down = 1.8; e.state = 'hunt'; e.windup = 0;
  dropWeapon(e, ang);
  moveActor(e, Math.cos(ang) * 5, Math.sin(ang) * 5);
  AudioSys.sfx('punch'); shake = Math.max(shake, 1.5);
}
function killPlayer(ang) {
  const p = player; if (!p.alive) return;
  p.alive = false;
  corpses.push({ x: p.x, y: p.y, ang: ang + rand(-0.4, 0.4), pal: PAL.player });
  bloodSplat(p.x, p.y, ang, 1.2);
  AudioSys.sfx('death'); AudioSys.sfx('die');
  shake = 5; hitstop = 0.1;
  if (phase === 'play') { phase = 'dead'; phaseTimer = 0; showMsg('ТЫ МЁРТВ', 'R — ЗАНОВО'); }
}

function playerAttack(clicked) {
  const p = player; if (p.cd > 0) return;
  const wp = p.weapon || 'none';
  if (wp === 'pistol') {
    if (p.ammo <= 0) { if (clicked) { AudioSys.sfx('click'); p.cd = 0.15; } return; }
    p.ammo--; p.cd = WEAP.pistol.cd; p.flash = 0.05;
    fireBullet(p, p.ang + rand(-0.03, 0.03), 'player');
    AudioSys.sfx('shot'); shake = Math.max(shake, 2.5); makeNoise(p.x, p.y, 230);
    return;
  }
  const w = WEAP[wp]; p.cd = w.cd; p.swing = 0.14; AudioSys.sfx('swing');
  let best = null, bd = 1e9;
  for (const e of enemies) {
    if (!e.alive) continue;
    const d = dist(p.x, p.y, e.x, e.y);
    if (d > w.reach + e.r) continue;
    if (d > 8 && Math.abs(angDiff(p.ang, Math.atan2(e.y - p.y, e.x - p.x))) > 1.1) continue;
    if (!los(p.x, p.y, e.x, e.y)) continue;
    if (d < bd) { bd = d; best = e; }
  }
  if (best) { if (wp !== 'none' || best.down > 0) kill(best, p.ang, wp); else knockDown(best, p.ang); }
  makeNoise(p.x, p.y, 40);
}
function nearestItem(p, r) {
  let best = null, bd = r;
  for (const it of items) { if (it.flying) continue; const d = dist(p.x, p.y, it.x, it.y); if (d < bd) { bd = d; best = it; } }
  return best;
}
function take(p, it) { p.weapon = it.type; p.ammo = it.ammo; items.splice(items.indexOf(it), 1); AudioSys.sfx('pickup'); }
function throwWeapon(p) {
  const it = mkItem(p.weapon, p.x + Math.cos(p.ang) * 5, p.y + Math.sin(p.ang) * 5, p.ammo);
  it.vx = Math.cos(p.ang) * 330; it.vy = Math.sin(p.ang) * 330; it.spin = 28; it.flying = true;
  items.push(it); p.weapon = null; p.ammo = 0; AudioSys.sfx('swing');
}

// ---------------------------------------------------------------- update
function updatePlayer(dt) {
  const p = player; if (!p.alive) { clickQ = rightQ = swapQ = false; return; }
  let mx = 0, my = 0;
  if (keys.KeyW || keys.ArrowUp) my--; if (keys.KeyS || keys.ArrowDown) my++;
  if (keys.KeyA || keys.ArrowLeft) mx--; if (keys.KeyD || keys.ArrowRight) mx++;
  const len = Math.hypot(mx, my), sp = 100;
  if (len) { moveActor(p, mx / len * sp * dt, my / len * sp * dt); p.walk += sp * dt * 0.16; }
  p.ang = Math.atan2(mouse.y + view.y - p.y, mouse.x + view.x - p.x);
  p.cd -= dt; p.swing -= dt; p.flash -= dt;
  if (p.weapon === 'pistol' ? (mouse.down || clickQ) : clickQ) playerAttack(clickQ);
  clickQ = false;
  if (rightQ) { rightQ = false; if (p.weapon) throwWeapon(p); else { const it = nearestItem(p, 16); if (it) take(p, it); } }
  if (swapQ) {
    swapQ = false; const it = nearestItem(p, 16);
    if (it) { if (p.weapon) items.push(mkItem(p.weapon, p.x, p.y, p.ammo)); take(p, it); }
  }
}

function canSee(e, d, toP) {
  if (d > 180 || phaseTimer < 1.2) return false; // short grace at level start
  const cone = e.state === 'idle' ? 1.15 : 2.2;
  if (d > 18 && Math.abs(angDiff(e.ang, toP)) > cone) return false;
  return los(e.x, e.y, player.x, player.y);
}
function updateEnemies(dt) {
  const p = player;
  for (const e of enemies) {
    if (!e.alive) continue;
    e.cd -= dt; e.swing -= dt; e.flash -= dt;
    if (e.down > 0) { e.down -= dt; if (e.down <= 0) { e.state = 'hunt'; e.react = 0.2; } continue; }
    const d = dist(e.x, e.y, p.x, p.y), toP = Math.atan2(p.y - e.y, p.x - e.x);
    const sees = p.alive && canSee(e, d, toP);
    if (sees && e.state !== 'alert') { e.state = 'alert'; e.react = rand(0.22, 0.42); }
    else if (!sees && e.state === 'alert') e.state = 'hunt';

    if (e.windup > 0) {
      e.windup -= dt; e.ang = turnTo(e.ang, toP, dt * 6);
      if (e.windup <= 0) {
        e.swing = 0.14; AudioSys.sfx('swing');
        const reach = WEAP[e.weapon || 'none'].reach + p.r;
        if (p.alive && d < reach + 2 && Math.abs(angDiff(e.ang, toP)) < 1.2 && los(e.x, e.y, p.x, p.y)) killPlayer(e.ang);
      }
      continue;
    }
    if (e.state === 'idle') { e.ang = e.look + Math.sin(time * 0.7 + e.seed) * 0.6; continue; }
    if (!p.alive) continue;
    if (e.state === 'alert') {
      e.ang = turnTo(e.ang, toP, dt * 10);
      if (e.react > 0) { e.react -= dt; continue; }
      if (e.weapon === 'pistol') {
        if (d > 130) stepToward(e, p.x, p.y, 55 * dt);
        if (e.cd <= 0 && Math.abs(angDiff(e.ang, toP)) < 0.25) {
          fireBullet(e, e.ang + rand(-0.07, 0.07), 'enemy'); e.flash = 0.05; e.cd = rand(0.55, 0.95);
          AudioSys.sfx('shot', true); makeNoise(e.x, e.y, 160);
        }
      } else {
        const reach = WEAP[e.weapon || 'none'].reach;
        if (d > reach - 3) stepToward(e, p.x, p.y, (e.weapon ? 84 : 76) * dt);
        if (d < reach + p.r && e.cd <= 0) { e.windup = 0.17; e.cd = 0.6; }
      }
    } else if (e.state === 'hunt') followFlow(e, 70 * dt);
  }
  // separation
  for (let i = 0; i < enemies.length; i++) for (let j = i + 1; j < enemies.length; j++) {
    const a = enemies[i], b = enemies[j]; if (!a.alive || !b.alive) continue;
    const d = dist(a.x, a.y, b.x, b.y), m = a.r + b.r;
    if (d < m && d > 0.01) {
      const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, push = (m - d) / 2;
      moveActor(a, -nx * push, -ny * push); moveActor(b, nx * push, ny * push);
    }
  }
}
function updateBullets(dt) {
  for (const b of bullets) {
    b.px = b.x; b.py = b.y; b.life -= dt;
    const steps = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 3);
    for (let s = 0; s < steps && b.life > 0; s++) {
      b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
      if (solidAt(b.x, b.y)) {
        for (let k = 0; k < 5; k++) particles.push({ x: b.x - b.vx * 0.005, y: b.y - b.vy * 0.005, vx: rand(-60, 60), vy: rand(-60, 60), life: rand(0.05, 0.15), col: '#ffd080', size: 1 });
        b.life = 0; break;
      }
      const ang = Math.atan2(b.vy, b.vx);
      if (b.owner === 'player') {
        for (const e of enemies) if (e.alive && dist(b.x, b.y, e.x, e.y) < e.r + 1) { kill(e, ang, 'pistol'); b.life = 0; break; }
      } else if (player.alive && dist(b.x, b.y, player.x, player.y) < player.r) { killPlayer(ang); b.life = 0; }
    }
  }
  bullets = bullets.filter(b => b.life > 0);
}
function updateItems(dt) {
  for (const it of items) {
    const sp = Math.hypot(it.vx, it.vy);
    if (sp < 4 && !it.flying) { it.vx = it.vy = 0; continue; }
    const steps = Math.ceil(sp * dt / 3);
    for (let s = 0; s < steps; s++) {
      const nx = it.x + it.vx * dt / steps;
      if (solidAt(nx, it.y)) { it.vx *= -0.3; it.flying = false; AudioSys.sfx('thud'); } else it.x = nx;
      const ny = it.y + it.vy * dt / steps;
      if (solidAt(it.x, ny)) { it.vy *= -0.3; it.flying = false; } else it.y = ny;
      if (it.flying) for (const e of enemies) {
        if (!e.alive || e.down > 0 || dist(it.x, it.y, e.x, e.y) > e.r + 3) continue;
        knockDown(e, Math.atan2(it.vy, it.vx)); it.flying = false; it.vx *= -0.25; it.vy *= -0.25; break;
      }
    }
    it.rot += it.spin * dt;
    if (it.flying) { it.t += dt; if (it.t > 0.45) it.flying = false; }
    else { const f = Math.exp(-6 * dt); it.vx *= f; it.vy *= f; it.spin *= f; }
  }
}
function updateParticles(dt) {
  for (const q of particles) {
    q.life -= dt;
    const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt;
    if (solidAt(nx, ny)) { q.vx = q.vy = 0; } else { q.x = nx; q.y = ny; }
    q.vx *= Math.exp(-4 * dt); q.vy *= Math.exp(-4 * dt);
    if (q.life <= 0 && q.decal) dpx(q.x, q.y, q.col, q.size);
  }
  particles = particles.filter(q => q.life > 0);
}

function update(dt) {
  time += dt;
  if (phase === 'title') { view.x = Math.round(cam.x - W / 2 + Math.sin(time * 0.2) * 30); view.y = Math.round(cam.y - H / 2); return; }
  comboTimer -= dt; phaseTimer += dt;
  updatePlayer(dt);
  flowTimer -= dt; if (flowTimer <= 0) { computeFlow(); flowTimer = 0.2; }
  updateEnemies(dt); updateBullets(dt); updateItems(dt); updateParticles(dt);
  // camera leans toward the cursor
  if (player.alive) {
    const tx = player.x + (mouse.x - W / 2) * 0.35, ty = player.y + (mouse.y - H / 2) * 0.35;
    const k = Math.min(1, dt * 8); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  }
  view.x = Math.round(cam.x - W / 2); view.y = Math.round(cam.y - H / 2);
  shake = Math.max(0, shake - dt * 12);

  if (phase === 'play' && enemies.every(e => !e.alive)) {
    phase = 'clear'; phaseTimer = 0; AudioSys.sfx('clear');
    showMsg('ЧИСТО', levelIdx + 1 < LEVELS.length ? 'дальше…' : '');
  }
  if (phase === 'clear' && phaseTimer > 2.2) {
    if (levelIdx + 1 < LEVELS.length) loadLevel(levelIdx + 1);
    else { phase = 'end'; showMsg('КОНЕЦ ДЕМО', `СЧЁТ ${score} · R — ЗАНОВО`); }
  }
}

// ---------------------------------------------------------------- render
const vignette = (() => {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.62)');
  g.fillStyle = 'rgba(25,10,45,0.13)'; g.fillRect(0, 0, W, H);
  g.fillStyle = gr; g.fillRect(0, 0, W, H); return c;
})();

function drawActor(a, pal, wk, dead) {
  ctx.save(); ctx.translate(Math.round(a.x), Math.round(a.y));
  let ang = a.ang;
  if (!dead && a.swing > 0) ang += -0.7 + 1.5 * (a.swing / 0.14);
  ctx.rotate(ang);
  if (!dead) {
    const s = Math.round(Math.sin(a.walk) * 2.5);
    ctx.fillStyle = pal.legs; ctx.fillRect(s - 1, -3, 3, 2); ctx.fillRect(-s - 1, 1, 3, 2);
  }
  ctx.drawImage(getSprite(pal, wk), -11, -11);
  if (a.flash > 0) { ctx.fillStyle = '#ffe680'; ctx.fillRect(10, -1, 3, 3); ctx.fillStyle = '#fff'; ctx.fillRect(10, 0, 2, 1); }
  ctx.restore();
  if (!dead && a.swing > 0 && WEAP[wk] && WEAP[wk].melee) {
    const r = WEAP[wk].reach - 2; ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let t = -0.9; t <= 0.9; t += 0.11) ctx.fillRect(Math.round(a.x + Math.cos(a.ang + t) * r), Math.round(a.y + Math.sin(a.ang + t) * r), 1, 1);
  }
}
function drawItem(it) {
  ctx.save(); ctx.translate(Math.round(it.x), Math.round(it.y)); ctx.rotate(it.rot);
  if (it.type === 'pistol') {
    ctx.fillStyle = '#1e1e22'; ctx.fillRect(-3, -1, 7, 2); ctx.fillRect(-3, 1, 2, 2);
    ctx.fillStyle = '#4a4a55'; ctx.fillRect(-2, -1, 5, 1);
  } else if (it.type === 'knife') {
    ctx.fillStyle = '#d8d8e0'; ctx.fillRect(0, 0, 4, 1); ctx.fillStyle = '#5a3a20'; ctx.fillRect(-3, 0, 3, 1);
  } else {
    ctx.fillStyle = '#8a8a80'; ctx.fillRect(-5, -1, 10, 2); ctx.fillStyle = '#a8a89c'; ctx.fillRect(-5, -1, 10, 1);
  }
  ctx.restore();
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
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0a0d'; ctx.fillRect(0, 0, W, H);
  if (!map) return;
  const sx = shake > 0 ? Math.round(rand(-shake, shake)) : 0, sy = shake > 0 ? Math.round(rand(-shake, shake)) : 0;
  ctx.translate(-view.x + sx, -view.y + sy);
  ctx.drawImage(levelCanvas, 0, 0); ctx.drawImage(decal, 0, 0);
  for (const c of corpses) drawActor(c, c.pal, 'dead', true);
  for (const it of items) if (!it.flying) drawItem(it);
  for (const e of enemies) if (e.alive && e.down > 0) {
    drawActor(e, PAL[e.kind], 'dead', true);
    ctx.fillStyle = '#ffe060';
    for (let k = 0; k < 2; k++) ctx.fillRect(Math.round(e.x + Math.cos(time * 7 + k * Math.PI) * 5), Math.round(e.y + Math.sin(time * 7 + k * Math.PI) * 3) - 5, 1, 1);
  }
  for (const e of enemies) if (e.alive && e.down <= 0) drawActor(e, PAL[e.kind], e.weapon || 'none', false);
  if (player.alive) drawActor(player, PAL.player, player.weapon || 'none', false);
  for (const it of items) if (it.flying) drawItem(it);
  for (const b of bullets) {
    ctx.fillStyle = b.owner === 'player' ? '#fff2a0' : '#ffb060';
    const n = Math.max(1, Math.ceil(dist(b.px, b.py, b.x, b.y) / 1.5));
    for (let k = 0; k <= n; k++) ctx.fillRect(Math.round(b.px + (b.x - b.px) * k / n), Math.round(b.py + (b.y - b.py) * k / n), 1, 1);
  }
  for (const q of particles) { ctx.fillStyle = q.col; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(vignette, 0, 0);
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
  $('hl').textContent = `${LEVELS[levelIdx].name} · врагов: ${enemies.filter(e => e.alive).length}`;
  $('hs').textContent = String(score).padStart(6, '0');
  $('hc').textContent = comboTimer > 0 && combo > 1 ? `x${combo} комбо` : '';
  const w = player.weapon || 'none';
  $('hw').textContent = WNAME[w] + (w === 'pistol' ? ` ${player.ammo}/${WEAP.pistol.mag}` : '');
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
  if (hitstop > 0) hitstop -= dt; else update(dt);
  render(); updateHud();
  requestAnimationFrame(frame);
}
loadLevel(0); phase = 'title'; $('banner').classList.remove('on');
requestAnimationFrame(frame);

window.__game = { get state() { return { phase, levelIdx, score, player, enemies, items }; } }; // debug hook
})();
