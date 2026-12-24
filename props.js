'use strict';
// Prop + decor catalog, all drawn procedurally as pixel art.
// Props: w,h in tiles; block 0 = walk-through, 1 = low (blocks walking, not bullets), 2 = tall (blocks bullets & sight).
const PROPS = {}, DECOR = {};
function mkRng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const pick = (r, arr) => arr[r() * arr.length | 0];
function shade(hex, a) {
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, v + a));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
}
(() => {
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
const P = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); };
const disc = (g, cx, cy, r, c) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) P(g, cx + x, cy + y, c); };
const ring = (g, cx, cy, r, c) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = x * x + y * y; if (d <= r * r + r * 0.6 && d >= (r - 1) * (r - 1) + (r - 1) * 0.6) P(g, cx + x, cy + y, c); } };
const ln = (g, x0, y0, x1, y1, c) => {
  x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { P(g, x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
};
const add = (name, w, h, block, draw, extra) => { PROPS[name] = Object.assign({ w, h, block, draw }, extra || {}); };
const WARM = [255, 205, 135];

// ------------------------------------------------------------ apartment
add('sofa', 2, 1, 1, (g, X, Y, r, v) => {
  const c = v || pick(r, ['#6a4a3a', '#4a5a72', '#6e3a48', '#5a6a3a']);
  R(g, X + 1, Y + 2, 30, 12, shade(c, -25)); R(g, X + 1, Y + 2, 30, 3, shade(c, -55));
  R(g, X + 1, Y + 2, 3, 12, shade(c, -45)); R(g, X + 28, Y + 2, 3, 12, shade(c, -45));
  R(g, X + 4, Y + 5, 11, 8, c); R(g, X + 16, Y + 5, 12, 8, c);
  R(g, X + 4, Y + 5, 11, 1, shade(c, 25)); R(g, X + 16, Y + 5, 12, 1, shade(c, 25));
});
add('bed', 1, 2, 1, (g, X, Y, r, v) => {
  const c = v || pick(r, ['#5a6a9a', '#8a4a4a', '#6a7a4a']);
  R(g, X + 1, Y + 1, 14, 30, '#4a3424'); R(g, X + 2, Y + 2, 12, 28, '#d8d0c0'); R(g, X + 3, Y + 3, 10, 5, '#f0ece0');
  R(g, X + 2, Y + 11, 12, 19, c); for (let k = 0; k < 4; k++) R(g, X + 2, Y + 13 + k * 4, 12, 1, shade(c, -30));
});
add('table', 1, 1, 1, (g, X, Y, r, v) => {
  if (v === 'cloth') { R(g, X + 1, Y + 1, 14, 14, '#e0e0e8'); for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if ((i + j) % 2) R(g, X + 1 + i * 2, Y + 1 + j * 2, 2, 2, '#c04a4a'); }
  else { R(g, X + 2, Y + 2, 12, 12, '#6e4e30'); R(g, X + 2, Y + 2, 12, 1, '#8a6440'); R(g, X + 2, Y + 13, 12, 1, '#4e3420'); }
  if (r() < 0.7) R(g, X + 5, Y + 4, 2, 4, pick(r, ['#3a6a3a', '#6a4a20', '#c8d0d8']));
  if (r() < 0.6) { disc(g, X + 10, Y + 9, 2, '#e8e8e0'); P(g, X + 10, Y + 9, '#a05030'); }
  if (r() < 0.4) R(g, X + 4, Y + 10, 3, 2, '#c8c0a0');
});
add('chair', 1, 1, 0, (g, X, Y, r) => {
  const s = [[5, 3, 6, 2], [5, 11, 6, 2], [3, 5, 2, 6], [11, 5, 2, 6]][r() * 4 | 0];
  R(g, X + 5, Y + 5, 6, 6, '#6e4e30'); R(g, X + 5, Y + 5, 6, 1, '#8a6440'); R(g, X + s[0], Y + s[1], s[2], s[3], '#4e3420');
});
add('wardrobe', 1, 1, 2, (g, X, Y) => {
  R(g, X + 1, Y + 1, 14, 14, '#5a3e28'); R(g, X + 1, Y + 1, 14, 2, '#7a5638'); R(g, X + 1, Y + 14, 14, 1, '#3a2818');
  R(g, X + 8, Y + 3, 1, 11, '#3a2818'); P(g, X + 7, Y + 8, '#c8a860'); P(g, X + 9, Y + 8, '#c8a860');
});
add('tv', 1, 1, 1, (g, X, Y) => {
  R(g, X + 2, Y + 3, 12, 11, '#3a2a20'); R(g, X + 3, Y + 4, 10, 8, '#222226'); R(g, X + 4, Y + 5, 8, 6, '#5a8aa8');
  R(g, X + 4, Y + 5, 8, 1, '#8ab8d0'); P(g, X + 12, Y + 12, '#c03030');
}, { light: { r: 34, col: [90, 150, 255], i: 0.45, flicker: 2 } });
add('fridge', 1, 1, 2, (g, X, Y) => {
  R(g, X + 2, Y + 1, 12, 14, '#d8d8d0'); R(g, X + 2, Y + 1, 12, 1, '#f0f0ea'); R(g, X + 2, Y + 14, 12, 1, '#9a9a94');
  R(g, X + 2, Y + 6, 12, 1, '#b0b0a8'); R(g, X + 11, Y + 3, 1, 3, '#777');
});
add('stove', 1, 1, 1, (g, X, Y, r) => {
  R(g, X + 1, Y + 1, 14, 14, '#e0e0d8'); R(g, X + 1, Y + 14, 14, 1, '#a0a098');
  for (const [a, b] of [[3, 3], [9, 3], [3, 9], [9, 9]]) ring(g, X + a + 2, Y + b + 2, 2, '#222');
  if (r() < 0.6) { disc(g, X + 11, Y + 5, 3, pick(r, ['#a03020', '#3a5a9a', '#c8c8c8'])); P(g, X + 11, Y + 5, '#fff'); }
});
add('sink', 1, 1, 1, (g, X, Y) => {
  R(g, X + 2, Y + 3, 12, 10, '#c8c8c0'); R(g, X + 4, Y + 5, 8, 6, '#8a9aa0'); R(g, X + 7, Y + 3, 2, 3, '#9a9a9a'); P(g, X + 8, Y + 8, '#3a4a50');
});
add('tub', 2, 1, 1, (g, X, Y) => {
  R(g, X + 1, Y + 2, 30, 12, '#e8e8e0'); R(g, X + 3, Y + 4, 26, 8, '#a8bcc8'); R(g, X + 3, Y + 4, 26, 1, '#c8d8e0');
  R(g, X + 22, Y + 9, 5, 2, '#a07040'); R(g, X + 26, Y + 5, 2, 2, '#888');
});
add('toilet', 1, 1, 1, (g, X, Y) => {
  R(g, X + 4, Y + 1, 8, 4, '#e8e8e0'); R(g, X + 4, Y + 1, 8, 1, '#fff'); disc(g, X + 8, Y + 9, 4, '#e0e0d8'); disc(g, X + 8, Y + 9, 2, '#8aa0a8');
});
add('plant', 1, 1, 1, (g, X, Y, r) => {
  disc(g, X + 8, Y + 8, 4, '#8a4a2a');
  for (let k = 0; k < 24; k++) P(g, X + 8 + (r() * 12 - 6 | 0), Y + 8 + (r() * 12 - 6 | 0), pick(r, ['#3a7a3a', '#2a5a2a', '#5a9a4a']));
});
add('bike', 1, 1, 1, (g, X, Y) => {
  for (const x of [4, 12]) { ring(g, X + x, Y + 10, 3, '#4c4c54'); P(g, X + x, Y + 10, '#9a9aa0'); }
  for (const o of [0, 1]) { ln(g, X + 4, Y + 9 + o, X + 7, Y + 5 + o, '#b02020'); ln(g, X + 7, Y + 5 + o, X + 11, Y + 5 + o, '#c83028'); ln(g, X + 11, Y + 5 + o, X + 12, Y + 9 + o, '#b02020'); ln(g, X + 7, Y + 9 + o, X + 11, Y + 5 + o, '#8a1818'); }
  R(g, X + 10, Y + 3, 4, 2, '#a8a8ac'); R(g, X + 5, Y + 3, 4, 2, '#5a4030');
});
add('lift', 2, 2, 2, (g, X, Y, r) => {
  R(g, X, Y, 32, 32, '#3e3e44'); R(g, X + 2, Y + 2, 28, 28, '#4a4a52'); R(g, X + 4, Y + 22, 24, 8, '#6a6a72');
  R(g, X + 15, Y + 22, 2, 8, '#2a2a2e'); R(g, X + 4, Y + 22, 24, 1, '#8a8a92'); P(g, X + 29, Y + 24, '#c03030');
  for (let k = 0; k < 14; k++) P(g, X + 5 + k * 2 - (k % 2), Y + 8 + (r() * 6 | 0), pick(r, ['#c8c8c8', '#c84040', '#4a8ac8']));
});
add('chute', 1, 1, 1, (g, X, Y) => { R(g, X + 2, Y + 2, 12, 12, '#55554c'); R(g, X + 4, Y + 4, 8, 8, '#3a3a34'); R(g, X + 4, Y + 4, 8, 1, '#6a6a60'); });
add('elec', 1, 1, 1, (g, X, Y) => {
  R(g, X + 2, Y + 2, 12, 12, '#3e4e3e'); R(g, X + 3, Y + 3, 10, 10, '#4e5e4e'); R(g, X + 7, Y + 4, 2, 3, '#e8c020'); R(g, X + 6, Y + 7, 2, 3, '#e8c020');
  for (let k = 0; k < 5; k++) P(g, X + 4 + k * 2, Y + 12, '#111');
}, { emit: 'spark' });
add('mailbox', 1, 1, 1, (g, X, Y) => {
  R(g, X + 1, Y + 3, 14, 10, '#5a6a4e'); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) R(g, X + 2 + i * 3, Y + 4 + j * 3, 2, 2, '#3a4a32');
});
add('bags', 1, 1, 1, (g, X, Y, r) => {   // a full heap of tied garbage bags
  const bag = (cx, cy, q, c) => { disc(g, cx, cy, q, shade(c, -16)); disc(g, cx, cy - 1, q - 1, c); R(g, cx - q + 2, cy - q + 1, q, 1, shade(c, 46)); R(g, cx - q + 1, cy - q + 2, 1, 3, shade(c, 34)); P(g, cx + 1, cy, shade(c, 28)); P(g, cx + 2, cy + 1, shade(c, 28)); R(g, cx, cy - q, 2, 2, '#a89a70'); };
  const cs = ['#34343c', '#2e3a44', '#3e3a34'], f = r() < 0.5 ? 0 : 1;
  bag(X + (f ? 9 : 7), Y + 5, 4, pick(r, cs)); bag(X + (f ? 11 : 4), Y + 10, 4, pick(r, cs)); bag(X + (f ? 5 : 10), Y + 10, 5, pick(r, cs));
  if (r() < 0.6) R(g, X + 3 + (r() * 9 | 0), Y + 13, 3, 2, pick(r, ['#d8d0b8', '#3a7a3a', '#a03828']));
});
add('mattress', 2, 1, 0, (g, X, Y) => {
  R(g, X + 1, Y + 2, 30, 12, '#a89a78'); R(g, X + 1, Y + 2, 30, 1, '#c8b898');
  for (let k = 0; k < 5; k++) disc(g, X + 6 + k * 5, Y + 8, 1, '#7a6a4a'); R(g, X + 18, Y + 5, 5, 4, '#7a5a3a');
});

add('rubble', 1, 1, 1, (g, X, Y, r) => {   // a high pile: broken slabs, bricks and boards
  R(g, X + 1, Y + 3, 14, 12, '#3c3a38'); R(g, X, Y + 6, 16, 7, '#3c3a38');
  for (let k = 0; k < 15; k++) { const w = 3 + (r() * 4 | 0), h = 2 + (r() * 3 | 0), x = X + (r() * (16 - w) | 0), y = Y + 12 - (k * 0.75 | 0) + (r() * 2 | 0), c = pick(r, ['#7a7872', '#8c8a82', '#6a6862', '#8a4a34']); R(g, x, y, w, h, shade(c, -34)); R(g, x, y, w, h - 1, c); R(g, x, y, w, 1, shade(c, 26)); }
  const y0 = Y + 4 + (r() * 3 | 0), y1 = Y + 8 + (r() * 4 | 0); for (const o of [0, 1, 2]) ln(g, X + 1, y0 + o, X + 14, y1 + o, ['#b08a58', '#8a6438', '#4e3420'][o]);
  ln(g, X + 11, Y + 1, X + 8, Y + 9, '#8a4a28');
});
add('hole', 1, 1, 0, (g, X, Y, r) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot(x - 7.5, y - 7.5) + (r() - 0.5) * 2.5;
    if (d < 5.5) P(g, X + x, Y + y, '#050406'); else if (d < 7) P(g, X + x, Y + y, pick(r, ['#5a5a54', '#3a3a36', '#7a7a74']));
  }
  ln(g, X + 3, Y + 6, X + 9, Y + 9, '#6a3a20');
});
add('rope', 1, 1, 0, (g, X, Y) => {
  for (let k = 0; k < 6; k++) P(g, X + 4 + (k % 3), Y + 6 + (k >> 1), '#b8945a');
  for (let y = Y; y < Y + 16; y += 2) P(g, X + 7, y, '#c8a46a');
  R(g, X + 6, Y, 3, 2, '#8a8a8a');
});
add('liftopen', 2, 2, 2, (g, X, Y) => {
  R(g, X, Y, 32, 32, '#3e3e44'); R(g, X + 3, Y + 3, 26, 26, '#c8b890'); R(g, X + 4, Y + 4, 24, 24, '#a89870');
  R(g, X + 2, Y + 22, 4, 9, '#6a6a72'); R(g, X + 26, Y + 22, 4, 9, '#6a6a72'); R(g, X + 8, Y + 6, 16, 3, '#ffe8b0');
}, { light: { r: 50, col: [255, 230, 170], i: 0.8 } });

// ------------------------------------------------------------ market
add('counter', 1, 1, 1, (g, X, Y, r, v) => {
  R(g, X, Y + 3, 16, 10, '#7a5a3a'); R(g, X, Y + 3, 16, 1, '#9a7a52'); R(g, X, Y + 12, 16, 1, '#4a3420'); R(g, X, Y + 7, 16, 1, '#6a4a2e');
  const n = 3 + (r() * 3 | 0);
  for (let k = 0; k < n; k++) {
    const gx = X + 2 + (r() * 11 | 0), gy = Y + 5 + (r() * 5 | 0);
    if (v === 'veg') disc(g, gx, gy, 1, pick(r, ['#b08a50', '#e07020', '#7aa04a', '#c02a2a']));
    else if (v === 'pets') R(g, gx, gy, 3, 2, pick(r, ['#c8b060', '#8a6a3a']));
    else if (v === 'meat') R(g, gx, gy, 3, 2, pick(r, ['#a03030', '#c05050', '#e0c0a0']));
    else if (v === 'dairy') disc(g, gx, gy, 1, pick(r, ['#f0f0e8', '#e8d890']));
    else if (v === 'junk') R(g, gx, gy, 2, 2, pick(r, ['#555', '#777', '#8a6a3a', '#2a2a2a']));
    else if (v === 'weird') P(g, gx, gy, pick(r, ['#7aff9a', '#c080ff', '#ff8a30']));
  }
});
const PRODUCE = { potato: ['#b08a50', '#8a6a3a'], cabbage: ['#8ab85a', '#6a9a4a'], carrot: ['#e07020', '#c05010'], apple: ['#c02a2a', '#e04a3a'],
  tomato: ['#d03020', '#e85030'], melon: ['#3a7a2a', '#5a9a3a'], onion: ['#c8a060', '#e0c080'], fish: ['#8a9aa8', '#a8b8c0'] };
add('crate', 1, 1, 1, (g, X, Y, r, v) => {
  const kind = PRODUCE[v] ? v : pick(r, Object.keys(PRODUCE)), c = PRODUCE[kind], big = kind === 'cabbage' || kind === 'melon';
  R(g, X + 1, Y + 1, 14, 14, '#9a7a4a'); R(g, X + 2, Y + 2, 12, 12, '#6a5030');
  for (let k = 0; k < (big ? 5 : 14); k++) disc(g, X + 4 + (r() * 8 | 0), Y + 4 + (r() * 8 | 0), big ? 2 : 1, pick(r, c));
  R(g, X + 1, Y + 1, 14, 1, '#b89a6a');
});
add('sack', 1, 1, 1, (g, X, Y) => { disc(g, X + 8, Y + 8, 5, '#b8a070'); disc(g, X + 8, Y + 8, 3, '#c8b080'); R(g, X + 7, Y + 2, 3, 2, '#8a7040'); });
add('cage', 1, 1, 1, (g, X, Y, r, v) => {
  R(g, X + 2, Y + 2, 12, 12, '#3a3020'); R(g, X + 3, Y + 3, 10, 10, '#c8b060');
  const a = v || pick(r, ['bird', 'puppy', 'kitten', 'rabbit', 'parrot']);
  if (a === 'bird') { disc(g, X + 8, Y + 8, 2, '#8a8a9a'); P(g, X + 10, Y + 8, '#e8c020'); }
  else if (a === 'parrot') { disc(g, X + 8, Y + 8, 2, '#3ac04a'); P(g, X + 7, Y + 7, '#e04030'); P(g, X + 10, Y + 8, '#222'); }
  else if (a === 'puppy') { R(g, X + 5, Y + 6, 6, 4, '#9a6a3a'); R(g, X + 10, Y + 6, 2, 3, '#7a4a2a'); }
  else if (a === 'kitten') { R(g, X + 5, Y + 7, 5, 3, '#9a9a9a'); P(g, X + 10, Y + 7, '#888'); }
  else { disc(g, X + 8, Y + 8, 2, '#e8e8e8'); P(g, X + 10, Y + 6, '#e8e8e8'); P(g, X + 10, Y + 10, '#e8e8e8'); }
  for (let x = 2; x <= 13; x += 2) R(g, X + x, Y + 2, 1, 12, 'rgba(170,170,170,0.85)');
  R(g, X + 2, Y + 2, 12, 1, '#aaa'); R(g, X + 2, Y + 13, 12, 1, '#aaa');
});
add('aquarium', 1, 1, 1, (g, X, Y, r) => {
  R(g, X + 1, Y + 3, 14, 10, '#2a3a40'); R(g, X + 2, Y + 4, 12, 8, '#3a7aa0'); R(g, X + 2, Y + 4, 12, 1, '#7ab8d8');
  for (let k = 0; k < 3; k++) R(g, X + 3 + (r() * 9 | 0), Y + 6 + (r() * 4 | 0), 2, 1, pick(r, ['#ff8a20', '#ffd020', '#e04040']));
}, { light: { r: 24, col: [80, 160, 255], i: 0.35 } });
add('carcass', 1, 1, 1, (g, X, Y) => {
  R(g, X + 7, Y + 1, 2, 2, '#888'); R(g, X + 4, Y + 3, 8, 11, '#a83030'); R(g, X + 5, Y + 4, 6, 9, '#c04040');
  for (let k = 0; k < 3; k++) R(g, X + 5, Y + 5 + k * 3, 6, 1, '#e8c8b0'); R(g, X + 4, Y + 13, 8, 1, '#7a2020');
});
add('butcher', 1, 1, 1, (g, X, Y, r) => {
  disc(g, X + 8, Y + 8, 6, '#7a5a3a'); disc(g, X + 8, Y + 8, 4, '#9a7a52'); R(g, X + 7, Y + 5, 5, 3, '#c8c8d0'); R(g, X + 5, Y + 6, 2, 1, '#4a3020');
  for (let k = 0; k < 6; k++) P(g, X + 4 + (r() * 8 | 0), Y + 8 + (r() * 4 | 0), '#8a1010');
});
add('fence', 1, 1, 1, (g, X, Y) => {
  R(g, X, Y + 7, 16, 2, '#7a5a34'); R(g, X, Y + 7, 16, 1, '#9a7a4a'); R(g, X + 1, Y + 5, 2, 6, '#5a4024'); R(g, X + 13, Y + 5, 2, 6, '#5a4024');
});
add('hay', 1, 1, 1, (g, X, Y, r) => {
  R(g, X + 1, Y + 2, 14, 12, '#c8a848');
  for (let k = 0; k < 30; k++) P(g, X + 1 + (r() * 14 | 0), Y + 2 + (r() * 12 | 0), pick(r, ['#e0c060', '#a88a30', '#d8b850']));
  R(g, X + 1, Y + 6, 14, 1, '#8a6a20'); R(g, X + 1, Y + 10, 14, 1, '#8a6a20');
});
add('trough', 2, 1, 1, (g, X, Y) => { R(g, X + 1, Y + 4, 30, 8, '#5a4a3a'); R(g, X + 3, Y + 6, 26, 4, '#3a5a6a'); R(g, X + 3, Y + 6, 26, 1, '#6a8a9a'); });
add('milk', 1, 1, 1, (g, X, Y) => { disc(g, X + 8, Y + 8, 5, '#a8acb0'); disc(g, X + 8, Y + 8, 3, '#c8ccd0'); disc(g, X + 8, Y + 8, 1, '#6a6e72'); });
add('tyre', 1, 1, 1, (g, X, Y, r) => {   // a stack of old tyres
  const ox = r() < 0.5 ? 1 : 0;
  disc(g, X + 8, Y + 9, 6, '#26262a'); R(g, X + 3, Y + 12, 2, 1, '#4a4a50'); R(g, X + 8, Y + 14, 3, 1, '#4a4a50');
  disc(g, X + 7 + ox, Y + 7, 6, '#3a3a40'); ring(g, X + 7 + ox, Y + 7, 6, '#54545c'); ring(g, X + 7 + ox, Y + 7, 4, '#2c2c30'); disc(g, X + 7 + ox, Y + 7, 2, '#0c0c0e');
});
add('scrap', 1, 1, 0, (g, X, Y, r) => {   // flat litter of tin and boards: walked over
  for (let k = 0; k < 7; k++) R(g, X + 1 + (r() * 10 | 0), Y + 1 + (r() * 10 | 0), 2 + (r() * 5 | 0), 1 + (r() * 2 | 0), pick(r, ['rgba(106,106,106,0.5)', 'rgba(138,90,58,0.5)', 'rgba(74,74,74,0.6)', 'rgba(130,130,122,0.45)', 'rgba(122,58,42,0.5)']));
});
add('tvpile', 1, 1, 1, (g, X, Y, r) => {
  for (let k = 0; k < 2; k++) { const x = X + 1 + k * 5, y = Y + 2 + k * 4; R(g, x, y, 10, 8, '#3a3a3a'); R(g, x + 1, y + 1, 6, 5, pick(r, ['#2a3a3a', '#4a5a5a'])); R(g, x + 8, y + 2, 1, 4, '#666'); }
});
const barrel = (g, X, Y, r, fire) => {
  disc(g, X + 8, Y + 8, 6, '#4a3a2a'); ring(g, X + 8, Y + 8, 6, '#2a2018'); ring(g, X + 8, Y + 8, 4, '#5a4a3a');
  if (fire) { disc(g, X + 8, Y + 8, 3, '#2a1a10'); for (let k = 0; k < 9; k++) P(g, X + 6 + (r() * 5 | 0), Y + 6 + (r() * 5 | 0), pick(r, ['#ff8a20', '#ffd040', '#e04010'])); }
};
add('barrel', 1, 1, 1, (g, X, Y, r) => barrel(g, X, Y, r, false));
add('barrelfire', 1, 1, 1, (g, X, Y, r) => barrel(g, X, Y, r, true), { light: { r: 80, col: [255, 130, 40], i: 0.9, flicker: 2 }, emit: 'fire' });
add('radio', 1, 1, 1, (g, X, Y) => {
  R(g, X + 2, Y + 4, 12, 8, '#5a4030'); R(g, X + 3, Y + 5, 5, 6, '#2a2a2a'); for (let k = 0; k < 3; k++) R(g, X + 9, Y + 5 + k * 2, 4, 1, '#c8a860'); R(g, X + 12, Y + 1, 1, 3, '#999');
});
add('bench', 2, 1, 1, (g, X, Y) => {
  R(g, X + 1, Y + 4, 30, 8, '#6a5038'); for (let k = 0; k < 3; k++) R(g, X + 1, Y + 5 + k * 3, 30, 1, '#8a6a48'); R(g, X + 2, Y + 12, 2, 2, '#333'); R(g, X + 28, Y + 12, 2, 2, '#333');
});
add('cart', 1, 1, 1, (g, X, Y) => {
  R(g, X + 2, Y + 3, 12, 10, '#5a5a5e'); R(g, X + 3, Y + 4, 10, 8, '#3a3a3e'); R(g, X + 4, Y + 5, 5, 4, '#9a7a4a'); R(g, X + 8, Y + 7, 4, 4, '#8a6a3a'); R(g, X + 14, Y + 6, 2, 4, '#777');
});
add('crystal', 1, 1, 1, (g, X, Y, r) => {
  R(g, X + 3, Y + 8, 10, 5, '#2c2038'); R(g, X + 5, Y + 6, 7, 3, '#3c2a4e'); R(g, X + 4, Y + 12, 8, 2, '#221a2c');
  for (let k = 0; k < 4; k++) { const x = X + 3 + (r() * 9 | 0), y = Y + 4 + (r() * 8 | 0); ln(g, x, y + 3, x + 1, y - 2, '#c080ff'); ln(g, x + 1, y + 3, x + 2, y - 1, '#8a40d0'); P(g, x + 1, y - 2, '#f0d0ff'); }
}, { light: { r: 40, col: [180, 90, 255], i: 0.6, pulse: 1 } });
add('meteor', 1, 1, 1, (g, X, Y, r) => {
  disc(g, X + 8, Y + 8, 5, '#2a2626'); R(g, X + 4, Y + 3, 7, 3, '#4a4040'); R(g, X + 3, Y + 6, 4, 3, '#3e3636');
  for (let k = 0; k < 45; k++) { const a = r() * 6.28, d = r() * 6; P(g, X + 8 + Math.cos(a) * d, Y + 8 + Math.sin(a) * d, pick(r, ['#3a3434', '#4a4040', '#2a2626'])); }
  for (let k = 0; k < 6; k++) P(g, X + 5 + (r() * 7 | 0), Y + 5 + (r() * 7 | 0), pick(r, ['#ff8a30', '#ffc060']));
}, { light: { r: 46, col: [255, 120, 40], i: 0.6, pulse: 1 } });
add('alienjar', 1, 1, 1, (g, X, Y) => {
  R(g, X + 4, Y + 2, 8, 12, '#2a4a3a'); R(g, X + 5, Y + 3, 6, 10, '#4ad07a'); R(g, X + 5, Y + 3, 6, 1, '#9affc0');
  disc(g, X + 8, Y + 8, 2, '#c8c0a8'); P(g, X + 7, Y + 7, '#111'); P(g, X + 9, Y + 7, '#111'); R(g, X + 4, Y + 1, 8, 2, '#888');
}, { light: { r: 38, col: [80, 255, 140], i: 0.55, pulse: 1 } });
add('alienbody', 2, 1, 1, (g, X, Y) => {
  R(g, X + 1, Y + 2, 30, 12, '#5a5e66'); R(g, X + 1, Y + 2, 30, 1, '#7a7e86');
  R(g, X + 8, Y + 6, 14, 4, '#9aa4a0'); disc(g, X + 24, Y + 8, 4, '#a8b2ae'); P(g, X + 26, Y + 7, '#111'); P(g, X + 26, Y + 9, '#111');
  R(g, X + 10, Y + 5, 8, 1, '#9aa4a0'); R(g, X + 10, Y + 10, 8, 1, '#9aa4a0'); for (let k = 0; k < 5; k++) P(g, X + 12 + k * 2, Y + 11, '#4aff7a');
}, { light: { r: 40, col: [90, 255, 150], i: 0.45, pulse: 1 } });
add('ufopart', 2, 2, 1, (g, X, Y) => {
  disc(g, X + 16, Y + 16, 13, '#6a6e78'); disc(g, X + 16, Y + 16, 10, '#8a8e98'); disc(g, X + 16, Y + 16, 5, '#4a4e58');
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; P(g, X + 16 + Math.cos(a) * 11, Y + 16 + Math.sin(a) * 11, '#5affff'); }
  ln(g, X + 6, Y + 22, X + 14, Y + 28, '#2a2a30'); ln(g, X + 7, Y + 21, X + 12, Y + 29, '#2a2a30');
}, { light: { r: 64, col: [80, 255, 255], i: 0.6, pulse: 1 } });

// ------------------------------------------------------------ market passages
add('gatepost', 1, 1, 2, (g, X, Y) => {
  R(g, X + 4, Y + 2, 8, 12, '#3a3c40'); R(g, X + 5, Y + 3, 6, 10, '#5a5e64'); R(g, X + 5, Y + 3, 6, 1, '#7a7e84');
  R(g, X + 6, Y + 6, 4, 1, '#a03020'); R(g, X + 6, Y + 9, 4, 1, '#a03020');
});
add('gate', 1, 1, 0, (g, X, Y) => {   // swung-open iron gate leaf lying against the post
  for (let k = 0; k < 4; k++) R(g, X + 1 + k * 4, Y + 1, 1, 14, '#4a4c50');
  R(g, X, Y + 2, 16, 1, '#5a5c60'); R(g, X, Y + 13, 16, 1, '#5a5c60'); ln(g, X, Y + 13, X + 15, Y + 2, '#5a5c60');
});
add('boom', 1, 1, 0, (g, X, Y) => {   // raised border barrier seen from above
  R(g, X + 6, Y, 4, 16, '#e8e4d8'); for (let k = 0; k < 4; k++) R(g, X + 6, Y + k * 4, 4, 2, '#c02020');
});
add('booth', 2, 2, 2, (g, X, Y) => {
  R(g, X + 1, Y + 1, 30, 30, '#2a3a2a'); R(g, X + 3, Y + 3, 26, 26, '#4a5e48'); R(g, X + 3, Y + 3, 26, 2, '#6a8066');
  R(g, X + 6, Y + 8, 20, 8, '#8ab0c0'); R(g, X + 7, Y + 9, 18, 6, '#a8d0e0'); R(g, X + 12, Y + 20, 8, 4, '#c8b030');
}, { light: { r: 60, col: [180, 230, 255], i: 0.7, flicker: 2 } });
add('container', 2, 2, 2, (g, X, Y, r, v) => {
  const c = v || pick(r, ['#6a2a1e', '#1e3a6a', '#2a5a2a']);
  R(g, X, Y, 32, 32, shade(c, -30)); for (let k = 0; k < 8; k++) R(g, X + 1 + k * 4, Y + 1, 2, 30, c);
  R(g, X, Y, 32, 1, shade(c, 30)); R(g, X + 3, Y + 12, 6, 3, '#e8e0c8');
});

// ------------------------------------------------------------ decor (walk-through, baked into floor)
const dec = (name, fn) => { DECOR[name] = fn; };
dec('trash', (g, x, y, r) => R(g, x, y, 2 + (r() * 3 | 0), 1 + (r() * 2 | 0), pick(r, ['#d0c8b0', '#e8e0d0', '#a8a090', '#c8b8a0'])));
dec('bottle', (g, x, y, r) => { const c = pick(r, ['#3a6a3a', '#6a4a20', '#2a4a2a', '#c8d8e0']); if (r() < 0.5) R(g, x, y, 4, 2, c); else R(g, x, y, 2, 4, c); });
dec('butt', (g, x, y) => { P(g, x, y, '#e8e0c8'); P(g, x + 1, y, '#c08040'); });
dec('dirt', (g, x, y, r) => { for (let k = 0; k < 16; k++) P(g, x + (r() * 9 | 0) - 4, y + (r() * 7 | 0) - 3, 'rgba(40,30,20,0.45)'); });
dec('puddle', (g, x, y, r) => { const w = 5 + (r() * 6 | 0); R(g, x - w / 2, y - 1, w, 3, 'rgba(30,45,60,0.55)'); R(g, x - w / 2 + 1, y - 2, w - 2, 5, 'rgba(30,45,60,0.4)'); P(g, x - w / 2 + 2, y - 1, 'rgba(200,220,255,0.5)'); });
dec('clothes', (g, x, y, r) => { const c = pick(r, ['#3a4a8a', '#8a3a3a', '#d8d8d0', '#3a3a3a', '#6a7a3a']); R(g, x - 3, y - 2, 7, 4, c); R(g, x - 4, y - 1, 2, 4, c); R(g, x + 3, y - 1, 2, 4, c); R(g, x - 3, y - 2, 7, 1, shade(c, 25)); });
dec('shoes', (g, x, y) => { R(g, x, y, 3, 2, '#222'); R(g, x + 1, y + 3, 3, 2, '#222'); });
dec('paper', (g, x, y) => { R(g, x, y, 5, 4, '#d8d0b8'); R(g, x + 1, y + 1, 3, 1, '#8a8478'); });
dec('leaf', (g, x, y, r) => R(g, x, y, 3, 2, pick(r, ['#7aa04a', '#5a8a3a', '#9ab85a'])));
dec('feather', (g, x, y) => { P(g, x, y, '#e8e8e8'); P(g, x + 1, y + 1, '#d0d0d0'); });
dec('straw', (g, x, y, r) => { for (let k = 0; k < 5; k++) P(g, x + (r() * 6 | 0), y + (r() * 3 | 0), pick(r, ['#d8b850', '#c8a040'])); });
dec('manure', (g, x, y) => { disc(g, x, y, 2, '#4a3218'); P(g, x, y - 1, '#5a4228'); });
dec('blood', (g, x, y, r) => { for (let k = 0; k < 14; k++) P(g, x + (r() * 7 | 0) - 3, y + (r() * 7 | 0) - 3, pick(r, ['#5a1010', '#4a0c0c'])); });
dec('glass', (g, x, y, r) => { for (let k = 0; k < 4; k++) P(g, x + (r() * 5 | 0), y + (r() * 5 | 0), '#b8d0d8'); });
dec('oil', (g, x, y) => { for (const [a, b, w] of [[-3, -1, 5], [-2, 0, 7], [-4, 1, 6], [-1, 2, 3]]) R(g, x + a, y + b, w, 1, 'rgba(10,10,15,0.32)'); P(g, x, y, 'rgba(120,130,160,0.22)'); });
dec('slime', (g, x, y, r) => { for (let k = 0; k < 9; k++) R(g, (x >> 1) * 2 + (r() * 5 - 2 | 0) * 2, (y >> 1) * 2 + (r() * 3 - 1 | 0) * 2, 2, 2, pick(r, ['rgba(40,130,54,0.7)', 'rgba(60,170,70,0.6)', 'rgba(24,80,34,0.7)'])); P(g, x, y, '#a0e090'); });
dec('tentacle', (g, x, y, r) => { let a = r() * 6.28; for (let k = 0; k < 16; k++) { P(g, x, y, '#7a3a90'); P(g, x + 1, y, '#5a2a70'); a += r() - 0.5; x += Math.cos(a); y += Math.sin(a); } });
dec('seeds', (g, x, y, r) => { for (let k = 0; k < 5; k++) P(g, x + (r() * 5 | 0), y + (r() * 4 | 0), '#3a2a1a'); });
dec('ash', (g, x, y, r) => { for (let k = 0; k < 10; k++) P(g, x + (r() * 8 | 0) - 4, y + (r() * 6 | 0) - 3, pick(r, ['#2a2a2a', '#3a3a3a', '#555'])); });
dec('rubble', (g, x, y, r) => { for (let k = 0; k < 7; k++) R(g, x + (r() * 10 | 0) - 5, y + (r() * 10 | 0) - 5, 1 + (r() * 2 | 0), 1, pick(r, ['rgba(122,122,116,0.5)', 'rgba(70,70,66,0.6)', 'rgba(140,134,124,0.45)'])); });
dec('scorch', (g, x, y, r) => { for (let k = 0; k < 60; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * 14; P(g, x + Math.cos(a) * d, y + Math.sin(a) * d, pick(r, ['rgba(10,8,6,0.6)', 'rgba(30,24,18,0.5)'])); } });
dec('bulb', (g, x, y) => { P(g, x, y, '#fff0c0'); P(g, x - 1, y, '#e0c080'); P(g, x + 1, y, '#e0c080'); P(g, x, y - 1, '#555'); P(g, x, y - 2, '#444'); });
dec('cable', (g, x, y, r, isFloor) => {
  let a = r() * 6.28; const c = pick(r, ['#111', '#1a1a1a', '#2a1a1a']);
  for (let k = 0; k < 70; k++) { if (!isFloor(x, y)) a += Math.PI; else P(g, x, y, c); a += (r() - 0.5) * 0.5; x += Math.cos(a); y += Math.sin(a); }
});

// ------------------------------------------------------------ forest, swamp, quarry
const crown = (g, cx, cy, rad, r, cols) => {   // a fir seen from above: ragged rays, darker below, lighter on top
  for (let lay = 0; lay < 3; lay++) { const R0 = rad * (1 - lay * 0.3), n = 9 + lay, a0 = r() * 6.28;
    for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.28, len = R0 * (0.75 + r() * 0.3); for (let d = 0; d < len; d++) { const w = Math.max(1, (1 - d / len) * R0 * 0.5 | 0); R(g, cx + Math.cos(a) * d - w / 2, cy + Math.sin(a) * d - w / 2, w, w, cols[lay]); } } }
  P(g, cx, cy, shade(cols[2], 25));
};
PROPS.crown = { draw: crown };
add('tree', 1, 1, 2, (g, X, Y, r) => { R(g, X + 3, Y + 9, 12, 6, 'rgba(0,0,0,0.3)'); crown(g, X + 8, Y + 7, 10, r, pick(r, [['#14261a', '#1d3824', '#2a4a30'], ['#182a18', '#223c20', '#31502c'], ['#1a2a22', '#24402e', '#2f543a']])); });
add('birch', 1, 1, 2, (g, X, Y, r) => { for (let k = 0; k < 40; k++) R(g, X + r() * 16, Y + r() * 14, 2, 2, pick(r, ['#5a6a2a', '#7a7a30', '#8a7028', '#4a5a26'])); R(g, X + 6, Y + 6, 4, 4, '#d8d4c8'); P(g, X + 7, Y + 7, '#2a2a2a'); P(g, X + 9, Y + 8, '#2a2a2a'); });
add('stump', 1, 1, 1, (g, X, Y) => { disc(g, X + 8, Y + 8, 5, '#3e2c1c'); disc(g, X + 8, Y + 8, 4, '#9a7a4e'); ring(g, X + 8, Y + 8, 3, '#7a5c38'); P(g, X + 8, Y + 8, '#5a4028'); R(g, X + 2, Y + 10, 3, 2, '#3e2c1c'); });
add('log', 2, 1, 1, (g, X, Y, r) => { R(g, X + 1, Y + 5, 30, 7, '#4a3422'); R(g, X + 1, Y + 5, 30, 2, '#6a4c30'); R(g, X + 28, Y + 5, 3, 7, '#a88858'); for (let k = 0; k < 6; k++) R(g, X + 2 + r() * 24, Y + 5 + r() * 5, 3, 1, '#4a6a2c'); });
add('boulder', 1, 1, 1, (g, X, Y, r) => { disc(g, X + 8, Y + 9, 6, '#4a4a46'); disc(g, X + 7, Y + 8, 5, '#6e6e66'); disc(g, X + 6, Y + 6, 2, '#8a8a80'); for (let k = 0; k < 5; k++) P(g, X + 4 + r() * 9, Y + 5 + r() * 8, '#4a6a34'); });
add('bush', 1, 1, 0, (g, X, Y, r) => { for (let k = 0; k < 34; k++) R(g, X + 1 + r() * 12, Y + 1 + r() * 12, 3, 2, pick(r, ['#22381e', '#2e4a26', '#3a5a2c'])); if (r() < 0.4) for (let k = 0; k < 5; k++) P(g, X + 3 + r() * 10, Y + 3 + r() * 10, '#a02030'); });
add('reeds', 1, 1, 0, (g, X, Y, r) => { for (let k = 0; k < 9; k++) { const x = X + 1 + r() * 14 | 0, y = Y + 4 + r() * 11 | 0, h = 5 + r() * 6 | 0; R(g, x, y - h, 1, h, pick(r, ['#6a7a3a', '#8a8a48', '#56682e'])); if (r() < 0.4) R(g, x, y - h - 2, 1, 3, '#4a2e1a'); } });
add('tent', 2, 2, 2, (g, X, Y) => { R(g, X + 1, Y + 3, 30, 26, '#3a4426'); R(g, X + 2, Y + 4, 28, 11, '#5a6638'); R(g, X + 2, Y + 15, 28, 2, '#767f4c'); R(g, X + 13, Y + 21, 6, 8, '#1a1e12'); ln(g, X, Y, X + 3, Y + 5, '#c8b890'); ln(g, X + 31, Y, X + 28, Y + 5, '#c8b890'); });
add('campfire', 1, 1, 1, (g, X, Y) => { for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; R(g, X + 7 + Math.cos(a) * 6, Y + 7 + Math.sin(a) * 5, 3, 2, k % 2 ? '#6e6e66' : '#56564e'); } ln(g, X + 4, Y + 10, X + 12, Y + 6, '#3a2414'); ln(g, X + 4, Y + 6, X + 12, Y + 10, '#4a3018'); R(g, X + 6, Y + 6, 4, 4, '#ff8a20'); R(g, X + 7, Y + 7, 2, 2, '#ffe080'); }, { light: { r: 90, col: [255, 150, 60], i: 0.95, flicker: 2 }, emit: 'fire' });
add('boat', 2, 1, 1, (g, X, Y) => { R(g, X + 3, Y + 2, 25, 12, '#4a3a2a'); R(g, X + 28, Y + 5, 3, 6, '#4a3a2a'); R(g, X + 5, Y + 4, 22, 8, '#7a6444'); R(g, X + 10, Y + 3, 3, 10, '#4a3a2a'); R(g, X + 20, Y + 3, 3, 10, '#4a3a2a'); ln(g, X + 6, Y + 13, X + 26, Y + 15, '#a88858'); });
add('crane', 2, 2, 2, (g, X, Y) => { R(g, X + 2, Y + 4, 28, 24, '#8a6a18'); R(g, X + 4, Y + 6, 24, 20, '#c89a20'); R(g, X + 6, Y + 8, 9, 8, '#5a7a88'); R(g, X + 16, Y + 12, 16, 3, '#3a3a3a'); for (let k = 0; k < 6; k++) R(g, X + 5 + k * 4, Y + 24, 2, 3, '#7a4a1a'); R(g, X, Y + 1, 32, 3, '#2a2a2a'); R(g, X, Y + 28, 32, 3, '#2a2a2a'); });
// ------------------------------------------------------------ hidden dock and submarine
add('sub', 20, 5, 2, (g, X, Y, r) => {
  const W = 320, H = 80; for (let x = 0; x < W; x++) { const e = x < 46 ? Math.sqrt(1 - ((46 - x) / 46) ** 2) : x > 250 ? Math.max(0.08, 1 - ((x - 250) / 70) ** 1.6) : 1, h = Math.round(36 * e); R(g, X + x, Y + 40 - h, 1, h * 2, '#14181a'); R(g, X + x, Y + 41 - h, 1, h * 2 - 4, '#20272a'); R(g, X + x, Y + 40 - h * 0.6, 1, h, '#2c3538'); if (x % 18 === 0) R(g, X + x, Y + 40 - h, 1, h * 2, '#181e20'); }
  R(g, X + 100, Y + 24, 74, 32, '#14181a'); R(g, X + 103, Y + 26, 68, 26, '#3a464a'); R(g, X + 103, Y + 26, 68, 3, '#505e62'); disc(g, X + 160, Y + 39, 4, '#14181a'); R(g, X + 118, Y + 36, 14, 3, '#a02020'); R(g, X + 122, Y + 33, 6, 9, '#a02020');
  for (let k = 0; k < 5; k++) { disc(g, X + 192 + k * 11, Y + 33, 4, '#161b1d'); disc(g, X + 192 + k * 11, Y + 47, 4, '#161b1d'); } for (let k = 0; k < 60; k++) R(g, X + 40 + r() * 220, Y + 12 + r() * 58, 3, 1, pick(r, ['#4a3424', '#5a3a22', '#26302e'])); });
add('torpedo', 2, 1, 1, (g, X, Y) => { R(g, X + 1, Y + 4, 27, 8, '#2e3a34'); R(g, X + 1, Y + 4, 27, 2, '#4a5a50'); R(g, X + 28, Y + 5, 2, 6, '#a02020'); R(g, X + 30, Y + 6, 1, 4, '#a02020'); R(g, X + 1, Y + 2, 3, 12, '#1a221e'); R(g, X + 10, Y + 4, 1, 8, '#1a221e'); });
add('console', 1, 1, 1, (g, X, Y, r) => { R(g, X + 1, Y + 1, 14, 14, '#2a3232'); R(g, X + 2, Y + 2, 12, 6, '#0e1a16'); for (let k = 0; k < 8; k++) P(g, X + 3 + r() * 10, Y + 3 + r() * 4, '#5aff9a'); for (let k = 0; k < 8; k++) P(g, X + 3 + (k % 4) * 3, Y + 10 + (k > 3 ? 2 : 0), pick(r, ['#ff4030', '#ffd040', '#5aff5a', '#888'])); }, { light: { r: 34, col: [80, 255, 160], i: 0.4, flicker: 2 } });
add('bunk', 1, 2, 1, (g, X, Y, r) => { R(g, X + 1, Y + 1, 14, 30, '#3a3e42'); R(g, X + 2, Y + 2, 12, 28, pick(r, ['#5a6058', '#4e5868', '#665e50'])); R(g, X + 3, Y + 3, 10, 5, '#b8b4a4'); R(g, X + 2, Y + 20, 12, 1, '#2a2e30'); R(g, X + 1, Y + 1, 1, 30, '#6a7076'); R(g, X + 14, Y + 1, 1, 30, '#6a7076'); });
add('pump', 1, 1, 1, (g, X, Y) => { R(g, X + 1, Y + 1, 14, 14, '#1e2a30'); R(g, X + 2, Y + 2, 12, 12, '#3a6a7a'); disc(g, X + 8, Y + 8, 4, '#24424e'); disc(g, X + 8, Y + 8, 3, '#7ad0e8'); R(g, X + 7, Y, 2, 4, '#9aa8ac'); R(g, X + 2, Y + 13, 12, 1, '#d8b020'); }, { light: { r: 46, col: [90, 200, 255], i: 0.7, pulse: 1 } });
add('reactor', 4, 4, 2, (g, X, Y) => { disc(g, X + 32, Y + 32, 31, '#14181a'); disc(g, X + 32, Y + 32, 29, '#3a4448'); disc(g, X + 32, Y + 32, 24, '#1a2022'); disc(g, X + 32, Y + 32, 20, '#1a5a34'); disc(g, X + 32, Y + 32, 14, '#38b060'); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j < 7) { R(g, X + 30 + i * 6, Y + 30 + j * 6, 4, 4, '#0e1412'); R(g, X + 31 + i * 6, Y + 31 + j * 6, 2, 2, '#c8ffd8'); } for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28; R(g, X + 31 + Math.cos(a) * 26, Y + 31 + Math.sin(a) * 26, 3, 3, k % 2 ? '#d8b020' : '#0e0e0e'); } }, { light: { r: 170, col: [80, 255, 130], i: 0.95, pulse: 1 } });
// ------------------------------------------------------------ prison
add('washer', 1, 1, 1, (g, X, Y) => { R(g, X + 1, Y + 1, 14, 14, '#8a8e8c'); R(g, X + 1, Y + 1, 14, 3, '#b0b4b0'); disc(g, X + 8, Y + 9, 4, '#3a4448'); disc(g, X + 8, Y + 9, 3, '#6a90a0'); P(g, X + 12, Y + 2, '#e03020'); });
add('boiler', 2, 2, 2, (g, X, Y) => { R(g, X + 1, Y + 1, 30, 30, '#1e1c1c'); R(g, X + 3, Y + 3, 26, 26, '#5a4238'); R(g, X + 3, Y + 3, 26, 4, '#7a5a4a'); for (let k = 0; k < 6; k++) { P(g, X + 5 + k * 4, Y + 5, '#2a1e1a'); P(g, X + 5 + k * 4, Y + 27, '#2a1e1a'); } R(g, X + 9, Y + 18, 14, 9, '#1a1210'); R(g, X + 11, Y + 20, 10, 5, '#ff8a20'); R(g, X + 13, Y + 21, 6, 3, '#ffd860'); disc(g, X + 16, Y + 12, 3, '#d8d4c8'); P(g, X + 17, Y + 11, '#c02020'); }, { light: { r: 70, col: [255, 140, 50], i: 0.8, flicker: 2 } });
add('panel', 1, 1, 1, (g, X, Y) => { R(g, X + 2, Y + 1, 12, 14, '#4a4e50'); R(g, X + 3, Y + 2, 10, 12, '#6e7476'); R(g, X + 4, Y + 3, 8, 6, '#1a1e20'); for (let k = 0; k < 3; k++) { R(g, X + 5 + k * 2, Y + 4, 1, 4, ['#c03020', '#d8b020', '#3a6ac0'][k]); } R(g, X + 6, Y + 10, 4, 3, '#e8c020'); R(g, X + 7, Y + 10, 1, 3, '#141414'); ln(g, X + 2, Y + 15, X + 6, Y + 13, '#141414'); });
// a shower head on a pipe along the wall; v = 's': the wall is below
add('shower', 1, 1, 0, (g, X, Y, r, v) => { const s = v === 's', q = h => s ? Y + 15 - h : Y + h; R(g, X + 3, Y + (s ? 5 : 3), 10, 9, 'rgba(14,26,18,0.4)'); R(g, X, q(1), 16, 1, '#2c3a30'); R(g, X, q(2), 16, 1, '#7a8674'); if (r() < 0.5) R(g, X + 2 + r() * 9, q(2), 4, 1, '#7a4a28'); R(g, X + 7, s ? Y + 9 : Y + 2, 2, 5, '#5e6a5c'); disc(g, X + 8, q(7), 2, '#1e2822'); disc(g, X + 8, q(7), 1, '#93a08c'); P(g, X + 8, q(7), '#2a342c'); P(g, X + 12, q(3), '#a03424'); P(g, X + 13, q(3), '#a03424'); });
// low tiled partition between two showers
add('stall', 1, 1, 1, (g, X, Y, r) => { R(g, X + 4, Y, 8, 16, '#16201a'); R(g, X + 5, Y, 6, 15, '#5f705c'); for (let k = 0; k < 15; k += 3) R(g, X + 5, Y + k, 6, 1, '#3c4a3c'); R(g, X + 5, Y, 1, 15, '#82927a'); for (let k = 0; k < 5; k++) P(g, X + 5 + r() * 6, Y + r() * 15, pick(r, ['#2a3a26', '#34462c', '#8a9a80'])); });
// tiled pillar with four heads
add('showerpost', 1, 1, 1, (g, X, Y, r) => { R(g, X + 1, Y + 1, 14, 14, 'rgba(10,20,14,0.45)'); for (const [a, b] of [[1, 8], [14, 8], [8, 1], [8, 14]]) { ln(g, X + 8, Y + 8, X + a, Y + b, '#7a8674'); R(g, X + a - 1, Y + b - 1, 3, 3, '#1e2822'); P(g, X + a, Y + b, '#93a08c'); } R(g, X + 4, Y + 4, 8, 8, '#16201a'); R(g, X + 5, Y + 5, 6, 6, '#667862'); R(g, X + 5, Y + 7, 6, 1, '#3c4a3c'); R(g, X + 7, Y + 5, 1, 6, '#3c4a3c'); for (let k = 0; k < 4; k++) P(g, X + 5 + r() * 6, Y + 5 + r() * 6, '#2a3a26'); });
add('detector', 1, 2, 0, (g, X, Y) => { R(g, X + 3, Y, 10, 4, '#4a5258'); R(g, X + 3, Y + 28, 10, 4, '#4a5258'); R(g, X + 5, Y + 4, 6, 24, 'rgba(120,150,170,0.25)'); P(g, X + 5, Y + 1, '#40ff60'); P(g, X + 5, Y + 30, '#ff3020'); });
add('netfence', 1, 1, 1, (g, X, Y) => { for (let k = 0; k < 16; k += 3) { ln(g, X + k, Y + 5, X + Math.min(15, k + 3), Y + 10, '#8a9094'); ln(g, X + k, Y + 10, X + Math.min(15, k + 3), Y + 5, '#6a7074'); } R(g, X, Y + 4, 16, 1, '#a0a6aa'); R(g, X, Y + 11, 16, 1, '#5a6064'); R(g, X + 7, Y + 3, 2, 10, '#4a5054'); for (let k = 0; k < 5; k++) P(g, X + 1 + k * 3, Y + 3 - (k % 2), '#c8ccd0'); });
add('tower', 2, 2, 2, (g, X, Y) => { R(g, X + 1, Y + 1, 30, 30, '#2a2a2a'); R(g, X + 3, Y + 3, 26, 26, '#5a4a38'); for (let k = 0; k < 6; k++) R(g, X + 3, Y + 7 + k * 4, 26, 1, '#3e3226'); R(g, X + 8, Y + 8, 16, 16, '#3a4a3a'); R(g, X + 13, Y + 13, 6, 6, '#fff0c0'); });
add('steeltable', 2, 1, 1, (g, X, Y, r) => { R(g, X + 1, Y + 3, 30, 10, '#5e666a'); R(g, X + 1, Y + 3, 30, 2, '#8a9296'); for (let k = 0; k < 3; k++) if (r() < 0.7) disc(g, X + 6 + k * 9, Y + 8, 2, '#b8b8b0'); });
dec('needles', (g, x, y, r) => { for (let k = 0; k < 12; k++) P(g, x + r() * 12 - 6, y + r() * 9 - 4, pick(r, ['#5a4020', '#6a4a26', '#4a3418'])); });
dec('mushroom', (g, x, y, r) => { R(g, x, y, 3, 2, pick(r, ['#8a4a20', '#a02818', '#c8a868'])); P(g, x + 1, y + 2, '#d8d0b8'); });
dec('tuft', (g, x, y, r) => { for (let k = 0; k < 6; k++) R(g, x + k * 1.4, y - r() * 3, 1, 3, pick(r, ['#3e5a2a', '#4e6a30', '#5e7438'])); });
dec('bones', (g, x, y, r) => { R(g, x, y, 5, 1, '#c8c0a8'); R(g, x + 1, y + 2, 4, 1, '#b0a890'); if (r() < 0.4) disc(g, x + 6, y + 1, 1, '#d8d0b8'); });
dec('shell', (g, x, y) => { P(g, x, y, '#c03020'); P(g, x + 1, y, '#d8b050'); });
dec('rust', (g, x, y, r) => { for (let k = 0; k < 8; k++) R(g, x + r() * 10 - 5, y + r() * 8 - 4, 2, 1, 'rgba(110,60,30,0.5)'); });
dec('soap', (g, x, y, r) => { const c = pick(r, ['#c8b48a', '#d8d0b0', '#b88a78']); R(g, x - 4, y - 2, 9, 5, 'rgba(200,214,196,0.22)'); R(g, x - 2, y - 1, 5, 3, shade(c, -45)); R(g, x - 2, y - 1, 5, 2, c); P(g, x - 1, y - 1, shade(c, 30)); for (let k = 0; k < 4; k++) P(g, x + r() * 12 - 6, y + r() * 8 - 4, 'rgba(220,230,214,0.5)'); });
dec('mold', (g, x, y, r) => { for (let k = 0; k < 22; k++) R(g, x + (r() + r() - 1) * 9, y + (r() + r() - 1) * 7, 1 + r() * 2 | 0, 1, pick(r, ['rgba(22,38,18,0.6)', 'rgba(40,62,28,0.5)', 'rgba(12,20,12,0.6)'])); });
dec('drain', (g, x, y) => { R(g, x - 4, y - 4, 8, 8, '#141c16'); for (let k = 0; k < 4; k++) R(g, x - 3, y - 3 + k * 2, 6, 1, '#56604e'); });
dec('tally', (g, x, y) => { for (let k = 0; k < 4; k++) R(g, x + k * 2, y, 1, 4, 'rgba(220,216,200,0.5)'); ln(g, x - 1, y + 3, x + 7, y, 'rgba(220,216,200,0.5)'); });
})();
