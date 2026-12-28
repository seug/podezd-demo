'use strict';
// The story: the street before the house (part "0" of level 1), the room where the hero wakes up, and the roof.
// Extra floors: * deep snow   o trodden snow   a wet road   V nothing: nine floors of air
(() => {
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
const box = (g, x, y, w, h, c) => { R(g, x, y, w, h, shade(c, -46)); R(g, x + 1, y + 1, w - 2, h - 2, c); R(g, x + 1, y + 1, w - 2, 1, shade(c, 28)); };
const add = (name, w, h, block, draw, extra) => { PROPS[name] = Object.assign({ w, h, block, draw }, extra || {}); };
const dec = (name, fn) => { DECOR[name] = fn; };
const SNOW = ['#c4ccd8', '#d4dae4', '#b4becc', '#e2e6ec'];
// a ragged cap of snow: rows of uneven length
const cap = (g, x, y, w, h, r) => { for (let j = 0; j < h; j++) { const a = j === 0 || j === h - 1 ? 1 + (r() * 2 | 0) : (r() * 2 | 0); R(g, x + a, y + j, w - a - (r() * 2 | 0), 1, j < 1 ? SNOW[3] : j > h - 2 ? SNOW[2] : SNOW[r() < 0.8 ? 1 : 0]); } };

// ------------------------------------------------------------ the street
add('ograda', 1, 1, 1, (g, X, Y, r) => {
  R(g, X, Y + 6, 16, 5, '#1c1e24'); R(g, X, Y + 7, 16, 1, '#4c525e'); for (let k = 1; k < 16; k += 4) { R(g, X + k, Y + 3, 2, 10, '#30343e'); R(g, X + k, Y + 3, 1, 9, '#5a606e'); R(g, X + k, Y + 2, 2, 1, '#79808e'); }
  for (let k = 0; k < 16; k++) if (r() < 0.75) R(g, X + k, Y + 5, 1, 1 + (r() * 2 | 0), SNOW[r() * 4 | 0]);
});
add('kapija', 2, 1, 1, (g, X, Y) => {   // the gate: two sheets of iron, shut
  R(g, X, Y + 3, 32, 10, '#16181c'); for (const a of [0, 16]) { R(g, X + a + 1, Y + 4, 14, 8, '#2e4a40'); R(g, X + a + 1, Y + 4, 14, 1, '#4e6e60'); for (let k = 3; k < 14; k += 4) R(g, X + a + k, Y + 5, 1, 7, '#1e342c'); } R(g, X + 15, Y + 3, 2, 10, '#0c0d10'); R(g, X + 12, Y + 8, 2, 2, '#c8a860'); R(g, X + 18, Y + 8, 2, 2, '#c8a860');
  for (let k = 0; k < 32; k++) if (k % 5) R(g, X + k, Y + 2 + (k * 7 % 3 ? 0 : 1), 1, 1, SNOW[k % 4]);
});
add('domofon', 1, 1, 2, (g, X, Y, r) => {   // a brick post with the intercom on it
  box(g, X + 1, Y + 1, 14, 14, '#7a4234'); for (let j = 3; j < 14; j += 3) R(g, X + 2, Y + j, 12, 1, '#56281e'); cap(g, X + 1, Y, 14, 4, r);
  R(g, X + 4, Y + 5, 8, 10, '#0e1012'); R(g, X + 5, Y + 6, 6, 8, '#8c949a'); R(g, X + 6, Y + 7, 4, 1, '#26e070'); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) R(g, X + 5 + i * 2, Y + 9 + j * 2, 1, 1, '#1c2024'); R(g, X + 9, Y + 13, 1, 1, '#e03020');
}, { light: { r: 40, col: [150, 235, 180], i: 0.6 } });
add('jelka', 1, 1, 1, (g, X, Y, r) => { PROPS.crown.draw(g, X + 8, Y + 8, 7, r, ['#14301e', '#1f4a2c', '#2e6238']); for (let k = 0; k < 12; k++) R(g, X + 2 + r() * 11, Y + 2 + r() * 11, 2, 1, SNOW[r() * 4 | 0]); });
add('novajelka', 2, 2, 2, (g, X, Y, r) => {   // the tree of the yard, dressed by the tenants
  PROPS.crown.draw(g, X + 16, Y + 16, 15, r, ['#10281a', '#1a4026', '#2a5a34']); for (let k = 0; k < 26; k++) R(g, X + 4 + r() * 23, Y + 4 + r() * 23, 2, 1, SNOW[r() * 4 | 0]);
  for (let k = 0; k < 24; k++) { const a = k * 0.95, d = 2 + k * 0.52; R(g, X + 15 + Math.cos(a) * d, Y + 15 + Math.sin(a) * d, 2, 2, ['#e03828', '#f0c040', '#3a78d8', '#e8e4d8'][k % 4]); } R(g, X + 14, Y + 14, 4, 4, '#8a1414'); R(g, X + 15, Y + 15, 2, 2, '#f04030');
}, { light: { r: 74, col: [255, 190, 110], i: 0.7, flicker: 2 } });
add('kiosk', 3, 2, 2, (g, X, Y, r) => {
  box(g, X, Y + 2, 48, 29, '#36587a'); R(g, X + 2, Y + 4, 44, 14, '#28425e'); cap(g, X + 1, Y + 1, 46, 13, r);
  R(g, X + 4, Y + 18, 40, 10, '#0e1216'); R(g, X + 5, Y + 19, 38, 8, '#f0d088'); for (let k = 0; k < 12; k++) R(g, X + 6 + k * 3, Y + 21 + (k % 3), 2, 5 - (k % 3), ['#a82420', '#2a6a3a', '#d8d0c0', '#c87a20', '#3a4a9a'][k % 5]); R(g, X + 21, Y + 19, 6, 8, '#2a2420'); for (let k = 0; k < 15; k++) R(g, X + 2 + k * 3, Y + 16, 1, 1, ['#f04030', '#ffd860', '#50a0ff'][k % 3]);
}, { light: { r: 84, col: [255, 214, 140], i: 0.85 } });
add('snegauto', 3, 2, 2, (g, X, Y, r, v) => {   // a small car that has not moved since the first snow
  const c = v || pick(r, ['#8a2a22', '#3a5a7a', '#c8b88a', '#4a6a4a']); R(g, X + 5, Y + 3, 7, 26, '#101014'); R(g, X + 36, Y + 3, 7, 26, '#101014'); box(g, X + 1, Y + 5, 46, 22, c); R(g, X + 12, Y + 7, 5, 18, '#1a2430'); R(g, X + 33, Y + 7, 4, 18, '#1a2430');
  cap(g, X + 17, Y + 6, 16, 20, r); cap(g, X + 3, Y + 8, 8, 16, r); cap(g, X + 38, Y + 8, 7, 16, r); R(g, X + 46, Y + 7, 1, 4, '#f0e8c0'); R(g, X + 46, Y + 21, 1, 4, '#f0e8c0'); R(g, X + 1, Y + 7, 1, 3, '#c02818'); R(g, X + 1, Y + 22, 1, 3, '#c02818');
});
add('smet', 1, 1, 1, (g, X, Y, r) => { R(g, X + 2, Y + 4, 12, 10, '#8a96a8'); R(g, X + 1, Y + 7, 14, 6, '#8a96a8'); cap(g, X + 1, Y + 3, 13, 8, r); cap(g, X + 3, Y + 1, 9, 4, r); for (let k = 0; k < 5; k++) R(g, X + 2 + r() * 11, Y + 9 + r() * 4, 2, 1, '#6a7080'); });
add('snesko', 1, 1, 1, (g, X, Y, r) => { cap(g, X + 2, Y + 5, 12, 10, r); R(g, X + 3, Y + 13, 10, 1, '#8a96a8'); cap(g, X + 4, Y + 2, 8, 7, r); R(g, X + 4, Y + 1, 8, 3, '#8a2420'); R(g, X + 6, Y + 5, 1, 1, '#101014'); R(g, X + 9, Y + 5, 1, 1, '#101014'); R(g, X + 7, Y + 6, 3, 1, '#e07020'); R(g, X, Y + 8, 3, 1, '#4a3420'); R(g, X + 13, Y + 7, 3, 1, '#4a3420'); });
add('fenjer', 1, 1, 1, (g, X, Y) => { R(g, X + 5, Y + 5, 7, 7, '#22252c'); R(g, X + 6, Y + 6, 5, 5, '#4a505c'); R(g, X + 7, Y, 2, 9, '#6a7080'); R(g, X + 5, Y, 6, 3, '#ffe8b0'); }, { light: { r: 96, col: [255, 200, 120], i: 0.8 } });
dec('put', (g, x, y, r) => { for (let k = 0; k < 7; k++) { const a = x + k * 7, b = y + (k & 1) * 4 + (r() * 2 | 0); R(g, a, b, 3, 2, 'rgba(96,110,134,0.55)'); R(g, a + 3, b, 1, 1, 'rgba(96,110,134,0.4)'); } });   // somebody walked here
dec('trag', (g, x, y, r) => { for (let k = 0; k < 96; k++) if (r() < 0.8) R(g, x + k, y, 1, 3, k % 3 ? 'rgba(20,24,32,0.5)' : 'rgba(150,160,176,0.35)'); });   // tyres
dec('grudva', (g, x, y, r) => { for (let k = 0; k < 6; k++) R(g, x + (r() * 10 | 0), y + (r() * 7 | 0), 2, 1, SNOW[r() * 4 | 0]); });
// over the walls: a roof full of snow, windows with somebody at home behind them
dec('krovsneg', (g, x, y, r) => { R(g, x, y, 16, 16, '#aab4c4'); for (let k = 0; k < 24; k++) R(g, x + (r() * 14 | 0), y + (r() * 15 | 0), 2, 1, SNOW[r() * 4 | 0]); });
dec('prozor', (g, x, y, r) => { const on = r() < 0.62; R(g, x + 2, y + 1, 12, 7, '#d8d4c8'); R(g, x + 3, y + 2, 10, 5, on ? pick(r, ['#f0c870', '#e8b058', '#f0dca0', '#c890a0']) : '#141a28'); R(g, x + 8, y + 2, 1, 5, '#d8d4c8'); if (on) R(g, x + 3, y + 2, 10, 1, '#8a5a38'); if (on && r() < 0.45) for (let k = 0; k < 5; k++) R(g, x + 3 + k * 2, y + 6, 1, 1, ['#f04030', '#50a0ff', '#60d060'][k % 3]); R(g, x + 1, y + 7, 14, 1, SNOW[3]); });
dec('ulazvrata', (g, x, y) => { R(g, x, y, 24, 9, '#17120f'); R(g, x + 1, y + 1, 10, 8, '#4a2e20'); R(g, x + 13, y + 1, 10, 8, '#4a2e20'); R(g, x + 9, y + 5, 1, 2, '#c8a860'); R(g, x + 14, y + 5, 1, 2, '#c8a860'); R(g, x - 3, y - 2, 30, 2, SNOW[1]); });
dec('lampice', (g, x, y, r) => { for (let k = 0; k < 16; k += 1) { const s = Math.round(Math.sin(k / 16 * 3.14) * 3); R(g, x + k, y + s, 1, 1, '#14161a'); if (k % 3 === 1) R(g, x + k, y + s + 1, 1, 1, ['#f04030', '#ffd860', '#50a0ff', '#60d060'][(k + (r() * 4 | 0)) % 4]); } });

// ------------------------------------------------------------ the room on the ninth floor
const GORE = ['#4a0a0a', '#5a0c0c', '#3a0606', '#6e1010'];
dec('lokva', (g, x, y, r) => {   // a pool that has been drying for days, darker at the rim
  const q = 8 + r() * 6; for (let j = -14; j <= 14; j++) for (let i = -16; i <= 16; i++) { const a = Math.atan2(j, i), d = Math.hypot(i * 0.86, j * 1.15) / (q * (0.8 + 0.2 * Math.sin(a * 3 + x) + 0.12 * Math.sin(a * 5 + y))); if (d > 1 || (d > 0.8 && r() < 0.35)) continue; R(g, x + i, y + j, 1, 1, d > 0.82 ? '#2c0505' : r() < 0.06 ? '#8a1a16' : GORE[r() * 3 | 0]); }
  for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = q + r() * 9; R(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 1 + (r() * 2 | 0), 1, GORE[r() * 4 | 0]); }
});
dec('mlaz', (g, x, y, r) => { const a = r() * 6.28; for (let k = 0; k < 46; k++) { const d = Math.pow(r(), 0.6) * 26, q = a + (r() - 0.5) * 0.7; R(g, x + Math.cos(q) * d, y + Math.sin(q) * d, r() < 0.3 ? 2 : 1, 1, GORE[r() * 4 | 0]); } });   // one blow, one fan of drops
dec('vuceno', (g, x, y, r) => { for (let k = 0; k < 18; k++) for (const o of [-3, -1, 1, 3]) if (r() < 0.62) R(g, x + k, y + o + (r() * 2 | 0), 2, 1, k % 5 ? 'rgba(82,10,10,0.75)' : 'rgba(52,6,6,0.8)'); });   // dragged, west to east
dec('vucenov', (g, x, y, r) => { for (let k = 0; k < 18; k++) for (const o of [-3, -1, 1, 3]) if (r() < 0.62) R(g, x + o + (r() * 2 | 0), y + k, 1, 2, k % 5 ? 'rgba(82,10,10,0.75)' : 'rgba(52,6,6,0.8)'); });
dec('saka', (g, x, y) => { R(g, x, y, 4, 4, '#6e1010'); for (const [a, h] of [[0, 2], [1, 3], [2, 3], [3, 2]]) R(g, x + a, y - h, 1, h, '#6e1010'); R(g, x - 2, y + 1, 2, 1, '#6e1010'); });
dec('zub', (g, x, y, r) => { for (let k = 0; k < 3; k++) R(g, x + r() * 9, y + r() * 7, 1, 1, '#e8e0c8'); });
dec('konopac', (g, x, y, r) => { let a = r() * 6.28; for (let k = 0; k < 16; k++) { R(g, x, y, 1, 1, k % 3 ? '#b8945a' : '#8a6a3a'); a += (r() - 0.5) * 1.2; x += Math.cos(a); y += Math.sin(a); } });
dec('zidkrv', (g, x, y, r) => { for (let k = 0; k < 16; k++) { const a = r() * 15 | 0; R(g, x + a, y + (r() * 4 | 0), 1 + (r() * 2 | 0), 1 + (r() * 4 | 0), GORE[r() * 4 | 0]); } });   // on the front of a wall
add('alatsto', 2, 1, 1, (g, X, Y) => {   // his tools, laid out in a row
  box(g, X + 1, Y + 1, 30, 14, '#5a4632'); R(g, X + 3, Y + 3, 26, 10, '#a8a090'); for (const [x, y, w, h] of [[4, 4, 5, 3], [15, 9, 7, 3], [23, 3, 5, 4]]) R(g, X + x, Y + y, w, h, '#6a1010');
  R(g, X + 5, Y + 5, 1, 6, '#c8ccd0'); R(g, X + 4, Y + 9, 3, 3, '#8a2a20'); R(g, X + 9, Y + 4, 2, 7, '#7a5230'); R(g, X + 8, Y + 4, 4, 2, '#8a9096'); R(g, X + 14, Y + 5, 8, 1, '#d8dce0'); R(g, X + 21, Y + 4, 3, 3, '#4a3020'); R(g, X + 14, Y + 8, 4, 1, '#c8ccd0'); R(g, X + 18, Y + 7, 3, 1, '#2a2a30'); R(g, X + 18, Y + 9, 3, 1, '#2a2a30'); R(g, X + 25, Y + 8, 2, 4, '#c8d0d4'); R(g, X + 25, Y + 6, 2, 2, '#c89a30');
});
add('akumulator', 1, 1, 1, (g, X, Y) => { R(g, X + 2, Y + 4, 12, 9, '#101216'); R(g, X + 3, Y + 5, 10, 7, '#2a3038'); R(g, X + 3, Y + 5, 10, 1, '#4a525c'); R(g, X + 4, Y + 3, 2, 3, '#c02818'); R(g, X + 10, Y + 3, 2, 3, '#3a6ac0'); for (let k = 0; k < 6; k++) { R(g, X + 5 + k, Y + 2 - (k & 1), 1, 1, '#c02818'); R(g, X + 11 + (k >> 1), Y + 3 + k, 1, 1, '#3a6ac0'); } R(g, X + 5, Y + 8, 6, 2, '#d8c040'); });
add('kofa', 1, 1, 1, (g, X, Y) => { R(g, X + 4, Y + 3, 8, 11, '#3a4046'); R(g, X + 3, Y + 4, 10, 9, '#3a4046'); R(g, X + 4, Y + 4, 8, 9, '#8a949a'); R(g, X + 5, Y + 5, 6, 7, '#4a0808'); R(g, X + 6, Y + 6, 3, 1, '#8a1a16'); R(g, X + 9, Y + 9, 4, 5, '#a89c8a'); R(g, X + 10, Y + 10, 3, 2, '#6a1010'); });
add('radijator', 2, 1, 1, (g, X, Y) => {   // handcuffs on the pipe
  R(g, X + 1, Y + 1, 30, 11, '#4a4640'); for (let k = 0; k < 7; k++) { R(g, X + 2 + k * 4, Y + 2, 3, 9, '#c8c0a8'); R(g, X + 2 + k * 4, Y + 2, 1, 9, '#e4dcc8'); } R(g, X + 20, Y + 9, 4, 4, '#1a1c20'); R(g, X + 21, Y + 10, 2, 2, '#4a4640'); R(g, X + 24, Y + 12, 2, 1, '#a8b0b4'); R(g, X + 26, Y + 11, 4, 4, '#a8b0b4'); R(g, X + 27, Y + 12, 2, 2, '#5a0c0c'); R(g, X + 8, Y + 6, 7, 5, '#6e1010');
});
add('krvkada', 2, 1, 1, (g, X, Y) => { R(g, X + 1, Y + 2, 30, 12, '#d8d4c8'); R(g, X + 3, Y + 4, 26, 8, '#5a0a0a'); R(g, X + 3, Y + 4, 26, 1, '#8a2420'); R(g, X + 9, Y + 6, 6, 2, '#7a1512'); R(g, X + 26, Y + 5, 2, 2, '#888'); for (const [x, h] of [[6, 5], [7, 3], [13, 4], [22, 6], [23, 3]]) R(g, X + x, Y + 11, 1, Math.min(h, 4), '#7a1010'); });

// ------------------------------------------------------------ the roof
add('antena', 1, 1, 1, (g, X, Y) => { R(g, X + 6, Y + 6, 5, 5, '#22252c'); R(g, X + 8, Y, 1, 13, '#9aa2ac'); for (const [y, w] of [[1, 5], [4, 7], [7, 6]]) R(g, X + 8 - w, Y + y, w * 2 + 1, 1, '#c0c8d0'); R(g, X + 5, Y + 12, 7, 2, SNOW[1]); });
add('dimnjak', 1, 1, 2, (g, X, Y, r) => { box(g, X + 1, Y + 1, 14, 14, '#6a4236'); for (let j = 4; j < 14; j += 3) R(g, X + 2, Y + j, 12, 1, '#46241c'); R(g, X + 4, Y + 5, 8, 7, '#08080a'); cap(g, X + 1, Y, 14, 3, r); });
// ------------------------------------------------------------ the proctology department
add('proktokres', 2, 1, 1, (g, X, Y) => {   // couch with a step and two leg rests, an oilcloth over it
  R(g, X + 3, Y + 13, 3, 2, '#14181a'); R(g, X + 24, Y + 13, 3, 2, '#14181a'); box(g, X + 1, Y + 3, 23, 10, '#7a8a88'); R(g, X + 2, Y + 4, 21, 7, '#8a4a32'); R(g, X + 2, Y + 4, 21, 1, '#b06a48'); R(g, X + 2, Y + 4, 5, 7, '#d8d4c4'); R(g, X + 15, Y + 4, 8, 7, '#c8a83c'); R(g, X + 16, Y + 6, 5, 1, '#8a7020');
  R(g, X + 24, Y + 2, 6, 2, '#a8b2b4'); R(g, X + 24, Y + 12, 6, 2, '#a8b2b4'); R(g, X + 28, Y + 1, 3, 4, '#2a2e30'); R(g, X + 28, Y + 11, 3, 4, '#2a2e30'); R(g, X + 25, Y + 6, 5, 4, '#5a6264'); });
add('klizma', 1, 1, 1, (g, X, Y) => {   // the big mug on a stand, a red hose
  R(g, X + 4, Y + 13, 9, 2, '#3a4244'); R(g, X + 8, Y + 5, 1, 9, '#98a2a4'); R(g, X + 3, Y, 9, 8, '#2a3032'); R(g, X + 4, Y + 1, 7, 6, '#d8dcd0'); R(g, X + 4, Y + 1, 7, 1, '#3a5a9a'); R(g, X + 5, Y + 3, 1, 3, '#f4f6ee'); for (const [x, y] of [[11, 7], [12, 8], [12, 9], [11, 10], [10, 11], [11, 12], [12, 13]]) R(g, X + x, Y + y, 2, 1, '#a03424'); });
add('cevi', 1, 1, 2, (g, X, Y) => {   // glass cupboard with the steel tubes, by size
  box(g, X + 1, Y + 1, 14, 14, '#b8beb4'); R(g, X + 3, Y + 3, 10, 10, '#2c3a3e'); for (let k = 0; k < 5; k++) { R(g, X + 3 + k * 2, Y + 4 + (4 - k), 1, 4 + k, '#c8d2d4'); R(g, X + 3 + k * 2, Y + 4 + (4 - k), 1, 1, '#f4f8f8'); } R(g, X + 3, Y + 12, 10, 1, '#90b0b4'); });
dec('plakat', (g, x, y, r) => { x = (x >> 4) * 16 + 3; y = (y >> 4) * 16 + 3; R(g, x, y, 10, 8, '#c8bfa0'); R(g, x + 1, y + 1, 8, 1, '#8a2a20'); g.fillStyle = '#a05a48'; for (const [a, b] of [[2, 3], [3, 3], [4, 4], [5, 4], [6, 3], [6, 5], [5, 6], [4, 6], [3, 5]]) g.fillRect(x + a, y + b, 1, 1); });
dec('ivica', (g, x, y, r) => { for (let k = 0; k < 16; k++) if (r() < 0.8) R(g, x + k, y + (r() * 2 | 0), 1, 1 + (r() * 2 | 0), pick(r, ['#5a5e66', '#3a3e46', '#787c84'])); });
})();

// the way home on the 30th of December
function buildUlica() {
  const m = new MB(56, 27), rng = mkRng(3012); m.label = 'Pred kapijom'; m.street = m.peace = m.snow = true; m.ambient = 0.46; m.song = 3; m.over = []; m.ws = new Array(56 * 27).fill('beton');
  m.carve(1, 6, 54, 6, '*'); m.carve(1, 12, 54, 1, '*'); m.carve(1, 13, 54, 3, 'o'); m.carve(1, 16, 54, 5, 'a'); m.carve(1, 21, 54, 5, 'o'); m.carve(33, 6, 2, 6, 'o'); m.carve(1, 25, 54, 1, '*');
  const over = (t, x, y) => m.over.push({ type: t, x, y });
  for (let y = 0; y < 5; y++) for (let x = 0; x < 56; x++) over('krovsneg', x * 16, y * 16);
  for (let x = 2; x < 54; x += 2) if (x < 32 || x > 35) over('prozor', x * 16, 5 * 16 + 7); over('ulazvrata', 33 * 16 + 4, 5 * 16 + 7); for (let x = 30; x < 39; x++) over('lampice', x * 16, 5 * 16);
  for (let x = 1; x < 55; x++) if (x === 33) m.prop('kapija', 33, 12); else if (x === 35) m.prop('domofon', 35, 12); else if (x !== 34) m.prop('ograda', x, 12);
  m.light(34 * 16, 6.6 * 16, 60, [255, 214, 140], 0.7, 0); m.start = { x: 11 * 16, y: 22 * 16 + 8, ang: 0 };
  m.goalAt = { x: 35 * 16 + 8, y: 13 * 16 + 9 };
  for (const [t, x, y, v] of [['novajelka', 26, 7], ['snesko', 38, 9], ['bench', 42, 8], ['bench', 20, 9], ['tree', 6, 8], ['tree', 14, 7], ['tree', 47, 9], ['tree', 52, 7], ['fenjer', 11, 13], ['fenjer', 29, 13], ['fenjer', 47, 13], ['fenjer', 20, 25], ['fenjer', 39, 25],
    ['kiosk', 13, 23], ['snegauto', 22, 16, '#8a2a22'], ['snegauto', 5, 16, '#3a5a7a'], ['snegauto', 42, 19, '#c8b88a'], ['snegauto', 49, 16, '#4a6a4a'], ['bags', 50, 13], ['smet', 41, 16], ['smet', 12, 16], ['smet', 34, 20], ['smet', 9, 20], ['smet', 1, 25], ['smet', 53, 25], ['crate', 26, 24, 'apple'], ['bench', 43, 24]]) m.prop(t, x, y, v);
  for (const [x, y] of [[29, 24], [30, 25], [31, 24], [33, 25], [34, 24], [35, 25], [32, 23]]) m.prop('jelka', x, y);   // trees for sale
  for (let k = 0; k < 7; k++) m.prop('smet', 2 + rng() * 52 | 0, rng() < 0.5 ? 6 : 11);
  m.npc('ribar', 27, 23, { role: 'seller', ang: -Math.PI / 2 }); m.npc('trader', 31, 25, { role: 'seller', ang: -Math.PI / 2 });
  m.npc('babka', 14, 22, { role: 'act', act: 'none', ang: Math.PI / 2 }); m.npc('buyer', 30, 23, { role: 'act', act: 'none', ang: 1.2 }); m.npc('drunk', 44, 23, { role: 'act', act: 'smoke', ang: -1.4 }); m.npc('dog', 18, 24, { role: 'wander', wr: 4 }); m.npc('cat', 45, 10, { role: 'wander', wr: 3 });
  const W_ = [['putnik', 8, 14, 1], ['buyer', 24, 13.6, -1], ['babka', 40, 14.6, -1], ['provodnica', 50, 14, -1], ['worker', 6, 21.6, 1], ['putnik', 19, 21.3, 1], ['babka', 37, 22, -1], ['ribar', 47, 21.5, -1], ['buyer', 52, 22, -1]];   // everybody is late with the presents
  for (const [k, x, y, d] of W_) m.npcs.push({ kind: k, x: x * 16, y: y * 16, role: 'stroll', dir: d, pace: 34 + rng() * 26, bag: ['#a82420', '#2a6a3a', '#c8a030', '#3a5a9a'][rng() * 4 | 0], ang: d > 0 ? 0 : Math.PI });
  for (let k = 0; k < 9; k++) m.deco('trag', (1 + rng() * 47) * 16, (16.4 + rng() * 4.2) * 16);
  for (let k = 0; k < 60; k++) m.deco('grudva', (1 + rng() * 53) * 16, (13 + rng() * 12) * 16); for (let k = 0; k < 14; k++) m.deco('put', (2 + rng() * 48) * 16, (rng() < 0.5 ? 6.5 + rng() * 5 : 13 + rng() * 2.5) * 16); for (let k = 0; k < 20; k++) m.deco(pick(rng, ['butt', 'butt', 'bottle', 'paper']), (1 + rng() * 53) * 16, (13 + rng() * 12) * 16);
  return m;
}

// where they brought him. Room x 0-6, y 0-9 of the flat; the bath behind the hall
function furnishMucenje(m, f) {
  const r = mkRng(909), P_ = (t, lx, ly, v) => { const P = PROPS[t], [x, y] = f.T(lx, ly, P.w, P.h); return m.prop(t, x, y, v); }, D = (t, lx, ly) => { const [x, y] = f.T(0, 0); m.deco(t, (x + lx) * 16, (y + ly) * 16); };
  f.acts = []; m.cellRoom = true; m.over = m.over || [];
  for (const [t, x, y, v] of [['radijator', 0, 0], ['alatsto', 5, 2], ['akumulator', 2, 4], ['kofa', 4, 7], ['wardrobe', 6, 5], ['bags', 6, 0], ['mattress', 0, 7], ['mattress', 0, 8], ['mattress', 0, 9], ['stove', 8, 0], ['sink', 9, 0], ['fridge', 11, 0], ['table', 11, 2, ''], ['chair', 10, 2], ['krvkada', 10, 4], ['toilet', 8, 4], ['sink', 11, 5], ['bags', 11, 7]]) P_(t, x, y, v);
  P_('chair', 1, 3);   // the one before him sat here
  const [mx, my] = f.T(0, 0); [['dama', 0, 7.5, 0], ['dama2', 0, 8.5, Math.PI], ['dama3', 0, 9.5, 0]].forEach(([k, x, y, a]) => m.npcs.push({ kind: k, x: (mx + x + 1) * 16 + (a ? 3 : -2), y: (my + y) * 16, role: 'sleep', ang: a }));
  for (const [t, x, y] of [['lokva', 3.4, 5.9], ['lokva', 1.5, 3.7], ['lokva', 1.4, 1.3], ['lokva', 5.6, 3.7], ['lokva', 3, 2.6], ['lokva', 10.6, 5.8], ['mlaz', 3.5, 5.4], ['mlaz', 3.6, 5.6], ['mlaz', 1.6, 3.4], ['mlaz', 1.4, 3.6], ['mlaz', 5.4, 3.4], ['mlaz', 2.4, 1.4], ['mlaz', 4.5, 4.4], ['mlaz', 10, 5.3], ['mlaz', 5, 8],
    ['vuceno', 4.2, 6.2], ['vuceno', 5.2, 7.2], ['vuceno', 6, 8.5], ['vuceno', 7, 8.5], ['vuceno', 8, 8.4], ['vucenov', 9.5, 7.4], ['vucenov', 9.5, 6.3], ['vucenov', 9.5, 5.4], ['saka', 4.4, 8], ['saka', 6.4, 8.9], ['saka', 9.1, 7.8], ['saka', 2.3, 1.9], ['zub', 3.2, 6.4], ['zub', 5.4, 3.2], ['konopac', 1.5, 4.2], ['konopac', 1.2, 3.1], ['konopac', 2.6, 6.2], ['clothes', 5.4, 9.4], ['clothes', 2.6, 9.6], ['shoes', 2.4, 8.4], ['shoes', 2.5, 7.4], ['bottle', 3, 8.8], ['bottle', 2.7, 9.1], ['bottle', 5.8, 1.4], ['butt', 4.7, 5.8], ['butt', 5.2, 5.1], ['butt', 5, 6], ['glass', 3.4, 9.3]]) D(t, x, y);
  for (let k = 0; k < 26; k++) D(pick(r, ['blood', 'blood', 'dirt', 'butt', 'trash']), r() * 7, r() * 10);
  for (const x of [0, 1, 2, 5, 6]) m.over.push({ type: 'zidkrv', x: (mx + x) * 16, y: (my - 1) * 16 + 8 });
  m.light((mx + 3.5) * 16, (my + 5) * 16, 92, [255, 214, 150], 0.95, 1); m.deco('bulb', (mx + 3.5) * 16, (my + 4.4) * 16); m.light((mx + 10.5) * 16, (my + 5) * 16, 44, [220, 230, 255], 0.6, 1);
}

// The tenth floor: no floor at all. It lies on the same map, far south of the ninth, so nothing below is lost while the hero is up here.
const KROV = { x: 20, y: 46, w: 32, h: 16 };
function addKrov(m) {
  const K = KROV, rng = mkRng(1010); m.carve(0, 33, m.w, m.h - 33, 'V'); m.carve(K.x, K.y, K.w, K.h, '*'); m.roofY = 36 * 16; m.over = m.over || []; m.ws = m.ws || new Array(m.w * m.h);
  for (const [x, y, w, h] of [[20, 46, 3, 2], [48, 60, 4, 2], [20, 59, 2, 3], [50, 46, 2, 1]]) m.carve(x, y, w, h, 'V');   // corners that have already gone down
  m.wall(33, 47, 5, 4); m.carve(35, 49, 1, 2, '~'); for (let y = 47; y < 51; y++) for (let x = 33; x < 38; x++) { m.ws[x + y * m.w] = 'brick'; if (y < 50 && !(x === 35 && y > 48)) m.over.push({ type: 'krovsneg', x: x * 16, y: y * 16 }); }
  m.res(35, 51); m.res(35, 52); m.res(35, 53);
  m.hatches = [{ x: 33, y: 3, w: 3, h: 1, to: [35, 52], ang: Math.PI / 2, name: 'Krov' }, { x: 35, y: 49, w: 1, h: 1, to: [34, 6], ang: Math.PI / 2, name: '9. sprat' }];
  for (const [t, x, y] of [['antena', 24, 49], ['antena', 27, 58], ['antena', 45, 50], ['antena', 41, 58], ['dimnjak', 25, 53], ['dimnjak', 30, 48], ['dimnjak', 42, 54], ['dimnjak', 47, 57], ['ventbox', 31, 57], ['ventbox', 39, 48], ['smet', 38, 51], ['smet', 32, 51], ['smet', 28, 54], ['smet', 46, 53], ['smet', 36, 58], ['chair', 34, 60], ['bags', 39, 50]]) m.prop(t, x, y);
  m.light(35.5 * 16, 51.6 * 16, 88, [255, 205, 130], 0.8, 1); m.deco('bulb', 35.5 * 16, 51 * 16); for (const [t, x, y] of [['bottle', 34.8, 60.2], ['bottle', 33.7, 60.8], ['butt', 34.5, 61], ['butt', 34.9, 61.2], ['put', 34.6, 54], ['put', 33.8, 56], ['cable', 27, 56], ['cable', 43, 52], ['cable', 38, 55]]) m.deco(t, x * 16, y * 16);
  for (let k = 0; k < 40; k++) m.deco('grudva', (K.x + 1 + rng() * (K.w - 3)) * 16, (K.y + 1 + rng() * (K.h - 3)) * 16);
}

// Between the market and the quarries: the storm drain. No fight, only rats, one drunk, and moonlight at the far end.
function buildKolektor() {
  const m = new MB(78, 29), rng = mkRng(2077), W = m.w; m.label = 'Kolektor'; m.under = 'ispod pijace, ka Klimovu'; m.walk = m.peace = true; m.liq = 'sewage'; m.water = true; m.ambient = 0.44; m.song = 2; m.ws = new Array(W * m.h).fill('beton');
  for (const y of [4, 18]) { m.carve(2, y, 73, 7, 'h'); zLiquid(m, y === 4 ? 7 : 2, y + 2, y === 4 ? 63 : 68, 3); }
  m.carve(68, 11, 6, 7, 'h'); zLiquid(m, 70, 7, 2, 14); zBridge(m, 70, 13, 2, 2, 'g'); for (const [x, y] of [[15, 6], [31, 6], [50, 6], [58, 20], [40, 20], [23, 20], [11, 20]]) zBridge(m, x, y, 2, 3, 'g');
  for (let y = 16; y < 27; y++) for (let x = 0; x < 6; x++) m.ws[x + y * W] = 'trees'; for (const y of [18, 19, 23, 24]) m.carve(2, y, 4, 1, 'e');   // the mouth of the pipe
  m.start = { x: 3 * 16 + 8, y: 5 * 16, ang: 0 }; m.trigger(2, 18, 2, 7, 'next'); m.light(2.5 * 16, 21.5 * 16, 118, [170, 192, 235], 1, 0); m.light(3.5 * 16, 4.5 * 16, 72, [255, 220, 160], 0.8, 0); m.deco('stairs', 2 * 16 + 2, 4 * 16 + 2); m.deco('stairs', 2 * 16 + 2, 5 * 16 + 2);
  for (let y = 17; y < 26; y++) for (let x = 1; x < 9; x++) m.res(x, y); for (let x = 2; x < 7; x++) for (let y = 4; y < 11; y++) m.res(x, y);
  for (const [t, x, y] of [['barrelfire', 45, 9], ['mattress', 47, 10], ['bags', 49, 10], ['crate', 43, 10], ['bags', 22, 4], ['pipestack', 36, 4], ['tyre', 27, 10], ['barrel', 60, 4], ['bags', 65, 10], ['tyre', 72, 16], ['crate', 52, 18], ['pipestack', 34, 24], ['bags', 29, 18], ['tyre', 17, 24], ['barrel', 47, 24]]) m.prop(t, x, y, 'potato');
  for (let k = 0; k < 330; k++) m.deco(pick(rng, ['slime', 'slime', 'puddle', 'dirt', 'rust', 'trash', 'mold', 'bones', 'paper']), (2 + rng() * 73) * 16, (4 + rng() * 21) * 16);
  for (const [x, y, c] of [[13, 5, 0], [24, 9, 0], [34, 5, 1], [45, 8, 1], [56, 5, 0], [66, 9, 0], [71, 14, 1], [62, 19, 0], [50, 23, 0], [38, 19, 1], [26, 23, 0], [15, 19, 0]]) m.light(x * 16, y * 16, 78, [[180, 200, 130], [255, 190, 110]][c], 0.62, rng() < 0.4 ? 1 : 0);
  m.npc('drunk', 47, 9, { role: 'act', act: 'drink', ang: Math.PI }); m.tip = { x: 47 * 16, y: 9 * 16, text: 'Klimovo? Straight on. Do not lie down here.' };
  m.rats = []; for (let k = 0; k < 120; k++) { const s = m.freeSpot(8, 4, 73, 24, rng); if (s) m.rats.push({ kind: 'rat', x: s.x * 16 + 3 + rng() * 10, y: s.y * 16 + 3 + rng() * 10, ang: rng() * 6.28, t: rng() * 2, v: 0, walk: 0 }); }
  for (const [x, y] of [[29, 9], [55, 9], [66, 5], [44, 18], [19, 18]]) for (let k = 0; k < 9; k++) m.rats.push({ kind: 'rat', x: x * 16 + rng() * 22, y: y * 16 + 3 + rng() * 22, ang: rng() * 6.28, t: 1 + rng() * 3, v: 0, walk: 0 });   // they sit on something
  m.horde = { x: 46 * 16, y: 18 * 16, n: 54 };
  return m;
}
