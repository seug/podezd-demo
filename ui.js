'use strict';
// Pixel lettering: every glyph is drawn by hand on a 5-row grid (3 more rows above for č ć š ž), same pixel as the game world.
const PX = (() => {
  const F = {
    A: ' ## |#  #|####|#  #|#  #', B: '### |#  #|### |#  #|### ', C: ' ###|#   |#   |#   | ###', D: '### |#  #|#  #|#  #|### ', E: '####|#   |### |#   |####', F: '####|#   |### |#   |#   ',
    G: ' ###|#   |# ##|#  #| ###', H: '#  #|#  #|####|#  #|#  #', I: '#|#|#|#|#', J: '  ##|   #|   #|#  #| ## ', K: '#  #|# # |##  |# # |#  #', L: '#  |#  |#  |#  |###', M: '#   #|## ##|# # #|#   #|#   #',
    N: '#   #|##  #|# # #|#  ##|#   #', O: ' ## |#  #|#  #|#  #| ## ', P: '### |#  #|### |#   |#   ', Q: ' ## |#  #|#  #|# # | # #', R: '### |#  #|### |# # |#  #', S: ' ###|#   | ## |   #|### ', T: '###| # | # | # | # ',
    U: '#  #|#  #|#  #|#  #| ## ', V: '#   #|#   #|#   #| # # |  #  ', W: '#   #|#   #|# # #|## ##|#   #', X: '#   #| # # |  #  | # # |#   #', Y: '# #|# #| # | # | # ', Z: '####|   #| ## |#   |####',
    Đ: ' ### | #  #|###  #| #  #| ### ',
    0: '###|# #|# #|# #|###', 1: ' # |## | # | # |###', 2: '###|  #|###|#  |###', 3: '###|  #| ##|  #|###', 4: '# #|# #|###|  #|  #', 5: '###|#  |###|  #|###', 6: '###|#  |###|# #|###', 7: '###|  #|  #| # | # ', 8: '###|# #|###|# #|###', 9: '###|# #|###|  #|###',
    // Cyrillic; letters that look like Latin ones are borrowed below. Д Ц Щ have a sixth row: the tails under the line
    Б: '####|#   |### |#  #|### ', Г: '###|#  |#  |#  |#  ', Д: '  ## | # # | # # | # # |#####|#   #', Ж: '# # #|# # #| ### |# # #|# # #', З: '### |   #| ## |   #|### ', И: '#   #|#  ##|# # #|##  #|#   #', Л: ' ###|#  #|#  #|#  #|#  #',
    П: '####|#  #|#  #|#  #|#  #', У: '#  #|#  #| ###|   #|### ', Ф: ' ### |# # #|# # #| ### |  #  ', Ц: '#  # |#  # |#  # |#  # |#####|    #', Ч: '#  #|#  #| ###|   #|   #', Ш: '# # #|# # #|# # #|# # #|#####', Щ: '# # # |# # # |# # # |# # # |######|     #',
    Ъ: '##   | #   | ### | #  #| ### ', Ы: '#    #|#    #|###  #|#  # #|###  #', Ь: '#   |#   |### |#  #|### ', Э: '### |   #| ###|   #|### ', Ю: '#  ## |# #  #|###  #|# #  #|#  ## ', Я: ' ###|#  #| ###| # #|#  #', '"': '# #|# #|   |   |   ',
    ' ': '  |  |  |  |  ', '.': ' | | | |#', ',': '  |  |  | #|# ', ':': ' |#| |#| ', '·': ' | |#| | ', '/': '  #|  #| # |#  |#  ', '-': '   |   |###|   |   ', '−': '   |   |###|   |   ', '—': '     |     |#####|     |     ', '[': '##|# |# |# |##', ']': '##| #| #| #|##',
    '(': ' #|# |# |# | #', ')': '# | #| #| #|# ', '?': '###|  #| ##|   | # ', '!': '#|#|#| |#', '×': '   |# #| # |# #|   ', '+': '   | # |###| # |   ', "'": '#|#| | | ', '▶': '#  |## |###|## |#  ', '◀': '  #| ##|###| ##|  #',
  };
  const caron = ['# #', ' # '], acute = ['  #', ' # '], G = {};
  for (const k in F) G[k] = F[k].split('|');
  [...'АВЕКМНОРСТХ'].forEach((c, i) => { G[c] = G['ABEKMHOPCTX'[i]]; });
  const top = {}; for (const [ch, b, m] of [['Й', 'И', caron], ['Ё', 'E', ['   ', '# #']], ['Č', 'C', caron], ['Š', 'S', caron], ['Ž', 'Z', caron], ['Ć', 'C', acute]]) { G[ch] = G[b]; top[ch] = m; }
  // the logo has letters of its own
  const LOGO = { П: '########|########|##    ##|##    ##|##    ##|##    ##|##    ##|##    ##|##    ##', О: ' ###### |########|##    ##|##    ##|##    ##|##    ##|##    ##|########| ###### ', Д: '  ##### |  ##### |  ## ## |  ## ## |  ## ## | ##  ## |########|########|##    ##',
    Ъ: '####    |####    |  ##    |  ##### |  ######|  ##  ##|  ##  ##|  ######|  ##### ', Е: '#######|#######|##     |#####  |#####  |##     |##     |#######|#######', З: ' ##### |#######|##   ##|    ## |   ### |     ##|##   ##|#######| ##### ' };
  const cache = new Map(), glyph = c => G[c] || G['?'];
  const width = (s, k = 1) => { let w = 0; for (const c of String(s).toUpperCase()) w += glyph(c)[0].length + 1; return Math.max(0, w - 1) * k; };
  // cells -> canvas in half-pixel units: dark rim, a red and a blue ghost (worn VHS), the letter itself
  function bake(cells, w, h, k, col, ghost) {
    const c = document.createElement('canvas'), S = k * 2, M = 2 * Math.max(1, k >> 1) + 2; c.width = w * S + M * 2; c.height = h * S + M * 2; c.pad = M;
    const g = c.getContext('2d'), put = (dx, dy, fc) => { g.fillStyle = fc; for (const [x, y, cc] of cells) { if (cc && fc === col) g.fillStyle = cc; else g.fillStyle = fc; g.fillRect(M + x * S + dx, M + y * S + dy, S, S); } };
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [-2, 2], [2, -2], [-2, -2]]) put(dx, dy, '#08060a');
    if (ghost) { const q = Math.max(1, k >> 1) * (k > 1 ? 2 : 1); put(-q, 0, '#a01c44'); put(q, 0, '#1c7c9c'); }
    put(0, 0, col); return c;
  }
  function text(ctx, s, x, y, o = {}) {   // y: top of the capital letters; o: k scale, c colour, a -1 left / 0 centre / 1 right, al alpha
    s = String(s).toUpperCase(); if (!s) return 0; const k = o.k || 1, col = o.c || '#e8e0d0', key = s + '|' + k + col + (o.flat ? 1 : 0), w = width(s);
    let c = cache.get(key);
    if (!c) {
      const cells = []; let X = 0;
      for (const ch of s) { const g = glyph(ch); g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') cells.push([X + i, j + 3]); }); if (top[ch]) top[ch].forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === '#') cells.push([X + i + (ch === 'Ć' ? 1 : ch === 'Ž' || ch === 'Š' || ch === 'Ё' ? 0 : 1), j]); }); X += g[0].length + 1; }
      if (cache.size > 250) cache.clear(); c = bake(cells, w, 9, k, col, !o.flat); cache.set(key, c);
    }
    const x0 = Math.round(x - (o.a === 0 ? w * k / 2 : o.a === 1 ? w * k : 0)); ctx.globalAlpha = o.al === undefined ? 1 : o.al;
    ctx.drawImage(c, x0 - c.pad / 2, Math.round(y) - 3 * k - c.pad / 2, c.width / 2, c.height / 2); ctx.globalAlpha = 1; return w * k;
  }
  const icon = (rows, cols) => rows.flatMap((r, y) => [...r].map((q, x) => q === ' ' ? null : [x, y, cols[q]]).filter(Boolean));
  const ICONS = {
    heart: [icon([' rr rr ', 'rwrrrrr', 'rrrrrrd', ' rrrrd ', '  rrd  ', '   d   '], { r: '#d01818', w: '#ff9a90', d: '#7c0a10' }), 7, 6],
    lock: [icon([' ## ', '#  #', 'bbbb', 'b..b', 'bbbb'], { '#': '#5a525e', b: '#4a434e', '.': '#1a161c' }), 4, 5],
    rec: [icon([' ## ', '####', '####', ' ## '], { '#': '#ff3040' }), 4, 4],
  };
  const ic = {};
  function drawIcon(ctx, name, x, y, k = 1) { const [cells, w, h] = ICONS[name], c = ic[name + k] || (ic[name + k] = bake(cells, w, h, k, '#fff', false)); ctx.drawImage(c, x - c.pad / 2, y - c.pad / 2, c.width / 2, c.height / 2); }
  let lg = null;
  function logo(ctx, cx, y) {   // ПОДЪЕЗД, with something running down from it
    if (!lg) { const cells = []; let X = 0; const at = {}; for (const ch of 'ПОДЪЕЗД') { const r = LOGO[ch].split('|'); r.forEach((q, j) => { for (let i = 0; i < q.length; i++) if (q[i] === '#') { cells.push([X + i, j, j > 6 ? '#d8c8bc' : j > 4 ? '#ece4d8' : '#ffffff']); at[X + i] = Math.max(at[X + i] || 0, j); } }); X += r[0].length + 2; }
      for (const [x, n] of [[7, 4], [12, 2], [13, 1], [21, 3], [22, 5], [35, 2], [43, 4], [44, 1], [52, 2], [57, 5], [58, 3], [67, 2]]) if (at[x] !== undefined) for (let j = at[x] - 2; j <= at[x] + n; j++) cells.push([x, j, j < at[x] ? '#b01818' : '#7c0c10']);
      lg = bake(cells, X - 2, 15, 3, '#fff', true); lg.w = (X - 2) * 3; }
    ctx.drawImage(lg, Math.round(cx - lg.w / 2) - lg.pad / 2, y - lg.pad / 2, lg.width / 2, lg.height / 2);
  }
  return { text, width, icon: drawIcon, logo };
})();
