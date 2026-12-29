'use strict';
(() => {
const W = 320, H = 180, T = 16, TAU = Math.PI * 2;
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d');
const RES = 2;   // screen is drawn at 2x so people and guns get half-pixel detail
cvs.width = W * RES; cvs.height = H * RES; ctx.imageSmoothingEnabled = false;
const $ = id => document.getElementById(id);
const wrap = $('wrap');

// ---------------------------------------------------------------- utils
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const sn = v => Math.round(v * 2) / 2;   // the screen has two dots per world pixel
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
  player:   { id: 'player', j: '#6a5e4e', s: '#3e3428', hair: '#3a261a', skin: '#d8a47c', legs: '#34405a', knit: true, hero: true, head: 'junak' },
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
  kavkaz:   { id: 'kavkaz', j: '#2a221e', s: '#140e0c', hair: '#15100e', skin: '#c48c62', legs: '#22222a' },
  psoglav:  { id: 'psoglav', j: '#3a2a1a', s: '#1a120a', hair: '#6a4020', skin: '#d8a47c', legs: '#1a1a1a' },
  ptica:    { id: 'ptica', j: '#3a3a4a', s: '#1a1a2a', hair: '#e8e8e0', skin: '#d8a47c', legs: '#c8a020' },
  mesar:    { id: 'mesar', j: '#d8d0c8', s: '#9a8a80', hair: '#3a2a1a', skin: '#d8a47c', legs: '#333' },
  bik:      { id: 'bik', j: '#2a1a12', s: '#120a06', hair: '#3a2418', skin: '#5a3a2a', legs: '#1a1a1a' },
  blatar:   { id: 'blatar', j: '#4a3a28', s: '#2a2014', hair: '#4a3a28', skin: '#5a4630', legs: '#3a2a18' },
  tvglav:   { id: 'tvglav', j: '#2a2a30', s: '#141418', hair: '#3a3a3a', skin: '#d8a47c', legs: '#111' },
  magma:    { id: 'magma', j: '#3a1a10', s: '#1a0804', hair: '#ff7a20', skin: '#ff7a20', legs: '#2a0a04' },
  folijas:  { id: 'folijas', j: '#7a2a34', s: '#3a1418', hair: '#8a8478', skin: '#d8a47c', legs: '#c8967a' },
  babka:    { id: 'babka', j: '#5a3a32', s: '#35211c', hair: '#a83a4a', skin: '#d8a47c', legs: '#2a2020' },
  trader:   { id: 'trader', j: '#6a5a4a', s: '#3e342a', hair: '#2a2a2a', skin: '#c89070', legs: '#222' },
  butcher:  { id: 'butcher', j: '#d8d0c8', s: '#9a8a80', hair: '#3a2a1a', skin: '#d8a47c', legs: '#333', stripe: '#a02020' },
  worker:   { id: 'worker', j: '#d8701c', s: '#8a4410', hair: '#e8c020', skin: '#d8a47c', legs: '#2a2a3a', hat: 1, visor: '#c8a010', hatDot: '#fff080' },
  drunk:    { id: 'drunk', j: '#6a6a72', s: '#3a3a42', hair: '#5a4030', skin: '#d89a80', legs: '#333' },
  buyer:    { id: 'buyer', j: '#5a4a6a', s: '#332a3e', hair: '#5a3a20', skin: '#d8a47c', legs: '#222' },
  zek:      { id: 'zek', j: '#8c98a2', s: '#5a646c', hair: '#8a7a6a', skin: '#d0a080', legs: '#5c6874', head: 'zekcap', tag: 1, zebra: '#2a3344' },
  zatvorenik: { id: 'zatvorenik', j: '#8c98a2', s: '#5a646c', hair: '#6a5a4a', skin: '#d0a080', legs: '#5c6874' },
  vip:      { id: 'vip', j: '#d8d2c4', s: '#8a8478', hair: '#b8b8b4', skin: '#d8a47c', legs: '#2c3444', head: 'hair', chain: 1, shades: 1 },
  samac:    { id: 'samac', j: '#8c98a2', s: '#5a646c', hair: '#120d0b', skin: '#54341f', legs: '#5c6874', head: 'bald', tag: 1, zebra: '#2a3344' },
  ribar:    { id: 'ribar', j: '#4a5a3a', s: '#2a3422', hair: '#5a4a3a', skin: '#d8a47c', legs: '#2e3424', head: 'ushanka' },
  slesar:   { id: 'slesar', j: '#2c3a52', s: '#182234', hair: '#2a221c', skin: '#b08466', legs: '#222a38', head: 'kepka', dirt: 1 },
  weird:    { id: 'weird', j: '#2a2030', s: '#140e18', hair: '#1a1420', skin: '#b8c0a8', legs: '#111' },
  pacijent: { id: 'pacijent', j: '#a4c0b0', s: '#5e7a6c', hair: '#3a261a', skin: '#d8a47c', legs: '#86a294', hero: true, head: 'junak' },   // the hero in a hospital gown
  bolnik:   { id: 'bolnik', j: '#c2cad0', s: '#7c8a96', hair: '#8a7a6a', skin: '#d8b498', legs: '#8a98a4', head: 'bald', zebra: '#6d88a6' },
  sestrica: { id: 'sestrica', j: '#dfe4e2', s: '#9aa4a4', hair: '#7a4a2a', skin: '#e0b090', legs: '#d0b098', head: 'nurse' },
  putnik:   { id: 'putnik', j: '#5a5238', s: '#38321f', hair: '#4a3420', skin: '#d8a47c', legs: '#23262e', head: 'kepka', capc: '#3a3a34' },
  dama:     { id: 'dama', j: '#7a1c34', s: '#40101c', hair: '#b88a3c', skin: '#e0b090', legs: '#2a2028', head: 'duga' },
  dama2:    { id: 'dama2', j: '#2c2438', s: '#161020', hair: '#2a1812', skin: '#d8a888', legs: '#3a2430', head: 'duga' },
  dama3:    { id: 'dama3', j: '#2e5a62', s: '#183238', hair: '#8a3420', skin: '#e4b89a', legs: '#241e26', head: 'duga' },
  provodnica: { id: 'provodnica', j: '#2c3c62', s: '#18233e', hair: '#c89a50', skin: '#e0b090', legs: '#1c2438', head: 'railcap' },
};
// per-enemy looks: every enemy gets one of several outfits of his kind
const LOOKS = {
  thug:     { j: ['#2b44a0', '#1e1e24', '#6a1a1a', '#1a5a3a', '#4a4a52', '#2a6a8a'], stripe: ['#e8e8e8', '#e8e8e8', '#e8c020', null], head: ['hair', 'bald', 'beanie', 'kepka', 'hair'], hair: ['#b98a6a', '#2a1a10', '#6a4a2a', '#c8a060'] },
  gopnik:   { j: ['#1e1e24', '#2a2a6a', '#3a3a3a', '#5a1a1a'], stripe: ['#e8e8e8', '#e8e8e8', null], head: ['kepka', 'beanie', 'bald', 'kepka'], hair: ['#2a2a30', '#3a2a1a'], cap: ['#3a3a44', '#1a1a1a', '#6a6a6a'] },
  gunman:   { j: ['#2e2525', '#1a1a1a', '#3a2a1a', '#4a3a2a', '#232838'], head: ['hair', 'bald', 'hair'], shades: 0.5, hair: ['#1c1612', '#3a2a1a', '#0a0a0a'] },
  lisac:    { j: ['#1a1412', '#241610', '#121214', '#2e1c12'], stripe: [null], head: ['bald'], shades: 0.25, chain: 0.3, beard: 0.25, legs: '#1c2230' },   // bald, black leather: thirty of them
  kozhan:   { j: ['#1a1412', '#2a1a12', '#121214'], head: ['hair', 'bald', 'kepka'], shades: 0.6, chain: 0.5, hair: ['#1a1410', '#4a3a2a'], cap: ['#1a1a1a'] },
  skin:     { j: ['#2e3a22', '#1a1a1a', '#22301a'], head: ['bald'], braces: '#b02020' },
  bomzh:    { j: ['#4a3e30', '#3a3a32', '#5a4a3a'], head: ['ushanka', 'hair', 'beanie'], hair: ['#6a6a6a', '#5a4a3a'], beard: 1 },
  bratok:   { j: ['#8a1a2e', '#1a1a1a', '#3a1a4a', '#6a5a20', '#2a2a5a'], stripe: [null, '#e8c020'], head: ['bald', 'hair'], shades: 0.4, chain: 0.8, hair: ['#1a1410'] },
  rifleman: { j: ['#55603a', '#4a4a3a', '#3a4a30', '#5a5a40'], head: ['hair', 'ushanka', 'beanie'], tel: 0.4, hair: ['#3a3020', '#1a1a1a'] },
  vet:      { j: ['#5a6040', '#4a5038'], head: ['beret', 'hair', 'bald'], camo: 1, hair: ['#3a3020'] },
  brute:    { j: ['#d8d0c0', '#3a3a3a', '#6a2020'], head: ['bald', 'hair'], tel: 0.3, hair: ['#c89878'] },
  grenadier:{ j: ['#5a5040', '#3a3a2a'], head: ['hair', 'beanie', 'ushanka'], hair: ['#5a4a3a'] },
  cop:      { j: ['#3e4d63', '#3a4a5a'], head: ['cop'] },
  omon:     { j: ['#2a322a', '#1a1a20', '#3a3a30'], head: ['helmet'] },
  kavkaz:   { j: ['#2a221e', '#4a2e22', '#2c3440', '#46483a', '#5a2a28'], stripe: [null], head: ['hair', 'hair', 'hair', 'kepka'], hair: ['#15100e', '#1e1612', '#0e0c0e'], cap: ['#2a2624', '#3e3830'], skin: ['#c48c62', '#cf9a70', '#b98058'], brows: 1, stache: 0.55, beard: 0.4, beardc: '#241a16', chain: 0.3 },
  psoglav:  { j: ['#3a2a1a', '#2a2a2a', '#5a3a2a'], head: ['dog'], hair: ['#6a4020', '#1c1614', '#8a6a4a'] },
  ptica:    { j: ['#3a3a4a', '#2a3a3a', '#4a2a2a'], head: ['beak'], hair: ['#e8e8e0', '#8a8a9a', '#2a2a30', '#c84a20'] },
  mesar:    { j: ['#d8d0c8', '#c8c0b8'], head: ['hair', 'bald'], apron: 1, hair: ['#3a2a1a'] },
  bik:      { j: ['#2a1a12', '#3a2a1a', '#1a1a1a'], claw: '#3a2a20', head: ['horns'], hair: ['#3a2418', '#1a1210'] },
  blatar:   { j: ['#4a3a28', '#3e3020'], head: ['mud'], hair: ['#4a3a28'] },
  tvglav:   { j: ['#2a2a30', '#3a2a3a', '#2a3a3a'], head: ['tv'] },
  magma:    { j: ['#8e9498', '#7c8284', '#9a968c'], head: ['heat'], mech: 'tank', claw: '#5a3a26', legs: '#6a6e70', dirt: 1 },   // foundry heat suit, two gas bottles, a burner
  folijas:  { j: ['#7a2a34', '#2c5a5c', '#7a6430'], stripe: ['#d8c088', null], head: ['foil'], hair: ['#8a8478', '#5a3a22', '#c8c4b8'], beard: 1, legs: '#c8967a' },   // dressing gown, bare legs, a hat of kitchen foil against the rays
  // Klimovski karjeri
  lovac:    { j: ['#4a5230', '#5a5030', '#3e4a2c'], head: ['ushanka', 'beanie', 'kepka'], hair: ['#4a3a2a', '#6a6a6a'], cap: ['#4a4a2c'], beard: 0.7 },
  drvoseca: { j: ['#7a2a22', '#2a3a5a', '#5a4a2a'], head: ['beanie', 'bald', 'hair'], hair: ['#3a2a1a', '#8a5a30'], beard: 0.8, braces: '#2a2018' },
  sumar:    { j: ['#34502e', '#3c5834'], head: ['cop'] },
  zabac:    { j: ['#24382c', '#2c3424', '#1e3034'], stripe: [null], head: ['frog'], mech: 'dive', claw: '#18201c', legs: '#18221c' },   // a frogman in the plain sense: rubber suit, goggles, air
  utopljenik: { j: ['#3a4440', '#2e3a3c', '#444436'], stripe: [null], head: ['drowned'], claw: '#2a302a' },
  hidra:    { j: ['#2e4a34'], head: ['frog'] },
  ronilac:  { j: ['#1c2224', '#26302a'], head: ['diver'] },
  mornar:   { j: ['#d8dce0', '#1e2838', '#c8ccd0'], stripe: ['#28406a'], head: ['beanie', 'bald', 'gasmask', 'hair'], hair: ['#6a4a2a'], cap: ['#141820'], tel: 1 },
  mutant:   { j: ['#c8ccd0', '#4a5648', '#3e4a4c'], stripe: ['#28406a', null], head: ['bandage'], mech: 'leak', claw: '#b8ac90', dirt: 1 },
  kapetan:  { j: ['#4a4e44'], stripe: [null], head: ['diver'], mech: 'suit', vest: 'brass', claw: '#2a2420' },
  // the big fights: people of normal size
  nacelnik: { j: ['#3e4d63'], stripe: [null], head: ['major'], vest: 'cloth', legs: '#222c3c' },
  ranjenik: { j: ['#c2cad0'], stripe: [null], zebra: '#6d88a6', head: ['major'], legs: '#8a98a4' },   // the same major in hospital pyjamas; the cap he would not give away
  robokop:  { j: ['#23282c'], stripe: [null], head: ['altyn'], vest: 'steel', legs: '#1a1e20' },
  kentaur:  { j: ['#8a1a2e'], stripe: ['#e8e4dc'], head: ['horsemask'], legs: '#1a1a20' },
  // Korovniki
  cuvar:    { j: ['#4a5038', '#3e4634'], stripe: [null], head: ['cop'] },
  stitar:   { j: ['#22262a'], head: ['helmet'] },
  zatvorenik: { j: ['#8c98a2', '#949a98', '#828e9c'], stripe: [null], zebra: '#2a3344', head: ['bald', 'zekcap', 'zekcap', 'bald'], hair: ['#6a5a4a', '#2a2018'], beard: 0.4, tag: 1 },
  // Borisoglebskij Motorni Zavod: dirty people, and people who wear pieces of the factory
  radnik:   { j: ['#2c3a52', '#3a4440', '#4a3a2a', '#57564a'], stripe: [null], head: ['kepka', 'beanie', 'hardhat', 'bald', 'hair'], hair: ['#2a221c', '#5a4a3a'], cap: ['#24242a', '#3a3026'], beard: 0.5, dirt: 1 },
  zavarivac: { j: ['#5a4632', '#4a4038'], stripe: [null], head: ['welder'], apron2: 1, dirt: 1 },
  vohra:    { j: ['#3a4256', '#444a52'], stripe: [null], head: ['cop', 'ushanka'] },
  motoras:  { j: ['#3a3e42', '#4a3c32', '#2e3a48', '#50483a'], stripe: [null], head: ['motor'], mech: 'motor', claw: '#4a3a2a', dirt: 1 },
  klipan:   { j: ['#4a4a46', '#3e3834'], stripe: [null], head: ['piston'], mech: 'piston', claw: '#a8b0b4', dirt: 1 },
  gorionik: { j: ['#5a2418', '#4a2a1c'], stripe: [null], head: ['furnace'], mech: 'tank', claw: '#3a2a20', dirt: 1 },
  kalem:    { j: ['#34404e', '#3e3a44'], stripe: [null], head: ['coil'], mech: 'coil', dirt: 1 },
  kiselinac: { j: ['#5e6a34', '#4a5a30'], stripe: [null], head: ['acidmask'], mech: 'acid', claw: '#2a3022', dirt: 1 },
  mazutnik: { j: ['#121216', '#18161a'], stripe: [null], head: ['oily'], claw: '#1c1c24' },
  // Klinički centar Skobokino: the staff, and the people they worked on
  doktor:   { j: ['#dde2e0', '#d2dad6', '#e4e4dc'], stripe: [null], head: ['mirror', 'chief', 'surgeon', 'hair'], hair: ['#3a2a1a', '#8a8a86', '#1c1612'], shades: 0, legs: '#2c3038' },
  proktolog: { j: ['#dde2e0', '#d2dad6'], stripe: [null], head: ['mirror'], hair: ['#3a2a1a', '#8a8a86'], apron: 1, glove: '#c8a23a', legs: '#2c3038' },   // forehead mirror, oilcloth apron, long rubber gloves; the steel tube is his tool
  hirurg:   { j: ['#4e8272', '#5a7c98', '#3f6e5e'], stripe: [null], head: ['surgeon'], apron: 1, glove: '#d8d4b8', legs: '#4a6e62' },
  sanitar:  { j: ['#b8c4c4', '#7c98a0', '#a8b4a8'], stripe: [null], head: ['bald', 'beanie', 'hair', 'bald'], hair: ['#2a1c12', '#6a4a2a'], cap: ['#d8dcd8'], tel: 0.3, beard: 0.5, legs: '#5a6a70' },
  sestra:   { j: ['#e2e6e4', '#cfdde0'], stripe: [null], head: ['nurse'], hair: ['#7a4a2a', '#c89a50', '#2a1c14', '#a03a20'], legs: '#d0b098' },
  obezb:    { j: ['#23262c', '#2c3238'], stripe: [null], head: ['beanie', 'bald', 'cop'], cap: ['#17181c'], vest: 'cloth', legs: '#1a1c20' },
  laborant: { j: ['#c8b860', '#8fa89a', '#d0d4c8'], stripe: [null], head: ['gasmask', 'prof', 'surgeon'], glove: '#2c3430', apron2: 1, legs: '#4a4c40' },
  ludak:    { j: ['#c2cad0', '#c8c4b0', '#b4c4bc'], stripe: [null], zebra: '#6d88a6', head: ['bald', 'hair', 'bandhead', 'bald'], hair: ['#5a4a3a', '#8a8a84'], beard: 0.5, legs: '#8a98a4' },
  krojeni:  { j: ['#a8b0a4', '#b8aea0'], stripe: [null], head: ['stitch'], claw: '#c8a68c', legs: '#7c8680' },
  trzaj:    { j: ['#b4bcb8', '#c2c6b8'], stripe: [null], head: ['halo'], claw: '#c8ccd0', legs: '#8a9490' },
  infuz:    { j: ['#9cae98', '#a8b0a0'], stripe: [null], head: ['bandage'], mech: 'drip', claw: '#b8b498', legs: '#7c8a7c' },
  slepi:    { j: ['#c4c4b8', '#aeb8b4'], stripe: [null], head: ['blind'], claw: '#d0b8a0', legs: '#8a8c84' },
  glavvrac: { j: ['#ecefed'], stripe: [null], head: ['chief'], chain: 1, legs: '#1c2028' },
  profesor: { j: ['#d6dccb'], stripe: [null], head: ['prof'], mech: 'acid', glove: '#3a4430', legs: '#2c2e2c' },
  // Voz Kuzma Veliki
  kondukter: { j: ['#26355a', '#2c3c62'], stripe: [null], head: ['railcap'], hair: ['#3a2a1a', '#8a8a86'], legs: '#1c2438' },
  dembel:   { j: ['#4c5a34', '#55603a'], stripe: ['#e8e4d8', '#d8b840'], head: ['sajkaca', 'hair', 'beret', 'bald'], cap: ['#6a6a50'], chain: 0.4, hair: ['#6a4a2a', '#c8a060', '#2a1c12'] },
  transpol: { j: ['#39465a', '#424e60'], stripe: [null], head: ['cop', 'cop', 'helmet'], vest: 'cloth' },
  lozac:    { j: ['#3a3634', '#4a4038'], stripe: [null], head: ['driver', 'bald', 'kepka'], cap: ['#1c1a1a'], braces: '#6a4a2a', beard: 0.6, dirt: 1, legs: '#22201f' },
  kartas:   { j: ['#5a1c2a', '#23232a', '#2c4a3a', '#6a5a28'], stripe: [null, null, '#c8a030'], head: ['hair', 'kepka', 'bald'], shades: 0.3, chain: 0.7, hair: ['#1a1410', '#4a3a2a'], cap: ['#1c1c20'] },
  padobranac: { j: ['#5e6250', '#666450'], stripe: [null], head: ['beret', 'beret', 'slem'], camo: 1, scarf: '#8a1a24', vest: 'army', hair: ['#2a1c12', '#3a3020'], legs: '#4c4e3e' },
  zaceper:  { j: ['#23252b', '#3a2a24', '#2a3440'], stripe: [null, '#c84a20'], head: ['goggles'], cap: ['#2a2a30', '#5a1c1c', '#30402a'], claw: '#2a2420', legs: '#1c1e24' },
  kuvar:    { j: ['#dcd8cc', '#cfcabc'], stripe: [null], head: ['cook', 'cook', 'bald'], apron: 1, legs: '#3a3c44' },
  vojnik:   { j: ['#6a6a50', '#72705a', '#626450'], stripe: [null], head: ['slem', 'sajkaca', 'slem', 'sajkaca'], cap: ['#6a6a50', '#5e604a'], hair: ['#2a1c12', '#3a2a1a'], camo: 1, vest: 'army', stache: 0.35, legs: '#54543f' },
  oficir:   { j: ['#6e6c54', '#64644e'], stripe: ['#b08a28'], head: ['oficap', 'oficap', 'sajkaca'], cap: ['#6a6a50'], scarf: '#e4dcc4', chain: 0, legs: '#46463a', stache: 0.7, hair: ['#2a1c12', '#7a7a76'] },
  masinist: { j: ['#2a3140'], stripe: [null], head: ['driver'], beard: 1, apron2: 1, dirt: 1, legs: '#1c2028' },
};
// nobody here has seen the sun for months: grey, tired skin
const wan = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; return '#' + v.map((q, i) => Math.round((q * 0.66 + l * 0.34) * [0.93, 0.93, 0.95][i]).toString(16).padStart(2, '0')).join(''); };
for (const k in PAL) if (!['samac', 'magma', 'weird'].includes(k)) PAL[k].skin = wan(PAL[k].skin);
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
  o.braces = L.braces; o.apron = L.apron; o.beard = L.beard && r() < 0.7; o.glow = L.glow; o.claw = L.claw; o.tag = L.tag; o.mech = L.mech; o.dirt = L.dirt; o.leather = L.apron2; o.zebra = L.zebra; o.vest = L.vest; o.glove = L.glove; const et = ETYPES[kind]; o.oil = !!et && !!et.robo; o.blades = !!et && et.weapons.includes('claw') && (!et.boss || kind === 'kapetan'); if (L.legs) o.legs = L.legs;
  o.camo = L.camo; o.scarf = L.scarf; o.brows = L.brows; o.beardc = L.beardc; o.stache = L.stache && r() < L.stache;
  o.skin = wan(pick(r, L.skin || ['#d8a47c', '#e0b090', '#c89070', '#d0a080']));
  if (L.glove) o.skin = L.glove;
  return (looksCache[key] = o);
}
// enemy roster: faction 'band' (bandits) and 'cop' keep a truce until somebody breaks it (see startWar)
const ETYPES = {
  thug:      { faction: 'band', weapons: ['knife', 'pipe', 'bat'] },
  gopnik:    { faction: 'band', weapons: ['pm', 'knife', 'pm', 'tt'] },
  gunman:    { faction: 'band', weapons: ['pm', 'tt', 'tt'] },
  lisac:     { faction: 'band', weapons: ['bat', 'pipe', 'none', 'bat', 'none', 'knife', 'pipe'], speed: 98 },
  kozhan:    { faction: 'band', weapons: ['tt', 'aps'] },
  skin:      { faction: 'band', weapons: ['bat', 'pipe'], speed: 92 },
  bomzh:     { faction: 'band', weapons: ['knife', 'zipgun', 'knife'], speed: 70 },
  bratok:    { faction: 'band', weapons: ['shotgun', 'aps'] },
  rifleman:  { faction: 'band', weapons: ['ak47', 'aksu', 'rifle'] },
  vet:       { faction: 'band', weapons: ['ak74', 'ak47'], hp: 2 },
  brute:     { faction: 'band', weapons: ['pipe', 'bat'], hp: 3, r: 6.5, speed: 66, scale: 1.2 },
  grenadier: { faction: 'band', weapons: ['grenade', 'molotov'], ammo: 2 },
  dog:       { faction: 'band', weapons: [null], dog: true, r: 3.5, speed: 128 },
  cop:       { faction: 'cop', weapons: ['baton', 'pm', 'pm'] },
  omon:      { faction: 'cop', weapons: ['aksu', 'ak74'], hp: 2 },
  // Pijaca locals — one kind per part
  kavkaz:    { faction: 'band', weapons: ['knife', 'cleaver'] },
  psoglav:   { faction: 'band', weapons: ['claw'], speed: 118, sense: true },
  ptica:     { faction: 'band', weapons: ['claw'], speed: 126, sense: true, r: 4 },
  mesar:     { faction: 'band', weapons: ['cleaver'], hp: 2, scale: 1.15, r: 5.5 },
  bik:       { faction: 'band', weapons: ['claw'], hp: 3, r: 6.5, speed: 100, scale: 1.2 },
  blatar:    { faction: 'band', weapons: ['claw'], hp: 2, speed: 58, mud: true },
  tvglav:    { faction: 'band', weapons: ['tt', 'pm', 'aps'] },
  magma:     { faction: 'band', weapons: ['claw'], speed: 80, magma: true, fireproof: true },
  folijas:   { faction: 'band', weapons: ['aps', 'ray', 'aps'], speed: 96 },
  // Klimovski karjeri: forest people, things from the water, the crew that never left the submarine
  lovac:     { faction: 'band', weapons: ['rifle', 'shotgun', 'rifle', 'crossbow'] },
  drvoseca:  { faction: 'band', weapons: ['axe'], hp: 2, speed: 80 },
  sumar:     { faction: 'cop', weapons: ['pm', 'rifle', 'shotgun', 'flare'] },
  zabac:     { faction: 'beast', weapons: ['claw'], speed: 104, sense: true, aqua: true, r: 4 },
  utopljenik: { faction: 'beast', weapons: ['claw'], hp: 2, speed: 50, mud: true, aqua: true },
  hidra:     { faction: 'beast', weapons: ['claw'], hp: 3, speed: 0, r: 11, aqua: true },
  ronilac:   { faction: 'band', weapons: ['harpoon'], aqua: true, speed: 76 },
  mornar:    { faction: 'band', weapons: ['aksu', 'ak74', 'pm', 'axe', 'pkm'] },
  mutant:    { faction: 'beast', weapons: ['claw'], speed: 96, hp: 2, sense: true, toxic: true },
  kapetan:   { faction: 'beast', weapons: ['claw'], hp: 60, speed: 40, r: 7, scale: 1.12, boss: true, fireproof: true },
  // Korovniki
  cuvar:     { faction: 'cop', weapons: ['baton', 'pm', 'pm', 'aksu'] },
  stitar:    { faction: 'cop', weapons: ['baton', 'pm'], shieldman: true, speed: 62 },
  zatvorenik: { faction: 'band', weapons: ['shank', 'shank', 'pipe', 'none', 'shank'], speed: 88 },
  // Borisoglebskij Motorni Zavod
  radnik:    { faction: 'band', weapons: ['wrench', 'pipe', 'wrench', 'axe', 'nailgun'], speed: 82 },
  zavarivac: { faction: 'band', weapons: ['torch'], speed: 78, fireproof: true },
  vohra:     { faction: 'cop', weapons: ['pm', 'aksu', 'shotgun', 'pm'] },
  motoras:   { faction: 'robo', weapons: ['claw'], hp: 4, speed: 102, robo: true },
  klipan:    { faction: 'robo', weapons: ['claw'], hp: 7, r: 6.5, speed: 80, scale: 1.22, robo: true },
  gorionik:  { faction: 'robo', weapons: ['claw'], hp: 3, speed: 86, magma: true, fireproof: true, robo: true },
  kalem:     { faction: 'robo', weapons: ['nailgun'], hp: 4, speed: 88, robo: true },
  kiselinac: { faction: 'robo', weapons: ['claw'], hp: 3, speed: 94, toxic: true, robo: true },
  mazutnik:  { faction: 'beast', weapons: ['claw'], hp: 2, speed: 56, mud: true, aqua: true },
  nacelnik:  { faction: 'cop', weapons: ['claw'], hp: 40, r: 6, scale: 1.1, boss: true, fireproof: true },
  ranjenik:  { faction: 'cop', weapons: ['claw'], hp: 24, r: 5, boss: true, fireproof: true },
  kentaur:   { faction: 'beast', weapons: ['claw'], hp: 48, r: 10, boss: true, fireproof: true },
  robokop:   { faction: 'cop', weapons: ['claw'], hp: 56, r: 6, scale: 1.12, boss: true, fireproof: true },
  majka:     { faction: 'robo', weapons: ['claw'], hp: 110, speed: 0, r: 8, boss: true, fireproof: true },
  // Klinički centar Skobokino
  doktor:    { faction: 'cop', weapons: ['scalpel', 'scalpel', 'dart', 'scalpel'], speed: 88 },
  proktolog: { faction: 'cop', weapons: ['pipe'], hp: 1, speed: 86 },
  hirurg:    { faction: 'cop', weapons: ['saw', 'scalpel', 'saw'], hp: 2, speed: 78 },
  sanitar:   { faction: 'cop', weapons: ['baton', 'none', 'baton', 'pipe'], hp: 2, speed: 82, r: 5.5, scale: 1.12 },
  sestra:    { faction: 'cop', weapons: ['scalpel', 'dart', 'scalpel'], speed: 90 },
  obezb:     { faction: 'cop', weapons: ['pm', 'pm', 'shotgun', 'aksu'] },
  laborant:  { faction: 'cop', weapons: ['scalpel', 'dart', 'nailgun', 'axe'], speed: 80 },
  ludak:     { faction: 'beast', weapons: ['shank', 'none', 'pipe', 'none'], speed: 94 },
  krojeni:   { faction: 'beast', weapons: ['claw'], hp: 3, r: 6.5, speed: 84, scale: 1.2 },
  trzaj:     { faction: 'beast', weapons: ['claw'], speed: 116, sense: true, r: 4 },
  infuz:     { faction: 'beast', weapons: ['claw'], hp: 2, speed: 70, toxic: true },
  slepi:     { faction: 'beast', weapons: ['claw'], speed: 100, sense: true },
  glavvrac:  { faction: 'cop', weapons: ['claw'], hp: 46, r: 6, scale: 1.08, boss: true, fireproof: true },
  profesor:  { faction: 'cop', weapons: ['claw'], hp: 48, r: 6, boss: true, fireproof: true },
  // Voz Kuzma Veliki
  kondukter: { faction: 'cop', weapons: ['baton', 'pm', 'wrench'] },
  dembel:    { faction: 'band', weapons: ['none', 'knife', 'pipe', 'knife'], speed: 90 },
  transpol:  { faction: 'cop', weapons: ['pm', 'aksu', 'pm', 'baton'] },
  lozac:     { faction: 'cop', weapons: ['shovel', 'shovel', 'wrench'], hp: 2, speed: 76 },
  kartas:    { faction: 'band', weapons: ['tt', 'knife', 'aps', 'knife'] },
  padobranac: { faction: 'cop', weapons: ['ak74', 'aksu', 'knife'], hp: 2 },
  zaceper:   { faction: 'band', weapons: ['claw'], speed: 112, r: 4 },
  kuvar:     { faction: 'cop', weapons: ['cleaver', 'cleaver', 'knife'], hp: 2, speed: 80 },
  vojnik:    { faction: 'cop', weapons: ['ak74', 'ak74', 'aksu', 'ak47'], speed: 88 },
  oficir:    { faction: 'cop', weapons: ['aps'], hp: 2, speed: 82, dual: true },   // a Stechkin in each hand
  masinist:  { faction: 'cop', weapons: ['claw'], hp: 58, r: 6.5, scale: 1.14, boss: true, fireproof: true },
};
const WEAP = {
  knife:   { melee: true, reach: 17, cd: 0.26 },
  pipe:    { melee: true, reach: 21, cd: 0.4 },
  bat:     { melee: true, reach: 22, cd: 0.42 },
  cleaver: { melee: true, reach: 18, cd: 0.3 },
  baton:   { melee: true, reach: 19, cd: 0.36 },
  claw:    { melee: true, reach: 13, cd: 0.3 },   // blades on the gloves, a bull skull, a gas burner: strapped on, never dropped
  none:    { melee: true, reach: 14, cd: 0.32 },
  pm:      { gun: true, pen: 0.15, cd: 0.2,  mag: 8,  spread: 0.03, speed: 470, pellets: 1, life: 1.2, auto: true, noise: 220, ecd: [0.55, 0.95], range: 165, drop: [3, 8], snd: 'shot', len: 9 },
  tt:      { gun: true, pen: 0.3, cd: 0.24, mag: 8,  spread: 0.018, speed: 560, pellets: 1, life: 1.3, auto: true, noise: 260, ecd: [0.6, 1.0], range: 180, drop: [3, 8], snd: 'tt', len: 10, kick: 3 },
  aps:     { gun: true, pen: 0.15, cd: 0.065, mag: 20, spread: 0.075, speed: 470, pellets: 1, life: 1.1, auto: true, noise: 240, ecd: [0.07, 0.09], burst: [3, 5], pause: [0.7, 1.2], range: 150, drop: [6, 16], snd: 'shot', len: 11 },
  zipgun:  { gun: true, pen: 0.05, cd: 0.55, mag: 2,  spread: 0.12, speed: 420, pellets: 1, life: 1.0, noise: 260, ecd: [1.1, 1.7], range: 130, drop: [1, 2], snd: 'zip', len: 10 },
  shotgun: { gun: true, pen: 0.08, cd: 0.7,  mag: 2,  spread: 0.22, speed: 420, pellets: 7, life: 0.24, noise: 280, ecd: [0.9, 1.3], range: 85, drop: [2, 2], snd: 'shotgun', kick: 4, len: 13 },
  aksu:    { gun: true, pen: 0.35, cd: 0.075, mag: 30, spread: 0.085, speed: 500, pellets: 1, life: 1.0, auto: true, noise: 290, ecd: [0.08, 0.1], burst: [4, 8], pause: [0.6, 1.0], range: 150, drop: [8, 20], snd: 'ak', len: 12 },
  ak47:    { gun: true, pen: 0.5, cd: 0.1,  mag: 30, spread: 0.055, speed: 540, pellets: 1, life: 1.25, auto: true, noise: 310, ecd: [0.1, 0.12], burst: [3, 6], pause: [0.6, 1.1], range: 185, drop: [8, 20], snd: 'ak47', len: 15, kick: 2.8 },
  ak74:    { gun: true, pen: 0.45, cd: 0.09, mag: 30, spread: 0.04, speed: 590, pellets: 1, life: 1.3, auto: true, noise: 300, ecd: [0.09, 0.11], burst: [3, 6], pause: [0.6, 1.1], range: 195, drop: [8, 20], snd: 'ak', len: 15 },
  rifle:   { gun: true, pen: 0.65, cd: 0.45, mag: 10, spread: 0.01, speed: 720, pellets: 1, life: 1.4, noise: 300, ecd: [1.0, 1.5], range: 210, drop: [3, 8], snd: 'rifle', kick: 3, len: 16 },
  // home-made coil gun: copper, condensers, steel bolts; the green light is an ordinary Soviet tracer
  ray:     { gun: true, pen: 0.25, cd: 0.35, mag: 12, spread: 0.02, speed: 300, pellets: 1, life: 1.6, auto: true, noise: 160, ecd: [0.8, 1.3], range: 170, drop: [4, 10], snd: 'ray', len: 11, col: '#70ff90' },
  axe:     { melee: true, reach: 21, cd: 0.44 },
  shank:   { melee: true, reach: 15, cd: 0.19 },
  scalpel: { melee: true, reach: 15, cd: 0.2 },
  saw:     { melee: true, reach: 19, cd: 0.38 },
  shovel:  { melee: true, reach: 22, cd: 0.44 },
  // a vet's dart pistol on compressed air: hardly a sound
  dart:    { gun: true, pen: 0, cd: 0.6, mag: 3, spread: 0.012, speed: 430, pellets: 1, life: 0.8, noise: 24, ecd: [1.3, 1.9], range: 140, drop: [1, 3], snd: 'bow', len: 11, col: '#e8705a', silent: true },
  harpoon: { gun: true, pen: 0.4, cd: 0.8, mag: 4, spread: 0.01, speed: 430, pellets: 1, life: 1.1, noise: 90, ecd: [1.5, 2.2], range: 165, drop: [1, 3], snd: 'harpoon', len: 16, kick: 3, col: '#c8d0d4', pierce: true, silent: true },
  crossbow: { gun: true, pen: 0.1, cd: 0.75, mag: 5, spread: 0.01, speed: 470, pellets: 1, life: 1.0, noise: 26, ecd: [1.3, 1.9], range: 160, drop: [2, 4], snd: 'bow', len: 13, col: '#b89a68', silent: true },
  flare:   { gun: true, pen: 0, cd: 0.9, mag: 2, spread: 0.03, speed: 300, pellets: 1, life: 0.55, noise: 180, ecd: [2.4, 3.4], range: 130, drop: [1, 2], snd: 'zip', len: 10, col: '#ff5030', flare: true },
  pkm:     { gun: true, pen: 0.6, cd: 0.075, mag: 60, spread: 0.075, speed: 570, pellets: 1, life: 1.3, auto: true, noise: 330, ecd: [0.075, 0.09], burst: [7, 14], pause: [0.9, 1.5], range: 190, drop: [20, 45], snd: 'ak47', len: 16, kick: 3.4 },
  wrench:  { melee: true, reach: 19, cd: 0.34 },
  torch:   { melee: true, reach: 21, cd: 0.36 },   // a cutting torch: burns through anybody, lights petrol
  nailgun: { gun: true, pen: 0.1, cd: 0.11, mag: 24, spread: 0.07, speed: 430, pellets: 1, life: 0.6, auto: true, noise: 110, ecd: [0.11, 0.14], burst: [3, 5], pause: [0.8, 1.3], range: 125, drop: [8, 18], snd: 'nail', len: 11, kick: 1.5, col: '#c8d0d4' },
  grenade: { throwable: true, cd: 0.6, mag: 3, drop: [1, 2] },
  molotov: { throwable: true, cd: 0.6, mag: 3, drop: [1, 2] },
};
WEAP.pistol = WEAP.pm; WEAP.ak = WEAP.ak47;   // old names (saves)
const WNAME = { knife: 'KNIFE', pipe: 'PIPE', bat: 'BAT', cleaver: 'CLEAVER', baton: 'BATON', claw: 'BARE HANDS', pm: 'PM', pistol: 'PM', tt: 'TT', aps: 'STECHKIN', zipgun: 'ZIP GUN', shotgun: 'SAWN-OFF',
  aksu: 'AKS-74U', ak: 'AK-47', ak47: 'AK-47', ak74: 'AK-74', rifle: 'RIFLE', ray: 'COIL GUN', axe: 'AXE', shank: 'SHANK', harpoon: 'HARPOON GUN', crossbow: 'CROSSBOW', flare: 'FLARE GUN', pkm: 'PKM', wrench: 'WRENCH', torch: 'CUTTING TORCH', nailgun: 'NAIL GUN', grenade: 'GRENADE', molotov: 'MOLOTOV', none: 'FISTS', scalpel: 'SCALPEL', saw: 'BONE SAW', shovel: 'SHOVEL', dart: 'DART PISTOL' };
const ANIMALS = { cow: { r: 7, speed: 20 }, dog: { r: 3.5, speed: 45 }, cat: { r: 3, speed: 40 }, chicken: { r: 2.5, speed: 32 }, rat: { r: 2.5, speed: 46 } };

// ---------------------------------------------------------------- difficulty
// hard: the game as it was made. Otherwise: a heart at the start of every part that also stops blades, teeth and blasts,
// a quarter fewer enemies, slower to react and to shoot, less accurate
const HARD_KEY = 'podezd.hard';
const heroPal = () => levelIdx === 5 ? PAL.pacijent : PAL.player;
let hard = false; try { hard = localStorage.getItem(HARD_KEY) === '1'; } catch (e) { /* private mode */ }
function setHard(v) { hard = v; try { localStorage.setItem(HARD_KEY, v ? '1' : '0'); } catch (e) { /* ignore */ } }
const ez = (h, e) => hard ? h : e;
const leapWind = S => S.wind * ez(1, 1.35);

// ---------------------------------------------------------------- state
let L = null, levelIdx = 0, sectionIdx = 0;
let map = null, block = null, mw = 0, mh = 0, levelCanvas = null, decal = null, dctx = null;
let liveProps = [], propGrid = null, propIn = null;
let player = null, enemies = [], npcs = [], items = [], bullets = [], particles = [], corpses = [], lights = [], tempLights = [], emitters = [], triggers = [], throws = [], fires = [];
const cam = { x: 0, y: 0 }, view = { x: 0, y: 0 }, lead = { x: 0, y: 0 };
let shake = 0, hitstop = 0, time = 0, fadeIn = 0, redFlash = 0, heroBlood = 0, atkNow = null, blasts = [], pools = [], bloodMap = null, bmw = 0, bmh = 0;
let score = 0, combo = 0, comboTimer = 0, note = '', noteTimer = 0;
let phase = 'title', phaseTimer = 0, flow = null, flowTimer = 0, pending = null, zoneIdx = -1, tiedDone = false, cleared = false;
let sectionStart = { score: 0, weapon: 'knife', ammo: 0 };
// the story: a scene that runs now, what is being said, how dark it is, what became of the police chief (null, 'spared', 'dead'), the body still waiting for the hero
let closeUp = 0, closeTo = 0;   // the picture comes nearer to the hero: 0 = as always, 1 = twice as big
let scene = null, talk = null, bubbles = [], dark = 0, waking = false, chief = null, grave = null, oracle = null;
let clickQ = false, rightQ = false, swapQ = false, bashQ = false;

const solid = (tx, ty) => tx < 0 || ty < 0 || tx >= mw || ty >= mh || map[ty][tx] === '#' || block[tx + ty * mw] > 0;
const opaque = (tx, ty) => tx < 0 || ty < 0 || tx >= mw || ty >= mh || map[ty][tx] === '#' || block[tx + ty * mw] === 2;
const isWall = (tx, ty) => tx < 0 || ty < 0 || tx >= mw || ty >= mh || map[ty][tx] === '#';
// grounds: s = mire (drags you under), w = shallow water, W = deep water (nobody walks there), v = wet floor (conducts)
const groundAt = (x, y) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return tx < 0 || ty < 0 || tx >= mw || ty >= mh ? '#' : map[ty][tx]; };
const GROUND_K = { s: 0.58, w: 0.74 };
const hidden = e => !!(e.job && e.job.type === 'lurk');   // under the surface
const solidAt = (x, y) => solid(Math.floor(x / T), Math.floor(y / T));
const opaqueAt = (x, y) => opaque(Math.floor(x / T), Math.floor(y / T));

// Whatever blocks the way must look tall: dark ragged outline, lit upper edge, shadow on the floor (made here, drawn in buildLevelCanvas).
// The blocked area is the size of the picture, not of the whole tile: propIn = free margin per tile (left, top, right, bottom).
const FLAT_ART = new Set(['tree', 'birch', 'sub', 'reactor', 'lift', 'liftopen']), ART_PAD = 4, MAX_IN = 4;
function propArt(p) {
  const P = PROPS[p.type], w = P.w * T + ART_PAD * 2, h = P.h * T + ART_PAD * 2, seed = p.x * 977 + p.y * 331 + 7;
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const art = mk(), g = art.getContext('2d', { willReadFrequently: true }); P.draw(g, ART_PAD, ART_PAD, mkRng(seed), p.v);
  const im = g.getImageData(0, 0, w, h), d = im.data, on = new Uint8Array(w * h); for (let i = 0; i < on.length; i++) on[i] = d[i * 4 + 3] >= 128 ? 1 : 0;
  // margins: the first row / column with at least 3 painted pixels
  const row = y => { let n = 0; for (let x = 0; x < w; x++) n += on[x + y * w]; return n > 2; }, col = x => { let n = 0; for (let y = 0; y < h; y++) n += on[x + y * w]; return n > 2; };
  const gap = (f, from, dir) => { let k = 0; while (k < MAX_IN && !f(from + dir * k)) k++; return k; };
  const l = gap(col, ART_PAD, 1), t = gap(row, ART_PAD, 1), r = gap(col, w - ART_PAD - 1, -1), b = gap(row, h - ART_PAD - 1, -1);
  for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) { const k = (p.x + i + (p.y + j) * mw) * 4; propIn[k] = i ? 0 : l; propIn[k + 1] = j ? 0 : t; propIn[k + 2] = i < P.w - 1 ? 0 : r; propIn[k + 3] = j < P.h - 1 ? 0 : b; }
  p.art = art; p.under = null; if (FLAT_ART.has(p.type)) return;
  const under = mk(), u = under.getContext('2d'), rnd = mkRng(seed + 5), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && on[x + y * w];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (at(x, y)) { if (!at(x, y - 1) && rnd() < 0.85) { const i = (x + y * w) * 4; for (let c = 0; c < 3; c++) d[i + c] = Math.min(255, d[i + c] + 44); } continue; }
    if ((at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) && rnd() < 0.9) { u.fillStyle = 'rgba(8,6,10,0.92)'; u.fillRect(x, y, 1, 1); }
    else if (at(x - 1, y - 2) || at(x - 2, y - 3) || (at(x - 3, y - 4) && rnd() < 0.6)) { u.fillStyle = 'rgba(0,0,0,0.5)'; u.fillRect(x, y, 1, 1); }
  }
  g.putImageData(im, 0, 0); p.under = under;
}
function loadSection(li, si, carry) {
  const def = LEVELS[li], b = def.build(si);
  if (b.kit) carry = Object.assign({}, carry, b.kit); else if (!b.peace && !carry.weapon && si === 0) carry = Object.assign({}, carry, { weapon: 'knife', ammo: 0 });
  if (b.enemies.some(e => ETYPES[e.kind] && ETYPES[e.kind].boss) && (!carry.weapon || (WEAP[carry.weapon].gun && !carry.ammo))) carry = Object.assign({}, carry, { weapon: 'knife', ammo: 0 });   // nobody walks up to the big one with empty hands
  AudioSys.setSong(b.song !== undefined ? b.song : def.songs ? def.songs[si] : def.music || 0); resetStory(li, si);
  L = b; levelIdx = li; sectionIdx = si; mw = b.w; mh = b.h; map = b.g;
  block = new Uint8Array(mw * mh);
  for (const p of b.props) { const P = PROPS[p.type]; if (P.block) for (let j = p.y; j < p.y + P.h; j++) for (let i = p.x; i < p.x + P.w; i++) block[i + j * mw] = Math.max(block[i + j * mw], P.block); }
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) if (map[y][x] === 'W') block[x + y * mw] = 1;
  liveProps = b.props.map(p => Object.assign({ hits: 0, broken: false }, p));
  propGrid = new Int32Array(mw * mh).fill(-1);
  liveProps.forEach((p, k) => { const P = PROPS[p.type]; if (P.block) for (let j = p.y; j < p.y + P.h; j++) for (let i = p.x; i < p.x + P.w; i++) propGrid[i + j * mw] = k; });
  propIn = new Uint8Array(mw * mh * 4); for (const p of liveProps) if (PROPS[p.type].block) propArt(p);
  // drop any enemy the player could never reach (the exit needs everyone dead)
  const cellAt = (x, y) => (b.gates || []).some(g => g.cell && !g.open && x >= g.x && x < g.x + g.w && y >= g.y && y < g.y + g.h);
  const flood = cells => {
    const reach = new Uint8Array(mw * mh), q = [Math.floor(b.start.x / T) + Math.floor(b.start.y / T) * mw]; reach[q[0]] = 1;
    for (let h = 0; h < q.length; h++) {
      const i = q[h], x = i % mw, y = (i / mw) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!solid(nx, ny) && !reach[nx + ny * mw] && !(cells && cellAt(nx, ny))) { reach[nx + ny * mw] = 1; q.push(nx + ny * mw); } }
    }
    return reach;
  };
  const reach = flood(false), roam = flood(true);   // roam: without the locked cells, where nobody takes a seat or leans on the wall
  enemies = b.enemies.filter(s => s.kind !== 'ranjenik' || chief !== 'dead').filter((s, k) => hard || k % 4 !== 3 || s.fixed || b.full).filter(s => s.lurk || s.fixed || roam[Math.floor(s.x / T) + Math.floor(s.y / T) * mw]).map(mkEnemy);
  loadGear(b);
  npcs = b.npcs.map(mkNpc);
  items = []; bullets = []; particles = []; corpses = []; tempLights = []; throws = []; fires = []; blasts = []; pools = []; atkNow = null; lightCache.clear(); globs = []; flung = []; fumes = [];
  lights = b.lights.map(l => Object.assign({ cur: l.i, ft: 0, on: true }, l));
  emitters = b.emitters.map(e => Object.assign({ t: Math.random() * 3 }, e));
  triggers = b.triggers;
  const tied = !!b.start.tied && !tiedDone; vip = npcs.find(n => n.vip) || null; if (vip && vip.free && carry.vgun) { vip.gun = carry.vgun; vip.ammo = carry.vammo; }
  player = { x: b.start.x, y: b.start.y, r: 4.5, ang: b.start.ang || 0, weapon: b.peace ? null : carry.weapon, ammo: carry.ammo,
    alive: true, cd: 0, swing: 0, walk: 0, flash: 0, tied, cuts: 0, shield: !hard || !!carry.shield, safe: 0, wound: null, passed: null, tox: 0, stomp: null, sink: 0, trap: 0 };
  armBoss(b, roam); assignJobs(roam); loadArmy(b); for (let k = 0; k < 30; k++) crowd(3);
  sectionStart = { score, weapon: carry.weapon, ammo: carry.ammo, shield: !!carry.shield, wb: carry.wb, kv: carry.kv, vgun: carry.vgun, vammo: carry.vammo };
  loadTrain(); buildLevelCanvas();
  decal = document.createElement('canvas'); decal.width = mw * T; decal.height = mh * T; dctx = decal.getContext('2d');
  bmw = Math.ceil(mw * T / 4); bmh = Math.ceil(mh * T / 4); bloodMap = new Uint8Array(bmw * bmh);
  if (si <= 0) heroBlood = 0;
  player.blood = heroBlood; player.kv = carry.kv || 0; player.wb = si <= 0 ? 0 : Math.max(carry.wb || 0, redHands());
  cam.x = player.x; cam.y = player.y;
  clickQ = rightQ = swapQ = bashQ = false;
  phase = 'play'; phaseTimer = 0; combo = 0; comboTimer = 0; flow = null; flowTimer = 0; zoneIdx = -1; fadeIn = 0.35; cleared = false;
  hideMsg();
  if (b.street) banner(b.label, 'Novi Grad · 30. decembar 1997'); else if (b.walk) banner(b.label, b.under); else if (si === 0) banner(def.name, b.zones ? def.sub : `${tr(b.label)} · ${tr(def.sub)}`); else banner(b.label, '');
  if (saveOn && (si >= 0 || li > 0)) writeSave(li, Math.max(0, si), carry);
}

function mkEnemy(s) {
  const et = ETYPES[s.kind] || ETYPES.thug;
  const a = s.ang ?? Math.floor(Math.random() * 4) * Math.PI / 2;
  const weapon = s.weapon !== undefined && s.weapon !== null ? s.weapon : et.weapons[Math.random() * et.weapons.length | 0];
  const seed = Math.random() * 1e6 | 0; if (weapon === 'none') s = Object.assign({}, s, { fists: true });
  return { kind: s.kind, kv: newKnife(), mob: !!s.mob, extra: !!s.mob, pal: lookFor(s.kind, seed), sense: !!et.sense, magma: !!et.magma, mud: !!et.mud, fireproof: !!et.fireproof, faction: et.faction, aqua: !!et.aqua, boss: !!et.boss, toxic: !!et.toxic, robo: !!et.robo, shieldman: !!et.shieldman, lurk: s.lurk || null, maxHp: et.boss ? Math.round(et.hp * ez(1, 0.7)) : et.hp || 1, sink: 0, dog: !!et.dog, hp: et.boss ? Math.round(et.hp * ez(1, 0.7)) : et.robo ? ez(et.hp, Math.max(2, et.hp - 1)) : et.hp || 1, dual: !!et.dual && weapon === 'aps', room: s.room, plate: PLATE[s.kind] ? ez(...PLATE[s.kind]) : 0, nades: s.kind === 'padobranac' ? ez(2, 1) : s.kind === 'vojnik' && Math.random() < ez(0.5, 0.3) ? 1 : 0, scale: et.scale || 1, speed: et.speed || 84,
    x: s.x, y: s.y, r: et.r || 4.5, ang: a, look: a, weapon: s.fists ? null : weapon, reload: 0, ammo: et.ammo || (weapon && WEAP[weapon] && WEAP[weapon].gun ? loaded(s.kind, WEAP[weapon]) * (et.dual && weapon === 'aps' ? 2 : 1) : 0), alive: true, war: !!s.war, state: 'idle', cd: 0, react: 0, down: 0, stun: 0,
    swing: 0, windup: 0, walk: 0, flash: 0, seed: Math.random() * 10, pid: Math.random() * 997 | 0, flank: Math.random() < 0.5 ? 1 : -1, scan: Math.random() * 0.3, target: null, burst: 0,
    patrol: s.patrol ? { ax: s.x, ay: s.y, bx: s.patrol.x, by: s.patrol.y, toB: true, t: 0 } : null };
}
function mkNpc(s) {
  const an = ANIMALS[s.kind];
  return { kind: s.kind, human: !an, dir: s.dir, pace: s.pace, pal: PAL[s.kind] || PAL.buyer, x: s.x, y: s.y, r: an ? an.r : 4.5,
    speed: an ? an.speed : 28, ang: s.ang ?? Math.random() * TAU, baseAng: s.ang ?? 0, role: s.role || 'wander', act: s.act || null, ft: Math.random(),
    vip: !!s.vip, hp: s.vip ? ez(4, 7) : 1, free: !!s.free, caged: !!s.caged, bary: s.bary || s.y, cx: s.cx, state: 'calm', t: Math.random() * 2, alive: true, walk: 0, homeX: s.x, homeY: s.y, wr: (s.wr || 3) * T, moving: false, fx: 0, fy: 0 };
}
const mkItem = (type, x, y, ammo) => ({ type, x, y, ammo, vx: 0, vy: 0, rot: Math.random() * TAU, spin: 0, flying: false, t: 0 });

// ---------------------------------------------------------------- what enemies do before they notice anything
// job.type: 'sit' (sofa / chair), 'talk' (standing together), 'lean' (alone by a wall), 'walk' (strolling around), 'guard' (stays put)
function openDir(x, y, near) {   // a direction with a view: never nose to the wall
  const c = [];
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * TAU; let d = 0; while (d < 120 && !opaqueAt(x + Math.cos(a) * (d + 6), y + Math.sin(a) * (d + 6))) d += 6;
    c.push([a, d * rand(0.75, 1) * (near === undefined ? 1 : 1.4 - Math.abs(angDiff(near, a)) / Math.PI)]);
  }
  return c.sort((a, b) => b[1] - a[1])[0][0];
}
function assignJobs(reach) {
  const taken = (x, y, me) => enemies.some(o => o !== me && dist(o.x, o.y, x, y) < 12) || npcs.some(n => dist(n.x, n.y, x, y) < 12);
  const free = (tx, ty) => !solid(tx, ty) && reach[tx + ty * mw];
  const people = enemies.filter(e => !e.mob && !e.dog && !HEAR[e.kind] && !e.magma && !e.mud && !e.boss && !e.robo && !e.lurk && e.room === undefined && e.kind !== 'hidra' && !L.riot && !(player.tied && e === enemies[0]));
  const put = (e, x, y, job) => { e.x = x; e.y = y; e.job = job; e.ang = e.look = job.ang; e.patrol = null; };
  const away = (x, y) => { const d = dist(x, y, player.x, player.y); return d > 235 || (d > 130 && !los(x, y, player.x, player.y)); };
  // a place a step and a half from (x, y) where somebody can stand and chat
  const beside = (x, y, me) => {
    const a0 = Math.random() * TAU;
    for (let k = 0; k < 12; k++) {
      const an = a0 + k * TAU / 12, d = rand(27, 33), X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d;
      if (free(Math.floor(X / T), Math.floor(Y / T)) && !hitsWall(X, Y, 7) && !taken(X, Y, me) && away(X, Y) && clearRun({ x, y, r: 5 }, X, Y)) return { x: X, y: Y, an };
    }
    return null;
  };
  const vice = () => Math.random() < 0.6 ? 'smoke' : 'drink';
  // both half-turned to the same side, the way people stand when they talk
  const talk = (a, b) => {
    const q = away(a.x, a.y) && beside(a.x, a.y, b); if (!q) return false;
    const o = (Math.random() < 0.5 ? -1 : 1) * rand(0.45, 0.75), dur = rand(14, 40);
    put(a, a.x, a.y, { type: 'talk', ang: q.an + o, act: vice(), ft: Math.random(), dur }); put(b, q.x, q.y, { type: 'talk', ang: q.an + Math.PI - o, act: vice(), ft: Math.random(), dur: dur + rand(0, 3) });
    return true;
  };
  // seats: sofas first, then chairs
  const seats = [];
  for (const pr of liveProps) {
    if (pr.type === 'sofa') {
      const down = free(pr.x, pr.y + 1) || free(pr.x + 1, pr.y + 1), up = free(pr.x, pr.y - 1) || free(pr.x + 1, pr.y - 1); if (!down && !up) continue;
      seats.push({ x: pr.x * T + 9, y: pr.y * T + 8, ang: down ? Math.PI / 2 : -Math.PI / 2, act: 'tv', w: 0 }, { x: pr.x * T + 23, y: pr.y * T + 8, ang: down ? Math.PI / 2 : -Math.PI / 2, act: 'drink', w: 1 });
    } else if (pr.type === 'chair' && free(pr.x, pr.y)) {
      const tb = liveProps.find(t => t.type === 'table' && Math.abs(t.x + (PROPS.table.w - 1) / 2 - pr.x) + Math.abs(t.y - pr.y) <= 1.6);
      if (tb) seats.push({ x: pr.x * T + 8, y: pr.y * T + 8, ang: Math.atan2(tb.y - pr.y, tb.x + (PROPS.table.w - 1) / 2 - pr.x), act: Math.random() < 0.5 ? 'eat' : 'drink', w: 2 });
    }
  }
  for (const e of people) {
    if (e.job || e.patrol || Math.random() < 0.3) continue;
    const st = seats.filter(q => !taken(q.x, q.y, e) && dist(q.x, q.y, e.x, e.y) < 170 && away(q.x, q.y)).sort((a, b) => a.w - b.w || dist(a.x, a.y, e.x, e.y) - dist(b.x, b.y, e.x, e.y))[0];
    if (st) { seats.splice(seats.indexOf(st), 1); put(e, st.x, st.y, { type: 'sit', ang: st.ang, act: st.act, ft: 1 }); }
  }
  const idle = () => people.filter(e => !e.job && !e.patrol).sort(() => Math.random() - 0.5);
  // a word with a local
  if (Math.random() < 0.7) for (const n of npcs.filter(n => n.human && !n.vip && !n.caged && (n.role === 'wander' || n.act === 'smoke') && away(n.x, n.y)).sort(() => Math.random() - 0.5)) {
    const e = idle().filter(e => dist(e.x, e.y, n.x, n.y) < 160)[0], q = e && beside(n.x, n.y, e); if (!q) continue;
    const o = (Math.random() < 0.5 ? -1 : 1) * rand(0.4, 0.7);
    put(e, q.x, q.y, { type: 'talk', ang: q.an + Math.PI - o, act: vice(), ft: Math.random(), dur: rand(20, 50) }); n.role = 'act'; n.act = 'smoke'; n.ang = n.baseAng = q.an + o; break;
  }
  // one pair of friends at most, and always from the same side
  if (Math.random() < 0.5) for (const e of idle()) { const m = idle().find(o => o !== e && o.faction === e.faction && dist(o.x, o.y, e.x, e.y) < 130); if (m && talk(e, m)) break; }
  // smoking alone with the back against a wall
  for (const e of idle()) {
    if (Math.random() < 0.6) continue;
    const ex = Math.floor(e.x / T), ey = Math.floor(e.y / T), spots = [];
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = ex + i, y = ey + j; if (!free(x, y) || !isWall(x + dx, y + dy) || !free(x - dx, y - dy) || !free(x - 2 * dx, y - 2 * dy) || !isWall(x + dx + dy, y + dy + dx) || !isWall(x + dx - dy, y + dy - dx) || 'sw<>^_'.includes(map[y][x])) continue;
      spots.push({ x: x * T + 8 + dx * 2, y: y * T + 8 + dy * 2, ang: Math.atan2(-dy, -dx) });
    }
    const q = spots.sort(() => Math.random() - 0.5).find(q => away(q.x, q.y) && !taken(q.x, q.y, e) && !hitsWall(q.x, q.y, e.r)); if (q) put(e, q.x, q.y, { type: 'lean', ang: q.ang, act: vice(), ft: Math.random(), dur: rand(18, 60) });
  }
  for (const e of enemies) if (!e.job) {
    if (e.room !== undefined) { e.job = { type: 'guard', ang: e.ang, act: ['smoke', 'drink', null][Math.random() * 3 | 0], ft: Math.random() }; continue; }
    if (e.lurk) { e.job = { type: 'lurk' }; continue; }
    if (e.boss || e.kind === 'hidra') { e.job = { type: 'guard', ang: e.ang }; continue; }
    if (player.tied && e === enemies[0]) { e.job = { type: 'guard', ang: Math.atan2(player.y - e.y, player.x - e.x) }; continue; }
    e.job = { type: 'walk', hx: e.x, hy: e.y, t: rand(0, 2.5), path: null, R: e.patrol ? 9 : 5, to: e.patrol ? { x: e.patrol.bx, y: e.patrol.by } : null };
    const close = dist(e.x, e.y, player.x, player.y) < 230 && los(e.x, e.y, player.x, player.y);   // nobody is waiting for him at the door
    if (close) { e.ang = e.look = Math.atan2(e.y - player.y, e.x - player.x); e.job.t = rand(3, 5); } else e.ang = e.look = openDir(e.x, e.y);
  }
}
function idleAI(e, dt) {
  const j = e.job; if (!j) { e.job = { type: 'walk', hx: e.x, hy: e.y, t: 1, path: null, R: 5 }; return; }
  if (j.type !== 'walk') {
    if (j.dur && (j.dur -= dt) <= 0) { e.look = openDir(e.x, e.y, e.ang); e.job = { type: 'walk', hx: e.x, hy: e.y, t: rand(0.2, 1.5), path: null, R: 6 }; return; }   // enough standing around
    e.ang = turnTo(e.ang, j.ang + Math.sin(time * 0.5 + e.seed) * (j.type === 'talk' ? 0.16 : 0.08), dt * 3);
    if (j.act === 'smoke') { j.ft -= dt; if (j.ft <= 0) { const n = { act: 'smoke', x: e.x, y: e.y, ang: e.ang, homeX: e.seed * 9 }; actFx(n); j.ft = n.ft; } }
    return;
  }
  if (j.path && j.path.length) {
    const i = j.path[0], cx = (i % mw) * T + 8, cy = ((i / mw) | 0) * T + 8, d = dist(e.x, e.y, cx, cy);
    if (d < 3) { j.path.shift(); j.t = 0; j.d = 1e9; if (!j.path.length) { j.t = rand(1.5, 4.5); e.look = openDir(e.x, e.y, e.ang); } return; }
    if (d < j.d - 0.2) { j.d = d; j.t = 0; }
    j.t += dt; if (j.t > 0.8) { j.path = null; j.t = rand(1, 2); e.look = openDir(e.x, e.y, e.ang); return; }   // somebody is in the way
    e.ang = turnTo(e.ang, Math.atan2(cy - e.y, cx - e.x), dt * 6); stepToward(e, cx, cy, Math.min(d, (e.dog ? 38 : 30) * dt));
    return;
  }
  if (j.t > 0.6 && enemies.some(o => o !== e && o.alive && o.state === 'idle' && dist(o.x, o.y, e.x, e.y) < 22)) j.t = 0.6;   // too close: moves on
  // stands for a while with a view of the room, then goes somewhere else
  e.ang = turnTo(e.ang, e.look + Math.sin(time * 0.6 + e.seed) * 0.15, dt * 2.5);
  j.t -= dt; if (j.t > 0) return;
  j.t = rand(1, 2.5);
  let gx, gy;
  if (j.to) { gx = j.to.x; gy = j.to.y; j.to = { x: j.hx, y: j.hy }; j.hx = gx; j.hy = gy; }
  else { gx = j.hx + rand(-j.R, j.R) * T; gy = j.hy + rand(-j.R, j.R) * T; }
  if (solidAt(gx, gy) || (!e.aqua && !e.mud && groundAt(gx, gy) === 's')) { j.t = 0.1; return; }   // nobody goes for a walk into the mire
  if (enemies.some(o => o !== e && o.alive && dist(o.x, o.y, gx, gy) < 30)) { j.t = 0.2; return; }   // not into somebody's face
  if (phaseTimer < 9 && dist(gx, gy, player.x, player.y) < 200) { j.t = 0.4; return; }   // the hero gets a moment to look around
  const path = findPath(e, gx, gy); if (!path || !path.length || path.length > 15) return;
  // walk in straight lines, not tile by tile
  const at = { x: e.x, y: e.y, r: e.r + 1.5 }, pts = [];
  for (let i = 0; i < path.length;) {
    let k = path.length - 1; while (k > i && !clearRun(at, (path[k] % mw) * T + 8, ((path[k] / mw) | 0) * T + 8)) k--;
    pts.push(path[k]); at.x = (path[k] % mw) * T + 8; at.y = ((path[k] / mw) | 0) * T + 8; i = k + 1;
  }
  j.path = pts; j.t = 0; j.d = 1e9;
}
// ---- cops and bandits: peace until a bandit fires or somebody hits the other side; then everybody in earshot joins in
function startWar(x, y, r) { for (const e of enemies) if (e.alive && dist(x, y, e.x, e.y) < r) e.war = true; }
const WAR_VIEW = 235;   // they only fight each other around the hero, so nothing is over before he gets there

// ---------------------------------------------------------------- animals: hearing and leaping
const FREAK = new Set(['psoglav', 'ptica', 'bik', 'blatar', 'tvglav', 'magma', 'folijas', 'zabac', 'utopljenik', 'mutant', 'motoras', 'klipan', 'gorionik', 'kalem', 'kiselinac', 'mazutnik', 'trzaj', 'slepi']);   // people in masks
const HEAR = { zabac: 10, mutant: 9, dog: 13, psoglav: 13, ptica: 11, bik: 9, slepi: 15, trzaj: 10 };   // how many steps away (walking distance) they hear footsteps
const VOICE = { folijas: 'laugh', ptica: 'screech', zabac: 'croak', klipan: 'rev', zaceper: 'shout', trzaj: 'screech' };
const LEAPS = {
  dog:     { min: 18, max: 46,  wind: 0.2,  spd: 250, over: 8,  rest: 0.35, cd: [1.0, 1.7] },
  zabac:   { min: 24, max: 78,  wind: 0.36, spd: 270, over: 8,  rest: 0.5,  cd: [1.6, 2.6], fly: true },
  bik:     { min: 34, max: 150, wind: 0.55, spd: 250, over: 70, rest: 0.45, cd: [1.4, 2.2], charge: true },
};
// Everybody else has a trick of his own. All of them: a warning (wind), a way out, and a moment when he stands open (rest).
// n: how many he carries, then only his hands are left
const TRICKS = {
  psoglav: { k: 'flank',   min: 24, max: 84,  wind: 0.24, rest: 0.1,  cd: [2.0, 3.2] },   // runs round to the back and bites there
  ptica:   { k: 'fan',     min: 44, max: 130, wind: 0.45, rest: 0.45, cd: [2.2, 3.4], n: 2 },   // three sharpened tin feathers at once
  mutant:  { k: 'lob',     min: 48, max: 130, wind: 0.5,  rest: 0.5,  cd: [3.4, 5.0], n: 2 },   // a jar of what he leaks: the floor stays poisonous for a while
  klipan:  { k: 'slam',    min: 0,  max: 27,  wind: 0.65, rest: 1.1,  cd: [3.0, 4.4] },   // both pistons into the floor
  trzaj:   { k: 'stutter', min: 22, max: 92,  wind: 0.22, rest: 0.55, cd: [1.4, 2.4] },   // stands dead still, darts, stands still again
  slepi:   { k: 'flail',   min: 0,  max: 62,  wind: 0.4,  rest: 0.7,  cd: [1.8, 2.8] },   // slashes blindly at the last sound he heard
  motoras: { k: 'rev',     min: 34, max: 150, wind: 0.4,  rest: 0.9,  cd: [2.4, 3.8] },   // full throttle: he steers, but not well
  gorionik: { k: 'flame',  min: 0,  max: 60,  wind: 0.45, rest: 0.8,  cd: [2.2, 3.4] },   // a long tongue out of the burner
  kalem:   { k: 'zap',     min: 0,  max: 34,  wind: 0.5,  rest: 0.8,  cd: [2.0, 3.2] },   // lets the condensers go at whoever stands close
  kiselinac: { k: 'lob',   min: 48, max: 130, wind: 0.5,  rest: 0.5,  cd: [3.0, 4.6], n: 3 },
  folijas: { k: 'frenzy',  min: 30, max: 150, wind: 0.5,  rest: 1.2,  cd: [2.6, 4.2] },   // laughs, shuts his eyes and hoses the room from one side to the other; then he has to look what he hit
  zaceper: { k: 'hook',    min: 38, max: 88,  wind: 0.45, rest: 0.4,  cd: [2.4, 3.6] },   // a coupling hook on a chain drags you to him
};
const SLAM_R = 32, ZAP_R = 30, FLAME_L = 66;
let flung = [];
const trickWind = S => S.wind * ez(1, 1.35);
function startTrick(e, tg, d) {
  const S = TRICKS[e.kind]; if (!S || (e.leapCd || 0) > 0 || d < S.min || d > S.max || e.windup > 0) return false;
  if (S.n && (e.used || 0) >= S.n) return false;
  const near = r => enemies.some(o => o !== e && o.alive && o !== tg && dist(o.x, o.y, e.x, e.y) < r);
  if (/^(fan|lob|hook)$/.test(S.k) && allyInLine(e, tg, d, S.k === 'fan' ? 14 : 8)) return false;
  if (S.k === 'lob' && enemies.some(o => o !== e && o.alive && o !== tg && dist(o.x, o.y, tg.x, tg.y) < 26)) return false;
  if (S.k === 'flame' && allyInLine(e, tg, d, 14) || S.k === 'zap' && near(ZAP_R)) return false;
  if (S.k === 'frenzy' && (!WEAP[e.weapon] || !WEAP[e.weapon].gun || e.ammo < 5 || L.weapon || enemies.some(o => o !== e && o.alive && mates(o, e) && dist(o.x, o.y, e.x, e.y) < 170 && Math.abs(angDiff(Math.atan2(tg.y - e.y, tg.x - e.x), Math.atan2(o.y - e.y, o.x - e.x))) < 0.95))) return false;
  if (S.k === 'slam' && near(SLAM_R) || S.k === 'flail' && near(22)) return false;
  if (/^(flank|stutter|flail|rev)$/.test(S.k) && (!clearRun(e, tg.x, tg.y) || fires.length && fireDanger((e.x + tg.x) / 2, (e.y + tg.y) / 2) > 0)) return false;
  e.trick = { ph: 'wind', t: 0, tg, ang: Math.atan2(tg.y - e.y, tg.x - e.x), hit: new Set() }; e.atk = null;
  AudioSys.sfx(S.k === 'rev' ? 'rev' : S.k === 'zap' ? 'buzz' : S.k === 'flame' ? 'steam' : VOICE[e.kind] || (e.faction === 'cop' ? 'shout' : 'growl')); return true;
}
function endTrick(e) { const S = TRICKS[e.kind]; e.trick = null; e.leapCd = rand(S.cd[0], S.cd[1]) * ez(1, 1.2); e.flank = Math.random() < 0.5 ? 1 : -1; }
function trickHit(e, R, all) {   // whoever he runs into; true if somebody was there
  const q = e.trick; let any = false;
  for (const o of all ? [player, ...enemies, ...npcs] : [q.tg]) { if (o === e || !o.alive || o.tied || o.caged || hidden(o) || q.hit.has(o) || dist(e.x, e.y, o.x, o.y) > R + (o.r || 4.5) || !los(e.x, e.y, o.x, o.y)) continue; q.hit.add(o); any = true; if (o.boss) angered(o, e); hitActor(o, Math.atan2(o.y - e.y, o.x - e.x), 'melee', false); smearWeapon(e, 1.5); }
  return any;
}
function updateTrick(e, dt) {
  const S = TRICKS[e.kind], q = e.trick, tg = q.tg, toT = Math.atan2(tg.y - e.y, tg.x - e.x); q.t += dt;
  const rest = () => { q.ph = 'rest'; q.t = 0; }, step = (a, v) => { const ok = tryMove(e, a, v * dt); if (ok) e.walk += v * dt * 0.16; return ok; };
  if (q.ph === 'rest') { if (q.t >= S.rest) endTrick(e); return; }
  if (q.ph === 'wind') {
    const W = trickWind(S); if (q.t < W - 0.1) { q.ang = toT; q.x = tg.x; q.y = tg.y; } e.ang = turnTo(e.ang, q.ang, dt * 12);
    if (S.k === 'slam' && Math.random() < 0.7) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * SLAM_R, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r; if (los(e.x, e.y, x, y)) particles.push({ x, y, vx: rand(-4, 4), vy: rand(-26, -10), life: rand(0.15, 0.35), col: 'rgba(190,184,172,0.7)', size: 1 }); }   // the floor trembles as far as it will reach
    if (S.k === 'zap' && Math.random() < 0.6) { const a = Math.random() * TAU, r = rand(5, ZAP_R), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r; if (los(e.x, e.y, x, y)) particles.push({ x, y, vx: 0, vy: 0, life: 0.08, col: Math.random() < 0.5 ? '#bfe0ff' : '#7ab0ff', size: 1 }); }
    if (S.k === 'flame') particles.push({ x: e.x + Math.cos(e.ang) * 14, y: e.y + Math.sin(e.ang) * 14, vx: Math.cos(e.ang) * 30 + rand(-14, 14), vy: Math.sin(e.ang) * 30 + rand(-14, 14), life: 0.14, col: '#8ac8ff', size: 1 });
    if (q.t < W) return;
    q.ph = 'go'; q.t = 0; e.ang = q.ang; const c = Math.cos(q.ang), s = Math.sin(q.ang), out = opaqueAt(e.x + c * 7, e.y + s * 7) ? 0 : 7, x = e.x + c * out, y = e.y + s * out;   // his hand is not inside the wall
    if (S.k === 'fan') { for (const k of [-1, 0, 1]) { const a = q.ang + k * 0.24, v = ez(250, 200); flung.push({ type: 'tin', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: a, t: 0.75, by: e }); } }
    else if (S.k === 'lob') { const d = dist(x, y, q.x, q.y), v = 150; flung.push({ type: 'jar', x, y, vx: c * v, vy: s * v, rot: 0, t: d / v, T: d / v, by: e }); }
    else if (S.k === 'slam') { slamFloor(e); rest(); return; }
    else if (S.k === 'zap') { discharge(e); rest(); return; }
    else if (S.k === 'flame') AudioSys.sfx('flame');
    else if (S.k === 'rev') AudioSys.sfx('rev');
    if (/^(fan|lob)$/.test(S.k)) { e.used = (e.used || 0) + 1; e.atk = 'over'; e.atkT = 0.17; e.atkW = 0; AudioSys.sfx('swing'); rest(); }
    else if (S.k === 'hook') { q.hx = x; q.hy = y; q.len = 0; e.atk = 'stab'; e.atkT = 0.17; e.atkW = 0; AudioSys.sfx('clank'); }
    else if (S.k === 'stutter') { q.n = 0; q.still = true; }
    else if (S.k === 'frenzy') { q.mid = q.ang; q.n = 0; q.cnt = Math.min(e.ammo, ez(11, 8)); AudioSys.sfx('laugh'); }
    return;
  }
  if (S.k === 'rev') {   // turns wide: let him come and step inside the curve; a wall stalls the motor
    q.ang = turnTo(q.ang, toT, dt * ez(2.6, 1.9)); e.ang = q.ang; e.x += 0; const v = ez(205, 180);
    for (let k = 0; k < 2; k++) particles.push({ x: e.x - Math.cos(e.ang) * 8, y: e.y - Math.sin(e.ang) * 8, vx: -Math.cos(e.ang) * 30 + rand(-12, 12), vy: -Math.sin(e.ang) * 30 + rand(-12, 12), life: rand(0.3, 0.7), col: 'rgba(36,34,34,0.6)', size: 2 });
    if (!step(q.ang, v)) { const x = e.x + Math.cos(q.ang) * 11, y = e.y + Math.sin(q.ang) * 11, pr = propAt(x, y); if (pr) propHit(pr, x, y, q.ang, true); shake = Math.max(shake, 3); AudioSys.sfx('thud'); AudioSys.sfx('clank'); rest(); }
    else if (trickHit(e, e.r + 2) || q.t > 1.25) rest();
  } else if (S.k === 'flame') {
    q.ang = turnTo(q.ang, toT, dt * ez(1.3, 0.9)); e.ang = q.ang; const len = Math.min(FLAME_L, 16 + q.t * 190), c = Math.cos(q.ang), s = Math.sin(q.ang);
    for (let k = 0; k < 6; k++) { const a = q.ang + rand(-0.2, 0.2), v = rand(120, 330); particles.push({ x: e.x + c * 13, y: e.y + s * 13, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.1, 0.1 + len * 0.004), col: ['#fff0a0', '#ff9a20', '#e0480c', '#8a1c06'][k % 4], size: 2 }); }
    tempLights.push({ x: e.x + c * len * 0.6, y: e.y + s * len * 0.6, r: 60, i: 0.9, ttl: 0.02, col: [255, 120, 30], px: true, g: 0.2 }); lightFuel(e.x + c * len * 0.8, e.y + s * len * 0.8, 14, false);
    for (const o of [player, ...enemies, ...npcs]) { if (o === e || !o.alive || o.tied || o.caged || o.fireproof || hidden(o)) continue; const d = dist(e.x, e.y, o.x, o.y); if (d > len + o.r || Math.abs(angDiff(q.ang, Math.atan2(o.y - e.y, o.x - e.x))) > 0.24 + 3 / Math.max(8, d) || !los(e.x, e.y, o.x, o.y)) continue; if (o === player) killPlayer(q.ang, 'fire'); else if (o.human !== undefined) killNpc(o, q.ang, false); else hurt(o, q.ang, 'fire', false); }
    if (q.t > 0.85) rest();
  } else if (S.k === 'flank') {   // a run in a curve; the bite itself is his ordinary one
    const d = dist(e.x, e.y, tg.x, tg.y), a = toT + e.flank * (d > 34 ? 0.95 : d < 24 ? 1.9 : 1.5);
    e.ang = turnTo(e.ang, a - e.flank * 0.5, dt * 12); const back = tg.ang === undefined ? 0 : Math.abs(angDiff(tg.ang, toT));   // 0: behind him already
    if (!tg.alive || !step(a, ez(178, 160)) || q.t > 1.1 || back < 0.7 && d < 40) { endTrick(e); e.cd = Math.min(e.cd, 0.1); }
  } else if (S.k === 'stutter') {
    if (q.still) { e.ang = turnTo(e.ang, toT, dt * 14); if (q.t < ez(0.17, 0.25)) return; q.still = false; q.t = 0; q.n++; q.ang = toT + (q.n < 3 ? (q.n % 2 ? 0.75 : -0.75) * e.flank : 0); e.ang = q.ang; AudioSys.sfx('swing'); return; }
    if (!step(q.ang, 265) || q.t > 0.12) { if (q.n >= 3) rest(); else { q.still = true; q.t = 0; } }
    if (trickHit(e, e.r + 2)) rest();
  } else if (S.k === 'flail') {   // goes by ear: stand still or step aside and he cuts the air
    if (tg === player ? player.moving || dist(e.x, e.y, tg.x, tg.y) < 18 : true) { q.x = tg.x; q.y = tg.y; }
    q.ang = turnTo(q.ang, Math.atan2(q.y - e.y, q.x - e.x), dt * 3.5); e.ang = q.ang; if (dist(e.x, e.y, q.x, q.y) > 5) step(q.ang, 74);
    if (!e.atk || e.atkT > 0.36) { e.atk = q.n & 1 ? 'slash' : 'back'; e.atkT = 0.1; e.atkW = 0; q.n = (q.n || 0) + 1; q.hit.clear(); AudioSys.sfx('swing'); }
    if (e.atkT > 0.17 && e.atkT < 0.32) { trickHit(e, 11, true); const x = e.x + Math.cos(e.ang) * 14, y = e.y + Math.sin(e.ang) * 14, pr = propAt(x, y); if (pr && q.pn !== q.n) { q.pn = q.n; propHit(pr, x, y, e.ang + Math.PI, false); } }
    if (q.t > 1.5) rest();
  } else if (S.k === 'frenzy') {   // the line goes from one side to the other: run ahead of it, or get behind something
    const D = q.cnt * 0.085, u = q.t / D; e.ang = q.mid + e.flank * (1.5 * u - 0.75) + Math.sin(time * 40) * 0.05; step(e.ang + Math.PI / 2 * e.flank, 34);
    if (q.n < q.cnt && q.t > q.n * 0.085) { q.n++; enemyShot(e); e.flash = 0.05; } if (u >= 1) { AudioSys.sfx('click'); rest(); }
  } else if (S.k === 'hook') hookStep(e, q, dt, rest);
}
function discharge(e) {
  AudioSys.sfx('zap'); AudioSys.sfx('zap'); shake = Math.max(shake, 4); tempLights.push({ x: e.x, y: e.y, r: 110, i: 1, ttl: 0.12, col: [140, 190, 255], px: true });
  for (let k = 0; k < 9; k++) { let a = k / 9 * TAU + rand(-0.3, 0.3), x = e.x, y = e.y; for (let j = 0; j < ZAP_R / 2; j++) { a += rand(-0.7, 0.7); x += Math.cos(a) * 2; y += Math.sin(a) * 2; if (opaqueAt(x, y)) break; particles.push({ x, y, vx: 0, vy: 0, life: rand(0.06, 0.2), col: j % 3 ? '#bfe0ff' : '#ffffff', size: 1 }); } }
  for (const o of [player, ...enemies, ...npcs]) if (o !== e && o.alive && !o.tied && !o.caged && !hidden(o) && dist(e.x, e.y, o.x, o.y) < ZAP_R + 2 && los(e.x, e.y, o.x, o.y)) { const a = Math.atan2(o.y - e.y, o.x - e.x); if (o === player) killPlayer(a, 'fire'); else if (o.human !== undefined) killNpc(o, a, false); else hurt(o, a, 'melee', false); }
}
function enemyShot(e) {   // two pistols: left, right, left
  if (!e.dual) { shoot(e, e.weapon, e.ang, false); e.ammo--; return; }
  e.hand = e.hand ? 0 : 1; const s = e.hand ? 3 : -3, x = e.x, y = e.y, nx = x - Math.sin(e.ang) * s, ny = y + Math.cos(e.ang) * s; if (!opaqueAt(nx, ny)) { e.x = nx; e.y = ny; } shoot(e, e.weapon, e.ang, false); e.x = x; e.y = y; e.ammo--;
}
// ---- the missile in the last wagon. Hit it and there is no train any more
const rocketDist = (x, y) => { const w = L.weapon; return Math.hypot(x - clamp(x, w.x * T, (w.x + w.w) * T), y - clamp(y, w.y * T, (w.y + w.h) * T)); };
function rocketInLine(x, y, ang) {   // also behind the target and a little to the side: nobody here shoots on luck
  for (const q of [-0.26, -0.13, 0, 0.13, 0.26]) { const c = Math.cos(ang + q), s = Math.sin(ang + q); for (let d = 6; d < 420; d += 6) { const X = x + c * d, Y = y + s * d; if (rocketDist(X, Y) < 7) return true; if (opaqueAt(X, Y)) break; } } return false;
}
function rocketHit(x, y, big) {
  const w = L.weapon; if (!w || w.t !== undefined || time < (w.safe || 0)) return; w.safe = time + 0.8; w.hits = (w.hits || 0) + (big ? 9 : 1); (w.leaks ||= []).push([x, y]);
  AudioSys.sfx('clank'); AudioSys.sfx('steam'); AudioSys.sfx('siren'); shake = Math.max(shake, 5); if (w.hits >= ez(1, 2)) { w.t = 1.1; AudioSys.sfx('siren'); }   // easy: the first hole only leaks
}
function updateRocket(dt) {
  const w = L.weapon; if (!w || !w.leaks) return; if (w.flash > 0) w.flash -= dt * 0.7;
  const cx = (w.x + w.w / 2) * T, cy = (w.y + w.h / 2) * T;
  if (!w.done) for (const [x, y] of w.leaks) for (let k = 0; k < (w.t === undefined ? 1 : 4); k++) { const a = Math.atan2(y - cy, (x - cx) * 0.1) + rand(-0.5, 0.5), v = rand(40, w.t === undefined ? 90 : 190); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.2, 0.6), col: ['rgba(210,120,40,0.6)', 'rgba(230,170,80,0.5)', '#ffd080'][k % 3], size: 1 + (k & 1) }); }
  if (w.t === undefined) return; w.t -= dt; if (w.t > 0) { shake = Math.max(shake, 6 * (1.1 - w.t)); tempLights.push({ x: w.leaks[0][0], y: w.leaks[0][1], r: 150 * (1.2 - w.t), i: 1, ttl: 0.02, col: [255, 170, 80], px: true }); return; }
  if (!w.done) { w.done = 1; w.flash = 1.5; w.q = 0; shake = 16; hitstop = 0.1; killPlayer(Math.atan2(player.y - cy, player.x - cx), 'doom'); if (!player.alive) showMsg('THE TRAIN IS GONE', '[R]'); }
  w.q -= dt; if (w.done > 9 || w.q > 0) return; w.q = 0.09; const n = w.done++, near = n < 3 ? [[cx - 70 + n * 70, cy]] : [[cx + (n - 2) * 58, cy + rand(-30, 30)], [cx - (n - 2) * 58, cy + rand(-30, 30)]];
  for (const [x, y] of near) { explode(x, y, false, null, 62); puffBoom(x, y, true); }
}
function hookStep(e, q, dt, rest) {
  const back = v => { const d = dist(e.x, e.y, q.hx, q.hy), a = Math.atan2(e.y - q.hy, e.x - q.hx); q.hx += Math.cos(a) * Math.min(v * dt, d); q.hy += Math.sin(a) * Math.min(v * dt, d); return d; };
  if (q.got) {   // reeled in: the hero can still strike, and he will be close enough to
    const o = q.got, d = dist(e.x, e.y, o.x, o.y), a = Math.atan2(e.y - o.y, e.x - o.x); e.ang = turnTo(e.ang, a + Math.PI, dt * 14);
    if (!o.alive || d < 19 || q.t > 0.75) { rest(); e.cd = Math.max(e.cd, ez(0.1, 0.3)); return; }
    const ox = o.x, oy = o.y; moveActor(o, Math.cos(a) * 165 * dt, Math.sin(a) * 165 * dt); if (dist(ox, oy, o.x, o.y) < 0.2) { rest(); return; }
    if (o === player) o.trap = Math.max(o.trap || 0, 0.03); q.hx = o.x; q.hy = o.y; if (Math.random() < 0.5) dpx(o.x + rand(-2, 2), o.y + rand(-2, 2), C.blood, 1); return;
  }
  if (q.home) { if (back(260) < 6) rest(); return; }
  for (let k = 0; k < 4; k++) {
    const st = ez(290, 240) * dt / 4; q.hx += Math.cos(q.ang) * st; q.hy += Math.sin(q.ang) * st; q.len += st;
    if (opaqueAt(q.hx, q.hy)) { AudioSys.sfx('clank'); for (let j = 0; j < 5; j++) particles.push({ x: q.hx, y: q.hy, vx: rand(-60, 60), vy: rand(-60, 60), life: 0.12, col: '#ffd080', size: 1 }); q.home = true; return; }
    if (q.len > 96) { q.home = true; return; }
    for (const o of [player, ...enemies]) if (o !== e && o.alive && !o.tied && !o.boss && !o.stomp && !hidden(o) && dist(q.hx, q.hy, o.x, o.y) < o.r + 3) { q.got = o; q.t = 0; bloodSplat(o.x, o.y, q.ang + Math.PI, 0.25); AudioSys.sfx('stab'); if (o === player) shake = Math.max(shake, 3); return; }
  }
}
function slamFloor(e) {
  AudioSys.sfx('thud'); AudioSys.sfx('press'); shake = Math.max(shake, 6); makeNoise(e.x, e.y, 160);
  for (const o of [player, ...enemies, ...npcs]) if (o !== e && o.alive && !o.tied && !o.caged && !hidden(o) && dist(e.x, e.y, o.x, o.y) < SLAM_R && los(e.x, e.y, o.x, o.y)) hitActor(o, Math.atan2(o.y - e.y, o.x - e.x), 'melee', false);
  for (let k = 0; k < 9; k++) { let a = k / 9 * TAU + rand(-0.3, 0.3), x = e.x, y = e.y; for (let j = rand(18, SLAM_R); j > 0; j--) { a += rand(-0.5, 0.5); x += Math.cos(a); y += Math.sin(a); if (opaqueAt(x, y)) break; dpx(x, y, 'rgba(10,8,8,0.7)', 1); } }   // cracks
  for (let k = 0; k < 46; k++) { const a = Math.random() * TAU, v = rand(30, 150); particles.push({ x: e.x + Math.cos(a) * 8, y: e.y + Math.sin(a) * 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.12, 0.38), col: ['#8a8478', '#6a655c', 'rgba(190,184,172,0.6)'][k % 3], decal: k % 5 === 0, size: 1 + (k & 1) }); }
  const seen = new Set(); for (let k = 0; k < 12; k++) { const x = e.x + Math.cos(k / 12 * TAU) * 18, y = e.y + Math.sin(k / 12 * TAU) * 18, pr = propAt(x, y); if (pr && !seen.has(pr)) { seen.add(pr); propHit(pr, x, y, k / 12 * TAU + Math.PI, false); } }
}
function updateFlung(dt) {
  if (!flung.length) return;
  for (const o of flung) {
    if (o.type === 'flare') { tempLights.push({ x: o.x, y: o.y, r: 74, i: 1, ttl: 0.02, col: [255, 70, 50], px: true, g: 0.24 }); for (let k = 0; k < 3; k++) particles.push({ x: o.x, y: o.y, vx: -o.vx * 0.15 + rand(-22, 22), vy: -o.vy * 0.15 + rand(-22, 22), life: rand(0.15, 0.5), col: ['#ffd0a0', '#ff4030', 'rgba(150,130,126,0.5)'][k], size: 1 + (k > 1) }); }
    const n = Math.ceil(Math.hypot(o.vx, o.vy) * dt / 3), R = 1.5; o.t -= dt; o.rot += o.type === 'tin' ? 0 : dt * 11;
    for (let k = 0; k < n && !o.done; k++) {
      const nx = o.x + o.vx * dt / n, ny = o.y + o.vy * dt / n, a = Math.atan2(o.vy, o.vx);
      if (opaqueAt(nx, ny)) { o.done = true; const pr = propAt(nx, ny); if (pr) propHit(pr, nx, ny, a, false); break; }
      o.x = nx; o.y = ny; if (o.type === 'jar' || o.type === 'vodka') continue;   // flies over everybody's head
      for (const v of [player, ...enemies, ...npcs]) if (v !== o.by && v.alive && !v.tied && !v.caged && !hidden(v) && dist(o.x, o.y, v.x, v.y) < v.r + R) { hitActor(v, a, o.type === 'flare' ? 'fire' : 'melee', false); o.done = true; break; }
    }
    if (o.t > 0 && !o.done) continue; o.done = true;
    if (o.type === 'vodka') spillVodka(o.x, o.y, o.by);
    else if (o.type === 'jar') { const p0 = atkNow; atkNow = null; spillToxic(o.x, o.y, 15, 3.5); atkNow = p0; for (let k = 0; k < 10; k++) particles.push({ x: o.x, y: o.y, vx: rand(-60, 60), vy: rand(-60, 60), life: rand(0.1, 0.3), col: k % 2 ? '#b0ff90' : '#c8d8d0', size: 1, decal: k % 3 === 0 }); }
    else if (o.type === 'flare') ignite(o.x, o.y, false, true);
    else { AudioSys.sfx('click'); particles.push({ x: o.x, y: o.y, vx: rand(-20, 20), vy: rand(-20, 20), life: 0.2, col: '#a8b0b4', decal: true, size: 2 }); }
  }
  flung = flung.filter(o => !o.done);
}
function flungShape(type) {
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  if (type === 'tin') { R(-4, -1, 8, 2, '#15121a'); R(-3, -0.5, 6, 1, '#b8c0c4'); R(2, -0.5, 2, 1, '#f0f6f8'); R(-3, 0, 3, 0.5, '#6e767a'); }
  else if (type === 'vodka') bottleArt(0, 1);
  else if (type === 'flare') { R(-2, -2, 4, 4, '#c02018'); R(-1, -1, 3, 2, '#fff0d8'); }
  else if (type === 'jar') { R(-3, -3.5, 6, 7, '#15121a'); R(-2.5, -2, 5, 5, '#5aa030'); R(-2.5, -3, 5, 1, '#8a8478'); R(-1.5, -1.5, 1, 3, '#c8ff90'); }
}
function drawFlung() {
  for (const o of flung) { const up = o.type === 'jar' || o.type === 'vodka' ? Math.sin(clamp(1 - o.t / o.T, 0, 1) * Math.PI) * 9 : 0; if (up) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(sn(o.x) - 2, sn(o.y) - 1, 4, 3); } ctx.save(); ctx.translate(sn(o.x), sn(o.y - up)); ctx.rotate(o.rot); flungShape(o.type); ctx.restore(); }
  for (const e of enemies) if (e.alive && e.trick && e.trick.hx !== undefined && e.trick.ph === 'go') {   // links of the chain, then the hook
    const q = e.trick, x0 = e.x + Math.cos(e.ang) * 7, y0 = e.y + Math.sin(e.ang) * 7, d = dist(x0, y0, q.hx, q.hy), n = Math.ceil(d / 2);
    for (let k = 0; k < n; k++) { const x = sn(x0 + (q.hx - x0) * k / n), y = sn(y0 + (q.hy - y0) * k / n); ctx.fillStyle = '#15121a'; ctx.fillRect(x - 0.5, y - 0.5, 2, 2); ctx.fillStyle = k & 1 ? '#8a9296' : '#5a6266'; ctx.fillRect(x, y, 1, 1); }
    ctx.save(); ctx.translate(sn(q.hx), sn(q.hy)); ctx.rotate(Math.atan2(q.hy - y0, q.hx - x0)); for (const [a, b, w, h, c] of [[-2, -1.5, 5, 3, '#15121a'], [2, -3, 2, 5, '#15121a'], [-1.5, -1, 4, 2, '#a8b0b4'], [2.5, -2.5, 1, 4, '#d0d8dc'], [0.5, -2.5, 2, 1, '#a8b0b4']]) { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); } ctx.restore();
  }
}
// how he looks while he gets ready (drawn in his own frame)
function trickPose(a) {
  const q = a.trick, k = TRICKS[a.kind].k, u = q.ph === 'wind' ? Math.min(1, q.t / trickWind(TRICKS[a.kind])) : 0;
  if (q.ph === 'wind') { if (k === 'slam') { ctx.translate(-2 * u, 0); ctx.scale(1 - 0.06 * u, 1 + 0.05 * u); } else if (k === 'fan' || k === 'lob' || k === 'hook') { ctx.rotate(0.7 * u); ctx.translate(-2 * u, 0); } else if (k === 'flail' || k === 'frenzy') ctx.rotate(Math.sin(q.t * 40) * 0.25 * u); else ctx.scale(1 - 0.12 * u, 1 + 0.06 * u); }
  else if (q.ph === 'go' && k === 'stutter' && q.still) ctx.translate(Math.sin(time * 90) * 0.6, 0);
  else if (q.ph === 'go' && k === 'hook' && q.got) ctx.translate(-2, 0);
  else if (q.ph === 'rest') { if (k === 'slam') { ctx.translate(3, 0); ctx.scale(0.94, 1.08); } else ctx.scale(0.95, 1.03); }
}
function clearRun(e, x, y) {   // enough room for the body all the way?
  const a = Math.atan2(y - e.y, x - e.x), n = Math.ceil(dist(e.x, e.y, x, y) / 6), sx = -Math.sin(a) * e.r * 0.8, sy = Math.cos(a) * e.r * 0.8;
  for (let i = 1; i <= n; i++) { const px = e.x + (x - e.x) * i / n, py = e.y + (y - e.y) * i / n; if (solidAt(px + sx, py + sy) || solidAt(px - sx, py - sy)) return false; }
  return true;
}
function startLeap(e, tg, d) {
  const S = LEAPS[e.kind]; if (!S || (e.leapCd || 0) > 0 || d < S.min || d > S.max || e.windup > 0) return false;
  if (!S.fly && !clearRun(e, tg.x, tg.y)) return false;
  if (fires.length && fireDanger((e.x + tg.x) / 2, (e.y + tg.y) / 2) > 0) return false;
  e.leap = { ph: 'crouch', t: 0, ang: Math.atan2(tg.y - e.y, tg.x - e.x), tg, len: d + S.over, hit: new Set() }; e.atk = null;
  AudioSys.sfx(VOICE[e.kind] || 'growl'); return true;
}
// crouch (the moment to hit it first) → jump in a straight line (step aside) → a short recovery
function updateLeap(e, dt) {
  const S = LEAPS[e.kind], l = e.leap; l.t += dt;
  if (l.ph === 'crouch') {
    if (l.t < leapWind(S) - 0.08) l.ang = turnTo(l.ang, Math.atan2(l.tg.y - e.y, l.tg.x - e.x), dt * 7);
    e.ang = turnTo(e.ang, l.ang, dt * 14);
    if (l.t >= leapWind(S)) { l.ph = 'air'; l.t = 0; l.go = 0; e.ang = l.ang; AudioSys.sfx('swing'); }
    return;
  }
  if (l.ph === 'rest') { if (l.t >= S.rest) { e.leap = null; e.leapCd = rand(S.cd[0], S.cd[1]); e.flank = Math.random() < 0.5 ? 1 : -1; } return; }
  const n = Math.ceil(S.spd * dt / 2.5), st = S.spd * dt / n, c = Math.cos(l.ang), sn = Math.sin(l.ang); let stop = false;
  for (let k = 0; k < n && !stop; k++) {
    const x = e.x + c * st, y = e.y + sn * st;
    if (S.fly ? opaqueAt(x + c * e.r, y + sn * e.r) || opaqueAt(x, y) : hitsWall(x, y, e.r)) {
      stop = true;
      if (S.charge) { const hx = x + c * (e.r + 4), hy = y + sn * (e.r + 4), pr = propAt(hx, hy); if (pr) propHit(pr, hx, hy, l.ang, true); e.stun = 0.9; shake = Math.max(shake, 4); AudioSys.sfx('thud'); }
      break;
    }
    e.x = x; e.y = y; l.go += st; e.walk += st * 0.16;
    for (const o of [player, ...(S.charge ? enemies : l.tg !== player ? [l.tg] : []), ...(S.charge ? npcs : [])]) {
      if (o === e || !o.alive || o.tied || l.hit.has(o) || dist(e.x, e.y, o.x, o.y) > e.r + o.r + 2) continue;
      l.hit.add(o);
      if (S.charge && enemies.includes(o) && o !== l.tg) knockDown(o, l.ang); else hitActor(o, l.ang, 'melee', false);
      if (!S.charge) { stop = true; break; }
    }
    if (l.go >= l.len) stop = true;
  }
  if (stop) { l.ph = 'rest'; l.t = 0; if (S.fly && hitsWall(e.x, e.y, e.r)) e.getup = freeNear(e, e.aqua ? 6 : 2); }
}
function freeNear(e, N = 2) {   // closest floor to step down to from a sofa / counter
  const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T); let best = null, bd = 1e9;
  for (let dy = -N; dy <= N; dy++) for (let dx = -N; dx <= N; dx++) {
    const x = tx + dx, y = ty + dy; if (solid(x, y)) continue;
    const cx = x * T + 8, cy = y * T + 8, d = dist(e.x, e.y, cx, cy) + (flow && flow[x + y * mw] < 0 ? 500 : 0) + (los(e.x, e.y, cx, cy) ? 0 : 200); if (d < bd) { bd = d; best = { x: cx, y: cy }; }
  }
  return best;
}

// ---------------------------------------------------------------- soldiers: a plate on the chest and a head on the shoulders
// Nobody runs at the hero. After the first shot everyone looks for a place he cannot be seen from (behind a door post, in a
// compartment, ducked behind something low), waits there with the gun on the way in, leans out for a burst and is gone again.
const ARMY = new Set(['vojnik', 'padobranac', 'oficir', 'transpol']);
const PLATE = { vojnik: [2, 1], padobranac: [2, 1] };   // bullets the vest stops [hard, easy]; a blade finds the gap beside it
let tacOn = false, thinks = 0, nadeT = 0, bottleT = 0, vodka = [], spills = [];
const camp = { x: 0, y: 0, t: 0 };   // how long the hero has been shooting from one spot
function loadArmy(b) {
  tacOn = !enemies.some(e => e.boss); nadeT = 3; bottleT = 1.5; camp.t = 0; spills = []; vodka = (b.vodka || []).map(v => ({ x: v.x, y: v.y, table: true }));
  for (const e of enemies) if (e.kind === 'oficir' && e.job && e.job.act === 'drink') e.job.act = e.job.type === 'sit' ? 'eat' : 'smoke';   // the bottles stand on the tables
}
function armyClock(dt) {
  thinks = 0; nadeT -= dt; bottleT -= dt;
  if (dist(player.x, player.y, camp.x, camp.y) > 34) { camp.x = player.x; camp.y = player.y; camp.t = 0; } else camp.t += dt;
}
function plateHit(e, ang) {   // clank, sparks, a step back; he knows now where it came from
  e.plate -= wallShot ? 0.5 : 1; e.stun = Math.max(e.stun, 0.03); AudioSys.sfx('clank'); AudioSys.sfx('thud'); moveActor(e, Math.cos(ang) * 3, Math.sin(ang) * 3);
  for (let k = 0; k < 12; k++) { const a = ang + Math.PI + rand(-1.1, 1.1), v = rand(40, 170); particles.push({ x: e.x - Math.cos(ang) * 4, y: e.y - Math.sin(ang) * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.06, 0.24), col: ['#ffe080', '#ffffff', '#8a8c78'][k % 3], decal: k % 6 === 5, size: 1 }); }
  if (e.state === 'idle') e.state = 'hunt'; if (e.tac && !BUSY.test(e.tac.m)) e.tac.m = 'think';
}
// Fire through a wall. Whoever stands in that line does not wait for the next round: he throws himself aside, then answers
// through the same wall, comes round through the corridor, or leaves for a place with more than one wall in between.
let wallShot = false;
const BUSY = /^(fight|think|dive|blind|storm)$/;
function thinWay(x, y, tx, ty) {   // exactly one wall on the way, thin enough for a rifle
  const d = dist(x, y, tx, ty), n = Math.ceil(d / 3); let walls = 0, len = 0, on = false;
  for (let i = 1; i < n; i++) { const X = x + (tx - x) * i / n, Y = y + (ty - y) * i / n; if (isWall(Math.floor(X / T), Math.floor(Y / T))) { if (!on) walls++; on = true; len += d / n; } else { on = false; if (opaqueAt(X, Y)) return false; } }
  return walls === 1 && len < 34;
}
function wallAlarm(b) {
  if (!tacOn || !b.isPlayer) return; const v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v, p = player;
  for (const e of enemies) {
    if (!e.alive || !ARMY.has(e.kind) || !e.weapon || e.down > 0) continue; const rx = e.x - b.x, ry = e.y - b.y, along = rx * ux + ry * uy, side = rx * uy - ry * ux;
    const inLine = along > -4 && along < 95 && Math.abs(side) < 22; if (!inLine && Math.hypot(rx, ry) > 74 || los(e.x, e.y, p.x, p.y)) continue;
    const s = e.tac ||= { m: 'think', t: 0, n: 0 }; if (e.state === 'idle') { e.state = 'hunt'; e.look = e.ang; }
    s.src = { x: p.x, y: p.y }; s.hot = time; if (/^(dive|blind|storm|grab|toss)$/.test(s.m) || time < (s.calm || 0)) continue;
    s.m = 'dive'; s.t = inLine ? 0.3 : 0.02; s.wait = inLine ? ez(0.04, 0.1) : ez(0.15, 0.3); s.calm = time + 1.2; e.room = undefined; e.home = null;   // this post is lost
    const n = Math.atan2(uy, ux) + Math.PI / 2, room = a => { let k = 0; while (k < 40 && !solidAt(e.x + Math.cos(a) * (k + 6), e.y + Math.sin(a) * (k + 6))) k += 4; return k; }, q = -Math.sign(side) || 1, A = n + (q > 0 ? 0 : Math.PI), B = A + Math.PI;   // the side he already stands on, unless there is no room
    s.away = room(A) >= 12 || room(A) >= room(B) ? A : B; AudioSys.sfx('shout');
  }
}
function afterDive(e, s) {
  const mates = m => enemies.some(o => o !== e && o.alive && o.tac && o.tac.m === m && dist(o.x, o.y, e.x, e.y) < 90), w = WEAP[e.weapon], can = w.gun && (w.pen || 0) >= 0.3 && !(e.reload > 0) && e.ammo > 0 && thinWay(e.x, e.y, s.src.x, s.src.y);
  const storming = enemies.filter(o => o.alive && o.tac && o.tac.m === 'storm').length;
  if (can && (!mates('blind') || Math.random() < 0.55)) { s.m = 'blind'; s.t = 1.6; s.n = 2; e.burst = 0; e.cd = 0; }
  else if (storming < ez(3, 2) && Math.random() < 0.75) { s.m = 'storm'; s.t = 5; } else s.m = 'think';
}
const tileX = i => (i % mw) * T + 8, tileY = i => ((i / mw) | 0) * T + 8, tileAt = o => Math.floor(o.x / T) + Math.floor(o.y / T) * mw;
const narrow = (x, y) => isWall(x - 1, y) && isWall(x + 1, y) || isWall(x, y - 1) && isWall(x, y + 1);   // a doorway
function lowCover(x, y, fx, fy) {   // something low stands right in front of him, on the side of (fx, fy)
  const d = dist(x, y, fx, fy) || 1; for (const k of [10, 15]) { const tx = Math.floor((x + (fx - x) / d * k) / T), ty = Math.floor((y + (fy - y) / d * k) / T); if (solid(tx, ty) && !opaque(tx, ty) && propGrid[tx + ty * mw] >= 0) return true; } return false;
}
function watchFrom(x, y) {   // the farthest step of the hero's way to (x, y) that can be seen from there: that is where he will appear
  let i = Math.floor(x / T) + Math.floor(y / T) * mw, last = null;
  for (let n = 0; n < 20 && flow && flow[i] > 0; n++) {
    let b = -1; for (const k of [1, -1, mw, -mw]) if (flow[i + k] >= 0 && flow[i + k] < flow[b < 0 ? i : b]) b = i + k;
    if (b < 0 || !los(x, y, tileX(b), tileY(b))) break; i = b; last = { x: tileX(b), y: tileY(b) };
  }
  return last;
}
function walkOut(from, max, ok, visit) {   // tiles around him, nearest first; visit returns true to stop
  const s = tileAt(from), prev = new Map([[s, -1]]), q = [[s, 0]];
  const way = i => { const l = []; for (let c = i; c !== s; c = prev.get(c)) l.unshift({ x: tileX(c), y: tileY(c) }); return l; };
  for (let h = 0; h < q.length && h < 170; h++) {
    const [i, n] = q[h]; if (visit(i, n, way)) return; if (n >= max) continue;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i % mw + a, y = ((i / mw) | 0) + b, j = x + y * mw; if (!solid(x, y) && !prev.has(j) && ok(j, x, y)) { prev.set(j, i); q.push([j, n + 1]); } }
  }
}
function findCover(e) {
  const p = player; let best = null, bv = 1e9;
  if (e.room !== undefined && !e.home) { e.home = new Set(); walkOut(e, 9, (j, x, y) => !narrow(x, y), i => { e.home.add(i); }); }   // these four walls are his post
  const inside = e.home && e.home.has(tileAt(e));
  walkOut(e, 11, (j, x, y) => (!inside || e.home.has(j)) && dist(tileX(j), tileY(j), p.x, p.y) > 40 && !(fires.length && fireDanger(tileX(j), tileY(j)) > 0), (i, n, way) => {
    const x = tileX(i), y = tileY(i), dP = dist(x, y, p.x, p.y), seen = los(x, y, p.x, p.y), low = seen && dP > 75 && lowCover(x, y, p.x, p.y);
    if (seen && !low || narrow(i % mw, (i / mw) | 0) || groundAt(x, y) === 'x' || fires.length && fireDanger(x, y) > 0) return false;
    const hot = e.tac && e.tac.hot !== undefined && time - e.tac.hot < 8 && thinWay(x, y, p.x, p.y), w = low ? null : watchFrom(x, y), open = w ? dist(x, y, w.x, w.y) : 50;   // the shorter the view, the later the hero sees him
    let v = n * 7 + Math.max(0, open - 34) * 0.55 + (low ? 26 : 0) + (dP < 75 ? 30 : 0) + (hot ? 90 : 0) - (e.home && e.home.has(i) ? 30 : 0);
    for (const o of enemies) if (o !== e && o.alive) { const c = o.tac && o.tac.spot || o, d = dist(c.x, c.y, x, y); v += d < 13 ? 300 : d < 44 ? 16 : 0; }
    if (v < bv) { bv = v; best = { x, y, low, path: way(i) }; } return false;
  });
  return bv < 250 ? best : null;
}
function findPeek(e) {   // the nearest place to lean out from: only as far as needed to see him
  let r = null; const p = player;
  walkOut(e, 4, j => dist(tileX(j), tileY(j), p.x, p.y) > 48, (i, n, way) => {
    const x = tileX(i), y = tileY(i); if (!n || dist(x, y, p.x, p.y) > 290 || !los(x, y, p.x, p.y)) return false;
    const path = way(i), a = path[path.length - 2] || { x: e.x, y: e.y }; for (let k = 3; k < 16; k += 2) { const X = a.x + (x - a.x) * k / 16, Y = a.y + (y - a.y) * k / 16; if (los(X, Y, p.x, p.y)) { path[path.length - 1] = { x: X, y: Y }; break; } }
    r = path; return true;
  });
  return r;
}
function walkWay(e, s, v, dt) {   // true when he is there, or cannot get any further
  const t = s.path && s.path[0]; if (!t) return true; const d = dist(e.x, e.y, t.x, t.y), x = e.x, y = e.y;
  if (d < 2.5) { s.path.shift(); s.st = 0; return !s.path.length; }
  stepToward(e, t.x, t.y, Math.min(v * dt, d)); s.st = dist(x, y, e.x, e.y) < v * dt * 0.3 ? (s.st || 0) + dt : 0; s.dir = Math.atan2(t.y - y, t.x - x);
  if (s.st > 0.45) { s.path = []; s.st = 0; return true; } return false;
}
function pullTrigger(e, w) {
  enemyShot(e); if (w.burst) { if (e.burst <= 0) e.burst = randi(w.burst[0], w.burst[1]) * (e.dual ? 2 : 1); e.burst--; e.cd = (e.dual && e.burst > 0 ? 0.5 : 1) * e.burst > 0 ? rand(w.ecd[0], w.ecd[1]) : rand(w.pause[0], w.pause[1]); }
  else e.cd = rand(w.ecd[0], w.ecd[1]);
  if (!hard && !(e.burst > 0)) e.cd *= 1.4;
  if (e.ammo <= 0) startReload(e);
}
function soldierFire(e, dt, d, toP) {   // true when a burst is over
  const w = WEAP[e.weapon]; e.ang = turnTo(e.ang, toP, dt * 11); if (e.react > 0) { e.react -= dt; return false; }
  if (e.cd > 0 || e.reload > 0 || Math.abs(angDiff(e.ang, toP)) > 0.2) return false;
  if (e.ammo <= 0) { startReload(e); return true; }
  if (allyInLine(e, player, d, 5) || L.weapon && rocketInLine(e.x, e.y, e.ang)) { if (!tryMove(e, toP + Math.PI / 2 * e.flank, 60 * dt)) e.flank = -e.flank; return false; }
  pullTrigger(e, w); return !(e.burst > 0);
}
const crowdAt = (e, o, R) => enemies.some(q => q !== e && q.alive && dist(q.x, q.y, o.x, o.y) < R);
function soldierAI(e, dt, sees, d, toP) {   // true: he has used his turn. false: the ordinary fight at arm's length
  const p = player; if (!tacOn || !ARMY.has(e.kind) || !p.alive || !e.weapon) return false;
  const s = e.tac ||= { m: 'think', t: 0, n: 0 }, gun = !!WEAP[e.weapon].gun; e.duck = false; s.t -= dt;
  if (sees && d < (gun ? 58 : 85) && !/^(grab|toss)$/.test(s.m)) { if (/^(hold|peek|fight)$/.test(s.m)) e.react = Math.min(e.react, ez(0.08, 0.22)); s.m = 'near'; return false; }   // he was waiting for exactly this
  if (!sees && d < (gun ? 34 : 50) && flow && flow[tileAt(e)] >= 0 && flow[tileAt(e)] < 100 && !(e.reload > 0)) { s.m = 'near'; return false; }   // one step round the corner: now or never
  if (e.reload > 0) { e.reload -= dt; if (e.reload <= 0) { e.ammo = WEAP[e.weapon].mag * (e.dual ? 2 : 1); e.cd = 0.2; AudioSys.sfx('click'); } else if (/^(fight|peek|open|blind)$/.test(s.m)) s.m = 'think'; }
  if (fires.length && s.spot && fireDanger(s.spot.x, s.spot.y) > 0 && /^(hold|go)$/.test(s.m)) s.m = 'think';
  const face = (a, v = 8) => { e.ang = turnTo(e.ang, a, dt * v); }, fight = n => { s.m = 'fight'; s.n = n; s.t = 2.6; };
  if (sees && gun && /^(hold|fight|open)$/.test(s.m) && nadeOrBottle(e, s, d)) return true;
  if (sees && gun && !(e.reload > 0) && /^(dive|blind|storm)$/.test(s.m)) { e.react = Math.min(e.react, ez(0.1, 0.28)); fight(2); return true; }
  switch (s.m) {
    case 'dive': {
      if ((s.wait -= dt) > 0) return true; if (!tryMove(e, s.away, 150 * dt)) s.t = Math.min(s.t, 0.08); else e.walk += 150 * dt * 0.16; face(Math.atan2(s.src.y - e.y, s.src.x - e.x), 12);
      if (s.t <= 0) afterDive(e, s); return true;
    }
    case 'blind': {   // back through the same wall, at the place the shots came from
      const q = s.src, a = Math.atan2(q.y - e.y, q.x - e.x); face(a, 14); if (s.t <= 0 || !thinWay(e.x, e.y, q.x, q.y)) { s.m = Math.random() < 0.6 ? 'storm' : 'think'; s.t = 5; return true; }
      if (e.cd > 0 || Math.abs(angDiff(e.ang, a)) > 0.12) return true; if (e.ammo <= 0) { startReload(e); s.m = 'think'; return true; }
      if (allyInLine(e, q, dist(e.x, e.y, q.x, q.y), 6) || L.weapon && rocketInLine(e.x, e.y, e.ang)) { s.m = 'storm'; s.t = 5; return true; }
      pullTrigger(e, WEAP[e.weapon]); bullets[bullets.length - 1].pen = 0.75; if (!(e.burst > 0) && --s.n <= 0) { s.m = Math.random() < 0.6 ? 'storm' : 'think'; s.t = 5; } return true;
    }
    case 'storm': {   // round through the corridor, gun first
      if (e.reload > 0) return true; if (s.t <= 0) { s.m = 'think'; return true; } followFlow(e, e.speed * 1.1 * dt); return true;
    }
    case 'think': {
      if (sees) face(toP); if (thinks >= 2) return true; thinks++;
      const c = findCover(e); if (c) { s.spot = c; s.path = c.path; s.m = 'go'; } else { s.spot = null; s.m = 'open'; s.t = rand(0.9, 1.6); } return true;
    }
    case 'go': {
      const there = walkWay(e, s, e.speed * 1.12, dt); if (sees && gun && !(e.reload > 0)) soldierFire(e, dt, d, toP); else if (s.dir !== undefined) face(s.dir, 9);
      if (there) { const ok = s.spot && dist(e.x, e.y, s.spot.x, s.spot.y) < 9; s.m = ok ? 'hold' : 'think'; s.t = rand(0.5, 1.7) * ez(1, 1.35); s.w = null; s.wt = 0; } return true;
    }
    case 'hold': {
      const low = s.spot && s.spot.low;
      if (low && sees) { if (!lowCover(e.x, e.y, p.x, p.y)) { s.m = 'think'; return true; } e.duck = true; face(toP); if (s.t <= 0 && !(e.reload > 0) && gun) { e.react = ez(0.12, 0.24); fight(1); } return true; }
      if (sees && gun && !(e.reload > 0)) { e.react = Math.min(e.react, ez(0.1, 0.26)); fight(2); return true; }
      s.wt = (s.wt || 0) - dt; if (s.wt <= 0) { s.wt = 0.35; s.w = watchFrom(e.x, e.y); } if (s.w) face(Math.atan2(s.w.y - e.y, s.w.x - e.x), 7);
      if (s.t > 0 || e.reload > 0 || !gun) return true; s.t = rand(0.5, 1.3) * ez(1, 1.3);
      if (d > 290 || thinks >= 2 || enemies.filter(o => o.alive && o.tac && o.tac.m === 'peek').length >= ez(4, 3)) return true;
      thinks++; const w = findPeek(e); if (w) { s.path = w; s.m = 'peek'; s.t = 1.8; } return true;
    }
    case 'peek': {
      if (sees) { e.react = Math.min(e.react, ez(0.12, 0.28)); fight(1); return true; }
      const there = walkWay(e, s, e.speed, dt); face(toP, 10); if (there || s.t <= 0) s.m = 'think'; return true;
    }
    case 'fight': {
      if (!sees) { s.m = s.spot && s.spot.low ? 'hold' : 'think'; s.t = Math.max(s.t, 0.8); return true; }
      if (soldierFire(e, dt, d, toP) && --s.n <= 0 || s.t <= 0) { if (s.spot && s.spot.low && dist(e.x, e.y, s.spot.x, s.spot.y) < 9) { s.m = 'hold'; s.t = rand(0.7, 1.8) * ez(1, 1.3); } else s.m = 'think'; } return true;
    }
    case 'open': {   // nothing to hide behind: never two moments in the same place
      if (s.t <= 0) { s.m = 'think'; e.flank = Math.random() < 0.5 ? 1 : -1; }
      if (!sees || !gun) { const w = watchFrom(e.x, e.y); if (w) face(Math.atan2(w.y - e.y, w.x - e.x), 6); return true; }
      if (!tryMove(e, toP + (Math.PI / 2 + 0.25) * e.flank, 58 * dt)) e.flank = -e.flank; else e.walk += 58 * dt * 0.16; soldierFire(e, dt, d, toP); return true;
    }
    case 'nade': {
      face(toP, 10); if (s.t > 0) return true; s.m = 'think'; e.nades--; e.atk = 'over'; e.atkT = 0.17; e.atkW = 0; if (!crowdAt(e, p, 58)) throwObj(e, 'grenade', p.x, p.y, false); return true;
    }
    case 'bottle': {   // to the table
      const there = walkWay(e, s, e.speed * 1.15, dt); if (s.dir !== undefined) face(s.dir, 9); if (s.v.gone) { s.m = 'think'; return true; }
      if (there) { if (dist(e.x, e.y, s.v.x, s.v.y) < 25) { s.m = 'grab'; s.t = ez(0.35, 0.45); } else s.m = 'think'; } return true;
    }
    case 'grab': {   // takes it off the table
      face(Math.atan2(s.v.y - e.y, s.v.x - e.x), 14); if (s.t > 0) return true; if (s.v.gone) { s.m = 'think'; return true; }
      s.v.gone = true; e.bottle = true; s.m = 'toss'; s.t = ez(0.35, 0.5); return true;
    }
    case 'toss': {   // drops it at the hero's feet
      face(toP, 12); if (s.t > 0) return true; e.bottle = false; e.atk = 'over'; e.atkT = 0.17; e.atkW = 0; AudioSys.sfx('swing');
      const x = e.x + Math.cos(e.ang) * 7, y = e.y + Math.sin(e.ang) * 7; let k = 1; while (k > 0.1 && !los(x, y, x + (p.x - x) * k, y + (p.y - y) * k)) k -= 0.1;
      const D = Math.max(8, dist(x, y, p.x, p.y) * k), a = Math.atan2(p.y - y, p.x - x), v = 190; flung.push({ type: 'vodka', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: 0, t: D / v, T: D / v, by: e }); s.m = 'await'; s.t = D / v + 0.4; return true;
    }
    case 'await': face(toP, 10); if (s.t <= 0) s.m = 'think'; return true;
    case 'light': {   // and one round into it
      const v = s.v, a = Math.atan2(v.y - e.y, v.x - e.x); face(a, 13); if (v.gone || !los(e.x, e.y, v.x, v.y)) { s.m = 'think'; return true; }
      if (s.t > 0 || Math.abs(angDiff(e.ang, a)) > 0.1) return true; if (e.ammo <= 0) { startReload(e); s.m = 'think'; return true; }
      if (!allyInLine(e, v, dist(e.x, e.y, v.x, v.y), 4) && !crowdAt(e, v, 38) && dist(e.x, e.y, v.x, v.y) > 42) { enemyShot(e); const b = bullets[bullets.length - 1], q = Math.atan2(v.y - b.y, v.x - b.x), sp = Math.hypot(b.vx, b.vy); b.vod = v; b.vx = Math.cos(q) * sp; b.vy = Math.sin(q) * sp; if (s.n-- > 0) { s.t = 0.22; return true; } }
      s.m = 'think'; return true;
    }
  }
  s.m = 'think'; return true;
}
function nadeOrBottle(e, s, d) {   // the hero sits in one place: smoke him out
  const p = player; if (L.weapon || e.reload > 0) return false;
  if (e.kind === 'oficir') {
    if (bottleT > 0) return false;
    const v = [...vodka, ...spills].find(q => !q.gone && dist(q.x, q.y, p.x, p.y) < 28 && dist(q.x, q.y, e.x, e.y) > 46 && los(e.x, e.y, q.x, q.y) && !crowdAt(e, q, 42));
    if (v) { bottleT = ez(2.2, 4); s.v = v; s.m = 'light'; s.n = 1; s.t = ez(0.4, 0.65); AudioSys.sfx('shout'); return true; }   // it already stands beside him
    if (d < 62 || d > 175 || crowdAt(e, p, 44)) return false;
    const w = vodka.filter(q => !q.gone && dist(q.x, q.y, e.x, e.y) < 74 && dist(q.x, q.y, p.x, p.y) > 50 && !enemies.some(o => o !== e && o.alive && o.tac && o.tac.v === q && /^(bottle|grab)$/.test(o.tac.m))).sort((a, b) => dist(a.x, a.y, e.x, e.y) - dist(b.x, b.y, e.x, e.y))[0], path = w && findPath(e, w.x, w.y);
    if (!path || path.length > 6) return false; bottleT = ez(2.2, 4.2); s.v = w; s.path = path.map(i => ({ x: tileX(i), y: tileY(i) })); s.m = 'bottle'; AudioSys.sfx('shout'); return true;
  }
  if (!(e.nades > 0) || nadeT > 0 || camp.t < ez(1.6, 2.8) || d < 66 || d > 160 || crowdAt(e, p, 58)) return false;
  nadeT = ez(4, 7); s.m = 'nade'; s.t = ez(0.4, 0.55); AudioSys.sfx('shout'); return true;
}
// ---- vodka: a bottle on a table, a wet patch on the floor, and what one bullet makes of it
function spillVodka(x, y, by) {
  const q = { x, y, r: 3, R: 19, t: 15, sp: splat(x, y, 19, false, true) }; spills.push(q); AudioSys.sfx('glass'); if (dctx) stain('glass', x, y);
  for (let k = 0; k < 16; k++) particles.push({ x, y, vx: rand(-80, 80), vy: rand(-80, 80), life: rand(0.1, 0.35), col: ['#d8ecf4', '#a8c8d8', '#ffffff'][k % 3], size: 1, decal: k % 4 === 0 });
  if (by && by.alive && by.tac && by.tac.m === 'await') { by.tac.m = 'light'; by.tac.v = q; by.tac.n = 1; by.tac.t = ez(0.3, 0.55); }
  return q;
}
function lightVodka(v, byPlayer) { if (v.gone) return; v.gone = true; if (v.table) AudioSys.sfx('glass'); ignite(v.x, v.y, byPlayer); }
function bulletVodka(b) {   // true if the bullet ends here
  if (b.vod && !b.vod.gone && dist(b.x, b.y, b.vod.x, b.vod.y) < 5) { lightVodka(b.vod, b.isPlayer); return true; }
  for (const v of vodka) if (!v.gone && dist(b.x, b.y, v.x, v.y) < 3.5) { v.gone = true; spillVodka(v.x, v.y); return false; }
  for (const q of spills) if (!q.gone && b.wet !== q && dist(b.x, b.y, q.x, q.y) < 5) { b.wet = q; if (Math.random() < 0.35) { lightVodka(q, b.isPlayer); return true; } }
  return false;
}
function updateVodka(dt) {
  if (!vodka.length && !spills.length) return;
  for (const v of vodka) if (!v.gone && !propAt(v.x, v.y)) { v.gone = true; spillVodka(v.x, v.y); }   // the table is no more
  for (const q of spills) { q.t -= dt; q.r = q.t < 2 ? q.R * Math.max(0.05, q.t / 2) : Math.min(q.R, q.r + dt * 60); if (q.t <= 0) q.gone = true; }
  for (const f of fires.slice()) for (const q of [...vodka, ...spills]) if (!q.gone && dist(f.x, f.y, q.x, q.y) < f.r + 5) lightVodka(q, f.byPlayer);
  vodka = vodka.filter(v => !v.gone); spills = spills.filter(q => !q.gone);
}
function bottleArt(x, y) {   // clear glass, white label, red cap; it stands
  const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  R(-2, -5, 4, 9, '#0e1216'); R(-1, -6.5, 2, 2, '#0e1216'); R(-1.5, -3, 3, 6.5, '#8ab4c4'); R(-0.5, -5, 1, 2, '#8ab4c4'); R(-1.5, -1, 3, 2.5, '#f0ece0'); R(-1, 0, 2, 0.5, '#b01c20'); R(-0.5, -6, 1, 1.5, '#d02424'); R(-1.5, -3, 0.5, 6, '#e0f4fa');
}
function drawVodka() {
  for (const q of spills) for (const [x, y, c, h] of q.sp.list) if (c < q.r) { const k = c / q.r; ctx.fillStyle = ((h * 997 | 0) + Math.floor(time * 2.5)) % 29 === 0 ? 'rgba(236,250,255,0.85)' : k > 0.82 ? 'rgba(120,150,170,0.3)' : 'rgba(176,206,222,0.34)'; ctx.fillRect(x, y, 2, 2); }
  for (const v of vodka) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(sn(v.x) - 1, sn(v.y) + 2, 6, 2); bottleArt(sn(v.x), sn(v.y) - 1); }
}
// ---------------------------------------------------------------- hazards, gates, levers, VIP
let hazards = [], gates = [], levers = [], traps = [], globs = [], vip = null, riotOn = false, alarmCd = 0;
function loadGear(b) {
  hazards = (b.hz || []).map(h => Object.assign({ ph: 'off', k: Math.random() * (h.off || 3), n: 0 }, h, h.t === 'arc' ? { set: new Set(h.cells.map(([x, y]) => x + y * mw)) } : null));
  gates = (b.gates || []).map(g => Object.assign({ open: false, s: 0 }, g)); levers = (b.levers || []).map(l => Object.assign({ on: false }, l)); traps = (b.traps || []).map(t => Object.assign({ shut: false }, t));
  for (const g of gates) for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) block[g.x + i + (g.y + j) * mw] = g.open ? 0 : g.shelf ? 2 : 1;
  weak = new Map((b.weak || []).map(w => [w.x + w.y * mw, Object.assign({ hp: 5 }, w)]));
  riotOn = !!b.riot; alarmCd = 0; fuel = (b.fuel || []).map(q => ({ x: q.x, y: q.y })); bombs = []; debris = []; holes = new Set(); craters = new Map(); if (L.weapon) L.weapon = Object.assign({}, L.weapon);
}
const inView = (o, pad = 40) => o.x > view.x - pad && o.x < view.x + W + pad && o.y > view.y - pad && o.y < view.y + H + pad;
function splash(x, y, col) { for (let k = 0; k < 22; k++) { const a = Math.random() * TAU, v = rand(15, 85); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 15, life: rand(0.15, 0.5), col: k % 4 ? col : '#a8c0b8', size: k % 3 ? 1 : 2 }); } }
// machinery kills whoever stands in it: hero, enemies, bystanders — never the VIP, who keeps his head down
function machineKill(test, how, byPlayer) {
  if (player.alive && !player.tied && test(player)) killPlayer(Math.random() * TAU, how === 'zap' ? 'fire' : how);
  for (const e of enemies) if (e.alive && !e.boss && !e.leap && !hidden(e) && e.kind !== 'hidra' && !(how === 'fire' && e.fireproof) && test(e)) { atkNow = null; kill(e, Math.random() * TAU, how, byPlayer); }
  for (const n of npcs) if (n.alive && !n.vip && !n.caged && test(n)) killNpc(n, Math.random() * TAU, byPlayer);
}
function shortCircuit(pr) {   // a shot fuse box throws everything into the water at once, then the line is dead
  for (const h of hazards) if (h.t === 'arc' && h.box && h.box[0] === pr.x && h.box[1] === pr.y) { h.ph = 'on'; h.k = 3.2; h.last = true; h.byPlayer = !!atkNow; AudioSys.sfx('buzz'); }
}
function updateHazards(dt) {
  for (const h of hazards) {
    if (h.dead) continue;
    const near = h.cx === undefined ? true : dist(h.cx, h.cy, player.x, player.y) < 230;   // nothing runs while nobody can see it
    if (h.t === 'spot') { updateSpot(h, dt); continue; }
    if (h.t === 'mast') { updateMast(h, dt); continue; }
    if ((!near && h.ph !== 'on') || (h.hold && h.ph === 'off')) continue;   // hold: somebody else throws the switch
    h.k -= dt;
    if (h.k <= 0) {
      if (h.ph === 'off') { h.ph = 'warn'; h.k = h.warn || 0.8; }
      else if (h.ph === 'warn') { h.ph = 'on'; h.k = h.on || 1.3; AudioSys.sfx(h.t === 'arc' ? 'buzz' : h.t === 'crush' ? 'press' : h.fire ? 'flame' : 'steam'); if (h.t === 'crush') crushNow(h); }
      else { h.ph = 'off'; h.k = rand(h.off * 0.7, h.off * 1.5); if (h.last) h.dead = true; }
    }
    if (h.t === 'steam') {
      const ox = h.x * T + 8, oy = h.y * T + 8, L_ = h.len * T;
      if (h.ph === 'warn' && Math.random() < 0.5) particles.push({ x: ox + h.dx * 7, y: oy + h.dy * 7, vx: h.dx * rand(20, 50) + rand(-12, 12), vy: h.dy * rand(20, 50) + rand(-12, 12), life: rand(0.2, 0.5), col: h.fire ? '#ffb030' : 'rgba(220,226,230,0.55)', size: 1 });
      if (h.ph === 'on') {
        for (let k = 0; k < 6; k++) { const v = rand(150, 330); particles.push({ x: ox + h.dx * 7 + rand(-2, 2), y: oy + h.dy * 7 + rand(-2, 2), vx: h.dx * v + h.dy * rand(-26, 26), vy: h.dy * v + h.dx * rand(-26, 26), life: rand(0.18, 0.2 + h.len * 0.07), col: (h.fire ? ['#fff0a0', '#ff9a20', '#e0480c'] : ['rgba(236,240,244,0.75)', 'rgba(200,208,214,0.6)', 'rgba(170,180,188,0.5)'])[k % 3], size: 2 + (k & 1) }); }
        if (h.fire) { for (const f of [0.3, 0.8]) tempLights.push({ x: ox + h.dx * L_ * f, y: oy + h.dy * L_ * f, r: 46, i: 0.9, ttl: 0.02, col: [255, 120, 30], px: true, g: 0.2 }); lightFuel(ox + h.dx * L_ * 0.9, oy + h.dy * L_ * 0.9, 20, h.byPlayer); }
        machineKill(o => { const rx = o.x - ox, ry = o.y - oy, al = rx * h.dx + ry * h.dy, sd = Math.abs(rx * h.dy - ry * h.dx); return al > 2 && al < L_ && sd < 6 + al * 0.05 + o.r * 0.5 && los(ox + h.dx * Math.min(al, 9), oy + h.dy * Math.min(al, 9), o.x, o.y); }, h.fire ? 'fire' : 'steam', h.byPlayer);
      }
    } else if (h.t === 'arc') {
      if (h.ph === 'warn' && Math.random() < 0.3) arcSpark(h, 3);
      if (h.ph === 'on') {
        arcSpark(h, 7); tempLights.push({ x: h.cx, y: h.cy, r: 70 + Math.random() * 30, i: 0.7, ttl: 0.03, col: [140, 190, 255], px: true, g: 0.14 });
        machineKill(o => h.set.has(Math.floor(o.x / T) + Math.floor(o.y / T) * mw), 'zap', h.byPlayer);
      }
    }
  }
}
function arcSpark(h, n) { for (let k = 0; k < n; k++) { const [x, y] = h.cells[Math.random() * h.cells.length | 0]; particles.push({ x: x * T + rand(0, T), y: y * T + rand(0, T), vx: rand(-60, 60), vy: rand(-60, 60), life: rand(0.04, 0.14), col: Math.random() < 0.5 ? '#bfe0ff' : '#ffffff', size: 1 }); } }
function updateSpot(h, dt) {   // the tower's searchlight walks the yard; caught in it, everybody comes
  h.a = (h.a || 0) + dt * (h.sp || 0.35); const u = 0.5 + 0.5 * Math.sin(h.a), v = 0.5 + 0.5 * Math.sin(h.a * 1.7 + 1);
  if (h.lock > 0 && player.alive) { h.lock -= dt; h.x += clamp(player.x - h.x, -60 * dt, 60 * dt); h.y += clamp(player.y - h.y, -60 * dt, 60 * dt); }
  else { const gx = h.x0 + (h.x1 - h.x0) * u, gy = h.y0 + (h.y1 - h.y0) * v; h.x = h.x === undefined ? gx : h.x + clamp(gx - h.x, -80 * dt, 80 * dt); h.y = h.y === undefined ? gy : h.y + clamp(gy - h.y, -80 * dt, 80 * dt); }
  tempLights.push({ x: h.x, y: h.y, r: 34, i: 0.95, ttl: 0.02, col: [255, 250, 220], px: true, g: 0.22 });
  alarmCd -= dt;
  if (player.alive && phaseTimer > 1.5 && dist(player.x, player.y, h.x, h.y) < 25 && !isWall(Math.floor(player.x / T), Math.floor(player.y / T))) {
    h.lock = 1.6;
    if (alarmCd <= 0) { alarmCd = 6; AudioSys.sfx('siren'); for (const e of enemies) if (e.alive && e.state === 'idle' && dist(e.x, e.y, player.x, player.y) < 240) e.state = 'hunt'; }
  }
}
function pullLever(l) {
  if (l.on) return; l.on = true; AudioSys.sfx('lever'); shake = Math.max(shake, 2);
  for (const g of gates) if (g.id === l.opens || l.opens === 'all') openGate(g);
  if (l.master) startRiot(); if (l.crew) searchParty(l.crew);
  if (l.crew && vip && vip.free && vip.alive) vip.hp = Math.min(ez(4, 7), vip.hp + 3);   // a long way out: at every grate he has a moment to tie up his wounds
}
// the bars are heard all over the prison: men come in from behind. Never where he can see them appear
function searchParty(list) {
  AudioSys.sfx('siren'); let n = 0;
  for (const [kind, tx, ty] of list) { const x = tx * T + 8, y = ty * T + 8; if (n >= ez(2, 1) || solid(tx, ty) || dist(x, y, player.x, player.y) < 150 || los(x, y, player.x, player.y) && inView({ x, y })) continue; const e = mkEnemy({ kind, x, y, ang: 0, war: true }); e.state = 'hunt'; enemies.push(e); n++; }
}
function openGate(g) { if (g.open) return; g.open = true; for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) block[g.x + i + (g.y + j) * mw] = 0; flowTimer = 0; }
function startRiot() {
  riotOn = true; AudioSys.sfx('siren'); L.riot = true;
  for (const n of npcs) if (n.caged && !n.vip && n.kind !== 'samac' && n.alive) { n.alive = false; const e = mkEnemy({ kind: 'zatvorenik', x: n.x, y: n.y, ang: n.ang, war: true }); e.pal = n.pal; e.job = { type: 'walk', hx: e.x, hy: e.y, t: rand(0.5, 3), path: null, R: 8 }; enemies.push(e); }
  npcs = npcs.filter(n => n.alive);
  for (const s of L.reinforce || []) { const e = mkEnemy(Object.assign({ war: true }, s)); e.state = 'hunt'; enemies.push(e); }
  for (const e of enemies) e.war = true;
  if (vip) { vip.free = true; vip.caged = false; }
  for (const l of lights) { l.col = [255, 50, 40]; l.pulse = 1; l.flicker = 0; }
  cleared = false;
}
function updateGear(dt) {
  const p = player;
  for (const g of gates) { g.s = clamp(g.s + (g.open ? dt * (g.shelf ? 0.8 : 2.5) : -dt * 2.5), 0, 1); if (g.boss && !g.open && !theBoss()) { openGate(g); lightCache.clear(); AudioSys.sfx('lever'); AudioSys.sfx('thud'); } }
  if (p.alive && !p.tied) for (const l of levers) if (!l.on && dist(p.x, p.y, l.x * T + 8, l.y * T + 8) < 13) pullLever(l);
  for (const t of traps) {
    if (t.shut) continue;
    for (const o of [p, ...enemies]) {
      if (!o.alive || o.leap || o.boss || o.aqua || hidden(o) || (o.job && o.state === 'idle') || dist(o.x, o.y, t.x * T + 8, t.y * T + 8) > 6) continue;
      t.shut = true; AudioSys.sfx('thud'); AudioSys.sfx('stab'); bloodSplat(o.x, o.y, 0, 0.5); makeNoise(o.x, o.y, 110);
      if (o === p) { p.trap = 1.3; shake = 4; redFlash = 0.15; } else o.stun = 2.6;
      break;
    }
  }
  for (const a of [p, ...enemies]) if (a.alive && inView(a) && (a.walk || 0) !== a.wk0) {   // wading
    a.wk0 = a.walk; const q = groundAt(a.x, a.y); if ((q === 'w' || q === 's' || q === 'v') && Math.random() < 0.16) particles.push({ x: a.x + rand(-4, 4), y: a.y + rand(-3, 4), vx: rand(-25, 25), vy: rand(-28, -8), life: rand(0.12, 0.3), col: q === 's' ? '#4e5630' : '#8ab0b4', size: 1 });
  }
}
// what has to happen before the way out opens
const vipNear = () => vip && vip.free && vip.alive && dist(vip.x, vip.y, player.x, player.y) < 90;
function goalPoint() {
  if (vip && !vip.free) { const l = levers.filter(q => !q.on).sort((a, b) => (a.ord || 0) - (b.ord || 0))[0]; if (l) return { x: l.x * T + 8, y: l.y * T + 8 }; }
  const bb = L.freeExit && theBoss(); if (bb && dist(bb.x, bb.y, player.x, player.y) < 260) return bb;
  if (vip && !vipNear()) return vip; if (bb) return bb;
  const l = levers.filter(q => !q.on && !q.side).sort((a, b) => (a.ord || 0) - (b.ord || 0))[0]; return l ? { x: l.x * T + 8, y: l.y * T + 8 } : null;
}
function updateGoal() {
  if (L.street) return; if (L.walk) { cleared = true; return; }
  if (L.freeExit) { const ok = levers.every(l => l.on || l.side) && (!vip || vipNear()); cleared = !!ok && !theBoss(); return; }
  if (!cleared && enemies.every(e => !e.alive || e.yield || e.extra || hidden(e) || e.kind === 'hidra')) {   // whatever still sleeps in the water may stay there
     cleared = true; AudioSys.sfx('clear'); }
}
// ----- the VIP: no soldier, but he does not just walk behind. He looks for a gun on the floor, shoots while it has rounds, hits whoever comes too close
const VIP_GUNS = it => { const w = WEAP[it.type]; return !it.flying && w && w.gun && it.ammo > 0 && it.type !== 'ray' && it.type !== 'flare'; };
function heroBetween(n, tg, td) {
  const p = player, ux = (tg.x - n.x) / (td || 1), uy = (tg.y - n.y) / (td || 1), rx = p.x - n.x, ry = p.y - n.y, along = rx * ux + ry * uy;
  return p.alive && along > 0 && along < td + 12 && Math.abs(rx * uy - ry * ux) < p.r + 5;
}
function vipSeek(n, d) {   // picks the nearest loaded gun, not far from the hero, and never the one the hero needs himself
  if (n.gun) { n.want = null; return; }
  const risk = n.tg ? (n.hp <= 2 ? 2 : 4) : 13;   // somebody is looking at him: only a gun a few steps away is worth it
  if (n.want && items.includes(n.want) && VIP_GUNS(n.want) && d < 150 && n.path.length < risk) return;
  n.want = null; if (d > 130) return;
  const p = player, dry = !p.weapon || !WEAP[p.weapon].gun || !(p.ammo > 0), at = (o, it) => dist(o.x, o.y, it.x, it.y);
  const l = items.filter(it => VIP_GUNS(it) && !(it.vipNo > time) && at(n, it) < 130 && at(p, it) < 130 && !(dry && at(p, it) < Math.max(40, at(n, it)))).sort((a, b) => at(n, a) - at(n, b)).slice(0, 3);
  for (const it of l) { const path = findPath(n, it.x, it.y); if (path && path.length < risk) { n.want = it; n.path = path; n.wantT = 0; return; } if (!path || path.length > 12) it.vipNo = time + 3; }
}
function vipFetch(n, tg, dt) {
  const it = n.want; if (!items.includes(it)) { n.want = null; return; }
  if (dist(n.x, n.y, it.x, it.y) < 11) { n.gun = it.type; n.ammo = it.ammo; n.want = null; n.burst = 0; n.shot = 0.5; items.splice(items.indexOf(it), 1); AudioSys.sfx('pickup'); return; }
  if ((n.wantT += dt) > 4) { it.vipNo = time + 6; n.want = null; return; }   // cannot get to it
  const mid = i => [(i % mw) * T + 8, ((i / mw) | 0) * T + 8];
  while (n.path.length && dist(n.x, n.y, ...mid(n.path[0])) < 4) n.path.shift();
  const [gx, gy] = n.path.length ? mid(n.path[0]) : [it.x, it.y]; stepToward(n, gx, gy, 104 * dt); n.ang = turnTo(n.ang, Math.atan2(gy - n.y, gx - n.x), dt * 10);
}
function vipShoot(n, tg, td, lined, dt) {   // slow to aim, a shaky hand, short bursts
  const w = WEAP[n.gun], a = Math.atan2(tg.y - n.y, tg.x - n.x); n.ang = n.want ? n.ang : turnTo(n.ang, a, dt * 7); n.shot = (n.shot || 0) - dt;
  if (n.shot > 0 || lined || n.want || td > w.range || Math.abs(angDiff(n.ang, a)) > 0.2) return;
  if (!(n.burst > 0)) n.burst = w.burst ? randi(2, 4) : 1;
  n.burst--; n.ammo--; n.faction = 'vip'; shoot(n, n.gun, a + rand(-0.13, 0.13), false); n.flash = 0.05;
  n.shot = n.burst > 0 && n.ammo > 0 ? w.ecd[1] * 1.2 : rand(0.8, 1.4) + (w.ecd[0] > 0.8 ? 0.4 : 0);
}
function vipAI(n, dt) {
  if (!n.free) { n.ang = turnTo(n.ang, n.baseAng + Math.sin(time * 0.4) * 0.3, dt * 2); return; }
  const p = player, d = dist(n.x, n.y, p.x, p.y);
  n.flash -= dt; tickMove(n, dt); n.fist = (n.fist || 0) - dt;
  if (n.gun && !(n.ammo > 0)) {   // no spare magazines for him either: the empty gun goes on the floor and he looks for another one
    const it = mkItem(n.gun, n.x, n.y, 0), a = n.ang + rand(1, 2); it.vx = Math.cos(a) * 60; it.vy = Math.sin(a) * 60; it.spin = 8; items.push(it); n.gun = null; AudioSys.sfx('click');
  }
  n.gcd = (n.gcd || 0) - dt;
  if (n.gcd <= 0) {
    n.gcd = 0.25; const old = n.tg, far = e => dist(n.x, n.y, e.x, e.y);
    n.tg = enemies.filter(e => e.alive && !hidden(e) && e.state !== 'idle' && e.down <= 0 && far(e) < 135 && los(n.x, n.y, e.x, e.y)).sort((a, b) => far(a) - far(b))[0] || null;
    if (n.tg && n.tg !== old) { n.shot = Math.max(n.shot || 0, rand(0.35, 0.7)); n.burst = 0; }
    vipSeek(n, d);
  }
  const tg = n.tg && n.tg.alive && n.tg.down <= 0 ? n.tg : null, td = tg ? dist(n.x, n.y, tg.x, tg.y) : 1e9;
  if (tg && !tg.boss && td < n.r + tg.r + 7 && n.fist <= 0) {   // somebody is on top of him: a fist or the butt of the gun
    const a = Math.atan2(tg.y - n.y, tg.x - n.x); n.ang = a; n.fist = rand(0.9, 1.4); { const wp = n.gun || 'none'; heroMove(n, LONGGUN.has(wp) ? 'stock' : n.gun ? 'whip' : Math.random() < 0.5 ? 'cross' : 'lhook', wp); } AudioSys.sfx('swing');
    if (!blocked(tg, a)) { if (Math.random() < 0.6) knockDown(tg, a); else { tg.stun = Math.max(tg.stun || 0, 0.35); AudioSys.sfx('punch'); } }
  }
  const lined = tg && n.gun && heroBetween(n, tg, td);
  if (tg && n.gun) vipShoot(n, tg, td, lined, dt);
  const bb = theBoss(), hide = bb && bb.state !== 'idle' && d < 190; if (hide && los(n.x, n.y, bb.x, bb.y)) { const a = Math.atan2(n.y - bb.y, n.x - bb.x); for (const o of [0, 0.7, -0.7, 1.4, -1.4]) if (tryMove(n, a + o, 80 * dt)) { n.walk += 80 * dt * 0.16; break; } }   // the big one is not his business: he keeps out of the way
  if (!hide && n.want) vipFetch(n, tg, dt);
  else if (!hide && tg && n.gun && d < (n.hp > 2 ? 70 : 34)) {   // shoots on the move: back from somebody close, else from side to side; badly hurt he stays with the hero
    const a = Math.atan2(tg.y - n.y, tg.x - n.x), v = 62 * dt; n.side = n.side || (Math.random() < 0.5 ? 1 : -1);
    if (td < 45) { if (!tryMove(n, a + Math.PI, v)) tryMove(n, a + 1.8 * n.side, v); n.walk += v * 0.16; }
    else { n.sideT = (n.sideT || 0) - dt; if (n.sideT <= 0 && !lined) { n.sideT = rand(0.4, 1); n.side *= -1; } if (!tryMove(n, a + 1.57 * n.side, v)) n.side *= -1; n.walk += v * 0.16; }
  }
  else if (d > 26 && !hide) { const s = Math.min(112, 60 + d) * dt, a0 = n.ang; if (los(n.x, n.y, p.x, p.y) && d < 60 && clearRun(n, p.x, p.y)) { stepToward(n, p.x, p.y, s); if (!tg) n.ang = turnTo(a0, Math.atan2(p.y - n.y, p.x - n.x), dt * 8); } else { followFlow(n, s); if (tg) n.ang = a0; } }
  if (hitsWall(n.x, n.y, n.r)) { const g = freeNear(n); if (g) { n.x = g.x; n.y = g.y; } }
}
function cagedAI(n, dt) {   // prisoners: on the bunk, pacing the cell, or hanging on the bars when somebody walks by
  if (n.kind === 'samac') { samacAI(n, dt); return; }
  const d = dist(n.x, n.y, player.x, player.y);
  if (n.act === 'sit') { n.ang = turnTo(n.ang, n.baseAng, dt * 3); return; }
  if (d < 90) { n.ang = turnTo(n.ang, Math.atan2(player.y - n.y, player.x - n.x), dt * 4); if (Math.abs(n.y - n.bary) > 6) stepToward(n, n.x, n.bary, 34 * dt); return; }
  n.pt = (n.pt || 0) - dt; if (n.pt <= 0) { n.pt = rand(1.5, 4); n.gx = n.homeX + rand(-14, 14); n.gy = n.homeY + rand(-12, 12); }
  if (dist(n.x, n.y, n.gx, n.gy) > 3) { stepToward(n, n.gx, n.gy, 20 * dt); n.ang = turnTo(n.ang, Math.atan2(n.gy - n.y, n.gx - n.x), dt * 5); }
}
// the big quiet man alone in his cell in Karcer. He harms nobody and does not leave, not even when the bars open.
// A loaded gun in the cell or within an arm's length of the bars: he fetches it, sits down again, turns to the wall, one shot.
function samacAI(n, dt) {
  const S = n.sam || (n.sam = { m: 'sit', t: 0 }), go = m => { S.m = m; S.t = 0; }, p = player; S.t += dt;
  const walk = (x, y) => { const X = n.x, Y = n.y; stepToward(n, x, y, 30 * dt); n.walk += dist(X, Y, n.x, n.y) * 0.16; n.ang = turnTo(n.ang, Math.atan2(y - n.y, x - n.x), dt * 4); };
  if (S.m === 'sit') {   // head down; looks up when somebody stands at the bars
    if (dist(n.x, n.y, n.homeX, n.homeY) > 3 && S.t < 5) { walk(n.homeX, n.homeY); return; }
    const near = p.alive && dist(n.x, n.y, p.x, p.y) < 70 && los(n.x, n.y, p.x, p.y);
    n.ang = turnTo(n.ang, near ? Math.atan2(p.y - n.y, p.x - n.x) : n.baseAng + Math.sin(time * 0.5) * 0.06, dt * 2);
    if (p.alive && dist(n.x, n.y, p.x, p.y) < 150) S.it = items.find(it => VIP_GUNS(it) && Math.hypot(it.vx, it.vy) < 4 && Math.abs(it.x - n.cx) < 26 && it.y > n.bary - 31 && it.y < n.bary + 62 && los(n.x, n.y, it.x, it.y));
    if (S.it) go('see');
  } else if (S.m === 'see' || S.m === 'fetch') {
    const it = S.it; if (!items.includes(it) || S.t > 7) { S.it = null; go('sit'); return; }
    if (S.m === 'see') { n.ang = turnTo(n.ang, Math.atan2(it.y - n.y, it.x - n.x), dt * 3); if (S.t > 1) go('fetch'); return; }
    if (dist(n.x, n.y, it.x, it.y) < (it.y < n.bary ? 32 : 13)) { items.splice(items.indexOf(it), 1); n.gun = it.type; n.ammo = it.ammo; S.it = null; AudioSys.sfx('pickup'); go('back'); } else walk(it.x, Math.max(it.y, n.bary));
  } else if (S.m === 'back') { if (dist(n.x, n.y, n.homeX, n.homeY) > 3 && S.t < 4) walk(n.homeX, n.homeY); else go('hold'); }
  else if (S.m === 'hold') { n.ang = turnTo(n.ang, n.baseAng, dt * 3); if (S.t > 2.2) go('turn'); }
  else { n.ang = turnTo(n.ang, Math.PI / 2, dt * 2); if (S.t > 2) samacEnd(n); }
}
function samacEnd(n) {   // no points, no cry; the guards hear the shot
  const w = WEAP[n.gun], it = mkItem(n.gun, n.x - 7, n.y + 2, n.ammo - 1), cp = { v: 0, x: n.x - 3, y: n.y, ang: n.ang + 0.3, pal: n.pal, scale: SAMAC, vx: 0, vy: 0, blood: 2 };
  n.alive = false; n.gun = null; it.wb = 1.5; items.push(it); corpses.push(cp); layDown(cp);
  AudioSys.sfx(w.snd); tempLights.push({ x: n.x, y: n.y, r: 60, i: 0.9, ttl: 0.06, col: [255, 200, 120] }); shake = Math.max(shake, 2);
  bloodSplat(n.x, n.y, n.ang, 1.2); emitters.push({ type: 'pool', x: cp.x, y: cp.y, t: 0, ttl: 7, age: 0, max: 12 }); makeNoise(n.x, n.y, 200);
}
const SAMAC = 1.18;
function drawSamac(n) {
  const m = n.sam ? n.sam.m : 'sit', up = m === 'fetch' || m === 'back' || m === 'sit' && dist(n.x, n.y, n.homeX, n.homeY) > 3;
  if (!up) { ctx.save(); ctx.translate(sn(n.x), sn(n.y)); ctx.rotate(n.ang); const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };   // on the floor, legs stretched out
    R(-7, -7, 13, 14, 'rgba(0,0,0,0.3)'); for (const y of [-4.5, 1]) { R(1, y, 12.5, 4, '#0a0709'); R(1, y + 0.5, 9.5, 3, n.pal.legs); for (let x = 2; x < 10; x += 2) R(x, y + 0.5, 1, 3, n.pal.zebra); R(10.5, y + 0.5, 2.5, 3, n.pal.skin); } ctx.restore(); }
  drawActor(n, n.pal, n.gun ? n.gun : 'rest', !up, SAMAC);
}
// riot shield: stops whatever comes from the front
function blocked(e, ang) {
  if (!e.shieldman || e.down > 0 || e.stun > 0 || Math.abs(angDiff(e.ang, ang + Math.PI)) > 1) return false;
  for (let k = 0; k < 6; k++) particles.push({ x: e.x + Math.cos(e.ang) * 7, y: e.y + Math.sin(e.ang) * 7, vx: -Math.cos(ang) * rand(20, 90) + rand(-40, 40), vy: -Math.sin(ang) * rand(20, 90) + rand(-40, 40), life: rand(0.05, 0.16), col: '#ffe080', size: 1 });
  if (e.state === 'idle') e.state = 'hunt'; AudioSys.sfx('thud'); return true;
}

// ---------------------------------------------------------------- hydra: a dredging machine left running in the water, three hydraulic arms, one grab each
const HY_REACH = 74;
function hydraAI(e, dt) {
  if (e.hp < (e.lhp || 3)) e.calm = 0; e.lhp = e.hp; e.calm = (e.calm || 0) + dt; if (e.hp < 3 && e.calm > 5) { e.hp++; e.lhp = e.hp; e.calm = 0; AudioSys.sfx('rev'); }   // the pump builds the pressure up again and the arm lifts
  if (e.stun > 0) { e.st = null; e.hx = undefined; return; }
  if (phaseTimer < 1.2 || dist(e.x, e.y, player.x, player.y) > WAR_VIEW) return;
  let tg = null, bd = HY_REACH; for (const o of [player, ...enemies]) { if (o === e || !o.alive || o.aqua || o.tied || o.leap) continue; const d = dist(e.x, e.y, o.x, o.y) - (o === player ? 12 : 0); if (d < bd && los(e.x, e.y, o.x, o.y)) { bd = d; tg = o; } }
  const S = e.st;
  if (!S) { e.hx = undefined; if (tg) { e.state = 'alert'; e.ang = turnTo(e.ang, Math.atan2(tg.y - e.y, tg.x - e.x), dt * 4); } if (tg && e.cd <= 0) { e.st = { t: 0, ph: 'wind', ang: Math.atan2(tg.y - e.y, tg.x - e.x), tg, k: randi(0, e.hp - 1), hit: new Set(), ext: 0 }; AudioSys.sfx('rev'); } return; }
  S.t += dt;
  if (S.ph === 'wind') { if (S.t < 0.36) S.ang = turnTo(S.ang, Math.atan2(S.tg.y - e.y, S.tg.x - e.x), dt * 5); S.ext = -0.15 * Math.min(1, S.t / 0.3); if (S.t > 0.46) { S.ph = 'bite'; S.t = 0; AudioSys.sfx('clank'); } }
  else if (S.ph === 'bite') {
    S.ext = Math.min(1, S.t / 0.15); const hx = e.x + Math.cos(S.ang) * HY_REACH * S.ext, hy = e.y + Math.sin(S.ang) * HY_REACH * S.ext;
    for (const o of [player, ...enemies, ...npcs]) if (o !== e && o.alive && !o.aqua && !o.tied && !S.hit.has(o) && dist(hx, hy, o.x, o.y) < o.r + 6 && los(e.x, e.y, o.x, o.y)) { S.hit.add(o); hitActor(o, S.ang, 'melee', false); }
    if (S.ext >= 1) { S.ph = 'rest'; S.t = 0; }
  } else { S.ext = S.t < 0.4 ? 1 : 1 - (S.t - 0.4) / 0.3; if (S.t > 0.7) { e.st = null; e.cd = rand(0.55, 1.1); e.hx = undefined; return; } }
  e.hx = e.x + Math.cos(S.ang) * HY_REACH * Math.max(0.2, S.ext); e.hy = e.y + Math.sin(S.ang) * HY_REACH * Math.max(0.2, S.ext);
}
// Drawn in half pixels: a rusty pontoon with a turntable and a diesel, three jointed arms, steel grabs with teeth.
// An arm that lost its pressure lies folded and leaks oil until the pump fills it again.
const HY = { rim: '#0b0c0e', deep: '#4e3a18', hide: '#93701e', lit: '#c0942a', hi: '#e6c050', bone: '#b4bcc0' };
const hyArt = {};
function hydraArt(kind) {   // 'body', 'shut', 'open', 'dead'
  if (hyArt[kind]) return hyArt[kind];
  const body = kind === 'body', dead = kind === 'dead';
  return (hyArt[kind] = body ? bakeBig('hydra-body', 104, 88, 52, 44, P => {
    const deck = (x, y) => Math.abs(x) <= 38 && Math.abs(y) <= 30 && Math.abs(x) + Math.abs(y) <= 55; P.shape(deck, '#57524a', (x, y, q) => (!deck(x + 4, y) || !deck(x - 4, y) || !deck(x, y + 4) || !deck(x, y - 4) ? ((x + y + 200) % 10 < 5 ? '#b08a20' : '#1c1a18') : (x + 60) % 15 === 0 || (y + 60) % 15 === 0 ? '#3a3630' : (x * 7 + y * 13) % 37 === 0 ? '#7a4424' : null));
    for (const sg of [-1, 1]) { P.box(-28, sg * 21 - 3, 20, 6, '#6e3a20'); P.box(-26, sg * 21 - 2, 2, 4, '#2a1a12'); P.box(-13, sg * 21 - 2, 2, 4, '#2a1a12'); P.box(20, sg * 20 - 2, 5, 5, '#2a2c2e'); }   // drums on the sides
    P.box(-34, -11, 18, 22, '#2c3032'); for (let y = -9; y < 10; y += 3) P.box(-32, y, 11, 1, '#6a7276'); P.shape(P.el(-20, -6, 3, 3), '#8a4424'); P.box(-21, -7, 2, 2, '#120a08');   // diesel and its pipe
    P.shape(P.el(4, 0, 19, 17), '#a8801f', (x, y) => ((x * 5 + y * 11) % 43 === 0 ? '#7a4424' : null)); P.shape(P.el(4, 0, 11, 10), '#33373a'); for (let k = 0; k < 10; k++) P.box(3 + Math.cos(k * 0.628) * 15, Math.sin(k * 0.628) * 13 - 1, 2, 2, '#e8d8a0'); P.shape(P.el(4, 0, 5, 5), '#7e868a'); P.box(-10, 8, 7, 5, '#a82418'); P.box(-9, 9, 5, 2, '#e8dcc0');
    for (let k = 0; k < 16; k++) { const q = P.r() * TAU; P.box(Math.cos(q) * 33, Math.sin(q) * 25, 3, 1, k % 2 ? '#51682a' : '#37491f'); }   // weed that dried on
  }) : bakeBig('hydra-' + kind, 76, 60, 18, 30, P => {   // a clamshell grab
    const tilt = kind === 'open' ? 0.5 : dead ? 0.22 : 0.06;
    for (const sg of [-1, 1]) {
      const c = Math.cos(tilt * sg), n = Math.sin(tilt * sg), to = (f, d) => [6 + f * c - d * sg * n, f * n + d * sg * c];
      for (let f = 0; f <= 28; f += 0.5) { const w = f < 7 ? 6 + f * 0.7 : 11 - (f - 7) * 0.3; for (let d = 0; d <= w; d += 0.5) { const [x, y] = to(f, d), k = d / w; P.put(x, y, k > 0.86 ? '#3a2c14' : f > 22 ? (k > 0.5 ? '#7a8286' : '#a8b0b4') : k > 0.62 ? (Math.floor(f / 4) % 2 ? '#1c1a18' : '#c89a28') : k < 0.12 ? '#241c12' : (f | 0) % 9 === 4 ? '#6e4a1c' : dead ? '#7e6426' : '#a8801f'); } }
      for (const f of [19, 24, 28]) for (let q = 0; q < 6; q++) for (let w = 0; w < (q < 3 ? 3 : 1); w++) { const [x, y] = to(f + w, 1.5 - q); if (kind === 'open' || q < 2) P.put(x, y, q > 3 ? '#f0f4f4' : '#b4bcc0'); }   // teeth
      const [x0, y0] = to(-2, 9), [x1, y1] = to(12, 9); P.shape(P.seg(x0, y0, x1, y1, 1.8), '#8a9296'); P.box(x0 - 3, y0 - 2, 5, 5, '#2a2e30');   // hydraulic ram
    }
    P.shape(P.el(3, 0, 9, 8), dead ? '#6e5820' : '#c0942a'); P.shape(P.el(3, 0, 4, 4), '#3a4044'); P.box(2, -1, 2, 2, '#d8e0e4'); P.box(-9, -4, 6, 8, '#2a2e30'); P.box(10, -2, 4, 4, dead ? '#2a1a12' : '#ff9a28'); if (!dead) P.box(11, -1, 2, 2, '#fff0b0');   // a warning lamp, no eyes
  }));
}
function hydraTube(pts, w0, w1, dead) {   // an arm or a cable along a list of points, thick to thin
  const n = pts.length, dot = (x, y, w, c) => { ctx.fillStyle = c; const a = sn(x - w / 2), b = sn(y - w / 2), q = sn(w * 0.3), z = sn(w * 0.12); ctx.fillRect(a + q, b, w - q * 2, w); ctx.fillRect(a, b + q, w, w - q * 2); if (z) ctx.fillRect(a + z, b + z, w - z * 2, w - z * 2); }, W_ = k => sn(w0 + (w1 - w0) * k / n);
  pts.forEach(([x, y], k) => dot(x + 2.5, y + 4, W_(k), 'rgba(0,0,0,0.13)'));
  pts.forEach(([x, y], k) => dot(x, y, W_(k) + 1.5, HY.rim));
  pts.forEach(([x, y], k) => dot(x, y, W_(k), dead ? '#2a2418' : HY.deep));
  pts.forEach(([x, y], k) => dot(x - 0.5, y - 0.5, W_(k) - 1.5, dead ? '#554420' : HY.hide));
  pts.forEach(([x, y], k) => { if (W_(k) > 3) dot(x - 1, y - 1.5, W_(k) - 4.5, dead ? '#6e5a2a' : k % 9 < 7 ? HY.lit : '#7a4a22'); });
  for (let k = 2; k < n - 1; k++) {   // joints across, bolts along the back
    const [x, y] = pts[k], [x2, y2] = pts[k + 1], a = Math.atan2(y2 - y, x2 - x), c = Math.cos(a), s = Math.sin(a), h = W_(k) / 2 - 0.5;
    if (k % 7 === 0) { ctx.fillStyle = 'rgba(20,14,8,0.5)'; for (let d = -h; d <= h; d += 0.5) { const b = (1 - Math.abs(d) / h) * 1.2; ctx.fillRect(sn(x - s * d + c * b), sn(y + c * d + s * b), 0.5, 0.5); } }
    if (k % 6 === 1) { ctx.fillStyle = HY.rim; ctx.fillRect(sn(x) - 1, sn(y) - 1.5, 2.5, 2.5); ctx.fillStyle = dead ? '#6a7074' : HY.bone; ctx.fillRect(sn(x) - 0.5, sn(y) - 1, 1.5, 1.5); }
  }
}
function hydraSkull(kind, x, y, a, k = 1) { const c = hydraArt(kind); ctx.save(); ctx.translate(sn(x), sn(y)); ctx.rotate(a); if (k !== 1) ctx.scale(k, k); ctx.drawImage(c, -c.ox, -c.oy, c.width / 2, c.height / 2); ctx.restore(); }
function drawHydra(e, dead) {
  const X = sn(e.x), Y = sn(e.y), body = hydraArt('body'), tick = Math.floor(time * 4), A = e.ang || 0, heads = dead ? 3 : Math.max(1, e.hp), line = (n, f) => { const l = []; for (let k = 0; k <= n; k++) l.push(f(k / n)); return l; };
  const wet = (x, y) => WATERY.has(groundAt(x, y));
  for (let k = 0; k < 44; k++) {   // the water around it: dark, broken foam, oil when it is dead
    const a = k / 44 * TAU, h = Math.abs(Math.sin(k * 12.9 + tick * 0.7)) % 1, d = 1.02 + h * 0.3, x = X + Math.cos(a) * 20 * d, y = Y + 2 + Math.sin(a) * 16 * d; if (!wet(x, y)) continue;
    ctx.fillStyle = dead ? 'rgba(10,9,14,0.6)' : k % 3 ? 'rgba(6,14,18,0.5)' : 'rgba(170,206,204,0.42)'; ctx.fillRect(sn(x) - 1.5, sn(y), k % 3 ? 4 : 2 + (k & 1), k % 3 ? 2 : 1);
  }
  const back = A + Math.PI + Math.sin(time * 0.7 + X) * (dead ? 0 : 0.2);
  hydraTube(line(26, u => { const w = Math.sin(u * 6 - (dead ? 0 : time * 2.4)) * 5 * u; return [X + Math.cos(back) * (8 + 25 * u) - Math.sin(back) * w, Y + Math.sin(back) * (8 + 25 * u) + Math.cos(back) * w]; }), 2.5, 2, true);
  ctx.drawImage(body, X - body.ox, Y - body.oy, body.width / 2, body.height / 2);
  if (dead) { ctx.fillStyle = 'rgba(8,12,10,0.4)'; for (let k = 0; k < 90; k++) { const a = k * 2.4, r = Math.sqrt(k / 90); ctx.fillRect(sn(X + Math.cos(a) * r * 17), sn(Y + Math.sin(a) * r * 13), 2.5, 2.5); } ctx.fillStyle = '#0c0a0e'; for (let k = 0; k < 20; k++) ctx.fillRect(sn(X + Math.sin(k * 7) * 11), sn(Y + Math.cos(k * 5) * 8), 2, 1); }
  for (const h of [0, 2, 1]) {   // the middle one lies on top
    const S = !dead && e.st && e.st.k === h ? e.st : null, off = h - 1, sway = Math.sin(time * 1.5 + h * 2.1) * 0.2, a = S ? S.ang : A + off * (dead ? 1.35 : 0.95) + (dead ? off * 0.2 + 0.25 : sway), bx = X + Math.cos(A + off * 1.1) * 8, by = Y + Math.sin(A + off * 1.1) * 6 - 2, stump = h >= heads;
    if (stump) {   // no pressure: folded, the grab hangs, oil runs out of the hose
      const g = Math.min(1, (e.calm || 0) / 5), L_ = 10 + 7 * g, el = 7 * (off || 1) * (1 - 0.4 * g), pts = line(14, u => { const w = el * (1 - Math.abs(2 * u - 1)); return [bx + Math.cos(a) * L_ * u - Math.sin(a) * w, by + Math.sin(a) * L_ * u + Math.cos(a) * w]; }); hydraTube(pts, 9, 6, true);
      const [x, y] = pts[14]; hydraSkull('dead', x, y, a + 0.9 * (off || 1) * (1 - g), 0.9);
      if (Math.random() < 0.3) particles.push({ x: pts[7][0], y: pts[7][1], vx: rand(-40, 40), vy: rand(-40, 40), life: rand(0.15, 0.4), col: Math.random() < 0.3 ? '#ffd060' : '#0e0c10', size: 1 }); continue;
    }
    const ext = S ? Math.max(0.2, S.ext) : 0, wind = S && S.ph === 'wind' ? Math.min(1, S.t / 0.35) : 0, len = S && !wind ? 28 + (HY_REACH - 28) * ext : dead ? 27 + h * 4 : 28 - 9 * wind + Math.sin(time * 2 + h) * 2, hx = S && !wind ? X + Math.cos(a) * len : bx + Math.cos(a) * len, hy = S && !wind ? Y + Math.sin(a) * len : by + Math.sin(a) * len;
    const amp = (dead ? 5 : 6 + 5 * wind) * (S && !wind ? 1 - ext * 0.9 : 1), sd = off || 1, c = Math.cos(a), s = Math.sin(a), n = Math.ceil(Math.hypot(hx - bx, hy - by) / 1.1) + 4;
    const pts = line(n, u => { const w = (1 - Math.abs(2 * u - 1)) * amp * 1.5 * sd;   /* two straight booms and an elbow */ return [bx + (hx - bx) * u - s * w, by + (hy - by) * u + c * w]; });
    hydraTube(pts, 10, 6.5, dead);
    const q = pts[n - 3], face = dead ? Math.atan2(hy - q[1], hx - q[0]) + off * 0.5 : S ? a : a + angDiff(a, A) * 0.55; hydraSkull(dead ? 'dead' : S && (S.ph === 'bite' || wind > 0.35 || S.ph === 'rest' && S.t < 0.06) ? 'open' : 'shut', hx, hy, face, dead ? 0.95 : 1 + 0.12 * wind);
    if (S && S.ph === 'bite' && Math.random() < 0.7) particles.push({ x: hx, y: hy, vx: c * rand(20, 80) + rand(-30, 30), vy: s * rand(20, 80) + rand(-30, 30), life: rand(0.1, 0.3), col: 'rgba(190,220,210,0.7)', size: 1 });
  }
}
function drawLurker(e) {   // only ripples, two goggles and a snorkel, now and then
  const X = sn(e.x), Y = sn(e.y), k = (time * 0.6 + e.seed) % 2.4, mud = groundAt(e.x, e.y) === 's';
  if (k < 1.1) { ctx.fillStyle = mud ? 'rgba(110,120,70,0.5)' : 'rgba(150,190,200,0.4)'; const r = 3 + k * 7; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + e.seed; ctx.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * 0.6), 2, 1); } }
  if (Math.sin(time * 0.9 + e.seed * 3) > 0.1) { ctx.fillStyle = '#0a1210'; ctx.fillRect(X - 3, Y - 1, 7, 3); ctx.fillStyle = e.kind === 'zabac' ? '#d8c840' : '#b8d0c0'; ctx.fillRect(X - 2, Y, 1.5, 1); ctx.fillRect(X + 1.5, Y, 1.5, 1); ctx.fillStyle = '#15191a'; ctx.fillRect(X + 4, Y - 4, 1.5, 5); ctx.fillStyle = '#d86a20'; ctx.fillRect(X + 4, Y - 4, 1.5, 1); }
}
function drawSink(a) {   // the mire closes over him
  const r = 8 - 6 * a.sink; for (let k = 0; k < 30; k++) { const an = k / 30 * TAU, rr = r + 1 + (k * 7 % 4); ctx.fillStyle = ['#2c2f1c', '#363a22', '#24281a'][k % 3]; ctx.fillRect(Math.round(a.x + Math.cos(an) * rr) - 1, Math.round(a.y + Math.sin(an) * rr) - 1, 3, 3); }
}
function drawSunk(c) {   // mud closing over a body, block by block, only where there is mire
  const X = Math.floor(c.x / 2) * 2, Y = Math.floor(c.y / 2) * 2;
  for (let j = -18; j <= 18; j += 2) for (let i = -18; i <= 18; i += 2) {
    const x = X + i, y = Y + j, d = Math.hypot(i, j) / 18, h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    if (d > 1 || h * 0.75 + (1 - d) * 0.25 > c.sink * 1.05 || groundAt(x, y) !== 's') continue;
    ctx.fillStyle = h < 0.3 ? '#2c2f1c' : h < 0.6 ? '#24281a' : '#363a22'; ctx.fillRect(x, y, 2, 2);
  }
}
function drawShield(a) { if (a.down > 0) return; ctx.save(); ctx.translate(sn(a.x), sn(a.y)); ctx.rotate(a.ang + (a.stun > 0 ? 0.8 : 0)); ctx.fillStyle = '#0c0e10'; ctx.fillRect(7, -9, 3, 18); ctx.fillStyle = '#5a6a74'; ctx.fillRect(7.5, -8.5, 2, 17); ctx.fillStyle = '#a8c0cc'; ctx.fillRect(8, -3, 1, 6); ctx.restore(); }

// ---------------------------------------------------------------- the captain: a man in an armoured diving suit, on the hoses of his reactor
// While the cooling pumps run, almost nothing hurts him. Every broken pump drops him to his knees for a few seconds.
const pumpsLeft = () => liveProps.filter(p => (p.type === 'pump' || p.type === 'feeder') && !p.broken).length;
const theBoss = () => enemies.find(e => e.boss && e.alive && !e.yield);
// what one blow of the hero does to a boss: heavy ones are slow, light ones are quick, so all of them kill in about the same time
const BOSS_BLOW = { none: 2, shank: 2.3, knife: 3, cleaver: 3.4, baton: 3.8, wrench: 3.8, torch: 4, pipe: 4.4, bat: 4.6, axe: 5.2, scalpel: 2.6, saw: 4.2, shovel: 4.8 };
let blowW = null;   // the weapon that is landing right now
// Nobody has to fight a boss with empty hands for long: when the hero has no loaded gun, and none lies near,
// one of the boss's men comes in with a full magazine. The gun has to be taken from him.
const BOSS_HELP = { nacelnik: ['omon', 'aksu'], kentaur: ['bratok', 'aksu'], kapetan: ['mornar', 'ak74'], robokop: ['cuvar', 'aksu'], majka: ['vohra', 'aksu'], glavvrac: ['obezb', 'aksu'], profesor: ['obezb', 'aksu'], masinist: ['transpol', 'aksu'] };
// what one bullet does to a boss; and how much gets through while he is not open (blades keep their own numbers)
const BOSS_SHOT = { shotgun: 0.6, tt: 0.95, aksu: 0.95, ak47: 1.2, ak74: 1.1, pkm: 1.1, rifle: 4, crossbow: 4, harpoon: 5 };
const CHIEF_AK = 18, AKS = new Set(['aksu', 'ak47', 'ak74']);   // hits: he rolls, so with a few misses 29 rounds of any AK are enough for the major of level 1, from any side, on both difficulties
const shotDmg = w => BOSS_SHOT[w] || 0.75;
function shotSoft(e, ang) { return e.groggy > 0 ? (DUEL.has(e.kind) ? ez(0.8, 0.7) : 1) : e.kind === 'nacelnik' ? (front(e, ang) ? 0.3 : 0.4) : e.kind === 'robokop' ? (front(e, ang) ? 0.36 : 0.55) : DUEL.has(e.kind) ? ez(0.36, 0.32) : pumpsLeft() ? 0.45 : 0.85; }
// The guns to kill him with are on the level from the start: armed men are added round the boss until what they carry
// is several times what he can take. Counts only guns near him, and more than needed, since the men shoot too.
const BOSS_CREW = {
  nacelnik: [['omon', 'ak74'], ['omon', 'aksu']], kentaur: [['vet', 'ak47'], ['bratok', 'aksu']], kapetan: [['mornar', 'ak74'], ['mornar', 'pkm']],
  robokop: [['omon', 'ak74'], ['cuvar', 'aksu']], majka: [['vohra', 'ak74'], ['vohra', 'pkm']],
  glavvrac: [['obezb', 'ak74'], ['obezb', 'aksu']], profesor: [['obezb', 'ak74'], ['obezb', 'aksu']], masinist: [['transpol', 'ak74'], ['transpol', 'aksu']],
};
// Whoever serves the boss is on his side, whatever his own faction. Only these would really go for him:
const REBELS = { nacelnik: /^(thug|kozhan|vet|bratok)$/, kentaur: /^omon$/, robokop: /^zatvorenik$/, profesor: /^(krojeni|trzaj)$/ };
const gangWaits = () => !!L.mob && (!L.mob.st || L.mob.st === 'wait');
const mates = (a, b) => (a.kind === 'lisac') !== (b.kind === 'lisac') ? gangWaits() : a.faction === b.faction || !!(a.bossMan && b.bossMan) || a.kind === 'ranjenik' || b.kind === 'ranjenik';   // the major came for the hero alone
const sideMan = m => { m.bossMan = true; return m; };
const BOSS_SUPPLY = 4.5;
const gunPower = e => { const w = WEAP[e.weapon]; return w && w.gun ? w.mag * w.pellets * shotDmg(e.weapon) : 0; };
function armBoss(b, reach) {
  const M = enemies.find(e => e.boss), crew = M && BOSS_CREW[M.kind]; if (!crew) return;
  for (const e of enemies) if (!REBELS[M.kind] || !REBELS[M.kind].test(e.kind)) sideMan(e);
  const near = o => dist(o.x, o.y, M.x, M.y) < 22 * T; let have = 0; for (const e of enemies) if (!e.boss && !e.aqua && near(e)) have += gunPower(e);
  const spots = []; for (let i = 0; i < reach.length; i++) {
    if (!reach[i]) continue; const x = i % mw * T + 8, y = (i / mw | 0) * T + 8, d = dist(x, y, M.x, M.y);
    if (d < 5.5 * T || d > 18 * T || 'Wws'.includes(map[i / mw | 0][i % mw]) || dist(x, y, b.start.x, b.start.y) < 11 * T || hitsWall(x, y, 6) || (b.gates || []).some(g => g.boss && x > g.x * T)) continue; spots.push({ x, y });
  }
  for (let k = 0; (k < 3 || have < M.maxHp * (BOSS_SUPPLY + (M.kind === 'glavvrac' || M.kind === 'profesor' ? 2 : 0))) && k < 12 && spots.length; k++) {
    let best = null, bd = -1; for (let q = 0; q < 14; q++) { const s = spots[Math.random() * spots.length | 0]; let d = 1e9; for (const e of enemies) d = Math.min(d, dist(e.x, e.y, s.x, s.y)); if (d > bd) { bd = d; best = s; } }   // spread out
    const [kind, weapon] = crew[k % crew.length], m = mkEnemy({ kind, weapon, x: best.x, y: best.y }); m.ammo = WEAP[weapon].mag; m.loyal = true; enemies.push(sideMan(m)); have += gunPower(m);
  }
}
function bossHelp(dt) {
  const b = theBoss(), p = player; if (!b || b.state === 'idle' || b.dyingT !== undefined || !p.alive || !BOSS_HELP[b.kind]) return;
  const near = o => dist(o.x, o.y, p.x, p.y) < 220, gun = (w, n) => WEAP[w] && WEAP[w].gun && n > 0;
  if (gun(p.weapon, p.ammo) || items.some(i => gun(i.type, i.ammo - 3) && near(i) && flow && flow[Math.floor(i.x / T) + Math.floor(i.y / T) * mw] >= 0)) return;
  if (enemies.some(e => e.alive && !e.boss && !hidden(e) && e.weapon && WEAP[e.weapon].gun && near(e))) dt *= 0.35;   // there is a gun to take, but he may be out of reach
  b.helpT = (b.helpT === undefined ? ez(5, 3) : b.helpT) - dt; if (b.helpT > 0 || enemies.filter(e => e.alive && e.help).length > 1) return;
  const far = (L.vents || []).filter(v => !solid(v.x, v.y) && dist(v.x * T + 8, v.y * T + 8, p.x, p.y) > 95).sort((a, c) => dist(a.x * T, a.y * T, p.x, p.y) - dist(c.x * T, c.y * T, p.x, p.y));
  const v = far.find(q => !los(q.x * T + 8, q.y * T + 8, p.x, p.y)) || far[far.length - 1]; if (!v) return;
  b.helpT = ez(14, 8); const [kind, weapon] = BOSS_HELP[b.kind], m = mkEnemy({ kind, weapon, x: v.x * T + 8, y: v.y * T + 8 }); m.ammo = WEAP[weapon].mag; m.state = 'hunt'; m.help = m.loyal = true; enemies.push(sideMan(m)); AudioSys.sfx('shout');
}
// A boss who is being shot does not stand there: a few bullets bring him round, he throws himself out of the line and comes back at once.
// Only guns shorten his open moment; with a blade or bare hands all of it can be used.
const underFire = (e, t = 0.5) => time - (e.shotT === undefined ? -99 : e.shotT) < t;
function shotSore(e, dmg, ang) { e.sore = (e.sore || 0) + dmg; e.shotT = time; e.shotA = ang; }
function shakeOff(e, k) {   // k = how much of him one open moment may cost
  if (!(e.groggy > 0)) { e.sore = 0; return false; } if (e.sore < e.maxHp * k) return false;
  e.sore = 0; e.groggy = 0; e.loading = false; e.cd = 0; e.rollCd = 0; AudioSys.sfx(e.kind === 'kentaur' ? 'neigh' : e.kind === 'majka' ? 'rev' : 'shout'); return true;
}
function rollStart(e) {   // to the side of the bullets, behind something if there is something
  let best = null, bs = 0; for (const s of [-1, 1]) for (const q of [1.57, 1.1]) {
    const a = e.shotA + s * q; let go = 0; while (go < 52 && !hitsWall(e.x + Math.cos(a) * (go + 4), e.y + Math.sin(a) * (go + 4), e.r)) go += 4;
    const v = go < 16 ? 0 : go + rand(0, 14) + (los(e.x + Math.cos(a) * go, e.y + Math.sin(a) * go, player.x, player.y) ? 0 : 14); if (v > bs) { bs = v; best = a; } }
  if (best === null) return false; e.rollCd = ez(1.5, 2.6); e.bs = { k: 'roll', t: 0, n: 0, ang: best }; AudioSys.sfx('swing'); return true;
}
function rollStep(e, B, dt) { const v = 205 * dt; e.hop = 0.1 * Math.sin(Math.min(1, B.t / 0.26) * Math.PI); if (B.t > 0.26 || !tryMove(e, B.ang, v)) { e.bs = null; e.hop = 0; e.cd = 0; } else e.walk += v * 0.16; }
function bossHit(e, dmg, ang, byPlayer, shot) {
  if (e.yield) { if (byPlayer && e.yield.open) { chief = 'dead'; e.dying = true; for (let k = 0; k < 2; k++) gore(e.x, e.y, k * 1.3, 1.4); kill(e, ang, shot ? 'gun' : 'melee', true); } return; }
  if (shot) dmg = shotDmg(shot) * shotSoft(e, ang) * (byPlayer ? 1 : 0.25), (byPlayer || e.tgt && e.tgt !== player) && shotSore(e, dmg, ang); else if (DUEL.has(e.kind)) dmg *= duelSoft(e, ang, dmg) * (byPlayer ? 1 : 0.25); else if (e.groggy > 0) dmg *= 1; else dmg *= pumpsLeft() ? 0.12 : 0.6;
  if (byPlayer && e.kind === 'nacelnik' && AKS.has(shot)) dmg = Math.max(dmg, e.maxHp / CHIEF_AK + 1e-6);
  e.hp -= dmg; e.blood = Math.min(4, 4 * (1 - e.hp / e.maxHp)); if (e.state === 'idle') e.state = 'hunt';
  if (dmg >= 0.5) { bloodSplat(e.x + rand(-6, 6), e.y + rand(-6, 6), ang, 0.4); if (Math.random() < 0.3) gibs(e.x, e.y, ang, 2); } else particles.push({ x: e.x - Math.cos(ang) * 9, y: e.y - Math.sin(ang) * 9, vx: -Math.cos(ang) * 60 + rand(-50, 50), vy: -Math.sin(ang) * 60 + rand(-50, 50), life: 0.15, col: '#ffe080', size: 1 });
  AudioSys.sfx(dmg >= 0.5 ? 'stab' : 'thud');
  if (e.hp <= 0 && e.alive && e.kind === 'nacelnik') { giveUp(e, ang); return; }
  if (e.hp <= 0 && e.alive) { e.dying = true; if (e.kind === 'profesor') globs = []; AudioSys.sfx(e.kind === 'kentaur' ? 'neigh' : 'shout'); for (let k = 0; k < (e.kind === 'kentaur' ? 5 : 2); k++) gore(e.x, e.y, k * 1.3, 2); kill(e, ang, 'boom', byPlayer); score += 5000; shake = 10; }
}
function breakPump(x, y) {
  const b = theBoss(); AudioSys.sfx('steam'); AudioSys.sfx('boom'); shake = Math.max(shake, 7); makeNoise(x, y, 300);
  for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, v = rand(30, 160); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.3, 0.9), col: L.mother ? ['#ffb030', '#e04810', '#1a1614'][k % 3] : 'rgba(225,234,240,0.7)', size: 2 }); }
  if (b && b.dyingT === undefined) { b.groggy = b.kind === 'majka' ? 4.6 : 4; for (const h of hazards) if (h.hold && h.ph === 'warn') { h.ph = 'off'; h.k = 99; } b.bs = null; b.hop = 0; b.cd = 1; b.state = 'hunt'; AudioSys.sfx(b.kind === 'majka' ? 'roar' : 'shout'); }
}
const VENT_R = 42;
function bossAI(e, dt) {
  const p = player; e.stun = 0; e.down = 0; e.hop = 0;
  if (e.state === 'idle') { e.ang = turnTo(e.ang, e.look, dt); if (p.alive && phaseTimer > 1.2 && dist(e.x, e.y, p.x, p.y) < 150 && los(e.x, e.y, p.x, p.y)) { e.state = 'hunt'; e.cd = 1.2; AudioSys.sfx('shout'); shake = 5; } return; }
  if (!p.alive) return;
  const hot = underFire(e); e.rollCd = (e.rollCd || 0) - dt; if (shakeOff(e, ez(0.12, 0.17))) e.wake = true;
  if (e.groggy > 0) { e.groggy -= dt; e.ang += Math.sin(time * 9) * 0.02; if (Math.random() < 0.4) particles.push({ x: e.x + rand(-9, 9), y: e.y + rand(-9, 9), vx: 0, vy: -20, life: 0.5, col: 'rgba(220,230,236,0.6)', size: 2 }); return; }
  const enraged = !pumpsLeft(), d = dist(e.x, e.y, p.x, p.y), toP = Math.atan2(p.y - e.y, p.x - e.x), B = e.bs, sees = los(e.x, e.y, p.x, p.y);
  const stage = e.hp < e.maxHp * 0.33 ? 2 : e.hp < e.maxHp * 0.66 ? 1 : 0;
  if (stage > (e.stage || 0)) { e.stage = stage; AudioSys.sfx('shout'); for (const v of (L.vents || []).slice().sort((a, b) => dist(b.x * T, b.y * T, p.x, p.y) - dist(a.x * T, a.y * T, p.x, p.y)).slice(0, 1 + stage)) { const m = mkEnemy({ kind: stage === 2 ? 'mutant' : 'zabac', x: v.x * T + 8, y: v.y * T + 8 }); m.state = 'hunt'; enemies.push(sideMan(m)); splash(m.x, m.y, '#4a7078'); }
    const v = (L.vents || [])[randi(0, 3)]; if (v) { const m = mkEnemy({ kind: 'mornar', x: v.x * T + 8, y: v.y * T + 8, weapon: stage === 2 ? 'ak74' : 'aksu' }); m.state = 'hunt'; enemies.push(sideMan(m)); splash(m.x, m.y, '#4a7078'); } }   // one of his crew brings a rifle
  if (!B) {
    e.ang = turnTo(e.ang, toP, dt * 3.5);
    if (hot) e.cd -= dt * 1.5; const haste = underFire(e, 3) ? 1.4 : 1; if (!sees) followFlow(e, (enraged ? 60 : 44) * haste * dt); else if (d > 46) stepToward(e, p.x, p.y, (enraged ? 56 : 38) * haste * dt); else if (!tryMove(e, toP + 1.5 * (e.flank || 1), 34 * dt)) e.flank = -(e.flank || 1); else e.walk += dt * 5;
    if (d < 21 && e.cd < 0.9) e.bs = { k: 'grab', t: 0 };
    else if (e.cd <= 0 && sees) { const l = d < 74 ? ['vent', 'volley', 'vent', 'spit'] : ['volley', 'spit', 'volley']; let k = l[Math.random() * l.length | 0]; if (k === e.lastk) k = l[Math.random() * l.length | 0]; if (e.wake) { k = d < 74 ? 'vent' : 'volley'; e.wake = false; } e.lastk = k; e.bs = { k, t: 0, ang: toP, n: 0 }; if (k === 'vent') AudioSys.sfx('steam'); }
    return;
  }
  B.t += dt; const done = cd => { e.bs = null; e.cd = cd * (enraged ? 0.6 : 1); };
  if (B.k === 'grab') { e.ang = turnTo(e.ang, toP, dt * 4); if (B.t > 0.38) { e.atk = 'over'; e.atkT = 0.17; e.atkW = 0; AudioSys.sfx('swing'); if (d < 23 && Math.abs(angDiff(e.ang, toP)) < 1.1) killPlayer(e.ang); done(0.9); } }
  else if (B.k === 'volley') {
    // one harpoon at a time: he aims, shoots, puts in the next one
    const N = (enraged ? 3 : 2) + (e.stage ? 1 : 0), at = 0.68 + B.n * 0.62; if (B.t < at - 0.14) { B.ang = turnTo(B.ang, toP, dt * 4); e.ang = B.ang; }
    if (B.n < N && B.t > at) { B.n++; fireBullet(e, B.ang, false, WEAP.harpoon, null, {}); AudioSys.sfx('harpoon'); e.flash = 0.05; } if (B.n >= N && B.t > at) { AudioSys.sfx('click'); if (enraged) { e.bs = null; e.cd = 0.5; e.groggy = ez(1.5, 1.8); } else done(1.1); }
  } else if (B.k === 'vent') {   // opens the valves of the suit: he stands still and scalds everything within three steps, then the tank is empty
    const wd = ez(0.95, 1.15), R = VENT_R; if (B.t < wd) { e.hop = -0.05 * (B.t / wd); e.ang += Math.sin(time * 40) * 0.02; for (let k = 0; k < 3; k++) { const a = Math.random() * TAU, q = R * Math.sqrt(Math.random()), x = e.x + Math.cos(a) * q, y = e.y + Math.sin(a) * q; if (los(e.x, e.y, x, y)) particles.push({ x, y, vx: 0, vy: rand(-12, -4), life: rand(0.2, 0.4), col: 'rgba(214,224,230,0.4)', size: 1 }); } }
    else {
      if (!B.n) { B.n = 1; shake = 5; AudioSys.sfx('steam'); AudioSys.sfx('steam'); }
      for (let k = 0; k < 16; k++) { const a = Math.random() * TAU, v = rand(60, 210); particles.push({ x: e.x + Math.cos(a) * 7, y: e.y + Math.sin(a) * 7, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.12, 0.34), col: ['rgba(236,240,244,0.75)', 'rgba(200,208,214,0.6)', 'rgba(170,180,188,0.5)'][k % 3], size: 2 + (k & 1) }); }
      const wet = o => o.alive && dist(e.x, e.y, o.x, o.y) < R && los(e.x, e.y, o.x, o.y); if (B.t < wd + 0.6) { if (wet(p)) killPlayer(toP, 'steam'); for (const o of enemies) if (o !== e && !o.boss && !hidden(o) && wet(o)) kill(o, Math.atan2(o.y - e.y, o.x - e.x), 'steam', false); }
      else { e.bs = null; e.hop = 0; e.cd = 0.9; e.groggy = ez(1.7, 2); }
    }
  } else if (B.k === 'spit') {
    e.ang = turnTo(e.ang, toP, dt * 4);
    if (B.t > 0.45 + B.n * 0.22 && B.n < (enraged ? 4 : 3)) { B.n++; const lead = B.n === 1 ? 0 : 26, a = Math.random() * TAU; const x1 = p.x + Math.cos(a) * lead, y1 = p.y + Math.sin(a) * lead; if (!isWall(Math.floor(x1 / T), Math.floor(y1 / T))) lob(e, e.x, e.y, x1, y1, 0.75); AudioSys.sfx('swing'); }
    if (B.t > 1.5) done(1.3);
  }
}
function drawBossBar() {
  const b = theBoss(); if (!b || b.state === 'idle') return;
  const w = 150, x = W / 2 - w / 2, k = Math.max(0, b.hp / b.maxHp); ctx.fillStyle = '#0a0607'; ctx.fillRect(x - 1, 27, w + 2, 5); ctx.fillStyle = '#3a0c0c'; ctx.fillRect(x, 28, w, 3); ctx.fillStyle = b.groggy > 0 ? '#e83828' : '#9a1414'; ctx.fillRect(x, 28, Math.round(w * k), 3);
  if (!DUEL.has(b.kind)) for (let i = 0; i < 4; i++) { ctx.fillStyle = i < pumpsLeft() ? '#7ad0e8' : '#1e2a30'; ctx.fillRect(W / 2 - 13 + i * 7, 33, 5, 2); }
}

// ---------------------------------------------------------------- the big fights: police chief (level 1), racketeer on a horse (Pijaca), OMON man in steel plates (Korovniki)
// They all follow one rule: he shows what is coming, the hero steps aside, and for a moment the boss is open.
const DUEL = new Set(['ranjenik', 'nacelnik', 'kentaur', 'robokop', 'glavvrac', 'profesor', 'masinist']);
const THROWN = { speed: 660, life: 0.9, col: '#e4ecee', pen: 0 };   // a scalpel through the air
const front = (e, ang) => Math.abs(angDiff(e.ang, ang + Math.PI)) < 1.15;   // the blow comes from where he looks
function duelSoft(e, ang, dmg) { return e.groggy > 0 ? (dmg === 1 ? 0.6 : 1) : e.kind === 'nacelnik' ? (front(e, ang) ? 0.35 : 0.8) : e.kind === 'robokop' ? (front(e, ang) ? 0.12 : 0.6) : 0.55; }
function duelOpen(e, t) { e.groggy = Math.max(e.groggy || 0, t * ez(1, 1.25)); e.openT = 0; e.bs = null; e.cd = 0.5; }
function duelCall(e, kinds) {   // help comes through the farthest door
  const v = (L.vents || []).slice().sort((a, b) => dist(b.x * T, b.y * T, player.x, player.y) - dist(a.x * T, a.y * T, player.x, player.y));
  kinds.forEach((kind, k) => { const q = v[k % Math.max(1, v.length)]; if (!q) return; const m = mkEnemy({ kind, x: q.x * T + 8, y: q.y * T + 8 }); m.state = 'hunt'; enemies.push(sideMan(m)); });
}
// He fights whoever hurts him, not only the hero: a man of the other side who shot or cut him becomes his target,
// above all when the hero is out of sight. While an attack runs he keeps to the one he began it with.
function angered(b, o) { if (o.boss || o.vip || o.kind === undefined || mates(o, b)) return; b.foeBy = o; b.foeT = time; }
function duelTarget(e) {
  const p = player, o = e.foeBy; if (e.bs) return e.tgt || p;
  if (!o || !o.alive || time - e.foeT > 6 || hidden(o)) return (e.tgt = p);
  if (e.tgt === o && time < e.tgtT) return o; if (e.tgt === p && time < e.tgtT && los(e.x, e.y, p.x, p.y)) return p;
  const dP = los(e.x, e.y, p.x, p.y) ? dist(e.x, e.y, p.x, p.y) : 1e9, dO = dist(e.x, e.y, o.x, o.y) * (los(e.x, e.y, o.x, o.y) ? 1 : 2);
  e.tgtT = time + 1.6; return (e.tgt = dP === 1e9 || dO < dP * rand(0.6, 1.4) ? o : p);
}
function bossCut(e, o, ang) { if (o === player) killPlayer(ang); else if (mates(e, o)) knockDown(o, ang); else { atkNow = null; kill(o, ang, 'melee', false); } }   // his own men only fall over
function foeWalk(e, o, v) {   // the way to a man he cannot see
  if (!e.way || time > e.wayT || !e.way.length) { e.way = findPath(e, o.x, o.y) || []; e.wayT = time + 0.6; } if (!e.way.length) return followFlow(e, v);
  const i = e.way[0], x = i % mw * T + 8, y = (i / mw | 0) * T + 8; if (dist(e.x, e.y, x, y) < 5) e.way.shift(); e.ang = turnTo(e.ang, Math.atan2(y - e.y, x - e.x), 0.2); stepToward(e, x, y, v);
}
function duelDash(e, B, dt, v, R) {   // straight ahead until something solid stops him
  const n = Math.ceil(v * dt / 2.5), st = v * dt / n, c = Math.cos(B.ang), s = Math.sin(B.ang);
  for (let k = 0; k < n; k++) {
    if (hitsWall(e.x + c * st, e.y + s * st, e.r)) { const hx = e.x + c * (e.r + 5), hy = e.y + s * (e.r + 5), pr = propAt(hx, hy); if (pr) propHit(pr, hx, hy, B.ang + Math.PI, true); shake = 9; AudioSys.sfx('thud'); AudioSys.sfx('boom'); for (let q = 0; q < 26; q++) particles.push({ x: hx, y: hy, vx: -c * rand(10, 120) + rand(-70, 70), vy: -s * rand(10, 120) + rand(-70, 70), life: rand(0.15, 0.5), col: ['#b8b0a4', '#8a8278', '#5a5450'][q % 3], size: 1 + (q & 1) }); return 'wall'; }
    e.x += c * st; e.y += s * st; e.walk += st * 0.12; B.go = (B.go || 0) + st; B.hit ||= new Set();
    for (const o of [player, ...enemies, ...npcs]) { if (o === e || !o.alive || o.vip || o.caged || B.hit.has(o) || dist(e.x + c * 4, e.y + s * 4, o.x, o.y) > R + o.r) continue; B.hit.add(o); if (o.human !== undefined) killNpc(o, B.ang, false); else if (!o.boss && !hidden(o)) bossCut(e, o, B.ang); }
  }
  if (Math.random() < 0.8) particles.push({ x: e.x - c * 10 + rand(-6, 6), y: e.y - s * 10 + rand(-6, 6), vx: rand(-20, 20), vy: rand(-20, 20), life: rand(0.2, 0.5), col: 'rgba(150,140,125,0.45)', size: 2 });
  return B.go > B.len ? 'end' : '';
}
function duelStomp(e, x, y, R) {
  shake = 8; AudioSys.sfx('boom'); AudioSys.sfx('thud'); makeNoise(x, y, 160);
  for (let k = 0; k < 34; k++) { const a = Math.random() * TAU, v = rand(50, 170); particles.push({ x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: R / 200 + rand(0, 0.12), col: ['#8a8278', '#5a5450', '#c8c0b0'][k % 3], size: 1 + (k & 1) }); }
  const hit = o => o.alive && dist(x, y, o.x, o.y) < R && los(e.x, e.y, o.x, o.y); if (hit(player)) killPlayer(Math.atan2(player.y - y, player.x - x));
  for (const o of enemies) if (o !== e && !o.boss && !hidden(o) && hit(o)) bossCut(e, o, Math.atan2(o.y - y, o.x - x));
}
// how far from the hero they want to be: a man with a gun does not run into a knife
const KEEP = { ranjenik: [38, 92], nacelnik: [50, 96], glavvrac: [46, 96], profesor: [42, 84], robokop: [0, 40], masinist: [38, 80] };
function bossWalk(e, p, d, toP, v, dt) {
  const [near, far] = KEEP[e.kind]; e.flank = e.flank || 1; if (Math.random() < dt * 0.35) e.flank = -e.flank;
  if (d > far) { stepToward(e, p.x, p.y, v); return; } if (!near) return;
  if (tryMove(e, toP + (d < near ? 2.5 : 1.57) * e.flank, v * (d < near ? 1 : 0.75))) e.walk += v * 0.14; else e.flank = -e.flank;
}
function duelAI(e, dt) {
  if (e.yield) { yieldAI(e, dt); return; }
  const p = duelTarget(e), kind = e.kind, horse = kind === 'kentaur', voice = horse ? 'neigh' : 'shout'; e.stun = e.down = 0; e.hop = 0; e.zapCd = (e.zapCd || 0) - dt; e.openT = (e.openT || 0) + dt;
  if (kind === 'kentaur') { e.hx = e.x - Math.cos(e.ang) * 28; e.hy = e.y - Math.sin(e.ang) * 28; }
  if (e.state === 'idle') { e.ang = turnTo(e.ang, e.look, dt); if (player.alive && !player.tied && phaseTimer > 1.2 && dist(e.x, e.y, player.x, player.y) < 165 && los(e.x, e.y, player.x, player.y)) { e.state = 'hunt'; e.cd = ez(1, 1.4); AudioSys.sfx(voice); shake = 3; if (kind === 'profesor') say(e, 'GOOD WORK AT THE FACTORY. NOW LIE DOWN.', 3.6); if (kind === 'ranjenik') say(e, chief === 'spared' ? 'YOU SHOULD HAVE FINISHED ME.' : 'YOU. LOOK WHAT YOU DID TO ME.', 3.2); } return; }
  if (!player.alive) return;
  if (kind === 'robokop' && e.zapCd <= 0) for (const h of hazards) if (h.t === 'arc' && h.ph === 'on' && h.set.has(Math.floor(e.x / T) + Math.floor(e.y / T) * mw)) {   // steel plates and a live floor
    e.zapCd = 9; duelOpen(e, 3.2); AudioSys.sfx('zap'); AudioSys.sfx('buzz'); shake = 6; bossHit(e, 5, Math.random() * TAU, true); if (!e.alive) return; break; }
  const lame = kind === 'ranjenik', steel = kind === 'robokop' || lame, hot = underFire(e); e.rollCd = (e.rollCd || 0) - dt; if (shakeOff(e, ez(0.12, 0.17))) { if (!steel) rollStart(e); }
  if (e.groggy > 0) {
    if (hot && !horse) tryMove(e, e.shotA, 16 * dt);   // staggers away from it
    e.groggy -= dt; if (Math.random() < 0.35) particles.push(kind === 'robokop' ? { x: e.x + Math.cos(e.ang) * 14 - Math.sin(e.ang) * 3 + rand(-2, 2), y: e.y + Math.sin(e.ang) * 14 + Math.cos(e.ang) * 3 + rand(-2, 2), vx: rand(-8, 8), vy: rand(-30, -12), life: rand(0.3, 0.7), col: 'rgba(210,214,216,0.55)', size: 2 } : { x: e.x + Math.cos(e.ang) * 11 + rand(-3, 3), y: e.y + Math.sin(e.ang) * 11 + rand(-3, 3), vx: Math.cos(e.ang) * 16 + rand(-6, 6), vy: Math.sin(e.ang) * 16 - 6, life: rand(0.25, 0.5), col: 'rgba(214,214,220,0.4)', size: 1 });
    if (e.groggy <= 0) { e.cd = 0.45; e.loading = false; AudioSys.sfx(horse ? 'neigh' : 'click'); } return;
  }
  const d = dist(e.x, e.y, p.x, p.y), toP = Math.atan2(p.y - e.y, p.x - e.x), sees = los(e.x, e.y, p.x, p.y), off = Math.abs(angDiff(e.ang, toP)), B = e.bs;
  const stage = e.hp < e.maxHp * 0.33 ? 2 : e.hp < e.maxHp * 0.66 ? 1 : 0, done = cd => { e.bs = null; e.cd = cd * ez(1, 1.25); };
  if (stage > (e.stage || 0)) { e.stage = stage; AudioSys.sfx(voice); if (kind === 'nacelnik') duelCall(e, stage === 2 ? ['cop', 'cop'] : ['cop']); else if (kind === 'kentaur') duelCall(e, ['folijas']); else if (kind === 'glavvrac') duelCall(e, stage === 2 ? ['sanitar', 'doktor'] : ['sanitar']); else if (kind === 'profesor') duelCall(e, stage === 2 ? ['trzaj'] : ['slepi']); else if (kind === 'masinist') duelCall(e, ['lozac']); }
  if (!B) {
    if (hot) { e.cd -= dt * 1.5; if (!steel && e.rollCd <= 0 && e.cd > 0.15 && rollStart(e)) return; }
    e.ang = turnTo(e.ang, toP, dt * (kind === 'robokop' ? 2.6 : 4)); const haste = underFire(e, 3) && (!sees || d > 90) ? (horse ? 1.8 : 1.45) : 1, v = haste * { ranjenik: 25 * (1 + 0.55 * Math.sin(time * 6)), nacelnik: 48, kentaur: 74, robokop: 32, glavvrac: 48, profesor: 38, masinist: 44 }[kind] * (1 + stage * 0.12) * dt, ox = e.x, oy = e.y;
    if (!sees) p === player ? followFlow(e, v) : foeWalk(e, p, v); else if (kind === 'kentaur' && d < 120) { const a = toP + (d < 74 ? 2 : 1.35) * (e.flank || 1); if (!tryMove(e, a, v)) e.flank = -(e.flank || 1); else e.walk += v * 0.12; } else if (horse) stepToward(e, p.x, p.y, v); else bossWalk(e, p, d, toP, v, dt);
    e.ang = turnTo(e.ang, toP, dt * 2); if (kind === 'robokop' && dist(ox, oy, e.x, e.y) > 0.05 && (e.stepT = (e.stepT || 0) + dt) > 0.62) { e.stepT = 0; AudioSys.sfx('clank'); }
    let k = null;
    if (horse && d < 52 && off > 2 && e.cd < 0.8) k = 'kick'; else if (d < (horse ? 34 : 24) && e.cd < 0.8) k = horse ? 'rear' : 'smash';
    else if (e.cd <= 0 && sees) { const l = lame ? ['pistol'] : kind === 'nacelnik' ? (d < 92 ? ['pistol', 'shot', 'shot'] : ['pistol']) : kind === 'kentaur' ? ['rideby', 'charge', 'rideby'] : kind === 'glavvrac' ? (d < 130 ? ['knives', 'ether', 'saw', 'knives'] : ['knives', 'ether']) : kind === 'profesor' ? (d < 78 ? ['spray', 'flasks', 'spray'] : ['flasks', 'flasks', 'spray']) : kind === 'masinist' ? ['flare', 'brake', 'flare', 'arc'] : d < 150 && hot && Math.abs(angDiff(e.ang, e.shotA + Math.PI)) > 1.2 ? ['nades'] : stage && d < 150 ? ['burst', 'nades', 'burst'] : ['burst']; k = pick(Math.random, l); if (k === e.lastk && l.length > 1) k = pick(Math.random, l); e.lastk = k; }
    if (k) { e.bs = { k, t: 0, n: 0, ang: k === 'kick' ? e.ang : toP, len: Math.max(110, d + 70) }; AudioSys.sfx(k === 'saw' ? 'rev' : k === 'pistol' || k === 'burst' || k === 'flare' || k === 'ether' || k === 'shot' || k === 'nades' || k === 'knives' || k === 'flasks' ? 'click' : k === 'brake' ? 'brake' : k === 'arc' ? 'lever' : horse ? 'neigh' : k === 'charge' ? 'shout' : 'swing'); }
    return;
  }
  B.t += dt; const aim = r => { B.ang = turnTo(B.ang, toP, dt * r); e.ang = turnTo(e.ang, B.ang, dt * 12); };
  if (B.k === 'roll') rollStep(e, B, dt);
  else if (B.k === 'charge') {   // only the horse gallops; the wall is the only thing that stops it
    const wind = ez(0.62, 0.8); if (B.t < wind) { if (B.t < wind - 0.16) aim(5); else e.ang = turnTo(e.ang, B.ang, dt * 14); B.w = B.t / wind; return; }
    if (B.w !== 1) { B.w = 1; if (horse) AudioSys.sfx('neigh'); } e.ang = B.ang; const r = duelDash(e, B, dt, 270 + stage * 14, 12);
    if (r === 'wall') duelOpen(e, horse ? 2.3 : 2.7); else if (r === 'end') { if (horse && B.again === undefined && stage && sees) { e.bs = { k: 'charge', t: 0.15, n: 0, ang: B.ang, len: Math.max(110, d + 70), again: 1 }; } else duelOpen(e, horse ? 1.1 : 1.4); }
  } else if (B.k === 'smash') {   // the butt of the gun
    if (B.t < 0.32) aim(5); B.w = Math.min(1, B.t / ez(0.4, 0.55)); if (B.w >= 1) { const c = Math.cos(e.ang), s = Math.sin(e.ang); AudioSys.sfx('swing'); e.atk = 'over'; e.atkT = 0.17; e.atkW = 0; const at = o => dist(e.x, e.y, o.x, o.y) < 26 && Math.abs(angDiff(e.ang, Math.atan2(o.y - e.y, o.x - e.x))) < 1.15; if (at(player)) killPlayer(e.ang); for (const o of enemies) if (o !== e && o.alive && !o.boss && !hidden(o) && (mates(e, o) ? dist(o.x, o.y, e.x + c * 14, e.y + s * 14) < 14 : at(o))) bossCut(e, o, e.ang); e.lunge = 0.2; if (kind === 'robokop') done(0.8); else duelOpen(e, 0.8); }
  } else if (B.k === 'pistol') {   // a service pistol: single aimed rounds while he walks sideways, then the magazine has to be changed. The wounded one hangs on his drip stand and gasps
    const wd = ez(0.6, 0.8), N = lame ? 4 : 4 + stage, gap = lame ? 0.24 : ez(0.3, 0.36); if (B.t < wd) aim(5); else if (!lame && B.n < N && !tryMove(e, toP + 1.57 * (e.flank || 1), 30 * dt)) e.flank = -(e.flank || 1);
    if (B.t > wd + B.n * gap && B.n < N) { if (B.n) B.ang = turnTo(B.ang, toP, 0.35); e.ang = B.ang; B.n++; shoot(e, 'pm', B.ang + rand(-0.05, 0.05), false); }
    if (B.n >= N && B.t > wd + N * gap + 0.15) { if (!lame) { AudioSys.sfx('click'); e.loading = 'pm'; } duelOpen(e, lame ? 2.1 : 1.5); }
  } else if (B.k === 'shot') {   // both barrels, then he has to load
    if (B.t < 0.5) aim(6); if (B.t > ez(0.62, 0.8) + B.n * 0.42 && B.n < 2) { if (B.n) { B.ang = turnTo(B.ang, toP, 0.5); e.ang = B.ang; } B.n++; shoot(e, 'shotgun', B.ang, false); e.flash = 0.07; shake = Math.max(shake, 4); }
    if (B.n > 1 && B.t > ez(1.3, 1.5)) { AudioSys.sfx('click'); e.loading = 'shotgun'; duelOpen(e, 1.7); }
  } else if (B.k === 'rideby') {   // rides past at a canter and empties a Stechkin from the saddle, one round after another
    const wd = ez(0.55, 0.7), N = 6 + stage * 2; if (B.t < wd) { aim(4); B.dir = toP + 1.45 * (e.flank || 1); return; }
    B.ang = turnTo(B.ang, toP, dt * ez(2.6, 2)); const go = 150 * dt; if (!tryMove(e, B.dir, go)) { B.dir += 2.2 * (e.flank || 1); B.bump = (B.bump || 0) + 1; } else e.walk += go * 0.12; e.ang = turnTo(e.ang, B.dir, dt * 7);
    if (B.n < N && B.t > wd + 0.15 + B.n * 0.17) { B.n++; if (sees) shoot(e, 'aps', B.ang, false); }
    if (B.n >= N || B.bump > 30) { AudioSys.sfx('click'); e.flank = -(e.flank || 1); duelOpen(e, 1.3); }
  } else if (B.k === 'rear') {   // up on the hind legs, then down with everything he weighs
    B.w = Math.min(1, B.t / ez(0.5, 0.65)); e.hop = 0.16 * Math.sin(B.w * Math.PI * 0.75); if (B.t < 0.3) aim(6); if (B.w >= 1) { duelStomp(e, e.x + Math.cos(e.ang) * 10, e.y + Math.sin(e.ang) * 10, 34); duelOpen(e, 0.9); }
  } else if (B.k === 'kick') {
    B.w = Math.min(1, B.t / ez(0.3, 0.42)); if (B.w >= 1) { const x = e.x - Math.cos(e.ang) * 44, y = e.y - Math.sin(e.ang) * 44; AudioSys.sfx('swing'); AudioSys.sfx('thud'); for (const o of [player, ...enemies]) if (o.alive && !o.boss && !(o !== player && hidden(o)) && dist(x, y, o.x, o.y) < 17 && los(e.x, e.y, o.x, o.y)) bossCut(e, o, e.ang + Math.PI); e.lunge = -0.2; done(0.7); }
  } else if (B.k === 'knives') {   // scalpels from the tray, one after another, each aimed; then the tray is empty
    const N = 4 + stage, wd = ez(0.55, 0.7), gap = ez(0.34, 0.42); if (B.t < wd - 0.12) aim(6); else if (B.n < N) { B.ang = turnTo(B.ang, toP, dt * 2.4); e.ang = B.ang; } if (B.t > wd + B.n * gap && B.n < N) { B.n++; fireBullet(e, B.ang + rand(-0.03, 0.03), false, THROWN, null, {}); e.atk = 'slash'; e.atkT = 0.12; AudioSys.sfx('swing'); AudioSys.sfx('stab'); } if (B.t > wd + N * gap + 0.2) { AudioSys.sfx('clank'); duelOpen(e, 1.8); }
  } else if (B.k === 'ether') {   // a brown bottle of ether at the hero's feet
    if (B.t < 0.5) aim(5); else if (!B.n) { B.n = 1; lob(e, e.x, e.y, p.x, p.y, ez(0.8, 0.95), { ether: true }); AudioSys.sfx('swing'); } if (B.t > 1) { e.lastk = 'ether'; duelOpen(e, 0.8); }
  } else if (B.k === 'saw') {   // he comes with the running saw, no faster than a man walks; then the blade is stuck
    const wd = ez(0.7, 0.85); if (B.t < wd) { aim(4); B.w = B.t / wd; return; } B.w = 1; B.ang = turnTo(B.ang, toP, dt * ez(2.6, 2)); e.ang = B.ang; const v = (62 + stage * 5) * dt; if (tryMove(e, B.ang, v)) e.walk += v * 0.16; const c = Math.cos(B.ang), s = Math.sin(B.ang);
    if (Math.floor(B.t * 5) !== B.snd) { B.snd = Math.floor(B.t * 5); AudioSys.sfx('clank'); } if (Math.random() < 0.5) particles.push({ x: e.x + c * 15, y: e.y + s * 15, vx: c * 40 + rand(-50, 50), vy: s * 40 + rand(-50, 50), life: 0.14, col: '#ffe080', size: 1 });
    const cut = o => o.alive && dist(e.x, e.y, o.x, o.y) < 19 && Math.abs(angDiff(B.ang, Math.atan2(o.y - e.y, o.x - e.x))) < 0.8 && los(e.x, e.y, o.x, o.y); if (cut(player)) killPlayer(B.ang); for (const o of enemies) if (o !== e && !o.boss && o.down <= 0 && !hidden(o) && cut(o)) bossCut(e, o, B.ang);
    if (B.t > wd + 2.4) { AudioSys.sfx('clank'); duelOpen(e, 2.1); }
  } else if (B.k === 'flare') {   // the signal pistol of a railwayman: one burning cartridge, then he breaks it open and loads again
    const wd = ez(0.75, 0.95), N = 1 + (stage > 0); if (B.t < wd - 0.12) aim(5); if (B.n < N && B.t > wd + B.n * 0.75) { if (B.n) B.ang = toP; e.ang = B.ang; B.n++; const v = 235, c = Math.cos(B.ang), s = Math.sin(B.ang), out = opaqueAt(e.x + c * 9, e.y + s * 9) ? 0 : 9; flung.push({ type: 'flare', x: e.x + c * out, y: e.y + s * out, vx: c * v, vy: s * v, rot: 0, t: clamp((d + 24) / v, 0.4, 1.1), by: e }); e.flash = 0.05; AudioSys.sfx('shotgun', true); AudioSys.sfx('flame'); }
    if (B.n >= N && B.t > wd + (N - 1) * 0.75 + 0.35) { AudioSys.sfx('click'); e.loading = 'pm'; duelOpen(e, 1.7); }
  } else if (B.k === 'flasks') {   // glass flasks from the rack on his chest
    const N = 2 + stage; aim(4); if (B.t > 0.5 + B.n * 0.3 && B.n < N) { const r = B.n ? 34 : 0, a = Math.random() * TAU, x1 = p.x + Math.cos(a) * r, y1 = p.y + Math.sin(a) * r; if (!solidAt(x1, y1)) lob(e, e.x, e.y, x1, y1, ez(0.75, 0.95)); B.n++; AudioSys.sfx('swing'); } if (B.t > 1.2 + N * 0.3) duelOpen(e, 1.5);
  } else if (B.k === 'spray') {   // the sprayer from the disinfection room: a short cone, then the pump has to be worked up again
    const wd = ez(0.7, 0.9); if (B.t < wd) { aim(B.t < wd - 0.15 ? 6 : 1); return; } aim(ez(1.5, 1)); e.ang = B.ang; const c = Math.cos(B.ang), s = Math.sin(B.ang); if (!B.n) { B.n = 1; AudioSys.sfx('steam'); }
    for (let q = 0; q < 6; q++) { const a = B.ang + rand(-0.3, 0.3), v = rand(130, 270); particles.push({ x: e.x + c * 13, y: e.y + s * 13, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.12, 0.3), col: ['rgba(190,240,120,0.7)', 'rgba(140,200,80,0.6)', 'rgba(225,250,190,0.6)'][q % 3], size: 1 + (q & 1) }); }
    const wet = o => o.alive && dist(e.x, e.y, o.x, o.y) < 74 && Math.abs(angDiff(B.ang, Math.atan2(o.y - e.y, o.x - e.x))) < 0.34 && los(e.x, e.y, o.x, o.y); if (wet(player)) killPlayer(B.ang); for (const o of enemies) if (o !== e && !o.boss && (o.down <= 0 || !mates(e, o)) && !hidden(o) && wet(o)) bossCut(e, o, B.ang);
    if (B.t > wd + 1) duelOpen(e, 2.3);
  } else if (B.k === 'brake') {   // the emergency brake: he holds on to the rail, everybody else flies forward
    const wd = ez(0.95, 1.2); if (B.t < wd) return; if (!B.n) { B.n = 1; shake = 9; AudioSys.sfx('thud'); trainV *= 0.45; for (const o of enemies) if (o.alive && !o.boss && o.down <= 0 && !hidden(o) && o.kind !== 'krojeni') knockDown(o, 0); for (const i of items) { i.vx += 170; i.spin = 8; } }
    if (B.t < wd + 0.45) { const v = 190 * (1 - (B.t - wd) / 0.6) * dt; moveActor(player, v, 0); for (const o of enemies) if (o.alive && !o.boss) moveActor(o, v, 0); shake = Math.max(shake, 3); } else duelOpen(e, 1.7);
  } else if (B.k === 'arc') {   // he puts the traction current on the floor plates near the hero. His own boots are rubber
    if (!B.n) { B.n = 1; const pl = hazards.filter(h => h.t === 'arc' && h.hold).sort((a, b) => dist(a.cx, a.cy, p.x, p.y) - dist(b.cx, b.cy, p.x, p.y)); for (const h of pl.slice(0, 2 + stage)) { h.ph = 'warn'; h.k = h.warn * ez(1, 1.25); } } aim(3); if (B.t > ez(2.2, 2.5)) duelOpen(e, 1.7);
  } else if (B.k === 'nades') {
    if (B.t > 0.45 + B.n * 0.35 && B.n < 2) { const a = Math.random() * TAU, r = B.n ? 34 : 0; throwObj(e, 'grenade', p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, false); B.n++; AudioSys.sfx('clank'); } if (B.t > 1.5) done(0.9);
  } else {   // burst: a red line, then a long string of rounds that turns slower than a man runs; then the barrel glows and has to cool
    const wind = ez(0.75, 1), N = 14 + stage * 4; if (B.t < wind) { aim(B.t < wind - 0.2 ? 4 : 1); return; } aim(ez(0.85, 0.6) + stage * 0.12); e.ang = B.ang;
    if (B.t > wind + B.n * 0.075 && B.n < N) { B.n++; const o = B.ang + rand(-0.05, 0.05), c = Math.cos(B.ang), s = Math.sin(B.ang), n0 = bullets.length; fireBullet(e, o, false, WEAP.aps, null, {}); for (let k = n0; k < bullets.length; k++) { bullets[k].x = bullets[k].px = e.x + c * 10 - s * 3; bullets[k].y = bullets[k].py = e.y + s * 10 + c * 3; } e.flash = 0.05; tempLights.push({ x: e.x + c * 26, y: e.y + s * 26, r: 70, i: 1, ttl: 0.05 }); AudioSys.sfx('shot', true); shake = Math.max(shake, 1.5); makeNoise(e.x, e.y, 200); }
    if (B.n >= N) { AudioSys.sfx('steam'); duelOpen(e, 2.2); }
  }
}
// --- pictures: baked in half pixels, looking to the right; x forward, y to his right hand
const bigArt = {};
function bakeBig(key, w, h, ox, oy, paint) {
  if (bigArt[key]) return bigArt[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), G_ = new Array(w * h).fill(null), r = mkRng(key.length * 971 + key.charCodeAt(0));
  const put = (x, y, col) => { x = Math.round(x + ox); y = Math.round(y + oy); if (x >= 1 && y >= 1 && x < w - 1 && y < h - 1) G_[x + y * w] = col; };
  const el = (cx, cy, rx, ry, p = 2) => (x, y) => Math.abs((x - cx) / rx) ** p + Math.abs((y - cy) / ry) ** p <= 1;
  const seg = (x0, y0, x1, y1, a, b = a) => (x, y) => { const dx = x1 - x0, dy = y1 - y0; let t = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1); t = clamp(t, 0, 1); return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= a + (b - a) * t; };
  const shape = (ins, col, tex) => { const R = 70; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { if (!ins(x, y)) continue; let q = col; const rim = !ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1); if (rim) q = shade(col, -52); else if (!ins(x + 1, y - 3) || !ins(x + 3, y - 1)) q = shade(col, 30); else if (!ins(x - 1, y + 4) || !ins(x - 4, y + 1)) q = shade(col, -26); else if (r() < 0.07) q = shade(col, r() < 0.5 ? -10 : 10); if (tex && !rim) q = tex(x, y, q) || q; put(x, y, q); } };
  const box = (x, y, w2, h2, col) => { for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) put(x + i, y + j, h2 > 2 && j === 0 ? shade(col, 30) : h2 > 2 && j === h2 - 1 ? shade(col, -30) : col); };
  paint({ put, el, seg, shape, box, r }); const on = i => G_[i] !== null;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = x + y * w; if (on(i)) g.fillStyle = G_[i]; else if (on(i - 1) || on(i + 1) || on(i - w) || on(i + w)) g.fillStyle = '#0b090c'; else continue; g.fillRect(x, y, 1, 1); }
  c.ox = ox / 2; c.oy = oy / 2; return (bigArt[key] = c);
}
function paintBlood(P, n, x0, x1, y0, y1) { for (let k = 0; k < n; k++) { const x = x0 + P.r() * (x1 - x0) | 0, y = y0 + P.r() * (y1 - y0) | 0, c = ['#7a0c0c', '#5a0808', '#9a1614'][k % 3]; for (let q = 0; q < 6; q++) P.put(x + (P.r() * 4 | 0), y + (P.r() * 3 | 0), c); } }
function horseArt(pose) {   // 'walk', 'charge', 'open', 'dead': an ordinary horse from above; the rider is an ordinary person sprite on top
  return bakeBig('horse' + pose, 170, 100, 96, 50, P => {
    const hide = '#6a4226', dead = pose === 'dead', low = pose === 'open', tex = (x, y) => { const n = Math.sin(x * 0.42 + 2) * Math.cos(y * 0.5 + x * 0.13); return Math.abs(y) < 1 ? '#3a2414' : n > 0.7 ? '#7e5232' : n < -0.8 ? '#563420' : null; };
    if (dead) for (const [x, y, a, b] of [[-10, 10, 4, 34], [-18, 11, -14, 40], [-54, 11, -44, 39], [-62, 10, -68, 35]]) { P.shape(P.seg(x, y, a, b, 4.5, 2.4), '#4a2c1a'); P.shape(P.el(a, b, 4, 3.4), '#17120f'); }
    P.shape(P.el(-40, 0, 32, 14.5, 2.4), hide, tex); P.shape(P.el(-59, 0, 13, 15), hide, tex); P.shape(P.el(-18, 0, 13, 14), hide, tex);
    const y1 = dead ? 9 : 0, hx = low ? 17 : 21; P.shape(P.seg(-14, 0, hx - 4, y1, 8, 4.2), shade(hide, -8)); for (const g of [-1, 1]) P.shape(P.seg(hx - 3, y1 + g * 5, hx - 8, y1 + g * 8, 2.2, 0.9), '#54321c');   // neck, ears
    P.shape(P.el(hx + 1, y1, 6.4, 6.6), '#7e5030'); P.shape(P.seg(hx + 3, y1, hx + 15, y1 * 1.3, 4.6, 3.2), '#7e5030'); P.shape(P.el(hx + 16, y1 * 1.3, 3.4, 3.9), '#4a3022'); for (let x = hx - 1; x < hx + 12; x++) P.box(x, y1 * 1.15 - 1, 1, 2, '#e0d6c4'); for (const g of [-1, 1]) { P.box(hx + 2, y1 + g * 5 - 1, 3, 2, '#0c0908'); P.put(hx + 3, y1 + g * 5 - 1, '#c8b8a0'); P.box(hx + 17, y1 * 1.3 + g * 2 - 1, 1, 2, '#0e0806'); }
    for (let x = -20; x < hx - 3; x++) { const w = 2 + (P.r() * 2 | 0); for (let q = -1; q <= w; q++) P.put(x, y1 * Math.max(0, (x + 14) / 34) + q, (x + q) % 3 ? '#17100b' : '#33221a'); }   // mane, fallen to one side
    if (!dead) for (const g of [-1, 1]) { for (let u = 0; u <= 1; u += 0.02) P.put(hx + 8 - (hx + 32) * u, g * (4 + 6 * Math.sin(u * 3)), '#1a1210'); for (let y = 0; y < 5; y++) P.put(hx + 7, g * y, '#1a1210'); }   // bridle and reins
    P.box(-50, -14, 28, 29, '#7a1f1c'); for (const y of [-13, 13]) P.box(-50, y, 28, 1, '#d0a040'); for (let x = -48; x < -24; x += 5) for (const y of [-10, 9]) P.box(x, y, 2, 2, '#d8b870');   // a carpet from the wall instead of a blanket
    P.shape(P.el(-36, 0, 11, 8), '#3a2214'); if (!dead) for (const g of [-1, 1]) { P.shape(P.seg(-33, g * 9, -27, g * 16, 4.4, 3.4), '#1a1a20'); P.shape(P.el(-23, g * 17, 5, 2.8), '#120f10'); }   // his knees and boots
    if (dead) { paintBlood(P, 36, -56, 4, -12, 12); paintBlood(P, 10, 14, 30, 2, 16); }
  });
}
function bossMan(e, B, open, run, wind) {   // the two on foot: the same sprite as everybody else, only the kit is better
  if (e.yield) { drawYield(e); return; } if (e.kind === 'ranjenik') { drawLame(e, B, open, run, wind); return; }
  const steel = e.kind === 'robokop', a0 = e.ang, h0 = e.hop; if (open && e.loading) { drawReload(Object.assign({}, e, { weapon: e.loading, reload: e.groggy, reloadT: 2.2 })); return; }
  e.hop = open ? -0.06 + Math.sin(time * 9) * 0.015 : B && B.k === 'smash' ? 0.06 * wind : B && B.k === 'saw' ? 0.03 : 0; if (wind) e.ang += Math.sin(time * 40) * 0.03 * wind;
  const wk = B && B.k === 'nades' ? 'grenade' : e.kind === 'glavvrac' ? (open ? 'none' : B && B.k === 'knives' ? 'scalpel' : B && B.k === 'ether' ? 'molotov' : 'saw') : e.kind === 'profesor' ? (B && B.k === 'flasks' ? 'molotov' : 'sprayer') : e.kind === 'masinist' ? (open || B && (B.k === 'brake' || B.k === 'arc') ? 'none' : B && B.k === 'flare' ? 'pm' : 'shovel') : steel ? 'pkm' : open || run ? 'none' : B && B.k === 'pistol' ? 'pm' : 'shotgun'; drawActor(e, e.pal, wk, false, e.scale); e.ang = a0; e.hop = h0;
  if (steel && open) { ctx.save(); ctx.translate(sn(e.x), sn(e.y)); ctx.rotate(e.ang); ctx.scale(e.scale, e.scale); ctx.fillStyle = '#c83c10'; ctx.fillRect(8, 2.5, 7.5, 1); ctx.fillStyle = Math.sin(time * 12) > 0 ? '#ffb040' : '#ff7a1c'; ctx.fillRect(9, 2.5, 5, 0.5); ctx.restore(); }   // the barrel has to cool
}
function drawBig(e, dead) {
  const X = sn(e.x), Y = sn(e.y), B = !dead && e.bs, open = !dead && e.groggy > 0 && (e.openT > 0.05), run = B && B.k === 'charge' && B.w === 1, wind = B && B.w && !run ? B.w : 0, c = Math.cos(e.ang), s = Math.sin(e.ang), kind = dead ? e.big : e.kind, horse = kind === 'kentaur';
  if (B && B.k === 'charge' && B.w < 1) { const w = horse ? 12 : 8; ctx.fillStyle = 'rgba(200,40,30,0.5)'; for (let k = 18; k < B.len; k += 8) { const x = X + Math.cos(B.ang) * k, y = Y + Math.sin(B.ang) * k; if (opaqueAt(x, y)) break; for (const q of [-w, w]) ctx.fillRect(Math.round(x - Math.sin(B.ang) * q), Math.round(y + Math.cos(B.ang) * q), 2, 1); } }
  const line = (a, l, o = 0) => { for (let k = 24; k < l; k += 5) { const x = X + Math.cos(a) * k - Math.sin(a) * o, y = Y + Math.sin(a) * k + Math.cos(a) * o; if (opaqueAt(x, y)) break; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } };
  if (B && B.k === 'pistol' && B.n < 1) { ctx.fillStyle = 'rgba(255,60,40,0.6)'; line(B.ang, 150); } if (B && B.k === 'burst' && B.n < 1) { ctx.fillStyle = 'rgba(255,40,30,0.8)'; line(B.ang, 230, 3); } if (B && B.k === 'shot' && B.n < 1) { ctx.fillStyle = 'rgba(255,60,40,0.6)'; for (const q of [-0.22, 0, 0.22]) line(B.ang + q, 84); } if (B && (B.k === 'rideby' || B.k === 'flare') && B.n < 1) { ctx.fillStyle = 'rgba(255,60,40,0.6)'; line(B.ang, 150); }
  if (B && B.k === 'knives' && B.n < 1) { ctx.fillStyle = 'rgba(255,60,40,0.55)'; line(B.ang, 150); } if (B && B.k === 'spray' && !B.n) { ctx.fillStyle = 'rgba(190,240,120,0.55)'; for (const q of [-0.34, 0.34]) line(B.ang + q, 74); }
  const cut = wallClip(ctx, e.x, e.y, horse ? 56 : 24); if (!horse) { bossMan(e, B, open, run, wind); if (cut) ctx.restore(); return; }
  ctx.save(); ctx.translate(X, Y); ctx.rotate(e.ang + (run ? Math.sin(time * 30) * 0.03 : wind ? Math.sin(time * 40) * 0.02 * wind : 0)); const lunge = !dead && (e.lunge || 0); ctx.translate(-6 + (lunge ? lunge * 30 : 0) - (B && B.k === 'charge' && !run ? 4 * wind : 0), 0);
  const rear = B && B.k === 'rear' ? wind : 0, R = (x, y, a, b, q) => { ctx.fillStyle = q; ctx.fillRect(sn(x), sn(y), a, b); };
  if (!dead) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-35, -5, 44, 15); ctx.fillRect(-32, -7, 34, 18);
    const w = Math.sin(e.walk * 1.7), w2 = Math.cos(e.walk * 1.7), st = run ? 9 : open ? 0 : 4, kick = B && B.k === 'kick' ? 5 * wind : 0;
    for (const [x, y, q, bk] of [[-6, -8, w, 0], [-6, 4.5, -w, 0], [-30, -8, -w2, 1], [-30, 4.5, w2, 1]]) { const o = q * st + (bk ? (lunge < 0 ? -14 : kick) : rear * 8) + (open ? (bk ? 4 : 5) : 0); R(x + Math.min(0, o) - 0.5, y - 0.5, Math.abs(o) + 4, 4, '#0b090c'); R(x + Math.min(0, o), y, Math.abs(o) + 3, 3, '#4a2c1a'); R(x + o + (bk ? -1 : 1), y - 0.5, 3.5, 4, '#17120f'); }
    for (let k = 0; k < 14; k++) { const q = Math.sin(time * (run ? 14 : 4) - k * 0.35) * k * (run ? 0.14 : 0.24); R(-36 - k, q - 1.5, 2, 3 - k * 0.1, k % 3 ? '#1e130c' : '#38241a'); }
  }
  const pose = dead ? 'dead' : open ? 'open' : 'walk', art = horseArt(pose), up = dead ? 1 : 1 + (e.hop || 0) * 0.6; ctx.scale(up, up); ctx.drawImage(art, -art.ox, -art.oy, art.width / 2, art.height / 2);
  if (!dead) { const n = Math.min(4, Math.floor(e.blood || 0)); for (let k = 0; k < n * 7; k++) { const h1 = Math.abs(Math.sin(k * 91.7 + 3) * 43758) % 1, h2 = Math.abs(Math.sin(k * 37.3) * 9758) % 1; ctx.fillStyle = k % 3 ? '#7a0c0c' : '#4e0808'; ctx.fillRect(sn(-34 + h1 * 32), sn((h2 - 0.5) * 12), 1 + k % 2, 1); } }
  if (dead) { ctx.save(); ctx.translate(-26, -17); ctx.rotate(2.6); ctx.drawImage(getSprite(e.pal, 'dead1', 3), -16, -16, 32, 32); ctx.restore(); }   // thrown out of the saddle
  else { ctx.translate(-17 + (run ? 2 : 0) - rear * 2 + (open ? 2 : 0), 0); if (open) ctx.rotate(Math.sin(time * 9) * 0.06); if (B && B.k === 'rideby') ctx.rotate(angDiff(e.ang, B.ang)); ctx.drawImage(getSprite(e.pal, run || open || rear || B && (B.k === 'charge' || B.k === 'kick') ? 'grab' : 'aps', Math.min(4, Math.floor(e.blood || 0))), -16, -16, 32, 32); }
  ctx.restore(); if (cut) ctx.restore(); if (!dead && e.lunge) e.lunge = Math.abs(e.lunge) < 0.02 ? 0 : e.lunge * 0.85;
}


// ---------------------------------------------------------------- factory: belts, presses, petrol, red barrels
const BELT = { '>': [1, 0], '<': [-1, 0], '^': [0, -1], '_': [0, 1] }, BELT_V = 22;
let fuel = [], bombs = [];
function runBelts(dt) {
  if (!L.belts) return; const v = BELT_V * dt, at = o => BELT[groundAt(o.x, o.y)];
  for (const o of [player, ...enemies, ...npcs]) { const b = o.alive && !o.leap && !o.boss && !o.stomp && !o.tied && at(o); if (b) { moveActor(o, b[0] * v, b[1] * v); if (o.homeX !== undefined) { o.homeX += b[0] * v; o.homeY += b[1] * v; } } }
  for (const o of [...items, ...corpses]) { const b = !o.flying && at(o); if (b && !solidAt(o.x + b[0] * 5, o.y + b[1] * 5) && !(o.pal && bodyIn(o, o.x + b[0] * v, o.y + b[1] * v, o.ang) > bodyIn(o, o.x, o.y, o.ang))) { o.x += b[0] * v; o.y += b[1] * v; } }
}
function crushNow(h) {   // the press comes down: flat is flat
  shake = Math.max(shake, dist(h.cx, h.cy, player.x, player.y) < 130 ? 5 : 1); makeNoise(h.cx, h.cy, 60);
  const inside = o => o.x > h.x * T - 1 && o.x < h.x * T + 33 && o.y > h.y * T - 1 && o.y < h.y * T + 33; machineKill(inside, 'boom', h.byPlayer);
  for (const c of corpses) if (inside(c) && !c.crush && !c.head) { c.crush = true; c.blood = 4; bloodSplat(c.x, c.y, Math.random() * TAU, 1.6); gibs(c.x, c.y, Math.random() * TAU, 8); }
  for (let k = 0; k < 16; k++) { const s = k % 4; particles.push({ x: h.x * T + (s < 2 ? rand(0, 32) : s === 2 ? -1 : 33), y: h.y * T + (s > 1 ? rand(0, 32) : s ? -1 : 33), vx: rand(-50, 50), vy: rand(-50, 50), life: rand(0.1, 0.3), col: k % 3 ? 'rgba(180,176,166,0.6)' : '#ffd080', size: 1 }); }
}
function lightFuel(x, y, r, byPlayer) { for (const q of fuel) if (q.lit === undefined && dist(x, y, q.x, q.y) < r) { q.lit = 0.05; q.by = !!byPlayer; } }
function oilSpray(e, ang) {   // everything with an engine leaks
  for (let k = 0; k < 26; k++) { const a = ang + rand(-0.9, 0.9), v = rand(20, 150); particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.1, 0.45), col: ['#0a0a0e', '#17161c', '#2a2018'][k % 3], decal: true, size: 1 + (k % 3 === 0) }); }
  for (let k = 0; k < 7; k++) particles.push({ x: e.x, y: e.y, vx: rand(-120, 120), vy: rand(-120, 120), life: rand(0.05, 0.2), col: k % 2 ? '#ffe080' : '#ffffff', size: 1 });
}
function redBarrel(pr) {
  const cx = pr.x * T + 8, cy = pr.y * T + 8; bombs.push({ x: cx, y: cy, t: rand(0.1, 0.22), byPlayer: !!atkNow, atk: atkNow });
  if (dctx) { const r = mkRng(pr.x * 31 + pr.y * 7); for (let k = 0; k < 150; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 7; dctx.fillStyle = d > 5 ? '#120e0c' : ['#1e1814', '#2c221c', '#3a2a20', '#0c0a08'][r() * 4 | 0]; dctx.fillRect(Math.floor(cx + Math.cos(a) * d), Math.floor(cy + Math.sin(a) * d), 2, 1); } }
}
function updateFuel(dt) {
  for (const b of bombs) { b.t -= dt; if (b.t <= 0) { b.done = true; explode(b.x, b.y, b.byPlayer, b.atk, 40); ignite(b.x, b.y, b.byPlayer, true); } else if (Math.random() < 0.8) particles.push({ x: b.x + rand(-3, 3), y: b.y + rand(-3, 3), vx: rand(-20, 20), vy: rand(-60, -20), life: 0.2, col: '#ffd040', size: 1 }); }
  if (bombs.length) bombs = bombs.filter(b => !b.done);
  if (fires.length) { for (const f of fires) lightFuel(f.x, f.y, f.r + 10, f.byPlayer); if (Math.random() < 0.3) for (const pr of liveProps) if (pr.type === 'gasbarrel' && !pr.broken && fires.some(f => dist(f.x, f.y, pr.x * T + 8, pr.y * T + 8) < f.r + 8)) { atkNow = fires[0].byPlayer ? fires[0].atk : null; propHit(pr, pr.x * T + 8, pr.y * T + 8, 0, false); atkNow = null; } }
  if (!fuel.length) return; let go = false; for (const q of fuel) if (q.lit !== undefined) { q.lit -= dt; if (q.lit <= 0) { q.done = go = true; ignite(q.x, q.y, q.by, true); } } if (go) fuel = fuel.filter(q => !q.done);
}
function drawBelts() {
  const x0 = Math.floor(view.x / T) - 1, y0 = Math.floor(view.y / T) - 1, off = (time * BELT_V) % 4;
  for (let y = y0; y <= y0 + 13; y++) for (let x = x0; x <= x0 + 22; x++) { const b = BELT[(map[y] || [])[x]]; if (!b) continue; ctx.fillStyle = 'rgba(96,96,92,0.4)'; for (let k = 0; k < 16; k += 4) { const o = b[0] + b[1] > 0 ? (k + off) % 16 : (k + 16 - off) % 16; if (b[0]) ctx.fillRect(sn(x * T + o), y * T + 1, 1, 14); else ctx.fillRect(x * T + 1, sn(y * T + o), 14, 1); } }
  // small flat parts ride along: rings, rods, gaskets
  for (let y = y0; y <= y0 + 13; y++) for (let x = x0; x <= x0 + 22; x++) { const g = (map[y] || [])[x], b = BELT[g]; if (!b || !b[0]) continue; const sh_ = b[0] * time * BELT_V;
    for (let q = 0; q < 16; q++) { const wx = x * T + q, slot = Math.round(wx - sh_); if (((slot % 27) + 27) % 27 !== 0) continue; const h = Math.abs(Math.sin(slot * 0.37 + y * 5.1) * 9999) % 1, py = y * T + 4 + (h * 7 | 0), px = wx + (((sh_ % 1) + 1) % 1); if (h > 0.72) continue; const R = (a, c, w, z, col) => { ctx.fillStyle = col; ctx.fillRect(sn(px) + a, py + c, w, z); };
      if (h < 0.25) { R(-2, 0, 5, 1, '#6e767a'); R(-2, 4, 5, 1, '#565e62'); R(-3, 1, 1, 3, '#6e767a'); R(3, 1, 1, 3, '#565e62'); } else if (h < 0.5) { R(-4, 1, 8, 1, '#7a8286'); R(-5, 0, 2, 3, '#626a6e'); R(3, 0, 2, 3, '#626a6e'); } else { R(-3, 0, 6, 4, '#5a4636'); R(-2, 1, 1, 2, '#201c1a'); R(1, 1, 1, 2, '#201c1a'); } } }
}
function drawPresses(vis) {
  for (const h of hazards) {
    if (h.t !== 'crush' || !vis({ x: h.cx, y: h.cy })) continue; const X = h.x * T, Y = h.y * T, R = (x, y, w, z, c) => { ctx.fillStyle = c; ctx.fillRect(X + x, Y + y, w, z); };
    const u = h.ph === 'warn' ? 1 - h.k / 0.8 : 0;
    for (let k = 0; k < 8; k++) { const c = k % 2 ? '#16161a' : h.ph === 'warn' ? '#e8a01c' : '#7a5c18'; R(k * 4, -2, 4, 2, c); R(k * 4, 32, 4, 2, c); }
    if (h.ph === 'warn') { ctx.fillStyle = `rgba(0,0,0,${(0.2 + 0.5 * u).toFixed(2)})`; const g = 12 * (1 - u); ctx.fillRect(X + g, Y + g, 32 - g * 2, 32 - g * 2); }
    if (h.ph === 'on') { R(-2, -2, 36, 36, '#0e0f11'); R(-1, -1, 34, 34, '#5c6266'); R(-1, -1, 34, 2, '#a0a8ac'); R(-1, -1, 2, 34, '#7e868a'); R(5, 5, 22, 22, '#464c50'); R(5, 5, 22, 1, '#2a2e30'); R(12, 12, 8, 8, '#8a9296'); R(13, 13, 5, 5, '#c0c8cc'); for (let k = 0; k < 8; k++) R(k * 4, 29, 3, 3, k % 2 ? '#1a1a1a' : '#c89a18'); R(3, 31, 9, 2, '#6a0c0c'); R(20, 32, 7, 1, '#6a0c0c'); }
  }
}

// ---------------------------------------------------------------- the mother motor: too big to move, never alone
// Four red pumps feed her. While they run, iron shutters cover the burner; every broken pump makes her stall with the shutters open.
const MOM = { w: 58, h: 50 }, momEdge = a => Math.min(MOM.w / Math.max(1e-6, Math.abs(Math.cos(a))), MOM.h / Math.max(1e-6, Math.abs(Math.sin(a))));
function motherHit(x, y, ang, dmg, shot) {
  const e = enemies.find(o => o.kind === 'majka' && o.alive); if (!e || e.dyingT !== undefined) return;
  if (shot) shotSore(e, dmg * (e.groggy > 0 ? 1 : 0), ang);
  dmg *= shot ? 1.4 * shotSoft(e, ang) : e.groggy > 0 ? 1 : pumpsLeft() ? 0.1 : 0.5; e.hp -= dmg; if (e.state === 'idle') { e.state = 'hunt'; e.cd = 1; AudioSys.sfx('rev'); }
  const back = ang + Math.PI; for (let k = 0; k < (dmg >= 0.5 ? 9 : 4); k++) { const a = back + rand(-1, 1), v = rand(30, 130); particles.push({ x: x + Math.cos(back) * 3, y: y + Math.sin(back) * 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.08, 0.35), col: dmg < 0.5 ? (k % 2 ? '#ffe080' : '#ffffff') : ['#1a1614', '#0e0c10', '#ff8a20', '#ffb040'][k % 4], decal: dmg >= 0.5 && k % 2 === 0, size: k % 3 ? 1 : 2 }); }
  AudioSys.sfx(dmg >= 0.5 ? 'press' : 'clank'); if (e.hp <= 0) { e.dyingT = 0; e.bs = null; globs = []; AudioSys.sfx('roar'); AudioSys.sfx('siren'); for (const h of hazards) if (h.hold && h.ph !== 'off') { h.ph = 'off'; h.k = 99; } }
}
// thrown in an arc over heads and tables, but not through a wall: it bursts where it meets one
function lob(e, x0, y0, x1, y1, t, more) {
  const n = Math.max(1, Math.ceil(dist(x0, y0, x1, y1) / 2)); let k = 0; while (k < n && !isWall(Math.floor((x0 + (x1 - x0) * (k + 1) / n) / T), Math.floor((y0 + (y1 - y0) * (k + 1) / n) / T))) k++;
  const u = Math.max(0, k < n ? k - 1 : k) / n; globs.push(Object.assign({ x0, y0, x1: x0 + (x1 - x0) * u, y1: y0 + (y1 - y0) * u, t: 0, T: Math.max(0.35, t * u) }, more));
}
function flyGlobs(dt) {
  for (const g of globs) { g.t += dt; if (g.t >= g.T && !g.done) { g.done = true; if (g.fire) ignite(g.x1, g.y1, false, true); else if (g.ether) { fumes.push({ x: g.x1, y: g.y1, r: 5, R: 40, t: ez(5, 7), sp: splat(g.x1, g.y1, 40) }); AudioSys.sfx('glass'); stain('glass', g.x1, g.y1); } else { spillToxic(g.x1, g.y1, 20, 5); splash(g.x1, g.y1, '#3a9c38'); } } }
  globs = globs.filter(g => !g.done);
}
function puffBoom(x, y, big) { for (let k = 0; k < (big ? 46 : 18); k++) { const a = Math.random() * TAU, v = rand(20, big ? 210 : 110); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.15, 0.7), col: ['#ffd040', '#ff8a20', '#e04010', '#1a1614', '#0c0a0e'][k % 5], decal: k % 5 > 2, size: 1 + (k & 1) }); } tempLights.push({ x, y, r: big ? 150 : 80, i: 1, ttl: 0.12, col: [255, 160, 60], px: true }); AudioSys.sfx('boom'); shake = Math.max(shake, big ? 11 : 5); }
function motherAI(e, dt) {
  const p = player; e.stun = e.down = 0;
  if (e.dyingT !== undefined) {   // she shakes herself to pieces
    e.dyingT += dt; e.crank = (e.crank || 0) + dt * 30 * Math.max(0, 1 - e.dyingT / 3.4); e.pop = (e.pop || 0) - dt; if (e.pop <= 0) { e.pop = rand(0.1, 0.24); const a = Math.random() * TAU, d = momEdge(a) + 3; puffBoom(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, false); }
    if (e.dyingT > 3.4) { e.alive = false; L.wreck = { x: e.x, y: e.y, crank: e.crank }; score += 10000; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, d = momEdge(a) + 5; puffBoom(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, true); oilSpray({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d }, a); } hitstop = 0.15; redFlash = 0.3; for (const l of lights) if (dist(l.x, l.y, e.x, e.y) < 30) { l.i = 0.35; l.flicker = 1; } for (const o of enemies) if (o.alive && o !== e) kill(o, Math.random() * TAU, 'gun', false); }
    return;
  }
  const stage = e.hp < e.maxHp * 0.35 ? 2 : e.hp < e.maxHp * 0.68 ? 1 : 0, enraged = !pumpsLeft(), d = dist(e.x, e.y, p.x, p.y), toP = Math.atan2(p.y - e.y, p.x - e.x);
  e.rpm = (e.rpm || 0) + ((e.state === 'idle' ? 0.35 : e.groggy > 0 ? 0.12 : 1 + stage * 0.4 + (enraged ? 0.5 : 0)) - (e.rpm || 0)) * Math.min(1, dt * 2); e.crank = (e.crank || 0) + dt * 9 * e.rpm;
  if (Math.random() < 0.25 * e.rpm + 0.03) { const s = Math.random() < 0.5 ? -1 : 1; particles.push({ x: e.x + s * 59, y: e.y - 30 + randi(0, 3) * 17, vx: s * rand(20, 60), vy: rand(-14, 4), life: rand(0.4, 1), col: Math.random() < 0.2 ? '#ff8a20' : 'rgba(46,42,40,0.6)', size: 2 }); }
  if (e.state === 'idle') { if (p.alive && phaseTimer > 1.2 && d < 215) { e.state = 'hunt'; e.cd = 1.4; AudioSys.sfx('rev'); AudioSys.sfx('roar'); shake = 6; } return; }
  if (!p.alive) return;
  if (stage > (e.stage || 0)) { e.stage = stage; e.birth = 0; AudioSys.sfx('roar'); shake = 6; }
  // the next one of the shift comes out through the wall
  e.birth = (e.birth === undefined ? 5 : e.birth) - dt; const kids = enemies.filter(o => o.alive && o !== e).length;
  if (e.birth <= 0) { e.birth = ez(6.5, 9) - stage; if (kids < ez(5, 3)) { const v = L.vents.filter(q => dist(q.x * T, q.y * T, p.x, p.y) > 95).sort(() => Math.random() - 0.5)[0]; if (v) { const m = mkEnemy({ kind: stage === 2 && Math.random() < 0.35 ? 'klipan' : Math.random() < 0.3 ? 'kalem' : 'motoras', x: v.x * T + 8, y: v.y * T + 8, ang: Math.random() * TAU }); m.state = 'hunt'; m.hp = Math.min(m.hp, 2); enemies.push(sideMan(m)); splash(m.x, m.y, '#1a1a20'); AudioSys.sfx('steam'); AudioSys.sfx('rev'); } } }
  shakeOff(e, ez(0.14, 0.19));   // the shutters fall: she has had enough
  if (e.groggy > 0) { e.groggy -= dt; if (Math.random() < 0.5) particles.push({ x: e.x + rand(-14, 14), y: e.y - 6 + rand(-10, 10), vx: rand(-8, 8), vy: -24, life: 0.6, col: 'rgba(150,150,150,0.5)', size: 2 }); if (e.groggy <= 0) { AudioSys.sfx('rev'); e.cd = 0.8; } return; }
  const B = e.bs, done = cd => { e.bs = null; e.cd = cd * (enraged ? 0.6 : 1) * ez(1, 1.25); if (enraged && B.k !== 'plates') { e.groggy = ez(2.8, 3.6); AudioSys.sfx('steam'); } };   // nothing feeds her any more: after every big effort she stalls with the shutters open
  if (!B) {
    if (e.cd > 0) return; const l = ['bolts', 'spit', 'plates', 'sweep']; let k = pick(Math.random, l); if (k === e.lastk) k = pick(Math.random, l.filter(q => q !== k)); e.lastk = k; e.bs = { k, t: 0, n: 0, ang: toP };
    if (k === 'sweep') { e.bs.dir = Math.random() < 0.5 ? -1 : 1; e.bs.ang = toP + 1.1 * -e.bs.dir; AudioSys.sfx('steam'); } else if (k === 'plates') { const hz = hazards.filter(h => h.hold && h.ph === 'off').sort((a, b) => dist(a.cx, a.cy, p.x, p.y) - dist(b.cx, b.cy, p.x, p.y)).slice(0, enraged || stage === 2 ? 2 : 1); for (const h of hz) { h.ph = 'warn'; h.k = ez(0.9, 1.2); } AudioSys.sfx('zap'); }
    return;
  }
  B.t += dt;
  if (B.k === 'bolts') {   // hot bolts out of the side that faces him
    if (B.t < 0.6) B.ang = turnTo(B.ang, toP, dt * 5);
    // they leave her one by one while the drum turns: the stream walks across the hall, first one way, then back
    const N = enraged ? 9 : 5 + stage * 2, W_ = 2 + (stage === 2), gap = 0.055; while (B.n < N * W_ && B.t > 0.8 + Math.floor(B.n / N) * 0.62 + (B.n % N) * gap) {
      const w = Math.floor(B.n / N), k = B.n % N; if (!k && w) B.ang = toP; B.n++; const o = { x: e.x + Math.cos(B.ang) * momEdge(B.ang), y: e.y + Math.sin(B.ang) * momEdge(B.ang), faction: 'robo', bossMan: true }; fireBullet(o, B.ang + (k - (N - 1) / 2) * 0.17 * (w % 2 ? -1 : 1), false, WEAP.nailgun, null, {}); const b = bullets[bullets.length - 1]; b.col = '#ffa040'; b.life = 1.4; if (!k) AudioSys.sfx('shotgun', true); AudioSys.sfx('nail', true);
    }
    if (B.t > 0.8 + W_ * 0.62 + 0.15) done(1.1);
  } else if (B.k === 'spit') {
    const N = 3 + stage + (enraged ? 1 : 0); if (B.t > 0.5 + B.n * 0.22 && B.n < N) { B.n++; const r = B.n === 1 ? 0 : 38, a = Math.random() * TAU, x1 = p.x + Math.cos(a) * r, y1 = p.y + Math.sin(a) * r; if (!solidAt(x1, y1)) lob(e, e.x, e.y + 34, x1, y1, ez(0.85, 1), { fire: true }); AudioSys.sfx('swing'); }
    if (B.t > 0.7 + N * 0.22) done(1.6);
  } else if (B.k === 'plates') { if (B.t > 1.6) done(0.9); }
  else {   // two flames walk around her; a pillar is the only shade
    const on = B.t > 0.9, T_ = 4.6, w = ez(0.62, 0.5) * (enraged ? 1.25 : 1), arms = stage === 2 ? 3 : 2; if (on) B.ang += B.dir * w * dt;
    for (let k = 0; k < arms; k++) {
      const a = B.ang + k * TAU / arms, c = Math.cos(a), s = Math.sin(a), r0 = momEdge(a) + 1; let r1 = r0; while (r1 < r0 + 104 && !opaqueAt(e.x + c * r1, e.y + s * r1)) r1 += 4;
      if (!on) { for (let q = 0; q < 2; q++) particles.push({ x: e.x + c * (r0 + 2), y: e.y + s * (r0 + 2), vx: c * rand(20, 90) + rand(-14, 14), vy: s * rand(20, 90) + rand(-14, 14), life: rand(0.1, 0.4), col: q ? '#ffb030' : 'rgba(60,54,50,0.6)', size: 1 }); continue; }
      for (let q = 0; q < 11; q++) { const f = Math.random(), r = r0 + (r1 - r0) * f, wd = 2 + f * 6; particles.push({ x: e.x + c * r - s * rand(-wd, wd), y: e.y + s * r + c * rand(-wd, wd), vx: c * rand(60, 170), vy: s * rand(60, 170), life: rand(0.08, 0.26), col: f < 0.3 ? '#fff0a0' : ['#ffc030', '#ff8a20', '#e8480c'][q % 3], size: 2 + (q & 1) }); }
      for (const f of [0.25, 0.75]) tempLights.push({ x: e.x + c * (r0 + (r1 - r0) * f), y: e.y + s * (r0 + (r1 - r0) * f), r: 48, i: 0.9, ttl: 0.02, col: [255, 120, 30], px: true, g: 0.2 });
      const hit = o => { const dx = o.x - e.x, dy = o.y - e.y, al = dx * c + dy * s; return al > r0 - 6 && al < r1 && Math.abs(dx * s - dy * c) < 6 + o.r * 0.4; }; machineKill(hit, 'fire', false); lightFuel(e.x + c * r1, e.y + s * r1, 12, false);
    }
    if (B.t > T_) done(1.2); else if (on && Math.floor(B.t * 3) !== B.snd) { B.snd = Math.floor(B.t * 3); AudioSys.sfx('flame'); }
  }
}
function drawMother(e, dead) {
  const X = sn(e.x) - 56, Y = sn(e.y) - 48, cr = e.crank || 0, open = !dead && (e.groggy > 0 ? Math.min(1, e.groggy * 3, (4.6 - e.groggy) * 5) : e.dyingT !== undefined || !pumpsLeft() ? 1 : 0), R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(sn(X + x), sn(Y + y), w, h); };
  const j = !dead && e.rpm > 0.5 ? (Math.sin(time * 60) > 0 ? 0.5 : 0) : 0;
  for (const s of [0, 1]) for (let k = 0; k < 4; k++) {   // pistons in the open cylinders
    const y = 11 + k * 17, x = (s ? 76 : 12), u = Math.sin(cr + k * Math.PI / 2 + s * 0.8), px = x + 9 + u * 4; R(x + 3, y + 3, 18, 8, '#0c0d0f'); R(s ? x + 1 : px + 4, y + 6, s ? px - x : x + 21 - px - 3, 2, '#8a9296'); R(px - 1, y + 3, 7, 8, '#3a4044'); R(px, y + 3, 5, 7, '#a4acb0'); R(px, y + 3, 5, 1, '#dce4e6'); R(px + 1, y + 5, 1, 4, '#5a6266'); R(px + 3, y + 5, 1, 4, '#5a6266');
    if (!dead && u > 0.86 && e.rpm > 0.3) { R(s ? 101 : 4, y + 5, 5, 4, '#ff8a20'); R(s ? 102 : 5, y + 6, 3, 2, '#fff0a0'); }
  }
  // flywheel and belt
  for (let k = 0; k < 40; k++) { const a = k / 40 * TAU; R(56 + Math.cos(a) * 9.5 - 1, 15 + Math.sin(a) * 9.5 - 1, 2.5, 2.5, k % 5 ? '#1a1c1e' : '#6e767a'); } for (let k = 0; k < 60; k++) { const q = k * 2.4, r = Math.sqrt(k / 60) * 8; R(56 + Math.cos(q) * r - 1, 15 + Math.sin(q) * r - 1, 2.5, 2.5, '#2c3032'); } for (let k = 0; k < 5; k++) for (let r = 2; r < 9; r++) { const a = cr * 0.7 + k * TAU / 5; R(56 + Math.cos(a) * r - 0.5, 15 + Math.sin(a) * r - 0.5, 1.5, 1.5, '#98a0a4'); } R(54.5, 13.5, 3, 3, '#d0d8da');
  // the burner under the shutters
  if (dead) { R(43, 29, 26, 25, '#0c0a0a'); for (let k = 0; k < 40; k++) R(44 + (k * 7) % 23, 30 + (k * 11) % 22, 3, 2, ['#1c1614', '#2e2420', '#0e0a0a'][k % 3]); }
  else {
    const beat = Math.max(0, Math.sin(time * (4 + 3 * (e.rpm || 0)))) ** 4, hr = 8 + beat * 1.8; for (let k = 0; k < 110; k++) { const q = k * 2.4, u = k / 110, r = Math.sqrt(u) * hr, x = 56 + Math.cos(q) * r * (Math.sin(q) > 0 ? 0.86 : 1.08), y = 42 + Math.sin(q) * r * 1.06, lit = Math.cos(q + 2.3) * u; R(x - 1, y - 1, 2.5, 2.5, u > 0.86 ? '#6a200a' : u < 0.22 ? '#fff4c0' : u < 0.45 ? '#ffc840' : (k + Math.floor(time * 12)) % 3 ? '#f07a18' : '#c8480c'); }
    R(52, 31, 3, 6 - beat, '#8a9296'); R(58, 30, 3, 6 - beat, '#8a9296'); R(52, 31, 1, 5, '#c8d0d2'); R(58, 30, 1, 5, '#c8d0d2'); for (const [a, b, w] of [[51, 40, 4], [54, 43, 1], [55, 45, 5], [59, 38, 1], [59, 47, 1]]) R(a, b, w, 1, '#ffe890'); if (open > 0.5) { R(51 - beat, 36, 3, 2, '#fff8d8'); tempLights.push({ x: e.x, y: e.y - 6, r: 60, i: 0.8, ttl: 0.02, col: [255, 130, 40], px: true, g: 0.22 }); }
  }
  for (let k = 0; k < 5; k++) for (const s of [0, 1]) { const g = open * 10, x = s ? 57 + g : 42 - g * 0.4, w = 14 - g * 0.6; R(x, 29 + k * 5, w, 3.5, '#15171a'); R(x, 29 + k * 5, w, 2.5, dead ? '#2c2a28' : '#626a6e'); R(x, 29 + k * 5, w, 0.5, dead ? '#44403c' : '#a8b0b4'); }
  // two gauges on the board: the needles jump into the red before she does something
  const charge = !dead && e.bs && e.bs.t < 0.8, off = dead || e.groggy > 0 && Math.sin(time * 31) > -0.4; for (const [x, y, f] of [[43, 64, 0], [43, 76, 1.3]]) {
    R(x + 1, y, 6, 8, '#0e0e10'); R(x, y + 1, 8, 6, '#0e0e10'); R(x + 1, y + 1, 6, 6, off ? '#3a382e' : charge ? '#ff9a50' : '#e0d8b8'); R(x + 5, y + 1, 2, 2, off ? '#3a1410' : '#c02418');
    const na = off ? Math.PI * 0.9 : charge ? -0.7 + Math.sin(time * 50) * 0.15 : -Math.PI + Math.min(1.9, (e.rpm || 0) * 1.1) + Math.sin(time * 17 + f) * 0.12; for (let q = 0; q < 6; q++) R(x + 3.75 + Math.cos(na) * q * 0.5, y + 4.5 + Math.sin(na) * q * 0.5, 0.5, 0.5, '#141010'); }
  if (!dead && e.bs && e.bs.k === 'spit') for (let k = 0; k < 6; k++) R(56 + k * 2, 81 + (k & 1), 1, 3, k % 2 ? '#ff8a20' : '#ffe070'); else if (!dead && e.state !== 'idle') for (let k = 0; k < 6; k++) R(56 + k * 2, 82, 1, 2, Math.sin(cr * 2 + k) > 0 ? '#a83a10' : '#3a1408');
  if (j) R(34, 4, 44, 0.5, 'rgba(200,210,214,0.35)');
  const hurt_ = dead ? 1 : 1 - e.hp / e.maxHp; for (let k = 0; k < 46 * hurt_; k++) { const h = Math.abs(Math.sin(k * 91.7) * 43758) % 1, h2 = Math.abs(Math.sin(k * 37.3) * 9758) % 1; R(8 + h * 92, 8 + h2 * 78, 2 + k % 4, 1 + k % 3, k % 3 ? 'rgba(10,8,8,0.75)' : 'rgba(70,34,16,0.75)'); }
  if (dead) for (let k = 0; k < 230; k++) { const h = Math.abs(Math.sin(k * 12.9) * 43758) % 1, h2 = Math.abs(Math.sin(k * 78.2) * 9758) % 1; R(5 + h * 100, 6 + h2 * 82, 3 + k % 5, 2 + k % 3, k % 4 ? 'rgba(12,9,8,0.42)' : 'rgba(40,24,18,0.4)'); }
}
function drawAirHoses() {   // submarine: cooling hoses from the pumps to the reactor, and one more from the reactor to the man in the suit
  const b = theBoss(); if (L.mother || !b || b.kind !== 'kapetan') return; const R = liveProps.find(p => p.type === 'reactor'); if (!R) return; const rx = R.x * T + 32, ry = R.y * T + 32;
  const run = (x0, y0, x1, y1, live, sag) => { const n = Math.ceil(dist(x0, y0, x1, y1) / 1.5), a = Math.atan2(y1 - y0, x1 - x0), f = Math.floor(time * 16); for (let k = 0; k <= n; k++) { const u = k / n, w = Math.sin(u * Math.PI * 2 + x0) * sag * Math.sin(u * Math.PI), x = Math.round(x0 + (x1 - x0) * u - Math.sin(a) * w), y = Math.round(y0 + (y1 - y0) * u + Math.cos(a) * w); if (opaqueAt(x, y)) continue; ctx.fillStyle = 'rgba(8,10,12,0.8)'; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = !live ? '#2c3032' : (k + n * 9 - f) % 9 < 2 ? '#a8dce8' : '#3e5a62'; ctx.fillRect(x, y, 1, 1); } };
  for (const p of liveProps) if (p.type === 'pump') run(p.x * T + 8, p.y * T + 8, rx, ry, !p.broken, 7); run(rx, ry, b.x - Math.cos(b.ang) * 7, b.y - Math.sin(b.ang) * 7, pumpsLeft() > 0, 10);
}
function drawFuelLines() {   // rubber hoses from the pumps into her, red as long as something runs in them
  drawAirHoses(); if (!L.mother) return; const M = L.mother; for (const p of liveProps) { if (p.type !== 'feeder') continue; const x0 = p.x * T + 8, y0 = p.y * T + 8, a = Math.atan2(y0 - M.y, x0 - M.x), x1 = M.x + Math.cos(a) * (momEdge(a) - 3), y1 = M.y + Math.sin(a) * (momEdge(a) - 3), n = Math.ceil(dist(x0, y0, x1, y1) / 2); for (let k = 3; k < n; k++) { const u = k / n, w = Math.sin(u * Math.PI * 3 + p.x) * 5 * Math.sin(u * Math.PI), x = Math.round(x0 + (x1 - x0) * u - Math.sin(a) * w), y = Math.round(y0 + (y1 - y0) * u + Math.cos(a) * w); ctx.fillStyle = 'rgba(12,10,12,0.75)'; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = p.broken ? '#2a2422' : (k - Math.floor(time * 14)) % 9 === 0 || (k - Math.floor(time * 14)) % 9 === -8 ? '#ffb040' : '#6e1c14'; ctx.fillRect(x, y, 1, 1); } }
}

// ---------------------------------------------------------------- the train: it stands still, the country runs past
let trainV = 0, trainPos = 0, jointT = 0, track = null;
function loadTrain() { trainV = L.train || 0; trainPos = 0; jointT = 1; track = L.liq === 'rail' ? bakeTrack() : null; }
function updateTrain(dt) {
  if (!track) return; const stop = L.train && enemies.some(e => e.kind === 'masinist' && !e.alive), want = stop ? 0 : L.train; trainV += clamp(want - trainV, -70 * dt, 120 * dt); trainPos += trainV * dt; if (trainV < 1) return;   // nobody at the controller: it rolls out
  jointT -= dt * trainV / 300; if (jointT <= 0) { jointT = 1.15; AudioSys.sfx('rail', L.train > 320); }
  // what falls beside the train stays behind
  const lost = o => groundAt(o.x, o.y) === 'W'; let gone = false; for (const l of [items, corpses]) for (const o of l) if (!o.flying && lost(o)) { o.x -= trainV * dt; o.vx = o.vy = 0; if (o.x < view.x - 40) o.off = gone = true; }
  if (gone) { items = items.filter(o => !o.off); corpses = corpses.filter(o => !o.off); }
  if (L.wind && Math.random() < 0.5) particles.push({ x: view.x + W + 4, y: view.y + rand(0, H), vx: -rand(330, 520), vy: rand(-6, 6), life: 1, col: 'rgba(170,185,200,0.22)', size: 1 });
}
// a signal arm, a bracket of the contact line: too close to the roof. The horn warns, then it is there with the speed of the train
function updateMast(h, dt) {
  if (trainV < 60) { h.ph = 'off'; return; } const p = player; if (h.ph === 'off' && (p.x < h.x0 || p.x > h.x1)) return;
  if (h.ph !== 'on') { h.k -= dt; if (h.k <= 0) { if (h.ph === 'off') { h.ph = 'warn'; h.k = ez(1.3, 1.7); AudioSys.sfx('horn'); } else { h.ph = 'on'; h.x = view.x + W + 60; } } return; }
  const v = trainV * 1.1 * dt, x0 = h.x - v; h.x = x0; machineKill(o => o.x > x0 - 5 && o.x < x0 + v + 5 && o.x > h.x0 && o.x < h.x1 && o.y > h.y0 - 4 && o.y < h.y1 + 3, 'mast'); if (Math.abs(h.x - p.x) < 14 && !h.snd) { h.snd = true; AudioSys.sfx('swing'); }
  if (h.x < view.x - 60) { h.ph = 'off'; h.snd = false; h.k = rand(h.off * 0.7, h.off * 1.4); }
}
function drawMasts() {
  for (const h of hazards) if (h.t === 'mast') {
    if (h.ph === 'warn') { ctx.fillStyle = 'rgba(230,50,34,0.85)'; const y = Math.round(h.top ? h.y1 : h.y0); for (let x = Math.floor(view.x / 8) * 8; x < view.x + W; x += 8) if (x > h.x0 && x < h.x1) ctx.fillRect(x, y - 1, 5, 2); }
    if (h.ph !== 'on') continue; const X = Math.round(h.x), a = Math.round(h.top ? h.y0 - 34 : h.y0 - 1), b = Math.round(h.top ? h.y1 + 1 : h.y1 + 34), R = (x, y, w, q, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, q); };
    R(X + 4, a + 5, 6, b - a, 'rgba(0,0,0,0.3)'); R(X - 3, a, 7, b - a, '#0c0e10'); R(X - 2, a, 5, b - a, '#6e7a80'); R(X - 2, a, 1, b - a, '#a8b4ba'); for (let y = a + 3; y < b; y += 6) R(X - 1, y, 3, 2, '#3a4246');
    const e = h.top ? b - 9 : a, f = h.top ? a : b - 8; R(X - 6, e, 13, 10, '#0c0e10'); R(X - 5, e + 1, 11, 8, '#22282c'); R(X + 1, e + 3, 4, 4, '#e0301c'); R(X + 2, e + 4, 2, 2, '#ffb080'); R(X - 7, f, 15, 9, '#14181a'); R(X - 6, f + 1, 13, 7, '#565048');
  }
}
function bakeTrack() {   // a long strip of night country: embankment, a second track, poles, bushes. Baked twice, sharp and smeared by speed
  const w = 960, h = mh * T, mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, c = mk(), g = c.getContext('2d'), r = mkRng(levelIdx * 31 + sectionIdx * 7 + 3), px = (x, y, col, a = 1, b = 1) => { g.fillStyle = col; g.fillRect(x, y, a, b); if (x + a > w) g.fillRect(x - w, y, a, b); };
  let y0 = 0, y1 = mh; if (sectionIdx) { y0 = 7; y1 = mh - 7; } else { y0 = 23; y1 = 32; } const top = y0 * T, bot = y1 * T;
  px(0, 0, '#35482d', w, h); for (let k = 0; k < w * h / 26; k++) px(r() * w | 0, r() * h | 0, ['#2b3c26', '#405b39', '#4f6e40', '#313c29'][r() * 4 | 0], 1 + (r() * 3 | 0), 1);
  const bed = (a, b) => { px(0, a, '#726e66', w, b - a); for (let k = 0; k < w * (b - a) / 7; k++) px(r() * w | 0, a + (r() * (b - a) | 0), ['#858175', '#605d57', '#9b9485', '#4f4c48'][r() * 4 | 0]); for (let x = 0; x < w; x += 2) { const q = r() * 4 | 0; px(x, a - q, '#726e66', 2, q); px(x, b, '#726e66', 2, r() * 4 | 0); } };
  const rails = (a, b) => { for (let x = 0; x < w; x += 12) px(x, a - 7, ['#8c6e4f', '#7d624f', '#9b795b'][x / 12 % 3 | 0], 6, b - a + 14); for (const y of [a, b]) { px(0, y - 1, '#312926', w, 4); px(0, y, '#c1c4c6', w, 1); px(0, y + 1, '#ab8c79', w, 1); } };
  bed(top - 18, bot + 18); rails(top + (bot - top) * 0.28 | 0, top + (bot - top) * 0.72 | 0); if (sectionIdx) { bed(bot + 34, h); rails(bot + 50, bot + 90); }
  for (let k = 0; k < 46; k++) { const x = r() * w | 0, y = r() < 0.7 || !sectionIdx ? r() * Math.max(1, top - 34) | 0 : bot + 20 + (r() * 10 | 0), n = 5 + (r() * 11 | 0); if (y > top - 24 && y < bot) continue; for (let q = 0; q < n * 9; q++) { const a = r() * TAU, d = Math.sqrt(r()) * n; px(x + Math.cos(a) * d * 1.3 | 0, y + Math.sin(a) * d | 0, ['#223522', '#314f2d', '#446a39', '#1a291a'][r() * 4 | 0], 3, 2); } }
  for (let x = 60; x < w; x += 240) { const y = top - 40; px(x - 1, y - 4, '#0c0c0c', 6, 26); px(x, y - 3, '#6e6a60', 4, 24); px(x - 8, y - 2, '#4a463e', 20, 2); px(x + 1, y + 4, '#d8d0b8', 2, 4); }   // kilometre posts and poles
  const m = mk(), q = m.getContext('2d'), N = 14; for (let k = 0; k < N; k++) { q.globalAlpha = 1 / (k + 1); for (const o of [-w, 0]) q.drawImage(c, o + k * 5, 0); }
  q.globalAlpha = 1; for (let k = 0; k < 620; k++) { const y = r() * h | 0, x = r() * w | 0, n = 14 + (r() * 60 | 0); q.fillStyle = r() < 0.5 ? 'rgba(190,196,170,0.13)' : 'rgba(0,0,0,0.2)'; q.fillRect(x, y, n, 1 + (r() * 2 | 0)); if (x + n > w) q.fillRect(x - w, y, n, 1); }   // what the eye still catches: stones, puddles, gaps between the bushes
  // shadows of the train on the ground beside it, and where the W tiles are
  const e = document.createElement('canvas'); e.width = mw * T; e.height = h; const eg = e.getContext('2d'), rects = [], is = (x, y) => (map[y] || [])[x] === 'W';
  for (let y = 0; y < mh; y++) { let run = -1; for (let x = 0; x <= mw; x++) { if (x < mw && is(x, y)) { if (run < 0) run = x; const up = (map[y - 1] || [])[x], dn = (map[y + 1] || [])[x]; if (up !== undefined && up !== 'W') for (let k = 0; k < 10; k++) { eg.fillStyle = `rgba(0,0,0,${(0.62 - k * 0.055).toFixed(2)})`; eg.fillRect(x * T, y * T + k, T, 1); } if (dn !== undefined && dn !== 'W') { eg.fillStyle = 'rgba(0,0,0,0.4)'; eg.fillRect(x * T, y * T + T - 3, T, 3); } } else if (run >= 0) { const l = rects[rects.length - 1], same = rects.find(R => R.x === run && R.w === x - run && R.y + R.h === y); if (same) same.h++; else rects.push({ x: run, y, w: x - run, h: 1 }); run = -1; } } }
  return { sharp: c, blur: m, w, edge: e, rects };
}
function drawTrack() {
  const src = trainV > 90 ? track.blur : track.sharp, off = Math.round(trainPos) % track.w;
  for (const q of track.rects) {
    const x0 = Math.max(Math.floor(view.x) - 10, q.x * T), x1 = Math.min(Math.ceil(view.x) + W + 10, (q.x + q.w) * T), y0 = Math.max(Math.floor(view.y) - 10, q.y * T), y1 = Math.min(Math.ceil(view.y) + H + 10, (q.y + q.h) * T); if (x1 <= x0 || y1 <= y0) continue;
    let x = x0; while (x < x1) { const sx = ((x + off) % track.w + track.w) % track.w, n = Math.min(x1 - x, track.w - sx); ctx.drawImage(src, sx, y0, n, y1 - y0, x, y0, n, y1 - y0); x += n; }
    ctx.drawImage(track.edge, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
  }
}
// ---------------------------------------------------------------- drawing of the machinery
function drawGear(vis) {
  if (L.water && L.liq !== 'rail') {   // slow glints on open water
    const tk = Math.floor(time * 2), x0 = Math.floor(view.x / T), y0 = Math.floor(view.y / T);
    for (let y = y0; y <= y0 + 12; y++) for (let x = x0; x <= x0 + 20; x++) { const q = (map[y] || [])[x]; if (q !== 'W' && q !== 'w' && q !== 's') continue; const h = (x * 73 + y * 151 + tk * 37) % 23; if (h > 3) continue; ctx.fillStyle = q === 's' ? 'rgba(120,130,70,0.35)' : L.liq ? LIQ[L.liq].glint : 'rgba(150,195,210,0.28)'; ctx.fillRect(x * T + (h * 5 + y * 3) % 11, y * T + (h * 7 + x * 5) % 14, q === 's' ? 2 : 5, 1); }
  }
  if (L.belts) drawBelts(); drawFuelLines(); if (L.wreck) drawMother(L.wreck, true);
  for (const h of hazards) {
    if (h.t === 'steam' && !h.burst) { const x = h.x * T + 8, y = h.y * T + 8; if (!vis({ x, y })) continue; ctx.fillStyle = '#14181a'; ctx.fillRect(x - 4 + h.dx * 3, y - 4 + h.dy * 3, 8, 8); ctx.fillStyle = h.ph === 'warn' ? '#c84a30' : '#6a7478'; ctx.fillRect(x - 3 + h.dx * 3, y - 3 + h.dy * 3, 6, 6); ctx.fillStyle = '#0a0c0e'; ctx.fillRect(x - 1 + h.dx * 5, y - 1 + h.dy * 5, 3, 3); }
    if (h.t === 'arc' && (h.ph === 'on' || (h.ph === 'warn' && Math.random() < 0.4))) {
      ctx.fillStyle = h.ph === 'on' ? '#d8ecff' : 'rgba(150,190,255,0.5)';
      for (let n = 0; n < (h.ph === 'on' ? 5 : 2); n++) { const [cx, cy] = h.cells[Math.random() * h.cells.length | 0]; let x = cx * T + rand(0, 16), y = cy * T + rand(0, 16), a = Math.random() * TAU; for (let k = 0; k < 16; k++) { if (!h.set.has(Math.floor(x / T) + Math.floor(y / T) * mw)) break; ctx.fillRect(Math.round(x), Math.round(y), 2, 1); a += rand(-0.9, 0.9); x += Math.cos(a) * 2; y += Math.sin(a) * 2; } }
    }
  }
  for (const t of traps) { const x = t.x * T + 8, y = t.y * T + 8; if (!vis({ x, y })) continue; ctx.fillStyle = '#5a4a3a'; if (t.shut) { ctx.fillRect(x - 5, y - 1, 10, 3); ctx.fillStyle = '#8a1010'; ctx.fillRect(x - 2, y, 4, 1); } else { ctx.fillStyle = '#4a4e50'; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.fillRect(Math.round(x + Math.cos(a) * 5), Math.round(y + Math.sin(a) * 4), 1, k % 2 ? 2 : 1); } ctx.fillStyle = '#7a7e80'; ctx.fillRect(x - 1, y - 1, 3, 2); } }
  for (const g of gates) {
    const X = g.x * T, Y = g.y * T, ww = g.w * T, hh = g.h * T; if (!vis({ x: X + ww / 2, y: Y + hh / 2 })) continue;
    if (g.shelf) { for (let j = 0; j < g.h; j++) PROPS.bookcase.draw(ctx, X, Math.round(Y + j * T - g.s * (hh - 3)), mkRng(j * 331 + 7)); continue; }   // books on rollers
    const hz = g.w >= g.h && !g.vert, sl = g.s * ((hz ? ww : hh) - 4);
    if (hz) { ctx.fillStyle = '#15181a'; ctx.fillRect(X, Y + 5, ww, 1); ctx.fillRect(X, Y + 11, ww, 1); for (let k = 1; k < ww - sl; k += 4) { ctx.fillStyle = '#0e1012'; ctx.fillRect(X + sl + k - 0.5, Y + 4, 3, 9); ctx.fillStyle = '#8a9498'; ctx.fillRect(X + sl + k, Y + 4.5, 1.5, 8); } ctx.fillStyle = '#5e686c'; ctx.fillRect(X + sl, Y + 6, ww - sl, 1.5); }
    else { ctx.fillStyle = '#15181a'; ctx.fillRect(X + 5, Y, 1, hh); ctx.fillRect(X + 11, Y, 1, hh); for (let k = 1; k < hh - sl; k += 4) { ctx.fillStyle = '#0e1012'; ctx.fillRect(X + 4, Y + sl + k - 0.5, 9, 3); ctx.fillStyle = '#8a9498'; ctx.fillRect(X + 4.5, Y + sl + k, 8, 1.5); } ctx.fillStyle = '#5e686c'; ctx.fillRect(X + 7, Y + sl, 1.5, hh - sl); }
  }
  for (const l of levers) { const X = l.x * T, Y = l.y * T; if (!vis({ x: X + 8, y: Y + 8 })) continue; const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(X + x, Y + y, w, h); }; R(3, 1, 10, 13, '#101214'); R(4, 2, 8, 11, l.master ? '#8a2018' : '#5a6468'); R(6, 4, 4, 7, '#1a1e20'); R(7, l.on ? 8 : 3, 2, 4, '#e8c020'); R(5, 3, 1, 1, l.on ? '#40ff60' : '#ff3020'); }
  for (const g of globs) { const u = g.t / g.T, x = g.x0 + (g.x1 - g.x0) * u, y = g.y0 + (g.y1 - g.y0) * u - Math.sin(u * Math.PI) * 14; ctx.fillStyle = g.fire ? (Math.sin(time * 20) > 0 ? 'rgba(200,60,16,0.75)' : 'rgba(110,26,10,0.75)') : g.ether ? 'rgba(170,184,206,0.5)' : 'rgba(20,60,24,0.7)'; for (let k = 0; k < 14; k++) ctx.fillRect(Math.round(g.x1 + Math.cos(k * 2.4) * k * 1.2), Math.round(g.y1 + Math.sin(k * 2.4) * k), 2, 2); g.dx = x; g.dy = y; }
}
function drawHazards() { drawMasts(); drawPresses(o => inView(o, 24)); for (const g of globs) { ctx.fillStyle = g.fire ? '#a82c0a' : g.ether ? '#3a2412' : '#1f6428'; ctx.fillRect(Math.round(g.dx) - 3, Math.round(g.dy) - 3, 6, 6); ctx.fillStyle = g.fire ? '#ffc040' : g.ether ? '#b0783c' : '#7ad860'; ctx.fillRect(Math.round(g.dx) - 2, Math.round(g.dy) - 2, 3, 3); }
  const b = theBoss(); if (b && b.bs && b.bs.k === 'bolts' && b.bs.t < 0.8) { ctx.fillStyle = 'rgba(255,60,40,0.6)'; const N = pumpsLeft() ? 5 + (b.stage || 0) * 2 : 9; for (const q of [-(N - 1) / 2, 0, (N - 1) / 2]) { const a = b.bs.ang + q * 0.17, r0 = momEdge(a); for (let k = r0 + 4; k < r0 + 120; k += 7) { const x = b.x + Math.cos(a) * k, y = b.y + Math.sin(a) * k; if (opaqueAt(x, y)) break; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } } }
  if (b && b.bs && b.bs.k === 'volley' && b.bs.t < 0.68) { ctx.fillStyle = 'rgba(255,60,40,0.55)'; for (let k = 16; k < 170; k += 7) { const x = b.x + Math.cos(b.bs.ang) * k, y = b.y + Math.sin(b.bs.ang) * k; if (opaqueAt(x, y)) break; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } }
}

// ---------------------------------------------------------------- walls
// Seen from above: a cut through the wall (brick / concrete core between plaster lips), and on the south
// side the wall's front face with paint, dirt and a skirting board. Deep masonry fades to black.
const FACE = 9;
const WALLS = {
  green:  { core: 'brick', b: ['#6e3a2c', '#7c4434', '#5e3026'], mort: '#8a7d70', lip: '#b4aea0', up: '#b8b2a2', low: '#3f6a58', line: '#2a4a3c', kind: 'paint' },
  blue:   { core: 'brick', b: ['#6e3a2c', '#7c4434', '#5e3026'], mort: '#8a7d70', lip: '#b0acaa', up: '#b4b0aa', low: '#3c5c7c', line: '#28405a', kind: 'paint' },
  brown:  { core: 'brick', b: ['#74463a', '#663a2e', '#825040'], mort: '#8e8274', lip: '#b0a690', up: '#b6a98c', low: '#74502e', line: '#4e341c', kind: 'paint' },
  beton:  { core: 'conc', b: ['#6c6c68', '#62625e', '#767672'], mort: '#55554f', lip: '#93938c', up: '#8a8a82', low: '#7c7c74', line: '#5a5a54', kind: 'slab' },
  brick:  { core: 'brick', b: ['#7e3c2a', '#8c4834', '#6c3022'], mort: '#9a8c7c', lip: '#a8583e', up: '#8e4632', low: '#7a3828', line: '#5a2a1e', kind: 'brick' },
  metal:  { core: 'conc', b: ['#4c5258', '#444a50', '#565c62'], mort: '#383d42', lip: '#7e8890', up: '#5e7884', low: '#4c6470', line: '#7a4a2c', kind: 'metal' },
  rock:   { core: 'conc', b: ['#7a6e56', '#6c614b', '#8a7d62'], mort: '#5a503e', lip: '#a09272', up: '#8c7f64', low: '#74684f', line: '#5a503e', kind: 'slab' },
  shower: { core: 'conc', b: ['#4a5a4a', '#415041', '#546654'], mort: '#2c382c', lip: '#72826a', up: '#66785e', low: '#50624c', line: '#33422f', kind: 'tiles' },
  hull:   { core: 'conc', b: ['#2e3a3c', '#283234', '#364446'], mort: '#1c2426', lip: '#5e7074', up: '#4a5c60', low: '#3a4a4e', line: '#6a4028', kind: 'metal' },
  soot:   { core: 'brick', b: ['#4a2a22', '#3e241e', '#583228'], mort: '#2e2824', lip: '#6a4a3c', up: '#54342a', low: '#442820', line: '#241814', kind: 'brick' },
  plant:  { core: 'brick', b: ['#6e3a2c', '#5e3026', '#7a4232'], mort: '#6e665a', lip: '#8e8c7c', up: '#8a8a7a', low: '#3e5a52', line: '#24362f', kind: 'paint' },
  acidt:  { core: 'conc', b: ['#5e6444', '#525838', '#6a704c'], mort: '#383e26', lip: '#8a9062', up: '#80865a', low: '#5e6a3a', line: '#3e4a24', kind: 'tiles' },
  iron:   { core: 'conc', b: ['#3a322e', '#302a28', '#463a34'], mort: '#201a18', lip: '#74604e', up: '#5a463a', low: '#46362e', line: '#7a2c14', kind: 'metal' },
  hosp:   { core: 'brick', b: ['#7a4a3c', '#6c4034', '#885444'], mort: '#9a9488', lip: '#c4c8ba', up: '#ccd2c4', low: '#7a9c88', line: '#587866', kind: 'paint' },
  psych:  { core: 'brick', b: ['#7a4a3c', '#6c4034', '#885444'], mort: '#9a9488', lip: '#b8b494', up: '#c6bf9c', low: '#84926a', line: '#5c6848', kind: 'paint' },
  chief:  { core: 'brick', b: ['#6e3a2c', '#7c4434', '#5e3026'], mort: '#8e8274', lip: '#b8a680', up: '#c4b78e', low: '#64401f', line: '#3a2210', kind: 'paint' },
  ster:   { core: 'conc', b: ['#7c8a84', '#707e78', '#8a9892'], mort: '#56625c', lip: '#b4c2ba', up: '#b2c4bc', low: '#9aaea4', line: '#74887e', kind: 'tiles' },
  lab:    { core: 'conc', b: ['#54645e', '#4a5a54', '#60706a'], mort: '#35413c', lip: '#88a096', up: '#8ca69a', low: '#708a7e', line: '#4e645a', kind: 'tiles' },
  cold:   { core: 'conc', b: ['#4e5c60', '#445256', '#5a686c'], mort: '#2e383c', lip: '#7a8e94', up: '#6e8288', low: '#58696e', line: '#3e5a4a', kind: 'slab' },
  station: { core: 'brick', b: ['#7e4434', '#6c382a', '#8c5040'], mort: '#9a8e7c', lip: '#c8b888', up: '#ccb884', low: '#7c5c32', line: '#50381c', kind: 'paint' },
  wagon:  { core: 'conc', b: ['#3e4a44', '#36423c', '#48544e'], mort: '#262e2a', lip: '#8c8468', up: '#8a7a56', low: '#6a5a3c', line: '#3c3020', out: '#27503c', band: '#b8a45c', kind: 'wagon' },
  wagon2: { core: 'conc', b: ['#3e4448', '#363c40', '#484e52'], mort: '#262a2e', lip: '#8a8478', up: '#8e8a78', low: '#6a665a', line: '#3a3832', out: '#7a2a24', band: '#c0b48c', kind: 'wagon' },
  loco:   { core: 'conc', b: ['#46504a', '#3e4842', '#525c56'], mort: '#2a322e', lip: '#7e8c80', up: '#6c7e6e', low: '#5a6a5c', line: '#7a4a2c', kind: 'metal' },
  cargo:  { core: 'wood', b: ['#5a2e22', '#50281e', '#643628'], mort: '#2c1610', lip: '#7a4a38', up: '#6e3a2a', low: '#5a2e20', line: '#2e1812', kind: 'planks' },
  planks: { core: 'wood', b: ['#5e4630', '#6a5038', '#523c28'], mort: '#3a2a1c', lip: '#80643f', up: '#735634', low: '#654a2c', line: '#3a2a1c', kind: 'planks' },
};
const WALL_SET = [['green', 'blue', 'brown', 'green', 'blue', 'brown', 'green', 'blue', 'beton'], ['brick', 'planks', 'metal', 'beton', 'planks', 'planks', 'metal', 'beton', 'metal'],
  ['trees', 'trees', 'trees', 'trees', 'rock', 'trees', 'beton', 'hull', 'hull'], ['beton', 'brick', 'green', 'metal', 'blue', 'metal', 'brick', 'trash', 'beton'],
  ['brick', 'soot', 'plant', 'acidt', 'plant', 'metal', 'beton', 'hull', 'iron'],
  ['psych', 'hosp', 'hosp', 'hosp', 'ster', 'chief', 'lab', 'cold', 'lab', 'ster'], ['station', 'wagon', 'wagon', 'wagon', 'wagon', 'wagon2', 'cargo', 'wagon2', 'loco']];
function drawTree(px, rnd, x, y) {   // wall of the forest: dark undergrowth, crowns are painted on top afterwards
  const X = x * T, Y = y * T; px(X, Y, '#0d150f', T, T);
  for (let k = 0; k < 14; k++) px(X + (rnd() * T | 0), Y + (rnd() * T | 0), ['#14201a', '#101a12', '#1a2818'][rnd() * 3 | 0], 2, 1);
  if (!isWall(x, y + 1)) { px(X, Y + T - 4, '#1c150e', T, 4); for (let k = 0; k < 3; k++) px(X + 2 + (rnd() * 11 | 0), Y + 6, '#3a2a1c', 2, 9); for (let k = 0; k < 6; k++) px(X + (rnd() * T | 0), Y + T - 3, '#24361e', 1, 3); }
}
const JUNK = ['#5a5248', '#4a443e', '#6a4a34', '#3a4650', '#6e6a5c', '#7a3428', '#36506a', '#48603a', '#8a8472', '#2c2c32'];
function drawTrash(px, rnd, x, y) {   // a mountain of garbage: dark in the middle, lit along the top, sliding down on the south side
  const X = x * T, Y = y * T, n = !isWall(x, y - 1), so = !isWall(x, y + 1), w = !isWall(x - 1, y), e = !isWall(x + 1, y), edge = n || so || w || e; px(X, Y, '#1a1713', T, T);
  for (let k = 0; k < (edge ? 26 : 13); k++) { const a = 2 + (rnd() * 6 | 0), b = 1 + (rnd() * 3 | 0), c = shade(JUNK[rnd() * JUNK.length | 0], edge ? 0 : -34), i = X + (rnd() * (T - a) | 0), j = Y + (rnd() * (T - b) | 0); px(i, j, c, a, b); px(i, j, shade(c, 22), a, 1); }
  if (rnd() < 0.4) { const i = X + 2 + (rnd() * 6 | 0), j = Y + 2 + (rnd() * 6 | 0); px(i, j, '#141418', 7, 6); px(i + 1, j + 1, edge ? '#34343c' : '#222228', 5, 4); px(i + 2, j + 1, edge ? '#5a5a66' : '#30303a', 2, 1); }   // a tied bag
  if (n) for (let k = 0; k < T; k += 2) px(X + k, Y, k % 6 ? '#8a8270' : '#0c0a08', 2, 1 + (rnd() * 2 | 0));
  if (so) { px(X, Y + T - 5, 'rgba(0,0,0,0.45)', T, 5); for (let k = 0; k < 6; k++) px(X + (rnd() * 13 | 0), Y + T - 4 + (rnd() * 3 | 0), JUNK[rnd() * JUNK.length | 0], 3, 1); px(X, Y + T - 1, '#0c0a08', T, 1); }
  if (w) px(X, Y, '#0c0a08', 1, T); if (e) px(X + T - 1, Y, '#0c0a08', 1, T);
}
function drawCrowns(g, rnd) {
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    if (map[y][x] !== '#' || styleAt(x, y) !== 'trees' || rnd() > 0.62) continue;
    const edge = !isWall(x, y + 1) || !isWall(x + 1, y) || !isWall(x - 1, y) || !isWall(x, y - 1), k = edge ? 14 : 0;
    PROPS.crown.draw(g, x * T + 5 + rnd() * 6, y * T + 3 + rnd() * 6, edge ? 9 : 12, rnd, [shade('#0f1d14', k), shade('#16291b', k), shade('#1f3826', k)]);
  }
}
const styleAt = (x, y) => (L.ws && L.ws[x + y * mw]) || (WALL_SET[levelIdx] || WALL_SET[0])[Math.max(0, sectionIdx)];
function drawWalls(px, rnd) {
  let S; const S0 = WALLS[(WALL_SET[levelIdx] || WALL_SET[0])[Math.max(0, sectionIdx)]], W4 = (x, y) => isWall(x, y);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    if (map[y][x] !== '#') continue;
    const st = styleAt(x, y); if (st === 'trees') { drawTree(px, rnd, x, y); continue; } if (st === 'trash') { drawTrash(px, rnd, x, y); continue; }
    S = WALLS[st] || S0;
    const X = x * T, Y = y * T, n = W4(x, y - 1), so = W4(x, y + 1), w = W4(x - 1, y), e = W4(x + 1, y);
    if (n && so && w && e && W4(x - 1, y - 1) && W4(x + 1, y - 1) && W4(x - 1, y + 1) && W4(x + 1, y + 1)) {   // inside the building mass
      px(X, Y, '#121015', T, T); for (let k = 0; k < 5; k++) px(X + (rnd() * T | 0), Y + (rnd() * T | 0), '#1a171d'); continue;
    }
    const topH = so ? T : T - FACE;
    // core
    px(X, Y, S.mort, T, topH);
    if (S.core === 'brick') {
      for (let r = 0; r * 4 < topH; r++) for (let k = -1; k < 3; k++) {
        const bx = k * 8 + (r % 2 ? 4 : 0), x0 = Math.max(0, bx), x1 = Math.min(T, bx + 7), h = Math.min(3, topH - r * 4);
        if (x1 > x0) { const col = S.b[rnd() * 3 | 0]; px(X + x0, Y + r * 4, col, x1 - x0, h); px(X + x0, Y + r * 4, shade(col, 12), x1 - x0, 1); }
      }
    } else if (S.core === 'wood') { for (let r = 0; r < topH; r += 4) { px(X, Y + r, S.b[rnd() * 3 | 0], T, Math.min(3, topH - r)); if (rnd() < 0.4) px(X + (rnd() * 14 | 0), Y + r + 1, S.mort, 2, 1); } }
    else { px(X, Y, S.b[0], T, topH); for (let k = 0; k < 22; k++) px(X + (rnd() * T | 0), Y + (rnd() * topH | 0), S.b[1 + (rnd() * 2 | 0)]); if (x % 4 === 0) px(X, Y, S.mort, 1, topH); }
    if (rnd() < 0.35) for (let k = 0; k < 6; k++) px(X + (rnd() * T | 0), Y + (rnd() * topH | 0), 'rgba(210,200,185,0.35)');   // dust and crumbs
    px(X, Y, 'rgba(8,6,12,0.28)', T, topH);   // the top of the wall is above the lamps
    // plaster lips on every open side
    if (!w) { px(X, Y, '#15121a', 1, topH); px(X + 1, Y, S.lip, 2, topH); px(X + 3, Y, 'rgba(0,0,0,0.35)', 1, topH); }
    if (!e) { px(X + T - 1, Y, '#15121a', 1, topH); px(X + T - 3, Y, shade(S.lip, -22), 2, topH); px(X + T - 4, Y, 'rgba(0,0,0,0.25)', 1, topH); }
    if (!n) { px(X, Y, '#15121a', T, 1); px(X, Y + 1, S.lip, T, 2); }
    if (!so) {   // front face
      const F = Y + topH;
      px(X, F - 2, shade(S.lip, 14), T, 2);
      px(X, F, S.up, T, FACE); px(X, F, 'rgba(0,0,0,0.28)', T, 1);
      if (S.kind === 'paint') {
        px(X, F + 3, S.low, T, FACE - 3); px(X, F + 3, S.line, T, 1); px(X, F + FACE - 2, shade(S.low, -26), T, 2);
        for (let k = 0; k < 5; k++) px(X + (rnd() * T | 0), F + 1 + (rnd() * 6 | 0), 'rgba(30,24,20,0.25)', 1 + (rnd() * 2 | 0), 1);
        if (rnd() < 0.22) { const cx = X + 2 + (rnd() * 9 | 0); const pc = shade(S.up, -30), pw = 2 + (rnd() * 4 | 0); px(cx, F + 5, pc, pw, 1); px(cx + (rnd() * 2 | 0), F + 6, pc, Math.max(1, pw - 1), 1); if (rnd() < 0.5) px(cx + pw - 1, F + 4, pc, 1, 1); if (pw > 3) px(cx + 1, F + 5, S.b[0], 2, 1); }   // peeled to plaster / brick
        if (rnd() < 0.07) { const g = ['#1a1a1e', '#a02020', '#2a3a8a'][rnd() * 3 | 0], cx = X + 2 + (rnd() * 6 | 0); for (let k = 0; k < 7; k++) px(cx + k, F + 1 + ((k * 3 + x) % 4), g); }   // scrawl
      } else if (S.kind === 'brick') {
        px(X, F + 1, S.mort, T, FACE - 1);
        for (let r = 0; r < 3; r++) for (let k = -1; k < 3; k++) { const bx = k * 8 + (r % 2 ? 4 : 0), x0 = Math.max(0, bx), x1 = Math.min(T, bx + 7); if (x1 > x0) px(X + x0, F + 1 + r * 3, S.b[rnd() * 3 | 0], x1 - x0, 2); }
      } else if (S.kind === 'metal') {
        for (let k = 0; k < T; k += 4) { px(X + k, F + 1, shade(S.up, 18), 1, FACE - 1); px(X + k + 2, F + 1, S.low, 2, FACE - 1); }
        for (let k = 0; k < 3; k++) if (rnd() < 0.5) px(X + (rnd() * 14 | 0), F + 2 + (rnd() * 4 | 0), S.line, 2, 1 + (rnd() * 4 | 0));   // rust runs
      } else if (S.kind === 'tiles') {
        for (let k = 0; k < T; k += 4) px(X + k, F + 1, S.line, 1, FACE - 1); for (let k = 3; k < FACE; k += 3) px(X, F + k, S.line, T, 1);
        for (let k = 0; k < 5; k++) if (rnd() < 0.5) px(X + 1 + (rnd() * 3 | 0) * 4, F + 1 + (rnd() * 3 | 0) * 3, ['#3a4636', '#7c8c70', '#2a2f28'][rnd() * 3 | 0], 3, 2);   // missing and stained tiles
        for (let k = 0; k < 2; k++) if (rnd() < 0.6) px(X + (rnd() * 15 | 0), F + 2, 'rgba(24,40,18,0.55)', 1, 3 + (rnd() * 4 | 0));
      } else if (S.kind === 'wagon') {   // inside: wood veneer and dark windows; outside: the painted side with lit ones
        const o = (map[y + 1] || [])[x] === 'W', c0 = o ? S.out : S.up; px(X, F + 1, c0, T, FACE - 1); px(X, F + FACE - 2, shade(c0, -28), T, 2); px(X, F + 6, o ? S.band : S.low, T, 1); if (x % 4 === 0) px(X, F + 1, shade(c0, -34), 1, FACE - 1);
        if (x % 4 === 1 || x % 4 === 2) { const a = x % 4 === 1 ? 3 : 0; px(X + a, F + 1, '#a8a898', 13, 5); px(X + a + (a ? 1 : 0), F + 2, o ? '#c89a4c' : '#111826', 12, 3); if (o) px(X + a + 2, F + 2, '#e8c880', 5, 1); else px(X + a + 3 + (x % 5), F + 2, '#2c3a54', 3, 1); }
      } else if (S.kind === 'planks') {
        for (let k = 0; k < T; k += 4) { const col = shade(S.up, (rnd() * 24 | 0) - 14); px(X + k, F + 1, col, 3, FACE - 1); px(X + k + 3, F + 1, S.line, 1, FACE - 1); if (rnd() < 0.5) px(X + k + 1, F + 2, '#1a1410'); }
      } else { if (x % 3 === 0) px(X, F + 1, S.line, 1, FACE - 1); for (let k = 0; k < 6; k++) px(X + (rnd() * T | 0), F + 1 + (rnd() * 7 | 0), S.low, 2, 1); if (rnd() < 0.3) px(X + (rnd() * 14 | 0), F + 1, 'rgba(30,26,20,0.35)', 1, 4 + (rnd() * 4 | 0)); }
      for (let k = 0; k < 3; k++) px(X, F + FACE - 1 - k, `rgba(0,0,0,${0.3 - k * 0.09})`, T, 1);   // grime near the floor
      if (!w) px(X, F, '#15121a', 1, FACE); if (!e) px(X + T - 1, F, '#15121a', 1, FACE);
      px(X, Y + T - 1, '#15121a', T, 1);
    }
    if (rnd() < 0.05) { let cx = X + 4 + (rnd() * 8 | 0), cy = Y; for (let k = 0; k < topH; k++) { px(cx, cy + k, 'rgba(10,8,10,0.6)'); cx = clamp(cx + (rnd() * 3 | 0) - 1, X, X + T - 1); } }   // crack
  }
}
// blood that flies into a wall stays on it and runs down
function wallBlood(x, y, col) {
  if (!dctx || !isWall(Math.floor(x / T), Math.floor(y / T))) return;
  dctx.fillStyle = col; dctx.fillRect(Math.floor(x), Math.floor(y), Math.random() < 0.3 ? 2 : 1, randi(1, 4));
}
// ---------------------------------------------------------------- level art
const WATERY = new Set(['W', 'w', 's']);
// what stands in the channels of the factory
const LIQ = {
  metal: { base: '#a83208', sp: ['#e8640e', '#ffa428', '#7a1e06', '#ff8018'], streak: 'rgba(255,226,130,0.75)', crust: '#34120a', glint: 'rgba(255,236,150,0.8)' },
  acid:  { base: '#2a6416', sp: ['#3a8420', '#52a82a', '#1e4a10'], streak: 'rgba(190,255,110,0.4)', glint: 'rgba(200,255,130,0.6)' },
  oil:   { base: '#0b0b0f', sp: ['#111117', '#17151d', '#08080b'], streak: 'rgba(130,100,150,0.28)', glint: 'rgba(160,150,190,0.3)' },
  sewage: { base: '#2c3018', sp: ['#3c4022', '#262a13', '#4a4c25', '#1e2210'], streak: 'rgba(150,150,90,0.3)', crust: '#1a1a0e', glint: 'rgba(180,185,120,0.3)' },
  formalin: { base: '#5e6236', sp: ['#6c7040', '#54582e', '#787c4a'], streak: 'rgba(214,214,150,0.35)', glint: 'rgba(230,230,170,0.4)' },
};
function drawLiquid(x, y, px, rnd, sp) {
  const X = x * T, Y = y * T, Q = LIQ[L.liq], out = (i, j) => (map[y + j] || [])[x + i] !== 'W'; px(X, Y, Q.base, T, T); sp(X, Y, 20, Q.sp); for (let k = 0; k < 2; k++) if (rnd() < 0.6) px(X + (rnd() * 9 | 0), Y + (rnd() * 15 | 0), Q.streak, 3 + (rnd() * 4 | 0), 1);
  if (Q.crust) for (let k = 0; k < 3; k++) if (rnd() < 0.55) { const a = X + (rnd() * 11 | 0), b = Y + (rnd() * 12 | 0); px(a, b, Q.crust, 4, 2); px(a + 1, b + 2, Q.crust, 3, 1); }
  if (out(0, -1)) { px(X, Y, '#1a1a1c', T, 5); px(X, Y, '#6e706c', T, 1); px(X, Y + 1, '#3e403e', T, 2); } if (out(0, 1)) { px(X, Y + T - 3, '#1a1a1c', T, 3); px(X, Y + T - 2, '#5a5c58', T, 1); } if (out(-1, 0)) { px(X, Y, '#1a1a1c', 3, T); px(X, Y, '#5a5c58', 1, T); } if (out(1, 0)) { px(X + T - 3, Y, '#1a1a1c', 3, T); px(X + T - 1, Y, '#5a5c58', 1, T); }
}
function drawGround(t, x, y, px, rnd, sp, isT) {
  const X = x * T, Y = y * T; if (t === 'W' && L.liq === 'rail') return;   // the ground runs away under the train: see drawTrack
  if (t === 'W' && L.liq) { drawLiquid(x, y, px, rnd, sp); return; }
  if (t === 'l') { const o = ((x >> 1) + (y >> 1)) & 1; px(X, Y, o ? '#84978a' : '#7c8f82', T, T); if (!(x & 1)) px(X, Y, '#6a7c70', 1, T); if (!(y & 1)) px(X, Y, '#6a7c70', T, 1); sp(X, Y, 7, ['#74877a', '#90a396', '#6e7a68']); if (rnd() < 0.2) px(X + (rnd() * 9 | 0), Y + (rnd() * 14 | 0), 'rgba(30,34,30,0.28)', 3 + (rnd() * 5 | 0), 1); }
  else if (t === 'j') { px(X, Y, '#94a29a', T, T); for (let k = 0; k < 16; k += 8) { px(X + k, Y, '#6a7870', 1, T); px(X, Y + k, '#6a7870', T, 1); } for (let k = 0; k < 2; k++) px(X + 1 + (rnd() * 2 | 0) * 8, Y + 1 + (rnd() * 2 | 0) * 8, ['#8a988e', '#9eaca2', '#7c8a78', '#867e66'][rnd() * 4 | 0], 7, 7); sp(X, Y, 5, ['#6e7a66', '#a8b4aa', '#7a5a48']); }
  else if (t === 'u') { px(X, Y, '#a0946e', T, T); for (let k = 0; k < 16; k++) { px(X + k, Y + (k + 8) % 16, '#7e7352'); px(X + k, Y + (23 - k) % 16, '#7e7352'); } px(X + 8, Y, '#5e5438'); px(X, Y + 8, '#5e5438'); sp(X, Y, 7, ['#92865f', '#ada27c', '#6e5e3e']); }
  else if (t === 'r') { px(X, Y, '#4c5456', T, T); sp(X, Y, 10, ['#454d4f', '#555d60', '#5a4634']); px(X, Y, '#363c3e', 1, T); px(X + 1, Y, '#626c6e', 1, T); if (x % 3 === 0) px(X + 8, Y, '#3c4244', 1, T); const q = j => (map[y + j] || [])[x] === 'W'; if (q(-1)) { px(X, Y, '#22272a', T, 1); px(X, Y + 1, '#6a7476', T, 2); } if (q(1)) { px(X, Y + T - 6, 'rgba(0,0,0,0.3)', T, 5); px(X, Y + T - 1, '#1a1e20', T, 1); } if (rnd() < 0.18) px(X + 2 + (rnd() * 9 | 0), Y + (rnd() * 10 | 0), 'rgba(110,60,30,0.5)', 2, 2 + (rnd() * 4 | 0)); }
  else if (t === 'x') { px(X, Y, '#1c1c1f', T, T); for (let k = 0; k < 16; k += 4) { px(X + k, Y, '#2e2e33', 2, T); px(X + k + 3, Y, '#0e0e10', 1, T); } if ((map[y - 1] || [])[x] !== 'x') px(X, Y, '#3a3a40', T, 1); if ((map[y + 1] || [])[x] !== 'x') px(X, Y + T - 1, '#0a0a0c', T, 1); }
  else if (t === 'n') { px(X, Y, '#5e2826', T, T); sp(X, Y, 16, ['#542220', '#6a302c', '#4a1e1c']); const q = j => (map[y + j] || [])[x] !== 'n'; if (q(-1)) { px(X, Y, '#4a3c2a', T, 2); px(X, Y + 3, '#a8864a', T, 1); } if (q(1)) { px(X, Y + T - 2, '#4a3c2a', T, 2); px(X, Y + T - 4, '#a8864a', T, 1); } if (rnd() < 0.2) px(X + (rnd() * 10 | 0), Y + 3 + (rnd() * 9 | 0), 'rgba(16,8,8,0.35)', 5, 2); }
  else if (t === '*') {   // snow; at the edge of the roof it hangs over the drop
    px(X, Y, '#bcc4d2', T, T); sp(X, Y, 30, ['#c8d0dc', '#b0b9c8', '#d2d8e2']); if (rnd() < 0.3) px(X + (rnd() * 9 | 0), Y + (rnd() * 13 | 0), '#a4aebe', 4 + (rnd() * 3 | 0), 1);
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (isT(x + dx, y + dy, 'V')) for (let k = 0; k < T; k += 2) { const h = 1 + (rnd() * 3 | 0), q = dy ? [X + k, dy < 0 ? Y : Y + T - h, 2, h] : [dx < 0 ? X : X + T - h, Y + k, h, 2]; px(q[0], q[1], '#0a0c14', q[2], q[3]); if (dy) px(X + k, dy < 0 ? Y + h : Y + T - h - 2, '#5c6474', 2, 2); else px(dx < 0 ? X + h : X + T - h - 2, Y + k, '#5c6474', 2, 2); }
  }
  else if (t === 'o') { px(X, Y, '#9aa2b0', T, T); sp(X, Y, 34, ['#a8b0be', '#8a92a2', '#b6bdc9', '#7e8696']); if (rnd() < 0.4) px(X + (rnd() * 10 | 0), Y + (rnd() * 13 | 0), '#767e8e', 4, 2); }
  else if (t === 'a') { px(X, Y, '#3a3d46', T, T); sp(X, Y, 22, ['#444852', '#32353d', '#565c68']); if (rnd() < 0.5) px(X + (rnd() * 9 | 0), Y + (rnd() * 14 | 0), '#7c8494', 3 + (rnd() * 4 | 0), 1); for (const d of [-1, 1]) if (isT(x, y + d, 'o')) for (let k = 0; k < T; k += 2) px(X + k, d < 0 ? Y : Y + T - 3, rnd() < 0.7 ? '#a8b0be' : '#7e8696', 2, 1 + (rnd() * 3 | 0)); }
  else if (t === 'V') {   // the yard, nine floors down: paths, snow, a lamp here and there
    px(X, Y, '#070910', T, T); const n = Math.sin(x * 0.7) + Math.sin(y * 0.9 + x * 0.2); if (n > 0.5) sp(X, Y, 16, ['#0f131e', '#121724']); else sp(X, Y, 7, ['#0b0e17', '#0f131e']);
    if ((x * 7 + y * 13) % 29 === 0) { px(X + 5, Y + 6, '#1c1a18', 6, 4); px(X + 7, Y + 7, '#6a5430', 2, 2); px(X + 7, Y + 7, '#c89a50'); } if ((x * 5 + y * 11) % 17 === 0) { px(X + 3, Y + 4, '#131a18', 3, 3); px(X + 9, Y + 9, '#131a18', 3, 3); } if ((x * 3 + y * 17) % 37 === 0) { px(X + 4, Y + 5, '#1a1c26', 6, 3); px(X + 9, Y + 6, '#4a1414'); }
    if (isT(x, y - 1, '*')) for (let k = 0; k < 10; k++) px(X, Y + k, `rgba(0,0,0,${(0.8 - k * 0.08).toFixed(2)})`, T, 1);
  }
  if (t === 'h') { px(X, Y, '#464640', T, T); sp(X, Y, 14, ['#3e3e38', '#4e4e48', '#383832', '#50483c']); if (y % 4 === 0) px(X, Y, '#383834', T, 1); if (x % 4 === 0) px(X, Y, '#383834', 1, T); if (rnd() < 0.12) px(X + (rnd() * 8 | 0), Y + (rnd() * 12 | 0), 'rgba(14,12,14,0.3)', 7, 3); }
  else if (t === 'k') { px(X, Y, '#3a3c3c', T, T); for (let j = 0; j < 16; j += 4) for (let i = 0; i < 16; i += 4) { const f = ((i + j) >> 2) & 1; px(X + i + 1, Y + j + 1, '#4a4e4e', f ? 2 : 1, f ? 1 : 2); } px(X, Y, '#2a2c2c', T, 1); px(X, Y, '#2a2c2c', 1, T); sp(X, Y, 6, ['#5a3a24', '#2e3030', '#4e3424']); }
  else if (t === 'e') { px(X, Y, '#2e2824', T, T); sp(X, Y, 28, ['#26211e', '#38302a', '#201c1a', '#423830']); if (rnd() < 0.15) px(X + (rnd() * 12 | 0), Y + (rnd() * 14 | 0), '#5a3420', 2, 1); }
  else if (BELT[t]) { const hz = BELT[t][0], a = BELT[(map[y - 1] || [])[x]], b = BELT[(map[y + 1] || [])[x]], l = BELT[map[y][x - 1]], r = BELT[map[y][x + 1]]; px(X, Y, '#1d1d1f', T, T); sp(X, Y, 8, ['#161618', '#26262a', '#30241c']); if (hz) { if (!a) { px(X, Y, '#12120f', T, 2); px(X, Y, '#8a7424', T, 1); } if (!b) { px(X, Y + T - 2, '#12120f', T, 2); px(X, Y + T - 1, '#8a7424', T, 1); } } else { if (!l) px(X, Y, '#8a7424', 1, T); if (!r) px(X + T - 1, Y, '#8a7424', 1, T); } }
  else if (t === '"') { px(X, Y, '#2e3c24', T, T); sp(X, Y, 26, ['#263420', '#38482a', '#42522e', '#2a3622']); if (rnd() < 0.4) for (let k = 0; k < 4; k++) px(X + (rnd() * 14 | 0), Y + (rnd() * 12 | 0), '#4e6034', 1, 3); }
  else if (t === 'p') { px(X, Y, '#4a3a26', T, T); sp(X, Y, 24, ['#3e3020', '#5a462c', '#54412a', '#6a5030']); }
  else if (t === 'i') { px(X, Y, '#a08c60', T, T); sp(X, Y, 26, ['#948056', '#ac986c', '#8a7750', '#b8a478']); if (rnd() < 0.2) px(X + (rnd() * 10 | 0), Y + (rnd() * 14 | 0), '#8a7750', 6, 1); }
  else if (t === 'b') { px(X, Y, '#2a2016', T, T); for (let k = 0; k < 4; k++) { const c = ['#6e5636', '#7a6040', '#64502f'][rnd() * 3 | 0]; px(X + k * 4, Y, c, 3, T); px(X + k * 4, Y, shade(c, 14), 1, T); if (rnd() < 0.3) px(X + k * 4 + 1, Y + (rnd() * 14 | 0), '#2a2016', 1, 2); } }
  else if (t === 'g') { px(X, Y, '#2a3234', T, T); for (let k = 0; k < 16; k += 4) { px(X, Y + k, '#465256', T, 1); px(X + k, Y, '#3a464a', 1, T); } px(X, Y, '#566468', T, 1); sp(X, Y, 3, ['#5a3a24', '#1c2224']); }
  else if (t === 'v') { px(X, Y, '#4a5558', T, T); sp(X, Y, 10, ['#424c50', '#56646a']); for (let k = 0; k < 3; k++) { const w = 3 + (rnd() * 7 | 0); px(X + (rnd() * (T - w) | 0), Y + (rnd() * 15 | 0), 'rgba(150,190,210,0.35)', w, 1); } px(X, Y, 'rgba(20,40,60,0.35)', T, T); }
  else if (t === 'q') { px(X, Y, '#5c6c58', T, T); for (let k = 0; k < 16; k += 4) { px(X + k, Y, '#36432f', 1, T); px(X, Y + k, '#36432f', T, 1); } for (let k = 0; k < 4; k++) px(X + 1 + (rnd() * 4 | 0) * 4, Y + 1 + (rnd() * 4 | 0) * 4, ['#4c5b48', '#69795f', '#465236', '#2f3a2c'][rnd() * 4 | 0], 3, 3); sp(X, Y, 5, ['#2c3a24', '#74826a', '#5a4a30']); }
  else if (t === 's') { px(X, Y, '#2c2f1c', T, T); sp(X, Y, 30, ['#24281a', '#363a22', '#3e4426', '#1e2216']); for (let k = 0; k < 3; k++) if (rnd() < 0.5) px(X + (rnd() * 12 | 0), Y + (rnd() * 14 | 0), '#56602e', 3, 2); if (rnd() < 0.4) px(X + (rnd() * 12 | 0), Y + (rnd() * 14 | 0), '#141810', 3, 1); }
  else if (t === 'w') { px(X, Y, '#2c4244', T, T); sp(X, Y, 16, ['#28393a', '#345052', '#3c5a58']); for (let k = 0; k < 2; k++) px(X + (rnd() * 9 | 0), Y + (rnd() * 15 | 0), 'rgba(150,190,190,0.3)', 5, 1); }
  else if (t === 'W') { px(X, Y, '#10232c', T, T); sp(X, Y, 12, ['#0d1c24', '#152c36', '#183440']); if (rnd() < 0.4) px(X + (rnd() * 9 | 0), Y + (rnd() * 15 | 0), 'rgba(110,160,180,0.25)', 5, 1); }
  // ragged bank where the ground gives way to water or mire
  const depth = q => q === 'W' ? 3 : q === 's' ? 2 : q === 'w' ? 1 : 0;
  if (WATERY.has(t)) for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const q = isWall(x + dx, y + dy) ? '#' : (map[y + dy] || [])[x + dx]; if (q === undefined || q === '#' || q === 'b' || depth(q) >= depth(t)) continue;
    const col = { '"': '#2e3c24', p: '#4a3a26', i: '#a08c60', w: '#2c4244', s: '#2c2f1c' }[q] || '#4a463c';
    for (let k = 0; k < T; k += 2) { const h = 1 + (rnd() * 4 | 0); if (dy) px(X + k, dy < 0 ? Y : Y + T - h, col, 2, h); else px(dx < 0 ? X : X + T - h, Y + k, col, h, 2); if (dy < 0) px(X + k, Y + h, 'rgba(0,0,0,0.4)', 2, 1); }
  }
}
// ---- walls that come down: cracked plaster with a pipe or a cable showing
let weak = new Map();
function drawWeak(px, w) {
  const X = w.x * T, Y = w.y * T, r = mkRng(w.x * 91 + w.y * 37), v = !!w.dx;   // v: the wall runs north-south
  for (let k = 0; k < 9; k++) { const o = k - 4, h = 2 + (r() * 3 | 0); if (v) px(X + 8 - h, Y + 8 + o, '#1c1614', h * 2, 1); else px(X + 8 + o, Y + 8 - h, '#1c1614', 1, h * 2); }
  const line = (o, col, n) => v ? px(X + 7 + o, Y + 3, col, n, 10) : px(X + 3, Y + 7 + o, col, 10, n);
  if (w.t === 'steam') { line(-1, '#5a4030', 4); line(0, '#9a7a5a', 1); } else { line(-1, '#0c0c0e', 1); line(1, '#8a2018', 1); line(2, '#b08a20', 1); }
  for (let s = 0; s < 3; s++) { let cx = X + 8, cy = Y + 8; const a = r() * TAU; for (let k = 0; k < 9; k++) { cx += Math.cos(a + (r() - 0.5) * 1.6); cy += Math.sin(a + (r() - 0.5) * 1.6); px(clamp(Math.round(cx), X, X + T - 1), clamp(Math.round(cy), Y, Y + T - 1), 'rgba(8,6,8,0.75)'); } }
}
// (dx, dy): the way the blow went. The pipe blows, or the cable falls, on the far side
function hitWeak(tx, ty, dmg, ux, uy, byPlayer) {
  const w = weak.get(tx + ty * mw); if (!w) return false;
  w.hp -= dmg; if (w.hp > 0) return false;
  weak.delete(tx + ty * mw);
  const s = (w.dx ? ux : uy) < 0 ? -1 : 1, dx = w.dx * s, dy = w.dy * s, X = tx * T, Y = ty * T, cx = X + 8, cy = Y + 8, f = map[ty + dy][tx + dx];
  map[ty][tx] = 'v'.includes(f) ? ',' : f; flowTimer = 0; lightCache.clear(); dctx.clearRect(X, Y, T, T);
  const old = levelCanvas, g = old.getContext('2d'); buildLevelCanvas(); g.drawImage(levelCanvas, X - T, Y - T, T * 3, T * 3, X - T, Y - T, T * 3, T * 3); levelCanvas = old;
  // ragged ends, and what was inside
  const col = (WALLS[styleAt(tx, ty)] || WALLS.beton).b, px = (x, y, c, a = 1, b = 1) => { g.fillStyle = c; g.fillRect(x, y, a, b); };
  for (let k = 0; k < T; k += 2) for (const e of [0, 1]) { const h = randi(0, 4); if (!h) continue; const c = col[k % 3]; if (w.dx) { px(X + k, e ? Y + T - h : Y, c, 2, h); px(X + k, e ? Y + T - h : Y + h - 1, '#15121a', 2, 1); } else { px(e ? X + T - h : X, Y + k, c, h, 2); px(e ? X + T - h : X + h - 1, Y + k, '#15121a', 1, 2); } }
  const pc = w.t === 'steam' ? '#8a6a4c' : '#141416'; if (w.dx) { px(X + 7, Y, pc, 2, 4); px(X + 7, Y + 12, pc, 2, 4); } else { px(X, Y + 7, pc, 4, 2); px(X + 12, Y + 7, pc, 4, 2); }
  for (let k = 0; k < 9; k++) { const x = cx + rand(-11, 11) + dx * rand(-3, 12), y = cy + rand(-11, 11) + dy * rand(-3, 12); if (!isWall(Math.floor(x / T), Math.floor(y / T))) stain('rubble', x, y); }
  for (let k = 0; k < 46; k++) particles.push({ x: cx + rand(-6, 6), y: cy + rand(-6, 6), vx: dx * rand(0, 130) + rand(-60, 60), vy: dy * rand(0, 130) + rand(-60, 60), life: rand(0.2, 0.7), col: k % 3 ? col[k % 3] : 'rgba(190,182,170,0.6)', decal: k % 4 === 0, size: 1 + (k & 1) });
  AudioSys.sfx('crack'); AudioSys.sfx('thud'); AudioSys.sfx('chop'); shake = Math.max(shake, 4); makeNoise(cx, cy, 200);
  const h = { t: w.t, burst: true, x: tx, y: ty, dx, dy, ph: 'warn', k: 0.45, on: w.t === 'steam' ? 2.6 : 2.2, off: 1, last: true, n: 0, byPlayer, cx, cy };
  if (w.t === 'steam') { let n = 0; while (n < 4 && !opaque(tx + dx * (n + 1), ty + dy * (n + 1))) n++; h.len = n + 0.5; }
  else { h.cells = [[tx, ty]]; h.set = new Set([tx + ty * mw]); for (let q = 0; q < h.cells.length; q++) { const [a, b] = h.cells[q]; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + i, y = b + j, id = x + y * mw; if (h.set.has(id) || solid(x, y) || (x - tx) * dx + (y - ty) * dy < 1 || Math.abs(x - tx) + Math.abs(y - ty) > 3) continue; h.set.add(id); h.cells.push([x, y]); } } for (const [a, b] of h.cells) DECOR.puddle(dctx, a * T + rand(4, 12), b * T + rand(4, 12), mkRng(Math.random() * 1e9 | 0)); }
  hazards.push(h); return true;
}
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
    } else drawGround(t, x, y, px, rnd, sp, isT);
    if (t !== '#') { if (isWall(x, y - 1)) for (let k = 0; k < 7; k++) px(X, Y + k, `rgba(0,0,0,${(0.42 - k * 0.055).toFixed(2)})`, T, 1); if (isWall(x - 1, y)) for (let k = 0; k < 4; k++) px(X + k, Y, `rgba(0,0,0,${(0.26 - k * 0.06).toFixed(2)})`, 1, T); }
  }
  const isFloorPx = (x, y) => !isWall(Math.floor(x / T), Math.floor(y / T));
  for (const d of L.decor) { const f = DECOR[d.type]; if (f) f(g, d.x, d.y, mkRng(d.x * 73 + d.y * 151 + 1), isFloorPx); }
  for (const p of liveProps) if (!p.art && !p.gone) PROPS[p.type].draw(g, p.x * T, p.y * T, mkRng(p.x * 977 + p.y * 331 + 7), p.v);   // flat things first
  for (const p of liveProps) if (p.under) g.drawImage(p.under, p.x * T - ART_PAD, p.y * T - ART_PAD);
  for (const p of liveProps) if (p.art) g.drawImage(p.art, p.x * T - ART_PAD, p.y * T - ART_PAD);
  drawWalls(px, rnd); for (const d of L.over || []) if (isWall(Math.floor(d.x / T), Math.floor(d.y / T))) DECOR[d.type](g, d.x, d.y, mkRng(d.x * 73 + d.y * 151 + 1)); drawCrowns(g, rnd); for (const w of weak.values()) drawWeak(px, w); drawHoles(px);
  levelCanvas = c;
}

// ---------------------------------------------------------------- sprites
// Drawn at double detail: 64x64 canvas in half-pixel units, shown at 32x32 on the 2x-res screen.
const spriteCache = {};
const OILC = ['#0a0a0e', '#17161c', '#241c16'];
const BLOODC = ['#8a0e0e', '#6a0808', '#a81818', '#4e0606', '#7a0a0a'];
const sh = (col, a) => shade(col.length === 4 ? '#' + col[1] + col[1] + col[2] + col[2] + col[3] + col[3] : col, a);
// blood on whatever is held: ragged 2 px patches, thicker towards the end that does the work; the shape stays readable
function soakPx(g, w, h, x0, len, wb, wet, seed) {
  const id = g.getImageData(0, 0, w, h), d = id.data, dens = (wet ? [0, 0.34, 0.54, 0.72, 0.86] : [0, 0.2, 0.34, 0.48, 0.6])[wb];
  for (let y = 0; y < h; y++) for (let x = x0; x < w; x++) {
    const i = (y * w + x) * 4; if (d[i + 3] < 200) continue;
    const n = Math.abs(Math.sin((x >> 1) * 127.1 + (y >> 1) * 311.7 + seed * 17.3) * 43758.5) % 1; if (n > dens * (0.7 + 0.5 * Math.min(1, (x - x0) / len))) continue;
    const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, c = l > 165 ? [178, 26, 26] : l > 90 ? [138, 14, 14] : l > 45 ? [106, 8, 8] : [84, 8, 8];
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
  g.putImageData(id, 0, 0);
}
const wbOf = a => a.weapon && WEAP[a.weapon] ? Math.min(4, Math.floor(a.wb || 0)) : 0;
function smearWeapon(a, n) { if (a.weapon && a.weapon !== 'none') { a.wb = Math.min(4.9, (a.wb || 0) + n); if (n > 1) a.drip = 2.2; } }
const redHands = () => Math.min(2.9, heroBlood * 0.6);   // what bloody hands leave on a clean weapon
function dripWeapon(a, dt) {   // a wet blade drips for a while
  if (!(a.drip > 0)) return; a.drip -= dt; if (!a.weapon) { a.drip = 0; return; }
  if (Math.random() < a.drip * dt * 7) { const l = 9 + Math.random() * 4; dpx(a.x + Math.cos(a.ang) * l - Math.sin(a.ang) * 3, a.y + Math.sin(a.ang) * l + Math.cos(a.ang) * 3, Math.random() < 0.5 ? C.blood : C.blood2, Math.random() < 0.3 ? 2 : 1); }
}
// knives: no two alike. [length of the blade, how far it is tilted in the hand, depth of the blade], in half pixels
const KNIVES = [[11, 0, 3], [9, -0.14, 3], [13, 0.06, 3], [10, 0.16, 4], [12, -0.08, 3], [8, 0.1, 3], [13, -0.16, 4], [10, -0.04, 4]];
const newKnife = () => Math.random() * KNIVES.length | 0;
function knifeArt(put, kv, x0, y0) {   // straight back, curved edge that runs out into a point
  const [L, tilt, H] = KNIVES[kv] || KNIVES[0], P = (x, y, c) => put(x0 + x, y0 + y + Math.round(x * tilt), c), wood = ['#4a3020', '#2e2a2c', '#5a3a20'][kv % 3];
  for (let x = -5; x < 0; x++) { P(x, 0, sh(wood, 18)); P(x, 1, wood); if (kv % 2) P(x, 2, sh(wood, -18)); } P(-3, 0, '#b09a60'); for (let y = -1; y <= H - 1; y++) P(0, y, '#6a6a70');
  for (let x = 1; x <= L; x++) { const u = x / L, h = u > 0.94 ? 1 : Math.max(1, Math.ceil(H * (u < 0.45 ? 1 : 1 - Math.pow((u - 0.45) / 0.55, 1.6)))); for (let y = 0; y < h; y++) P(x, y, y === h - 1 ? '#f4f6fa' : y ? '#b4b8c0' : '#83868e'); }
}
function getSprite(pal, wk, bl = 0, wb = 0, kv = 0) {
  const key = pal.id + wk + '|' + bl + (wb ? 'w' + wb : '') + (kv ? 'k' + kv : '');
  if (spriteCache[key]) return spriteCache[key];
  const part = wk[0] === '@' ? wk.slice(1, 5) : '', armpart = part === 'up' || part === 'fore'; if (part === 'hold') wk = wk.slice(6);   // '@body', '@head', '@up', '@fore' (+ 'c': hand of a claw man), '@hold:bat' = only what he holds
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), O = 32;
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(O + x, O + y, 1, 1); };
  const rect = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(O + x, O + y, w, h); };
  const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const sup = (cx, cy, rx, ry) => (x, y) => Math.abs((x - cx) / rx) ** 2.6 + Math.abs((y - cy) / ry) ** 2.6 <= 1;
  const seg = (x0, y0, x1, y1, r) => (x, y) => {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1; let t = ((x - x0) * dx + (y - y0) * dy) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = x - x0 - t * dx, ey = y - y0 - t * dy; return ex * ex + ey * ey <= r * r;
  };
  // filled shape with soft bevel: lit from the left-front, shadowed right-back, darker rim
  const blob = (x0, y0, x1, y1, ins, col, o = {}) => {
    const hi = o.hi || sh(col, 26), lo = o.lo || sh(col, -26), ed = o.edge || sh(col, -48);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      if (!ins(x, y)) continue;
      let cc = col;
      if (!ins(x - 1, y) || !ins(x + 1, y) || !ins(x, y - 1) || !ins(x, y + 1)) cc = ed;
      else if (!ins(x + 1, y - 2) || !ins(x + 2, y - 1)) cc = hi;
      else if (!ins(x - 1, y + 2) || !ins(x - 2, y + 1)) cc = lo;
      if (o.tex) cc = o.tex(x, y, cc) || cc;
      px(x, y, cc);
    }
  };
  const disc = (cx, cy, r, col, o) => blob(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, ell(cx, cy, r, r), col, o);
  const limb = (x0, y0, x1, y1, r, col, o) => blob(Math.min(x0, x1) - r - 1, Math.min(y0, y1) - r - 1, Math.max(x0, x1) + r + 1, Math.max(y0, y1) + r + 1, seg(x0, y0, x1, y1, r), col, o);
  const hand = (x, y, col) => disc(x, y, 1.9, col || pal.skin);
  const arm = (sx, sy, hx, hy, col, ex, ey) => { if (part === 'hold') { c[sy < 0 ? 'gl' : 'gr'] = [hx, hy]; return; } const ac = sh(pal.j, -12), ao = { tex: pal.knit ? knitTex : pal.zebra ? (x, y) => ((x + 40) % 4 < 2 ? pal.zebra : null) : null };
    if (ex !== undefined) { limb(sx, sy, ex, ey, 2, ac, ao); limb(ex, ey, hx, hy, 1.8, ac, ao); hand(hx, hy, col); return; }
    limb(sx, sy, hx, hy, 1.8, ac, ao); if (pal.stripe) limb(sx + (hx - sx) * 0.3, sy + (hy - sy) * 0.3, hx - (hx - sx) * 0.15, hy - (hy - sy) * 0.15, 0.5, pal.stripe, { edge: pal.stripe, hi: pal.stripe, lo: sh(pal.stripe, -30) }); hand(hx, hy, col); };
  // gun part: flat fill, light top line, dark bottom line
  const gp = (x, y, w, h, col) => { rect(x, y, w, h, col); if (h >= 2) { rect(x, y, w, 1, sh(col, 34)); rect(x, y + h - 1, w, 1, sh(col, -30)); } };
  const knitTex = (x, y, cc) => ((x * 3 + y * 5) % 7 === 0 ? sh(cc, 14) : (x + y * 2) % 5 === 0 ? sh(cc, -10) : null);
  const zebraTex = pal.zebra ? (x, y) => ((y + 40) % 4 < 2 ? pal.zebra : null) : null;   // the striped robe of a prisoner
  const steel = '#26262a', wood = '#8a5228', plum = '#6e3222', gy = 6, py = 2;
  const rifleArms = (gripX, foreX) => { arm(-2, 10, gripX, gy + 2, null, 2, 12); arm(-2, -10, foreX, gy - 1.5, null, 8, -8); };
  const pistolArms = () => { arm(-2, 10, 11, py + 1, null, 5, 9); arm(-2, -10, 11, py - 2, null, 5, -8); };
  const oneHandArms = () => { arm(-1, -10, 5, -11); };
  const dead = wk.startsWith('dead');
  const tied = wk === 'tied';

  // ----- what life did to this face: the same man always has the same one
  const fr = mkRng([...pal.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)), fem = /duga|nurse/.test(pal.head) || /^(babka|provodnica|sestr)/.test(pal.id);
  const mark = { stubble: !fem && (pal.hero || fr() < 0.7), scar: !fem && !pal.hero && fr() < 0.22, bruise: !fem && !pal.hero && fr() < 0.22, lid: !pal.hero && fr() < 0.5, side: fr() < 0.5 ? -1 : 1 };
  const tired = (col, a) => { const c = sh(col, a), v = c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number); return `rgb(${v[0]},${Math.max(0, v[1] - 9)},${Math.min(255, v[2] + 5)})`; };   // the purple of skin without sleep
  // ----- head (center hx, hy)
  function head(hx, hy) {
    const hd = pal.head || (pal.hat ? (pal.hatDot ? 'hardhat' : 'helmet') : pal.cap ? 'cop' : 'hair');
    const H = (x, y, col) => px(hx + x, hy + y, col);
    // a skull is longer than it is wide, and narrow at the jaw
    const skull = (r, c = 0) => (x, y) => { const X = x - hx + 0.7 - c, u = X < 0 ? -X / (r + 0.2) : X / (r + 1.1); return u <= 1 && Math.abs(y - hy) <= (r - 0.8) * Math.pow(1 - Math.pow(u, 2.5), 0.45) * (X > 0 ? 1 - 0.03 * X : 1); };
    const ball = (r, col, o, c = 0) => blob(hx - r - 3, hy - r - 2, hx + r + 3, hy + r + 2, skull(r, c), col, o);
    const round = (r, col, o) => disc(hx, hy, r, col, o);
    const browc = pal.brows ? '#0c0808' : hd === 'bald' || !pal.hair ? sh(pal.skin, -104) : sh(pal.hair, -24);
    const features = (col = pal.skin) => {   // heavy brow, eyes deep in their sockets, bags under them, hollow cheeks
      for (const s of [-1, 1]) {
        for (const y of [1, 2, 3]) H(3, y * s, y === 3 && !pal.brows ? sh(col, -34) : browc);
        H(4, s, sh(col, -88)); H(4, 2 * s, mark.lid && s === mark.side ? sh(col, -92) : '#bcb4a6'); H(4, 3 * s, sh(col, -88)); H(5, s, tired(col, -46)); H(5, 2 * s, tired(col, -56)); H(5, 3 * s, sh(col, -44));
        H(6, s, sh(col, mark.stubble ? -50 : -26)); H(6, 2 * s, sh(col, mark.stubble ? -58 : -40));
      }
      H(3, 0, sh(col, -16)); H(4, 0, sh(col, 10)); H(5, 0, sh(col, 18)); H(6, 0, sh(col, 6)); H(7, 0, sh(col, -30));
      if (mark.bruise) { H(4, 3 * mark.side, '#4a2c44'); H(5, 2 * mark.side, '#5a3450'); H(5, 3 * mark.side, '#4e3040'); }
      if (mark.scar) for (const [x, y] of [[1, 2], [2, 2], [3, 3], [5, 3]]) H(x, -y * mark.side, '#8a4a44');
    };
    const face = (col = pal.skin) => {   // forehead and face in front of the hair
      const f = skull(5.6); for (let x = 0; x <= 7; x++) for (let y = -5; y <= 5; y++) if (f(hx + x, hy + y) && x >= (Math.abs(y) === 2 || Math.abs(y) === 3 ? 0 : 1)) H(x, y, sh(col, !f(hx + x, hy + y + 1) || !f(hx + x, hy + y - 1) ? -36 : x < 2 ? -14 : y > 1 ? -8 : 4));
      features(col);
    };
    const under = (col = pal.skin) => {   // what a cap leaves: eyes in the shadow of the peak, nose, unshaven jaw
      for (let y = -3; y <= 3; y++) H(5, y, sh(col, -62)); for (const s of [-1, 1]) { H(5, 2 * s, mark.lid && s === mark.side ? sh(col, -70) : '#a49c90'); H(6, s, tired(col, -26)); H(6, 2 * s, sh(col, -44)); H(7, s, sh(col, mark.stubble ? -54 : -34)); } H(5, 0, sh(col, -30)); H(6, 0, sh(col, 8)); H(7, 0, sh(col, -4)); H(8, 0, sh(col, -40));
    };
    const visor = (col) => blob(hx, hy - 6, hx + 6, hy + 6, ell(hx + 2.5, hy, 2.4, 4.3), col);
    const ears = () => { for (const s of [-1, 1]) { H(-1, 5 * s, sh(pal.skin, -10)); H(0, 5 * s, sh(pal.skin, -30)); } };
    const strap = (x, col = '#2a1c12') => { for (let y = -5; y <= 5; y++) if (skull(5.8)(hx + x, hy + y)) H(x, y, col); H(x, 0, '#c8a860'); };   // every mask is tied on by somebody
    const neck = () => disc(hx - 5, hy, 2.8, '#c89070');
    const lens = (x, y, col, r = 1.9) => { disc(hx + x, hy + y, r, '#121416'); H(Math.round(x), Math.round(y), col); H(Math.round(x) + 1, Math.round(y), col); H(Math.round(x), Math.round(y) - 1, sh(col, 50)); };
    switch (hd) {
      case 'hair': ears(); ball(5.6, pal.hair, { tex: (x, y, cc) => ((y + 7) % 3 === 0 && x < hx + 2 ? sh(cc, -14) : null) }); face(); break;
      case 'junak': {   // about thirty: short dark hair, a straight hairline, a strong jaw with a shadow of stubble; the collar and a dark edge keep the head apart from the coat
        blob(hx - 9, hy - 8, hx + 3, hy + 8, (x, y) => ell(hx - 1.4, hy, 7.2, 7)(x, y) && x - hx < 2, sh(pal.s, -4)); for (let y = -5; y <= 5; y++) H(-8 + (Math.abs(y) > 3 ? 1 : 0), y, sh(pal.j, 16));
        ball(6.4, '#17100c'); ears(); ball(5.6, pal.hair);
        for (const [x, y] of [[-3, -3], [-2, -3], [-1, -3], [-4, -1], [-3, -1], [-2, -1], [-1, 1], [-3, 2], [-2, 2]]) H(x, y, sh(pal.hair, 22)); for (const [x, y] of [[-4, 1], [-3, 4], [-2, 4], [-4, -3]]) H(x, y, sh(pal.hair, -16));
        face(); H(1, 0, pal.hair); H(1, -1, sh(pal.hair, 10)); H(2, 1, sh(pal.hair, 6)); break; }
      case 'duga': blob(hx - 11, hy - 6, hx + 2, hy + 6, ell(hx - 4.5, hy, 6, 5.4), sh(pal.hair, -14), { tex: (x, y, cc) => ((y + 9) % 3 === 0 ? sh(cc, -18) : null) }); ball(5.9, pal.hair, { tex: (x, y, cc) => ((y + 7) % 3 === 0 && x < hx + 2 ? sh(cc, 16) : null) }); face(); break;   // long hair down the back
      case 'bald': ears(); ball(5.6, pal.skin, { tex: (x, y) => { const X = x - hx, Y = y - hy; return X < 1 && Math.abs(Y) < 5 && (X * 5 + Y * 3 + 90) % 4 < 2 ? sh(pal.skin, X < -3 ? -34 : -20) : null; } }); face(); H(-1, -2, sh(pal.skin, 16)); H(0, -2, sh(pal.skin, 20)); H(2, 1, sh(pal.skin, -22)); H(2, 0, sh(pal.skin, -22)); H(2, -1, sh(pal.skin, -22)); break;
      case 'beanie': { const cc = pal.capc || '#2a2a6a'; ears(); ball(5.8, cc, { tex: (x, y, k) => ((y & 1) ? sh(k, -12) : null) }); for (let y = -4; y <= 4; y++) H(2, y, sh(cc, 30)); face(); break; }
      case 'kepka': { const cc = pal.capc || '#3a3a44'; ears(); ball(5.9, cc, { tex: (x, y, k) => (Math.abs(y - hy) === 2 && x < hx + 1 ? sh(k, -16) : (x * 7 + y * 5) % 9 === 0 ? sh(k, 12) : null) }, -0.6); visor(sh(cc, -18)); under(); H(-2, 0, sh(cc, 26)); break; }
      case 'ushanka': { face(); const fur = '#5e4c3a'; ball(6.4, fur, { tex: (x, y, k) => ((x * 7 + y * 3) % 5 === 0 ? sh(k, 22) : null) }); limb(hx - 1, hy - 6, hx + 2, hy - 7, 1.6, '#6a5844'); limb(hx - 1, hy + 6, hx + 2, hy + 7, 1.6, '#6a5844'); for (let y = -4; y <= 4; y++) H(3, y, '#7a6a56'); under(); break; }
      case 'sajkaca': { const cc = pal.capc || '#6a6a50'; ears(); ball(5.6, pal.hair); face(); blob(hx - 8, hy - 5, hx + 5, hy + 5, (x, y) => ((x - hx + 1.6) / 6) ** 2 + ((y - hy) / 4.5) ** 2 <= 1, cc); for (let x = -6; x <= 3; x++) H(x, 0, sh(cc, -44)); for (let x = -5; x <= 2; x++) { H(x, -1, sh(cc, 24)); H(x, 2, sh(cc, -20)); } under(); H(3, -1, '#b01c24'); H(3, 1, '#d8b040'); break; }   // the folded field cap of the Balkans
      case 'slem': ears(); face(); ball(6.5, '#5c5e48', { tex: (x, y, k) => ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? sh(k, -12) : null) }); for (let y = -4; y <= 4; y++) H(4, y, '#3c3e2e'); under(); H(3, 0, '#d8b040'); H(3, -1, '#b01c24'); break;
      case 'oficap': { const cc = pal.capc || '#6a6a50'; ears(); face(); ball(6.5, cc, { tex: (x, y, k) => ((x + y) % 6 === 0 ? sh(k, -8) : null) }); for (let a = 0; a < TAU; a += 0.12) px(Math.round(hx + Math.cos(a) * 5.2), Math.round(hy + Math.sin(a) * 5.2), '#7a1820'); visor('#1c1410'); under(); for (let y = -3; y <= 3; y++) H(1, y, '#c8a030'); H(0, 0, '#d8b040'); break; }
      case 'beret': ears(); ball(5.6, pal.hair); face(); blob(hx - 7, hy - 7, hx + 3, hy + 4, ell(hx - 1.5, hy - 1.5, 4.8, 5.2), '#8a1a24'); H(-1, -1, '#c04a50'); H(1, -1, '#d8b040'); break;
      case 'cop': ears(); face(); ball(6.4, '#3a4a60'); for (let a = 0; a < TAU; a += 0.12) px(Math.round(hx + Math.cos(a) * 5.2), Math.round(hy + Math.sin(a) * 5.2), '#b02828'); visor('#141418'); under(); H(0, -1, '#d8b040'); break;
      case 'helmet': ball(6.6, '#3c483a', { tex: (x, y, k) => ((x * 5 + y * 3) % 9 === 0 ? sh(k, -12) : null) }); for (let y = -4; y <= 4; y++) { H(5, y, '#0c0c10'); H(6, y, Math.abs(y) < 3 ? '#2a3440' : '#0c0c10'); } break;
      case 'hardhat': face(); ball(6.2, '#e8b818'); blob(hx - 7, hy - 7, hx + 8, hy + 7, (x, y) => ell(hx + 0.4, hy, 7, 6)(x, y) && !skull(6.2)(x, y), '#c89a10'); for (let x = -5; x <= 3; x++) H(x, 0, '#f8d850'); under(); break;
        for (const s of [-1, 1]) { for (const [x, y] of [[3, 2], [4, 2], [4, 3], [5, 2], [3, 3]]) H(x, y * s, '#141c08'); H(4, 2 * s, '#e8c8a8'); } strap(-2, '#c8b88a'); break;
      case 'dog': { const f = pal.hair; ears(); neck(); limb(hx - 1, hy - 5, hx - 3, hy - 9, 1.5, sh(f, -30)); limb(hx - 1, hy + 5, hx - 3, hy + 9, 1.5, sh(f, -30)); ball(5.6, f, { tex: (x, y, k) => ((x * 5 + y * 3) % 7 === 0 ? sh(k, 24) : (x + y * 4) % 9 === 0 ? sh(k, -24) : null) });   // sewn from a real dog
        blob(hx + 2, hy - 3, hx + 11, hy + 3, ell(hx + 6.5, hy, 4, 2.6), sh(f, 10)); H(10, 0, '#0a0a0a'); H(10, -1, '#0a0a0a'); for (const s of [-1, 1]) { H(3, 3 * s, '#0a0a0a'); H(4, 3 * s, '#0a0a0a'); H(3, 4 * s, '#e0b090'); } for (let x = -5; x <= 3; x += 2) H(x, 0, '#d8d0b8'); strap(-3); break; }
      case 'beak': { const f = pal.hair; neck(); for (let k = 0; k < 11; k++) { const a = 1.35 + k * 0.345; limb(hx + Math.cos(a) * 4, hy + Math.sin(a) * 4, hx + Math.cos(a) * (8 + k % 2), hy + Math.sin(a) * (8 + k % 2), 0.8, k % 3 ? f : sh(f, -34)); }   // feathers stuck around a leather hood
        ball(5.6, '#4e3826', { tex: (x, y, k) => ((x + y) % 5 === 0 ? sh(k, -16) : null) }); blob(hx + 4, hy - 3, hx + 13, hy + 3, (x, y) => x >= hx + 4 && Math.abs(y - hy) <= 2.6 - (x - hx - 4) * 0.28, '#b89a5c'); for (let x = 5; x < 12; x += 2) H(x, 0, '#3a2a1a'); lens(2.4, -3.4, '#9ab8a8'); lens(2.4, 3.4, '#9ab8a8'); strap(-2); break; }
      case 'horns': { ears(); ball(5.6, pal.hair, { tex: (x, y, cc) => ((y + 7) % 3 === 0 ? sh(cc, 14) : null) }); blob(hx + 1, hy - 5, hx + 11, hy + 5, (x, y) => x >= hx + 1 && Math.abs(y - hy) <= 4.6 - (x - hx - 1) * 0.26, '#d4c8a6', { tex: (x, y, k) => ((x * 7 + y * 3) % 13 === 0 ? '#a8986e' : null) });   // a bull's skull over a man's face
        for (const s of [-1, 1]) { for (const [x, y] of [[4, 2], [5, 2], [4, 3]]) H(x, y * s, '#140e0a'); H(9, s, '#3a2a1c'); limb(hx + 1, hy + 5 * s, hx + 2, hy + 9 * s, 1.3, '#e8e0c8'); limb(hx + 2, hy + 9 * s, hx + 6, hy + 10 * s, 1, '#8a7a5a'); } strap(-1); break; }
      case 'mud': ball(6.4, '#4a3a28', { tex: (x, y, k) => ((x * 3 + y * 7) % 6 === 0 ? '#5e4a32' : (x * 5 + y) % 11 === 0 ? '#3a2c1c' : null) }); lens(4, -2.6, '#8a9a78'); lens(4, 2.6, '#8a9a78'); disc(hx + 8, hy, 1.9, '#2e2a20'); H(8, 0, '#5a5240'); strap(-2, '#241a10'); H(-6, 3, '#4a3a28'); H(-7, 4, '#4a3a28'); break;
      case 'tv': neck(); blob(hx - 6, hy - 7, hx + 5, hy + 7, (x, y) => Math.abs(x - hx + 0.5) <= 5.5 && Math.abs(y - hy) <= 6.5, '#5a3e28', { tex: (x, y, k) => (x < hx - 3 && y % 2 ? sh(k, -24) : null) });   // an empty shell, the tube knocked out, a torch taped inside
        for (let y = -5; y <= 5; y++) for (let x = 1; x <= 4; x++) H(x, y, Math.abs(y) > 3 ? (x + y & 1 ? '#a8d0e8' : '#1a2430') : x < 2 ? '#10161e' : '#8aa4b8'); for (const y of [-2, 2]) { H(4, y, '#f0f8ff'); H(3, y, '#0a0c10'); } H(4, 0, '#c0d4e0');
        limb(hx - 4, hy - 3, hx - 9, hy - 8, 0.6, '#aaaaaa'); limb(hx - 4, hy + 3, hx - 9, hy + 8, 0.6, '#aaaaaa'); break;
      case 'heat': ball(6.6, '#a6acb0', { tex: (x, y, k) => ((x * 3 + y * 5 + 90) % 8 === 0 ? sh(k, -34) : (x * 5 + y) % 13 === 0 ? '#7a5236' : null) }); blob(hx + 3, hy - 5, hx + 8, hy + 5, (x, y) => x >= hx + 3 && x <= hx + 7 && Math.abs(y - hy) <= 4.4, '#2a2624'); for (let y = -3; y <= 3; y++) { H(5, y, '#2a1408'); H(6, y, Math.abs(y) < 2 ? '#ffa030' : '#8a3c10'); } break;   // aluminium hood, dark glass with the flame in it
      case 'major': ears(); face(); ball(6.4, '#42536e', { tex: (x, y, k) => ((x + y) % 6 === 0 ? sh(k, -8) : null) }); for (let a = 0; a < TAU; a += 0.12) px(Math.round(hx + Math.cos(a) * 5.2), Math.round(hy + Math.sin(a) * 5.2), '#b02828'); visor('#141418'); under(); for (let y = -3; y <= 3; y++) H(1, y, '#c8a030'); H(0, 0, '#d8b040'); H(0, -1, '#d8b040'); H(1, 0, '#a81c1c'); break;
      case 'altyn': neck(); ball(7, '#76806e', { tex: (x, y, k) => ((x * 5 + y * 3) % 17 === 0 ? sh(k, -20) : null) }); for (const s of [-1, 1]) disc(hx - 1, hy + 6 * s, 1.8, '#3a4038'); blob(hx + 3, hy - 6, hx + 9, hy + 6, (x, y) => x >= hx + 4 && ell(hx + 1, hy, 7.6, 6.4)(x, y), '#3e463c'); for (let y = -4; y <= 4; y++) { H(7, y, '#0c1012'); H(6, y, '#0c1012'); if (Math.abs(y) < 4) H(7, y, y < 0 ? '#b0ccd4' : '#5a7a84'); } H(-3, -3, '#c0c8b8'); break;   // titanium assault helmet, visor down
      case 'horsemask': neck(); ball(5.5, '#7a5030', { tex: (x, y, k) => ((x * 3 + y * 7) % 11 === 0 ? sh(k, -14) : null) }); blob(hx + 2, hy - 4, hx + 14, hy + 4, ell(hx + 7.5, hy, 6, 3), '#84583a'); for (let x = 3; x < 12; x++) H(x, 0, '#e4dccc'); for (const s of [-1, 1]) { limb(hx - 1, hy + 4 * s, hx - 4, hy + 6 * s, 1.1, '#5a3820'); disc(hx + 4, hy + 3 * s, 1.4, '#f0ece0'); H(4, 3 * s, '#0a0a0a'); H(12, 2 * s, '#1a0e08'); } for (let x = -7; x <= 1; x++) { H(x, 0, '#1a120c'); H(x, x & 1, '#2e2016'); } break;   // a rubber horse head from a shop window
      case 'foil': ears(); disc(hx - 4, hy, 3.4, pal.hair); face(); ball(6, '#aab4bc', { tex: (x, y) => ['#eef4f8', '#aab4bc', '#78828c', '#c8d2da', '#98a2ac'][((x * 7 + y * 13 + (x >> 1) * (y >> 1) * 3) % 5 + 5) % 5] }); blob(hx - 5, hy - 4, hx + 3, hy + 4, ell(hx - 1, hy, 3, 3), '#dce4ea', { tex: (x, y) => ['#eef4f8', '#aab4bc', '#78828c', '#c8d2da', '#98a2ac'][((x * 7 + y * 13 + (x >> 1) * (y >> 1) * 3) % 5 + 5) % 5] }); under(); H(-1, 0, '#ffffff'); for (const s of [-1, 1]) { limb(hx - 1, hy + 2 * s, hx - 5, hy + 7 * s, 0.5, '#b8682c'); H(-5, 7 * s, '#e03020'); } break;   // kitchen foil and two bits of coat hanger
        for (const s of [-1, 1]) { for (const [x, y] of [[3, 2], [4, 2], [4, 3], [5, 3], [3, 3], [4, 4], [3, 4]]) H(x, y * s, '#08080a'); H(4, 3 * s, '#7a9a98'); } for (let x = -5; x <= 2; x++) H(x, 0, x & 1 ? '#c8ccc8' : '#4a5a4c'); H(6, 0, '#3a4a40'); break;
      case 'frog': ball(6, '#1e2c26', { tex: (x, y, k) => ((x + y * 3) % 7 === 0 ? sh(k, 14) : null) }); limb(hx + 4, hy + 6, hx - 5, hy + 9, 1, '#1a1e1c'); disc(hx - 6, hy + 9, 1.4, '#d86a20');   // hood, two big goggles, snorkel
        for (const s of [-1, 1]) { disc(hx + 3, hy + 4 * s, 3, '#0c100e'); disc(hx + 3, hy + 4 * s, 2, '#c8b838'); H(3, 3 * s, '#fff0a0'); } blob(hx + 4, hy - 2, hx + 9, hy + 2, ell(hx + 6, hy, 2.6, 2.2), '#121614'); H(8, 0, '#5a6460'); strap(-2, '#0a0e0c'); break;
      case 'drowned': ball(6.2, '#4a5644', { tex: (x, y, k) => ((x * 7 + y * 5) % 9 < 2 ? '#36482e' : null) }); for (const s of [-1, 1]) { limb(hx - 3, hy + 3 * s, hx - 8, hy + 6 * s, 0.9, '#3a5230'); lens(4, 2.6 * s, '#a8c0b0'); }   // army rubber hood under the weed, a gas mask with a hose
        disc(hx + 7, hy, 1.9, '#1e2220'); limb(hx + 8, hy + 1, hx + 4, hy + 8, 1.1, '#2c312c', { tex: (x, y) => ((x + y) & 1 ? '#4a524a' : null) }); break;
      case 'bandage': neck(); ball(5.9, '#c4b898', { tex: (x, y, k) => ((x + y * 2 + 80) % 5 === 0 ? '#8e8266' : (x * 3 - y + 80) % 11 === 0 ? '#a89a78' : null) }); for (const [x, y] of [[-3, 3], [-2, 3], [-3, 4], [-2, 2], [1, -4], [2, -4]]) H(x, y, '#7a1c16');   // burnt under the bandage
        lens(4, -2.6, '#b8d860'); H(4, 2, '#140c0a'); H(5, 2, '#140c0a'); H(4, 3, '#140c0a'); H(5, 3, '#e8e0d0'); disc(hx + 7, hy, 1.8, '#23261f'); H(7, 0, '#5a6050'); limb(hx - 4, hy + 4, hx - 9, hy + 6, 0.7, '#a89a78'); break;
      case 'diver': round(6.8, '#a8803a', { tex: (x, y, k) => ((x + y) % 5 === 0 ? sh(k, -16) : null) }); disc(hx + 4, hy, 3, '#14282e'); H(5, -1, '#8ad0d8'); H(4, -2, '#8ad0d8'); for (const s of [-1, 1]) disc(hx, hy + 6 * s, 1.5, '#6a5020'); H(-5, 0, '#e0b860'); break;
      case 'motor': ears(); neck(); face(); ball(5.8, '#6a7074', { tex: (x, y, k) => ((x - hx + 9) % 3 === 0 ? '#2e3236' : null) });   // a cylinder off a motorbike, worn as a helmet
        for (let y = -4; y <= 4; y++) { H(4, y, '#0c0c0e'); H(5, y, '#0c0c0e'); } for (const s of [-1, 1]) { H(5, 2 * s, '#e0b090'); H(4, 2 * s, '#e8e4da'); } limb(hx - 1, hy, hx - 1, hy, 1.6, '#24282a'); H(-1, 0, '#e8e0d0'); H(0, 0, '#c8a030'); limb(hx - 3, hy - 5, hx - 7, hy - 8, 1.1, '#8a5030'); for (let y = 5; y <= 6; y++) { H(-1, y, '#2a1c12'); H(-1, -y, '#2a1c12'); } break;
      case 'piston': neck(); round(6.4, '#7e868a', { tex: (x, y, k) => { const d = Math.hypot(x - hx, y - hy); return Math.abs(d - 4.6) < 0.6 ? '#3a4044' : (x * 7 + y * 11) % 23 === 0 ? '#7a4a2c' : null; } });   // welded from a piston: a slit, two eyes, a miner's lamp
        for (let y = -4; y <= 4; y++) { H(4, y, '#101214'); H(5, y, '#101214'); } for (const y of [-2, 2]) { H(5, y, '#d8a884'); H(4, y, '#ece8dc'); } disc(hx + 1, hy, 1.7, '#2a2e30'); H(1, 0, '#fff0b0'); H(2, 0, '#fff0b0'); break;
      case 'furnace': ears(); ball(5.8, '#4a3828'); blob(hx + 1, hy - 6, hx + 8, hy + 6, (x, y) => x >= hx + 2 && x <= hx + 7 && Math.abs(y - hy) <= 5.4 - (x - hx - 2) * 0.35, '#34302e');   // a stove door with dark glass behind the grate
        for (let y = -3; y <= 3; y++) { H(5, y, y % 2 ? '#141010' : '#8a4a1c'); H(6, y, y % 2 ? '#141010' : '#c87a28'); } H(3, -5, '#8a8480'); H(3, 5, '#8a8480'); strap(-2); break;
      case 'coil': ears(); neck(); ball(5.8, '#3a3436', { tex: (x, y, k) => { const d = Math.hypot(x - hx, y - hy); return d > 1.5 && d < 5 ? (Math.floor(d * 1.4) % 2 ? '#c8763a' : '#6e3618') : null; } }); limb(hx - 2, hy, hx - 9, hy + 3, 0.7, '#a02018'); lens(4, -2.6, '#a8c8d0'); lens(4, 2.6, '#a8c8d0'); break;   // a helmet wound with copper wire, workshop goggles
      case 'acidmask': ball(6, '#4e5a2c', { tex: (x, y, k) => ((x * 3 + y * 5) % 8 === 0 ? sh(k, -20) : null) }); for (const s of [-1, 1]) { disc(hx + 3, hy + 2.8 * s, 2, '#c8ff60'); limb(hx + 1, hy + 6 * s, hx - 6, hy + 8 * s, 0.9, '#2a2e1c'); } disc(hx + 7, hy, 2, '#23261a'); break;
      case 'welder': ears(); ball(6, '#4a3626'); blob(hx + 1, hy - 6, hx + 9, hy + 6, (x, y) => x - hx >= 1 && ell(hx + 2, hy, 6.4, 6)(x, y), '#2c2e32'); for (let y = -3; y <= 3; y++) { H(6, y, '#1c4a34'); H(7, y, Math.abs(y) < 2 ? '#5ac888' : '#1c4a34'); } break;
      case 'oily': ball(6, '#141418', { tex: (x, y, k) => ((x * 5 + y * 3) % 11 === 0 ? '#2e2a3a' : null) }); H(-2, -3, '#8a86a0'); H(-1, -3, '#5a566e'); for (const s of [-1, 1]) { lens(4, 2.6 * s, '#a89a70'); limb(hx - 1, hy + 5 * s, hx - 4, hy + 8 * s, 0.9, '#0a0a0e'); } disc(hx + 7, hy, 1.9, '#2a2a30'); H(7, 0, '#54505e'); break;
      case 'zekcap': ears(); face(); ball(5.5, '#8c98a2', { tex: (x, y) => ((y + 40) % 4 < 2 ? '#2a3344' : null) }); for (let y = -4; y <= 4; y++) H(4, y, '#1e2634'); under(); break;
      case 'gasmask': ears(); ball(5.8, '#3a4038'); for (const s of [-1, 1]) disc(hx + 4, hy + 2.6 * s, 1.7, '#8aa8a0'); disc(hx + 8, hy, 2, '#1e2220'); break;
      case 'surgeon': ears(); face(); ball(5.7, '#5d9484', { tex: (x, y, k) => ((x + y + 80) % 4 === 0 ? sh(k, -12) : null) }); face(); for (let y = -4; y <= 4; y++) H(2, y, '#48776a'); for (let y = -3; y <= 3; y++) { H(6, y, '#e8ece8'); H(5, y, Math.abs(y) > 1 ? '#dfe5e1' : '#f4f6f2'); } H(4, 2, '#141012'); H(4, -2, '#141012'); for (const s of [-1, 1]) { H(1, 6 * s, '#e8ece8'); H(3, 5 * s, '#e8ece8'); } break;   // cotton cap, gauze mask
      case 'nurse': ears(); ball(5.9, pal.hair, { tex: (x, y, cc) => ((y + 7) % 3 === 0 ? sh(cc, -16) : null) }); disc(hx - 5, hy, 2.6, sh(pal.hair, -10)); face(); blob(hx - 4, hy - 5, hx + 4, hy + 5, (x, y) => x >= hx - 1 && x <= hx + 3 && Math.abs(y - hy) <= 4.4, '#eef0ec'); H(1, 0, '#c01818'); H(0, 0, '#c01818'); H(2, 0, '#c01818'); H(1, 1, '#c01818'); H(1, -1, '#c01818'); break;
      case 'mirror': ears(); ball(5.6, pal.hair, { tex: (x, y, cc) => ((y + 7) % 3 === 0 && x < hx + 2 ? sh(cc, -14) : null) }); face(); for (let y = -4; y <= 4; y++) H(2, y, '#1c1a1a'); disc(hx + 4, hy, 2.2, '#c8d4d8'); H(4, 0, '#20282c'); H(3, -1, '#ffffff'); break;   // the round mirror on a strap
      case 'chief': ears(); ball(5.6, '#9a9a94'); face(); blob(hx - 6, hy - 6, hx + 4, hy + 6, sup(hx - 1, hy, 4.8, 5.2), '#f0f2ee', { tex: (x, y, k) => (x === hx + 2 ? '#c8ccc8' : null) }); for (const s of [-1, 1]) { disc(hx + 5, hy + 2.4 * s, 1.5, '#1a1a1c'); H(5, 2 * s, '#b8d0d8'); } H(6, 0, '#1a1a1c'); break;   // the tall cap and glasses
      case 'prof': ears(); ball(5.6, pal.glove ? '#b89c88' : pal.skin); for (const s of [-1, 1]) limb(hx - 4, hy + 4 * s, hx + 1, hy + 6 * s, 1.5, '#c8c8c0'); disc(hx - 5, hy, 2, '#c8c8c0'); H(-1, -2, '#f0d8c0'); for (let y = -4; y <= 4; y++) H(2, y, '#241c16'); for (const s of [-1, 1]) { disc(hx + 5, hy + 2.6 * s, 2, '#2a2420'); H(5, 3 * s, '#a8d8b0'); H(6, 2 * s, '#e0fff0'); H(7, 3 * s, '#4a4038'); } break;   // magnifying glasses on a headband
      case 'halo': ears(); ball(5.4, pal.skin); face(); H(-1, -2, sh(pal.skin, 20)); for (let a = 0; a < TAU; a += 0.09) px(Math.round(hx + Math.cos(a) * 7.8), Math.round(hy + Math.sin(a) * 7.8), Math.sin(a * 3) > 0 ? '#c8d2d8' : '#7e8a90'); for (const a of [0.7, 2.4, 3.9, 5.6]) for (let k = 5; k < 8; k++) px(Math.round(hx + Math.cos(a) * k), Math.round(hy + Math.sin(a) * k), k === 5 ? '#9a1414' : '#dfe6ea'); for (const s of [-1, 1]) limb(hx - 2, hy + 8 * s, hx - 7, hy + 9 * s, 0.7, '#8a969c'); break;   // a real orthopaedic halo: a ring, four screws, two bars
      case 'stitch': ears(); ball(5.8, '#cfae94', { tex: (x, y, k) => (y < hy - 1 && x < hx + 2 ? '#b8947c' : null) }); features('#b89c88'); for (let x = -5; x <= 5; x++) { H(x, -1, '#5a1c1c'); if (x & 1) { H(x, -2, '#17100e'); H(x, 0, '#17100e'); } } for (let y = 0; y <= 4; y++) { H(2, y, '#5a1c1c'); if (y & 1) { H(1, y, '#17100e'); H(3, y, '#17100e'); } } break;
      case 'blind': ears(); ball(5.6, pal.skin); H(-2, -2, sh(pal.skin, 30)); for (let y = -5; y <= 5; y++) for (let x = 1; x <= 4; x++) if (skull(5.6)(hx + x, hy + y)) H(x, y, (x + y * 2 + 40) % 5 === 0 ? '#b4b0a4' : '#f2f0e8'); for (const s of [-1, 1]) { H(4, 2 * s, '#8a1818'); H(4, 3 * s, '#6a1010'); H(3, 2 * s, '#a03028'); } limb(hx - 4, hy + 3, hx - 8, hy + 5, 0.7, '#c8c0a4'); break;
      case 'bandhead': ears(); ball(5.6, pal.hair); face(); for (let x = -5; x <= 3; x++) for (let y = -5; y <= 5; y++) if (skull(5.6)(hx + x, hy + y) && (x + 9) % 4 !== 0) H(x, y, (x * 3 + y + 60) % 7 === 0 ? '#b0a68c' : '#dcd6c2'); H(0, 3, '#8a1c18'); H(1, 3, '#8a1c18'); H(0, 4, '#8a1c18'); break;
      case 'goggles': { const cc = pal.capc || '#2a2a30'; ears(); ball(5.9, cc, { tex: (x, y, k) => ((y & 1) ? sh(k, -12) : null) }); face(); for (let y = -4; y <= 4; y++) H(2, y, '#0f0f12'); for (const s of [-1, 1]) lens(4, 2.6 * s, '#d8903a'); for (let y = -3; y <= 3; y++) H(6, y, '#3a3a44'); break; }   // ski goggles and a scarf against the wind
      case 'railcap': { ears(); disc(hx - 5, hy, 2.2, pal.hair); face(); ball(6.2, '#22305a', { tex: (x, y, k) => ((x + y) % 6 === 0 ? sh(k, -8) : null) }); for (let a = -1.2; a <= 1.2; a += 0.12) px(Math.round(hx + Math.cos(a) * 5.4), Math.round(hy + Math.sin(a) * 5.4), '#c82828'); visor('#101014'); under(); H(1, 0, '#e0b840'); H(1, 1, '#e0b840'); H(1, -1, '#e0b840'); break; }
      case 'driver': ears(); face(); ball(6, '#1e1c1c', { tex: (x, y, k) => ((x * 5 + y * 3) % 11 === 0 ? '#3a3230' : null) }); visor('#0c0b0c'); under(); H(2, 0, '#c84020'); H(2, -1, '#e0c060'); H(2, 1, '#e0c060'); for (const s of [-1, 1]) { disc(hx, hy + 3 * s, 1.7, '#4a3a20'); H(0, 3 * s, '#a8c0c0'); } break;   // engine driver: greasy cap, goggles pushed up
      case 'cook': ears(); face(); blob(hx - 8, hy - 8, hx + 5, hy + 8, (x, y) => ell(hx - 1.5, hy, 6.2, 7.2)(x, y), '#f0eee6', { tex: (x, y, k) => (Math.floor(Math.atan2(y - hy, x - hx + 1.5) * 4) % 2 ? sh(k, -16) : null) }); for (let y = -4; y <= 4; y++) H(3, y, '#c8c4b8'); break;
      default: ears(); ball(5.6, pal.hair); face();
    }
    if (pal.shades) { for (let y = -3; y <= 3; y++) H(4, y, '#08080a'); for (const s of [-1, 1]) { H(5, 2 * s, '#08080a'); H(3, 4 * s, '#08080a'); } H(4, -2, '#4a4a52'); }
    if (pal.beard && !pal.brows) { const bc = pal.beardc || '#6a645a'; for (let y = -3; y <= 3; y++) for (let x = 6; x <= 8; x++) if (Math.abs(y) <= 9 - x && (x < 8 || Math.abs(y) < 2)) H(x, y, sh(bc, (x + y) & 1 ? -20 : -4)); for (const s of [-1, 1]) H(5, 3 * s, sh(bc, -20)); H(6, 0, sh(pal.skin, 6)); }
    if (pal.brows && hd === 'hair') { H(3, 0, '#1a100c'); if (pal.stache || pal.beard) for (const s of [-1, 1]) { H(6, s, '#1a100c'); H(7, s, '#1a100c'); H(6, 2 * s, '#2a1c14'); } }
  }

  function camoOn(dead, torso) {   // leaf pattern, brown and dark green
    for (let y = -12; y <= 12; y++) for (let x = -12; x <= 14; x++) { if (dead ? ((x - 2) / 10) ** 2 + (y / 7) ** 2 > 1 : !torso(x, y)) continue; const n = Math.sin((x >> 1) * 1.9 + (y >> 1) * 2.7) + Math.sin((x >> 1) * 0.8 - (y >> 1) * 1.7); if (n > 0.8) px(x, y, '#46402c'); else if (n < -0.9) px(x, y, '#444c36'); }
  }
  function vestBody(dead) {   // body armour: police cloth, welded steel, the brass collar of a diving suit
    const v = pal.vest, x0 = dead ? -7 : -8, x1 = dead ? 9 : 3;
    if (v === 'brass') { const X = dead ? 13 : 2; for (let a = 0; a < TAU; a += 0.1) for (const q of [6.6, 7.6]) px(Math.round(X + Math.cos(a) * q), Math.round(Math.sin(a) * q), q < 7 ? '#c89a3c' : '#7a5820'); for (let k = 0; k < 6; k++) px(Math.round(X + Math.cos(k * 1.05) * 7), Math.round(Math.sin(k * 1.05) * 7), '#f0d080'); return; }
    if (v === 'army') {   // carrier with a steel plate, pouches, the red and yellow patch
      blob(x0 - 1, -9, x1 + 1, 9, (x, y) => x >= x0 && x <= x1 && Math.abs(y) <= 8, '#4a4a38', { tex: (x, y, k) => ((y + 20) % 4 === 0 ? sh(k, -14) : null) }); rect(x0 + 2, -5, x1 - x0 - 4, 11, '#23231c'); rect(x0 + 3, -4, x1 - x0 - 6, 9, '#7c7c68'); rect(x0 + 3, -4, x1 - x0 - 6, 1, '#a8a890'); px(x0 + 4, 3, '#4a4a3e');
      if (dead) { for (const y of [-7, 6]) rect(-5, y, 5, 2, '#33332a'); px(8, -6, '#b01c24'); px(8, -5, '#d8b040'); } else for (const s of [-1, 1]) { rect(-4, 10 * s - 1, 3, 1, '#b01c24'); rect(-4, 10 * s, 3, 1, '#d8b040'); } return;
    }
    const c = v === 'steel' ? '#6e7880' : '#39433a'; blob(x0 - 1, -9, x1 + 1, 9, (x, y) => x >= x0 && x <= x1 && Math.abs(y) <= 8, c, { tex: (x, y, k) => (v === 'steel' ? ((x * 7 + y * 13) % 41 === 0 ? '#7a4a2c' : null) : (x + 20) % 4 === 0 ? sh(k, -16) : null) });
    if (v === 'steel') { for (const y of [-6, 6]) for (const x of [x0 + 2, x1 - 2]) px(x, y, '#d0d8dc'); for (let y = -7; y <= 7; y++) px(x0 + 5, y, '#3a4248'); if (!dead) for (const s of [-1, 1]) { blob(-8, 11 * s - 4, 3, 11 * s + 4, sup(-2.5, 10.8 * s, 5, 3.4), '#7c868e'); px(-2, 11 * s, '#d0d8dc'); } }
    else { for (const y of [-6, 3]) rect(x1 - 3, y, 3, 4, '#2a322c'); if (!dead) for (const s of [-1, 1]) { rect(-5, 10 * s - 1, 5, 2, '#c89a28'); px(-3, 10 * s, '#7a1c1c'); } }
  }
  function mechBody() {   // what he has strapped to himself: cylinders, bottles, coils; the harness shows that a man is under it
    const m = pal.mech; if (m !== 'suit') for (const s of [-1, 1]) { for (let x = -8; x <= 4; x++) px(x, 6 * s, '#20160e'); px(2, 6 * s, '#c8a860'); }
    if (m === 'drip') { rect(-13, -7, 2, 15, '#9aa4a8'); for (const s of [-1, 1]) { blob(-17, s * 5 - 4, -7, s * 5 + 4, sup(-12, s * 5, 3.6, 3), s > 0 ? '#b0c43a' : '#d8dccc'); px(-13, s * 5 - 1, '#ffffff'); limb(-9, s * 5, 7, s * 9, 0.6, s > 0 ? '#a8b83a' : '#c8b0a8'); } px(7, 8, '#8a1414'); return; }   // two drip bottles on a frame, tubes to both arms
    if (m === 'leak') { blob(-14, -5, -2, 5, sup(-8, 0, 5.4, 4.6), '#76823a'); rect(-10, -4, 2, 9, '#d8c020'); px(-9, -2, '#1a1a10'); px(-9, 2, '#1a1a10'); px(-13, 3, '#c8ff70'); px(-12, 4, '#8ad040'); return; }
    if (m === 'caps') { rect(-13, -7, 10, 14, '#17191c'); rect(-12, -6, 8, 12, '#464c50'); for (const y of [-4, 0, 4]) { rect(-11, y - 1, 6, 2, '#b8682c'); px(-11, y - 1, '#e8a060'); } px(-4, -5, '#70ff90'); limb(-4, 7, 6, 9, 0.7, '#a02018'); return; }
    if (m === 'dive' || m === 'suit') { const c = m === 'suit' ? '#a87c30' : '#c8b030', w = m === 'suit' ? 4.6 : 3; for (const y of [-w, w]) { blob(-15, y - 4, -2, y + 4, sup(-8, y, 5.6, w - 0.6), c); rect(-6, y - 1, 2, 2, '#2a2a2c'); } limb(-3, -3, 3, -7, 0.8, '#17191a'); if (m === 'suit') limb(-9, 9, 0, 11, 1, '#7a2c1c'); return; }
    if (m === 'motor') { for (const y of [-7, 0, 7]) { rect(-11, y - 3, 8, 6, '#15171a'); rect(-10, y - 2, 6, 4, '#7a8286'); rect(-10, y - 2, 6, 1, '#b8c0c4'); for (const x of [-9, -7, -5]) rect(x, y - 2, 1, 4, '#3a4044'); } limb(-8, 11, -14, 12, 1.2, '#8a4a2a'); px(-15, 12, '#3a2a22'); limb(-2, -4, 1, 5, 0.7, '#a02018'); }
    else if (m === 'piston') { for (const s of [-1, 1]) { blob(-8, s * 10 - 5, 4, s * 10 + 5, sup(-2, s * 9.5, 5.4, 4.4), '#6a7276'); px(-2, s * 10, '#22262a'); px(-4, s * 8, '#c8d0d4'); } rect(-10, -4, 7, 8, '#22262a'); rect(-9, -3, 5, 6, '#c89a20'); rect(-7, -3, 1, 6, '#22262a'); }
    else if (m === 'tank') { for (const y of [-5.5, 5.5]) { blob(-19, y - 6, 0, y + 6, sup(-9, y, 8.4, 4.8), '#b02c1c'); rect(-13, Math.round(y) - 1, 7, 2, '#ecdcc0'); rect(-1, Math.round(y) - 1, 2, 2, '#c8a030'); } limb(0, 6, 7, 10, 0.8, '#1a1a1a'); }
    else if (m === 'coil') { for (let x = -10; x <= -2; x++) for (let y = -8; y <= 8; y++) px(x, y, x === -10 || x === -2 || Math.abs(y) === 8 ? '#1c1618' : (y + 20) % 3 === 0 ? '#5e2c14' : (y + 20) % 3 === 1 ? '#e09048' : '#b06428'); }
    else if (m === 'acid') { blob(-14, -7, 0, 7, sup(-7, 0, 6.6, 6.4), '#5a6260'); blob(-11, -4, -3, 4, ell(-7, 0, 3.8, 3.8), '#6ad02a'); px(-8, -2, '#e0ffb0'); limb(-3, -6, 5, -9, 0.8, '#7ac030'); }
  }
  // ----- the same heads seen from the front: a dead man lies on his back. +x is the crown, -x the chin; tw: turned to the side; st: 'e' = eyes pushed in
  function faceUp(hx, hy, tw = 0, st = '') {
    const hd = pal.head || (pal.hat ? (pal.hatDot ? 'hardhat' : 'helmet') : pal.cap ? 'cop' : 'hair'), skin = pal.glove ? '#b89c88' : pal.skin, hair = pal.hair || '#3a2a1a';
    const H = (x, y, col) => { const Y = y + tw; if (x * x + Y * Y <= 50) px(hx + x, hy + Y, col); };
    const ball = (r, col, o) => blob(hx - 9, hy - 8, hx + 9, hy + 8, ell(hx, hy, r + 0.5, r - 0.6), col, o);
    const crown = (from, r, col, o) => blob(hx - 8, hy - 8, hx + 9, hy + 8, (x, y) => ell(hx, hy, r + 0.3, r - 0.7)(x, y) && x - hx >= from + (Math.abs(y - hy) > 3 ? -2 : 0), col, o);
    // wide at the temples, hollow at the cheeks, a hard jaw
    const oval = (x, y) => { const X = x - hx, Y = Math.abs(y - hy); return X >= -7 && X <= 6 && Y <= (X > 1 ? 4.9 * Math.sqrt(1 - ((X - 1) / 5.9) ** 2) : X > -2 ? 4.9 : X > -5 ? 4.9 + (X + 1) * 0.42 : X > -7 ? 3 : 1.6); };
    const eyes = () => { for (const s of [-1, 1]) {   // half open, looking at nothing
      const shut = mark.lid && s === mark.side; for (const y of [1, 2, 3]) { H(2, y * s, y === 3 ? sh(skin, -40) : hd === 'bald' ? sh(skin, -104) : sh(hair, -20)); H(1, y * s, sh(skin, -92)); H(0, y * s, tired(skin, y === 2 ? -44 : -32)); }
      if (!shut) { H(1, 2 * s, '#b8b2a6'); H(1, s, '#4a4644'); } H(-1, 3 * s, tired(skin, -20)); H(3, 2 * s, sh(skin, -14));
      if (mark.bruise && s === mark.side) { H(0, 2 * s, '#4e2c48'); H(0, 3 * s, '#5a3450'); H(-1, 2 * s, '#6a4450'); H(2, 3 * s, '#5a3450'); }
    } };
    const nose = () => { H(1, 0, sh(skin, 6)); H(0, 0, sh(skin, 20)); H(-1, 0, sh(skin, 26)); H(0, 1, sh(skin, -26)); H(-1, 1, sh(skin, -34)); H(-2, 0, sh(skin, -20)); H(-2, -1, sh(skin, -52)); H(-2, 1, sh(skin, -56)); };
    const mouth = () => { if (mark.stubble) for (let x = -6; x <= -3; x++) for (let y = -4; y <= 4; y++) if (oval(hx + x, hy + y) && ((x + y) & 1 || Math.abs(y) > 2)) H(x, y, sh(skin, -34));
      for (const y of [-1, 0, 1]) H(-4, y, '#3a1614'); for (const s of [-1, 1]) { H(-5, 2 * s, sh(skin, -60)); H(-3, 2 * s, sh(skin, -30)); } H(-5, 0, sh(skin, -12)); H(-5, mark.side, '#6e1010'); H(-6, mark.side, '#7a1010'); };   // the corners hang
    const face = () => {
      for (const s of [-1, 1]) for (const x of [-1, 0, 1]) px(hx + x, hy + 5 * s, sh(skin, x ? -24 : -44)); blob(hx - 8, hy - 6, hx + 7, hy + 6, oval, skin, { edge: sh(skin, -42), hi: sh(skin, 10) });
      for (const s of [-1, 1]) { H(-2, 3 * s, sh(skin, -28)); H(-3, 3 * s, sh(skin, -40)); H(-2, 4 * s, sh(skin, -46)); } for (const y of [-1, 0, 1]) H(3, y, sh(skin, -18));   // hollow cheeks, a worried forehead
      eyes(); nose(); mouth();
      if (pal.beard) { const bc = pal.beardc || '#6a645a'; for (let x = -7; x <= -2; x++) for (let y = -4; y <= 4; y++) if (oval(hx + x, hy + y) && (x < -4 || Math.abs(y) > 2 || x === -3) && !(x === -2 && Math.abs(y) < 4)) H(x, y, sh(bc, (x * 3 + y) & 1 ? -18 : 0)); }
      if (mark.scar) for (const [x, y] of [[4, 2], [3, 2], [0, 3], [-1, 3], [-2, 3]]) H(x, -y * mark.side, '#8a4a44');
      if (pal.brows) for (const s of [-1, 1]) { for (const y of [1, 2, 3]) H(2, y * s, '#0c0808'); H(3, 2 * s, '#0c0808'); if (pal.stache) for (const y of [0, 1, 2]) H(-3, y * s, '#0c0808'); }
    };
    const lens = (x, y, col, r = 1.9) => { disc(hx + x, hy + y, r, '#121416'); H(x, Math.round(y), col); H(x + 1, Math.round(y), sh(col, 40)); H(x, Math.round(y) + 1, sh(col, -20)); };
    const hole = (x, y) => { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) H(x + a, y + b, '#120c0a'); H(x, y, '#e8dccc'); };
    const filter = (x = -4) => { disc(hx + x, hy, 2, '#23261f'); H(x, 0, '#5a6050'); H(x - 1, 0, '#0c0e0c'); };
    let eyeY = 2;
    switch (hd) {
      case 'junak': {
        face(); crown(4, 6, hair); for (const s of [-1, 1]) { H(3, 4 * s, hair); H(2, 4 * s, hair); H(1, 4 * s, sh(hair, 8)); } for (const [x, y] of [[3, 0], [3, -1], [3, 2]]) H(x, y, hair); for (const [x, y] of [[4, -2], [4, 1], [5, -1], [5, 2]]) H(x, y, sh(hair, 22)); break; }
      case 'duga': blob(hx - 8, hy - 9, hx + 9, hy + 9, (x, y) => ell(hx + 1, hy, 7.4, 8.2)(x, y), sh(hair, -10), { tex: (x, y, k) => ((y + 9) % 3 === 0 ? sh(k, -16) : null) }); face(); crown(3, 6.6, hair); if (st === 's') { for (const s of [-1, 1]) { rect(hx, hy + (s < 0 ? -3 : 1), 3, 3, skin); for (const y of [1, 2, 3]) H(1, y * s, '#2a1a18'); } } H(-4, 0, '#a02430'); H(-4, 1, '#a02430'); H(-4, -1, '#a02430'); break;
      case 'bald': face(); H(4, -2, sh(skin, 16)); H(4, -1, sh(skin, 14)); for (const [x, y] of [[4, 3], [5, 1], [5, -2], [3, 4], [3, -4], [4, 1]]) H(x, y, sh(skin, -24)); break;
      case 'beanie': { const cc = pal.capc || '#2a2a6a'; face(); crown(3, 6.4, cc, { tex: (x, y, k) => ((y & 1) ? sh(k, -12) : null) }); for (let y = -4; y <= 4; y++) H(3, y, sh(cc, 30)); break; }
      case 'kepka': { const cc = pal.capc || '#3a3a44'; face(); crown(4, 6.8, cc); blob(hx + 1, hy - 6, hx + 6, hy + 6, ell(hx + 3.6, hy, 1.8, 5.2), sh(cc, -18)); break; }
      case 'ushanka': { ball(7, '#5e4c3a', { tex: (x, y, k) => ((x * 7 + y * 3) % 5 === 0 ? sh(k, 22) : null) }); disc(hx - 1, hy, 4.4, skin); eyes(); nose(); mouth(); if (pal.beard) for (const y of [-3, -2, 2, 3]) H(-4, y, '#6a645a'); H(5, 0, '#a82020'); break; }
      case 'sajkaca': { const cc = pal.capc || '#6a6a50'; face(); crown(3, 6.2, cc); for (let y = -4; y <= 4; y++) H(3, y, sh(cc, -34)); for (const [x, y] of [[4, 0], [5, -1], [5, 1], [6, -2], [6, 2]]) H(x, y, sh(cc, -44)); H(4, -1, '#b01c24'); H(4, 1, '#d8b040'); if (pal.stache) for (const y of [-2, -1, 0, 1, 2]) H(-3, y, '#1a100c'); break; }
      case 'slem': face(); crown(3, 7, '#5c5e48', { tex: (x, y, k) => ((x + y) % 4 === 0 ? sh(k, -14) : null) }); for (let y = -4; y <= 4; y++) H(3, y, '#3c3e2e'); H(5, 0, '#d8b040'); H(5, -1, '#b01c24'); for (const s of [-1, 1]) for (const x of [-4, -3, -2, -1]) H(x, 4 * s, '#2a2418'); break;
      case 'oficap': { const cc = pal.capc || '#6a6a50'; face(); crown(4, 7.4, cc); for (let y = -4; y <= 4; y++) H(4, y, '#7a1820'); blob(hx + 1, hy - 5, hx + 5, hy + 5, ell(hx + 3, hy, 1.4, 4.4), '#1c1410'); H(5, 0, '#e0b840'); H(6, 0, '#d8b040'); if (pal.stache) for (const y of [-2, -1, 0, 1, 2]) H(-3, y, '#1a100c'); break; }
      case 'beret': face(); crown(3, 5.9, hair); blob(hx + 1, hy - 7, hx + 9, hy + 4, ell(hx + 5, hy - 1.5, 2.8, 5.2), '#8a1a24'); H(4, -1, '#e0c040'); break;
      case 'cop': case 'major': { const cc = hd === 'major' ? '#42536e' : '#3a4a60'; face(); crown(4, 7.4, cc); for (let y = -4; y <= 4; y++) H(4, y, '#b02828'); blob(hx + 1, hy - 5, hx + 5, hy + 5, ell(hx + 3, hy, 1.4, 4.4), '#141418'); H(5, 0, '#e0b840'); H(6, 0, '#d8b040'); break; }
      case 'helmet': ball(7, '#3c483a', { tex: (x, y, k) => ((x * 5 + y * 3) % 9 === 0 ? sh(k, -12) : null) }); blob(hx - 6, hy - 5, hx + 4, hy + 5, ell(hx - 1, hy, 4.4, 4.4), skin); eyes(); nose(); mouth(); for (let y = -4; y <= 4; y++) H(3, y, y & 1 ? '#5a7080' : '#2a3440'); for (const s of [-1, 1]) H(-4, 3 * s, '#17181a'); break;   // visor pushed up
      case 'hardhat': face(); crown(4, 6.6, '#e8b818'); for (let y = -6; y <= 6; y++) H(3, y, '#c89a10'); H(5, 0, '#f8d850'); break;
      case 'zekcap': face(); crown(3, 6, '#8c98a2', { tex: (x, y) => ((y + 40) % 4 < 2 ? '#2a3344' : null) }); for (let y = -4; y <= 4; y++) H(3, y, '#1e2634'); break;
      case 'dog': for (const s of [-1, 1]) limb(hx + 3, hy + 5 * s, hx + 3, hy + 9 * s, 1.6, sh(hair, -30)); ball(6, hair, { tex: (x, y, k) => ((x * 5 + y * 3) % 7 === 0 ? sh(k, 24) : null) }); blob(hx - 7, hy - 4, hx + 1, hy + 4, ell(hx - 3, hy, 3.6, 2.8), sh(hair, 24)); for (const [x, y] of [[-3, 0], [-2, 0], [-3, 1], [-3, -1], [-2, 1], [-2, -1]]) H(x, y, '#0a0a0a'); H(-5, 0, '#8a2a2a'); hole(1, -3); hole(1, 3); for (let x = 2; x <= 6; x += 2) H(x, 0, '#d8d0b8'); eyeY = 3; break;
      case 'beak': for (let k = 0; k < 9; k++) { const a = -1.5 + k * 0.375; limb(hx + Math.cos(a) * 4, hy + Math.sin(a) * 4, hx + Math.cos(a) * (8 + k % 2), hy + Math.sin(a) * (8 + k % 2), 0.8, k % 3 ? hair : sh(hair, -34)); } ball(5.8, '#4e3826', { tex: (x, y, k) => ((x + y) % 5 === 0 ? sh(k, -16) : null) }); lens(2, -3, '#9ab8a8'); lens(2, 3, '#9ab8a8'); blob(hx - 7, hy - 3, hx + 1, hy + 3, (x, y) => x <= hx + 1 && Math.abs(y - hy) <= 2.8 + (x - hx - 1) * 0.32, '#b89a5c'); for (let x = -5; x <= 0; x++) H(x, 0, '#3a2a1a'); eyeY = 3; break;
      case 'horns': for (const s of [-1, 1]) { limb(hx + 3, hy + 4 * s, hx + 4, hy + 9 * s, 1.3, '#e8e0c8'); limb(hx + 4, hy + 9 * s, hx + 8, hy + 10 * s, 1, '#8a7a5a'); } ball(5.8, hair); blob(hx - 8, hy - 6, hx + 6, hy + 6, (x, y) => x <= hx + 5 && x >= hx - 7 && Math.abs(y - hy) <= 2 + (x - hx + 7) * 0.26, '#d4c8a6', { tex: (x, y) => ((x * 7 + y * 3) % 13 === 0 ? '#a8986e' : null) }); hole(1, -3); hole(1, 3); H(-5, -1, '#3a2a1c'); H(-5, 1, '#3a2a1c'); H(4, 0, '#8a7a5a'); H(3, 0, '#8a7a5a'); eyeY = 3; break;
      case 'mud': ball(6.4, '#4a3a28', { tex: (x, y, k) => ((x * 3 + y * 7) % 6 === 0 ? '#5e4a32' : (x * 5 + y) % 11 === 0 ? '#3a2c1c' : null) }); lens(1, -3, '#8a9a78'); lens(1, 3, '#8a9a78'); filter(); eyeY = 3; break;
      case 'tv': for (const s of [-1, 1]) limb(hx + 6, hy + 2 * s, hx + 11, hy + 7 * s, 0.6, '#aaaaaa'); blob(hx - 7, hy - 8, hx + 7, hy + 8, (x, y) => Math.abs(x - hx) <= 6 && Math.abs(y - hy) <= 7, '#5a3e28'); rect(hx - 4, hy - 5, 9, 9, '#10161e'); disc(hx, hy - 1, 3.6, skin); for (const y of [-3, 1]) { px(hx + 1, hy + y, '#f0ece2'); px(hx + 1, hy + y + (y < 0 ? 1 : -1), '#141012'); } px(hx - 1, hy - 1, sh(skin, -30)); for (const y of [-2, -1, 0]) px(hx - 3, hy + y, '#4a1210'); px(hx + 2, hy + 6, '#c8c0a0'); px(hx - 1, hy + 6, '#c8c0a0'); for (let k = 0; k < 4; k++) px(hx + 4 - k, hy - 5 + k, '#8aa4b8'); break;
      case 'heat': ball(6.8, '#a6acb0', { tex: (x, y, k) => ((x * 3 + y * 5 + 90) % 8 === 0 ? sh(k, -34) : (x * 5 + y) % 13 === 0 ? '#7a5236' : null) }); rect(hx - 3, hy - 4, 6, 9, '#2a2624'); rect(hx - 2, hy - 3, 4, 7, '#5a2c10'); for (const y of [-2, 2]) { px(hx + 1, hy + y, '#f0dcc0'); px(hx, hy + y, '#1a0c06'); } for (let k = 0; k < 4; k++) px(hx + 1 - k, hy - 3 + k, '#ffa030'); break;
      case 'altyn': ball(7.2, '#76806e', { tex: (x, y, k) => ((x * 5 + y * 3) % 17 === 0 ? sh(k, -20) : null) }); blob(hx - 7, hy - 6, hx + 4, hy + 6, ell(hx - 1.5, hy, 4.8, 5.2), '#4c564a'); rect(hx, hy - 4, 3, 9, '#0c1012'); for (let y = -3; y <= 3; y++) px(hx + 1, hy + y, y < 0 ? '#b0ccd4' : '#5a7a84'); for (const y of [-2, 0, 2]) px(hx - 4, hy + y, '#1a201a'); break;
      case 'horsemask': for (const s of [-1, 1]) limb(hx + 4, hy + 4 * s, hx + 8, hy + 5 * s, 1.1, '#5a3820'); ball(6, '#7a5030'); blob(hx - 9, hy - 4, hx + 2, hy + 4, ell(hx - 3.5, hy, 5, 3.4), '#84583a'); for (let x = -5; x <= 4; x++) H(x, 0, '#e4dccc'); for (const s of [-1, 1]) { disc(hx + 1, hy + 4 * s, 1.4, '#f0ece0'); px(hx + 1, hy + 4 * s, '#0a0a0a'); px(hx - 6, hy + 2 * s, '#1a0e08'); } for (let y = -2; y <= 2; y++) H(5, y, '#1a120c'); eyeY = 4; break;
      case 'foil': face(); crown(3, 6.6, '#aab4bc', { tex: (x, y) => ['#eef4f8', '#aab4bc', '#78828c', '#c8d2da', '#98a2ac'][((x * 7 + y * 13 + (x >> 1) * (y >> 1) * 3) % 5 + 5) % 5] }); H(4, 0, '#ffffff'); H(6, 1, '#ffffff'); for (const s of [-1, 1]) { limb(hx + 6, hy + 2 * s, hx + 10, hy + 6 * s, 0.5, '#b8682c'); px(hx + 10, hy + 6 * s, '#e03020'); } break;
      case 'frog': ball(6.2, '#1e2c26', { tex: (x, y, k) => ((x + y * 3) % 7 === 0 ? sh(k, 14) : null) }); for (const s of [-1, 1]) { disc(hx + 1, hy + 3 * s, 3, '#0c100e'); disc(hx + 1, hy + 3 * s, 2, '#c8b838'); H(2, 3 * s, '#fff0a0'); } filter(-4); limb(hx - 4, hy + 2, hx + 3, hy + 8, 1, '#1a1e1c'); disc(hx + 5, hy + 9, 1.4, '#d86a20'); eyeY = 3; break;
      case 'drowned': ball(6.4, '#4a5644', { tex: (x, y, k) => ((x * 7 + y * 5) % 9 < 2 ? '#36482e' : null) }); for (const s of [-1, 1]) { limb(hx + 3, hy + 3 * s, hx - 3, hy + 7 * s, 0.9, '#3a5230'); lens(1, 3 * s, '#a8c0b0'); } filter(); limb(hx - 5, hy + 1, hx - 9, hy + 6, 1.1, '#2c312c', { tex: (x, y) => ((x + y) & 1 ? '#4a524a' : null) }); eyeY = 3; break;
      case 'bandage': ball(6, '#c4b898', { tex: (x, y) => ((x + y * 2 + 80) % 5 === 0 ? '#8e8266' : (x * 3 - y + 80) % 11 === 0 ? '#a89a78' : null) }); lens(1, -3, '#b8d860'); hole(1, 2); for (const [x, y] of [[-4, -1], [-4, 0], [-4, 1], [-3, 0]]) H(x, y, '#140c0a'); H(-3, -1, '#e8e0d0'); H(-3, 1, '#e8e0d0'); for (const [x, y] of [[4, 2], [4, 3], [3, 3], [-1, 4], [-2, 4]]) H(x, y, '#7a1c16'); break;
      case 'diver': ball(7, '#a8803a', { tex: (x, y, k) => ((x + y) % 5 === 0 ? sh(k, -16) : null) }); for (const s of [-1, 1]) disc(hx + 1, hy + 6 * s, 1.5, '#6a5020'); disc(hx - 0.5, hy, 4.2, '#6a5020'); disc(hx - 0.5, hy, 3.4, '#1c343a'); for (const [x, y, q] of [[1, -1, '#e8e0d0'], [1, 1, '#e8e0d0'], [0, 0, sh(skin, -30)], [-1, 0, sh(skin, -40)], [-2, 0, '#4a1210'], [0, -2, sh(skin, -50)], [0, 2, sh(skin, -50)], [2, -2, '#8ad0d8'], [-3, 1, '#8ad0d8']]) H(x, y, q); H(5, 0, '#e0b860'); eyeY = 1; break;
      case 'motor': ball(6.4, '#6a7074', { tex: (x) => ((x - hx + 9) % 3 === 0 ? '#2e3236' : null) }); blob(hx - 7, hy - 5, hx + 4, hy + 5, ell(hx - 1.5, hy, 4.4, 4), skin); eyes(); nose(); mouth(); disc(hx + 6, hy, 1.4, '#24282a'); px(hx + 7, hy, '#e8e0d0'); limb(hx + 3, hy - 5, hx + 6, hy - 8, 1.1, '#8a5030'); for (const s of [-1, 1]) H(-3, 4 * s, '#2a1c12'); break;
      case 'piston': ball(6.6, '#7e868a', { tex: (x, y) => { const d = Math.hypot(x - hx, y - hy); return Math.abs(d - 4.8) < 0.6 ? '#3a4044' : (x * 7 + y * 11) % 23 === 0 ? '#7a4a2c' : null; } }); for (let y = -4; y <= 4; y++) { H(0, y, '#101214'); H(1, y, '#101214'); } for (const y of [-2, 2]) { H(0, y, '#d8a884'); H(1, y, '#ece8dc'); H(1, y - Math.sign(y), '#141012'); } for (const y of [-2, 0, 2]) H(-3, y, '#101214'); disc(hx + 5, hy, 1.7, '#2a2e30'); px(hx + 5, hy, '#8a8468'); break;
      case 'furnace': ball(6, '#4a3828'); blob(hx - 5, hy - 6, hx + 5, hy + 6, (x, y) => Math.abs(x - hx) <= 4 && Math.abs(y - hy) <= 5, '#34302e'); for (let y = -3; y <= 3; y++) for (let x = -2; x <= 2; x++) H(x, y, y % 2 ? '#141010' : x > 0 ? '#c87a28' : '#8a4a1c'); for (const y of [-2, 2]) H(1, y, '#f0dcc0'); for (const [x, y] of [[-3, -4], [3, -4], [-3, 4], [3, 4]]) H(x, y, '#8a8480'); break;
      case 'coil': face(); crown(3, 6.4, '#3a3436', { tex: (x, y) => (Math.floor(Math.hypot(x - hx, y - hy) * 1.4) % 2 ? '#c8763a' : '#6e3618') }); lens(1, -3, '#a8c8d0'); lens(1, 3, '#a8c8d0'); limb(hx + 4, hy + 4, hx - 5, hy + 8, 0.7, '#a02018'); eyeY = 3; break;
      case 'acidmask': ball(6.2, '#4e5a2c', { tex: (x, y, k) => ((x * 3 + y * 5) % 8 === 0 ? sh(k, -20) : null) }); lens(1, -3, '#c8ff60', 2.2); lens(1, 3, '#c8ff60', 2.2); filter(); for (const s of [-1, 1]) limb(hx - 4, hy + 2 * s, hx - 6, hy + 6 * s, 0.9, '#2a2e1c'); eyeY = 3; break;
      case 'welder': ball(6, '#4a3626'); blob(hx - 7, hy - 6, hx + 5, hy + 6, (x, y) => x <= hx + 4 && ell(hx - 1, hy, 6, 5.4)(x, y), '#2c2e32'); rect(hx, hy - 3, 3, 7, '#1c4a34'); for (let y = -2; y <= 2; y++) px(hx + 1, hy + y, y % 2 ? '#5ac888' : '#2f7a56'); break;
      case 'oily': ball(6.2, '#141418', { tex: (x, y, k) => ((x * 5 + y * 3) % 11 === 0 ? '#2e2a3a' : null) }); lens(1, -3, '#a89a70'); lens(1, 3, '#a89a70'); filter(); H(4, -2, '#8a86a0'); H(4, -1, '#5a566e'); eyeY = 3; break;
      case 'gasmask': ball(6, '#3a4038'); lens(1, -3, '#8aa8a0', 2.1); lens(1, 3, '#8aa8a0', 2.1); filter(); eyeY = 3; break;
      case 'surgeon': face(); crown(3, 6, '#5d9484'); for (let y = -4; y <= 4; y++) H(3, y, '#48776a'); blob(hx - 6, hy - 5, hx, hy + 5, (x, y) => x <= hx - 1 && ell(hx, hy, 5.8, 5.2)(x, y), '#e8ece8', { tex: (x, y, k) => (x === hx - 3 ? '#c4ccc6' : null) }); H(-4, 1, '#8a1414'); H(-3, 1, '#a02020'); break;
      case 'nurse': ball(6.4, hair, { tex: (x, y, cc) => ((y + 7) % 3 === 0 ? sh(cc, -16) : null) }); blob(hx - 7, hy - 5, hx + 3, hy + 5, ell(hx - 1, hy, 5, 4.4), skin); eyes(); nose(); mouth(); for (const y of [-1, 0, 1]) H(-4, y, '#b02030'); rect(hx + 3, hy - 4, 4, 9, '#eef0ec'); for (const [x, y] of [[4, 0], [5, 0], [6, 0], [5, 1], [5, -1]]) px(hx + x, hy + y, '#c01818'); break;
      case 'mirror': face(); crown(4, 6, hair); for (let y = -6; y <= 6; y++) H(3, y, '#1c1a1a'); disc(hx + 4, hy, 2.2, '#c8d4d8'); px(hx + 4, hy, '#20282c'); px(hx + 5, hy - 1, '#ffffff'); break;
      case 'chief': face(); for (const s of [-1, 1]) { H(2, 5 * s, '#9a9a94'); H(1, 5 * s, '#9a9a94'); } blob(hx + 2, hy - 6, hx + 9, hy + 6, (x, y) => x >= hx + 3 && x <= hx + 8 && Math.abs(y - hy) <= 5, '#f0f2ee'); for (let y = -5; y <= 5; y++) px(hx + 3, hy + y, '#c8ccc8'); for (const s of [-1, 1]) for (const [a, b] of [[0, 0], [1, 1], [1, 2], [1, 3], [-0, 4], [-1, 3], [-1, 2], [-1, 1]]) H(1 + a, b * s, '#1a1a1c'); H(-3, 1, '#9a9a94'); H(-3, -1, '#9a9a94'); break;
      case 'prof': face(); for (const s of [-1, 1]) limb(hx - 1, hy + 6 * s, hx + 4, hy + 6 * s, 1.3, '#c8c8c0'); H(4, -1, sh(skin, 34)); for (let y = -4; y <= 4; y++) H(3, y, '#241c16'); lens(1, -3, '#a8d8b0'); lens(1, 3, '#a8d8b0'); for (const y of [-1, 0, 1]) { H(-3, y, '#c8c8c0'); H(-5, y, '#c8c8c0'); } eyeY = 3; break;
      case 'halo': face(); H(5, -1, sh(skin, 30)); for (let a = 0; a < TAU; a += 0.09) { const x = Math.cos(a) * 3 + 4.4, y = Math.sin(a) * 8; px(Math.round(hx + x), Math.round(hy + y), Math.sin(a * 3) > 0 ? '#c8d2d8' : '#7e8a90'); } for (const s of [-1, 1]) { px(hx + 3, hy + 5 * s, '#9a1414'); px(hx + 3, hy + 6 * s, '#dfe6ea'); px(hx + 2, hy + 5 * s, '#7a1010'); limb(hx + 4, hy + 8 * s, hx - 8, hy + 7 * s, 0.7, '#8a969c'); } break;
      case 'stitch': blob(hx - 7, hy - 6, hx + 7, hy + 6, oval, '#b89c88', { tex: (x, y, k) => (y < hy ? '#a08672' : null) }); eyes(); nose(); mouth(); for (let x = -5; x <= 5; x++) { if (Math.abs(x) > 5) continue; H(x, 0, '#5a1c1c'); if (x & 1) { H(x, -1, '#17100e'); H(x, 1, '#17100e'); } } for (let y = 1; y <= 4; y++) { H(4, y, '#5a1c1c'); if (y & 1) H(5, y, '#17100e'); } break;
      case 'blind': face(); for (let y = -5; y <= 5; y++) for (let x = 0; x <= 3; x++) H(x, y, (x + y * 2 + 40) % 5 === 0 ? '#b4b0a4' : '#f2f0e8'); for (const s of [-1, 1]) { H(1, 2 * s, '#7a1414'); H(2, 2 * s, '#8a1818'); H(1, 3 * s, '#a03028'); H(0, 2 * s, '#8a1818'); H(-1, 2 * s, '#8a1010'); } break;
      case 'bandhead': face(); crown(3, 6.2, '#dcd6c2', { tex: (x, y) => ((x * 3 + y + 60) % 7 === 0 ? '#b0a68c' : null) }); H(4, 3, '#8a1c18'); H(5, 3, '#8a1c18'); H(4, 4, '#8a1c18'); break;
      case 'goggles': { const cc = pal.capc || '#2a2a30'; face(); crown(3, 6.4, cc, { tex: (x, y, k) => ((y & 1) ? sh(k, -12) : null) }); lens(1, -3, '#d8903a'); lens(1, 3, '#d8903a'); H(1, 0, '#0f0f12'); blob(hx - 8, hy - 6, hx - 2, hy + 6, (x, y) => x <= hx - 3 && ell(hx, hy, 6.8, 6)(x, y), '#3a3a44'); eyeY = 3; break; }
      case 'railcap': face(); crown(4, 7, '#22305a'); for (let y = -4; y <= 4; y++) H(4, y, '#c82828'); blob(hx + 1, hy - 5, hx + 5, hy + 5, ell(hx + 3, hy, 1.4, 4.4), '#101014'); H(5, 0, '#e0b840'); H(5, 1, '#e0b840'); H(5, -1, '#e0b840'); break;
      case 'driver': face(); crown(4, 6.8, '#1e1c1c'); blob(hx + 1, hy - 6, hx + 6, hy + 6, ell(hx + 3.4, hy, 1.6, 5), '#0c0b0c'); H(5, 0, '#c84020'); for (const s of [-1, 1]) { disc(hx + 6, hy + 3 * s, 1.7, '#4a3a20'); px(hx + 6, hy + 3 * s, '#a8c0c0'); } break;
      case 'cook': face(); blob(hx + 2, hy - 8, hx + 12, hy + 8, (x, y) => ell(hx + 7, hy, 4.4, 6.6)(x, y) || (x >= hx + 3 && x <= hx + 6 && Math.abs(y - hy) <= 5), '#f0eee6', { tex: (x, y, k) => (y % 3 === 0 ? sh(k, -16) : null) }); for (let y = -5; y <= 5; y++) px(hx + 3, hy + y, '#c8c4b8'); break;
      default: face(); crown(pal.brows ? 5 : 3, 6, hair, { tex: (x, y, cc) => ((y + 7) % 3 === 0 ? sh(cc, -14) : null) });
    }
    if (pal.shades && st !== 'e') { for (const s of [-1, 1]) for (const x of [0, 1]) for (const k of [1, 2, 3]) H(x, k * s, '#08080a'); H(1, 0, '#08080a'); H(1, -3, '#5a5a62'); H(1, 2, '#5a5a62'); }
    if (st === 'e') for (const s of [-1, 1]) { for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1]]) H(1 + a, eyeY * s + b, '#240303'); H(1, eyeY * s, '#6e0a0a'); for (let k = 2; k < 6; k++) { H(1 - k, eyeY * s + s * (k >> 2), '#a01010'); if (k < 5) H(1 - k, eyeY * s + s, '#6e0808'); } H(2, eyeY * s + s, '#b01414'); H(3, eyeY * s, '#8a0e0e'); }   // blood runs out of the sockets
  }
  // ----- what a man wears when he lies on it: the machine on his back sticks out left and right, the harness and its pipes lie on his chest
  function deadPack() {
    const m = pal.mech;
    if (m === 'motor') { rect(-10, -9, 19, 18, '#1a1c1e'); for (const s of [-1, 1]) for (const x of [-10, -3, 4]) { const y = s > 0 ? 6 : -13; rect(x, y, 6, 8, '#15171a'); rect(x + 1, y + 1, 4, 6, '#7a8286'); rect(x + 1, y + 1, 1, 6, '#b8c0c4'); for (let k = 1; k < 7; k += 2) rect(x + 1, y + k, 4, 1, '#3a4044'); } limb(-10, 10, -17, 13, 1.3, '#8a4a2a'); px(-18, 13, '#2a1c14'); }
    else if (m === 'piston') { rect(-11, -10, 21, 21, '#22262a'); for (const s of [-1, 1]) { rect(-11, 9 * s - 1, 20, 2, '#5a6266'); blob(1, s * 9 - 5, 13, s * 9 + 5, sup(7, s * 9, 5.4, 4.4), '#6a7276'); } }
    else if (m === 'tank') for (const s of [-1, 1]) { blob(-13, 8.5 * s - 6, 13, 8.5 * s + 6, sup(-1, 8.5 * s, 11, 5), '#b02c1c'); rect(-6, Math.round(10.5 * s) - 1, 8, 2, '#ecdcc0'); rect(10, Math.round(8.5 * s) - 1, 3, 2, '#c8a030'); }
    else if (m === 'coil') for (let x = -11; x <= 9; x++) for (let y = -11; y <= 11; y++) px(x, y, Math.abs(y) === 11 || x === -11 || x === 9 ? '#1c1618' : (x + 20) % 3 === 0 ? '#5e2c14' : (x + 20) % 3 === 1 ? '#e09048' : '#b06428');
    else if (m === 'acid') { blob(-12, -12, 11, 12, sup(-1, 0, 10.5, 11.4), '#5a6260'); for (const s of [-1, 1]) { rect(-6, s > 0 ? 8 : -10, 9, 3, '#6ad02a'); px(-4, 9 * s, '#e0ffb0'); px(0, 9 * s, '#e0ffb0'); } for (const [x, y] of [[-9, 13], [-7, 14], [-4, 13], [-8, 12]]) px(x, y, '#7ac030'); }
    else if (m === 'drip') { for (const x of [-10, 9]) rect(x, -11, 1, 23, '#9aa4a8'); for (const s of [-1, 1]) { blob(-7, 10 * s - 4, 6, 10 * s + 4, sup(-1, 10 * s, 6, 3.2), s > 0 ? '#b0c43a' : '#d8dccc'); px(-3, 10 * s, '#ffffff'); } }
    else if (m === 'leak') { blob(-12, -11, 11, 11, sup(-1, 0, 10.5, 10.6), '#76823a'); for (const x of [-7, 4]) rect(x, -10, 2, 21, '#d8c020'); px(-10, 11, '#c8ff70'); px(-9, 12, '#8ad040'); px(-12, 9, '#8ad040'); }
    else if (m === 'caps') { rect(-11, -11, 20, 23, '#17191c'); for (const s of [-1, 1]) for (const x of [-9, -3, 3]) { rect(x, s > 0 ? 8 : -10, 4, 3, '#b8682c'); px(x, s > 0 ? 8 : -10, '#e8a060'); } px(8, -9, '#70ff90'); }
    else if (m === 'dive' || m === 'suit') { const c = m === 'suit' ? '#a87c30' : '#c8b030', w = m === 'suit' ? 4.8 : 4; for (const s of [-1, 1]) { blob(-13, 8 * s - 6, 11, 8 * s + 6, sup(-1, 8 * s, 10, w), c); rect(8, Math.round(9 * s) - 1, 2, 2, '#2a2a2c'); } }
  }
  function deadHarness() {
    const m = pal.mech; for (const s of [-1, 1]) { for (let x = -7; x <= 9; x++) { px(x, 5 * s, '#20160e'); px(x, 4 * s, '#3a2a1c'); } px(6, 5 * s, '#c8a860'); } for (let y = -7; y <= 7; y++) { px(-4, y, '#20160e'); px(-3, y, '#3a2a1c'); } rect(-5, -1, 3, 3, '#c8a860'); px(-4, 0, '#20160e');
    if (m === 'motor') { gp(1, -3, 6, 6, '#7a8286'); px(3, -1, '#1a1c1e'); px(4, 1, '#1a1c1e'); limb(1, 2, -8, 9, 0.7, '#a02018'); for (let k = 0; k < 6; k++) px(-1 - k, -3 - (k >> 1), k & 1 ? '#b8c0c4' : '#3a4044'); }
    else if (m === 'piston') { rect(-1, -5, 9, 10, '#22262a'); for (let x = 0; x < 7; x++) for (let y = -4; y < 4; y++) px(x, y, (x + y + 20) % 6 < 3 ? '#c89a20' : '#2a2620'); for (const s of [-1, 1]) { limb(7, 7 * s, -9, 7 * s, 0.9, '#a8b0b4'); disc(-9, 7 * s, 1.7, '#5a6266'); } }
    else if (m === 'tank') { limb(9, -7, 2, 0, 0.8, '#1a1a1a'); limb(2, 0, 9, 7, 0.8, '#1a1a1a'); disc(2, 0, 1.8, '#c8a030'); px(2, 0, '#1a1a1a'); }
    else if (m === 'coil') { for (const x0 of [-9, 3]) for (let x = x0; x < x0 + 6; x++) for (let y = -8; y <= 8; y++) px(x, y, x === x0 || x === x0 + 5 ? '#1c1618' : (x + 20) % 2 ? '#e09048' : '#7a3c18'); limb(9, 5, 0, -2, 0.7, '#a02018'); }
    else if (m === 'acid') { limb(9, 3, 1, 1, 0.8, '#7ac030'); limb(1, 1, -2, 9, 0.8, '#7ac030'); disc(3, -2, 2, '#c8ccc0'); px(3, -2, '#a01818'); }
    else if (m === 'drip') { limb(5, 9, 0, 0, 0.6, '#a8b83a'); limb(0, 0, 10, -6, 0.6, '#c8b0a8'); disc(0, 0, 1.6, '#dcd6c2'); px(0, 0, '#8a1414'); }
    else if (m === 'leak') { disc(2, 0, 2.4, '#d8c020'); px(2, -1, '#1a1a10'); px(1, 1, '#1a1a10'); px(3, 1, '#1a1a10'); }
    else if (m === 'caps') { limb(8, -5, 0, 0, 0.7, '#a02018'); limb(0, 0, 7, 6, 0.7, '#c8a030'); rect(-1, -2, 4, 4, '#464c50'); px(0, -1, '#70ff90'); }
    else if (m === 'dive' || m === 'suit') { limb(12, -2, 4, -7, 0.9, '#17191a'); disc(2, 0, 1.6, '#c8ccd0'); if (m === 'suit') limb(9, 6, -8, 9, 1, '#7a2c1c'); }
  }
  function deadHand(x0, y0, x1, y1, i) {   // tools that are strapped on stay on
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, m = pal.mech, at = (f, s) => [Math.round(x1 + ux * f - uy * s), Math.round(y1 + uy * f + ux * s)];
    hand(x1, y1, pal.claw);
    if (!pal.blades) return;
    if (m === 'piston') { limb(x0 + uy * 2, y0 - ux * 2, x1 + uy * 2, y1 - ux * 2, 0.8, '#c0c8cc'); disc(x0 + ux * 5, y0 + uy * 5, 1.8, '#5a6266'); disc(x1 + ux * 1.5, y1 + uy * 1.5, 3.5, '#7e868a'); px(...at(4, 0), '#d8e0e4'); px(...at(4, 1), '#d8e0e4'); px(...at(4, -1), '#d8e0e4'); }
    else if (m === 'motor') { if (i) { disc(x1 + ux, y1 + uy, 3, '#c86a1c'); for (let k = 4; k < 11; k++) for (const s of k < 7 ? [-1, 0, 1] : [0]) px(...at(k, s), k % 2 ? '#e0e8ec' : '#8a9296'); } }
    else if (m === 'tank') { if (i) { limb(x1 - ux * 2, y1 - uy * 2, x1 + ux * 8, y1 + uy * 8, 0.9, '#8a7a4a'); disc(x1 + ux * 9, y1 + uy * 9, 1.6, '#3a3230'); } }
    else for (const s of [-1, 1]) { px(...at(2, s), '#5a6064'); px(...at(3, s), '#c8d0d4'); px(...at(4, s), '#eef2f4'); }
  }
  if (armpart) {   // lying along +x from the joint
    const ac = sh(pal.j, -12), ao = { tex: pal.knit ? knitTex : pal.zebra ? (x, y) => ((x + 40) % 4 < 2 ? pal.zebra : null) : null }, u = part === 'up'; limb(0, 0, u ? 9 : 7, 0, u ? 2.2 : 1.9, ac, ao);
    if (pal.stripe) limb(1, 0, u ? 9 : 6, 0, 0.5, pal.stripe, { edge: pal.stripe, hi: pal.stripe, lo: sh(pal.stripe, -30) });
    if (!u) { const h = key.includes('@forec') && pal.claw || pal.skin; blob(6, -3, 12, 3, (x, y) => ((x - 8.8) / 2.6) ** 2 + (y / 2.3) ** 2 <= 1, h); for (const y of [-1, 1]) px(10, y, sh(h, -44)); }   // a fist with knuckles
  }
  else if (wk === 'headheld') faceUp(0, 0);
  else if (wk === 'headonly') { faceUp(0, 0); for (const [x, y] of [[-6, -2], [-6, -1], [-6, 1], [-6, 2], [-7, 0], [-7, -1], [-7, 1], [-8, -1], [-8, 1], [-9, 0], [-9, 2]]) px(x, y, '#8a1010'); px(-7, 0, '#e8d8c0'); px(-6, 0, '#e8d8c0'); }
  else if (dead) {   // lying flat: legs toward -x, head flung toward +x
    const v = +wk[4] || 0, legs = pal.legs || '#1d1d22';
    const LG = [[[-4, -6], [-24, -9]], [[-4, 6], [-24, 10]], [[-4, -4], [-23, -2]], [[-4, 4], [-24, 2]], [[-4, -5], [-22, -12]], [[-4, 5], [-24, 1]]];
    for (const [[x0, y0], [x1, y1]] of LG.slice(v * 2, v * 2 + 2)) { limb(x0, y0, x1, y1, 2.4, legs); disc(x1 - 1, y1, 2, '#141214'); if (pal.mech === 'piston') { limb(x0, y0 - 1, x1 + 3, y1 - 1, 0.8, '#a8b0b4'); disc((x0 + x1) / 2, (y0 + y1) / 2, 2.4, '#5a6266'); } }
    if (pal.mech) deadPack();
    const AR = [[[6, -6, 10, -18], [6, 6, 18, 14]], [[6, -6, -2, -16], [6, 6, 14, 16]], [[6, -6, 18, -12], [4, 6, -8, 10]]][v];
    AR.forEach(([x0, y0, x1, y1], i) => { limb(x0, y0, x1, y1, 2.2, pal.j); deadHand(x0, y0, x1, y1, i); });
    blob(-12, -9, 15, 9, sup(2, 0, 11, 8), pal.j, { tex: pal.knit ? knitTex : zebraTex });
    if (pal.stripe) for (let x = -6; x <= 10; x++) { px(x, -2, pal.stripe); px(x, 2, pal.stripe); }
    if (pal.mech) deadHarness();
    if (pal.camo) camoOn(true); if (pal.vest) vestBody(true); if (pal.scarf) for (let y = -4; y <= 4; y++) { px(11, y, pal.scarf); px(10, y, sh(pal.scarf, -24)); }
    if (pal.apron) for (let x = -6; x <= 10; x++) for (let y = -4; y <= 4; y++) px(x, y, (x * 3 + y * 7) % 11 === 0 ? '#9a1010' : '#ece8e0');
    const hy = v === 1 ? 2 : v === 2 ? -2 : 0;
    if (wk[5] === 'x') { disc(13, hy, 3.4, '#6e0a0a'); disc(14, hy, 1.6, '#c03030'); px(14, hy, '#e8d8c0'); px(15, hy, '#e8d8c0'); for (const [x, y] of [[17, -2], [18, 1], [16, 3], [20, 0], [17, 4]]) px(x, hy + y, '#8a1010'); }
    else if (wk[5] === 'c') {   // crushed
      blob(10, hy - 7, 25, hy + 7, (x, y) => ell(17, hy, 6.5, 5.4)(x, y) && (x * 7 + y * 5) % 11 !== 0, '#7a0c0c', { tex: (x, y) => ((x * 5 + y * 3) % 7 === 0 ? '#c03a34' : (x * 3 + y * 11) % 13 === 0 ? '#e4d4bc' : (x + y * 2) % 9 === 0 ? sh(pal.hair || '#3a2a20', 0) : pal.mech && (x * 3 + y * 7) % 10 === 0 ? '#7a8286' : null) });
      for (const [x, y] of [[25, -3], [27, 2], [22, 7], [14, -7], [26, 5]]) px(x, hy + y, '#8a1010');
    } else if (wk[5] === 't') { limb(12, 1, 14, 3, 2, pal.skin); faceUp(15, 6, 2); }   // the neck does not hold it any more
    else if (wk[5] === 'h') limb(12, 0, 16, 0, 2, pal.skin);   // the head is drawn apart, in the hero's hands
    else if (wk[5] === 's') faceUp(17, hy, 0, 's');   // only asleep
    else if (wk[5] === 'e') faceUp(17, hy, 0, 'e');
    else faceUp(17, hy);
  } else {
    // weapon + arms underneath, torso, then head on top
    if (tied) { limb(-2, -10, -9, -4, 2.2, pal.j); hand(-10, -3); limb(-2, 10, -9, 4, 2.2, pal.j); hand(-10, 3); }
    const torso = sup(-3, 0, 6.6, 12.6);
    if (!part || part === 'body') {
    blob(-10, -13, 4, 13, torso, pal.j, { tex: pal.zebra ? zebraTex : pal.knit ? knitTex : pal.leather ? (x, y, cc) => (y === -7 && x < 1 ? sh(cc, 38) : null) : null });
    // collar shadow and collar
    for (let y = -8; y <= 8; y++) for (let x = -5; x <= 6; x++) { const d = Math.hypot(x - 2, y); if (d > 5.4 && d < 7.2 && torso(x, y)) px(x, y, pal.knit ? '#8a8478' : sh(pal.j, -22)); }
    if (pal.stripe) for (const s of [-1, 1]) for (let y = 6; y <= 12; y++) if (torso(-3, y * s)) { px(-3, y * s, pal.stripe); px(-1, y * s, pal.stripe); }
    if (pal.tel) for (let y = -3; y <= 3; y++) for (let x = 5; x <= 7; x++) if (torso(x - 1, y)) px(x - 1, y, (x & 1) ? '#e8e8f0' : '#24306a');
    if (pal.tag) { for (let y = -8; y <= -4; y++) if (torso(1, y)) { px(1, y, '#d8d4c4'); px(2, y, '#d8d4c4'); } for (let y = -11; y <= 11; y++) if (torso(-7, y)) px(-7, y, sh(pal.j, 34)); }
    if (pal.braces) for (const s of [-1, 1]) for (let x = -9; x <= 3; x++) if (torso(x, 5 * s)) px(x, 5 * s, pal.braces);
    if (pal.apron) for (let y = -8; y <= 8; y++) for (let x = 1; x <= 3; x++) if (torso(x, y)) px(x, y, (x * 5 + y * 3) % 7 === 0 ? '#9a1010' : x === 3 ? '#e0dcd4' : '#f0ece4');
    if (pal.chain) for (const t of [-1, 1]) for (let a = 1.25; a <= 2.7; a += 0.2) px(Math.round(2 + Math.cos(a) * 7.4), Math.round(Math.sin(a) * 6.4) * t, '#c8a030');
    if (pal.glow) for (const [x, y] of [[-6, -6], [-2, 5], [0, -9], [-5, 9], [1, -3], [-8, 1]]) { px(x, y, '#ff9a30'); px(x + 1, y, '#ffd060'); }
    if (pal.camo) camoOn(false, torso); if (pal.vest) vestBody(false); if (pal.scarf) for (let y = -4; y <= 4; y++) if (torso(6, y)) { px(5, y, sh(pal.scarf, -24)); px(6, y, pal.scarf); } if (pal.mech) mechBody();
    }
    // arms + weapon
    if (!part || part === 'hold') switch (wk) {
      case 'rest': arm(-1, -10, 1, -9); arm(-1, 10, 8, 8); break;   // one hand down, the other with a cigarette or a bottle
      case 'grab': arm(-1, -10, 13, -4, null, 8, -9); arm(-1, 10, 13, 4, null, 8, 9); break;
      case 'snap': arm(-1, -10, 14, 4, null, 9, -6); arm(-1, 10, 7, 1, null, 7, 9); break;
      case 'gouge': for (const s of [-1, 1]) { arm(-1, 10 * s, 14, 4 * s, null, 8, 10 * s); rect(15, 3 * s - 1, 3, 2, pal.skin); px(17, 2 * s, sh(pal.skin, -30)); } break;   // both thumbs
      case 'beg': for (const s of [-1, 1]) { arm(-1, 10 * s, 11, 9 * s, null, 5, 13 * s); for (const q of [-1, 0, 1]) px(13, 9 * s + q * 2, pal.skin); } break;   // both hands up, open
      case 'low': arm(-1, -10, 7, -2, null, 4, -9); arm(-1, 10, 7, 2, null, 4, 9); break;
      case 'plunge': arm(-1, -10, 12, -3, null, 7, -9); arm(-1, 10, 12, 3, null, 7, 9); break;
      case 'beltR': arm(-1, -10, 11, -3, null, 7, -9); arm(-1, 10, -1, 13); break;
      case 'balance': arm(-2, -10, 3, -17); arm(-2, 10, -3, 17); break;
      case 'choke': arm(-1, -10, 13, -8, null, 7, -11); arm(-1, 10, 13, 8, null, 7, 11); gp(12, -11, 3, 22, '#18181a'); hand(13, -8); hand(13, 8); break;
      case 'mouth': arm(-1, -10, 1, -9); arm(-1, 10, 10, 3, null, 7, 9); break;   // the same hand raised to the mouth
      case 'none': case 'tied': if (!tied) { arm(-1, -10, 8, -8); arm(-1, 10, 8, 8); } break;
      case 'claw': if (pal.mech === 'piston') { for (const s of [-1, 1]) { arm(-1, 10 * s, 9, 10 * s, '#4a3a2a'); gp(-3, 13 * s - 1, 9, 2, '#5a6266'); gp(6, 11 * s - 1, 7, 3, '#c0c8cc'); gp(12, 11 * s - 4, 6, 8, '#7e868a'); rect(17, 11 * s - 3, 1, 6, '#d8e0e4'); } break; }
        if (pal.mech === 'motor') { const cl = pal.claw; arm(-1, -10, 12, 5, cl, 9, -7); arm(-1, 10, 7, 9, cl); gp(5, 5, 7, 6, '#c86a1c'); gp(10, 6, 3, 4, '#3a4044'); for (let k = 0; k < 8; k++) rect(12 + k, 8 - (k < 4 ? 1 : 0), 1, k < 4 ? 4 : 2, k % 2 ? '#e0e8ec' : '#8a9296'); break; }   // a heavy workshop drill in both hands
        if (pal.mech === 'tank') { arm(-1, -10, 14, 4, pal.claw, 9, -7); arm(-1, 10, 8, 9, pal.claw); gp(7, 6, 13, 2, '#8a7a4a'); gp(19, 5, 3, 4, '#3a3230'); for (const [x, y, q] of [[22, 6, '#e8f8ff'], [23, 7, '#a8d8ff'], [24, 6, '#ffd060'], [25, 7, '#ff9a30'], [26, 6, '#ff7a18'], [27, 7, '#e8480c']]) px(x, y, q); break; }
        { const cl = pal.claw || pal.skin; arm(-1, -10, 8, -9, cl); arm(-1, 10, 8, 9, cl); for (const s of [-1, 1]) { rect(10, 9 * s - 1, 1, 3, '#5a6064'); for (const q of [-1, 1]) { px(11, 9 * s + q, '#c8d0d4'); px(12, 9 * s + q, '#eef2f4'); } } break; }   // blades on the knuckles
      case 'knife': oneHandArms(); knifeArt(px, kv, 14, 7); arm(-1, 10, 11, 8); break;
      case 'axe': oneHandArms(); limb(8, 8, 25, 7, 0.9, '#8a5a30'); blob(20, 1, 27, 8, (x, y) => x >= 20 + (y > 5 ? 2 : 0) && x <= 26 && y >= 1 && y <= 7, '#a8acb0'); px(26, 2, '#e8ecf0'); px(26, 3, '#e8ecf0'); arm(-1, 10, 11, 8); break;
      case 'shank': oneHandArms(); gp(12, 7, 3, 2, '#c8c0a0'); rect(15, 7, 5, 1, '#c8ccd0'); arm(-1, 10, 11, 8); break;
      case 'scalpel': oneHandArms(); gp(12, 7, 5, 2, '#8a9498'); rect(17, 7, 4, 1, '#f0f6f8'); px(17, 8, '#c8d2d6'); arm(-1, 10, 11, 8); break;
      case 'saw': oneHandArms(); gp(9, 6, 4, 4, '#4a3020'); rect(13, 4, 13, 1, '#9aa4a8'); rect(25, 4, 2, 6, '#9aa4a8'); rect(13, 9, 12, 1, '#d8e0e4'); for (let x = 13; x < 25; x += 2) px(x, 10, '#aab4b8'); px(19, 9, '#8a1010'); px(20, 10, '#8a1010'); arm(-1, 10, 11, 8); break;
      case 'shovel': limb(2, 10, 20, 7, 0.9, '#8a6238'); blob(18, 1, 28, 12, (x, y) => x >= 19 && x <= 27 && Math.abs(y - 6.5) <= 4.4 - Math.max(0, x - 24) * 0.9, '#596064'); rect(21, 6, 5, 1, '#8a9296'); arm(-1, -10, 14, 6, null, 8, -8); arm(-1, 10, 5, 10); break;
      case 'dart': pistolArms(); gp(9, py - 2, 14, 3, '#d8d8cc'); gp(12, py + 1, 7, 2, '#7a8488'); rect(23, py - 1, 2, 1, '#e84830'); break;
      case 'sprayer': limb(-6, 9, 8, 10, 0.9, '#2a3a22'); arm(-1, -10, 15, 5, pal.glove, 9, -7); gp(8, 6, 15, 2, '#8a9298'); gp(22, 5, 3, 4, '#4a5458'); px(25, 6, '#8ad040'); px(26, 7, '#c8ff70'); arm(-1, 10, 9, 9, pal.glove); break;
      case 'harpoon': gp(-4, gy - 1, 7, 3, '#1e2426'); gp(3, gy - 1, 15, 3, '#4a565a'); gp(5, gy + 2, 6, 2, '#c8a020'); rect(18, gy, 11, 1, '#d0d8dc'); px(27, gy - 1, '#d0d8dc'); px(27, gy + 1, '#d0d8dc'); px(26, gy - 2, '#a8b0b4'); px(26, gy + 2, '#a8b0b4'); rifleArms(5, 15); break;
      case 'crossbow': gp(-4, gy - 1, 22, 2, wood); limb(17, gy - 9, 19, gy, 0.8, '#2e2e30'); limb(19, gy, 17, gy + 9, 0.8, '#2e2e30'); rect(8, gy - 1, 13, 1, '#d8c8a0'); for (let k = 0; k < 8; k++) { px(9 + k, gy - 1 - k, '#8a8478'); px(9 + k, gy + 1 + k, '#8a8478'); } rifleArms(4, 13); break;
      case 'flare': pistolArms(); gp(11, py - 2, 8, 4, '#c85a20'); gp(19, py - 2, 2, 4, '#2a2a2a'); break;
      case 'pkm': gp(-7, gy - 1, 10, 4, wood); gp(3, gy - 2, 13, 4, steel); gp(6, gy + 2, 7, 5, '#3a4a30'); gp(16, gy - 1, 15, 2, '#1e1e22'); gp(29, gy - 2, 3, 3, '#2a2a2e'); px(26, gy + 2, '#5a5a60'); px(27, gy + 3, '#5a5a60'); rifleArms(4, 17); break;
      case 'wrench': oneHandArms(); gp(9, 7, 13, 2, '#8a9298'); blob(20, 4, 27, 11, (x, y) => Math.hypot(x - 23, y - 7.5) < 3.6 && !(x > 22 && Math.abs(y - 7.5) < 1.6), '#a8b0b6'); arm(-1, 10, 11, 8); break;
      case 'torch': limb(-6, 9, 7, 11, 0.8, '#a02018'); oneHandArms(); gp(9, 7, 11, 2, '#b8902c'); gp(19, 7, 3, 2, '#5a4a20'); for (const [x, y, q] of [[22, 7, '#e8f8ff'], [23, 7, '#a8e0ff'], [23, 8, '#a8e0ff'], [24, 7, '#5aa0ff'], [25, 8, '#ff9a30'], [26, 7, '#ff7a18']]) px(x, y, q); arm(-1, 10, 11, 8); break;
      case 'nailgun': pistolArms(); gp(10, py - 2, 10, 4, '#c8781c'); gp(20, py - 1, 4, 2, '#2a2a2e'); gp(12, py + 2, 8, 3, '#3a3e42'); px(14, py - 2, '#ffd080'); break;
      case 'pipe': oneHandArms(); gp(9, 7, 18, 3, '#8a8a80'); px(26, 8, '#5a5a54'); arm(-1, 10, 11, 8); break;
      case 'bat': oneHandArms(); limb(10, 8, 26, 7, 1.2, '#a07040'); limb(17, 7.5, 27, 7, 2, '#b88050'); arm(-1, 10, 11, 8); break;
      case 'baton': oneHandArms(); gp(8, 7, 16, 3, '#18181a'); gp(9, 10, 2, 2, '#18181a'); arm(-1, 10, 11, 8); break;
      case 'cleaver': oneHandArms(); gp(12, 7, 3, 2, '#4a3020'); blob(15, 4, 22, 10, (x, y) => x >= 15 && x <= 22 && y >= 4 && y <= 9, '#c0c0c8'); px(21, 8, '#8a1010'); px(20, 9, '#8a1010'); arm(-1, 10, 11, 8); break;
      case 'grenade': oneHandArms(); arm(-1, 10, 11, 8); blob(11, 6, 17, 11, ell(14, 8.5, 2.8, 2.3), '#3a5a2a'); px(13, 6, '#a0a0a0'); px(12, 6, '#a0a0a0'); break;
      case 'molotov': oneHandArms(); gp(13, 7, 7, 3, '#2e6a3a'); gp(20, 7.5, 2, 2, '#2e6a3a'); px(22, 8, '#d8c8a0'); px(23, 8, '#ff8a20'); px(24, 8, '#ffd040'); px(23, 7, '#ff6010'); arm(-1, 10, 13, 8); break;
      case 'pm': case 'pistol': pistolArms(); gp(12, py - 1, 8, 3, '#1e1e22'); px(19, py, '#0a0a0a'); px(14, py - 1, '#5a5a62'); break;
      case 'tt': pistolArms(); gp(12, py - 1, 10, 3, '#18181a'); for (let x = 13; x <= 15; x++) px(x, py, '#3a3a3e'); px(21, py, '#0a0a0a'); break;
      case 'aps2': for (const s of [-1, 1]) { arm(-1, 10 * s, 12, 6 * s, null, 7, 10 * s); const y = 6 * s - 1; gp(13, y, 11, 3, '#202024'); px(23, y + 1, '#0a0a0a'); px(14, y, '#5a5a62'); hand(12, 6 * s); } break;
      case 'aps': pistolArms(); gp(12, py - 1, 11, 3, '#202024'); gp(8, py + 2, 4, 2, '#5a3a20'); px(22, py, '#0a0a0a'); break;
      case 'ray': pistolArms(); gp(9, py - 1, 15, 2, '#5a6064'); for (const x of [13, 16, 19]) { gp(x, py - 3, 2, 6, '#b8682c'); px(x, py - 3, '#f0a868'); } gp(8, py + 1, 4, 3, '#4a3020'); px(11, py - 2, '#70ff90'); break;
      case 'zipgun': pistolArms(); gp(8, py + 1, 4, 3, '#6a4020'); gp(12, py - 1, 9, 2, '#7a7a70'); gp(15, py - 1, 2, 2, '#c8b060'); break;
      case 'shotgun': gp(0, gy - 1, 10, 4, wood); gp(10, gy - 2, 16, 2, '#2a2a2e'); gp(10, gy, 16, 2, '#34343a'); rifleArms(6, 16); break;
      case 'aksu': gp(-6, gy - 1, 10, 1, '#3a3a3e'); gp(-6, gy + 2, 10, 1, '#3a3a3e'); gp(-7, gy - 1, 2, 4, '#3a3a3e');
        gp(4, gy - 1, 10, 3, steel); blob(9, gy + 2, 14, gy + 7, (x, y) => y >= gy + 2 && y <= gy + 6 && x >= 9 + (y - gy - 2) * 0.4 && x <= 11.5 + (y - gy - 2) * 0.5, '#8a4422'); gp(14, gy - 1, 5, 3, plum); gp(19, gy - 1, 5, 3, '#303034'); rifleArms(6, 16); break;
      case 'ak': case 'ak47': gp(-5, gy - 1, 9, 3, wood); px(-5, gy + 2, sh(wood, -20)); gp(4, gy - 1, 12, 3, steel); px(6, gy - 1, '#5a5a60');
        blob(9, gy + 2, 15, gy + 8, (x, y) => y >= gy + 2 && y <= gy + 7 && x >= 9 + (y - gy - 2) * 0.6 && x <= 12 + (y - gy - 2) * 0.6, '#3a3a40');
        gp(16, gy - 1, 7, 3, wood); gp(16, gy - 2, 8, 1, '#2a2a2e'); gp(23, gy, 7, 1, '#1a1a1e'); px(28, gy - 1, '#1a1a1e'); rifleArms(6, 18); break;
      case 'ak74': gp(-5, gy - 1, 9, 3, plum); gp(4, gy - 1, 12, 3, steel); px(6, gy - 1, '#5a5a60');
        blob(9, gy + 2, 15, gy + 8, (x, y) => y >= gy + 2 && y <= gy + 7 && x >= 9 + (y - gy - 2) * 0.6 && x <= 12 + (y - gy - 2) * 0.6, '#9a4a1e');
        gp(16, gy - 1, 7, 3, plum); gp(16, gy - 2, 8, 1, '#2a2a2e'); gp(23, gy, 6, 1, '#1a1a1e'); gp(29, gy - 1, 3, 3, '#2a2a2e'); rifleArms(6, 18); break;
      case 'rifle': gp(-5, gy - 1, 28, 3, wood); gp(-5, gy - 1, 6, 4, wood); gp(23, gy, 9, 1, '#1e1e22'); gp(8, gy - 1, 7, 2, '#2a2a2e'); px(10, gy + 2, '#2a2a2e'); px(10, gy + 3, '#3a3a40'); rifleArms(5, 17); break;
      default: arm(-1, -10, 8, -8); arm(-1, 10, 8, 8);
    }
    if (!part || part === 'head') head(2, 0);
  }
  if (pal.dirt) {   // oil and soot, never washed off
    const img = g.getImageData(0, 0, 64, 64).data, r = mkRng(key.length * 77 + pal.id.charCodeAt(pal.id.length - 1) * 13); for (let k = 0; k < 34; k++) { const x = 14 + (r() * 34 | 0), y = 14 + (r() * 36 | 0); for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) if (img[((y + b) * 64 + x + a) * 4 + 3] > 0) { g.fillStyle = k % 3 ? 'rgba(14,12,12,0.42)' : 'rgba(60,34,18,0.4)'; g.fillRect(x + a, y + b, 1, 1); } }
  }
  if (pal.char) {   // burnt: the same man with the same kit, black and brown
    const id = g.getImageData(0, 0, 64, 64), d = id.data, r = mkRng(key.length * 53 + 7);
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) * (0.26 + r() * 0.16), h = r() < 0.02 ? 60 : 0; d[i] = l + d[i] * 0.1 + 14 + h; d[i + 1] = l * 0.86 + d[i + 1] * 0.08 + 9 + h * 0.3; d[i + 2] = l * 0.78 + d[i + 2] * 0.07 + 7; }
    g.putImageData(id, 0, 0);
  }
  // blood soaking into clothes and hands; oil too, where there is an engine
  if (bl > 0) {
    const img = g.getImageData(0, 0, 64, 64).data, r = mkRng(bl * 7717 + key.length * 131);
    const op = (x, y) => x >= 0 && y >= 0 && x < 64 && y < 64 && img[(y * 64 + x) * 4 + 3] > 0;
    for (let k = 0; k < bl * 7; k++) {
      const x = 32 + Math.round((r() - 0.5) * (dead ? 44 : 30)), y = 32 + Math.round((r() - 0.5) * (dead ? 22 : 28)), rad = 0.6 + r() * (0.8 + bl * 0.3), col = pal.oil && k % 2 ? OILC[k % 3] : BLOODC[(r() * BLOODC.length) | 0];
      if (dead && x > 42 && Math.abs(y - 32) < 7 && k % 4) continue;   // the face stays readable
      for (let yy = -3; yy <= 3; yy++) for (let xx = -3; xx <= 3; xx++) if (xx * xx + yy * yy <= rad * rad && op(x + xx, y + yy)) { g.fillStyle = col; g.fillRect(x + xx, y + yy, 1, 1); }
      if (r() < 0.4) for (let d = 1; d < 4; d++) if (op(x + d, y + d)) { g.fillStyle = col; g.fillRect(x + d, y + d, 1, 1); }   // drip
    }
  }
  if (wb > 0 && !dead) soakPx(g, 64, 64, O + 9, 15, wb, WEAP[wk] && WEAP[wk].melee, wk.length + 3);
  // crisp dark outline around the whole figure
  const id = g.getImageData(0, 0, 64, 64), d = id.data, a = new Uint8Array(64 * 64);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 0 ? 1 : 0;
  if (part) {   // a part has its outline on a picture of its own, drawn below all the parts
    const o = c.sil = document.createElement('canvas'); o.width = o.height = 64; const q = o.getContext('2d'); q.fillStyle = '#0a0709';
    for (let y = 1; y < 63; y++) for (let x = 1; x < 63; x++) { const i = y * 64 + x; if (a[i] || a[i - 1] || a[i + 1] || a[i - 64] || a[i + 64]) q.fillRect(x, y, 1, 1); }
    return (spriteCache[key] = c);
  }
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const i = y * 64 + x; if (a[i]) continue;
    if ((x > 0 && a[i - 1]) || (x < 63 && a[i + 1]) || (y > 0 && a[i - 64]) || (y < 63 && a[i + 64])) { d[i * 4] = 10; d[i * 4 + 1] = 7; d[i * 4 + 2] = 9; d[i * 4 + 3] = 225; }
  }
  g.putImageData(id, 0, 0);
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
  } else if (kind === 'rat') {
    c.width = 12; c.height = 6;
    R(3, 1, 6, 4, '#17120f'); R(4, 1, 5, 4, '#6e6054'); R(4, 2, 6, 2, '#8c7c6c'); R(9, 2, 2, 2, '#6e6054'); R(11, 2, 1, 1, '#d09490'); R(8, 1, 1, 1, '#8a6460'); R(8, 4, 1, 1, '#8a6460'); R(10, 2, 1, 1, '#0c0a0a'); R(1, 3, 3, 1, '#9a6c68'); R(0, 2, 1, 1, '#9a6c68');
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
const PAUSE_ALL = [
  ['RESUME', () => setPause(false)],
  ['SKIP INTRO', () => { setPause(false); wakeUp(); }, () => L.street],
  ['SKIP WALK', () => { setPause(false); if (phase === 'play') transition(() => loadSection(levelIdx, 0, { weapon: 'knife', ammo: 0 })); }, () => L.walk],
  ['RESTART', () => { setPause(false); restart(); }],
  [() => tr('MUSIC: ') + tr(AudioSys.musicOn ? 'ON' : 'OFF'), () => AudioSys.toggleMusic()],
  ['MAIN MENU', () => { setPause(false); toTitle(); }],
];
const pauseItems = () => PAUSE_ALL.filter(q => !q[2] || q[2]());
function setPause(on) {
  if (on && (phase === 'title' || phase === 'trans')) return;
  paused = on; pauseSel = 0;
  for (const k in keys) keys[k] = false; mouse.down = false; clickQ = rightQ = swapQ = bashQ = false;
}
const inBox = (b, pad = 0) => mouse.x >= b.x - pad && mouse.x <= b.x + b.w + pad && mouse.y >= b.y && mouse.y < b.y + b.h;
const pauseBox = i => ({ x: W / 2 - 50, y: 80 + i * 14, w: 100, h: 14 });
const pauseHit = () => pauseItems().findIndex((_, i) => inBox(pauseBox(i)));
function toTitle() { phase = 'title'; hideMsg(); bannerT = 0; openMenu('main'); }
function pointAt(e) {
  const r = cvs.getBoundingClientRect();
  mouse.x = clamp((e.clientX - r.left) / r.width * W, 0, W - 1);
  mouse.y = clamp((e.clientY - r.top) / r.height * H, 0, H - 1);
}

addEventListener('keydown', e => {
  if (phase === 'title') { if (!e.repeat) titleKey(e); return; }
  if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) setPause(!paused); return; }
  if (paused) {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') { pauseSel = (pauseSel + pauseItems().length - 1) % pauseItems().length; }
    if (e.code === 'KeyS' || e.code === 'ArrowDown') { pauseSel = (pauseSel + 1) % pauseItems().length; }
    if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); pauseItems()[pauseSel][1](); }
    return;
  }
  keys[e.code] = true;
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'KeyR' && (phase === 'dead' || phase === 'end')) restart();   // never while he is alive: that is in the Esc menu
  if (e.code === 'KeyM') AudioSys.toggleMusic();
  if (e.code === 'KeyE') swapQ = true;
  if (e.code === 'KeyF') bashQ = true;
  if ((e.code === 'Space' || e.code === 'Enter') && player && (player.tied || scene)) clickQ = true;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('mousemove', e => {
  pointAt(e);
  if (paused) { const i = pauseHit(); if (i >= 0) pauseSel = i; }
  else if (phase === 'title') { const i = menuHit(); if (i >= 0) menuSel = i; }
});
addEventListener('mousedown', e => {
  AudioSys.init(); pointAt(e);
  if (paused) { const i = pauseHit(); if (i >= 0 && e.button === 0) pauseItems()[i][1](); return; }
  if (phase === 'title') { if (e.button === 0) titleClick(); return; }
  if (e.button === 0) { mouse.down = true; clickQ = true; }
  if (e.button === 2) rightQ = true;
});
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; if (phase === 'play' && !paused) setPause(true); });

// ---------------------------------------------------------------- save (localStorage)
const SAVE_KEY = 'podezd.save.v1';
let saveOn = false;
// version 2: the hospital begins in psychiatry and has ten parts; version 3: nine again, the admission (part 3) is gone.
// Older saves are moved part by part; who stood in the admission goes on in the wards
const IV_NOW = [2, 3, 4, 0, 5, 6, 7, 8, 9], IV_NINE = [0, 1, 2, 2, 3, 4, 5, 6, 7, 8];
function moveHospital(sv, to) {
  if (sv.load) { const load = {}; for (const k of Object.keys(sv.load).sort()) load[k.startsWith('5-') ? '5-' + to[+k.slice(2)] : k] = sv.load[k]; sv.load = load; }
  if (sv.open && sv.open[5]) { let b = 0; to.forEach((n, i) => { if (sv.open[5] >> i & 1) b |= 1 << n; }); sv.open[5] = b; }
  if (sv.li === 5) sv.si = to[sv.si] || 0;
}
function freshSave(sv) {
  if (!sv || sv.v >= 3) return sv;
  if (!(sv.v >= 2)) { moveHospital(sv, IV_NOW); if (sv.open && sv.open[5]) sv.open[5] |= 3; }
  moveHospital(sv, IV_NINE); sv.v = 3; return sv;
}
function readSave() { try { return freshSave(JSON.parse(localStorage.getItem(SAVE_KEY))) || null; } catch (e) { return null; } }
// open[li]: one bit per part the player has walked into; load: what he carried when he got there
const opened = (sv, li) => {
  // whoever had already reached the mother motor finds the hospital open
  if (sv && sv.open) return (sv.open[li] || 0) | (li === 0 || (li === 5 && (sv.open[4] || 0) >> 8 & 1) ? 1 : 0);
  const top = sv ? Math.max(sv.unlocked || 0, sv.li) : 0;   // saves from before the level select: everything up to the furthest point
  return li < top ? (1 << LEVELS[li].sections) - 1 : li > top ? 0 : (2 << (sv && sv.li === top ? sv.si : 0)) - 1;
};
const isOpen = (sv, li, si) => !!(opened(sv, li) >> si & 1);
function writeSave(li, si, carry) {
  try {
    const old = readSave(), open = LEVELS.map((_, i) => opened(old, i)), kit = { weapon: carry.weapon || 'knife', ammo: carry.ammo || 0, shield: !!carry.shield, vgun: carry.vgun, vammo: carry.vammo }; open[li] |= 1 << si;
    localStorage.setItem(SAVE_KEY, JSON.stringify(Object.assign({ v: 3, li, si, open, chief, load: Object.assign({}, old && old.load, { [li + '-' + si]: kit }) }, kit)));
  } catch (e) { /* private mode etc. */ }
}
const labels = {};
const sectionLabel = (li, si) => labels[li + '-' + si] || (labels[li + '-' + si] = li === 0 ? `${9 - si}. sprat` : LEVELS[li].build(si).label);
// ---- title: the main list and the level select. Everything is laid out in game pixels and hit-tested there
let resetArmed = false, menuPage = 'main', menuSel = 0, menuItems = [];
const CELL = { x: 60, y: 31, dx: 25, dy: 19, w: 22, h: 9 };
const cellIdx = (li, si) => menuItems.findIndex(q => q.li === li && q.si === si);
function openMenu(page) {
  const sv = readSave(), it = menuItems = []; menuPage = page; menuSel = 0;
  if (page === 'levels') {
    LEVELS.forEach((_, li) => { for (let si = 0; si < LEVELS[li].sections; si++) it.push({ x: CELL.x + si * CELL.dx, y: CELL.y + li * CELL.dy, w: CELL.w, h: CELL.h, li, si, open: isOpen(sv, li, si), go: 'S' }); });
    it.push({ x: W / 2 - 30, y: 167, w: 60, h: 11, t: tr('BACK'), go: 'B' });
    if (sv) menuSel = Math.max(0, cellIdx(sv.li, sv.si));
    return;
  }
  const add = (t, go, c) => { const w = PX.width(t) + 16; it.push({ x: (W - w) / 2, y: 117 + it.length * 12, w, h: 12, t, go, c }); };
  if (sv && (sv.li > 0 || sv.si > 0)) add(`${tr('CONTINUE')} · ${tr(LEVELS[sv.li].name)} · ${tr(sectionLabel(sv.li, sv.si))}`, 'C', '#ff4050');
  add(tr('NEW GAME'), 'N'); add(tr('SELECT LEVEL'), 'L'); add(tr('HARD MODE: ') + tr(hard ? 'YES' : 'NO'), 'H', hard ? '#ff4050' : '#ffd860');
  if (sv) add(tr(resetArmed ? 'RESET PROGRESS? AGAIN TO CONFIRM' : 'RESET PROGRESS'), 'R', resetArmed ? '#ff4050' : '#6e6670');
  // the languages stand in one line above the logo, each under its own name
  const ws = LANG.list.map(q => PX.width(q[1]) + 16); let lx = Math.round((W - ws.reduce((a, b) => a + b, 0)) / 2);
  LANG.list.forEach(([id, t], i) => { it.push({ x: lx, y: 1, w: ws[i], h: 11, t, go: 'T', id, c: id === LANG.cur ? '#ffd860' : '#8a8088' }); lx += ws[i]; });
}
const menuHit = () => menuItems.findIndex(b => inBox(b, 2));
function menuGo(b) {
  if (!b) return;
  if (b.go !== 'R') resetArmed = false;
  if (b.go === 'R') {
    if (!resetArmed) { resetArmed = true; openMenu('main'); menuSel = menuItems.findIndex(q => q.go === 'R'); return; }
    try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
    resetArmed = false; openMenu('main');
  } else if (b.go === 'H') { setHard(!hard); openMenu('main'); menuSel = menuItems.findIndex(q => q.go === 'H'); }
  else if (b.go === 'T') { LANG.set(b.id); openMenu('main'); menuSel = menuItems.findIndex(q => q.id === b.id); }
  else if (b.go === 'L') openMenu('levels');
  else if (b.go === 'B') { openMenu('main'); menuSel = menuItems.findIndex(q => q.go === 'L'); }
  else if (b.go === 'S') { if (b.open) startGame(b.li, b.si); else AudioSys.sfx('click'); }
  else if (b.go === 'C') { const sv = readSave(); if (sv) startGame(sv.li, sv.si); }
  else startGame(0, 0, true);
}
function titleKey(e) {
  const c = e.code, dx = c === 'KeyD' || c === 'ArrowRight' ? 1 : c === 'KeyA' || c === 'ArrowLeft' ? -1 : 0, dy = c === 'KeyS' || c === 'ArrowDown' ? 1 : c === 'KeyW' || c === 'ArrowUp' ? -1 : 0, n = menuItems.length;
  if (c === 'Tab') { e.preventDefault(); menuSel = (menuSel + 1) % n; }
  else if (dx || dy) {
    e.preventDefault();
    if (menuPage === 'main') menuSel = (menuSel + (dx || dy) + n) % n;
    else { const rows = LEVELS.length, cur = menuItems[menuSel], on = cur.go === 'S', N = on ? LEVELS[cur.li].sections : 9; let r = on ? cur.li : rows, k = on ? (cur.si + dx + N) % N : menuCol; r = (r + dy + rows + 1) % (rows + 1); menuCol = k; menuSel = r === rows ? n - 1 : cellIdx(r, Math.min(k, LEVELS[r].sections - 1)); }
  } else if (c === 'Enter' || c === 'Space') { e.preventDefault(); AudioSys.init(); menuGo(menuItems[menuSel]); }
  else if (c === 'Escape' && menuPage === 'levels') menuGo({ go: 'B' });
  else if (menuPage === 'main' && c === 'KeyN') { AudioSys.init(); menuGo({ go: 'N' }); }
  else if (menuPage === 'main' && c === 'KeyC' && readSave()) { AudioSys.init(); menuGo({ go: 'C' }); }
}
let menuCol = 0;
function titleClick() {
  const i = menuHit(); if (i >= 0) { menuSel = i; menuGo(menuItems[i]); return; }
  if (menuPage === 'main' && !readSave()) startGame(0, 0, true);   // first time ever: click anywhere starts
}
function startGame(li, si, fresh) {
  if (fresh) { chief = null; AudioSys.startMusic(); score = 0; saveOn = true; tiedDone = false; loadSection(0, -1, { weapon: 'knife', ammo: 0 }); return; }
  const sv = readSave(), kit = !fresh && sv ? (sv.load && sv.load[li + '-' + si]) || (sv.li === li && sv.si === si ? sv : null) : null;
  AudioSys.startMusic(); chief = sv && sv.chief || null;
  score = 0; saveOn = true; tiedDone = si > 0 || li !== 0 && li !== 5;
  loadSection(li, si, kit ? { weapon: kit.weapon, ammo: kit.ammo, shield: kit.shield, vgun: kit.vgun, vammo: kit.vammo } : { weapon: 'knife', ammo: 0 });
}
function restart() {
  if (phase === 'title' || phase === 'trans') return;
  if (phase === 'end') { score = 0; tiedDone = false; loadSection(0, 0, { weapon: 'knife', ammo: 0 }); return; }
  score = sectionStart.score; loadSection(levelIdx, sectionIdx, sectionStart);
}
function transition(fn) { if (phase === 'trans') return; phase = 'trans'; phaseTimer = 0; pending = fn; }

// ---------------------------------------------------------------- physics helpers
function hitsWall(x, y, r, edge) {   // edge: the hero on the train roof, nothing holds him at the side
  const open = (tx, ty) => edge && (map[ty] || [])[tx] === 'W';
  if (solidAt(x, y) && !open(Math.floor(x / T), Math.floor(y / T))) return true;   // nobody's middle gets into a blocked tile, so gaps between things stay closed
  const x0 = Math.floor((x - r) / T), x1 = Math.floor((x + r) / T), y0 = Math.floor((y - r) / T), y1 = Math.floor((y + r) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!solid(tx, ty) || open(tx, ty)) continue;
    const k = tx < 0 || ty < 0 || tx >= mw || ty >= mh || map[ty][tx] === '#' ? -1 : (tx + ty * mw) * 4, m = o => k < 0 ? 0 : propIn[k + o];
    const nx = clamp(x, tx * T + m(0), tx * T + T - m(2)), ny = clamp(y, ty * T + m(1), ty * T + T - m(3));
    if ((x - nx) ** 2 + (y - ny) ** 2 < r * r) return true;
  }
  return false;
}
function moveActor(a, dx, dy) {
  if (a.act && hitsWall(a.x, a.y, a.r)) { a.x += dx; a.y += dy; return; }   // getting up off a toilet / chair
  const gk = a.aqua || a.leap ? 1 : GROUND_K[groundAt(a.x, a.y)]; if (gk) { dx *= gk; dy *= gk; } if (fumes.length && inFumes(a)) { dx *= 0.5; dy *= 0.5; }
  const guard = a !== player && fires.length > 0, edge = a === player && !!L.ledge;
  if (dx) { const d0 = guard ? fireDanger(a.x, a.y) : 0; a.x += dx; if (hitsWall(a.x, a.y, a.r, edge) || (guard && fireDanger(a.x, a.y) > d0 + 1e-3)) a.x -= dx; }
  if (dy) { const d0 = guard ? fireDanger(a.x, a.y) : 0; a.y += dy; if (hitsWall(a.x, a.y, a.r, edge) || (guard && fireDanger(a.x, a.y) > d0 + 1e-3)) a.y -= dy; }
}
// a lying body is 24 px long: how much of it would be inside a wall (counts a lot) or under furniture (counts little)
const LYING = [[-12, -4], [-12, 4], [-8, 0], [-4, -5], [-4, 5], [3, -8], [3, 0], [8, 7], [7, -4], [13, 0], [11, -3], [11, 4]], LYING_DOG = [[-7, 0], [-3, 3], [-3, -3], [4, 3], [4, -3], [8, 0]], LYING_HEAD = [[3, 0], [-3, 0], [0, 3], [0, -3]];
function bodyIn(o, x, y, ang) {
  const c = Math.cos(ang), s = Math.sin(ang), k = o.scale || 1; let n = 0;
  for (const [a, b] of o.head ? LYING_HEAD : o.dog || o.animal ? LYING_DOG : LYING) {
    const X = x + (a * c - b * s) * k, Y = y + (a * s + b * c) * k, tx = Math.floor(X / T), ty = Math.floor(Y / T);
    if (isWall(tx, ty)) n += 4;
    else if (solid(tx, ty)) { const q = (tx + ty * mw) * 4, u = X - tx * T, v = Y - ty * T; if (u >= propIn[q] && u <= T - propIn[q + 2] && v >= propIn[q + 1] && v <= T - propIn[q + 3]) n++; }
  }
  return n;
}
// moves and turns a body that has just fallen so that it lies on the floor, not in the wall
function layDown(o, r = 0) {
  if (o.hydra || o.big || o.boss) return;
  let best = bodyIn(o, o.x, o.y, o.ang) * 6; if (!best) return;
  const x0 = o.x, y0 = o.y, a0 = o.ang; let bx = x0, by = y0, ba = a0;
  for (let d = 0; d <= 14; d += 2) for (let k = 0; k < (d ? 12 : 1); k++) {
    const x = x0 + Math.cos(k * TAU / 12) * d, y = y0 + Math.sin(k * TAU / 12) * d;
    if (d * 0.5 >= best || (r ? hitsWall(x, y, r) : solidAt(x, y)) || d > 3 && !los(x0, y0, x, y)) continue;
    for (let j = 0; j < 16; j++) {
      const da = (j & 1 ? -1 : 1) * ((j + 1) >> 1) * Math.PI / 8, base = d * 0.5 + Math.abs(da) * 1.5; if (base >= best) continue;
      const v = base + bodyIn(o, x, y, a0 + da) * 6; if (v < best) { best = v; bx = x; by = y; ba = a0 + da; }
    }
  }
  o.x = bx; o.y = by; o.ang = ba;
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
    if (!o.alive || o === e || o === tg || !mates(o, e)) continue;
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
  return dist(ox, oy, a.x, a.y) > s * 0.4 * (GROUND_K[groundAt(ox, oy)] || 1);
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
    const sc = v + ((nx * 7 + ny * 13 + (e.pid || 0)) % 5) * 2 + (dx && dy ? 3 : 0);
    if (sc < bv) { bv = sc; best = [nx, ny]; }
  }
  if (best) {
    const cx = best[0] * T + T / 2, cy = best[1] * T + T / 2;
    e.ang = turnTo(e.ang, Math.atan2(cy - e.y, cx - e.x), 0.3);
    stepToward(e, cx, cy, s);
  }
}
const startGrace = () => L.riot ? 3 : 1.2;   // a moment to look around; longer where everybody is already fighting
function makeNoise(x, y, r) {
  if (L.riot && phaseTimer < 3) return;
  for (const e of enemies) if (e.alive && e.state === 'idle' && dist(x, y, e.x, e.y) < (hidden(e) ? r * 0.3 : HEAR[e.kind] && r < 150 ? r * 2 : r)) e.state = 'hunt';
}
// violence nearby: people drop what they're doing and run (a few freeze behind their counters)
function scare(x, y, r) {
  let moo = false;
  for (const n of npcs) {
    if (!n.alive || n.vip || n.caged || dist(x, y, n.x, n.y) > r) continue;
    if (n.role === 'cast') continue; if (n.role === 'act' || n.role === 'sitter' || n.role === 'idle' || n.role === 'sleep') { n.role = 'wander'; n.wr = 4 * T; }
    if (n.human && n.role === 'seller' && n.state !== 'flee' && Math.random() < 0.25) { n.state = 'cower'; n.t = rand(4, 8); }
    else { n.state = 'flee'; n.fx = x; n.fy = y; n.t = n.human ? rand(4.5, 8) : rand(2, 4); if (n.role === 'seller') n.role = 'wander'; }
    if (n.kind === 'cow') moo = true;
  }
  if (moo) AudioSys.sfx('moo');
}

// ---------------------------------------------------------------- combat
function fireBullet(a, ang, isPlayer, w, atk, shot, wname) {
  const sp = isPlayer ? w.speed : Math.min(w.speed * 0.56, 420) * ez(1, 0.85);
  const x = a.x + Math.cos(ang) * 6, y = a.y + Math.sin(ang) * 6;
  bullets.push({ x, y, px: x, py: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, isPlayer, shooter: a, life: w.life * (isPlayer ? 1 : 1.6), col: w.col, pen: w.pen || 0, atk, shot, pierce: w.pierce ? new Set() : null, flare: !!w.flare, w: wname || 'pm' });
}
function shoot(a, wname, ang, isPlayer) {
  const w = WEAP[wname], atk = isPlayer ? { n: 0 } : null, shot = {};
  for (let k = 0; k < w.pellets; k++) fireBullet(a, ang + rand(-1, 1) * (w.spread + (isPlayer ? 0 : ez(0.04, 0.09))), isPlayer, w, atk, shot, wname);
  if (!w.silent) particles.push({ x: a.x, y: a.y, vx: Math.cos(ang + 1.6) * rand(40, 70), vy: Math.sin(ang + 1.6) * rand(40, 70), life: rand(0.15, 0.3), col: wname === 'shotgun' ? '#c03020' : '#d4a640', decal: true, size: 1 });
  if (!w.silent) tempLights.push({ x: a.x + Math.cos(ang) * 10, y: a.y + Math.sin(ang) * 10, r: wname === 'shotgun' ? 90 : 70, i: 1, ttl: 0.06 });
  if (!w.silent) a.flash = 0.05;
  AudioSys.sfx(w.snd, !isPlayer);
  makeNoise(a.x, a.y, w.noise); scare(a.x, a.y, w.noise < 100 ? 60 : 220); if (a.faction === 'band') startWar(a.x, a.y, w.noise);
  if (isPlayer) shake = Math.max(shake, w.kick || 2.5);
}
function throwObj(a, type, tx, ty, isPlayer) {
  const an = Math.atan2(ty - a.y, tx - a.x), d = clamp(dist(a.x, a.y, tx, ty), 20, 160);
  const x = a.x + Math.cos(an) * 6, y = a.y + Math.sin(an) * 6;
  if (type === 'grenade') { const v = d * 3; throws.push({ type, x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, fuse: 1.3, isPlayer, rot: 0 }); }
  else throws.push({ type, x, y, vx: Math.cos(an) * 230, vy: Math.sin(an) * 230, t: d / 230, isPlayer, rot: 0 });
  AudioSys.sfx('swing'); if (a.faction === 'band') startWar(a.x, a.y, 260);
}
// Enemies count their rounds: a shot is a round less, an empty magazine means standing there changing it, the new one is full.
// The hero only ever gets the weapon with what is left in it, never the spare magazines.
// People on state supply (police, OMON, forest police, guards, the navy crew) mostly start with a full magazine, bandits with what they found.
const STATE = new Set(['cop', 'omon', 'sumar', 'cuvar', 'stitar', 'mornar', 'ronilac', 'vohra', 'obezb', 'transpol', 'padobranac', 'vojnik', 'oficir']);
const loaded = (kind, w) => !STATE.has(kind) ? randi(w.drop[0], w.drop[1]) : Math.random() < 0.65 ? w.mag : randi(Math.ceil(w.mag * 0.6), w.mag);
const RELOAD = { pm: 1.5, tt: 1.5, aps: 1.7, zipgun: 1.4, shotgun: 1.9, aksu: 2, ak47: 2.3, ak74: 2.2, rifle: 2.5, ray: 1.8, harpoon: 2.2, crossbow: 2, flare: 1.6, pkm: 3.8, nailgun: 2.1, dart: 1.8 };
function startReload(e) { e.reload = e.reloadT = (RELOAD[e.weapon] || 2) * (e.dual ? 1.5 : 1); e.burst = 0; AudioSys.sfx('click'); if (/^(pm|tt|aps|aksu|ak47|ak74|pkm)$/.test(e.weapon)) particles.push({ x: e.x, y: e.y, vx: rand(-25, 25), vy: rand(-25, 25), life: 0.25, col: '#1c1c20', decal: true, size: 2 }); }
function reloading(e, dt, tg, d) {   // backs away from the target meanwhile; true while busy
  if (!(e.reload > 0)) return false;
  e.reload -= dt;
  if (e.reload <= 0) { e.ammo = WEAP[e.weapon].mag * (e.dual ? 2 : 1); e.cd = Math.max(e.cd, 0.25); AudioSys.sfx('click'); return false; }
  if (e.state === 'alert' && tg) { const a = Math.atan2(tg.y - e.y, tg.x - e.x); e.ang = turnTo(e.ang, a, dt * 6); if (d < 120) { if (tryMove(e, a + Math.PI + 0.5 * e.flank, 48 * dt)) e.walk += 48 * dt * 0.16; else e.flank = -e.flank; } }
  return true;
}
function dropWeapon(e, ang) {
  e.reload = 0;
  if (!e.weapon) return;
  if (e.weapon === 'claw') { if (e.alive) e.stun = 0.6; return; }
  const w = WEAP[e.weapon];
  const ammo = w.drop ? (w.throwable ? Math.max(1, e.ammo) : Math.max(0, e.ammo)) : 0;
  const two = e.dual && e.weapon === 'aps'; e.dual = false;
  const it = mkItem(e.weapon, e.x, e.y, two ? Math.ceil(ammo / 2) : ammo); it.wb = e.wb || 0; it.kv = e.kv; e.wb = 0;
  const s = rand(40, 90), a = ang + rand(-0.8, 0.8);
  it.vx = Math.cos(a) * s; it.vy = Math.sin(a) * s; it.spin = rand(-12, 12);
  items.push(it); if (two) { const q = mkItem('aps', e.x, e.y, ammo >> 1); q.wb = it.wb; q.vx = -it.vx; q.vy = it.vy * 0.6; q.spin = -it.spin; items.push(q); } e.weapon = null;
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
const BLOODSET = new Set([C.blood, C.blood2, '#b01414', '#5a0606', '#6e0a0a', '#7a0c0c', '#a01818', '#4a0606']);
// walking through blood leaves fading red footprints for a while
function trackFeet(a) {
  if (!bloodMap) return;
  const i = (a.x >> 2) + (a.y >> 2) * bmw;
  if (bloodMap[i] > 2) a.bloody = 18;
  const st = Math.floor(a.walk / (Math.PI / 2));
  if (a.lastStep === undefined) { a.lastStep = st; a.fpx = a.x; a.fpy = a.y; return; }
  if (st === a.lastStep) return;
  a.lastStep = st;
  const dir = Math.atan2(a.y - a.fpy, a.x - a.fpx); a.fpx = a.x; a.fpy = a.y;
  if (dctx && (L.snow || onRoof()) && '*o'.includes(groundAt(a.x, a.y))) { const q = (st & 1) ? 2 : -2; dctx.fillStyle = groundAt(a.x, a.y) === '*' ? 'rgba(92,104,128,0.6)' : 'rgba(92,100,118,0.35)'; dctx.fillRect(Math.round(a.x - Math.sin(dir) * q) - 1, Math.round(a.y + Math.cos(dir) * q) - 1, 2, 2); }
  if (!(a.bloody > 0) || !dctx) return;
  const side = (st & 1) ? 1.6 : -1.6, fx = a.x - Math.sin(dir) * side, fy = a.y + Math.cos(dir) * side;
  if (isWall(Math.floor(fx / T), Math.floor(fy / T))) return;
  dctx.save(); dctx.translate(fx, fy); dctx.rotate(dir);
  dctx.fillStyle = `rgba(110,6,6,${(0.35 + 0.55 * a.bloody / 18).toFixed(2)})`;
  dctx.fillRect(-2, -1, 3, 2); dctx.fillRect(1.5, -0.8, 1.5, 1.6);
  dctx.restore();
  a.bloody--;
}
// a stain or a scrap painted on the floor while playing: whatever would lie on a wall is cut off
function wallClip(g, x, y, R) {   // true: a wall is near, the clip is set and g has to be restored
  const x0 = Math.floor((x - R) / T), x1 = Math.floor((x + R) / T), y0 = Math.floor((y - R) / T), y1 = Math.floor((y + R) / T); let any = false;
  for (let j = y0; j <= y1 && !any; j++) for (let i = x0; i <= x1; i++) if (isWall(i, j)) { any = true; break; } if (!any) return false;
  g.save(); g.beginPath(); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (!isWall(i, j)) g.rect(i * T, j * T, T, T); g.clip(); return true;
}
function stain(type, x, y) { const cut = wallClip(dctx, x, y, 22); DECOR[type](dctx, x, y, mkRng(Math.random() * 1e9 | 0), (a, b) => !isWall(Math.floor(a / T), Math.floor(b / T))); if (cut) dctx.restore(); }
function dpx(x, y, col, size) {
  if (isWall(Math.floor(x / T), Math.floor(y / T))) return;
  if (bloodMap && BLOODSET.has(col)) { const i = (x >> 2) + (y >> 2) * bmw; if (i >= 0 && i < bloodMap.length && bloodMap[i] < 255) bloodMap[i]++; }
  dctx.fillStyle = col; dctx.fillRect(Math.floor(x), Math.floor(y), size, size);
}
// ---------------------------------------------------------------- props react to bullets & blasts
const PROP_FX = {
  toilet: 'water', sink: 'water', tub: 'water', trough: 'water', aquarium: 'tank', milk: 'milk',
  bags: 'garbage', chute: 'garbage', mailbox: 'paper', tv: 'elec', tvpile: 'elec', radio: 'elec', elec: 'elec', ufopart: 'elec',
  fridge: 'metal', stove: 'metal', bike: 'metal', scrap: 'metal', container: 'metal', gatepost: 'metal', cart: 'metal', lift: 'metal', liftopen: 'metal',
  booth: 'glassbox', sofa: 'stuffing', bed: 'feathers', wardrobe: 'wood', table: 'wood', counter: 'wood', bench: 'wood', fence: 'wood',
  plant: 'plant', crate: 'produce', sack: 'grain', hay: 'straw', cage: 'cage', carcass: 'meat', butcher: 'meat', tyre: 'rubber',
  tent: 'stuffing', bunk: 'stuffing', log: 'wood', stump: 'wood', boat: 'wood', tree: 'wood', birch: 'wood', boulder: 'rock', campfire: 'embers', crane: 'metal', torpedo: 'metal', console: 'elec', washer: 'water', stall: 'rock', showerpost: 'water', boiler: 'embers', panel: 'panel', pump: 'pump', netfence: 'metal', tower: 'wood', steeltable: 'metal', sub: 'metal', reactor: 'metal',
  barrel: 'oil', barrelfire: 'embers', crystal: 'crystal', meteor: 'rock', rubble: 'rock', alienjar: 'slime', alienbody: 'slime',
  raketa: 'doom', lathe: 'metal', millstand: 'metal', engine: 'oil', testmotor: 'oil', workbench: 'wood', locker: 'metal', toolcart: 'metal', column: 'metal', gasbarrel: 'gas', fueltank: 'metal', acidvat: 'slime', ladle: 'embers', furnace: 'embers', mold: 'embers', pipestack: 'metal', cablereel: 'wood', honor: 'wood', embrion: 'slime', feeder: 'pump', pressframe: 'metal', majka: 'mother',
  hbed: 'feathers', gurney: 'metal', ivstand: 'water', optable: 'metal', traytable: 'metal', medcab: 'glassbox', anest: 'elec', wheelchair: 'metal', screen: 'stuffing', desk: 'wood', bookcase: 'paper', xray: 'elec', labbench: 'glassbox', centrifuge: 'metal', specimen: 'slime', glasswall: 'glassbox', morgue: 'metal', oxy: 'gas', ambulance: 'metal',
  berth: 'stuffing', sideberth: 'stuffing', teatable: 'wood', titan: 'embers', seat: 'stuffing', luggage: 'paper', mailcage: 'paper', ventbox: 'metal', airunit: 'metal', ziguli: 'metal', timber: 'wood', hvcab: 'elec', fanunit: 'metal', driverdesk: 'elec', kiosk: 'glassbox', platlamp: 'metal',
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
      const px = ox + Math.cos(a) * d, py = oy + Math.sin(a) * d; if (!isWall(Math.floor(px / T), Math.floor(py / T)) && !propAt(px, py) && los(ox, oy, px, py)) stain(type, px, py); }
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
    case 'panel':
      spray(['#bfe0ff', '#ffffff', '#ffe080'], 16, 150, 0.25, false); AudioSys.sfx('zap'); if (first) shortCircuit(pr); break;
    case 'doom': rocketHit(x, y, big); return;
    case 'mother': motherHit(x, y, ang, big ? 3 : 1); return;   // blasts; bullets and blades: see updateBullets, meleeProp
    case 'gas': spray(['#ffe080', '#ffffff'], 6, 140, 0.15, false); if (first) redBarrel(pr); break;
    case 'pump':
      spray(pr.type === 'feeder' ? ['#ff9a30', '#ffe080', '#2a1a14'] : ['#7ad0e8', '#d8f4ff', '#ffffff'], 14, 130, 0.4, false); hole(); AudioSys.sfx('thud');
      if (pr.hits < 4 && !big) return;
      if (first) { killLight(); emitters.push({ type: 'spark', x: cx, y: cy, t: 0.2, ttl: 9 }); breakPump(cx, cy); } break;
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
      spray(['#b48ad8', '#e0ccf0', '#6a4490'], 16, 120, 0.5, true); tempLights.push({ x: cx, y: cy, r: 50, i: 0.8, ttl: 0.12, col: [190, 130, 255] }); scatter('glass', 3, 14); AudioSys.sfx('glass'); break;
    case 'rock':
      spray(['#7a7a74', '#5a5a54', '#9a948a'], 10, 110, 0.3, true, 2); scatter('rubble', 1, 10); break;
    case 'slime':
      if (pr.type === 'alienbody') { spray(['#c8b898', '#8aa88c', '#d8d0c0'], 14, 90, 0.6, true, 2); scatter('rag', 3, 12); scatter('cable', 1, 8); hole(); break; }   // plaster and rubber
      spray(['#60e080', '#b0ffc8', '#3a9c38'], 14, 90, 0.6, true, 2); scatter('slime', 4, 16); { scatter('glass', 3, 12); AudioSys.sfx('glass'); if (first) { killLight(); spillToxic(cx, cy); } } leak('slime', 5); break;
  }
  pr.broken = true;
}

let goreAt = null;   // set while a fatality lands: the blood comes from there
function kill(e, ang, how, byPlayer) {
  if (!e.alive || e.kind === 'majka') return;   // she only breaks from the outside: see motherHit
  if (e.boss && !e.dying) { bossHit(e, how === 'boom' ? 6 : how === 'fire' ? 0 : how === 'toxic' ? 0 : how === 'melee' ? 2 : 1, ang, byPlayer); return; }
  if (hidden(e)) e.job = null;
  e.alive = false; e.down = 0;
  if (how === 'drown') { splash(e.x, e.y, '#2c2f1c'); AudioSys.sfx('splash'); if (byPlayer) { combo = comboTimer > 0 ? combo + 1 : 1; comboTimer = 2.5; score += 100 * combo; } return; }
  if (!/^(fire|zap|snap|toxic|steam)$/.test(how)) smearWeapon(e, how === 'boom' ? 2.5 : 1.2); dropWeapon(e, ang); if (e.bottle) { e.bottle = false; spillVodka(e.x, e.y); }
  corpses.push({ v: randi(0, 2), x: e.x + Math.cos(ang) * 3, y: e.y + Math.sin(ang) * 3, ang: ang + rand(-0.4, 0.4), pal: e.pal, animal: e.dog ? 'rott' : null, scale: e.scale, burnt: how === 'fire' || how === 'zap', hydra: e.kind === 'hidra', oil: !!e.robo });
  const cp = corpses[corpses.length - 1], slide = how === 'boom' ? rand(120, 200) : how === 'gun' ? rand(50, 110) : how === 'kick' ? rand(35, 55) : how === 'stomp' ? 8 : rand(25, 60);
  cp.vx = Math.cos(ang) * slide; cp.vy = Math.sin(ang) * slide; cp.smear = how !== 'fire'; cp.blood = how === 'boom' ? 4 : randi(1, 3);
  if (e.toxic) spillToxic(e.x, e.y, 18, 6); if (e.robo) { oilSpray(e, ang); AudioSys.sfx('clank'); emitters.push({ type: 'pool', oil: true, x: e.x - Math.cos(ang) * 5, y: e.y - Math.sin(ang) * 5, t: 0, ttl: 7, age: 0, max: 13 }, { type: 'spurt', oil: true, x: e.x, y: e.y, ang: ang + 2 + rand(-0.8, 0.8), t: 0, ttl: 1.4, age: 0 }); }
  if (e.kind === 'ranjenik') grave = cp; if (e.kind === 'kapetan') oracle = cp; if (e.kind === 'hidra') cp.vx = cp.vy = 0; if (e.kind === 'kentaur') { cp.big = e.kind; cp.ang = e.ang; cp.vx = cp.vy = 0; cp.smear = false; cp.x = e.x; cp.y = e.y; }
  layDown(cp);
  if (e.kind === 'hidra') { for (let k = 0; k < 4; k++) oilSpray(e, k * 1.6); AudioSys.sfx('steam'); AudioSys.sfx('boom'); }
  else if (e.magma) { cp.burnt = true; cp.vx *= 0.2; cp.vy *= 0.2; blasts.push({ c: cp, t: 0, fuse: how === 'boom' ? rand(0.15, 0.3) : 0.6, byPlayer, atk: byPlayer ? atkNow : null }); for (let k = 0; k < 20; k++) particles.push({ x: e.x, y: e.y, vx: rand(-90, 90), vy: rand(-90, 90), life: rand(0.2, 0.7), col: ['#ffd040', '#ff8a20', '#e04010'][k % 3], decal: k % 3 === 2, size: 2 }); }
  else if (how === 'snap') { cp.blood = 0; cp.smear = false; cp.vx = cp.vy = 0; }   // a broken neck does not bleed
  else if (how !== 'fire' && !e.dog) { const gx = goreAt ? goreAt.x : e.x, gy = goreAt ? goreAt.y : e.y; bloodSplat(gx, gy, ang, how === 'boom' ? 2.2 : how === 'melee' ? 1.5 : how === 'kick' ? 0.9 : 1.7); gore(gx, gy, ang, how === 'boom' ? 2 : 1); gibs(gx, gy, ang, how === 'boom' ? 26 : how === 'melee' ? 8 : 5); }
  else bloodSplat(e.x, e.y, ang, 1);
  if (byPlayer) { redFlash = 0.14; const dd = dist(player.x, player.y, e.x, e.y); heroBlood = Math.min(4.9, heroBlood + (how === 'snap' ? 0 : how === 'melee' || how === 'stomp' || how === 'kick' ? 1.1 : dd < 40 ? 0.7 : dd < 90 ? 0.35 : 0.12)); player.blood = heroBlood; if (dd < 40 && !/^(snap|fire|zap|toxic|steam)$/.test(how) && !e.kind.startsWith('hidra')) smearWeapon(player, how === 'melee' || how === 'stomp' ? 1.8 : 0.9); }
  AudioSys.sfx(how === 'melee' ? 'stab' : 'death'); AudioSys.sfx('death');
  hitstop = Math.max(hitstop, byPlayer ? 0.055 : 0.02); shake = Math.max(shake, byPlayer ? 3 : 1.5);
  if (byPlayer) creditKill();
  if (byPlayer) { combo = comboTimer > 0 ? combo + 1 : 1; comboTimer = 2.5; score += 100 * combo; }
  scare(e.x, e.y, 260);
}
// returns true if the hit killed
function hurt(e, ang, how, byPlayer, shot) {
  if (!e.alive) return false;
  if (e.boss) { if (shot) { bossHit(e, 1, ang, byPlayer, shot); return !e.alive; } bossHit(e, how === 'melee' || how === 'fire' ? byPlayer && BOSS_BLOW[blowW] || 2 : how === 'harpoon' ? 4 : 1, ang, byPlayer); return !e.alive; }
  if (how === 'melee' && blocked(e, ang)) { e.stun = 0.3; return false; }
  if (e.plate > 0 && how === 'gun' && shot) { plateHit(e, ang); return false; }
  if (how === 'harpoon') { kill(e, ang, 'gun', byPlayer); return true; }
  if (how !== 'boom' && how !== 'fire' && e.hp > 1) {
    if (e.kind === 'hidra') { e.hp--; e.stun = 0.25; oilSpray(e, ang); oilSpray(e, ang + 0.6); AudioSys.sfx('clank'); AudioSys.sfx('steam'); return false; }
    e.hp--; e.stun = e.robo ? 0.05 : 0.25; e.blood = (e.blood || 0) + 1.3; bloodSplat(e.x, e.y, ang, 0.7); gibs(e.x, e.y, ang, 3); emitters.push({ type: 'spurt', x: e.x, y: e.y, ang: ang, t: 0, ttl: 0.4, age: 0 }); moveActor(e, Math.cos(ang) * 4, Math.sin(ang) * 4);
    if (e.tac && !BUSY.test(e.tac.m)) e.tac.m = 'think'; AudioSys.sfx('punch'); if (e.robo) { oilSpray(e, ang); AudioSys.sfx('clank'); } if (e.state === 'idle') e.state = 'hunt';
    return false;
  }
  kill(e, ang, how, byPlayer); return true;
}
function killNpc(n, ang, byPlayer) {
  if (!n.alive) return;
  if (n.vip) {
    if (!n.free || time < (n.safe || 0)) return;
    n.safe = time + 0.35; n.hp--; n.blood = (n.blood || 0) + 1.2; bloodSplat(n.x, n.y, ang, 0.8); gibs(n.x, n.y, ang, 3); AudioSys.sfx('stab');
    if (n.hp > 0) return;
    if (phase === 'play') { phase = 'dead'; phaseTimer = 0; showMsg('VIP DEAD', '[R]'); }
  }
  n.alive = false;
  corpses.push({ v: randi(0, 2), x: n.x, y: n.y, ang: ang + rand(-0.4, 0.4), pal: n.pal, animal: n.human ? null : n.kind });
  bloodSplat(n.x, n.y, ang, n.kind === 'cow' ? 2 : n.human ? 1.5 : 0.7);
  if (n.human || n.kind === 'cow') { gore(n.x, n.y, ang, n.kind === 'cow' ? 2 : 1); gibs(n.x, n.y, ang, 5); }
  const cp = corpses[corpses.length - 1]; cp.vx = Math.cos(ang) * 50; cp.vy = Math.sin(ang) * 50; cp.smear = true; cp.blood = 2; layDown(cp);
  AudioSys.sfx(n.kind === 'cow' ? 'moo' : 'death'); shake = Math.max(shake, 1.5);
  if (byPlayer && dist(player.x, player.y, n.x, n.y) < 40) { heroBlood = Math.min(4.9, heroBlood + 0.6); player.blood = heroBlood; smearWeapon(player, WEAP[player.weapon] && WEAP[player.weapon].melee ? 1.6 : 0.6); }
  if (n.human && byPlayer) { score = Math.max(0, score - 300); note = 'CIVILIAN −300'; noteTimer = 1.8; }
  scare(n.x, n.y, 260);
}
function knockDown(e, ang) {
  if (e.boss) { bossHit(e, BOSS_BLOW.none, ang, true); return; }   // fists are slow, but enough while he is on his knees
  if (e.kind === 'hidra') { e.stun = 0.4; AudioSys.sfx('clank'); return; }
  if (e.kind === 'brute' || e.kind === 'klipan' || e.kind === 'krojeni') { e.stun = 0.35; AudioSys.sfx('punch'); return; }
  if (e.robo && Math.random() < 0.6) { e.stun = 0.3; AudioSys.sfx('clank'); AudioSys.sfx('punch'); return; }   // too much iron on him
  e.down = e.robo ? 1.1 : 1.8; e.state = 'hunt'; e.windup = 0; e.atk = null; e.want = null; e.wantT = 0; e.coward = undefined;
  dropWeapon(e, ang);
  moveActor(e, Math.cos(ang) * 5, Math.sin(ang) * 5); layDown(e, e.r);
  AudioSys.sfx('punch'); shake = Math.max(shake, 1.5);
}
function killPlayer(ang, how) {
  const p = player; if (!p.alive || p.fall || (window.__game.god && (window.__game.god.push(how || 'hit'), true))) return;
  if (!hard && how !== 'drown' && how !== 'doom') { if (p.safe > 0) return; if (p.shield) { woundPlayer(ang); return; } }
  p.alive = false;
  if (how === 'drown') { splash(p.x, p.y, '#2c2f1c'); AudioSys.sfx('splash'); AudioSys.sfx('die'); shake = 3; if (phase === 'play') { phase = 'dead'; phaseTimer = 0; showMsg('DEAD', '[R]'); } return; }
  corpses.push({ v: randi(0, 2), x: p.x, y: p.y, ang: ang + rand(-0.4, 0.4), pal: heroPal() });
  bloodSplat(p.x, p.y, ang, 1.8); gore(p.x, p.y, ang, 1); gibs(p.x, p.y, ang, 8); redFlash = 0.35;
  const cp = corpses[corpses.length - 1]; cp.vx = Math.cos(ang) * 60; cp.vy = Math.sin(ang) * 60; cp.smear = true; if (how === 'fire') cp.burnt = true; layDown(cp);
  AudioSys.sfx('death'); AudioSys.sfx('die');
  shake = 5; hitstop = 0.1;
  if (phase === 'play') { phase = 'dead'; phaseTimer = 0; showMsg('DEAD', '[R]'); }
}
// two or more kills with one attack earn a heart: one bullet goes through the hero without killing him
function creditKill() {
  if (!atkNow || ++atkNow.n !== 2 || !player.alive || player.shield) return;
  player.shield = true;
}
function shotPlayer(b, ang) {   // returns true if the bullet stops here
  const p = player; if (p.safe > 0 || (b.shot && b.shot === p.passed)) return false;   // other pellets of the shot he already took
  if (!p.shield) { killPlayer(ang); return true; }
  p.passed = b.shot; woundPlayer(ang);
  return false;   // it leaves through his back and flies on
}
function woundPlayer(ang) {   // the heart takes the blow
  const p = player; p.shield = false; p.wound = { t: 0, ang }; p.safe = ez(0, 0.9); if (!hard) p.stomp = null;
  const c = Math.cos(ang), sn = Math.sin(ang);
  bloodSplat(p.x + c * 7, p.y + sn * 7, ang, 2.2); bloodSplat(p.x - c * 3, p.y - sn * 3, ang + Math.PI, 0.8);   // exit wound, entry wound
  gibs(p.x + c * 5, p.y + sn * 5, ang, 9);
  emitters.push({ type: 'pool', x: p.x + c * 3, y: p.y + sn * 3, t: 0, ttl: 3, age: 0, max: 8 });
  heroBlood = p.blood = 4.9; smearWeapon(p, 2);
  moveActor(p, c * 5, sn * 5);
  redFlash = 0.3; shake = Math.max(shake, 6); hitstop = Math.max(hitstop, 0.12); AudioSys.sfx('stab'); AudioSys.sfx('death');
}
const WOUND_T = 3.5;
function bleed(p, dt) {   // the wound pumps hard at first, then drips along his way
  const w = p.wound; w.t += dt; if (w.t > WOUND_T) { p.wound = null; return; }
  const k = 1 - w.t / WOUND_T, beat = Math.max(0, Math.sin(w.t * 10));
  if (beat > 0.3) for (let i = 0; i < 2; i++) if (Math.random() < 0.35 + k) { const a = w.ang + rand(-0.45, 0.45), v = rand(40, 150) * beat * k + 12; particles.push({ x: p.x + Math.cos(w.ang) * 4, y: p.y + Math.sin(w.ang) * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.12, 0.35), col: Math.random() < 0.6 ? C.blood : '#b01414', decal: true, size: Math.random() < 0.4 ? 2 : 1 }); }
  if (Math.random() < 0.25 + 0.4 * k) dpx(p.x + rand(-4, 4), p.y + rand(-4, 4), Math.random() < 0.5 ? C.blood : C.blood2, Math.random() < 0.5 ? 2 : 1);
}
// generic: something hits an actor (player / enemy / npc)
function hitActor(o, ang, how, byPlayer) {
  if (o === player) killPlayer(ang);
  else if (o.human !== undefined) killNpc(o, ang, byPlayer);
  else hurt(o, ang, how, byPlayer);
}
// ---------------------------------------------------------------- explosions take everything to pieces: people, furniture, thin walls
let debris = [], holes = new Set(), craters = new Map();
const partCache = {};
// the dead man's own picture, cut up: two halves of the body, arms, legs, head. The kit stays on the piece it was on
const CUTS = [(x, y) => x > 11, (x, y) => x > 1 && Math.abs(y) <= 8, (x, y) => x > -8 && Math.abs(y) <= 8, (x, y) => x > -8 && y < 0, (x, y) => x > -8, (x, y) => y < 0, () => true];
function cutUp(src, w, h, n, which) {   // which(x, y) -> number of the piece a pixel belongs to
  const im = src.getContext('2d').getImageData(0, 0, w, h).data, own = new Int8Array(w * h).fill(-1), out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (im[(x + y * w) * 4 + 3] > 0) own[x + y * w] = which(x + ((y * 7) % 3) - 1, y);
  for (let k = 0; k < n; k++) {
    let sx = 0, sy = 0, m = 0; for (let i = 0; i < own.length; i++) if (own[i] === k) { sx += i % w; sy += (i / w) | 0; m++; }
    if (m < 6) { out.push(null); continue; }
    const cx = Math.round(sx / m), cy = Math.round(sy / m), S = 48, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), id = g.createImageData(S, S);
    for (let i = 0; i < own.length; i++) {
      if (own[i] !== k) continue; const x = i % w, y = (i / w) | 0, X = x - cx + S / 2, Y = y - cy + S / 2; if (X < 0 || Y < 0 || X >= S || Y >= S) continue;
      const near = r => { for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const q = x + a >= 0 && x + a < w && y + b >= 0 && y + b < h ? own[i + a + b * w] : -1; if (q >= 0 && q !== k) return true; } return false; };
      const j = (X + Y * S) * 4, raw = near(1) ? ((x + y) % 3 ? [110, 10, 10] : [226, 206, 180]) : near(2) ? [150, 20, 20] : [im[i * 4], im[i * 4 + 1], im[i * 4 + 2]];   // torn edge: flesh and a bit of bone
      id.data[j] = raw[0]; id.data[j + 1] = raw[1]; id.data[j + 2] = raw[2]; id.data[j + 3] = im[i * 4 + 3];
    }
    g.putImageData(id, 0, 0); out.push({ img: c, dx: cx - w / 2, dy: cy - h / 2 });
  }
  return out;
}
function partsOf(c) {
  const an = c.animal, pal = c.burnt ? burntPal(c.pal || heroPal()) : c.pal, less = c.nohead || c.crush, key = an || pal.id + (less ? 'x' : ''); if (partCache[key]) return partCache[key];
  if (an) { const q = animalSprite(an), n = q.width > 20 ? 4 : q.width > 10 ? 3 : 2; return (partCache[key] = cutUp(q, q.width, q.height, n, x => clamp(Math.floor(x / q.width * n), 0, n - 1))); }
  const l = cutUp(getSprite(pal, less ? 'dead0x' : 'dead0', c.burnt ? 0 : 3), 64, 64, 7, (x, y) => CUTS.findIndex(f => f(x - 32, y - 32))); if (less) l[0] = null;
  return (partCache[key] = l);
}
function blowApart(c, x, y) {
  if (c.hydra || c.big || blasts.some(b => b.c === c && !b.shown)) return;
  const fly = (o, v) => { const a = dist(x, y, o.x, o.y) < 3 ? Math.random() * TAU : Math.atan2(o.y - y, o.x - x) + rand(-0.8, 0.8); o.vx = Math.cos(a) * v; o.vy = Math.sin(a) * v; o.spin = rand(-16, 16); o.smear = !c.burnt; };
  if (c.head) { fly(c, rand(120, 260)); return; }
  const at = corpses.indexOf(c); if (at < 0) return; corpses.splice(at, 1);
  const k = (c.scale || 1) * (c.animal ? 1 : 0.5), cs = Math.cos(c.ang), sn_ = Math.sin(c.ang);
  partsOf(c).forEach((q, i) => {
    if (!q) return; const o = { head: true, part: i, x: c.x + (q.dx * cs - q.dy * sn_) * k, y: c.y + (q.dx * sn_ + q.dy * cs) * k, ang: c.ang, pal: c.pal, animal: c.animal, scale: c.scale, burnt: c.burnt, nohead: c.nohead, crush: c.crush, oil: c.oil, blood: 4 };
    if (solidAt(o.x, o.y)) { o.x = c.x; o.y = c.y; } fly(o, rand(70, 260) * (i === 1 || i === 2 ? 0.6 : 1)); corpses.push(o);
  });
  if (!c.burnt) { bloodSplat(c.x, c.y, Math.random() * TAU, 1.6); for (let i = 0; i < 3; i++) gibs(c.x, c.y, i * 2.1, 6); }
}
function drawPart(c) {
  const q = partsOf(c)[c.part]; if (!q) return; const k = (c.scale || 1) * (c.animal ? 1 : 0.5);
  ctx.save(); ctx.translate(sn(c.x), sn(c.y)); ctx.rotate(c.ang); ctx.scale(k, k); ctx.drawImage(q.img, -24, -24); ctx.restore();
}
// what stays standing: machines of the bosses, lifts, the submarine, frames of the presses
const TOUGH = new Set(['majka', 'feeder', 'pump', 'reactor', 'lift', 'liftopen', 'sub', 'pressframe', 'raketa', 'hole', 'rope', 'hatch', 'gate', 'boom', 'detector', 'shower', 'crown']);
// tiles on foot from the hero, with the closed gates shut (near) and as if they were open (all): no explosion may open a way round a gate
function footing() {
  const go = open => {
    const r = new Uint8Array(mw * mh), q = [Math.floor(player.x / T) + Math.floor(player.y / T) * mw]; r[q[0]] = 1;
    const shut = new Set(); for (const g of gates) for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) shut.add(g.x + i + (g.y + j) * mw);
    for (let h = 0; h < q.length; h++) { const x = q[h] % mw, y = (q[h] / mw) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = x + a + (y + b) * mw; if (x + a < 0 || y + b < 0 || x + a >= mw || y + b >= mh || r[i] || (solid(x + a, y + b) && !(open && shut.has(i)))) continue; r[i] = 1; q.push(i); } }
    return r;
  };
  return { near: go(false), all: go(true) };
}
// a 16x16 piece of a picture flies off in ragged lumps, which stay on the floor
function shatter(img, sx, sy, tx, ty, x, y) {
  const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, sx, sy, T, T, 0, 0, T, T);
  const a = g.getImageData(0, 0, T, T).data; for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(12,8,6,0.45)'; if (a[((k * 37) % 256) * 4 + 3]) g.fillRect((k * 37) % 16, ((k * 37) % 256) >> 4, 1, 1); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    if (Math.random() < 0.2) continue; const w = randi(3, 6), h = randi(2, 5), u = Math.min(T - w, i * 4), v = Math.min(T - h, j * 4); let n = 0; for (let q = 0; q < h; q++) for (let p = 0; p < w; p++) if (a[((v + q) * T + u + p) * 4 + 3] > 100) n++; if (n < 4) continue;
    const X = tx * T + u + w / 2, Y = ty * T + v + h / 2, an = Math.atan2(Y - y, X - x) + rand(-0.7, 0.7), sp = rand(40, 230); debris.push({ img: c, u, v, w, h, x: X, y: Y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, rot: 0, spin: rand(-20, 20), life: rand(0.25, 0.8) });
  }
}
function updateDebris(dt) {
  if (!debris.length) return;
  for (const o of debris) {
    const nx = o.x + o.vx * dt, ny = o.y + o.vy * dt; if (opaqueAt(nx, o.y)) o.vx *= -0.4; else o.x = nx; if (opaqueAt(o.x, ny)) o.vy *= -0.4; else o.y = ny;
    const f = Math.exp(-3.5 * dt); o.vx *= f; o.vy *= f; o.spin *= f; o.rot += o.spin * dt; o.life -= dt;
    if (o.life <= 0 && !solidAt(o.x, o.y) && !/[Ws]/.test(groundAt(o.x, o.y))) { const cut = wallClip(dctx, o.x, o.y, 6); dctx.save(); dctx.imageSmoothingEnabled = false; dctx.translate(Math.round(o.x), Math.round(o.y)); dctx.rotate(o.rot); dctx.fillStyle = 'rgba(0,0,0,0.4)'; dctx.fillRect(-o.w / 2 + 0.5, -o.h / 2 + 1, o.w, o.h); dctx.drawImage(o.img, o.u, o.v, o.w, o.h, -o.w / 2, -o.h / 2, o.w, o.h); dctx.restore(); if (cut) dctx.restore(); }
  }
  debris = debris.filter(o => o.life > 0);
}
function drawDebris() { for (const o of debris) { ctx.save(); ctx.translate(sn(o.x), sn(o.y)); ctx.rotate(o.rot); ctx.drawImage(o.img, o.u, o.v, o.w, o.h, -o.w / 2, -o.h / 2, o.w, o.h); ctx.restore(); } }
// broken wall ends around a gap, and bites out of the walls that were too thick to fall
function drawHoles(px) {
  for (const i of holes) { const x = i % mw, y = (i / mw) | 0, X = x * T, Y = y * T, r = mkRng(i * 13 + 5);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!isWall(x + a, y + b)) continue; const st = styleAt(x + a, y + b), col = st === 'trees' ? ['#3a2a1c', '#24361e', '#1c150e'] : (WALLS[st] || WALLS.beton).b;
      for (let k = 0; k < T; k += 2) { const h = r() * 5 | 0; if (!h) continue; const c = col[r() * 3 | 0]; if (a) { px(a < 0 ? X : X + T - h, Y + k, c, h, 2); px(a < 0 ? X + h - 1 : X + T - h, Y + k, '#15121a', 1, 2); } else { px(X + k, b < 0 ? Y : Y + T - h, c, 2, h); px(X + k, b < 0 ? Y + h - 1 : Y + T - h, '#15121a', 2, 1); } } }
  }
  for (const [i, q] of craters) { const tx = i % mw, ty = (i / mw) | 0; if (!isWall(tx, ty)) continue; const st = styleAt(tx, ty), S = WALLS[st], r = mkRng(i * 7 + 3);
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x, y) + r() * 3, X = q.x + x, Y = q.y + y; if (d > 7 || Math.floor(X / T) !== tx || Math.floor(Y / T) !== ty) continue; px(X, Y, d < 3.4 ? '#0c0a0c' : d < 5.6 ? (S ? S.b[r() * 3 | 0] : '#2a1e14') : S ? S.mort : '#16120c'); } }
}
function wreckNear(x, y, R, byPlayer) {
  const bx = Math.floor(x / T), by = Math.floor(y / T), n = Math.ceil(R / T) + 1, mid = (tx, ty) => dist(x, y, tx * T + 8, ty * T + 8);
  const open = (tx, ty) => { const cx = tx * T + 8, cy = ty * T + 8, d = dist(x, y, cx, cy); if (d < 12) return true; const u = (d - 11.5) / d; return los(x, y, x + (cx - x) * u, y + (cy - y) * u); };   // can the blast see this side of it
  const ok = (tx, ty) => tx >= 0 && ty >= 0 && tx < mw && ty < mh, tiles = [], walls = [], hitP = new Set();
  for (let ty = by - n; ty <= by + n; ty++) for (let tx = bx - n; tx <= bx + n; tx++) {
    if (!ok(tx, ty)) continue; const k = propGrid[tx + ty * mw];
    if (k >= 0) { if (mid(tx, ty) < R + 10 && open(tx, ty)) { hitP.add(liveProps[k]); if (mid(tx, ty) < R * 0.9 && (!TOUGH.has(liveProps[k].type) || L.weapon && L.weapon.done)) tiles.push([tx, ty, liveProps[k]]); } }
    else if (map[ty][tx] === '#' && mid(tx, ty) < R * 0.55 + 9 && open(tx, ty)) walls.push([tx, ty]);
  }
  if (L.weapon && L.weapon.done && !L.weapon.torn) { L.weapon.torn = true; const w = L.weapon; for (let j = w.y; j < w.y + w.h; j++) for (let i = w.x; i < w.x + w.w; i++) { const pr = liveProps[propGrid[i + j * mw]]; if (pr && !tiles.some(q => q[0] === i && q[1] === j)) tiles.push([i, j, pr]); } }   // it goes all at once
  for (const pr of liveProps) { if (pr.gone) continue; const P = PROPS[pr.type], px = (pr.x + P.w / 2) * T, py = (pr.y + P.h / 2) * T, d = dist(x, y, px, py); if (d < R + 10 && !P.block && !TOUGH.has(pr.type)) { if (los(x, y, px, py)) { propHit(pr, px, py, Math.atan2(y - py, x - px), true); if (d < R * 0.8) tiles.push([pr.x, pr.y, pr]); } } else if (hitP.has(pr) || d < R + 10 && TOUGH.has(pr.type)) propHit(pr, px, py, Math.atan2(y - py, x - px), true); }
  for (const it of items) { const d = dist(x, y, it.x, it.y); if (!it.flying && d < R + 6 && los(x, y, it.x, it.y)) { const a = d < 2 ? Math.random() * TAU : Math.atan2(it.y - y, it.x - x), v = rand(130, 300); it.vx = Math.cos(a) * v; it.vy = Math.sin(a) * v; it.spin = rand(-25, 25); } }
  if (!tiles.length && !walls.length) return;
  const F = footing(), side = [[1, 0], [-1, 0], [0, 1], [0, -1]], gated = (tx, ty) => side.some(([a, b]) => { const i = tx + a + (ty + b) * mw; return ok(tx + a, ty + b) && F.all[i] && !F.near[i]; });
  const mine = (tx, ty) => { const i = tx + ty * mw; return F.near[i] || propGrid[i] >= 0 && !gated(tx, ty) && side.some(([a, b]) => ok(tx + a, ty + b) && F.near[tx + a + (ty + b) * mw]); }, dirty = new Set();
  const nearGate = (tx, ty) => gates.some(g => tx >= g.x - 1 && ty >= g.y - 1 && tx <= g.x + g.w && ty <= g.y + g.h) || hazards.some(h => !h.dead && !h.burst && h.x === tx && h.y === ty) || weak.has(tx + ty * mw) || triggers.some(t => tx * T < t.x + t.w && tx * T + T > t.x && ty * T < t.y + t.h && ty * T + T > t.y);
  // thin walls between two rooms fall; outer walls, thick ones and those beside a gate only lose a bite
  const fall = new Map();
  for (const [tx, ty] of walls) {
    let through = null;
    for (const [a, b] of side) {
      if (!ok(tx - a, ty - b) || isWall(tx - a, ty - b) || (tx * T + 8 - x) * a + (ty * T + 8 - y) * b <= 0) continue;
      let k = 1; while (k < 3 && isWall(tx + a * k, ty + b * k)) k++; if (k > 2 || !ok(tx + a * k, ty + b * k)) continue;
      const row = Array.from({ length: k }, (_, q) => [tx + a * q, ty + b * q]); if (!mine(tx - a, ty - b) || !mine(tx + a * k, ty + b * k) || row.some(([p, q]) => nearGate(p, q))) continue;
      const f = map[ty - b][tx - a]; through = row.map(([p, q]) => [p, q, 'vsWw<>^_'.includes(f) ? ',' : f]); break;
    }
    if (through) for (const q of through) fall.set(q[0] + q[1] * mw, q); else { const i = tx + ty * mw; craters.set(i, { x: Math.round(clamp(x, tx * T + 2, tx * T + 13)), y: Math.round(clamp(y, ty * T + 2, ty * T + 13)) }); dirty.add(i); }
  }
  for (const [i, [tx, ty, f]] of fall) { shatter(levelCanvas, tx * T, ty * T, tx, ty, x, y); map[ty][tx] = f; holes.add(i); craters.delete(i); dirty.add(i); dctx.clearRect(tx * T, ty * T, T, T); }
  for (const i of fall.keys()) for (let k = 0; k < 14; k++) { const X = (i % mw) * T + rand(0, T), Y = ((i / mw) | 0) * T + rand(0, T), a = Math.atan2(Y - y, X - x) + rand(-0.6, 0.6), v = rand(20, 160); particles.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.3, 0.9), col: k % 3 ? 'rgba(190,182,170,0.55)' : '#8a5a48', decal: k % 3 === 0, size: 1 + (k & 1) }); }
  if (fall.size) { AudioSys.sfx('crack'); AudioSys.sfx('chop'); }
  tearTiles(tiles, x, y, dirty, gated); flowTimer = 0; lightCache.clear(); repaint(dirty);
}
function tearTiles(tiles, x, y, dirty, keep) {
  // furniture goes tile by tile: half a counter can stay
  for (const [tx, ty, pr] of tiles) {
    const P = PROPS[pr.type], i = tx + ty * mw; if (P.block && keep && keep(tx, ty)) continue;
    if (!pr.art) { const c = document.createElement('canvas'); c.width = P.w * T; c.height = P.h * T; P.draw(c.getContext('2d'), 0, 0, mkRng(pr.x * 977 + pr.y * 331 + 7), pr.v); for (let b = 0; b < P.h; b++) for (let a = 0; a < P.w; a++) { shatter(c, a * T, b * T, tx + a, ty + b, x, y); dirty.add(i + a + b * mw); } pr.gone = true; continue; }
    const sx = ART_PAD + (tx - pr.x) * T, sy = ART_PAD + (ty - pr.y) * T; shatter(pr.art, sx, sy, tx, ty, x, y);
    const L0 = tx === pr.x, R0 = tx === pr.x + P.w - 1, T0 = ty === pr.y, B0 = ty === pr.y + P.h - 1;
    for (const q of [pr.art, pr.under]) if (q) { const g = q.getContext('2d'); g.clearRect(sx - (L0 ? ART_PAD : 0), sy - (T0 ? ART_PAD : 0), T + (L0 ? ART_PAD : 0) + (R0 ? ART_PAD : 0), T + (T0 ? ART_PAD : 0) + (B0 ? ART_PAD : 0));
      for (let k = 0; k < T; k += 2) { if (!L0) { const h = randi(0, 3); g.clearRect(sx - h, sy + k, h, 2); } if (!R0) g.clearRect(sx + T, sy + k, randi(0, 3), 2); if (!T0) { const h = randi(0, 3); g.clearRect(sx + k, sy - h, 2, h); } if (!B0) g.clearRect(sx + k, sy + T, 2, randi(0, 3)); } }
    propGrid[i] = -1; block[i] = map[ty][tx] === 'W' ? 1 : 0; dirty.add(i); pr.lost = (pr.lost || 0) + 1;
    if (pr.lost >= P.w * P.h) { pr.gone = true; const cx = (pr.x + P.w / 2) * T, cy = (pr.y + P.h / 2) * T; if (P.light) for (const l of lights) if (l.x === cx && l.y === cy) l.i = l.cur = l.flicker = l.pulse = 0; if (P.emit) for (const e of emitters) if (e.type === P.emit && e.x === cx && e.y === cy) e.dead = true; }
  }
}
function repaint(dirty) {   // the floor under what is gone
  if (!dirty.size) return;
  const old = levelCanvas, g = old.getContext('2d'); buildLevelCanvas(); for (const i of dirty) { const X = (i % mw) * T - 6, Y = ((i / mw) | 0) * T - 6, X0 = Math.max(0, X), Y0 = Math.max(0, Y), w = Math.min(old.width, X + T + 12) - X0, h = Math.min(old.height, Y + T + 12) - Y0; g.clearRect(X0, Y0, w, h); g.drawImage(levelCanvas, X0, Y0, w, h, X0, Y0, w, h); } levelCanvas = old;
}
function explode(x, y, byPlayer, atk, R = 46) {
  const prev = atkNow, dead0 = corpses.length; atkNow = byPlayer ? atk || { n: 0 } : null;
  const hit = o => o.alive && dist(x, y, o.x, o.y) < R + o.r && los(x, y, o.x, o.y);
  for (const e of enemies) if (hit(e) && !(e.kind === 'robokop' && !byPlayer)) kill(e, Math.atan2(e.y - y, e.x - x), 'boom', byPlayer);
  for (const n of npcs) if (hit(n)) killNpc(n, Math.atan2(n.y - y, n.x - x), byPlayer);
  if (hit(player)) killPlayer(Math.atan2(player.y - y, player.x - x));
  corpses.slice().forEach((c, k) => { if (k >= dead0 || dist(x, y, c.x, c.y) < R + 4 && los(x, y, c.x, c.y)) blowApart(c, x, y); });
  for (const w of [...weak.values()]) { const wx = w.x * T + 8, wy = w.y * T + 8, s = (w.dx ? wx - x : wy - y) < 0 ? -1 : 1; if (dist(x, y, wx, wy) < R + 6 && los(x, y, wx - w.dx * s * 12, wy - w.dy * s * 12)) hitWeak(w.x, w.y, 9, wx - x, wy - y, byPlayer); }
  burnMark(splat(x, y, R * 0.62), R * 0.62); lightFuel(x, y, R, byPlayer);
  wreckNear(x, y, R, byPlayer);
  for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, s = rand(30, 200); particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.1, 0.5), col: ['#ffd040', '#ff8a20', '#e04010', '#555'][k % 4], size: k % 3 ? 1 : 2 }); }
  tempLights.push({ x, y, r: 150, i: 1, ttl: 0.18, col: [255, 160, 60], px: true });
  AudioSys.sfx('boom'); shake = Math.max(shake, 8); hitstop = Math.max(hitstop, 0.08);
  makeNoise(x, y, 320); scare(x, y, 300);
  atkNow = prev;
}
const MAGMA_R = 40;
function updateBlasts(dt) {
  for (const b of blasts.slice()) {
    b.t += dt; if (!b.sp) b.sp = splat(b.c.x, b.c.y, MAGMA_R, true);
    tempLights.push({ x: b.c.x, y: b.c.y, r: 40 + 50 * b.t / b.fuse, i: 1, ttl: 0.02, col: [255, 120, 30], px: true });
    particles.push({ x: b.c.x + rand(-4, 4), y: b.c.y + rand(-4, 4), vx: rand(-30, 30), vy: rand(-60, -20), life: rand(0.15, 0.4), col: Math.random() < 0.5 ? '#ffd040' : '#ff8a20', size: 1 });
    if (b.t < b.fuse) continue;
    b.done = true; explode(b.c.x, b.c.y, b.byPlayer, b.atk, MAGMA_R);
    for (let k = 0; k < 34; k++) { const a = Math.random() * TAU, v = rand(40, 190); particles.push({ x: b.c.x, y: b.c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.25, 0.7), col: ['#ffd040', '#ff6a10', '#c02808', '#2a0a04'][k % 4], decal: k % 2 === 0, size: 2 }); }
    b.shown = true; blowApart(b.c, b.c.x, b.c.y);
  }
  blasts = blasts.filter(b => !b.done);
}
// toxic green water from a smashed UFO capsule: anyone who stands in it for a moment dies
const TOX_KILL = 0.7;
// a ragged stain of 2 px blocks that creeps over the floor from (x, y): it goes round corners and never through walls.
// list: [px, py, reach, random]; at: block -> reach (a block is covered once the stain has grown to its reach)
function splat(x, y, R, direct, wet) {   // wet: a liquid runs round furniture too, not over it
  const S = 2, N = Math.ceil(R * 1.4 / S), W2 = N * 2 + 1, ox = Math.floor(x / S), oy = Math.floor(y / S), G = 6, gn = Math.ceil(W2 / G) + 2;
  const g = Array.from({ length: gn * gn }, () => Math.random());
  const noise = (i, j) => { const u = i / G, v = j / G, a = u | 0, b = v | 0, fu = u - a, fv = v - b, q = a + b * gn; return (g[q] * (1 - fu) + g[q + 1] * fu) * (1 - fv) + (g[q + gn] * (1 - fu) + g[q + gn + 1] * fu) * fv; };
  const home = wet ? propGrid[Math.floor(x / T) + Math.floor(y / T) * mw] : -1;
  const dry = (px, py) => { const a = Math.floor(px / T), b = Math.floor(py / T); if (isWall(a, b)) return true; if (!wet) return false; const i = a + b * mw, q = propGrid[i]; if (q < 0) return block[i] === 2 || map[b][a] === 'W' && L.liq === 'rail'; if (q === home) return false; const u = px - a * T, v = py - b * T; return u >= propIn[i * 4] - 1 && u < T - propIn[i * 4 + 2] && v >= propIn[i * 4 + 1] - 1 && v < T - propIn[i * 4 + 3]; };
  const cost = new Float32Array(W2 * W2).fill(1e9), buckets = [[N + N * W2]], at = new Map(), list = []; cost[N + N * W2] = 0;
  for (let b = 0; b < buckets.length; b++) for (const q of buckets[b] || []) {
    if (Math.floor(cost[q]) !== b) continue;
    const i = q % W2, j = (q / W2) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const a = i + di, c = j + dj; if ((!di && !dj) || a < 0 || c < 0 || a >= W2 || c >= W2) continue;
      const X = (ox + a - N) * S, Y = (oy + c - N) * S; if (dry(X, Y)) continue;
      if (di && dj && (dry((ox + i - N) * S, Y) || dry(X, (oy + j - N) * S))) continue;
      const v = cost[q] + S * (di && dj ? 1.41 : 1) * (0.55 + 2.3 * noise(a, c) ** 2) * rand(0.8, 1.3), k = a + c * W2;
      if (v < cost[k] && v <= R && Math.hypot(a - N, c - N) * S < R * (direct ? 1.08 : 1.35)) { cost[k] = v; (buckets[Math.floor(v)] ||= []).push(k); }
    }
  }
  for (let k = 0; k < cost.length; k++) if (cost[k] <= R) {
    const cx = ox + k % W2 - N, cy = oy + ((k / W2) | 0) - N; if (direct && !los(x, y, cx * S + 1, cy * S + 1)) continue;
    at.set(cx + cy * 65536, cost[k]); list.push([cx * S, cy * S, cost[k], Math.random()]);
  }
  return { at, list };
}
const reachAt = (sp, x, y) => sp.at.get(Math.floor(x / 2) + Math.floor(y / 2) * 65536) ?? 1e9;
function burnMark(sp, R) {   // soot left on the floor, thinning out towards the edge
  if (dctx) for (const [x, y, c, h] of sp.list) if (c < R && h > c / R * 0.9) { dctx.fillStyle = h > 0.6 ? 'rgba(10,8,6,0.62)' : 'rgba(30,22,16,0.5)'; dctx.fillRect(x, y, 2, 2); }
}
function spillToxic(x, y, R = 31, t = 13) { pools.push({ x, y, r: 6, R, t, byPlayer: !!atkNow, sp: splat(x, y, R, false, true) }); AudioSys.sfx('glass'); }
// ether out of a broken bottle: nobody dies of it, but whoever breathes it walks as in a dream, friend or enemy
let fumes = [];
const inFumes = o => fumes.some(q => reachAt(q.sp, o.x, o.y) < q.r);
function updateFumes(dt) {
  for (const q of fumes) { q.t -= dt; q.r = q.t < 1.5 ? q.R * Math.max(0, q.t / 1.5) : Math.min(q.R, q.r + dt * 46); for (let k = 0; k < 2; k++) { const c = q.sp.list[Math.random() * q.sp.list.length | 0]; if (c[2] < q.r) particles.push({ x: c[0], y: c[1], vx: rand(-7, 7), vy: rand(-16, -4), life: rand(0.5, 1.2), col: k ? 'rgba(206,214,226,0.3)' : 'rgba(170,184,206,0.3)', size: 2 + (Math.random() * 2 | 0) }); } }
  if (fumes.length) fumes = fumes.filter(q => q.t > 0);
}
function drawFumes() { for (const q of fumes) for (const [x, y, c, h] of q.sp.list) if (c < q.r && h > 0.25 + 0.5 * c / q.R) { ctx.fillStyle = h > 0.7 ? 'rgba(196,206,222,0.34)' : 'rgba(150,164,190,0.26)'; ctx.fillRect(x, y - Math.round(Math.sin(time * 1.6 + h * 9)), 2, 2); } }
function inToxic(o) { return pools.find(q => q.r > 8 && reachAt(q.sp, o.x, o.y) < q.r - 1); }
function updatePools(dt) {
  if (!pools.length) { player.tox = 0; return; }
  for (const q of pools) {
    q.t -= dt; q.r = q.t < 2 ? q.R * Math.max(0.05, q.t / 2) : Math.min(q.R, q.r + dt * 22);
    const bub = q.sp.list[Math.random() * q.sp.list.length | 0];
    if (Math.random() < 0.35 && bub[2] < q.r) { particles.push({ x: bub[0], y: bub[1], vx: rand(-4, 4), vy: rand(-22, -8), life: rand(0.4, 1), col: Math.random() < 0.5 ? 'rgba(120,255,120,0.5)' : '#b0ff90', size: 1 }); }
    tempLights.push({ x: q.x, y: q.y, r: q.r * 1.8, i: 0.5, ttl: 0.02, col: [90, 255, 90], px: true, g: 0.09 });
  }
  const soak = (o, die) => {
    if (!o.alive) return;
    const q = inToxic(o); if (!q) { if (o.tox > 0) o.tox -= dt; return; }
    o.tox = (o.tox || 0) + dt;
    if (Math.random() < 0.5) particles.push({ x: o.x + rand(-4, 4), y: o.y + rand(-4, 4), vx: rand(-12, 12), vy: rand(-40, -15), life: rand(0.2, 0.5), col: '#c8ffb0', size: 1 });
    if (o.tox >= TOX_KILL) { die(q); if (dctx) stain('slime', o.x, o.y); }
  };
  soak(player, () => killPlayer(Math.random() * TAU));
  for (const e of enemies) soak(e, q => kill(e, Math.random() * TAU, 'toxic', q.byPlayer));
  for (const n of npcs) soak(n, q => killNpc(n, Math.random() * TAU, q.byPlayer));
  pools = pools.filter(q => q.t > 0);
}
function ignite(x, y, byPlayer, trail) {   // trail: burning petrol, smaller and without the bottle
  const R = trail ? 21 : 26, tongues = [];
  const sp = splat(x, y, R);
  for (let k = 0; k < (trail ? 30 : 56); k++) {   // flames stand on the burning floor itself
    const [cx, cy, c] = sp.list[Math.random() * sp.list.length | 0];
    tongues.push({ dx: (cx - x) / R, dy: (cy - y) / R, rr: c / R, ph: Math.random() * TAU, h: rand(8, 17), w: randi(2, 5) });
  }
  tongues.sort((a, b) => a.dy - b.dy);
  if (L.weapon && rocketDist(x, y) < 15) rocketHit(x, y, true);
  fires.push({ x, y, r: 15, R, t: trail ? 4.5 : 6.5, byPlayer, tongues, sp, atk: byPlayer ? { n: 0 } : null });
  for (let k = 0; k < 12; k++) particles.push({ x, y, vx: rand(-80, 80), vy: rand(-80, 80), life: rand(0.1, 0.3), col: '#b8d0d8', size: 1 });
  AudioSys.sfx(trail ? 'flame' : 'glass'); makeNoise(x, y, 200); scare(x, y, 200);
}

function playerAttack(clicked) {
  const p = player; if (p.cd > 0) return;
  const wp = p.weapon || 'none', w = WEAP[wp];
  if (w.gun) {
    if (p.ammo <= 0) { if (clicked) { AudioSys.sfx('click'); p.cd = 0.15; } return; }
    p.ammo--; p.cd = w.cd; p.mv = null; shoot(p, wp, p.ang, true);
    return;
  }
  if (w.throwable) {
    if (p.ammo <= 0) { p.weapon = null; return; }
    p.ammo--; p.cd = w.cd; throwObj(p, wp, mouse.x + view.x, mouse.y + view.y, true);
    if (p.ammo <= 0) p.weapon = null;
    return;
  }
  p.cd = w.cd; AudioSys.sfx('swing'); const how = wp === 'torch' ? 'fire' : 'melee'; if (wp === 'torch') torchFlame(p, true);
  const inArc = (o, extra) => {
    const d = dist(p.x, p.y, o.x, o.y);
    if (d > w.reach + o.r + extra) return -1;
    if (d > 8 && Math.abs(angDiff(p.ang, Math.atan2(o.y - p.y, o.x - p.x))) > 1.1) return -1;
    return los(p.x, p.y, o.x, o.y) ? d : -1;
  };
  const inReach = [];
  for (const e of enemies) { if (!e.alive || hidden(e)) continue; const d = Math.max(inArc(e, 0), e.hx !== undefined ? inArc({ x: e.hx, y: e.hy, r: 6 }, 0) : -1); if (d >= 0) inReach.push([d, e]); }
  inReach.sort((a, b) => a[0] - b[0]);
  const best = inReach.length ? inReach[0][1] : null;
  if (best && best.down > 0) { startStomp(p, best); return; }
  heroMove(p, null, wp); atkNow = { n: 0 }; blowW = wp;
  if (best) {
    const strike = o => { const hp = o.hp; hurt(o, p.ang, how, true); if (how === 'melee' && o.alive && o.hp < hp && o.kind !== 'hidra' && o.kind !== 'majka') smearWeapon(p, 1.1); };   // a kill is counted in kill()
    if (wp !== 'none') strike(best); else knockDown(best, p.ang);
    // the same swing carries on into everyone else in the arc: 75% each with a weapon
    if (wp !== 'none') for (let k = 1; k < inReach.length; k++) if (Math.random() < 0.75) strike(inReach[k][1]);
  }
  else {
    let bn = null, bd = 1e9;
    for (const n of npcs) { if (!n.alive) continue; const d = inArc(n, -2); if (d >= 0 && d < bd) { bd = d; bn = n; } }
    if (bn) killNpc(bn, p.ang, true);
    else meleeProp(p, w.reach, wp === 'pipe' || wp === 'bat' || wp === 'cleaver' || wp === 'wrench' || wp === 'shovel' || wp === 'saw');
  }
  atkNow = blowW = null;
  makeNoise(p.x, p.y, 40);
}
function torchFlame(a, byPlayer) {
  const c = Math.cos(a.ang), s = Math.sin(a.ang); for (let k = 0; k < 22; k++) { const v = rand(50, 190), d = rand(-0.4, 0.4); particles.push({ x: a.x + c * 12, y: a.y + s * 12, vx: Math.cos(a.ang + d) * v, vy: Math.sin(a.ang + d) * v, life: rand(0.05, 0.17), col: ['#e8f8ff', '#8ac8ff', '#ffb030', '#ff7a18'][k % 4], size: 1 + (k % 3 === 0) }); }
  tempLights.push({ x: a.x + c * 16, y: a.y + s * 16, r: 60, i: 1, ttl: 0.1, col: [150, 200, 255], px: true }); lightFuel(a.x + c * 18, a.y + s * 18, 14, byPlayer); AudioSys.sfx('flame');
}
// finishing someone on the floor. What happens depends on what the hero is holding; never the same one twice in a row.
// hits: moments of contact, the last one kills. pose: how the hero moves. head: the head comes off.
const STOMPS = {
  // bare hands: five of them, each one clear movement
  kickoff: { hits: [0.26], len: 0.5, pose: 'kick', at: 'head', head: true, fan: true, snd: 'crack' }, stomp: { hits: [0.3], len: 0.6, pose: 'leg', at: 'head', crush: true },
  eyes:   { hits: [0.5], len: 0.7, pose: 'hold', at: 'crown', snd: 'stab', off: 8.5, eyes: true }, neck: { hits: [0.42], len: 0.64, pose: 'hold', snd: 'crack', dry: true, at: 'crown', loll: true },
  throat: { hits: [0.28], len: 0.62, pose: 'leg', at: 'neck', snd: 'crack', loll: true },
  slam:   { hits: [0.46], len: 0.7, pose: 'hold', snd: 'crack', at: 'crown', off: 8.5 },   // lifted by the head, then the back of it on the floor, once
  // with something in the hand it is always that thing
  impale: { hits: [0.34], len: 0.74, pose: 'plunge', snd: 'stab', off: 7.5, hole: true }, twist: { hits: [0.46], len: 0.68, pose: 'hold', snd: 'crack', at: 'crown', loll: true, off: 11.5 },
  whip:   { hits: [0.17, 0.38], len: 0.54, pose: 'over', snd: 'crack', at: 'head', crush: true, off: 9 },
  stabs:  { hits: [0.1, 0.21, 0.32], len: 0.44, pose: 'stab', snd: 'stab' }, slit: { hits: [0.28], len: 0.46, pose: 'hold', snd: 'stab', fan: true, at: 'crown', loll: true },
  chops:  { hits: [0.13, 0.29, 0.44], len: 0.54, pose: 'over', snd: 'chop' }, behead: { hits: [0.25], len: 0.45, pose: 'over', at: 'head', snd: 'chop', head: true, fan: true },
  split:  { hits: [0.32], len: 0.55, pose: 'over', snd: 'chop', split: true },
  beat:   { hits: [0.2, 0.46], len: 0.62, pose: 'over', snd: 'crack', at: 'head', crush: true }, golf: { hits: [0.24], len: 0.44, pose: 'swing', at: 'head', snd: 'crack', head: true },
  choke:  { hits: [0.5], len: 0.62, pose: 'hold', snd: 'crack', dry: true, at: 'crown', loll: true },
  exec:   { hits: [0.2], len: 0.4, pose: 'aim', shot: true, at: 'head' }, twice: { hits: [0.16, 0.3], len: 0.46, pose: 'aim', shot: true },
  blast:  { hits: [0.2], len: 0.44, pose: 'aim', at: 'head', shot: true, burst: true }, riddle: { hits: [0.12, 0.19, 0.26, 0.33, 0.4], len: 0.52, pose: 'aim', shot: true },
  butt:   { hits: [0.13, 0.3], len: 0.42, pose: 'stab', snd: 'crack', at: 'head', crush: true },
  pin:    { hits: [0.22], len: 0.42, pose: 'aim', shot: true, pin: true }, burn: { hits: [0.2], len: 0.44, pose: 'aim', shot: true, burn: true },
};
const FATAL = {
  none: ['kickoff', 'stomp', 'eyes', 'neck', 'throat', 'slam'], knife: ['stabs', 'slit'], shank: ['stabs', 'slit'], cleaver: ['chops', 'behead', 'slit'], axe: ['split', 'behead', 'chops'],
  bat: ['beat', 'golf'], pipe: ['impale', 'golf', 'beat'], baton: ['beat', 'choke'], pm: ['exec', 'twice'], tt: ['exec', 'twice'], aps: ['twice', 'riddle'], zipgun: ['exec'], ray: ['exec', 'twice'],
  shotgun: ['blast', 'butt'], aksu: ['riddle', 'butt'], ak47: ['riddle', 'butt'], ak74: ['riddle', 'butt'], pkm: ['riddle', 'butt'], rifle: ['exec', 'butt'], harpoon: ['pin'], crossbow: ['pin'], flare: ['burn'], wrench: ['twist', 'beat', 'golf'], torch: ['burn'], nailgun: ['twice', 'riddle'], scalpel: ['slit', 'stabs'], saw: ['behead', 'chops'], shovel: ['behead', 'golf', 'beat'], dart: ['exec'],
};
function startStomp(p, e) {
  const w = WEAP[p.weapon] || {}, empty = w.gun && p.ammo <= 0;
  let l = empty ? (w.len >= 12 ? ['butt', 'choke'] : ['whip', 'neck']) : FATAL[p.weapon] || FATAL.none;
  if (e.dog) l = l.filter(k => !STOMPS[k].head && !['neck', 'choke', 'eyes', 'throat', 'twist', 'slam'].includes(k));
  if (!l.length) l = ['stomp'];
  if (l.length > 1) l = l.filter(k => k !== p.lastStomp);
  const kind = l[randi(0, l.length - 1)];
  p.lastStomp = kind; p.stomp = Object.assign({ e, kind, t: 0, k: 0, w: 0 }, stompPlace(p, e, STOMPS[kind])); p.swing = 0; p.mv = null;
}
// where the blow lands (hx, hy) and where the hero has to stand for it (px, py)
function stompPlace(p, e, D) {
  const c = Math.cos(e.ang), s = Math.sin(e.ang), k = e.scale || 1, hd = !D.at || e.dog ? 0 : D.at === 'neck' ? 6.2 * k : 8.5 * k, hx = e.x + c * hd, hy = e.y + s * hd;
  const off = D.off || (D.pose === 'aim' ? 15 : D.pose === 'leg' || D.pose === 'kick' ? 9.5 : D.pose === 'hold' ? (D.dry ? 9 : 8) : 12);
  const at = a => ({ hx, hy, px: hx + Math.cos(a) * off, py: hy + Math.sin(a) * off }), ok = q => !hitsWall(q.px, q.py, p.r) && los(p.x, p.y, q.px, q.py);
  const by = (a, b) => dist(a.px, a.py, p.x, p.y) - dist(b.px, b.py, p.x, p.y), sides = [at(e.ang + Math.PI / 2), at(e.ang - Math.PI / 2)].sort(by), crown = at(e.ang);
  const l = !D.at || e.dog ? sides : D.at === 'crown' ? [crown, ...sides] : [...sides, crown].sort(by);
  return l.find(ok) || { hx, hy, px: p.x, py: p.y };
}
function updateStomp(p, dt) {
  const S = p.stomp, D = STOMPS[S.kind], e = S.e, gun = WEAP[p.weapon];
  if (e.alive) {   // steps up to the right spot first, then strikes
    e.down = Math.max(e.down, 0.3); e.held = 0.1;
    const d = dist(p.x, p.y, S.px, S.py), v = Math.min(d, 170 * dt), a = Math.atan2(S.py - p.y, S.px - p.x), go = d > 1;
    if (go) { moveActor(p, Math.cos(a) * v, Math.sin(a) * v); p.walk += v * 0.16; }
    p.ang = turnTo(p.ang, Math.atan2(S.hy - p.y, S.hx - p.x), dt * 22);
    if (go && d > 2.5 && S.t === 0 && (S.w += dt) < 0.24) return;
  }
  S.t += dt;
  if (D.eyes && e.alive && S.t > 0.2) { e.jolt = 0.12; e.joltD = Math.sin(S.t * 40) > 0 ? 0.5 : -0.5; if (Math.random() < 0.5) for (const sd of [-1, 1]) particles.push({ x: S.hx - Math.sin(e.ang) * sd, y: S.hy + Math.cos(e.ang) * sd, vx: rand(-30, 30), vy: rand(-30, 30), life: rand(0.1, 0.3), col: Math.random() < 0.5 ? C.blood : '#b01414', decal: true, size: 1 }); }
  while (S.k < D.hits.length && S.t >= D.hits[S.k]) {
    S.k++; const last = S.k >= D.hits.length;
    if (D.shot) {
      if (p.ammo > 0) { p.ammo--; if (!(gun && gun.silent)) p.flash = 0.05; AudioSys.sfx(gun && gun.snd || 'shot'); makeNoise(p.x, p.y, gun ? gun.noise : 200); shake = Math.max(shake, D.burst ? 6 : 3); }
      else if (!last) continue;   // the magazine ran dry: straight to the last blow
    } else { shake = Math.max(shake, 4); AudioSys.sfx(D.snd || 'punch'); AudioSys.sfx('thud'); }
    if (!e.alive) continue;
    e.jolt = 0.12; e.joltD = S.k % 2 ? 1 : -1;
    if (!last) { smearWeapon(p, 0.6); if (e.blood !== undefined) e.blood = Math.min(4, e.blood + 1); bloodSplat(S.hx, S.hy, p.ang, 0.45); if (e.robo) oilSpray(e, p.ang); gibs(S.hx, S.hy, p.ang + rand(-0.6, 0.6), 2); hitstop = Math.max(hitstop, 0.04); continue; }
    finish(p, e, S.kind, D);
  }
  if (S.t >= D.len) p.stomp = null;
}
function finish(p, e, kind, D) {
  const n0 = corpses.length, a = p.ang, x = e.x, y = e.y, hx = p.stomp.hx, hy = p.stomp.hy;
  goreAt = D.at ? { x: hx, y: hy } : null; atkNow = { n: 0 }; kill(e, a, D.burn ? 'fire' : D.dry ? 'snap' : 'stomp', true); atkNow = null; goreAt = null; if (!D.shot) makeNoise(p.x, p.y, D.dry ? 20 : 40);
  const c = corpses.length > n0 ? corpses[corpses.length - 1] : null;
  if (c && !c.hydra) { c.x = x; c.y = y; c.ang = e.ang; c.v = 0; if (!c.animal) { c.loll = !!D.loll; c.crush = !!D.crush; c.eyes = !!D.eyes; c.hole = !!D.hole; if (D.dry) c.vx = c.vy = 0; } }   // the body stays the way it lay
  if (D.burn) { for (let k = 0; k < 26; k++) particles.push({ x: x + rand(-6, 6), y: y + rand(-6, 6), vx: rand(-25, 25), vy: rand(-60, -10), life: rand(0.3, 1), col: (p.weapon === 'ray' ? ['#c0ffd0', '#70ff90', '#2a8a40'] : ['#ffd040', '#ff8a20', '#c02808'])[k % 3], size: k % 4 ? 1 : 2 }); tempLights.push({ x, y, r: 60, i: 1, ttl: 0.3, col: p.weapon === 'ray' ? [90, 255, 130] : [255, 130, 50] }); return; }
  if (!D.dry) gibs(D.at ? hx : x, D.at ? hy : y, a, D.burst || D.split ? 22 : 8);
  if (D.split) { for (const sd of [-1, 1]) { gore(x, y, a + sd * 1.2, 1); bloodSplat(x, y, a + sd * 1.3, 1.6); } if (c) { c.cut = true; c.blood = 4; } }
  if (D.burst) { bloodSplat(hx, hy, a, 2.4); if (c && !c.animal && !c.hydra) { c.nohead = true; c.blood = 4; } }
  if (D.fan) for (let k = 0; k < 40; k++) { const q = a + (kind === 'slit' ? 0 : Math.PI / 2) + rand(-0.35, 0.35), v = rand(60, 190); particles.push({ x: hx, y: hy, vx: Math.cos(q) * v, vy: Math.sin(q) * v, life: rand(0.15, 0.5), col: ['#a01010', '#7a0808', '#c02020'][k % 3], decal: true, size: k % 5 ? 1 : 2 }); }
  if (D.head && c && !c.animal && !c.hydra) {
    c.nohead = true; c.blood = 4; const far = D.pose === 'swing' ? 250 : D.pose === 'kick' ? 230 : 95, q = a + (far === 250 ? -0.5 : far === 230 ? 0 : 1.2) + rand(-0.25, 0.25), v = far;
    corpses.push({ head: true, x: hx, y: hy, ang: q, spin: v / 14, pal: c.pal, scale: c.scale, vx: Math.cos(q) * v, vy: Math.sin(q) * v, smear: true, blood: 3, oil: c.oil, burnt: c.burnt });
  }
  if (D.pin && c) { c.pin = p.weapon; c.pinA = a; c.vx = c.vy = 0; }
}
// a swing that hits no one smashes whatever stands in front: bags burst, sinks crack, crates split
function meleeProp(p, reach, heavy) {
  for (let d = 6; d <= reach; d += 3) {
    const x = p.x + Math.cos(p.ang) * d, y = p.y + Math.sin(p.ang) * d, pr = propAt(x, y);
    if (!pr) continue;
    if (!PROP_FX[pr.type]) return false; if (pr.type === 'majka') { motherHit(x, y, p.ang, BOSS_BLOW[blowW] || BOSS_BLOW.none); shake = Math.max(shake, 1); return true; }
    if (pr.type === 'raketa') { AudioSys.sfx('clank'); return true; }   // a blade only scratches it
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
function take(p, it) { p.weapon = it.type; p.ammo = it.ammo; p.wb = Math.max(it.wb || 0, redHands()); p.kv = it.kv; p.drip = 0; items.splice(items.indexOf(it), 1); AudioSys.sfx('pickup'); }
// F: hit with whatever is in your hands (gun butt, bottle, fists) — knocks down, enemy drops his weapon
function playerBash() {
  const p = player; if (p.bashCd > 0 || p.tied) return;
  p.bashCd = 0.4; { const wp = p.weapon || 'none'; heroMove(p, LONGGUN.has(wp) ? 'stock' : WEAP[wp].gun ? 'whip' : wp === 'none' ? 'cross' : 'lhook', wp); } AudioSys.sfx('swing');
  let best = null, bd = 1e9;
  for (const e of enemies) {
    if (!e.alive || hidden(e)) continue;
    const real = dist(p.x, p.y, e.x, e.y); if (real > 15 + e.r) continue;
    const d = real + (e.down > 0 ? 100 : 0);   // someone still standing comes first
    if (real > 8 && Math.abs(angDiff(p.ang, Math.atan2(e.y - p.y, e.x - p.x))) > 1.1) continue;
    if (los(p.x, p.y, e.x, e.y) && d < bd) { bd = d; best = e; }
  }
  if (best && best.down > 0) { p.mv = null; startStomp(p, best); return; }
  if (best) knockDown(best, p.ang); else { atkNow = { n: 0 }; meleeProp(p, 16, true); atkNow = null; }
  makeNoise(p.x, p.y, 40);
}
function throwWeapon(p) {
  const it = mkItem(p.weapon, p.x + Math.cos(p.ang) * 5, p.y + Math.sin(p.ang) * 5, p.ammo); it.wb = p.wb; it.kv = p.kv; p.wb = 0;
  it.vx = Math.cos(p.ang) * 330; it.vy = Math.sin(p.ang) * 330; it.spin = 28; it.flying = true;
  items.push(it); p.weapon = null; p.ammo = 0; AudioSys.sfx('swing');
}

// ---------------------------------------------------------------- update
const looking = () => !!(keys.ShiftLeft || keys.ShiftRight);
function lookLead() {   // how far the camera runs ahead: a little towards the cursor; with Shift almost a whole screen, by cursor or arrow keys
  const mx = mouse.x - W / 2, my = mouse.y - H / 2; if (!looking()) return [mx * 0.35, my * 0.35];
  const ax = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ay = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
  return ax || ay ? [ax * 142, ay * 72] : [clamp(mx * 1.1, -142, 142), clamp(my * 1.1, -72, 72)];
}
function updatePlayer(dt) {
  const p = player; if (!p.alive || p.fall || scene && scene.lock) { clickQ = rightQ = swapQ = bashQ = false; return; }
  if (p.tied) {
    if (clickQ || rightQ) {
      p.cuts++; AudioSys.sfx('swing'); shake = Math.max(shake, 1);
      for (let k = 0; k < 4; k++) particles.push({ x: p.x, y: p.y, vx: rand(-50, 50), vy: rand(-50, 50), life: rand(0.2, 0.4), col: '#b8945a', decal: true, size: 1 });
      if (p.cuts >= 6) { p.tied = false; tiedDone = true; AudioSys.sfx('pickup'); phaseTimer = 0; }
    }
    clickQ = rightQ = swapQ = bashQ = false;
    return;
  }
  if (p.wound) bleed(p, dt); dripWeapon(p, dt); p.safe -= dt;
  if (p.stomp) { p.cd -= dt; p.flash -= dt; p.bashCd = (p.bashCd || 0) - dt; p.moving = false; updateStomp(p, dt); clickQ = rightQ = swapQ = bashQ = false; return; }
  let mx = 0, my = 0;
  const ar = !looking();   // with Shift the arrow keys turn the view, not the hero
  if (keys.KeyW || (ar && keys.ArrowUp)) my--; if (keys.KeyS || (ar && keys.ArrowDown)) my++;
  if (keys.KeyA || (ar && keys.ArrowLeft)) mx--; if (keys.KeyD || (ar && keys.ArrowRight)) mx++;
  const len = Math.hypot(mx, my), sp = p.trap > 0 ? 0 : p.wound && p.wound.t < 0.5 ? 55 : p.sink > 0.6 ? 74 : 100;   // staggers for a moment after the hit
  p.moving = !!len; p.trap -= dt;
  if (len) { moveActor(p, mx / len * sp * dt, my / len * sp * dt); p.walk += sp * dt * 0.16; }
  p.ang = Math.atan2(mouse.y + view.y - p.y, mouse.x + view.x - p.x);
  if (groundAt(p.x, p.y) === 's') {   // the mire pulls: keep moving or drown
    p.sink += dt * (p.moving ? 0.1 : 0.5); if (Math.random() < 0.3) particles.push({ x: p.x + rand(-7, 7), y: p.y + rand(-6, 6), vx: 0, vy: rand(-6, -2), life: rand(0.2, 0.5), col: '#6a7440', size: Math.random() < 0.3 ? 2 : 1 });
    if (p.sink >= 1) { killPlayer(p.ang, 'drown'); return; }
  } else p.sink = Math.max(0, p.sink - dt * 1.6);
  p.cd -= dt; p.swing -= dt; p.flash -= dt; p.bashCd = (p.bashCd || 0) - dt; tickMove(p, dt);
  const w = WEAP[p.weapon || 'none'];
  if (!L.peace && ((w.auto || w.melee) && mouse.down || clickQ)) playerAttack(clickQ);   // held: blades and fists keep going, like automatic fire
  clickQ = false;
  if (L.peace) clickQ = rightQ = swapQ = bashQ = mouse.down = false;
  if (rightQ) { rightQ = false; if (p.weapon) throwWeapon(p); else { const it = nearestItem(p, 16); if (it) take(p, it); } }
  if (bashQ) { bashQ = false; playerBash(); }
  if (swapQ) {
    swapQ = false; const it = nearestItem(p, 16);
    if (it) { if (p.weapon) items.push(Object.assign(mkItem(p.weapon, p.x, p.y, p.ammo), { wb: p.wb, kv: p.kv })); take(p, it); }
  }
}

function seesPlayer(e, d, toP) {
  if (!player.alive || phaseTimer < startGrace() || player.tied) return false;
  if (d > ((e.dog || e.sense) && e.state !== 'idle' ? 230 : tacOn && e.state !== 'idle' && ARMY.has(e.kind) ? ez(300, 265) : ez(180, 165))) return false;
  // close range: footsteps / breathing — noticed from any side. Dogs sense you much further; once they are after you they see all around.
  const near = e.dog ? (player.moving ? 120 : 70) : e.sense ? (player.moving ? 90 : 50) : (player.moving ? 42 : 24);
  if (d > near && !(e.dog && e.state !== 'idle')) {
    const cone = e.state === 'idle' ? 1.3 : 2.2;
    if (Math.abs(angDiff(e.ang, toP)) > cone) return false;
  }
  return los(e.x, e.y, player.x, player.y);
}
function findHostile(e) {
  if (phaseTimer < startGrace() || !e.war) return null;
  let best = null, bd = 170;
  const cone = e.state === 'idle' ? 1.15 : 2.4;
  for (const o of enemies) {
    if (!o.alive || o === e || mates(o, e) || dist(o.x, o.y, player.x, player.y) > WAR_VIEW) continue;
    const d = dist(e.x, e.y, o.x, o.y); if (d >= bd) continue;
    if (d > 18 && Math.abs(angDiff(e.ang, Math.atan2(o.y - e.y, o.x - e.x))) > cone) continue;
    if (los(e.x, e.y, o.x, o.y)) { bd = d; best = o; }
  }
  return best;
}
// ---------------------------------------------------------------- blows: the body really moves
// A man who strikes is put together from parts (trunk, head, upper arms, forearms, weapon, legs), each cut from his own sprite, so clothes, kit and blood stay his.
// Units: half pixels in his own frame, +x forward, +y his right hand. Phase: 0 at rest, 1 drawn back, 2 the blow lands, 2.6 follow-through, 3 at rest again.
// tw = twist of the trunk (minus: right shoulder forward), tx = weight forward, rx ry / lx ly = hands, wa = angle of the weapon, wl = its length as seen from above (minus: it points back over the shoulder),
// hi = above the head, g = left hand on the handle too, hx = head, fl fr = feet in pixels, leg = the kicking leg
const MOVES = {
  // one hand
  slash:  [[1, { tw: 0.4, tx: 0, rx: 5, ry: 18, lx: 8, ly: -9, wa: 1.05, fr: -1 }], [1.5, { tw: 0, tx: 3, rx: 16, ry: 12, lx: 5, ly: -11, wa: 0.55, fr: 1 }], [2, { tw: -0.4, tx: 5, rx: 23, ry: 2, lx: 1, ly: -13, wa: -0.15, fr: 2, fl: -1 }], [2.6, { tw: -0.65, tx: 5, rx: 17, ry: -8, lx: -2, ly: -12, wa: -0.95, fr: 2, fl: -1 }]],
  back:   [[1, { tw: -0.65, tx: 1, rx: 12, ry: -10, lx: -3, ly: -12, wa: -1.35, fl: 1 }], [1.5, { tw: -0.35, tx: 4, rx: 19, ry: -5, lx: -2, ly: -13, wa: -0.65, fl: 1 }], [2, { tw: 0, tx: 5, rx: 23, ry: 4, lx: 1, ly: -13, wa: 0.15, fl: 2, fr: -1 }], [2.6, { tw: 0.35, tx: 4, rx: 15, ry: 15, lx: 6, ly: -10, wa: 0.95, fl: 2, fr: -1 }]],
  stab:   [[1, { tw: 0.35, tx: -1, rx: 3, ry: 11, lx: 9, ly: -9, wa: -0.05, fr: -1 }], [1.6, { tw: -0.2, tx: 3, rx: 16, ry: 7, lx: 6, ly: -11, wa: -0.05, fr: 1 }], [2, { tw: -0.8, tx: 8, rx: 29, ry: 3, lx: -4, ly: -12, wa: 0, fr: 4, fl: -2 }], [2.45, { tw: -0.75, tx: 7, rx: 27, ry: 3, lx: -4, ly: -12, wa: 0, fr: 4, fl: -2 }]],
  chop:   [[1, { tw: 0.5, tx: -2, rx: 1, ry: 10, lx: 14, ly: -5, wa: -0.25, wl: -0.55, hi: 1, fr: -1, fl: 1 }], [1.5, { tw: 0, tx: 1, rx: 13, ry: 8, lx: 8, ly: -10, wa: -0.15, wl: 0.35, hi: 1, fr: 1 }], [2, { tw: -0.55, tx: 4, rx: 24, ry: 4, lx: -1, ly: -13, wa: -0.1, wl: 1, fr: 3, fl: -1 }], [2.6, { tw: -0.6, tx: 4, rx: 19, ry: -2, lx: -3, ly: -12, wa: -0.45, wl: 0.9, fr: 3, fl: -1 }]],
  // both hands: bat, pipe, axe, shovel, saw
  swing:  [[1, { tw: 1, tx: -3, rx: -2, ry: 15, wa: 2.3, g: 1, fr: -2, fl: 2 }], [1.5, { tw: 0.15, tx: 2, rx: 13, ry: 11, wa: 0.95, g: 1, fl: 2 }], [2, { tw: -0.45, tx: 5, rx: 18, ry: 1, wa: -0.1, g: 1, fl: 2, fr: 1 }], [2.6, { tw: -1.1, tx: 5, rx: 9, ry: -12, wa: -1.75, g: 1, fl: 2, fr: 2 }]],
  swingb: [[1, { tw: -1.1, tx: -1, rx: 4, ry: -12, wa: -2.4, g: 1, fl: -1, fr: 2 }], [1.5, { tw: -0.5, tx: 3, rx: 15, ry: -7, wa: -1, g: 1, fr: 2 }], [2, { tw: 0, tx: 5, rx: 18, ry: 3, wa: 0.05, g: 1, fr: 1, fl: 2 }], [2.6, { tw: 0.8, tx: 3, rx: 6, ry: 15, wa: 1.7, g: 1, fl: 2, fr: 1 }]],
  over:   [[1, { tw: 0.6, tx: -1, rx: 1, ry: 11, wa: -0.3, wl: -0.95, hi: 1, g: 1, fr: -1 }], [1.45, { tw: 0.25, tx: 0, rx: 9, ry: 9, wa: -0.2, wl: 0.3, hi: 1, g: 1 }], [2, { tw: -0.3, tx: 2, rx: 18, ry: 3, wa: -0.1, wl: 1, g: 1, hx: 1, fr: 1 }], [2.5, { tw: -0.45, tx: 2, rx: 16, ry: 0, wa: -0.35, wl: 0.92, g: 1, hx: 1, fr: 1 }]],   // over the right shoulder and down; the feet stay where they are
  // empty hands
  jab:    [[1, { tw: -0.3, tx: -1, lx: 3, ly: -9, rx: 8, ry: 5, fl: 1 }], [2, { tw: 0.7, tx: 6, lx: 27, ly: -2, rx: 6, ry: 6, fl: 3, fr: -1 }], [2.3, { tw: 0.65, tx: 5, lx: 25, ly: -2, rx: 6, ry: 6, fl: 3, fr: -1 }]],
  cross:  [[1, { tw: 0.55, tx: -2, rx: -2, ry: 12, lx: 12, ly: -5, wa: 0, fr: -2, fl: 1 }], [2, { tw: -0.85, tx: 7, rx: 28, ry: 2, lx: 6, ly: -7, wa: 0, fr: 3, fl: -1 }], [2.35, { tw: -0.8, tx: 6, rx: 26, ry: 2, lx: 6, ly: -7, wa: 0, fr: 3, fl: -1 }]],
  hook:   [[1, { tw: 0.75, tx: -1, rx: 2, ry: 20, lx: 10, ly: -5, wa: 1, fr: -2, fl: 1 }], [1.5, { tw: 0, tx: 3, rx: 17, ry: 15, lx: 8, ly: -6, wa: 0.6 }], [2, { tw: -0.6, tx: 6, rx: 22, ry: 2, lx: 6, ly: -7, wa: -0.4, fr: 2 }], [2.6, { tw: -0.95, tx: 6, rx: 14, ry: -9, lx: 4, ly: -9, wa: -1.2, fr: 2 }]],
  lhook:  [[1, { tw: -0.75, tx: -1, lx: 2, ly: -20, rx: 7, ry: 9, fl: -2, fr: 1 }], [1.5, { tw: 0, tx: 3, lx: 17, ly: -15, rx: 7, ry: 9 }], [2, { tw: 0.6, tx: 6, lx: 22, ly: -2, rx: 4, ry: 11, fl: 2 }], [2.6, { tw: 0.95, tx: 6, lx: 14, ly: 8, rx: 2, ry: 13, fl: 2 }]],
  kick:   [[1, { tw: 0.45, tx: -3, rx: -2, ry: 17, lx: 11, ly: -9, leg: 2, hx: 0 }], [2, { tw: -0.35, tx: -4, rx: -3, ry: 16, lx: 7, ly: -15, leg: 10.5, hx: -1 }], [2.4, { tw: -0.3, tx: -3, rx: -2, ry: 16, lx: 7, ly: -14, leg: 10, hx: -1 }], [2.8, { tw: 0, tx: -1, leg: 1 }]],
  // the head, the teeth, the nails
  butt:   [[1, { tx: -5, hx: -5, rx: 17, ry: 7, lx: 17, ly: -7, fr: -2, fl: 1 }], [2, { tx: 8, hx: 9, rx: 15, ry: 9, lx: 15, ly: -9, fr: 3, fl: -1 }], [2.4, { tx: 6, hx: 6, rx: 13, ry: 9, lx: 13, ly: -9, fr: 3, fl: -1 }]],
  bite:   [[1, { tx: -4, hx: -3, rx: 9, ry: 17, lx: 9, ly: -17, fr: -1, fl: 1 }], [2, { tw: -0.2, tx: 8, hx: 8, rx: 21, ry: 7, lx: 21, ly: -7, fr: 3 }], [2.3, { tw: 0.25, tx: 8, hx: 7, rx: 19, ry: 7, lx: 19, ly: -7, fr: 3 }], [2.6, { tw: -0.25, tx: 7, hx: 7, rx: 17, ry: 7, lx: 17, ly: -7, fr: 3 }]],
  claws:  [[1, { tw: 0.7, tx: -2, rx: 1, ry: 21, lx: 9, ly: -10, fr: -2, fl: 1 }], [1.6, { tw: 0, tx: 4, rx: 19, ry: 13, lx: 3, ly: -16 }], [2, { tw: -0.5, tx: 6, rx: 22, ry: 0, lx: 1, ly: -20, fr: 2 }], [2.35, { tw: 0.1, tx: 7, rx: 11, ry: -3, lx: 20, ly: -11, fr: 2 }], [2.65, { tw: 0.6, tx: 6, rx: 5, ry: 8, lx: 21, ly: 3, fl: 2 }]],
  hug:    [[1, { tx: -3, rx: 7, ry: 23, lx: 7, ly: -23, fr: -1, fl: 1 }], [1.6, { tx: 4, rx: 20, ry: 16, lx: 20, ly: -16 }], [2, { tx: 8, rx: 24, ry: 5, lx: 24, ly: -5, fr: 3, hx: 2 }], [2.5, { tx: 7, rx: 20, ry: 1, lx: 21, ly: -2, fr: 3, hx: 3 }]],
  // guns as clubs: the stock comes round, the pistol comes down; and a throw with the free hand
  stock:  [[1, { tw: 0.35, tx: -3, rx: 1, ry: 13, wa: -0.55, fr: -2, fl: 1 }], [1.5, { tw: -0.2, tx: 2, rx: 11, ry: 9, wa: -1.6, fr: 1 }], [2, { tw: -0.75, tx: 7, rx: 21, ry: 3, wa: -2.75, fr: 3, fl: -1 }], [2.45, { tw: -0.8, tx: 6, rx: 19, ry: 1, wa: -2.9, fr: 3, fl: -1 }]],
  whip:   [[1, { tw: 0.6, tx: -3, rx: 0, ry: 14, lx: 13, ly: -6, wa: 0.3, wl: 0.5, hi: 1, fr: -1, fl: 1 }], [1.5, { tw: 0, tx: 3, rx: 14, ry: 11, lx: 8, ly: -9, wa: 0.2, wl: 0.8, hi: 1 }], [2, { tw: -0.7, tx: 7, rx: 25, ry: 2, lx: 0, ly: -12, wa: -0.35, wl: 1, fr: 3 }], [2.6, { tw: -0.85, tx: 6, rx: 18, ry: -6, lx: -3, ly: -12, wa: -0.9, wl: 1, fr: 3 }]],
  toss:   [[1, { tw: -0.6, tx: -3, lx: -6, ly: -14, fl: -2, fr: 1 }], [2, { tw: 0.55, tx: 5, lx: 25, ly: -5, fl: 3, fr: -1 }], [2.5, { tw: 0.75, tx: 5, lx: 19, ly: 4, fl: 3, fr: -1 }]],
};
const MV_KEYS = ['tw', 'tx', 'hx', 'rx', 'ry', 'lx', 'ly', 'wa', 'wl', 'hi', 'g', 'fl', 'fr', 'leg'];
const HEAVY = new Set(['bat', 'pipe', 'axe', 'shovel', 'saw']), LONGGUN = new Set(['shotgun', 'aksu', 'ak', 'ak47', 'ak74', 'rifle', 'pkm', 'harpoon', 'crossbow']);
function moveOf(atk, wk) {   // the same intention looks different with another thing in the hand
  if (LONGGUN.has(wk)) return /^(slash|back|stab|chop|swing)$/.test(atk) ? 'stock' : atk === 'over' ? 'toss' : atk;
  if (WEAP[wk] && WEAP[wk].gun) return /^(slash|back|chop|swing)$/.test(atk) ? 'whip' : atk === 'over' ? 'toss' : atk;
  if (HEAVY.has(wk)) return { slash: 'swing', back: 'swingb' }[atk] || atk;
  if (wk === 'none' || wk === 'claw') return { slash: 'hook', back: 'lhook', over: 'chop', stab: 'cross' }[atk] || atk;
  return atk === 'over' ? 'chop' : atk;
}
// what the hero does next while he goes on hitting
const COMBO = { none: ['jab', 'cross', 'lhook', 'kick'], knife: ['slash', 'back', 'stab'], shank: ['stab', 'stab', 'slash'], scalpel: ['slash', 'back', 'stab'], cleaver: ['chop', 'back', 'slash'], baton: ['chop', 'slash', 'back'], wrench: ['slash', 'back', 'chop'], torch: ['stab', 'slash', 'back'],
  bat: ['swing', 'swingb', 'over'], pipe: ['swing', 'swingb', 'over'], axe: ['over', 'swing', 'swingb'], shovel: ['swing', 'swingb', 'over'], saw: ['over', 'swing', 'swingb'] };
// [the blow lands, all over], seconds. The damage is there at once, so his arm has to be there in two or three frames; blades are the quickest
const mvTime = wk => /^(knife|shank|scalpel)$/.test(wk) ? [0.034, 0.15] : HEAVY.has(wk) || LONGGUN.has(wk) ? [0.045, 0.23] : [0.04, 0.18];
function heroMove(a, k, wk) {
  const old = a.mv && a.mv.wk === wk ? strikePose(a, wk) : null;
  if (!k) { const l = COMBO[wk] || COMBO.none; a.combo = a.comboW === wk && time - a.comboT < 0.75 ? (a.combo + 1) % l.length : 0; a.comboW = wk; a.comboT = time; k = l[a.combo]; }
  const [hit, len] = mvTime(wk); a.mv = { k, wk, t: 0, hit, len, from: old };
}
const armOn = dt => { if (player.mv && player.mv.t < player.mv.hit) player.mv.t = Math.min(player.mv.hit, player.mv.t + dt); };   // the picture stops when the blow has landed, not before
function tickMove(a, dt) { if (a.mv && (a.mv.t += dt) >= a.mv.len) a.mv = null; }
const holdCvs = (pal, wk, wb = 0, kv = 0) => getSprite(pal, '@hold:' + wk, 0, wb, kv);
function basePose(pal, wk) {
  const c = holdCvs(pal, wk), r = c.gr || [8, 8], l = c.gl || [5, -11];
  return { tw: 0, tx: 0, hx: 0, rx: r[0], ry: r[1], lx: l[0], ly: l[1], wa: 0, wl: 1, hi: 0, g: 0, fl: 0, fr: 0, leg: 0 };
}
function poseAt(k, ph, base, from) {
  const keys = MOVES[k]; let a = from && ph < 1 ? from : base, pa = 0, b = base, pb = 3;
  for (const [p, o] of keys) { if (p <= ph) { a = o; pa = p; } else { b = o; pb = p; break; } }
  const u = clamp((ph - pa) / (pb - pa), 0, 1), out = {}; for (const q of MV_KEYS) { const x = a[q] === undefined ? base[q] : a[q], y = b[q] === undefined ? base[q] : b[q]; out[q] = x + (y - x) * u; }
  return out;
}
// where in the blow he is: enemies draw back during the whole windup and land exactly when it hurts
function strikePhase(a) {
  const after = (t, len) => { const f = len * 0.35; return t < f ? 2 + 0.6 * t / f : 2.6 + 0.4 * Math.min(1, (t - f) / (len - f)); };
  if (a.mv) { const { t, hit, len } = a.mv, w = hit * 0.36; return t < w ? t / w : t < hit ? 1 + (t - w) / (hit - w) : after(t - hit, len - hit); }
  const t = a.atkT, hit = a.atkW || 0.21, fast = /^(knife|shank|scalpel)$/.test(a.weapon), S = fast ? 0.034 : 0.045, w = hit - S; if (t < w) { const u = Math.min(1, t / Math.min(w, 0.09)); return 1 - (1 - u) * (1 - u); }   // arm back at once, a short wait, then quick
  return t < hit ? 1 + (t - w) / S : after(t - hit, fast ? 0.12 : 0.16);
}
function strikePose(a, wk) {
  const k = a.mv ? a.mv.wk === wk ? a.mv.k : null : a.atk ? moveOf(a.atk, wk) : null; if (!k || !MOVES[k]) return null;
  const pal = a === player ? heroPal() : a.pal, base = basePose(pal, wk), ph = strikePhase(a), P = poseAt(k, ph, base, a.mv && a.mv.from); P.k = k; P.ph = ph;
  if (ph > 1 && ph < 2.6 && k !== 'toss' && WEAP[wk] && wk !== 'none' && wk !== 'claw') P.ghost = [ph - 0.28, ph - 0.55].filter(q => q > 1).map(q => poseAt(k, q, base));
  return P;
}
// trunk, head and arms in one pose. Outlines first, then the parts, so there is one dark line round the whole man and no seams at the elbows
function drawStrike(a, pal, wk, bl, wb, P) {
  const hold = holdCvs(pal, wk, wb, wk === 'knife' && a.kv || 0), base = basePose(pal, wk), body = getSprite(pal, '@body', bl), head = getSprite(pal, '@head', bl), cl = wk === 'claw' ? 'c' : '', up = getSprite(pal, '@up', bl), fore = getSprite(pal, '@fore' + cl, bl);
  const c = Math.cos(P.tw), s = Math.sin(P.tw), claw = wk === 'claw' && !/^(motor|tank)$/.test(pal.mech || ''), both = base.ly > -7 && base.lx > 5 && (LONGGUN.has(wk) || wk === 'shovel' || wk === 'claw' && !claw);
  const grip = Q => {   // the left hand on the handle goes where the handle goes
    const g = both && Q.lx === base.lx && Q.ly === base.ly ? 1 : Q.g; if (!(g > 0)) return [Q.lx, Q.ly];
    const ox = (both ? base.lx - base.rx : 5) * Q.wl, oy = both ? base.ly - base.ry : -0.5, x = Q.rx + ox * Math.cos(Q.wa) - oy * Math.sin(Q.wa), y = Q.ry + ox * Math.sin(Q.wa) + oy * Math.cos(Q.wa); return [Q.lx + (x - Q.lx) * g, Q.ly + (y - Q.ly) * g];
  };
  const list = []; const put = (img, ox, oy, x, y, rot, sx = 1, sy = 1, hi = 0, clip = 0) => list.push([img, ox, oy, x, y, rot, sx, sy, hi, clip]);
  put(body, -3, 0, P.tx - 3, 0, P.tw);
  const arm = (side, hx, hy, hi) => {
    const x0 = P.tx - 3 + 2 * c - 10 * side * s, y0 = 2 * s + 10 * side * c; let dx = hx - x0, dy = hy - y0, d = Math.hypot(dx, dy) || 1; if (d > 23) { dx *= 23 / d; dy *= 23 / d; d = 23; }
    const out = Math.min(5, Math.sqrt(Math.max(0, 100 - d * d / 4))), nx = -dy / d * side, ny = dx / d * side, ex = x0 + dx / 2 + nx * out, ey = y0 + dy / 2 + ny * out, x1 = x0 + dx, y1 = y0 + dy, z = 1 + 0.18 * hi;
    const l1 = Math.hypot(ex - x0, ey - y0), a2 = Math.atan2(y1 - ey, x1 - ex);
    return { x: x1, y: y1, a: a2, draw() { put(up, 0, 0, x0, y0, Math.atan2(ey - y0, ex - x0), l1 / 9, 1, hi); put(fore, 0, 0, ex, ey, a2, Math.max(0.55, Math.hypot(x1 - ex, y1 - ey) / 9), z, hi); } };
  };
  const [lx, ly] = grip(P), R = arm(1, P.rx, P.ry, P.hi), Lh = arm(-1, lx, ly, P.g ? P.hi : 0), z = 1 + 0.2 * P.hi;
  if (claw) { put(hold, base.rx, base.ry, R.x, R.y, R.a, 1, 1, 0, 1); put(hold, base.lx, base.ly, Lh.x, Lh.y, Lh.a, 1, 1, 0, -1); }
  else if (wk !== 'none') put(hold, base.rx, base.ry, R.x, R.y, P.wa, (P.wl < 0 ? Math.min(-0.25, P.wl) : Math.max(0.25, P.wl)) * z, z, P.hi);
  Lh.draw(); R.draw(); put(head, 2, 0, P.tx + 2 + P.hx, P.tx * 0.1, P.tw * 0.22);
  const blit = (img, [, ox, oy, x, y, rot, sx, sy, , clip]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); if (clip) ctx.drawImage(img, 0, clip > 0 ? 32 : 0, 64, 32, -32 - ox, (clip > 0 ? 0 : -32) - oy, 64, 32); else ctx.drawImage(img, -32 - ox, -32 - oy); ctx.restore(); };
  ctx.save(); ctx.scale(0.5, 0.5);
  if (P.ghost) P.ghost.forEach((Q, i) => { ctx.globalAlpha = 0.3 - i * 0.16; blit(hold, [0, base.rx, base.ry, Q.rx, Q.ry, Q.wa, (Q.wl < 0 ? Math.min(-0.25, Q.wl) : Math.max(0.25, Q.wl)), 1, 0, 0]); }); ctx.globalAlpha = 1;   // the blade is faster than the eye
  for (const hi of [false, true]) { const l = list.filter(q => q[8] > 0.3 === hi); for (const q of l) blit(q[0].sil, q); for (const q of l) blit(q[0], q); }
  ctx.restore();
}
// how each enemy strikes (looks only: timing and reach stay the same)
const ATK_WEAP = { axe: ['over', 'slash', 'over'], shank: ['stab', 'stab', 'jab'], knife: ['stab', 'slash', 'stab', 'back'], cleaver: ['over', 'slash', 'back'], pipe: ['slash', 'over', 'back'], bat: ['slash', 'over', 'back', 'over'], baton: ['over', 'slash', 'stab'], wrench: ['over', 'slash', 'back'], torch: ['stab', 'slash'], scalpel: ['stab', 'slash', 'stab', 'back'], saw: ['over', 'slash', 'over'], shovel: ['slash', 'over', 'back'], none: ['jab', 'kick', 'jab', 'butt'] };
const ATK_KIND = { psoglav: ['bite', 'claws'], ptica: ['bite', 'claws'], bik: ['butt'], blatar: ['hug', 'claws'], magma: ['hug', 'claws'], zabac: ['bite', 'claws'], utopljenik: ['hug', 'claws'], mutant: ['claws', 'bite', 'hug'], motoras: ['claws', 'claws', 'hug'], klipan: ['butt', 'claws'], gorionik: ['hug'], kiselinac: ['claws', 'hug'], mazutnik: ['hug', 'claws'], krojeni: ['butt', 'hug', 'claws'], trzaj: ['bite', 'claws'], infuz: ['hug', 'claws'], slepi: ['claws', 'bite', 'hug'], zaceper: ['claws', 'claws', 'kick'] };
function pickAtk(e) { const l = e.dog ? ['bite'] : ATK_KIND[e.kind] || ATK_WEAP[e.weapon || 'none'] || ['slash']; return l[Math.random() * l.length | 0]; }
// the same for a dog (people: strikePose)
function atkPose(a) {
  const W = a.dog ? 0.12 : 0.17, t = a.atkT, wind = t < W, u = wind ? t / W : 1, v = wind ? 0 : Math.min(1, (t - W) / 0.24), k = 1 - v, q = Math.min(1, v * 4);
  const o = { dx: 0, rot: 0, sc: 1, leg: 0, strike: !wind && v < 0.6, v };
  switch (a.atk) {
    case 'slash': o.rot = wind ? -1.1 * u : (-1.1 + 2.3 * q) * Math.min(1, k * 2); break;
    case 'back': o.rot = wind ? 1.2 * u : (1.2 - 2.4 * q) * Math.min(1, k * 2); break;
    case 'stab': o.dx = wind ? -4 * u : 8 * k; o.rot = wind ? 0.35 * u : 0; break;
    case 'jab': o.dx = wind ? -2 * u : 5 * k; o.rot = wind ? 0.5 * u : -0.55 * k; break;
    case 'over': o.sc = wind ? 1 + 0.28 * u : 1 + 0.28 * Math.max(0, 1 - q * 2); o.dx = wind ? -3 * u : 5 * k; break;
    case 'kick': o.dx = wind ? -2 * u : 1; o.rot = wind ? 0.3 * u : 0.3 * k; o.leg = wind ? 3 * u : 14 * k; break;
    case 'butt': o.dx = wind ? -6 * u : 11 * k; o.sc = wind ? 1 : 1 + 0.1 * k; break;
    case 'bite': o.dx = wind ? -5 * u : 10 * k; o.rot = wind ? 0 : Math.sin(v * 25) * 0.35 * k; break;
    case 'claws': o.dx = wind ? -2 * u : 5 * k; o.rot = wind ? -0.6 * u : Math.cos(v * 13) * -0.8 * k; break;
    case 'hug': o.dx = wind ? -3 * u : 7 * k; o.sc = wind ? 1 + 0.12 * u : 1 + 0.2 * k; break;
  }
  return o;
}
// cached tile path to a point (used to fetch a weapon off the floor)
function findPath(e, x, y) {
  const s0 = Math.floor(e.x / T) + Math.floor(e.y / T) * mw, gx = Math.floor(x / T), gy = Math.floor(y / T), hard = solid(gx, gy);
  const prev = new Map([[s0, -1]]), q = [s0];
  for (let h = 0; h < q.length && h < 700; h++) {
    const i = q[h], tx = i % mw, ty = (i / mw) | 0;
    if (hard ? dist(tx * T + 8, ty * T + 8, x, y) <= 18 : tx === gx && ty === gy) { const path = []; for (let c = i; c !== s0; c = prev.get(c)) path.unshift(c); return path; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = tx + dx, ny = ty + dy, ni = nx + ny * mw; if (!solid(nx, ny) && !prev.has(ni)) { prev.set(ni, i); q.push(ni); } }
  }
  return null;
}
function fleeStep(e, s) {
  if (!flow) return false;
  const tx = Math.floor(e.x / T), ty = Math.floor(e.y / T);
  if (!e.ft_ || (tx === e.ft_[0] && ty === e.ft_[1]) || Math.abs(tx - e.ft_[0]) + Math.abs(ty - e.ft_[1]) > 1) {
    let best = null, bv = flow[tx + ty * mw];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = tx + dx, ny = ty + dy; if (solid(nx, ny)) continue; const v = flow[nx + ny * mw]; if (v > bv) { bv = v; best = [nx, ny]; } }
    e.ft_ = best;
  }
  if (!e.ft_) return false;
  const cx = e.ft_[0] * T + 8, cy = e.ft_[1] * T + 8;
  e.ang = turnTo(e.ang, Math.atan2(cy - e.y, cx - e.x), 0.3); stepToward(e, cx, cy, s);
  return true;
}
// disarmed: go for a weapon on the floor; facing a gun, sometimes run for it. Returns true if it used the turn.
function unarmedAI(e, dt, dP) {
  if (e.weapon || e.dog || e.boss || e.windup > 0 || e.state === 'idle') return false;
  const p = player;
  e.wantT = (e.wantT || 0) - dt;
  if (e.wantT <= 0) {
    e.wantT = rand(0.3, 0.5); e.want = null; e.path = null;
    const near = items.filter(it => !it.flying && WEAP[it.type] && (WEAP[it.type].melee || it.ammo > 0) && dist(e.x, e.y, it.x, it.y) < 170 && !enemies.some(o => o !== e && o.alive && o.want === it))
      .sort((a, b) => dist(e.x, e.y, a.x, a.y) - dist(e.x, e.y, b.x, b.y)).slice(0, 3);
    for (const it of near) { const path = findPath(e, it.x, it.y); if (path && path.length < 16) { e.want = it; e.path = path; break; } }
  }
  if (e.want && items.indexOf(e.want) < 0) e.want = null;
  if (e.want) {
    const it = e.want, d = dist(e.x, e.y, it.x, it.y), hard = solid(Math.floor(it.x / T), Math.floor(it.y / T));
    if (d < (hard ? 20 : 8)) {
      e.pick = (e.pick || 0) + dt; e.ang = turnTo(e.ang, Math.atan2(it.y - e.y, it.x - e.x), 0.4);
      if (e.pick >= 0.3) { e.weapon = it.type; e.ammo = it.ammo; e.wb = it.wb || 0; e.kv = it.kv; e.reload = 0; items.splice(items.indexOf(it), 1); e.want = null; e.pick = 0; e.coward = undefined; e.react = 0.25; e.cd = Math.max(e.cd, 0.3); AudioSys.sfx('pickup'); }
      return true;
    }
    e.pick = 0;
    while (e.path.length && e.path[0] === Math.floor(e.x / T) + Math.floor(e.y / T) * mw && dist(e.x, e.y, (e.path[0] % mw) * T + 8, ((e.path[0] / mw) | 0) * T + 8) < 5) e.path.shift();
    const n = e.path[0], gx = n === undefined ? it.x : (n % mw) * T + 8, gy = n === undefined ? it.y : ((n / mw) | 0) * T + 8;
    e.ang = turnTo(e.ang, Math.atan2(gy - e.y, gx - e.x), 0.3); stepToward(e, gx, gy, Math.min(92 * dt, dist(e.x, e.y, gx, gy)));
    return true;
  }
  const w = WEAP[p.weapon || 'none'], gun = p.alive && w.gun && p.ammo > 0;
  if (gun && e.coward === undefined) e.coward = Math.random() < 0.6 ? rand(4, 7) : 0;
  if (gun && e.coward > 0 && dP < 240) { e.coward -= dt; e.scared = 0.2; if (fleeStep(e, 88 * dt)) return true; if (dP > 34) { e.ang = turnTo(e.ang, Math.atan2(p.y - e.y, p.x - e.x), 0.2); return true; } }
  return false;   // cornered, brave, or nothing to fear: fists
}
// the mire takes everybody the way it takes the hero: slowly while he walks, fast while he stands, faster still when he lies in it
function mireAI(e, dt) {
  const still = e.lx !== undefined && dist(e.x, e.y, e.lx, e.ly) < 12 * dt; e.lx = e.x; e.ly = e.y;
  if (e.aqua || e.mud || e.leap || groundAt(e.x, e.y) !== 's') { e.sink = Math.max(0, e.sink - dt * 1.6); e.wade = null; return false; }
  e.sink += dt * (e.down > 0 ? 0.75 : still ? 0.5 : 0.1);
  if (Math.random() < 0.25) particles.push({ x: e.x + rand(-7, 7), y: e.y + rand(-6, 6), vx: 0, vy: rand(-6, -2), life: rand(0.2, 0.5), col: '#6a7440', size: Math.random() < 0.3 ? 2 : 1 });
  if (e.sink >= 1) { kill(e, 0, 'drown', e.down > 0); return true; }
  if (e.nerve === undefined) e.nerve = e.dog ? 0.25 : Math.random() < 0.15 ? 0.93 : rand(0.3, 0.6);   // some notice too late
  if (e.down > 0 || e.stun > 0 || e.getup || (e.sink < e.nerve && !e.wade)) return false;
  // wades to the nearest firm ground and forgets everything else
  if (!e.wade || !e.wade.length) e.wade = wayOut(e); if (!e.wade || !e.wade.length) return false;
  const i = e.wade[0], cx = (i % mw) * T + 8, cy = ((i / mw) | 0) * T + 8;
  if (dist(e.x, e.y, cx, cy) < 3) { e.wade.shift(); return true; }
  e.windup = 0; e.scared = 0.2; if (e.state === 'idle') e.job = null; e.ang = turnTo(e.ang, Math.atan2(cy - e.y, cx - e.x), dt * 9); stepToward(e, cx, cy, Math.max(80, e.speed) * dt);
  return true;
}
function wayOut(e) {
  const s0 = Math.floor(e.x / T) + Math.floor(e.y / T) * mw, prev = new Map([[s0, -1]]), q = [s0];
  for (let h = 0; h < q.length && h < 500; h++) {
    const i = q[h], x = i % mw, y = (i / mw) | 0;
    if (map[y][x] !== 's') { const path = []; for (let c = i; c !== s0; c = prev.get(c)) path.unshift(c); return path; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = x + dx + (y + dy) * mw; if (!solid(x + dx, y + dy) && !prev.has(n)) { prev.set(n, i); q.push(n); } }
  }
  return null;
}
function updateEnemies(dt) {
  const p = player;
  for (const e of enemies) {
    if (!e.alive) continue;
    e.cd -= dt; e.swing -= dt; e.flash -= dt; e.scan -= dt; e.stun -= dt; e.scared = (e.scared || 0) - dt;
    if (e.atk) { e.atkT += dt; if (e.atkT > (e.atkW || 0.21) + 0.21) { e.atk = null; e.atkW = 0; } }
    if (e.toxic) tempLights.push({ x: e.x, y: e.y, r: 30, i: 0.4, ttl: 0.02, col: [90, 255, 110], px: true, g: 0.1 });
    if (e.magma) {   // glows, drips embers, scorches the floor
      tempLights.push({ x: e.x, y: e.y, r: 46, i: 0.7, ttl: 0.02, col: [255, 120, 30], px: true });
      if (Math.random() < 0.25) particles.push({ x: e.x + rand(-3, 3), y: e.y + rand(-3, 3), vx: rand(-10, 10), vy: rand(-25, -8), life: rand(0.2, 0.6), col: Math.random() < 0.5 ? '#ff8a20' : '#ffd040', decal: Math.random() < 0.2, size: 1 });
    }
    if (e.mud && Math.random() < 0.3 && dctx) dpx(e.x + rand(-3, 3), e.y + rand(-3, 3), e.kind === 'mazutnik' ? (Math.random() < 0.5 ? 'rgba(8,8,11,0.7)' : 'rgba(22,20,28,0.7)') : Math.random() < 0.5 ? '#3e3020' : '#4a3a28', 2);
    e.leapCd = (e.leapCd || 0) - dt;
    if (e.jolt > 0) e.jolt -= dt; if (e.held > 0) e.held -= dt;
    if (e.kind === 'majka') { motherAI(e, dt); continue; }
    if (e.robo && inView(e) && Math.random() < (e.state === 'idle' ? 0.05 : 0.16)) particles.push({ x: e.x - Math.cos(e.ang) * 7 + rand(-1, 1), y: e.y - Math.sin(e.ang) * 7 + rand(-1, 1), vx: -Math.cos(e.ang) * 18 + rand(-6, 6), vy: -Math.sin(e.ang) * 18 - 10, life: rand(0.4, 0.9), col: e.toxic ? 'rgba(130,200,60,0.4)' : 'rgba(40,38,38,0.5)', size: 2 });
    if (DUEL.has(e.kind)) { duelAI(e, dt); continue; }
    if (e.boss) { bossAI(e, dt); continue; }
    if (e.kind === 'hidra') { hydraAI(e, dt); continue; }
    if (hidden(e)) {   // waits under the surface
      if (e.state === 'idle' && p.alive && !p.tied && phaseTimer > 1.2 && dist(e.x, e.y, p.x, p.y) < e.lurk && (los(e.x, e.y, p.x, p.y) || dist(e.x, e.y, p.x, p.y) < 56)) e.state = 'hunt';
      if (e.state === 'idle') continue;
      e.job = null; e.react = 0.2; splash(e.x, e.y, L.liq === 'oil' ? '#15141b' : groundAt(e.x, e.y) === 's' ? '#3e4426' : '#4a7078'); AudioSys.sfx('splash'); if (VOICE[e.kind]) AudioSys.sfx(VOICE[e.kind]);
      if (hitsWall(e.x, e.y, e.r)) e.getup = freeNear(e, 6);
    }
    if (e.state !== 'idle' && !e.leap && !e.getup && p.alive) { const d = dist(e.x, e.y, p.x, p.y); if (d < 9) { const an = d < 0.5 ? e.ang + Math.PI : Math.atan2(e.y - p.y, e.x - p.x); moveActor(e, Math.cos(an) * 60 * dt, Math.sin(an) * 60 * dt); } }   // nobody stands inside the hero
    if (mireAI(e, dt)) continue;
    if (e.job && e.state !== 'idle') { if (hitsWall(e.x, e.y, e.r)) e.getup = freeNear(e); e.job = null; }
    if (e.leap && (e.down > 0 || e.stun > 0)) { e.leap = null; e.leapCd = 1; }
    if (e.trick && (e.down > 0 || e.stun > 0 && !e.robo)) endTrick(e);
    if (e.down > 0) { e.down -= dt; if (e.down <= 0) { e.state = 'hunt'; e.react = 0.2; } continue; }
    if (e.stun > 0) continue;
    if (e.getup) {   // gets off the sofa / down from the counter
      const g = e.getup, d = dist(e.x, e.y, g.x, g.y), st = 95 * dt;
      if (d <= st) { e.x = g.x; e.y = g.y; e.getup = null; } else { e.x += (g.x - e.x) / d * st; e.y += (g.y - e.y) / d * st; e.walk += st * 0.16; }
      if (e.state !== 'idle') e.ang = turnTo(e.ang, Math.atan2(p.y - e.y, p.x - e.x), dt * 8); continue;
    }
    if (e.kind === 'lisac' && gangAI(e, dt)) continue;
    if (e.mob && mobAI(e, dt)) continue;
    if (e.leap) { updateLeap(e, dt); continue; }
    if (e.trick) { updateTrick(e, dt); continue; }
    if (fires.length && !e.fireproof && fireDanger(e.x, e.y) > 0) { if (e.state === 'idle') { e.state = 'hunt'; continue; } fleeFire(e, (e.dog ? 130 : 90) * dt); }
    if (unarmedAI(e, dt, dist(e.x, e.y, p.x, p.y))) continue;
    // choose a target: the player first, otherwise the other faction
    const dP = dist(e.x, e.y, p.x, p.y), toP = Math.atan2(p.y - e.y, p.x - e.x);
    let tgt = null;
    if (e.scan <= 0) { e.scan = 0.25; e.foe = findHostile(e); }
    const foe = e.foe && e.foe.alive && dist(e.foe.x, e.foe.y, p.x, p.y) < WAR_VIEW ? e.foe : null;
    if (vip && vip.free && vip.alive && L.riot !== undefined && e.scan === 0.25) e.vipT = e.faction === 'cop' && !e.loyal && Math.random() < (L.vipAim || 0.12) && dist(e.x, e.y, vip.x, vip.y) < 110 && los(e.x, e.y, vip.x, vip.y) ? 1 : (e.vipT || 0) - 0.25;
    if (e.vipT > 0 && e.state !== 'idle' && vip && vip.alive) tgt = vip;
    else if (seesPlayer(e, dP, toP)) tgt = foe && dist(e.x, e.y, foe.x, foe.y) < dP * 0.6 ? foe : p;   // whoever is the closer problem
    else tgt = foe;
    // footsteps: animals hear them around corners and come; people in the same room look round
    let listening = false;
    if (!tgt && e.state === 'idle' && p.alive && !p.tied && phaseTimer >= 1.2) {
      const far = HEAR[e.kind], f = far && flow ? flow[Math.floor(e.x / T) + Math.floor(e.y / T) * mw] : -1;
      if (far ? f >= 0 && (f - 30) / 10 < far * (p.moving ? 1 : 0.3) : p.moving && dP < 85 && los(e.x, e.y, p.x, p.y)) {
        listening = true; e.heard = (e.heard || 0) + dt;
        if (far) { e.ang = turnTo(e.ang, toP, dt * 9); if (e.heard > 0.35) { e.state = 'hunt'; e.heard = 0; AudioSys.sfx(VOICE[e.kind] || 'growl'); } }
        else if (e.heard > (e.job && e.job.type === 'sit' ? 1.1 : 0.6)) e.ang = turnTo(e.ang, toP, dt * 5); else listening = false;
      } else e.heard = Math.max(0, (e.heard || 0) - dt);
    }
    if (tgt) { if (e.state !== 'alert') { if (e.robo && Math.random() < 0.6) AudioSys.sfx('rev'); e.state = 'alert'; e.react = (e.dog ? rand(0.04, 0.1) : rand(0.18, 0.34)) + ez(0, 0.22); } e.target = tgt; }
    else if (e.state === 'alert') { e.state = 'hunt'; e.target = null; }

    const tg = e.state === 'alert' ? e.target : p;
    const d = dist(e.x, e.y, tg.x, tg.y), toT = Math.atan2(tg.y - e.y, tg.x - e.x);
    if (e.windup > 0) {
      e.windup -= dt; const wt = e.wt || tg; const toW = Math.atan2(wt.y - e.y, wt.x - e.x);
      e.ang = turnTo(e.ang, toW, dt * 6);
      if (e.windup <= 0) {
        AudioSys.sfx('swing'); if (e.weapon === 'torch') torchFlame(e, false);
        const reach = (e.dog ? 12 : WEAP[e.weapon || 'none'].reach) + (wt.r || 4.5);
        if (wt.alive && dist(e.x, e.y, wt.x, wt.y) < reach + 2 && Math.abs(angDiff(e.ang, toW)) < 1.2 && los(e.x, e.y, wt.x, wt.y)) { const hot = e.magma || e.weapon === 'torch'; if (hot && wt === player) killPlayer(e.ang, 'fire'); else { if (wt.boss) angered(wt, e); hitActor(wt, e.ang, hot ? 'fire' : 'melee', false); } if (!hot && wt.kind !== 'hidra' && WEAP[e.weapon]) smearWeapon(e, 1.5); }
      }
      continue;
    }
    if (e.state === 'idle') { if (!listening) idleAI(e, dt); continue; }
    if ((!tgt || tgt === p) && soldierAI(e, dt, tgt === p, dP, toP)) continue;
    if (reloading(e, dt, tg, d)) { if (e.state === 'hunt' && p.alive && d > 150) followFlow(e, 45 * dt); continue; }
    if (e.state === 'alert') {
      e.ang = turnTo(e.ang, toT, dt * 10);
      if (e.react > 0) { e.react -= dt; continue; }
      const w = WEAP[e.weapon || 'none'];
      if (e.dog || w.melee) {
        const reach = e.dog ? 12 : w.reach;
        const sp = (e.dog ? e.speed : e.weapon ? e.speed : 76) * dt;
        if (startTrick(e, tg, d) || startLeap(e, tg, d)) continue;
        if (HEAR[e.kind] && d > 26) {   // never in a straight line: weaves in, circles while getting ready for the next jump
          const a = toT + ((e.leapCd || 0) > 0 && d < 70 ? 1.2 * e.flank : Math.sin(time * 4 + e.seed) * 0.6);
          if (!(fires.length && fireDanger(e.x + Math.cos(a) * 12, e.y + Math.sin(a) * 12) > 0) && tryMove(e, a, sp)) e.walk += sp * 0.16; else { e.flank = -e.flank; if (tg === p) followFlow(e, sp); else stepToward(e, tg.x, tg.y, sp); }
        }
        else if (d > reach - 3) { if (tg === p && fires.length && fireDanger(e.x + (tg.x - e.x) * 0.5, e.y + (tg.y - e.y) * 0.5, 14) > 0) followFlow(e, sp); else stepToward(e, tg.x, tg.y, sp); }
        if (d < reach + (tg.r || 4.5) && e.cd <= 0) { e.windup = (e.dog ? 0.12 : 0.17) * ez(1, 1.5); e.cd = e.dog ? 0.5 : 0.6; e.wt = tg; e.atk = pickAtk(e); e.atkT = 0; e.atkW = e.windup; }
      } else if (w.throwable) {
        if (d > 150) stepToward(e, tg.x, tg.y, 55 * dt);
        else if (d < 45) stepToward(e, e.x * 2 - tg.x, e.y * 2 - tg.y, 60 * dt);
        else if (e.cd <= 0 && !enemies.some(o => o.alive && o !== e && o.faction === e.faction && dist(o.x, o.y, tg.x, tg.y) < 40)) {
          throwObj(e, e.weapon, tg.x + rand(-10, 10), tg.y + rand(-10, 10), false); e.cd = rand(2.4, 3.4); e.swing = 0.14;
          if (--e.ammo <= 0) e.weapon = 'knife';
        }
      } else {
        if (startTrick(e, tg, d)) continue;
        const buddy = allyInLine(e, tg, d, e.weapon === 'shotgun' ? 9 : 4);
        if (buddy) { if (!tryMove(e, toT + Math.PI / 2 * e.flank, 60 * dt)) e.flank = -e.flank; else e.walk += 60 * dt * 0.16; }
        else if (d > w.range * 0.8) stepToward(e, tg.x, tg.y, 55 * dt);
        if (!buddy && e.cd <= 0 && Math.abs(angDiff(e.ang, toT)) < 0.25 && d < w.range + 20) {
          if (e.ammo <= 0) { startReload(e); continue; }
          if (L.weapon && rocketInLine(e.x, e.y, e.ang)) { if (!tryMove(e, toT + Math.PI / 2 * e.flank, 70 * dt)) e.flank = -e.flank; else e.walk += 70 * dt * 0.16; continue; }   // he knows what lies there
          pullTrigger(e, w);
        }
      }
    } else if (e.state === 'hunt' && p.alive) followFlow(e, (HEAR[e.kind] ? e.speed * 0.88 : 70) * dt);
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
// Two people cannot stand on the same spot: everybody pushes everybody else aside
const bodyR = o => o.kind === 'cow' ? 8 : o.r < 4 ? 3.5 : 5.4 * (o.kind === 'kentaur' ? 1.7 : o.scale || 1);
function crowd(maxPush = 2.4) {
  const A = [];
  if (player.alive) A.push({ o: player, r: 5, m: 0, hero: true });
  for (const e of enemies) if (e.alive && e.down <= 0 && !hidden(e) && !e.leap && !e.getup) A.push({ o: e, r: bodyR(e), m: e.boss || e.kind === 'hidra' ? 0 : e.state === 'idle' && e.job && e.job.type !== 'walk' ? e.job.type === 'sit' ? 0 : 0.01 : 1 });
  for (const n of npcs) if (n.alive) A.push({ o: n, r: bodyR(n), m: n.role === 'cast' ? 0 : n.state === 'calm' && (n.role === 'sleep' || n.role === 'sitter' || n.act === 'sit' || n.role === 'act' && n.act !== 'smoke' && n.act !== 'drink') ? 0 : n.state === 'calm' && n.role === 'act' ? 0.01 : 1 });
  const shove = (q, dx, dy) => {
    const o = q.o, v = Math.hypot(dx, dy); if (v > maxPush) { dx *= maxPush / v; dy *= maxPush / v; }
    const ox = o.x, oy = o.y; if (hitsWall(ox, oy, o.r)) return;
    o.x += dx; if (hitsWall(o.x, o.y, o.r)) o.x = ox; o.y += dy; if (hitsWall(o.x, o.y, o.r)) o.y = oy;
  };
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
    const a = A[i], b = A[j], R = a.r + b.r; let dx = b.o.x - a.o.x, dy = b.o.y - a.o.y; if (dx > R || dx < -R || dy > R || dy < -R) continue;
    let d = Math.hypot(dx, dy); if (d >= R || !(a.m + b.m)) continue;
    if (d < 0.05) { const q = (i * 2.4 + j) % TAU; dx = Math.cos(q); dy = Math.sin(q); d = 1; } else { dx /= d; dy /= d; }
    const ov = R - d, sl = ov * 0.3, k = a.m / (a.m + b.m), X = dx * ov - dy * sl, Y = dy * ov + dx * sl;   // a little sideways, so two people slip past each other
    if (k > 0) shove(a, -X * k, -Y * k); if (k < 1) shove(b, X * (1 - k), Y * (1 - k));
  }
}
function updateNpcs(dt) {
  for (const n of npcs) {
    if (!n.alive) continue;
    n.t -= dt;
    if (n.vip) { vipAI(n, dt); continue; }
    if (n.caged) { cagedAI(n, dt); continue; }
    if (n.role === 'cast') { if (n.atk && (n.atkT += dt) > 0.42) n.atk = null; continue; }
    if (n.role === 'sleep') continue;
    if (n.role === 'stroll' && n.state === 'calm') { strollAI(n, dt); continue; }
    if (fires.length && fireDanger(n.x, n.y) > 0) { fleeFire(n, Math.max(40, n.speed * 2.5) * dt); n.ang = turnTo(n.ang, Math.atan2(n.y - fires[0].y, n.x - fires[0].x), dt * 8); continue; }
    if (n.state === 'flee') {
      const away = Math.atan2(n.y - n.fy, n.x - n.fx), s = n.speed * (n.human ? 3.3 : 2.8) * dt;
      let moved = false;
      for (const off of [0, 0.5, -0.5, 1.1, -1.1, 1.7, -1.7]) { const a = away + off + Math.sin(time * 3 + n.homeX) * 0.25; if (tryMove(n, a, s)) { n.ang = turnTo(n.ang, a, dt * 10); moved = true; break; } }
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
    if (n.role !== 'wander') { n.ang = n.baseAng + Math.sin(time * 0.5 + n.homeX) * 0.2; continue; }
    if (n.t <= 0) {
      n.moving = !n.moving || Math.random() < 0.3; n.t = n.moving ? rand(0.6, 2) : rand(0.8, 3);
      if (n.moving) n.go = dist(n.x, n.y, n.homeX, n.homeY) > n.wr ? Math.atan2(n.homeY - n.y, n.homeX - n.x) + rand(-0.4, 0.4) : openDir(n.x, n.y) + rand(-0.5, 0.5);
    }
    if (n.go !== undefined) n.ang = turnTo(n.ang, n.go, dt * 5);
    if (n.moving) { if (!tryMove(n, n.go, n.speed * dt)) { n.moving = false; n.t = rand(0.8, 2.5); n.go = openDir(n.x, n.y, n.ang); } n.walk += n.speed * dt * 0.16; }
  }
}
function actFx(n) {
  const c = Math.cos(n.ang), sn = Math.sin(n.ang), at = (f, sd) => [n.x + c * f - sn * sd, n.y + sn * f + c * sd];
  if (n.act === 'smoke') {
    const up = smokeUp(n); n.ft = rand(0.35, 0.9); const [x, y] = up ? at(10, 0.5) : at(10, 4);   // the smoke rises from the burning end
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
// a bullet meets a wall: with some luck (by calibre and thickness) it comes out the other side
function punchWall(b) {
  const v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v;
  wallHole(b.x, b.y, false); wallAlarm(b);
  for (let k = 0; k < 6; k++) particles.push({ x: b.x - ux * 3, y: b.y - uy * 3, vx: -ux * rand(20, 70) + rand(-35, 35), vy: -uy * rand(20, 70) + rand(-35, 35), life: rand(0.15, 0.4), col: ['#b8b0a4', '#8a8278', '#d8d0c4'][k % 3], decal: k < 2, size: 1 });
  if (b.through || !b.pen) return false;
  b.through = true;
  let d = 0, x = b.x, y = b.y;
  while (d <= 36 && isWall(Math.floor(x / T), Math.floor(y / T))) { d += 1; x += ux; y += uy; }
  if (d > 36 || x < 0 || y < 0 || x >= mw * T || y >= mh * T) return false;
  if (Math.random() > b.pen * (d <= 20 ? 1 : 0.6)) return false;
  wallHole(x - ux * 2, y - uy * 2, true);
  for (let k = 0; k < 16; k++) particles.push({ x: x + ux * 2, y: y + uy * 2, vx: ux * rand(30, 150) + rand(-45, 45), vy: uy * rand(30, 150) + rand(-45, 45), life: rand(0.2, 0.55), col: ['#b8b0a4', '#8a5a48', '#d8d0c4', '#6a625a'][k % 4], decal: k % 3 === 0, size: k % 4 === 0 ? 2 : 1 });
  b.x = b.px = x + ux; b.y = b.py = y + uy; b.vx *= 0.8; b.vy *= 0.8;
  AudioSys.sfx('thud'); makeNoise(x, y, 90);
  return true;
}
function wallHole(x, y, big) {
  if (!dctx) return; x = Math.floor(x); y = Math.floor(y);
  dctx.fillStyle = 'rgba(200,190,175,0.7)'; dctx.fillRect(x - 1, y - 1, big ? 4 : 3, big ? 4 : 3);
  dctx.fillStyle = '#0c0a0c'; dctx.fillRect(x, y, big ? 2 : 1, big ? 2 : 1);
  if (big) { dctx.fillStyle = 'rgba(20,16,18,0.6)'; for (let k = 0; k < 4; k++) dctx.fillRect(x + randi(-4, 4), y + randi(-4, 4), 1, 1); }
}
function updateBullets(dt) {
  for (const b of bullets) {
    b.px = b.x; b.py = b.y; b.life -= dt;
    const steps = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 3);
    for (let s = 0; s < steps && b.life > 0; s++) {
      b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
      const tix = Math.floor(b.x / T) + Math.floor(b.y / T) * mw;
      if ((vodka.length || spills.length) && bulletVodka(b)) { b.life = 0; break; }
      if (opaqueAt(b.x, b.y)) {
        if (isWall(Math.floor(b.x / T), Math.floor(b.y / T))) { if (hitWeak(Math.floor(b.x / T), Math.floor(b.y / T), 1, b.vx, b.vy, b.isPlayer)) { b.life = 0; break; } if (punchWall(b)) continue; }
        atkNow = b.atk || null; const pr = propAt(b.x, b.y); if (pr && pr.type === 'majka') motherHit(b.x, b.y, Math.atan2(b.vy, b.vx), shotDmg(b.w) * (b.isPlayer ? 1 : 0.05), true); else if (pr) propHit(pr, b.x, b.y, Math.atan2(b.vy, b.vx), false);
        if (b.flare) { b.x -= b.vx * 0.02; b.y -= b.vy * 0.02; }
        for (let k = 0; k < 5; k++) particles.push({ x: b.x - b.vx * 0.005, y: b.y - b.vy * 0.005, vx: rand(-60, 60), vy: rand(-60, 60), life: rand(0.05, 0.15), col: '#ffd080', size: 1 });
        b.life = 0; break;
      }
      const ang = Math.atan2(b.vy, b.vx); atkNow = b.atk || null;
      if (tix !== b.lt) {   // crossing a low prop: half the time the bullet clips it (and flies on)
        b.lt = tix; const pr = propAt(b.x, b.y);
        if (pr && PROPS[pr.type].block === 1 && (/^(alienjar|pump|panel|feeder|gasbarrel|acidvat|embrion)$/.test(pr.type) || Math.random() < 0.5)) propHit(pr, b.x, b.y, ang, false);
      }
      for (const e of enemies) if (e.alive && e !== b.shooter && !hidden(e) && !(b.pierce && b.pierce.has(e)) && (dist(b.x, b.y, e.x, e.y) < e.r + 1 || e.kind === 'kentaur' && e.hx !== undefined && dist(b.x, b.y, e.hx, e.hy) < 9)) { if (blocked(e, ang)) { b.life = 0; break; } if (e.duck && b.shooter && dist(b.shooter.x, b.shooter.y, e.x, e.y) > 58 && lowCover(e.x, e.y, b.shooter.x, b.shooter.y)) { const d = dist(b.shooter.x, b.shooter.y, e.x, e.y), X = e.x + (b.shooter.x - e.x) / d * 12, Y = e.y + (b.shooter.y - e.y) / d * 12, pr = propAt(X, Y); if (pr) propHit(pr, X, Y, ang, false); b.life = 0; break; } if (b.shooter && b.shooter.faction && !mates(b.shooter, e)) { startWar(e.x, e.y, 260); if (e.boss) angered(e, b.shooter); } wallShot = !!b.through; hurt(e, ang, b.pierce ? 'harpoon' : 'gun', b.isPlayer, b.w); wallShot = false; if (b.pierce) b.pierce.add(e); else b.life = 0; break; }
      if (b.life > 0 && !b.isPlayer && !b.shooter.vip && player.alive && dist(b.x, b.y, player.x, player.y) < player.r) { if (shotPlayer(b, ang)) b.life = 0; }
      if (b.life > 0) for (const n of npcs) if (n.alive && !(n.vip && b.shooter && b.shooter.boss) && dist(b.x, b.y, n.x, n.y) < n.r + 0.5) { killNpc(n, ang, b.isPlayer); b.life = 0; break; }
    }
  }
  atkNow = null;
  for (const b of bullets) if (b.life <= 0 && b.flare && !b.lit) { b.lit = true; ignite(b.x, b.y, b.isPlayer); }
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
      const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * f.r; if (reachAt(f.sp, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.8) > f.R) continue;
      if (k === 0) particles.push({ x: f.x + Math.cos(a) * r, y: f.y + Math.sin(a) * r * 0.8 - 8, vx: rand(-8, 8), vy: rand(-26, -14), life: rand(0.6, 1.3), col: ['rgba(30,26,24,0.55)', 'rgba(50,44,40,0.45)'][randi(0, 1)], size: randi(2, 4) });
      else if (Math.random() < 0.5) particles.push({ x: f.x + Math.cos(a) * r, y: f.y + Math.sin(a) * r * 0.8 - 4, vx: rand(-14, 14), vy: rand(-60, -25), life: rand(0.2, 0.6), col: ['#ffd040', '#ff8a20', '#fff0a0'][randi(0, 2)], size: 1 });
    }
    atkNow = f.atk;
    const burns = o => o.alive && reachAt(f.sp, o.x, o.y) < f.r;
    for (const e of enemies) if (burns(e) && !e.fireproof) kill(e, Math.random() * TAU, 'fire', f.byPlayer);
    for (const n of npcs) if (burns(n)) killNpc(n, Math.random() * TAU, f.byPlayer);
    if (burns(player)) killPlayer(Math.random() * TAU);
    if (f.t <= 0) burnMark(f.sp, f.R);
  }
  atkNow = null;
  fires = fires.filter(f => f.t > 0);
}
const THROW_KILL = { knife: 0.5, shank: 0.5, cleaver: 0.7, axe: 0.8, scalpel: 0.5, saw: 0.45, shovel: 0.5 };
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
        // blades and axes can stick in and kill; anything else (or a hit with the handle) just knocks down
        if (Math.random() < (THROW_KILL[it.type] || 0)) { blowW = it.type; const hp = e.hp; hurt(e, an, 'melee', true); blowW = null; if ((!e.alive || e.hp < hp) && e.kind !== 'hidra') it.wb = Math.min(4.9, (it.wb || 0) + 2); if (!e.alive) { it.vx *= 0.15; it.vy *= 0.15; it.flying = false; break; } }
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
  let gone = false;
  for (const c of corpses) {
    if (!c.hydra && !blasts.length && groundAt(c.x, c.y) === 's') { c.sink = (c.sink || 0) + dt * 0.2; if (c.sink >= 1) gone = true; }   // the mire keeps the dead
    if (!c.vx && !c.vy) continue;
    const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt, bn = c.head ? -0.4 : 0;   // a head bounces off walls
    const in0 = bodyIn(c, c.x, c.y, c.ang);
    if (solidAt(nx, c.y) || bodyIn(c, nx, c.y, c.ang) > in0) c.vx *= bn; else c.x = nx;
    if (solidAt(c.x, ny) || bodyIn(c, c.x, ny, c.ang) > in0) c.vy *= bn; else c.y = ny;
    if (c.head) c.ang += c.spin * dt * Math.min(1, Math.hypot(c.vx, c.vy) / 60);
    if (c.smear && dctx) for (let k = c.part === undefined ? 0 : Math.random() < 0.4 ? 2 : 3; k < 3; k++) dpx(c.x + rand(-2.5, 2.5), c.y + rand(-2.5, 2.5), c.oil && k ? OILC[k] : Math.random() < 0.5 ? C.blood : C.blood2, 2);
    const f = Math.exp((c.head ? -3 : -7) * dt); c.vx *= f; c.vy *= f;
    if (Math.hypot(c.vx, c.vy) < 3) c.vx = c.vy = 0;
  }
  if (gone) corpses = corpses.filter(c => !(c.sink >= 1));
}
function updateParticles(dt) {
  for (const q of particles) {
    q.life -= dt;
    const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt;
    if (opaqueAt(nx, ny)) { if (q.decal && BLOODSET.has(q.col)) { wallBlood(nx, ny, q.col); q.decal = false; } q.vx = q.vy = 0; } else { q.x = nx; q.y = ny; }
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
          if (!isWall(Math.floor(px / T), Math.floor(py / T)) && !propAt(px, py) && los(e.x, e.y, px, py)) {
            const fn = e.col === 'oil' ? 'oil' : e.col === 'slime' ? 'slime' : e.col === 'grain' ? 'seeds' : 'puddle';
            if (e.col === 'milk') { dctx.fillStyle = 'rgba(240,240,230,0.5)'; dctx.fillRect(px - 3 | 0, py - 1 | 0, 6, 3); }
            else stain(fn, px, py);
          }
        }
      }
      continue;
    }
    if (e.type === 'spurt') {   // arterial spray from a fresh body, pulsing with the last heartbeats
      e.age += dt;
      if (e.t <= 0) {
        e.t = 0.025; const beat = Math.max(0, Math.sin(e.age * 9)), v = 40 + 120 * beat * Math.max(0, 1 - e.age / 1.6);
        if (v > 45) for (let k = 0; k < 2; k++) { const a = e.ang + rand(-0.25, 0.25); particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * v * rand(0.6, 1), vy: Math.sin(a) * v * rand(0.6, 1), life: rand(0.12, 0.35), col: e.oil ? OILC[randi(0, 2)] : Math.random() < 0.6 ? C.blood : '#b01414', decal: true, size: Math.random() < 0.3 ? 2 : 1 }); }
      }
      continue;
    }
    if (e.type === 'pool') {   // blood pool spreading under a body
      e.age += dt;
      if (e.t <= 0 && dctx) {
        e.t = 0.05; const rr = Math.min(e.max, 2 + e.age * 2.2);
        for (let k = 0; k < 4; k++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * rr; dpx(e.x + Math.cos(a) * d * 1.2, e.y + Math.sin(a) * d * 0.85, e.oil ? (Math.random() < 0.06 ? '#3a3648' : Math.random() < 0.6 ? '#0a0a0e' : '#17161c') : Math.random() < 0.7 ? '#5a0606' : '#6e0a0a', 2); }
      }
      continue;
    }
    if (Math.abs(e.x - cam.x) > W || Math.abs(e.y - cam.y) > H) continue;
    if (e.type === 'spark' && e.t <= 0) {
      e.t = rand(1.2, 4);
      for (let k = 0; k < 8; k++) particles.push({ x: e.x, y: e.y, vx: rand(-90, 90), vy: rand(-90, 90), life: rand(0.05, 0.2), col: Math.random() < 0.5 ? '#bfe0ff' : '#ffffff', size: 1 });
      tempLights.push({ x: e.x, y: e.y, r: 55, i: 0.9, ttl: 0.08, col: [140, 190, 255] });
      if (player && dist(e.x, e.y, player.x, player.y) < 140) AudioSys.sfx('zap');
    } else if (e.type === 'shower' && e.t <= 0) {   // a tap nobody turns off
      e.t = 0.05; const x = e.x + rand(-4, 4), y = e.y + rand(-3, 4); particles.push({ x, y: y - 5, vx: 0, vy: 45, life: 0.12, col: 'rgba(168,196,176,0.55)', size: 1 }); if (Math.random() < 0.4) particles.push({ x, y, vx: rand(-22, 22), vy: rand(-16, 12), life: 0.1, col: 'rgba(200,220,200,0.5)', size: 1 });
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
  if (onRoof()) return 0.3;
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
  updateStory(dt); if (phase === 'trans') return;
  updatePlayer(dt);
  flowTimer -= dt; if (flowTimer <= 0) { computeFlow(); flowTimer = 0.2; }
  const still = scene && scene.freeze; if (still) updateParticles(dt); else { armyClock(dt); if (L.mob) mobClock(dt); updateEnemies(dt); updateNpcs(dt); crowd(); crowd(); if (L.rats) updateRats(dt); }
  if (!still) { if (player.alive) trackFeet(player); for (const e of enemies) if (e.alive && !e.dog) trackFeet(e); for (const n of npcs) if (n.alive && n.human) trackFeet(n); updateBullets(dt); updateThrows(dt); updateFlung(dt); flyGlobs(dt); updateVodka(dt); updateRocket(dt); updateHazards(dt); updateGear(dt); updateBlasts(dt); updateFuel(dt); runBelts(dt); updatePools(dt); updateFumes(dt); updateItems(dt); bossHelp(dt); updateTrain(dt); updateParticles(dt); updateDebris(dt); updateCorpses(dt); updateWorldFx(dt); } if (redFlash > 0) redFlash -= dt;
  if (player.alive) {
    const [lx, ly] = lookLead(), tx = player.x + lx, ty = player.y + ly;
    const k = Math.min(1, dt * 8); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  }
  // rounded as one: the hero's dot plus a steady offset. Rounded apart, hero and world step in turns and he shivers
  const ox = cam.x - player.x, oy = cam.y - player.y; if (Math.abs(ox - lead.x) > 0.5) lead.x = sn(ox); if (Math.abs(oy - lead.y) > 0.5) lead.y = sn(oy);
  view.x = sn(player.x) + lead.x - W / 2; view.y = sn(player.y) + lead.y - H / 2;
  shake = Math.max(0, shake - dt * 12);

  const zi = zoneAt(player.x);
  if (zi !== zoneIdx) { if (zoneIdx >= 0) banner(L.zones[zi].name, ''); zoneIdx = zi; }

  updateGoal();
  if (phase === 'play' && cleared && player.alive && !player.tied && !scene && !oracle) for (const t of triggers) {
    if (player.x < t.x || player.y < t.y || player.x > t.x + t.w || player.y > t.y + t.h) continue;
    const carry = { weapon: player.weapon, ammo: player.ammo, shield: player.shield, wb: player.wb, kv: player.kv }; if (vip && vip.gun) { carry.vgun = vip.gun; carry.vammo = vip.ammo; }
    if (sectionIdx + 1 < LEVELS[levelIdx].sections) { AudioSys.sfx('pickup'); transition(() => loadSection(levelIdx, sectionIdx + 1, L.walk ? { weapon: 'knife', ammo: 0 } : carry)); }
    else if (levelIdx + 1 < LEVELS.length) startScene(leaveLevel(levelIdx), true, true);
    else { phase = 'end'; showMsg('END OF DEMO', `${tr('SCORE')} ${score} · [R]`); }
    break;
  }
}

// ---------------------------------------------------------------- the story
// A scene is a generator: every yield is one frame and gives back dt. scene.lock takes the controls from the hero.
const onRoof = () => !!(L.roofY && player && player.y > L.roofY);
function resetStory() { closeUp = closeTo = 0; scene = null; talk = null; bubbles = []; grave = oracle = null; waking = dark > 0; }
function say(o, text, t = 2.4) { bubbles = bubbles.filter(b => b.o !== o); bubbles.push({ o, text: tr(text), t }); }
function startScene(gen, lock, freeze) { scene = { gen, lock, freeze }; gen.next(); }
function* rest(t) { while (t > 0) t -= yield; }
function* walk(a, x, y, v) {   // straight there; gives up after a while instead of pushing a wall for ever
  for (let left = 7; left > 0 && dist(a.x, a.y, x, y) > 2;) { const dt = yield; left -= dt; const an = Math.atan2(y - a.y, x - a.x), s = Math.min(v * dt, dist(a.x, a.y, x, y)); a.ang = turnTo(a.ang, an, dt * 9); moveActor(a, Math.cos(an) * s, Math.sin(an) * s); a.walk += s * 0.16; }
}
function* speak(who, text) {   // letters come one by one; a click shows all of them, the next one goes on
  text = tr(text); talk = { who, text, n: 0 }; let t = 0; clickQ = false;
  for (;;) { const dt = yield; t += dt; const all = talk.n >= text.length; talk.n = Math.min(text.length, talk.n + dt * 30); if (clickQ && t > 0.12) { clickQ = false; if (all) break; talk.n = text.length; } if (all && (talk.w = (talk.w || 0) + dt) > 1.3 + text.length * 0.035) break; }
  talk = null;
}
function wakeUp() { if (phase !== 'play' || !L.street) return; scene = null; talk = null; dark = 1; transition(() => { tiedDone = false; loadSection(0, 0, { weapon: 'knife', ammo: 0 }); }); }

// the hero's cigarette in its real size: a third of the head long, half a pixel thick, with a thin shadow so that it is not lost on the snow.
// Drawn dot by dot along his look, so it stays sharp. The ember comes after the light and burns in the dark
const CIG = ['#b8783a', '#f6f2e6', '#ffffff', '#f6f2e6', '#ffffff', '#ff5a18'];
const cigDot = (p, k) => { const x = (p.pose === 'mouth' ? 5.5 : 6) + k * 0.5, y = p.pose === 'mouth' ? 0.5 : 4, c = Math.cos(p.ang), s = Math.sin(p.ang); return [sn(p.x + c * x - s * y), sn(p.y + s * x + c * y)]; };
const cigTip = p => cigDot(p, CIG.length - 1);
function drawCig(p, ember) {
  const dot = (k, d, c) => { const [x, y] = cigDot(p, k); ctx.fillStyle = c; ctx.fillRect(x, y + d, 0.5, 0.5); }, end = CIG.length - 1;
  if (ember) { dot(end, 0, p.pose === 'mouth' ? (Math.sin(time * 17) > 0 ? '#ffd070' : '#ff7a28') : '#e0480c'); return; }
  for (let k = 0; k <= end; k++) dot(k, 0.5, 'rgba(18,14,20,0.6)'); for (let k = 0; k <= end; k++) dot(k, 0, CIG[k]);
}
function exhale(p) {
  p.pose = 'rest'; const c = Math.cos(p.ang), s = Math.sin(p.ang);
  for (let k = 0; k < 16; k++) { const v = rand(10, 34), a = p.ang + rand(-0.3, 0.3); particles.push({ x: p.x + c * 7, y: p.y + s * 7, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.5, 1.5), col: k % 2 ? 'rgba(236,240,246,0.5)' : 'rgba(200,206,216,0.45)', size: 1 + k % 3 % 2 }); }
}
function* atTheGate() {
  const p = player, G = L.goalAt, by = { x: G.x, y: G.y + 3 }; yield;
  for (const n of npcs) if (n.role === 'act' && n.act === 'none') n.act = 'none';
  yield* walk(p, by.x, by.y, 70); p.ang = -Math.PI / 2;
  for (let k = 0; k < 2; k++) { p.pose = 'mouth'; AudioSys.sfx('ring'); tempLights.push({ x: G.x, y: G.y - 14, r: 46, i: 0.7, ttl: 0.8, col: [150, 255, 190] }); yield* rest(0.9); p.pose = null; yield* rest(0.7); }
  yield* speak('', 'You ring the bell. Nobody answers.');
  AudioSys.sfx('ring'); p.pose = 'mouth'; yield* rest(1.1); p.pose = null; yield* rest(1); yield* speak('', 'Still nobody.');
  closeTo = 1; yield* turn(p, Math.PI / 2 + 0.3); yield* rest(0.5);
  AudioSys.sfx('lighter'); p.smoke = 1; p.pose = 'mouth'; tempLights.push({ x: p.x, y: p.y + 8, r: 40, i: 0.9, ttl: 0.5, col: [255, 180, 80] }); yield* rest(1.4); exhale(p); yield* rest(1.4); p.pose = 'mouth'; yield* rest(1.1); exhale(p); yield* rest(1.1); closeTo = 0;
  // three of them, from the dark end of the fence
  const looks = [0, 1, 5].map(k => lookFor('gopnik', k)), gang = looks.map((pal, k) => { const n = mkNpc({ kind: 'gopnik', x: p.x - 184 - k * 15, y: p.y + 8 + [0, 9, 17][k], role: 'cast', ang: 0 }); n.pal = pal; npcs.push(n); return n; });
  const spots = [[-18, 1], [-7, 14], [11, 11]], step = gang.map((n, k) => walk(n, p.x + spots[k][0], p.y + spots[k][1], 54 + k * 3)); step.forEach(s => s.next());
  let left = step.slice(), look = false; while (left.length) { const dt = yield; left = left.filter(s => !s.next(dt).done); if (!look && gang[0].x > p.x - 90) { look = true; } if (look) p.ang = turnTo(p.ang, Math.atan2(gang[0].y - p.y, gang[0].x - p.x), dt * 4); }
  for (const n of gang) n.ang = Math.atan2(p.y - n.y, p.x - n.x);
  closeTo = 1; yield* speak('Gopnik', 'Hey, brother. Got a smoke?'); yield* speak('You', 'Just the one.'); p.pose = 'mouth'; yield* rest(0.5);
  yield* speak('Gopnik', "One. And even that one is God's gift.");
  // the beating: they stand on top of him and do not stop. pack() keeps all three close, wherever he falls or crawls
  const away = [Math.PI + 0.1, 2.05, 0.8], near = [12, 12, 12], bleed = (k, a) => bloodSplat(p.x + Math.cos(a) * 4, p.y + Math.sin(a) * 4, a, k);
  const pack = dt => gang.forEach((n, k) => {
    if (n.atk && n.atkT < 0.3) return; const x = p.x + Math.cos(away[k]) * near[k], y = p.y + Math.sin(away[k]) * near[k], d = dist(n.x, n.y, x, y);
    n.ang = turnTo(n.ang, Math.atan2(p.y - n.y, p.x - n.x), dt * 12); if (d > 1.5) { const a = Math.atan2(y - n.y, x - n.x), v = Math.min(d, 95 * dt); moveActor(n, Math.cos(a) * v, Math.sin(a) * v); n.walk += v * 0.16; }
  });
  const hold = function* (t) { while (t > 0) { const dt = yield; t -= dt; pack(dt); if (p.wound) p.wound.t += dt; } };
  const blow = function* (ks, atk, dmg, push, gap) {   // one of them, or two at the same time
    for (const k of ks) { const n = gang[k]; n.ang = Math.atan2(p.y - n.y, p.x - n.x); n.atk = atk; n.atkT = 0; n.atkW = 0.17; } AudioSys.sfx('swing'); yield* hold(0.17);
    for (const k of ks) { const a = Math.atan2(p.y - gang[k].y, p.x - gang[k].x); bleed(dmg, a); if (Math.random() < 0.5) bleed(dmg * 0.6, a + rand(-1.2, 1.2)); moveActor(p, Math.cos(a) * push, Math.sin(a) * push); gang[k].blood = Math.min(3, (gang[k].blood || 0) + 0.22); if (p.lie) p.ang += rand(0.06, 0.2) * (Math.random() < 0.5 ? -1 : 1); }
    AudioSys.sfx('punch'); AudioSys.sfx('thud'); shake = atk === 'over' ? 6 : 4; redFlash = atk === 'over' ? 0.2 : 0.1; p.blood = Math.min(4, (p.blood || 0) + 0.35); if (!p.lie) p.wound = { t: 0, ang: gang[ks[0]].ang }; yield* hold(gap);
  };
  closeTo = 0; p.beaten = true; p.pose = null; p.smoke = 0; dpx(p.x + 5, p.y + 4, '#e8e0d0', 2); for (const n of npcs) if (n.role !== 'cast' && dist(n.x, n.y, p.x, p.y) < 210) { n.state = 'flee'; n.fx = p.x; n.fy = p.y; n.t = 7; }
  yield* blow([0], 'butt', 0.5, 4, 0.22);   // on his feet: thrown from one to the other
  yield* blow([2], 'jab', 0.35, 4, 0.1); yield* blow([1], 'jab', 0.35, 3, 0.1); yield* blow([0], 'jab', 0.4, 4, 0.08); yield* blow([2], 'kick', 0.3, 4, 0.14); yield* blow([1], 'butt', 0.45, 3, 0.1); yield* blow([0], 'jab', 0.4, 3, 0.06); yield* blow([1, 2], 'jab', 0.5, 2, 0.12); yield* blow([0], 'over', 0.8, 5, 0.05);
  p.wound = null; p.lie = 'dead1'; p.ang = 2.7; near[0] = near[1] = near[2] = 11; AudioSys.sfx('thud'); AudioSys.sfx('shout'); shake = 6; for (let k = 0; k < 4; k++) dpx(p.x + rand(-12, 2), p.y + rand(2, 9), '#e8e0c8', 1); emitters.push({ type: 'pool', x: p.x - 4, y: p.y + 2, t: 0, ttl: 7, age: 0, max: 12 });
  yield* hold(0.35);
  for (const [ks, atk] of [[[0], 'kick'], [[2], 'kick'], [[1], 'kick'], [[0, 2], 'kick'], [[1], 'kick'], [[0], 'over']]) yield* blow(ks, atk, 0.4, 2, 0.1);
  for (let t = 0; t < 1.3;) { const dt = yield; t += dt; const v = 9 * dt; moveActor(p, Math.cos(p.ang) * v, Math.sin(p.ang) * v); pack(dt); if (Math.random() < 0.5) dpx(p.x + rand(-4, 4), p.y + rand(-3, 3), Math.random() < 0.5 ? C.blood : C.blood2, 2); }   // he tries to crawl away
  yield* blow([0], 'kick', 0.7, 4, 0.12); p.lie = 'dead0'; AudioSys.sfx('shout');   // turned over with a boot
  const order = [[1], [2], [0], [1, 2], [0], [2], [1], [0, 1], [2], [0], [1, 2], [0, 1, 2], [0], [2], [0, 1, 2]];
  for (let k = 0; k < order.length; k++) { yield* blow(order[k], k % 4 === 2 ? 'over' : 'kick', 0.4 + k * 0.02, 1.6, k > 11 ? 0.2 : 0.07); if (k === 5) emitters.push({ type: 'pool', x: p.x, y: p.y, t: 0, ttl: 7, age: 0, max: 15 }); if (k > 7) dark = Math.min(0.85, (k - 7) * 0.11); }
  while (dark < 1) { const dt = yield; pack(dt); dark = Math.min(1, dark + dt * 0.7); }
  AudioSys.sfx('thud'); yield* rest(0.4); AudioSys.sfx('thud'); yield* rest(1.3); wakeUp(); yield;
}
// ---- between the levels: a few words on a black screen, or with whoever stands beside him. Nothing else moves meanwhile
function* fadeOut(t) { while (dark < 1) dark = Math.min(1, dark + (yield) / t); }
function* leaveLevel(li) {
  const p = player, knife = { weapon: 'knife', ammo: 0 }; yield; AudioSys.sfx('pickup');
  if (li === 0 && enemies.some(e => e.yield && e.alive)) chief = 'spared';
  if (li === 0) {
    yield* fadeOut(0.8); yield* rest(0.3); yield* speak('You', "Ugh. What a mess I've got myself into."); yield* speak('You', 'I need to buy a new passport at the market.');
  } else if (li === 1) {
    yield* fadeOut(0.8); yield* rest(0.3); yield* speak('You', 'No passport here. They all say the same name.'); yield* speak('You', '"The Professor. He can make any paper."'); yield* speak('You', 'A captain in the Klimovo quarries knows him.'); yield* speak('You', 'The old storm drain goes all the way there.');
  } else if (li === 2) { yield* fadeOut(0.8); yield* rest(0.3); yield* speak('You', 'Behind bars. That means Korovniki prison.'); }
  else if (li === 3) {
    if (vip && vip.alive) {
      const a = Math.atan2(vip.y - p.y, vip.x - p.x); if (dist(p.x, p.y, vip.x, vip.y) > 24) yield* walk(vip, p.x + Math.cos(a) * 20, p.y + Math.sin(a) * 20, 90);
      vip.ang = Math.atan2(p.y - vip.y, p.x - vip.x); yield* turn(p, vip.ang + Math.PI);
    }
    yield* speak('Professor', 'You got me out. You will have your passport.'); yield* speak('You', 'When?'); yield* speak('Professor', 'First we must destroy the motor factory.'); yield* fadeOut(0.9);
  } else if (li === 4) {
    for (let k = 0; k < 4; k++) { AudioSys.sfx('boom'); shake = 7 + k * 2; redFlash = 0.2; tempLights.push({ x: p.x + rand(-60, 60), y: p.y + rand(-50, 50), r: 150, i: 1, ttl: 0.4, col: [255, 170, 80] }); yield* rest(0.42 - k * 0.07); }
    p.lie = 'dead1'; p.ang += 0.8; AudioSys.sfx('thud'); yield* fadeOut(0.5); yield* rest(1.4); yield* speak('', 'The factory is gone. So is everything else.'); yield* rest(0.6); yield* speak('Voice', 'This one is still breathing.'); yield* speak('Voice', 'Take him to Skobokino. Psychiatric ward.'); yield* rest(0.5);
  } else if (li === 5) {
    yield* fadeOut(0.9); yield* rest(0.3); yield* speak('You', 'So the Professor was one of them.'); yield* speak('You', 'No passport. And the whole city wants me dead.'); yield* speak('You', 'I have one chance left: get out of this city.'); yield* speak('You', 'To the station. To the platform. Any train.');
  }
  dark = 1; transition(() => { if (li === 1) { tiedDone = true; loadSection(2, -1, knife); return; } tiedDone = li !== 4; loadSection(li + 1, 0, knife); }); yield;
}
// the captain is finished, but he can still talk
function* askCaptain(c) {
  const p = player; yield; const a = Math.atan2(p.y - c.y, p.x - c.x); yield* walk(p, c.x + Math.cos(a) * 20, c.y + Math.sin(a) * 20, 60); yield* turn(p, Math.atan2(c.y - p.y, c.x - p.x));
  yield* speak('You', 'Where can I find the Professor?'); AudioSys.sfx('splash'); for (let k = 0; k < 5; k++) dpx(c.x + rand(-5, 5), c.y + rand(-5, 5), C.blood, 2); yield* rest(0.6);
  yield* speak('Captain', 'The Professor... he sits behind bars.'); yield* rest(0.4); oracle = null;
}
// ---- rats of the storm drain: they sit, dart about, run from the feet; once a whole river of them comes the other way
function updateRats(dt) {
  const p = player, Q = L.horde; if (Math.random() < dt * 2.2) AudioSys.sfx('squeak');
  if (Q && !Q.done && p.y > Q.y && p.x < Q.x) { Q.done = true; for (let k = 0; k < Q.n; k++) L.rats.push({ kind: 'rat', x: Math.max(8 * T, p.x - 190) - rand(0, 150), y: (k % 2 ? 18 : 23) * T + rand(4, 28), ang: 0, t: 9, v: rand(95, 150), walk: 0, run: true }); for (let k = 0; k < 4; k++) AudioSys.sfx('squeak'); }
  for (const r of L.rats) {
    const d = dist(r.x, r.y, p.x, p.y); r.t -= dt;
    if (r.run) { r.ang = Math.sin(time * 9 + r.v) * 0.35; if (r.t <= 0 || r.x > 66 * T) r.run = false; }
    else if (d < 30) { if (!r.scared && Math.random() < 0.25) AudioSys.sfx('squeak'); r.scared = true; r.ang = turnTo(r.ang, Math.atan2(r.y - p.y, r.x - p.x) + Math.sin(r.x) * 0.7, dt * 16); r.v = 105; r.t = 0.5; }
    else if (r.t <= 0) { r.scared = false; r.v = Math.random() < 0.55 ? 0 : rand(30, 85); r.t = r.v ? rand(0.2, 0.9) : rand(0.4, 2.6); if (r.v) r.ang += rand(-1.6, 1.6); }
    if (!r.v) continue; const nx = r.x + Math.cos(r.ang) * r.v * dt, ny = r.y + Math.sin(r.ang) * r.v * dt;
    if (!hitsWall(nx, ny, 2)) { r.x = nx; r.y = ny; } else if (!hitsWall(nx, r.y, 2)) r.x = nx; else if (!hitsWall(r.x, ny, 2)) r.y = ny; else if (!r.run) r.ang += 1.9;
    r.walk += r.v * dt * 0.2;
  }
}
// ---- thirty bald men in leather behind the gate of the first market. They want in; whoever lets them in had better run
const MOB_CRY = ['HEY! OPEN THE DOORS! NOW!', 'OPEN UP, QUICK!', 'ARE YOU DEAF? OPEN THE DOORS!', 'OPEN THE DOORS OR WE BREAK YOU!'], STALL = new Set(['counter', 'crate', 'cart', 'sack', 'barrel', 'bags']);
function mobClock(dt) {
  const M = L.mob, p = player, all = enemies.filter(e => e.mob && e.alive); M.t = (M.t || 0) + dt; if (!M.st) { M.st = 'wait'; M.cry = 0.6; M.n = 0; } if (!all.length) { L.mob = null; repaint(M.dirty || new Set()); return; }
  if (M.dirty && M.dirty.size && (M.paint = (M.paint || 0) - dt) <= 0) { M.paint = 1.5; repaint(M.dirty); M.dirty = new Set(); flowTimer = 0; lightCache.clear(); }
  if (M.st === 'wait') {
    const G = gates.find(q => q.id === 'mob'), gx = (G.x + G.w / 2) * T, gy = G.y * T + 8, near = dist(p.x, p.y, gx, gy);
    if (G.open) { M.st = 'rush'; M.t = 0; AudioSys.sfx('shout'); AudioSys.sfx('shout'); AudioSys.sfx('thud'); shake = 5; scare(gx, gy, 330); for (const e of all) { e.state = 'hunt'; e.war = true; e.job = null; } return; }
    if ((M.cry -= dt) <= 0) { M.cry = rand(2.1, 3); if (near < 210) { const f = all.slice().sort((a, b) => dist(a.x, a.y, gx, gy) - dist(b.x, b.y, gx, gy))[randi(0, 3)] || all[0]; say(f, MOB_CRY[M.n++ % MOB_CRY.length], 2); f.atk = 'jab'; f.atkT = 0; AudioSys.sfx('shout'); AudioSys.sfx('thud'); if (near < 120) shake = Math.max(shake, 2); } }
  } else if (M.st === 'rush') {
    if (all.some(e => dist(e.x, e.y, p.x, p.y) < 190 && los(e.x, e.y, p.x, p.y))) M.seen = M.t;
    if (!p.alive ? M.t > (M.deadT = M.deadT || M.t + 0.9) : M.t > 6 && M.t - (M.seen || 0) > 3 || M.t > 20) { M.st = 'wreck'; M.t = 0; for (const e of all) e.goal = null; }
  } else if (M.st === 'wreck' && (M.t > 60 || !liveProps.some(q => !q.gone && STALL.has(q.type)))) { M.st = 'scatter'; for (const e of all) { e.goal = null; e.way = null; e.mobT = rand(0, 1.5); } }
}
// the bald men beat everybody who is not one of them: traders, buyers, the men of the market, the hero. Whoever is nearest, and not all thirty the same one
function gangAI(e, dt) {   // true: he is busy with somebody else than the hero
  if (gangWaits() || e.windup > 0) return false; e.preyT = (e.preyT || 0) - dt;
  if (e.preyT <= 0 || e.prey && !e.prey.alive) {
    e.preyT = rand(0.3, 0.5); let best = null, bs = 1e9;
    const look = (o, far, k) => { const d = dist(e.x, e.y, o.x, o.y); if (d > far || d * k >= bs || !los(e.x, e.y, o.x, o.y)) return; let s = d * k; for (const q of enemies) if (q !== e && q.alive && q.prey === o) s += o === player ? 22 : 40; if (o === e.prey) s -= 30; if (s < bs) { bs = s; best = o; } };
    if (player.alive && !player.fall) look(player, 230, 1.1);
    for (const n of npcs) if (n.alive && !n.vip && !n.caged && n.role !== 'cast') look(n, 170, n.human ? 1 : 2.5);
    for (const o of enemies) if (o.alive && o.kind !== 'lisac' && !o.boss && !hidden(o)) look(o, 190, 1);
    if (!best && (Math.floor(e.seed) & 1 || !player.alive)) {   // nobody in sight: every second one goes through the rows and looks for more
      for (const o of [...npcs, ...enemies]) { if (!o.alive || o.kind === 'lisac' || o.boss || o.vip || o.caged || hidden(o) || o.role === 'cast' || o.human === false || o.noWay > time) continue; let d = dist(e.x, e.y, o.x, o.y); if (d > 620) continue; for (const q of enemies) if (q !== e && q.alive && q.prey === o) d += 90; if (o === e.prey) d -= 60; if (d < bs) { bs = d; best = o; } }
      if (best) { e.preyT = 1.2; if (best !== e.prey && !findPath(e, best.x, best.y)) { best.noWay = time + 8; best = null; } }
    }
    e.prey = best;
  }
  const o = e.prey; if (!o || o === player || !o.alive) return false;
  if (e.job) { if (hitsWall(e.x, e.y, e.r)) { e.getup = freeNear(e); e.job = null; return true; } e.job = null; }
  e.state = 'hunt'; e.war = true; e.goal = null; const d = dist(e.x, e.y, o.x, o.y), a = Math.atan2(o.y - e.y, o.x - e.x), reach = WEAP[e.weapon || 'none'].reach, v = (e.weapon ? e.speed : 84) * dt; e.ang = turnTo(e.ang, a, dt * 9);
  if (d > reach - 3) { if (e.detour > time || d > 30 && !los(e.x, e.y, o.x, o.y)) foeWalk(e, o, v); else if (tryMove(e, a, v)) e.walk += v * 0.16; else e.detour = time + 0.9; }
  if (d < reach + (o.r || 4.5) && e.cd <= 0) { e.windup = 0.17 * ez(1, 1.3); e.cd = 0.6; e.wt = o; e.atk = pickAtk(e); e.atkT = 0; e.atkW = e.windup; if (o.human === undefined) { o.war = true; if (o.state === 'idle') o.state = 'hunt'; } }
  return true;
}
function mobAI(e, dt) {   // true: he has used his turn
  const M = L.mob, p = player; if (!M) { e.mob = false; e.state = 'idle'; return false; }
  if (M.st === 'wait') { e.state = 'idle'; const G = gates.find(q => q.id === 'mob'); e.ang = turnTo(e.ang, Math.atan2(G.y * T + 8 - e.y, (G.x + 1.5) * T - e.x) + Math.sin(time * 2 + e.seed) * 0.2, dt * 4); if (dist(e.x, e.y, (G.x + 1.5) * T, G.y * T) > 40 && Math.sin(time * 1.3 + e.seed * 3) > 0.6) e.walk += dt * 6; return true; }
  const seen = p.alive && dist(e.x, e.y, p.x, p.y) < (M.st === 'rush' ? 230 : 95) && los(e.x, e.y, p.x, p.y);
  if (M.st === 'rush') { if (p.alive) { if (e.state === 'idle') e.state = 'hunt'; if (!seen && e.windup <= 0) { followFlow(e, e.speed * dt); return true; } return false; } return e.windup <= 0; }
  if (seen || e.windup > 0) { if (e.state === 'idle') e.state = 'hunt'; return false; }
  e.state = 'hunt'; const go = (x, y, v) => { if (los(e.x, e.y, x, y) && dist(e.x, e.y, x, y) < 30) { e.ang = turnTo(e.ang, Math.atan2(y - e.y, x - e.x), 0.25); stepToward(e, x, y, v); } else foeWalk(e, { x, y }, v); };
  if (M.st === 'wreck') {
    const q = e.goal; if (!q || q.pr.gone || propGrid[q.x + q.y * mw] < 0 || (e.goalT += dt) > 9) {
      let best = null, bd = 1e9; for (const pr of liveProps) { if (pr.gone || !STALL.has(pr.type) || pr.noWay > time) continue; const P = PROPS[pr.type]; for (let y = pr.y; y < pr.y + P.h; y++) for (let x = pr.x; x < pr.x + P.w; x++) { if (propGrid[x + y * mw] < 0) continue; const d = dist(e.x, e.y, x * T + 8, y * T + 8) + (enemies.some(o => o !== e && o.alive && o.goal && o.goal.x === x && o.goal.y === y) ? 130 : 0); if (d < bd) { bd = d; best = { pr, x, y }; } } }
      if (q && e.goalT > 9 && !q.pr.gone) q.pr.noWay = time + 12; e.goal = best; e.goalT = 0; e.way = null; e.blows = 0; if (!best) { e.walk += 0; return true; }
    }
    const t = e.goal, x = t.x * T + 8, y = t.y * T + 8; if (dist(e.x, e.y, x, y) > 19) { go(x, y, 88 * dt); return true; }
    e.ang = turnTo(e.ang, Math.atan2(y - e.y, x - e.x), dt * 12); if (e.cd > 0) return true;
    e.cd = rand(0.34, 0.5); e.atk = e.weapon ? 'over' : 'kick'; e.atkT = 0.15; e.atkW = 0; AudioSys.sfx('chop'); propHit(t.pr, x, y, e.ang, true); if (inView({ x, y })) shake = Math.max(shake, 1.5);
    if (++e.blows >= 3) { M.dirty = M.dirty || new Set(); tearTiles([[t.x, t.y, t.pr]], e.x, e.y, M.dirty); AudioSys.sfx('crack'); e.goal = null; }
    return true;
  }
  if ((e.mobT -= dt) > 0) return true;   // scatter: everybody to his own corner of the market, then he stands about like any other thug
  if (!e.goal) { for (let k = 0; k < 40 && !e.goal; k++) { const x = randi(1, mw - 2), y = randi(1, mh - 2); if (!solid(x, y) && flow && flow[x + y * mw] >= 0 && flow[x + y * mw] < 1e6) e.goal = { x: x * T + 8, y: y * T + 8 }; } e.goalT = 0; if (!e.goal) return true; }
  if (dist(e.x, e.y, e.goal.x, e.goal.y) < 14 || (e.goalT += dt) > 22) { e.mob = false; e.goal = e.way = null; e.state = 'idle'; e.look = openDir(e.x, e.y); e.job = { type: 'walk', hx: e.x, hy: e.y, t: rand(0.2, 2), path: null, R: 7 }; return true; }
  if (los(e.x, e.y, e.goal.x, e.goal.y)) go(e.goal.x, e.goal.y, 0); if (!e.way || time > e.wayT) { const w = findPath(e, e.goal.x, e.goal.y); if (!w) e.goal = null; } if (e.goal) foeWalk(e, e.goal, 74 * dt); return true;
}
function* turn(a, to) { for (let t = 0; t < 0.5;) { const dt = yield; t += dt; a.ang = turnTo(a.ang, to, dt * 7); } }

// what is left for the major after the ward: the hero stands over him and relieves himself on the body. Seen from behind and above
function* lastWord(c) {
  const p = player; yield; const quiet = () => p.alive && !enemies.some(e => e.alive && e.state !== 'idle' && dist(e.x, e.y, p.x, p.y) < 170 && los(e.x, e.y, p.x, p.y));
  const a0 = Math.atan2(p.y - c.y, p.x - c.x); let to = null; for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const x = c.x + Math.cos(a0 + o) * 20, y = c.y + Math.sin(a0 + o) * 20; if (!hitsWall(x, y, 5) && los(x, y, c.x, c.y)) { to = { x, y }; break; } }
  if (!to) return;
  const w = walk(p, to.x, to.y, 60); w.next(); for (;;) { const dt = yield; if (!quiet() || w.next(dt).done) break; }
  yield* turn(p, Math.atan2(c.y - p.y, c.x - p.x)); if (!quiet()) return;
  p.pose = 'low'; p.moving = false; AudioSys.sfx('click'); yield* rest(0.5); let snd = 0;
  for (let t = 0; t < 3.6 && quiet();) {
    const dt = yield; t += dt; if ((snd -= dt) <= 0) { snd = 0.16; AudioSys.sfx('pee'); }
    const k = t > 3 ? Math.max(0, Math.sin(t * 16)) : 1, a = p.ang + Math.sin(t * 1.9) * 0.22, L_ = 15 + Math.sin(t * 2.7) * 3; if (Math.random() > k) continue;
    p.stream = { a, len: L_ * (t > 3 ? 0.6 : 1), t: 0.05 }; const x = p.x + Math.cos(a) * L_, y = p.y + Math.sin(a) * L_;
    particles.push({ x, y, vx: rand(-26, 26), vy: rand(-26, 26), life: rand(0.08, 0.2), col: '#e0c850', size: 1 }); if (Math.random() < 0.6) dpx(x + rand(-4, 4), y + rand(-3, 3), Math.random() < 0.5 ? 'rgba(196,170,60,0.4)' : 'rgba(150,126,40,0.4)', 2);
  }
  p.stream = null; yield* rest(0.35); AudioSys.sfx('click'); p.pose = null;
}
function updateStory(dt) {
  const p = player; if (waking) { dark = Math.max(0, dark - dt / (player.tied ? 2.6 : 0.7)); if (!dark) waking = false; }
  for (const b of bubbles) b.t -= dt; bubbles = bubbles.filter(b => b.t > 0 && b.o.alive); if (p.stream && (p.stream.t -= dt) <= 0) p.stream = null;
  if (p.fall) { fallOn(dt); return; }
  if (closeUp !== closeTo) closeUp = closeTo > closeUp ? Math.min(closeTo, closeUp + dt * 1.6) : Math.max(closeTo, closeUp - dt * 1.6);
  if (scene) {
    if (!p.alive) { scene = null; talk = null; p.pose = null; }
    else { const s = scene; p.moving = false; if (s.gen.next(dt).done && scene === s) { scene = null; p.pose = null; p.stream = null; } }
    if (p.smoke) {   // the smoke drifts off to the side, not over his face
      const [x, y] = cigTip(p); tempLights.push({ x, y, r: 26, i: 0.7, ttl: 0.02, col: [255, 120, 40], px: true, g: p.pose === 'mouth' ? 0.26 : 0.12 });
      if (Math.random() < dt * 9) particles.push({ x, y, vx: rand(5, 13), vy: rand(-13, -5), life: rand(0.7, 1.5), col: 'rgba(226,230,238,0.5)', size: 1 });
    }
    if (L.street) tempLights.push({ x: p.x, y: p.y, r: 80, i: 0.85, ttl: 0.02 });
    return;
  }
  if (phase !== 'play' || !p.alive || p.tied) return;
  if (L.street) { if (phaseTimer > 0.5 && dist(p.x, p.y, L.goalAt.x, L.goalAt.y) < 30) startScene(atTheGate(), true); return; }
  if (grave) { if (!corpses.includes(grave)) grave = null; else if (!grave.vx && !grave.vy && !p.stomp && !p.wound && dist(p.x, p.y, grave.x, grave.y) < 95 && los(p.x, p.y, grave.x, grave.y) && !enemies.some(e => e.alive && e.state !== 'idle' && dist(e.x, e.y, p.x, p.y) < 190 && los(e.x, e.y, p.x, p.y))) { const c = grave; if ((c.calm = (c.calm || 0) + dt) > 0.8) { grave = null; startScene(lastWord(c), true); } } else grave.calm = 0; }
  if (oracle) { const o = oracle, near = dist(p.x, p.y, o.x, o.y); if (!o.vx && !o.vy && !p.stomp && !p.wound && (near < 70 && los(p.x, p.y, o.x, o.y) || near < 30) && enemies.every(e => !e.alive || hidden(e) || e.state === 'idle' || dist(e.x, e.y, p.x, p.y) > 200) && (o.calm = (o.calm || 0) + dt) > 0.7) { startScene(askCaptain(o), true, true); return; } }
  if (L.tip && !L.tip.said && dist(p.x, p.y, L.tip.x, L.tip.y) < 66) { L.tip.said = true; const n = npcs.find(q => q.kind === 'drunk'); if (n) say(n, L.tip.text, 4.5); }
  if (L.hatches) for (const h of L.hatches) if (p.x > h.x * T && p.x < (h.x + h.w) * T && p.y > h.y * T && p.y < (h.y + h.h) * T) {
    AudioSys.sfx('pickup'); transition(() => { phase = 'play'; phaseTimer = 0; fadeIn = 0.35; p.x = h.to[0] * T + 8; p.y = h.to[1] * T + 8; p.ang = h.ang; cam.x = p.x; cam.y = p.y; bullets = []; flowTimer = 0; lightCache.clear(); banner(h.name, ''); }); return;
  }
  if (L.ledge) {   // the side of the coach is round and wet: one foot too far and he is under the train
    let dx = 0, dy = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (groundAt(p.x + a * 3, p.y + b * 3) === 'W') { dx += a; dy += b; }
    if (dx || dy) { const n = Math.hypot(dx, dy); p.fall = { t: 0, dx: dx / n, dy: dy / n, train: true }; p.stomp = null; AudioSys.sfx('shout'); AudioSys.sfx('wind'); return; }
  }
  if (L.roofY && groundAt(p.x, p.y) === 'V' && onRoof()) {
    let dx = 0, dy = 0; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; if (groundAt(p.x + Math.cos(a) * 14, p.y + Math.sin(a) * 14) === 'V') { dx += Math.cos(a); dy += Math.sin(a); } }
    const n = Math.hypot(dx, dy) || 1; p.fall = { t: 0, dx: dx / n, dy: dy / n }; p.stomp = null; AudioSys.sfx('shout'); AudioSys.sfx('wind');
  }
  if (onRoof() && Math.random() < dt * 0.35) AudioSys.sfx('wind');
  if (L.roofY) { for (const i of items) if (!i.flying && groundAt(i.x, i.y) === 'V') i.lost = true; if (items.some(i => i.lost)) items = items.filter(i => !i.lost); }
}
// nine floors, no heart helps here
function fallOn(dt) {
  const p = player, f = p.fall; if (f.done) return; f.t += dt;
  if (f.train) {   // only a few metres down, but the ground is moving
    p.x += (f.dx * 62 - trainV * 0.25 * f.t / 0.5) * dt; p.y += f.dy * 62 * dt; p.ang += dt * 6 * (f.dy < 0 ? -1 : 1); if (f.t < 0.5) return;
    f.done = true; p.alive = false; p.shield = false; shake = 6; redFlash = 0.35; corpses.push({ v: 1, x: p.x, y: p.y, ang: p.ang, pal: heroPal(), scale: 0.84, blood: 4 }); gibs(p.x, p.y, Math.PI, 10); gore(p.x, p.y, Math.PI, 1); AudioSys.sfx('thud'); AudioSys.sfx('boom'); AudioSys.sfx('die');
    if (phase === 'play') { phase = 'dead'; phaseTimer = 0; showMsg('DEAD', '[R]'); } return;
  }
  p.x += f.dx * 34 * dt; p.y += f.dy * 34 * dt; p.ang += dt * 5;
  if (f.t < 1.5) return; f.done = true; p.alive = false; p.shield = false; shake = 4; redFlash = 0.3; AudioSys.sfx('thud'); AudioSys.sfx('boom'); AudioSys.sfx('die'); for (let k = 0; k < 26; k++) dpx(p.x + rand(-4, 4), p.y + rand(-3, 3), Math.random() < 0.5 ? C.blood2 : '#3a0606', 1);
  if (phase === 'play') { phase = 'dead'; phaseTimer = 0; showMsg('DEAD', '[R]'); }
}
function drawFall() { const f = player.fall, k = f.train ? 1 - 0.16 * Math.min(1, f.t / 0.5) : Math.max(0.16, 1 - f.t / 1.5 * 0.84); if (f.train && f.done) return; drawActor(player, heroPal(), f.done ? 'dead1' : 'balance', true, k); }

// ---- the police chief on floor 1: beaten, he begs. The way out is open; only the hero decides
const PLEAS = ["Wait! Don't. Please.", 'I have a daughter. She is six.', 'The door is open. Just go.', "I never saw you. I swear.", 'It is New Year. Please.'];
function giveUp(e, ang) {
  e.hp = 1; e.yield = { t: 0, n: 0, next: 0.5, open: false }; e.groggy = 0; e.bs = null; e.loading = false; e.hop = 0; e.blood = 4; e.war = false; e.state = 'hunt'; score += 5000; shake = 8; hitstop = Math.max(hitstop, 0.12);
  AudioSys.sfx('shout'); AudioSys.sfx('death'); bloodSplat(e.x, e.y, ang, 1.6); gibs(e.x, e.y, ang, 5); emitters.push({ type: 'pool', x: e.x, y: e.y, t: 0, ttl: 6, age: 0, max: 11 }); moveActor(e, Math.cos(ang) * 6, Math.sin(ang) * 6);
}
function yieldAI(e, dt) {
  const Y = e.yield, p = player, d = dist(e.x, e.y, p.x, p.y), toP = Math.atan2(p.y - e.y, p.x - e.x); Y.t += dt; e.stun = e.down = 0;
  Y.free = mouse.down ? 0 : (Y.free || 0) + dt; if (!Y.open && (Y.t > 1 && Y.free > 0.4 || Y.t > 3.5)) Y.open = true;   // the blows that were already on their way do not count
  e.ang = turnTo(e.ang, toP, dt * 3);
  if (d < 46 && Y.t > 1 && tryMove(e, toP + Math.PI, 9 * dt) && Math.random() < 0.25) dpx(e.x + rand(-3, 3), e.y + rand(-3, 3), Math.random() < 0.5 ? C.blood : C.blood2, 2);   // pushes himself away on the floor
  if ((Y.next -= dt) <= 0 && d < 150 && los(e.x, e.y, p.x, p.y)) { say(e, PLEAS[Y.n++ % PLEAS.length], 2.6); Y.next = 3.3; }
}
function drawYield(e) {   // sits on the floor, legs out in front, open hands
  ctx.save(); ctx.translate(sn(e.x), sn(e.y)); ctx.rotate(e.ang); drawLeg(12, -3, e.pal); drawLeg(10, 4, e.pal); ctx.restore();
  const h0 = e.hop, a0 = e.ang; e.hop = -0.08; e.ang += Math.sin(time * 23) * 0.025; drawActor(e, e.pal, 'beg', true, e.scale); e.ang = a0; e.hop = h0;
}
// the major a few weeks later: pyjamas, bandage, and the drip stand he leans on
function drawLame(e, B, open, run, wind) {
  const swing = B && B.k === 'smash', a0 = e.ang; if (open) e.hop = -0.08 + Math.sin(time * 8) * 0.02; if (wind) e.ang += Math.sin(time * 40) * 0.03 * wind; if (!open && !B) e.ang += Math.sin(time * 6) * 0.09;
  const f = run ? 17 : wind && B.k === 'charge' ? 8 : open ? 10 : 6, s = run || open ? 0 : -11, wk = swing ? 'pipe' : open || B && B.k === 'charge' ? 'grab' : 'pm';
  const at = (x, y) => [sn(e.x + Math.cos(e.ang) * x - Math.sin(e.ang) * y), sn(e.y + Math.sin(e.ang) * x + Math.cos(e.ang) * y)], P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }, [X, Y] = at(f, s), [hx, hy] = at(2, -5);
  drawActor(e, e.pal, wk, false, e.scale); if (!swing) {
    P(X - 4, Y - 0.5, 9, 2, '#14181a'); P(X - 0.5, Y - 4, 2, 9, '#14181a'); P(X - 3.5, Y, 8, 1, '#7e8a90'); P(X, Y - 3.5, 1, 8, '#7e8a90'); P(X - 1, Y - 1, 3, 3, '#c8d0d4'); P(X + 1, Y - 6, 5, 6, '#14181a'); P(X + 1.5, Y - 5.5, 4, 5, '#b8c4b0'); P(X + 1.5, Y - 3, 4, 2.5, '#a83028');   // cross of wheels, pole, the bag
    for (let k = 0; k <= 9; k++) { const u = k / 9; P(sn(X + 3 + (hx - X - 3) * u), sn(Y + (hy - Y) * u + Math.sin(u * 3.1) * 3), 1, 1, '#b04038'); }
  }
  const [bx, by] = at(-5, 4); P(bx - 2, by - 2, 4, 4, '#d8d2bc'); P(bx - 1, by - 1, 2, 2, '#8a1c18'); e.ang = a0;
}
// ---- people of the prologue and of the room
function strollAI(n, dt) {
  if (scene && Math.abs(n.x - player.x) < 84 && (player.x - n.x) * n.dir > 0) n.dir = -n.dir;   // nobody wants to walk past that
  const s = n.pace * dt; n.ang = turnTo(n.ang, n.dir > 0 ? 0 : Math.PI, dt * 6); if (dist(n.x + n.dir * 12, n.y, player.x, player.y) < 13) { n.t = 0.4; n.y += (n.y < player.y ? -1 : 1) * s * 0.7; if (hitsWall(n.x, n.y, n.r)) n.y = n.homeY; }
  n.y += clamp(n.homeY - n.y, -s * 0.3, s * 0.3); const x = n.x; n.x += n.dir * s; if (hitsWall(n.x, n.y, n.r)) { n.x = x; const y = n.y; n.y += s * (n.flip || 1); if (hitsWall(n.x, n.y, n.r)) { n.y = y; n.flip = -(n.flip || 1); } } n.walk += s * 0.16;
  if (n.x < 26 && n.dir < 0 || n.x > mw * T - 26 && n.dir > 0) { n.dir = -n.dir; n.homeY = n.y; }
}
const RUGS = { dama: ['#6e5a44', '#5c4a38', '#806a50'], dama2: ['#7a3a34', '#64302c', '#8e4a40'], dama3: ['#4a5a48', '#3e4c3c', '#5a6c56'] };
function drawSleeper(n) {   // out cold on a mattress, a coat or a blanket thrown over; it rises and falls
  drawActor(n, n.pal, 'dead1s', true); const q = RUGS[n.kind] || RUGS.dama, b = Math.sin(time * 1.3 + n.y) > 0 ? 0.5 : 0; ctx.save(); ctx.translate(sn(n.x), sn(n.y)); ctx.rotate(n.ang);
  for (let x = -11; x < 4; x++) { const h = 5 + Math.abs(Math.sin(x * 1.7 + n.y)) * 1.5 + b; ctx.fillStyle = '#120e10'; ctx.fillRect(x, -h - 0.5, 1, h * 2 + 1); ctx.fillStyle = q[(x + 11) % 5 === 0 ? 1 : 0]; ctx.fillRect(x, -h, 1, h * 2); ctx.fillStyle = q[2]; ctx.fillRect(x, -h, 1, 1); if (x === 3) { ctx.fillStyle = q[2]; ctx.fillRect(x, -h, 1, h * 2); } } ctx.restore();
}
// ---- on top of the picture: snow, words over heads, the line at the bottom
function drawSnow() {
  if (!L.snow && !onRoof()) return; const roof = onRoof(), n = roof ? 130 : 90;
  for (let k = 0; k < n; k++) { const z = 0.6 + (k % 5) * 0.16, v = roof ? 62 : 20, x = ((k * 97.3 + time * v * z + Math.sin(time * 0.8 + k) * 9 - view.x * z) % (W + 8) + W + 8) % (W + 8) - 4, y = ((k * 53.9 + time * 30 * z - view.y * z) % (H + 8) + H + 8) % (H + 8) - 4; ctx.fillStyle = k % 3 ? 'rgba(226,232,242,0.75)' : 'rgba(178,190,212,0.6)'; ctx.fillRect(sn(x), sn(y), k % 5 > 3 ? 2 : 1, k % 5 > 3 ? 2 : 1); }
}
function lineBox(who, text, sub) {
  const y = H - 42; ctx.fillStyle = 'rgba(6,5,8,0.86)'; ctx.fillRect(10, y, W - 20, 28); ctx.fillStyle = '#6a1418'; ctx.fillRect(10, y, W - 20, 1); ctx.fillRect(10, y + 27, W - 20, 1);
  if (who) PX.text(ctx, tr(who), 17, y + 6, { c: who === 'You' ? '#ffd860' : '#ff5060' }); PX.text(ctx, text, who ? 17 : W / 2, y + (who ? 17 : sub ? 6 : 12), { a: who ? -1 : 0, c: '#ffffff' }); if (sub) PX.text(ctx, sub, W / 2, y + 17, { a: 0, c: '#ffd860' });
}
function drawTalk() {
  for (const b of bubbles) { const w = PX.width(b.text), x = clamp(b.o.x - view.x, w / 2 + 6, W - w / 2 - 6), y = clamp(b.o.y - view.y - 24, 40, H - 30); ctx.fillStyle = 'rgba(6,5,8,0.8)'; ctx.fillRect(Math.round(x - w / 2) - 4, Math.round(y) - 3, w + 8, 11); PX.text(ctx, b.text, x, y, { a: 0, c: '#ffffff' }); }
  if (player.stream) { const s = player.stream; ctx.fillStyle = '#e8d060'; for (let k = 5; k < s.len; k += 0.5) { const u = k / s.len; ctx.fillRect(sn(player.x + Math.cos(s.a) * k - view.x), sn(player.y + Math.sin(s.a) * k - view.y - Math.sin(u * 3.1) * 2), 1, 1); } }
  if (phase === 'title') return; if (talk) lineBox(talk.who, talk.text.slice(0, Math.ceil(talk.n)));
  else if (player.tied && (L.cellRoom || L.wakeText) && dark < 0.45) lineBox('', ...(L.wakeText || ['You managed to sneak a knife in with you.', 'Use RMB to cut the ropes.']).map(tr));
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
const lightCvs = document.createElement('canvas'); lightCvs.width = W + 1; lightCvs.height = H + 1;
const lctx = lightCvs.getContext('2d');

const lightCache = new Map();
// light as rows of 4 px blocks in a few brightness steps, only where the source can see: [x, y, width, strength]
function blockLight(x, y, r) {
  const X = Math.floor(x / 4), Y = Math.floor(y / 4), n = Math.max(2, Math.round(r / 8) * 2), key = X + ',' + Y + ',' + n;
  let out = lightCache.get(key); if (out) return out;
  if (lightCache.size > 400) lightCache.clear();
  out = []; const cx = X * 4 + 2, cy = Y * 4 + 2;
  for (let j = -n; j <= n; j++) {
    let run = null;
    for (let i = -n; i <= n; i++) {
      const a = Math.atan2(j, i), d = Math.hypot(i, j) / (n * (0.84 + 0.1 * Math.sin(a * 3 + X) + 0.06 * Math.sin(a * 7 + Y)));   // uneven edge, no perfect circle
      const h = Math.abs(Math.sin((X + i) * 12.9898 + (Y + j) * 78.233) * 43758.5453) % 1;
      let k = d >= 1 ? 0 : Math.round((1 - d) * 5 + (h - 0.5) * 0.9) / 5;
      if (k > 0 && !los(cx, cy, cx + i * 4, cy + j * 4)) k = 0;
      if (run && run[3] === k) run[2] += 4; else { run = k > 0 ? [(X + i) * 4, (Y + j) * 4, 4, k] : null; if (run) out.push(run); }
    }
  }
  lightCache.set(key, out); return out;
}
function renderLighting() {
  const amb = ambientDark(); if (amb <= 0.01) return;
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, W + 1, H + 1); const vx = Math.floor(view.x), vy = Math.floor(view.y);
  lctx.fillStyle = `rgba(4,3,10,${amb})`; lctx.fillRect(0, 0, W + 1, H + 1);
  lctx.globalCompositeOperation = 'destination-out';
  const punch = (x, y, r, i) => {
    const sx = x - vx, sy = y - vy; if (sx < -r || sy < -r || sx > W + r || sy > H + r || i <= 0) return;
    const g = lctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    g.addColorStop(0, `rgba(0,0,0,${Math.min(1, i)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g; lctx.fillRect(sx - r, sy - r, r * 2, r * 2);
  };
  if (player.alive) punch(player.x, player.y, 64, 0.8);
  for (const l of lights) punch(l.x, l.y, l.r, l.cur);
  const off = (x, y, r) => x < view.x - r || y < view.y - r || x > view.x + W + r || y > view.y + H + r;
  const blocks = (g, x, y, r, col, a) => { const X = g === lctx ? vx : view.x, Y = g === lctx ? vy : view.y; if (!off(x, y, r)) for (const [bx, by, w, k] of blockLight(x, y, r)) { g.fillStyle = `rgba(${col},${Math.min(1, a * k).toFixed(2)})`; g.fillRect(bx - X, by - Y, w, 4); } };
  for (const t of tempLights) if (t.px) blocks(lctx, t.x, t.y, t.r, '0,0,0', t.i); else punch(t.x, t.y, t.r, t.i);
  for (const f of fires) blocks(lctx, f.x, f.y, f.r * 3 + 30, '0,0,0', 0.95 + Math.random() * 0.15);
  ctx.drawImage(lightCvs, vx - view.x, vy - view.y);
  ctx.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, col, a) => {
    const sx = x - view.x, sy = y - view.y; if (sx < -r || sy < -r || sx > W + r || sy > H + r) return;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
  };
  for (const l of lights) if (l.col) glow(l.x, l.y, l.r * 0.8, l.col, 0.16 * l.cur * (0.4 + amb));
  for (const t of tempLights) if (t.col) { if (t.px) blocks(ctx, t.x, t.y, t.r, t.col, t.g || 0.3); else glow(t.x, t.y, t.r, t.col, 0.3); }
  for (const f of fires) blocks(ctx, f.x, f.y, f.r * 3 + 20, [255, 110, 20], 0.36 + Math.random() * 0.06);
  ctx.globalCompositeOperation = 'source-over';
}

// pixel flame tongues, drawn after lighting so the fire is self-lit
function drawFires() {
  const rows = ['#fff6c0', '#ffe070', '#ffb030', '#ff7a18', '#e8400c', '#a81c08'];
  for (const f of fires) {
    const ox = sn(f.x) - view.x, oy = sn(f.y) - view.y;
    if (ox < -60 || oy < -60 || ox > W + 60 || oy > H + 60) continue;
    const k = f.r / f.R, fade = Math.min(1, f.t);
    for (const t of f.tongues) {
      if (t.rr > k + 0.05) continue;
      const bx = ox + Math.round(t.dx * f.R), by = oy + Math.round(t.dy * f.R);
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
const burntPal = p => p.burnt || (p.burnt = Object.assign({}, p, { id: p.id + '~', char: true }));
function drawPool(q) {
  if (q.x < view.x - 50 || q.y < view.y - 50 || q.x > view.x + W + 50 || q.y > view.y + H + 50) return;
  const tick = Math.floor(time * 3);
  for (const [x, y, c, h] of q.sp.list) {
    if (c >= q.r) continue;
    const k = c / q.r + (h - 0.5) * 0.16;
    ctx.fillStyle = k > 0.88 ? '#12381a' : k > 0.7 ? '#1f6428' : k > 0.4 ? '#2c8432' : '#3a9c38'; ctx.fillRect(x, y, 2, 2);
    if (k < 0.8 && ((h * 997 | 0) + tick) % 41 === 0) { ctx.fillStyle = '#b8f090'; ctx.fillRect(x, y, h < 0.5 ? 2 : 1, 1); }
  }
}
function drawActor(a, pal, wk, dead, scale) {
  if (!dead) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(sn(a.x) + 1, sn(a.y) + 1.5, 5.5 * (scale || 1), 5 * (scale || 1), 0, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(sn(a.x), sn(a.y));
  let ang = a.ang; const ps = !dead && !a.stomp && (a.atk || a.mv) ? strikePose(a, wk) : null;
  const hurtK = !dead && a.wound ? Math.max(0, 1 - a.wound.t / 0.9) : 0;   // doubled over, swaying
  if (hurtK) ang += Math.sin(a.wound.t * 13) * 0.3 * hurtK;
  if (!ps && !dead && a.swing > 0) ang += -0.7 + 1.5 * (a.swing / 0.14);
  if (!dead && a.seed && FREAK.has(a.kind) && !a.atk && !a.leap) { const q = (time + a.seed * 7) % 2.7; if (q < 0.22) ang += Math.sin(q * 85) * 0.13; }   // something is wrong in that head
  ctx.rotate(ang);
  if (scale && scale !== 1) ctx.scale(scale, scale);
  if (!dead && a.sink > 0) { const k = 1 - 0.3 * a.sink; ctx.scale(k, k); }
  if (!dead && a.duck) ctx.scale(0.84, 0.88);
  if (!dead && a.hop < 0) ctx.scale(1 + a.hop, 1 + a.hop);   // only down: a man who gets bigger seems to jump
  if (!dead && a.leap) {
    const l = a.leap, S = LEAPS[a.kind];
    if (l.ph === 'crouch') { const u = Math.min(1, l.t / leapWind(S)); ctx.translate(-4 * u, 0); ctx.scale(1 - 0.16 * u, 1 + 0.08 * u); }
    else if (l.ph === 'air') { const u = 1 + (S.charge ? 0.05 : 0.3) * Math.sin(Math.min(1, l.go / l.len) * Math.PI); ctx.scale(u, u); if (S.fly) { drawLeg(11, 2, pal); drawLeg(8, -3, pal); } }
    else ctx.scale(0.92, 1.04);
  }
  if (!dead && a.trick) trickPose(a);
  if (hurtK) { ctx.translate(-1.5 * hurtK, 0); ctx.scale(1 - 0.12 * hurtK, 1 - 0.05 * hurtK); }
  if (!dead && a.stomp) {
    const S = a.stomp, D = STOMPS[S.kind], h = D.hits[Math.min(S.k, D.hits.length - 1)], pre = S.k < D.hits.length ? clamp(1 - (h - S.t) / 0.12, 0, 1) : 0;
    const post = S.k > 0 ? clamp(1 - (S.t - D.hits[S.k - 1]) / 0.15, 0, 1) : 0, end = S.k >= D.hits.length;
    if (D.pose === 'kick') { const back = end ? 0 : clamp(S.t / 0.16, 0, 1), hit = end ? clamp(1 - (S.t - D.hits[0]) / 0.24, 0, 1) : clamp((S.t - 0.19) / 0.07, 0, 1); ctx.rotate(-0.3 * back * (1 - hit) + 0.25 * hit); ctx.translate(2 * hit, 0); drawBoot(3 - 9 * back * (1 - hit) + 9 * hit, 1.5, pal, 1 + 0.12 * hit); }
    else if (D.pose === 'leg') {   // the knee comes up towards the viewer, then the boot goes down on the head
      const down = end || (S.k && post > 0.35), up = end ? 0 : clamp((S.t - (S.k ? D.hits[S.k - 1] + 0.08 : 0)) / 0.1, 0, 1) * (pre > 0.75 ? 1 - (pre - 0.75) * 4 : 1);
      ctx.translate(down ? 1.5 : -1.5 * up, 0); if (S.kind === 'throat' && end) ctx.rotate(Math.sin(clamp((S.t - h) / 0.2, 0, 1) * TAU) * 0.22);   // the heel turns on the neck
      drawBoot(down ? 9 * Math.max(post, end ? 0.75 : 0.8) : 1 + 6 * (1 - up), 1.5, pal, 1 + 0.32 * up);
    }
    else if (D.pose === 'plunge') { const up = end ? 0 : clamp(S.t / 0.2, 0, 1) * (pre > 0.6 ? 1 - (pre - 0.6) * 2.5 : 1); ctx.translate(-1.5 * up + (end ? 1 : 0), 0); ctx.scale(1 + 0.14 * up, 1 + 0.14 * up); }
    else if (D.pose === 'stab') ctx.translate(post > pre ? 6 * post : -5 * pre, 0);
    else if (D.pose === 'over') { const up = 1 + 0.32 * pre * (end ? 0 : 1); ctx.rotate(post > pre ? 0.25 * post : -0.45 * pre); ctx.scale(up, up); ctx.translate(post > pre ? 5 * post : -3 * pre, 0); }
    else if (D.pose === 'swing') ctx.rotate(end ? 1.5 - 0.6 * (1 - post) : -1.5 * clamp(S.t / 0.16, 0, 1) + 1.6 * clamp((S.t - 0.18) / 0.06, 0, 1));
    else if (S.kind === 'slam') ctx.translate(end ? 2 * post : -2.5 * slamLift(S), 0);
    else if (D.pose === 'hold') { const u = end ? post : clamp(S.t / h, 0, 1); ctx.translate(end ? 0 : -1 * u, 0); ctx.rotate(end ? 0.55 * post : Math.sin(S.t * 46) * 0.05 * u - 0.3 * u * u); }
    else if (D.pose === 'aim') ctx.translate(-2.5 * post, 0);
  }
  if (!dead && wk !== 'tied' && !a.stomp) {   // legs + shoes, stepping
    const s = Math.round(Math.sin(a.walk) * 5) / 2, legs = pal.legs || '#1d1d22';
    if (ps) {   // he steps into the blow; the kicking leg is drawn long, with its boot
      const foot = (f, y) => { const x = f - 2; ctx.fillStyle = '#0a0709'; ctx.fillRect(Math.min(x, -1) - 0.5, y - 0.5, Math.max(x, -1) - Math.min(x, -1) + 5, 3.5); ctx.fillStyle = legs; ctx.fillRect(Math.min(x, -1), y, Math.max(x, -1) - Math.min(x, -1) + 3, 2.5); ctx.fillStyle = '#121014'; ctx.fillRect(x + 2.5, y, 2.5, 2.5); };
      foot(s + ps.fl, -4); if (ps.leg > 0.5) drawBoot(ps.leg, 2, pal, 1.05); else foot(-s + ps.fr, 1.5);
    } else {
    ctx.fillStyle = legs; ctx.fillRect(s - 2, -4, 3.5, 2.5); ctx.fillRect(-s - 2, 1.5, 3.5, 2.5);
    ctx.fillStyle = '#121014'; ctx.fillRect(s + 1, -4, 1.5, 2.5); ctx.fillRect(-s + 1, 1.5, 1.5, 2.5); }
  }
  const bl = Math.min(4, Math.floor(a.blood || 0));
  if (ps) drawStrike(a, a.burnt ? burntPal(pal) : pal, wk, a.burnt ? 0 : bl, WEAP[wk] && wk === a.weapon ? wbOf(a) : 0, ps); else
  ctx.drawImage(getSprite(a.burnt ? burntPal(pal) : pal, wk, a.burnt ? 0 : bl, !dead && (WEAP[wk] && wk === a.weapon || wk === 'aps2') ? wbOf(a) : 0, wk === 'knife' && a.kv || 0), -16, -16, 32, 32);
  if (!dead && a.trick && a.trick.ph === 'wind') { const k = TRICKS[a.kind].k, t = { fan: 'tin', lob: 'jar' }[k]; if (t) { ctx.save(); ctx.translate(6, 5); flungShape(t); if (k === 'fan') { ctx.translate(0, 2); ctx.rotate(0.3); flungShape(t); } ctx.restore(); } }   // what he is about to throw
  if (!dead && a.bottle) { for (const [x, y, w, h, c] of [[-2, -7.5, 5, 3, '#15121a'], [-1.5, -7, 4, 2, sh(pal.j, -12)], [2.5, -8, 2.5, 3, '#15121a'], [3, -7.5, 1.5, 2, pal.skin]]) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); } ctx.save(); ctx.translate(5, -8); ctx.rotate(Math.PI / 2); bottleArt(0, 0); ctx.restore(); }   // in the free hand, held out to the side
  if (!dead && a.stomp && STOMPS[a.stomp.kind].pose === 'plunge') drawPlunge(a.stomp);
  if (wk === 'tied') { ctx.fillStyle = '#b8945a'; ctx.fillRect(-2, -7, 1, 15); ctx.fillRect(1, -7, 1, 15); ctx.fillRect(-4, -1, 2, 3); }
  if (a.flash > 0) { const fx = (WEAP[wk] && WEAP[wk].len) || 10; const fy = wk === 'aps2' ? (a.hand ? 3 : -3) : /^(pm|pistol|tt|aps|ray|zipgun|nailgun)$/.test(wk) ? 1 : 3; ctx.fillStyle = '#ff9a30'; ctx.fillRect(fx, fy - 2, 4, 4); ctx.fillStyle = '#ffe680'; ctx.fillRect(fx, fy - 1, 3, 2); ctx.fillStyle = '#fff'; ctx.fillRect(fx, fy - 0.5, 2, 1); }
  ctx.restore();
  if (!dead && a.sink > 0.04) drawSink(a);
  if (!dead && a.shieldman) drawShield(a);
}
// how high the head is held, 0..1: slowly up, then down at once
const slamLift = S => S.k ? 0 : S.t < 0.4 ? clamp((S.t - 0.1) / 0.2, 0, 1) : clamp(1 - (S.t - 0.4) / 0.06, 0, 1);
// a pipe held upright in both fists, seen from above: long while it is lifted, short once it stands in the chest
function drawPlunge(S) {
  const D = STOMPS[S.kind], h = D.hits[0], end = S.k > 0, up = end ? clamp((S.t - h - 0.22) / 0.16, 0, 1) * 0.6 : clamp(S.t / 0.2, 0, 1) * (S.t > h - 0.06 ? 0.4 : 1), L = 1.5 + 8 * up;   // pulled out again at the end
  const R = (x, y, w, q, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, q); };
  R(6.5 - L, -1.5, L + 2.5, 3, '#0a0709'); R(7 - L, -1, L + 1.5, 2, '#8a8a80'); R(7 - L, -1, L + 1.5, 0.5, '#b8b8ac'); R(6.5 - L, -1.5, 2.5, 3, '#5a5a54'); R(7 - L, -1, 1.5, 2, '#17171a');
  if (end) R(7.5, -1, 1.5, 2, '#8a1010');
  for (let k = 0; k < wbOf(player) * 2; k++) R(7 - L + ((k * 5) % 9) * L / 9, k % 2 ? -1 : 0, 1, 1, k % 3 ? '#8a0e0e' : '#6a0808');
  for (const y of [-2.5, 0.5]) { R(5, y, 2.5, 2, '#0a0709'); R(5.5, y + 0.25, 1.5, 1.5, PAL.player.skin); }
}
// the hero's leg seen from above: thigh, shin, laced boot. z > 1: lifted towards the viewer
function drawBoot(x, y, pal, z) {
  const leg = pal.legs || '#1d1d22', dir = x < 0 ? -1 : 1, L = Math.abs(x), R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
  ctx.save(); ctx.translate(0, y); ctx.scale(dir, 1);
  if (L > 1) { R(-1, -2, L * 0.55 + 1, 4, '#0a0709'); R(L * 0.5, -1.75, L * 0.5 + 0.5, 3.5, '#0a0709'); R(-0.5, -1.5, L * 0.55, 3, leg); R(L * 0.5, -1.25, L * 0.5, 2.5, leg); R(-0.5, 0.5, L * 0.55, 1, 'rgba(0,0,0,0.25)'); R(L * 0.5, 0.25, L * 0.5, 1, 'rgba(0,0,0,0.25)'); R(L * 0.5 - 0.5, -1.5, 0.5, 3, 'rgba(255,255,255,0.12)'); }
  ctx.translate(L, 0); ctx.scale(dir * z, z);
  if (z > 1.05) R(-2.5, -1, 6, 4.5, 'rgba(0,0,0,0.25)');
  R(-2.5, -2, 6.5, 4, '#0a0709'); R(4, -1.5, 0.5, 3, '#0a0709'); R(-2, -1.5, 5.5, 3, '#2c211a'); R(3.5, -1, 0.5, 2, '#4a382c'); R(1.5, -1.5, 2, 1, '#4a382c'); R(-2, 1, 5.5, 0.5, '#17100c'); for (let k = 0; k < 3; k++) R(-1 + k, -0.5, 0.5, 1, '#8a7a68');
  ctx.restore();
}
// a kicking leg in the actor's own frame: trouser + boot
function drawLeg(len, y, pal) {
  const x = Math.min(0, len), w = Math.abs(len);
  ctx.fillStyle = '#0a0709'; ctx.fillRect(x - 0.5, y - 2, w + 4.5, 4.5);
  ctx.fillStyle = pal.legs || '#1d1d22'; ctx.fillRect(x, y - 1.5, w, 3.5);
  ctx.fillStyle = '#3a2c22'; ctx.fillRect(len, y - 1.5, 3.5, 3.5); ctx.fillStyle = '#5a4636'; ctx.fillRect(len + 0.5, y - 1.5, 2.5, 1);
}
function drawAnimal(n, dead) {
  const s = animalSprite(n.kind);
  ctx.save(); ctx.translate(sn(n.x), sn(n.y)); ctx.rotate(n.ang + (dead ? 0.4 : 0));
  if (!dead && n.atk) { const ps = atkPose(n); ctx.translate(ps.dx, 0); ctx.rotate(ps.rot); }
  if (!dead && n.leap) { const l = n.leap; if (l.ph === 'crouch') ctx.scale(0.8, 1.12); else if (l.ph === 'air') { const u = 1 + 0.35 * Math.sin(Math.min(1, l.go / l.len) * Math.PI); ctx.scale(u * 1.12, u); } }
  if (!dead && n.kind === 'chicken' && n.state === 'flee') ctx.translate(0, Math.round(Math.sin(time * 40)));
  if (!dead && n.kind === 'rott') ctx.translate(Math.round(Math.sin(n.walk * 2)), 0);
  ctx.drawImage(s, -Math.floor(s.width / 2), -Math.floor(s.height / 2));
  if (dead) { ctx.fillStyle = 'rgba(60,0,0,0.35)'; ctx.fillRect(-s.width / 2, -s.height / 2, s.width, s.height); }
  ctx.restore();
}
function drawNpc(n) {
  if (!n.human) { drawAnimal(n, false); return; }
  if (n.state === 'cower') {
    ctx.save(); ctx.translate(Math.round(n.x + Math.sin(time * 50) * 0.6), sn(n.y)); ctx.rotate(n.ang);
    ctx.drawImage(getSprite(n.pal, 'tied'), -16, -16, 32, 32); ctx.restore(); return;
  }
  if (n.kind === 'samac') { drawSamac(n); return; }
  if (n.role === 'sleep') { drawSleeper(n); return; } if (n.role === 'cast') { drawActor(n, n.pal, 'none', false); return; }
  if (n.caged) { drawActor(n, n.pal, 'none', n.act === 'sit'); return; }
  const seated = (n.role === 'sitter' && n.state !== 'flee') || (n.role === 'act' && /^(tv|eat|toilet|drink)$/.test(n.act));
  drawActor(n, n.pal, n.vip && n.gun ? n.gun : n.role === 'act' && n.act === 'smoke' ? (smokeUp(n) ? 'mouth' : 'rest') : 'none', seated);
  if (n.role === 'act') drawAct(n);
  if (n.state === 'flee' && Math.sin(time * 14) > -0.3) { ctx.fillStyle = '#ff3030'; const X = sn(n.x), Y = sn(n.y) - 11; ctx.fillRect(X, Y, 1, 3); ctx.fillRect(X, Y + 4, 1, 1); }
}
// changing the magazine: the weapon tilted in front of the chest, the hand goes to the belt and back with a new one
function drawReload(e) {
  const u = clamp(1 - e.reload / e.reloadT, 0, 1), far = u < 0.5 ? u * 2 : 2 - u * 2, k = e.scale || 1;
  drawActor(e, e.pal, far > 0.6 ? 'beltR' : 'grab', false, e.scale);
  ctx.save(); ctx.translate(sn(e.x), sn(e.y)); ctx.rotate(e.ang); ctx.scale(k, k);
  ctx.save(); ctx.translate(6.5, -1); ctx.rotate(-0.75); drawWeaponShape(e.weapon, e.wb, ctx, e.kv); ctx.restore();
  if (u > 0.4 && u < 0.92) { ctx.fillStyle = '#0a0a0c'; ctx.fillRect(6 - 6 * far, 2 + 4 * far, 2.5, 3.5); ctx.fillStyle = e.weapon === 'ak74' ? '#9a4a1e' : '#4a4a52'; ctx.fillRect(6.5 - 6 * far, 2.5 + 4 * far, 1.5, 2.5); }
  ctx.restore();
}
// off guard: hands busy, the weapon lying in the lap or slung on the back
function drawResting(e) {
  const sit = e.job.type === 'sit';
  drawActor(e, e.pal, e.job.act === 'smoke' && smokeUp({ homeX: e.seed * 9 }) ? 'mouth' : 'rest', sit, e.scale);
  if (e.weapon && e.weapon !== 'none' && e.weapon !== 'claw') { ctx.save(); ctx.translate(sn(e.x), sn(e.y)); ctx.rotate(e.ang); ctx.translate(sit ? 5 : -4, 0); ctx.rotate(Math.PI / 2 - (sit ? 0.2 : 0.6)); drawWeaponShape(e.weapon, e.wb, ctx, e.kv); ctx.restore(); }
  drawAct({ x: e.x, y: e.y, ang: e.ang, homeX: e.seed * 9, act: e.job.act, pal: e.pal });
}
const smokeUp = n => Math.sin((time + (n.homeX || 0) * 0.37) * 0.9) > 0.7;   // takes a drag
// what a busy resident holds / does, drawn in their own rotated frame
function drawAct(n) {
  ctx.save(); ctx.translate(sn(n.x), sn(n.y)); ctx.rotate(n.ang);
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const ph = time + n.homeX * 0.37;
  switch (n.act) {
    case 'smoke': {   // from the lips / fingers outward: brown filter, white paper, ash, and the ember on the far end
      const up = smokeUp(n), x = up ? 5 : 5.5, y = up ? 0 : 3.5;
      R(x, y, 1, 1, '#b8783a'); R(x + 1, y, 2.5, 1, '#f0ece0'); R(x + 3.5, y, 0.5, 1, '#8a8680'); R(x + 4, y, 0.5, 1, up ? '#ff5a18' : '#a03410'); break;
    }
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
const shapeCache = {};
function knifeShape(wb, kv) {   // double detail
  const key = 'knife' + wb + 'k' + kv; if (shapeCache[key]) return shapeCache[key];
  const c = document.createElement('canvas'); c.width = 56; c.height = 36; const g = c.getContext('2d'); knifeArt((x, y, q) => { g.fillStyle = q; g.fillRect(26 + x, 18 + y, 1, 1); }, kv, -1, -1);
  if (wb > 0) soakPx(g, 56, 36, 24, 14, wb, true, 5); return (shapeCache[key] = c);
}
function redShape(type, wb) {
  const key = type + wb; if (shapeCache[key]) return shapeCache[key];
  const c = document.createElement('canvas'); c.width = 28; c.height = 18; const g = c.getContext('2d'); g.translate(13, 9); drawWeaponShape(type, 0, g);
  soakPx(g, 28, 18, 5, 14, wb, WEAP[type] && WEAP[type].melee, type.length); return (shapeCache[key] = c);
}
function drawWeaponShape(type, wb = 0, g = ctx, kv = 0) {
  if (type === 'knife') { g.drawImage(knifeShape(Math.min(4, Math.floor(wb || 0)), kv || 0), -13, -9, 28, 18); return; }
  if (wb >= 1) { g.drawImage(redShape(type, Math.min(4, Math.floor(wb))), -13, -9); return; }
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  if (type === 'pistol' || type === 'pm') { R(-3, -1, 7, 2, '#1e1e22'); R(-3, 1, 2, 2, '#1e1e22'); R(-2, -1, 5, 1, '#4a4a55'); }
  else if (type === 'tt') { R(-3, -1, 8, 2, '#18181a'); R(-3, 1, 2, 3, '#3a2a1a'); R(-2, -1, 6, 1, '#505058'); }
  else if (type === 'aps') { R(-4, -1, 9, 2, '#1e1e22'); R(-3, 1, 2, 3, '#5a3a20'); R(-6, 0, 2, 1, '#5a3a20'); }
  else if (type === 'ray') { R(-4, 0, 9, 1, '#5a6064'); for (const x of [-2, 0, 2]) R(x, -1, 1, 3, '#b8682c'); R(-4, 1, 2, 2, '#4a3020'); R(-4, -1, 1, 1, '#70ff90'); }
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
  else if (type === 'axe') { R(-6, 0, 10, 1, '#7a5230'); R(2, -3, 3, 4, '#a8acb0'); R(4, -3, 1, 4, '#d8dce0'); }
  else if (type === 'shank') { R(-1, 0, 5, 1, '#b8bcc0'); R(-3, 0, 2, 1, '#c8c0a0'); }
  else if (type === 'scalpel') { R(-4, 0, 5, 1, '#8a9498'); R(1, 0, 3, 1, '#f0f6f8'); }
  else if (type === 'saw') { R(-6, -1, 3, 3, '#4a3020'); R(-3, -2, 9, 1, '#9aa4a8'); R(5, -2, 1, 4, '#9aa4a8'); R(-3, 1, 9, 1, '#d8e0e4'); }
  else if (type === 'shovel') { R(-7, 0, 9, 1, '#8a6238'); R(2, -2, 5, 5, '#596064'); R(2, -2, 5, 1, '#8a9296'); R(-8, -1, 1, 3, '#6a4826'); }
  else if (type === 'dart') { R(-3, -1, 8, 2, '#d8d8cc'); R(-3, 1, 2, 3, '#2a2a2e'); R(5, -1, 1, 1, '#e84830'); R(0, 1, 3, 1, '#7a8488'); }
  else if (type === 'harpoon') { R(-7, 0, 4, 2, '#2a3034'); R(-3, -1, 9, 2, '#4a5458'); R(6, -1, 4, 1, '#c8d0d4'); R(8, -2, 1, 3, '#c8d0d4'); R(-2, 1, 2, 2, '#c8a020'); }
  else if (type === 'crossbow') { R(-6, 0, 11, 1, '#6a4826'); R(2, -5, 1, 11, '#3a3a3a'); R(-1, -1, 6, 1, '#c8b890'); }
  else if (type === 'flare') { R(-2, -1, 6, 3, '#c85a20'); R(-3, 1, 2, 3, '#2a2a2a'); R(4, -1, 1, 3, '#2a2a2a'); }
  else if (type === 'pkm') { R(-8, -1, 5, 2, '#6a4020'); R(-3, -1, 13, 2, '#1c1c1e'); R(-1, 1, 4, 3, '#3a4a30'); R(8, 1, 2, 2, '#3a3a3a'); }
  else if (type === 'wrench') { R(-5, 0, 8, 1, '#8a9298'); R(3, -1, 3, 1, '#b0b8be'); R(3, 1, 3, 1, '#b0b8be'); R(2, -1, 1, 3, '#b0b8be'); }
  else if (type === 'torch') { R(-4, 0, 7, 1, '#b8902c'); R(3, 0, 2, 1, '#5a4a20'); R(-6, 1, 3, 1, '#a02018'); }
  else if (type === 'nailgun') { R(-3, -1, 6, 2, '#c8781c'); R(3, -1, 2, 1, '#2a2a2e'); R(-1, 1, 4, 2, '#3a3e42'); R(-3, 1, 1, 2, '#2a2a2e'); }
  else if (type === 'grenade') { R(-2, -2, 4, 4, '#3a5a2a'); R(-1, -3, 2, 1, '#999'); R(-2, -2, 4, 1, '#4a6a3a'); }
  else if (type === 'molotov') { R(-3, -1, 5, 3, '#3a6a3a'); R(2, 0, 2, 1, '#c8a060'); R(4, 0, 1, 1, '#ff8a20'); }
}
function drawItem(it) {
  ctx.save(); ctx.translate(sn(it.x), sn(it.y)); ctx.rotate(it.rot); drawWeaponShape(it.type, it.wb, ctx, it.kv); ctx.restore();
  if (!it.flying && Math.sin(time * 6 + it.x) > 0.85) { ctx.fillStyle = '#fff'; ctx.fillRect(sn(it.x), sn(it.y) - 4, 1, 1); }
}
function drawCursor() {
  const x = Math.round(mouse.x), y = Math.round(mouse.y);
  const col = Math.sin(time * 10) > 0 ? '#ff3040' : '#ffffff';
  const arms = [[-4, 0, 3, 1], [2, 0, 3, 1], [0, -4, 1, 3], [0, 2, 1, 3]];
  ctx.fillStyle = '#000'; for (const [dx, dy, w, h] of arms) ctx.fillRect(x + dx - 1, y + dy - 1, w + 2, h + 2);
  ctx.fillStyle = col; for (const [dx, dy, w, h] of arms) ctx.fillRect(x + dx, y + dy, w, h);
  ctx.fillRect(x, y, 1, 1);
}
function stompLook(p) {
  const S = p.stomp, D = STOMPS[S.kind], w = p.weapon || 'none';
  if (D.pose === 'leg' || D.pose === 'kick') return w === 'none' ? 'balance' : w;
  if (D.pose === 'plunge') return 'plunge';
  if (S.kind === 'eyes') return 'gouge';
  if (S.kind === 'slam') return 'grab';
  if (S.kind === 'neck') return S.k ? 'snap' : 'grab';
  return S.kind === 'choke' ? 'choke' : w;
}
// what a fatality leaves on the body: a split back or a bolt standing in it
function drawWound(c) {
  ctx.save(); ctx.translate(Math.round(c.x), Math.round(c.y)); ctx.rotate(c.ang);
  if (c.cut) { ctx.fillStyle = '#2a0404'; ctx.fillRect(-3, -1, 14, 2); ctx.fillStyle = '#b01818'; for (let k = 0; k < 7; k++) ctx.fillRect(-3 + k * 2, k % 2 ? -1.5 : 0.5, 1.5, 1); ctx.fillStyle = '#e0d0b8'; for (let k = 0; k < 3; k++) ctx.fillRect(k * 3, -0.5, 1, 1); }
  if (c.hole) { ctx.fillStyle = '#4e0606'; ctx.fillRect(-1.5, -2, 4, 4); ctx.fillStyle = '#a01414'; ctx.fillRect(-1, -2.5, 2, 1); ctx.fillRect(2, 0, 1, 2); ctx.fillStyle = '#140202'; ctx.fillRect(-0.5, -1, 2, 2); }
  if (c.pin) { ctx.rotate(c.pinA - c.ang - 0.35); ctx.fillStyle = c.pin === 'harpoon' ? '#c8d0d4' : '#b89a68'; ctx.fillRect(-9, -0.5, 10, 1); ctx.fillStyle = c.pin === 'harpoon' ? '#8a9498' : '#e8e4d8'; ctx.fillRect(-10, -1, 2, 2); ctx.fillStyle = '#5a0808'; ctx.fillRect(0, -1, 2, 2); }
  ctx.restore();
}
// arrow at the screen edge: red -> nearest enemy still alive, yellow -> exit once the floor is clear
function drawGuide() {
  if (phase !== 'play' || !player.alive || player.tied || player.fall) return;
  let tx, ty, col, area = null;
  if (cleared && oracle) { tx = oracle.x; ty = oracle.y; col = Math.sin(time * 6) > 0 ? '#ffd040' : '#a07010'; }
  else if (cleared && !onRoof()) {
    if (!triggers.length) return;
    let bd = 1e9;
    for (const t of triggers) { const cx = t.x + t.w / 2, cy = t.y + t.h / 2, d = dist(player.x, player.y, cx, cy); if (d < bd) { bd = d; tx = cx; ty = cy; area = t; } }
    col = Math.sin(time * 6) > 0 ? '#ffd040' : '#a07010';
  } else if (L.goalAt) { if (scene) return; tx = L.goalAt.x; ty = L.goalAt.y; col = Math.sin(time * 6) > 0 ? '#ffd040' : '#a07010'; }
  else if (onRoof()) { const h = L.hatches[1]; tx = h.x * T + 8; ty = h.y * T + 8; col = Math.sin(time * 6) > 0 ? '#ffd040' : '#a07010'; }
  else {
    let bd = 1e9; const goal = L.freeExit ? goalPoint() : null;
    if (goal) { tx = goal.x; ty = goal.y; }
    else for (const e of enemies) { if (!e.alive || e.yield || e.extra) continue; const d = dist(player.x, player.y, e.x, e.y); if (d < bd) { bd = d; tx = e.x; ty = e.y; } }
    if (tx === undefined) return;
    col = goal ? (Math.sin(time * 6) > 0 ? '#60c0ff' : '#205a8a') : Math.sin(time * 4) > 0 ? '#ff3040' : '#8a1020';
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
  ctx.setTransform(RES, 0, 0, RES, 0, 0);
  ctx.fillStyle = '#0b0a0d'; ctx.fillRect(0, 0, W, H);
  if (!map) return;
  const sx = shake > 0 ? Math.round(rand(-shake, shake)) : 0, sy = shake > 0 ? Math.round(rand(-shake, shake)) : 0;
  ctx.translate(-view.x + sx, -view.y + sy);
  const bx = clamp(Math.floor(view.x) - 8, 0, levelCanvas.width), by = clamp(Math.floor(view.y) - 8, 0, levelCanvas.height);
  const bw = Math.min(W + 17, levelCanvas.width - bx), bh = Math.min(H + 17, levelCanvas.height - by);
  if (bw > 0 && bh > 0) { ctx.drawImage(levelCanvas, bx, by, bw, bh, bx, by, bw, bh); ctx.drawImage(decal, bx, by, bw, bh, bx, by, bw, bh); }
  if (track) drawTrack();
  const vis = o => { const m = o.boss ? 80 : 24; return o.x > view.x - m && o.x < view.x + W + m && o.y > view.y - m && o.y < view.y + H + m; };
  const inRoom = (o, R, f) => { const cut = wallClip(ctx, o.x, o.y, R); f(); if (cut) ctx.restore(); };   // what would stick into a wall is hidden by it
  for (const c of corpses) if (vis(c)) { const cut = !c.hydra && wallClip(ctx, c.x, c.y, c.big ? 48 : 18); if (c.part !== undefined) drawPart(c); else if (c.hydra) drawHydra(c, true); else if (c.big) drawBig(c, true); else if (c.animal) drawAnimal({ kind: c.animal, x: c.x, y: c.y, ang: c.ang }, true); else drawActor(c, c.pal, c.head ? 'headonly' : 'dead' + (c.v || 0) + (c.nohead ? 'x' : c.crush ? 'c' : c.eyes ? 'e' : c.loll ? 't' : ''), true, c.scale); if (c.cut || c.pin || c.hole) drawWound(c);  if (c.sink > 0) drawSunk(c); if (cut) ctx.restore(); }
  drawGear(vis); drawVodka();
  for (const q of pools) drawPool(q);
  drawFumes();
  for (const b of blasts) if (vis(b.c)) {   // about to blow
    const u = b.t / b.fuse, grow = MAGMA_R * Math.min(1, u * 1.35 + 0.12), core = 3 + 6 * u;   // burning gas runs out over everything the blast will reach
    if (b.sp) for (const [x, y, c, h] of b.sp.list) {
      if (c > grow || (c > core && h > 0.5 - 0.3 * c / MAGMA_R)) continue;
      const k = c / MAGMA_R + h * 0.3 - u * 0.25; ctx.fillStyle = c < core ? (h < 0.5 ? '#ffe880' : '#ffb030') : k < 0.25 ? '#ffb030' : k < 0.55 ? '#e8500c' : '#8a1c06'; ctx.fillRect(x, y, 2, 2);
    }
  }
  for (const it of items) if (!it.flying && vis(it)) inRoom(it, 12, () => drawItem(it));
  for (const f of fires) {   // scorched, glowing ground under the blaze
    for (const [x, y, c, h] of f.sp.list) if (c < f.r) { const k = c / f.r + (h - 0.5) * 0.35; ctx.fillStyle = k < 0.4 ? 'rgba(255,170,40,0.5)' : k < 0.75 ? 'rgba(200,60,10,0.45)' : 'rgba(70,16,4,0.45)'; ctx.fillRect(x, y, 2, 2); }
  }
  if (L.rats) for (const r of L.rats) if (vis(r)) drawAnimal(r, false);
  const heroCut = () => !player.fall && wallClip(ctx, player.x, player.y, 20), under = !player.fall && (player.lie || player.beaten);   // who lies, or is being beaten, is under the men who stand over him
  const drawHero = () => {
    const cut = heroCut();
    if (player.fall) drawFall(); else if (player.lie) drawActor(player, heroPal(), player.lie, true); else if (player.alive) drawActor(player, heroPal(), player.tied ? 'tied' : player.pose ? player.pose : player.stomp ? stompLook(player) : (player.weapon || 'none'), false);
    if (player.smoke && player.alive) drawCig(player);
    if (cut) ctx.restore();
  };
  if (under) drawHero();
  for (const n of npcs) if (n.alive && vis(n)) inRoom(n, 18, () => drawNpc(n));
  for (const e of enemies) if (e.alive && e.down > 0 && vis(e)) {
    if (e.dog) drawAnimal({ kind: 'rott', x: e.x, y: e.y, ang: e.ang, walk: 0 }, true);
    else { const a0 = e.ang, u = Math.max(0, e.jolt || 0) / 0.12; e.ang += 0.16 * u * (e.joltD || 1); const S = player.stomp, up = S && S.e === e && S.kind === 'slam' ? slamLift(S) : 0; drawActor(e, e.pal, up ? 'dead0h' : 'dead0', true, e.scale);
      if (up) { const k = e.scale || 1, d = (8.5 + 2.5 * up) * k; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(Math.round(e.x + Math.cos(e.ang) * 8.5 * k) - 3, Math.round(e.y + Math.sin(e.ang) * 8.5 * k) - 1, 6, 5); drawActor({ x: e.x + Math.cos(e.ang) * d, y: e.y + Math.sin(e.ang) * d, ang: e.ang, blood: e.blood }, e.pal, 'headheld', true, k * (1 + 0.3 * up)); }
      e.ang = a0; }
    if (e.sink > 0.04) drawSunk(e);
  }
  for (const e of enemies) if (e.alive && e.down <= 0 && vis(e)) {
    const cut = e.kind !== 'hidra' && e.kind !== 'majka' && !e.trick && !DUEL.has(e.kind) && wallClip(ctx, e.x, e.y, 20);
    if (hidden(e)) drawLurker(e); else if (e.kind === 'hidra') drawHydra(e, false); else if (e.kind === 'majka') drawMother(e, false); else if (DUEL.has(e.kind)) drawBig(e, false);
    else if (e.dog) drawAnimal({ kind: 'rott', x: e.x, y: e.y, ang: e.ang, walk: e.walk, state: e.state, atk: e.atk, atkT: e.atkT, leap: e.leap, dog: true }, false), e.sink > 0.04 && drawSink(e);
    else if (e.job && e.job.act) drawResting(e);
    else if (e.reload > 0) drawReload(e);
    else drawActor(e, e.pal, e.kind === 'kapetan' ? (e.groggy > 0 || e.bs && e.bs.k !== 'volley' ? 'claw' : 'harpoon') : e.tac && e.tac.m === 'nade' ? 'grenade' : e.tac && e.tac.m === 'grab' ? 'grab' : e.bottle ? 'aps' : e.dual && e.weapon === 'aps' ? 'aps2' : e.weapon || 'none', false, e.scale);
    if (cut) ctx.restore();
    if (e.scared > 0 && Math.sin(time * 14) > -0.3) { ctx.fillStyle = '#ffd040'; const X = sn(e.x), Y = sn(e.y) - 12; ctx.fillRect(X, Y, 1, 3); ctx.fillRect(X, Y + 4, 1, 1); }
  }
  drawHazards();
  if (!under) drawHero();
  for (const it of items) if (it.flying) inRoom(it, 12, () => drawItem(it));
  for (const o of throws) { ctx.save(); ctx.translate(sn(o.x), sn(o.y)); ctx.rotate(o.rot); drawWeaponShape(o.type); ctx.restore(); }
  for (const b of bullets) {
    ctx.fillStyle = b.col || (b.isPlayer ? '#fff2a0' : '#ffb060');
    if (b.pierce) { const v = Math.hypot(b.vx, b.vy); b.px = b.x - b.vx / v * 11; b.py = b.y - b.vy / v * 11; }
    const n = Math.max(1, Math.ceil(dist(b.px, b.py, b.x, b.y) / 1.5));
    for (let k = 0; k <= n; k++) ctx.fillRect(Math.round(b.px + (b.x - b.px) * k / n), Math.round(b.py + (b.y - b.py) * k / n), 1, 1);
  }
  drawFlung(); drawDebris();
  for (const q of particles) { ctx.fillStyle = q.col; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.size, q.size); }
  ctx.setTransform(RES, 0, 0, RES, 0, 0);
  renderLighting();
  if (player.smoke && player.alive) { ctx.save(); ctx.translate(-view.x, -view.y); drawCig(player, true); ctx.restore(); }
  if (closeUp > 0) {
    const u = closeUp * closeUp * (3 - 2 * closeUp), z = 1 + u, w = W / z, h = H / z, x = clamp(player.x - view.x - w / 2, 0, W - w), y = clamp(player.y - view.y - h / 2 + 8 * u, 0, H - h);
    ctx.drawImage(cvs, Math.round(x * RES), Math.round(y * RES), Math.round(w * RES), Math.round(h * RES), 0, 0, W, H);
  }
  drawSnow();
  drawFires(); drawBossBar();
  if (redFlash > 0) { ctx.fillStyle = `rgba(140,0,0,${Math.min(0.35, redFlash * 1.6)})`; ctx.fillRect(0, 0, W, H); }
  if (L.weapon && L.weapon.flash > 0) { ctx.fillStyle = `rgba(255,238,196,${Math.min(1, L.weapon.flash).toFixed(2)})`; ctx.fillRect(0, 0, W, H); }
  ctx.drawImage(vignette, 0, 0);
  drawGuide();
  const fa = phase === 'trans' ? Math.min(1, phaseTimer / 0.3) : fadeIn / 0.35;
  if (fa > 0) { ctx.fillStyle = `rgba(0,0,0,${fa})`; ctx.fillRect(0, 0, W, H); }
  if (dark > 0 && phase !== 'title') { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, dark).toFixed(2)})`; ctx.fillRect(0, 0, W, H); }
  if (phase !== 'title' && !paused && !(scene && scene.lock) && !player.tied) drawCursor();
}

// ---------------------------------------------------------------- HUD
let msg = null, bannerT = 0, bannerA = '', bannerB = '';
function showMsg(t, s) { msg = [tr(t), s]; }
function hideMsg() { msg = null; }
function banner(t, s) { bannerA = tr(t); bannerB = tr(s); bannerT = 2.6; }
function drawHud() {
  drawTalk();
  const def = LEVELS[levelIdx], where = L.zones ? L.zones[Math.max(0, zoneIdx)].name : L.label, p = player, dim = '#b8b0a4';
  PX.text(ctx, `${tr(def.name)} · ${tr(onRoof() ? 'Krov' : where)}`, 7, 8); if (!L.peace) PX.text(ctx, String(score).padStart(6, '0'), W - 7, 8, { a: 1 });
  if (noteTimer > 0) PX.text(ctx, tr(note), W - 7, 20, { a: 1, c: '#ff6060' }); else if (comboTimer > 0 && combo > 1) PX.text(ctx, `x${combo} ${tr('combo')}`, W - 7, 20, { a: 1, c: '#ffd060' });
  const w = p.weapon || 'none', G_ = WEAP[w];
  if (!L.peace && !p.tied && !(scene && scene.lock)) PX.text(ctx, tr(WNAME[w]) + (G_.gun ? ` ${p.ammo}/${G_.mag}` : G_.throwable ? ` ×${p.ammo}` : ''), 7, H - 17, { k: 2 });
  if (p.shield && p.alive && !L.peace && !p.tied && !(scene && scene.lock)) PX.icon(ctx, 'heart', 7, H - 36, 2);
  const sec = (L.street ? 19 : 23) * 3600 + 41 * 60 + Math.floor(time), z = v => String(v).padStart(2, '0'), t = `${tr('REC')} ${L.street ? 30 : 31}.12.97 ${z(Math.floor(sec / 3600) % 24)}:${z(Math.floor(sec / 60) % 60)}:${z(sec % 60)}`;
  PX.icon(ctx, 'rec', W - 14 - PX.width(t), H - 11); PX.text(ctx, t, W - 7, H - 12, { a: 1, c: dim });
}
function drawTitle() {
  ctx.fillStyle = 'rgba(5,4,8,0.8)'; ctx.fillRect(0, 0, W, H);
  const cur = menuItems[menuSel];
  if (menuPage === 'main') {
    PX.logo(ctx, W / 2, 14); PX.text(ctx, tr('Novi Grad · zima 1997'), W / 2, 61, { a: 0, c: '#a8a098' });
    [['WASD', 'MOVE', 'MOUSE', 'AIM'], ['LMB', 'ATTACK / SHOOT', 'RMB', 'THROW / PICK UP'], ['F', 'BASH', 'E', 'SWAP WEAPON'], ['ESC', 'MENU', 'SHIFT', 'LOOK AROUND'], ['M', 'MUSIC']].forEach((r, i) => { const y = 73 + i * 9; r.forEach((s, k) => PX.text(ctx, tr(s), [92, 98, 200, 206][k], y, { a: k % 2 ? -1 : 1, flat: true, c: k % 2 ? '#a09890' : '#e8c060' })); });
    menuItems.forEach((b, i) => { const on = i === menuSel; if (on) { ctx.fillStyle = 'rgba(150,20,28,0.45)'; ctx.fillRect(b.x, b.y, b.w, b.h - 1); PX.text(ctx, '▶', b.x + 2, b.y + 4, { c: '#ff4050' }); } PX.text(ctx, b.t, b.x + b.w / 2, b.y + 4, { a: 0, c: on ? '#ffffff' : b.c || '#ffd860' }); });
    return;
  }
  PX.text(ctx, tr('SELECT LEVEL'), W / 2, 11, { a: 0, k: 2, c: '#ffffff' });
  const sv = readSaveCached();
  LEVELS.forEach((d, li) => { const any = menuItems[cellIdx(li, 0)].open; PX.text(ctx, li + 1, 40, CELL.y + li * CELL.dy - 5, { k: 3, a: 0, flat: !any, c: any ? '#e8e0d0' : '#4a434e' }); PX.text(ctx, tr(d.name), CELL.x, CELL.y + li * CELL.dy - 8, { flat: !any, c: any ? '#ffd860' : '#6a626e' }); });
  menuItems.forEach((b, i) => {
    const on = i === menuSel;
    if (b.go === 'B') { if (on) { ctx.fillStyle = 'rgba(150,20,28,0.45)'; ctx.fillRect(b.x, b.y, b.w, b.h); } PX.text(ctx, b.t, W / 2, b.y + 3, { a: 0, c: on ? '#ffffff' : '#ffd860' }); return; }
    ctx.fillStyle = on ? '#f0e8d8' : b.open ? '#8a2a2c' : '#2a252e'; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = on && b.open ? '#b01820' : b.open ? '#341418' : '#141118'; ctx.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
    if (b.open) { PX.text(ctx, b.li ? b.si + 1 : 9 - b.si, b.x + b.w / 2, b.y + 2, { a: 0, flat: true, c: on ? '#ffffff' : '#e8e0d0' }); if (sv && sv.li === b.li && sv.si === b.si) { ctx.fillStyle = '#ffd860'; ctx.fillRect(b.x + b.w - 5, b.y + 2, 3, 3); } }
    else PX.icon(ctx, 'lock', b.x + 9, b.y + 2);
  });
  if (cur && cur.go === 'S') PX.text(ctx, tr(cur.open ? sectionLabel(cur.li, cur.si) : 'LOCKED · NOT REACHED YET'), W / 2, 158, { a: 0, c: cur.open ? '#ffffff' : '#8a8088' });
}
let svC = null, svT = -1; const readSaveCached = () => { if (Math.abs(time - svT) > 0.5) { svT = time; svC = readSave(); } return svC; };
function drawUI(dt) {
  if (phase === 'title') { drawTitle(); return; }
  if (!player) return;
  drawHud();
  if (bannerT > 0) { if (!paused) bannerT -= dt; const al = Math.ceil(clamp(Math.min((2.6 - bannerT) / 0.26, bannerT / 0.65), 0, 1) * 4) / 4; if (al > 0) { PX.text(ctx, bannerA, W / 2, 32, { a: 0, k: PX.width(bannerA, 3) > W - 20 ? 2 : 3, c: '#ffffff', al }); PX.text(ctx, bannerB, W / 2, 55, { a: 0, al }); } }
  if (msg) { PX.text(ctx, msg[0], W / 2, 76, { a: 0, k: PX.width(msg[0], 4) > W - 20 ? 3 : 4, c: '#ffffff' }); PX.text(ctx, msg[1], W / 2, 104, { a: 0, k: 2 }); }
  if (paused) {
    ctx.fillStyle = 'rgba(5,4,8,0.76)'; ctx.fillRect(0, 0, W, H); PX.text(ctx, tr('PAUSE'), W / 2, 46, { a: 0, k: 4, c: '#ffffff' });
    pauseItems().forEach(([t], i) => { const b = pauseBox(i), on = i === pauseSel; if (on) { ctx.fillStyle = 'rgba(150,20,28,0.45)'; ctx.fillRect(b.x, b.y, b.w, b.h - 1); PX.text(ctx, '▶', b.x + 3, b.y + 5, { c: '#ff4050' }); } PX.text(ctx, typeof t === 'function' ? t() : tr(t), W / 2, b.y + 5, { a: 0, c: on ? '#ffffff' : '#b8b0a4' }); });
  }
}

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  const si = s >= 1 ? Math.floor(s) : s;
  wrap.style.width = W * si + 'px'; wrap.style.height = H * si + 'px';
}
addEventListener('resize', fit); fit();

// ---------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  requestAnimationFrame(frame);   // schedule first: one bad frame must never freeze the game
  const inMenu = phase === 'title' || paused; if (document.body.classList.contains('menu') !== inMenu) document.body.classList.toggle('menu', inMenu);
  try { if (!paused) { if (hitstop > 0) { hitstop -= dt; armOn(dt); } else update(dt); } render(); drawUI(dt); }
  catch (err) { console.error(err); }
}
loadSection(0, 0, { weapon: 'knife', ammo: 0 }); toTitle();
requestAnimationFrame(frame);

window.__game = { MOVES, mvTime, moveOf, drawActor, ctx, heroMove, get story() { return { scene, talk, bubbles, dark, chief, grave, oracle }; }, get mob() { return L.mob; }, leave() { startScene(leaveLevel(levelIdx), true, true); }, set chief(v) { chief = v; }, wakeUp, get hard() { return hard; }, set hard(v) { hard = v; }, killPlayer, solid, opaque, hold(v) { mouse.down = v; }, get riot() { return { riotOn, phaseTimer, vip, traps }; }, mkEnemy, killNpc, gear: () => ({ weak, hazards, gates, levers, traps, vip, globs, fuel, bombs }), pull: l => pullLever(l), groundAt, getSprite, lookFor, PAL,
  get state() { return { phase, levelIdx, sectionIdx, score, player, enemies, npcs, items, L, cleared, throws, fires, liveProps, emitters, blasts, pools, bullets, corpses, flung, vodka, spills }; }, get view() { return view; }, explode, propHit, isWall, bodyIn, layDown, spill: spillToxic, get globs() { return globs; }, get fumes() { return fumes; },
  goto(li, si) { tiedDone = si >= 0; loadSection(li, si, { weapon: 'knife', ammo: 0 }); },
  step(n, input) { for (let i = 0; i < n; i++) { if (input) input(i); if (hitstop > 0) { hitstop -= 1 / 60; armOn(1 / 60); } else update(1 / 60); } render(); drawUI(n / 60); }, get ui() { return { menuItems, menuSel, menuPage, paused, pauseSel, bannerT, msg }; },
  give(w, ammo) { player.weapon = w; player.ammo = ammo; },
  aim(x, y) { mouse.x = clamp(x - view.x, 0, W - 1); mouse.y = clamp(y - view.y, 0, H - 1); },
  click() { clickQ = true; }, keys,
};
})();
