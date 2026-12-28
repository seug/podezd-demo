'use strict';
// Original dark techno / darkwave music + SFX, synthesized with WebAudio (no samples).
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

function seq16(src) { const g = new Array(128).fill(null); let s = 0; for (const n of src) { g[s] = n; s += n[1]; } return g; }
function melGrid(src) { const g = new Array(128).fill(null); let s = 0; for (const n of src) { g[s] = n; s += n[1]; } return g; }
// Original dark techno / darkwave themes. 28 bars — 4 bars kick+bass, then hats/clap/pad,
// then the cold arpeggio, then the lead (16 bars); loops bars 4..27.
// prog: [root midi, minor?] per bar (4-bar cycle). mel: [midi, length in eighths], 128 eighths, midi 0 = rest.
// mix (optional, made with editor.html): { part: { vol, cut, q, rel = multipliers; echo, verb = added; wave } }, part = the names set in this.part
const SONGS = [
  { // "Devetina" — A phrygian/harmonic minor, 126 bpm, 16th grid, own arrangement (see playDevetina)
    name: 'Devetina', bpm: 126, div: 4, custom: true, arp: [0, 2, 1, 0, 2, 3, 1, 2],
    // 8-bar cycle: Am Am Bb Am Dm Dm Bb E — flat-two (Bb) and the harmonic-minor E keep it sinister
    prog: [[33, 1], [33, 1], [34, 0], [33, 1], [26, 1], [26, 1], [34, 0], [28, 0]],
    // rolling offbeat bass, 16ths: null = kick hole
    bass: [null, 0, 0, 12, null, 0, 12, 0, null, 0, 0, 12, null, 1, 12, 0],
    // hook in real pitch (low), midi 0 = rest: repeated root, flat-two, chromatic falls, tritone
    hook: seq16([[57, 3], [57, 3], [60, 2], [58, 4], [57, 4], [57, 3], [57, 3], [64, 2], [63, 4], [62, 4],
      [58, 3], [58, 3], [62, 2], [65, 4], [64, 4], [60, 4], [57, 4], [57, 8],
      [62, 3], [62, 3], [65, 2], [63, 4], [62, 4], [62, 5], [64, 3], [65, 4], [64, 4],
      [65, 4], [64, 4], [62, 4], [58, 4], [56, 8], [57, 4], [56, 4]]),
    mix: { hook: { wave: 'square', q: 2.4, cut: 1.3, vol: 0.7 } },
    slow: seq16([[64, 32], [65, 16], [64, 16], [65, 32], [65, 16], [64, 16]]),
  },
  { // "Pijaca" — D minor, 128 bpm, driving: Dm Bb Gm A
    name: 'Pijaca', bpm: 128, prog: [[26, 1], [34, 0], [31, 1], [33, 0]],
    bass: [0, 12, 0, 12, 0, 12, 10, 12], cut: 520, arp: [3, 1, 2, 0, 2, 1, 3, 2], acid: true,
    mel: melGrid([[62, 2], [65, 2], [69, 4], [70, 4], [69, 2], [65, 2], [67, 8], [62, 4], [64, 4], [62, 8], [0, 24],
      [69, 2], [70, 2], [72, 4], [74, 4], [72, 2], [70, 2], [69, 8], [67, 4], [65, 4], [64, 4], [62, 8], [0, 20]]),
  },
  { // "Podrum" — E phrygian, 132 bpm, hard stabbing riff: Em Em F Em Em Em C B
    name: 'Podrum', bpm: 132, div: 4, custom: true, arp: [0, 2, 1, 0, 2, 3, 1, 2],
    prog: [[28, 1], [28, 1], [29, 0], [28, 1], [28, 1], [28, 1], [24, 0], [35, 0]],
    bass: [null, 0, 12, 0, null, 12, 0, 12, null, 0, 12, 0, null, 1, 12, 0],
    hook: seq16([[52, 2], [0, 2], [52, 2], [55, 2], [0, 2], [53, 2], [52, 4],
      [52, 2], [0, 2], [52, 2], [55, 2], [0, 2], [57, 2], [55, 2], [53, 2],
      [52, 2], [0, 2], [52, 2], [55, 2], [0, 2], [53, 2], [52, 4],
      [52, 2], [0, 2], [55, 2], [57, 2], [0, 2], [55, 2], [53, 2], [52, 2],
      [52, 2], [0, 2], [52, 2], [55, 2], [0, 2], [53, 2], [52, 4],
      [52, 2], [0, 2], [52, 2], [55, 2], [0, 2], [57, 2], [55, 2], [53, 2],
      [52, 2], [0, 2], [55, 2], [54, 2], [0, 2], [53, 2], [52, 4],
      [51, 4], [50, 4], [51, 4], [51, 4]]),
    slow: seq16([[59, 32], [57, 16], [55, 16], [55, 32], [55, 16], [54, 16]]),
  },
  { // "Hladno" — D minor, 116 bpm, slow and cold: Dm Dm Eb Dm Gm Gm A A
    name: 'Hladno', bpm: 116, div: 4, custom: true, arp: [0, 2, 1, 0, 2, 3, 1, 2],
    prog: [[26, 1], [26, 1], [27, 0], [26, 1], [31, 1], [31, 1], [33, 0], [33, 0]],
    bass: [null, 0, 0, 0, null, 0, 12, 0, null, 0, 0, 0, null, 12, 0, 1],
    hook: seq16([[62, 8], [65, 4], [63, 4], [62, 12], [57, 4], [63, 6], [65, 2], [67, 4], [63, 4], [65, 8], [62, 8],
      [67, 6], [67, 2], [69, 4], [67, 4], [66, 8], [62, 8], [61, 6], [64, 2], [65, 8], [64, 4], [63, 4], [64, 8]]),
    slow: seq16([[65, 32], [67, 16], [65, 16], [70, 32], [64, 32]]),
  },
  // ---- the second engine (playWave): cold wave / post-punk machines. kit: drum patterns per 16th, hb: high singing bass,
  // gtr: chorused guitar figure in semitones above the root (m = minor bar, M = major bar), syn: synth hook, breath: noise that breathes
  { // "Magla" — B minor, 118 bpm: wet guitar, singing bass line, fog. Bm Bm G G Em Em F#m F#m
    name: 'Magla', bpm: 118, div: 4, wave: true,
    mix: { pad: { vol: 1.8 } },
    prog: [[35, 1], [35, 1], [31, 0], [31, 0], [28, 1], [28, 1], [30, 1], [30, 1]],
    bass: [0, null, 0, 0, null, 0, 0, null, 0, null, 0, 0, null, 0, 12, 0], bcut: 420, bq: 3, bwave: ['sawtooth', 'square'],
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', tom: true, gate: 0.24,
    gtr: { m: [0, 7, 14, 15, 14, 7, 3, 7], M: [0, 7, 14, 16, 14, 7, 4, 7], vol: 0.05 }, str: 0.017,
    hb: seq16([[59, 6], [57, 2], [54, 8], [55, 6], [54, 2], [50, 8], [50, 6], [52, 2], [54, 8], [52, 6], [50, 2], [47, 8],
      [55, 6], [54, 2], [52, 8], [54, 4], [55, 4], [52, 8], [54, 6], [52, 2], [49, 8], [49, 4], [52, 4], [49, 8]]),
    syn: seq16([[66, 16], [0, 8], [64, 8], [62, 16], [59, 16], [64, 16], [0, 8], [62, 8], [61, 24], [57, 8]]),
  },
  { // "Reaktor" — F# phrygian, 121 bpm: one hypnotic sequencer, dry machine drums, breath, a two-note threat
    name: 'Reaktor', bpm: 121, div: 4, wave: true, breath: true, dirty: 3.6,
    prog: [[30, 1], [30, 1], [30, 1], [30, 1], [26, 0], [26, 0], [25, 1], [25, 1]],
    bass: [0, 0, 12, 0, 0, 12, 0, 0, 0, 0, 12, 0, 0, 12, 10, 12], bcut: 520, bq: 9, bwave: ['sawtooth'],
    kick: 'x...x...x...x...', snare: '....x.......x..x', hat: 'x.xxx.xxx.xxx.xx', rim: '..........x..x..', gate: 0.11,
    str: 0.012,
    syn: seq16([[66, 3], [66, 3], [69, 2], [68, 8], [0, 16], [66, 3], [66, 3], [64, 2], [61, 8], [0, 8], [67, 4], [66, 4],
      [66, 3], [66, 3], [69, 2], [66, 8], [0, 16], [61, 3], [61, 3], [64, 2], [62, 8], [61, 16]]),
  },
  { // "Rešetke" — E minor, 128 bpm: octave disco bass, ticking sequencer, a high bass that never cheers up. Em Em C C Am Am Bm Bm
    name: 'Rešetke', bpm: 128, div: 4, wave: true,
    prog: [[28, 1], [28, 1], [24, 0], [24, 0], [33, 1], [33, 1], [35, 1], [35, 1]],
    bass: [0, null, 12, 0, null, 0, 12, null, 0, null, 12, 0, null, 12, 0, 12], bcut: 600, bq: 5, bwave: ['sawtooth', 'square'],
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'xxoxxxoxxxoxxxox', clap: true, gate: 0.17,
    seq: { m: [0, 12, 7, 12, 3, 12, 7, 15], M: [0, 12, 7, 12, 4, 12, 7, 16], vol: 0.022 }, str: 0.02,
    hb: seq16([[64, 4], [62, 4], [59, 6], [62, 2], [59, 4], [55, 4], [52, 8], [60, 4], [59, 4], [55, 6], [59, 2], [55, 4], [52, 4], [48, 8],
      [57, 4], [60, 4], [59, 6], [57, 2], [55, 4], [57, 4], [52, 8], [54, 4], [59, 4], [57, 6], [54, 2], [55, 4], [54, 4], [50, 8]]),
    syn: seq16([[71, 16], [67, 16], [67, 16], [64, 16], [69, 16], [64, 16], [66, 16], [62, 16]]),
  },
  { // "Pobuna" — D phrygian, 136 bpm: body music for the riot. Dm Dm Dm Eb Dm Dm Bb A
    name: 'Pobuna', bpm: 136, div: 4, wave: true, breath: true, dirty: 4,
    prog: [[26, 1], [26, 1], [26, 1], [27, 0], [26, 1], [26, 1], [22, 0], [21, 0]],
    bass: [0, 0, 0, 12, 0, 0, 12, 0, 0, 0, 0, 12, 0, 12, 0, 0], bcut: 700, bq: 8, bwave: ['sawtooth', 'square'],
    kick: 'x...x...x...x.x.', snare: '....x.......x...', hat: 'x.o.x.o.x.o.x.o.', clap: true, rim: '...x..x....x..x.', tom: true, gate: 0.13,
    str: 0.011,
    syn: seq16([[62, 2], [0, 2], [62, 2], [63, 2], [62, 8], [62, 2], [0, 2], [62, 2], [65, 2], [63, 8], [62, 2], [0, 2], [62, 2], [63, 2], [62, 4], [57, 4], [58, 4], [57, 4], [55, 8],
      [62, 2], [0, 2], [62, 2], [63, 2], [62, 8], [62, 2], [0, 2], [62, 2], [68, 2], [67, 8], [65, 4], [62, 4], [58, 8], [61, 4], [58, 4], [57, 8]]),
  },
  { // "Livnica" — C# phrygian, 123 bpm: steel on steel, a bass that grinds, a hook that keeps falling back on the flat two. C#m C#m D C#m Bm Bm G G#
    name: 'Livnica', bpm: 123, div: 4, wave: true, dirty: 4.4,
    prog: [[25, 1], [25, 1], [26, 0], [25, 1], [23, 1], [23, 1], [31, 0], [32, 0]],
    bass: [0, null, 0, 0, 12, null, 0, 1, 0, null, 0, 0, 12, 0, null, 1], bcut: 560, bq: 10, bwave: ['sawtooth', 'square'],
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x.x.x.', rim: '......x..x......', anvil: '...x......x..x..', gate: 0.1, str: 0.013,
    syn: seq16([[49, 3], [49, 3], [52, 2], [50, 8], [49, 3], [49, 3], [55, 2], [54, 4], [52, 4], [50, 3], [50, 3], [54, 2], [57, 4], [56, 4], [49, 12], [0, 4],
      [47, 3], [47, 3], [50, 2], [48, 4], [47, 4], [47, 3], [47, 3], [53, 2], [52, 4], [50, 4], [55, 6], [53, 2], [50, 8], [56, 4], [54, 4], [51, 4], [50, 4]]),
  },
  { // "Srce" — F phrygian, 134 bpm: a heart with a limp, tritones, no comfort anywhere. Fm Fm Gb Fm Fm B Gb C
    name: 'Srce', bpm: 134, div: 4, wave: true, breath: true, dirty: 5,
    prog: [[29, 1], [29, 1], [30, 0], [29, 1], [29, 1], [23, 0], [30, 0], [24, 0]],
    bass: [0, 0, null, 0, 0, null, 0, 0, 1, null, 0, 0, null, 12, 0, 0], bcut: 480, bq: 11, bwave: ['sawtooth'],
    kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.xo', rim: '..x....x..x....x', anvil: 'x.........x.....', clap: true, tom: true, gate: 0.14, str: 0.014,
    syn: seq16([[53, 2], [0, 1], [53, 2], [0, 1], [54, 2], [53, 8], [53, 2], [0, 1], [53, 2], [0, 1], [59, 2], [58, 4], [54, 4], [54, 3], [54, 3], [58, 2], [61, 4], [60, 4], [53, 12], [0, 4],
      [53, 2], [0, 1], [53, 2], [0, 1], [56, 2], [54, 4], [53, 4], [51, 3], [51, 3], [54, 2], [53, 4], [47, 4], [54, 6], [53, 2], [49, 8], [48, 4], [52, 4], [49, 4], [48, 4]]),
  },
  { // "Sterilno" — G# phrygian, 114 bpm: a drip, a cold guitar figure, a bass that walks a ward at night. G#m G#m A G#m Fm Fm A D#
    name: 'Sterilno', bpm: 114, div: 4, wave: true, breath: true,
    prog: [[32, 1], [32, 1], [33, 0], [32, 1], [29, 1], [29, 1], [33, 0], [27, 0]],
    bass: [0, null, null, 0, 0, null, 12, null, 0, null, null, 0, 1, null, 0, null], bcut: 400, bq: 5, bwave: ['sawtooth', 'square'],
    kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x..xx.', rim: '.......x..x.....', gate: 0.2,
    gtr: { m: [0, 1, 7, 6, 0, 3, 1, 0], M: [0, 6, 7, 1, 0, 4, 1, 0], vol: 0.04 }, str: 0.018,
    hb: seq16([[56, 6], [57, 2], [56, 8], [51, 6], [50, 2], [51, 8], [52, 6], [57, 2], [56, 8], [51, 4], [52, 4], [51, 8],
      [53, 6], [54, 2], [53, 8], [48, 6], [47, 2], [48, 8], [57, 6], [56, 2], [52, 8], [51, 6], [49, 2], [51, 8]]),
    syn: seq16([[56, 12], [57, 4], [56, 8], [0, 8], [52, 8], [57, 8], [56, 16], [53, 12], [54, 4], [53, 8], [0, 8], [52, 8], [49, 8], [51, 16]]),
  },
  { // "Nula" — B phrygian, 128 bpm: the floor that is not on the plan. A machine bass, screws, tritones. Bm Bm C Bm Fm Fm C F#
    name: 'Nula', bpm: 128, div: 4, wave: true, breath: true, dirty: 4.6,
    prog: [[23, 1], [23, 1], [24, 0], [23, 1], [29, 1], [29, 1], [24, 0], [30, 0]],
    bass: [0, 0, null, 0, 1, null, 0, 0, null, 0, 0, null, 0, 0, 12, 1], bcut: 500, bq: 12, bwave: ['sawtooth'],
    kick: 'x...x..xx...x...', snare: '....x.......x...', hat: 'x.xx..x.x.xx..x.', rim: '...x..x...x..x..', anvil: '......x.......x.', tom: true, gate: 0.12, str: 0.015,
    // four bars, played twice
    syn: seq16([[47, 3], [47, 3], [48, 2], [47, 3], [50, 1], [48, 1], [50, 1], [48, 1], [50, 1], [0, 1], [50, 1], [0, 1], [54, 1], [52, 1], [54, 1], [52, 1], [54, 1], [0, 1], [54, 1], [0, 6], [48, 6], [54, 1], [54, 1], [52, 4], [0, 3], [50, 1], [48, 1], [50, 1], [48, 1], [50, 1], [0, 1], [50, 1], [0, 1], [54, 1], [52, 1], [54, 1], [52, 1], [54, 1], [0, 1], [54, 1], [0, 2],
      [47, 3], [47, 3], [48, 2], [47, 3], [50, 1], [48, 1], [50, 1], [48, 1], [50, 1], [0, 1], [50, 1], [0, 1], [54, 1], [52, 1], [54, 1], [52, 1], [54, 1], [0, 1], [54, 1], [0, 6], [48, 6], [54, 1], [54, 1], [52, 4], [0, 3], [50, 1], [48, 1], [50, 1], [48, 1], [50, 1], [0, 1], [50, 1], [0, 1], [54, 1], [52, 1], [54, 1], [52, 1], [54, 1], [0, 1], [54, 1], [0, 2]]),
    mix: { syn: { vol: 2.5 } },
  },
  { // "Šine" — E phrygian, 132 bpm: two axles over a joint, all night long. Em Em F Em Em Em Bb B
    name: 'Šine', bpm: 132, div: 4, wave: true, dirty: 3.4,
    prog: [[28, 1], [28, 1], [29, 0], [28, 1], [28, 1], [28, 1], [22, 0], [23, 0]],
    bass: [0, 0, null, 0, 0, null, 0, 0, null, 0, 0, null, 12, 0, 0, null], bcut: 620, bq: 6, bwave: ['sawtooth', 'square'],
    kick: 'x...x...x...x...', snare: '....x.......x..x', hat: 'xx..xx..xx..xx..', rim: 'x.x.....x.x.....', tom: true, gate: 0.15,
    seq: { m: [0, 12, 1, 12, 0, 7, 6, 12], M: [0, 12, 1, 12, 0, 7, 4, 12], vol: 0.018 }, str: 0.013,
    syn: seq16([[52, 2], [52, 2], [0, 2], [52, 2], [53, 4], [52, 4], [52, 2], [52, 2], [0, 2], [55, 2], [53, 8], [53, 2], [53, 2], [0, 2], [57, 2], [56, 4], [53, 4], [52, 12], [0, 4],
      [52, 2], [52, 2], [0, 2], [52, 2], [58, 4], [57, 4], [52, 2], [52, 2], [0, 2], [55, 2], [53, 8], [58, 6], [57, 2], [53, 8], [54, 4], [51, 4], [47, 8]]),
  },
  { // "Lokomotiva" — D phrygian, 140 bpm: full power, nobody looks at the signals. Dm Dm Eb Dm Ab Ab Eb A
    name: 'Lokomotiva', bpm: 140, div: 4, wave: true, breath: true, dirty: 5,
    prog: [[26, 1], [26, 1], [27, 0], [26, 1], [32, 0], [32, 0], [27, 0], [33, 0]],
    bass: [0, 0, 0, 1, 0, 0, 12, 0, 0, 0, 0, 1, 0, 12, 0, 6], bcut: 640, bq: 10, bwave: ['sawtooth', 'square'],
    kick: 'x...x...x...x.x.', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx', rim: '..x..x..x..x..x.', anvil: 'x.......x..x....', clap: true, tom: true, gate: 0.11, str: 0.012,
    syn: seq16([[50, 2], [0, 2], [50, 2], [51, 2], [50, 8], [56, 2], [0, 2], [56, 2], [55, 2], [51, 8], [51, 3], [51, 3], [55, 2], [58, 4], [57, 4], [50, 12], [0, 4],
      [56, 3], [56, 3], [55, 2], [56, 8], [60, 3], [60, 3], [56, 2], [51, 8], [55, 4], [51, 4], [58, 4], [55, 4], [57, 4], [52, 4], [49, 8]]),
  },
];
function pulseWave(c, duty) {
  const n = 64, real = new Float32Array(n), imag = new Float32Array(n);
  for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
  return c.createPeriodicWave(real, imag);
}

const AudioSys = {
  ctx: null, playing: false, musicOn: true, song: SONGS[0],
  part: null, mute: null,   // instrument being scheduled now (null = sound effect), Set of silent ones (editor only)
  mixOf() { return this.part && this.song.mix && this.song.mix[this.part] || null; },
  lvl() { if (this.part && this.mute && this.mute.has(this.part)) return 0; const k = this.mixOf(); return k && k.vol !== undefined ? k.vol : 1; },
  setSong(i) {
    const sg = SONGS[i] || SONGS[0]; if (sg === this.song) return;
    this.song = sg; this.step = 0;
    if (this.dl2) this.dl2.delayTime.value = 60 / sg.bpm * 0.75;
  },
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = 0.55; this.master.connect(c.destination);
    this.musicG = c.createGain(); this.musicG.gain.value = 0.42; this.musicG.connect(this.master);
    this.sfxG = c.createGain(); this.sfxG.gain.value = 0.8; this.sfxG.connect(this.master);
    // bass bus: lowpassed
    this.bassBus = c.createBiquadFilter(); this.bassBus.type = 'lowpass'; this.bassBus.frequency.value = 750;
    this.bassBus.connect(this.musicG);
    this.sub = c.createBiquadFilter(); this.sub.type = 'lowpass'; this.sub.frequency.value = 420; this.sub.Q.value = 9; this.sub.connect(this.musicG);
    this.padBus = c.createBiquadFilter(); this.padBus.type = 'lowpass'; this.padBus.frequency.value = 1100; 
    // "chorus-y guitar" bus: dry + feedback echo
    this.echoIn = c.createGain();
    const dl = c.createDelay(1); dl.delayTime.value = 0.326;
    const fb = c.createGain(); fb.gain.value = 0.33;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    const wet = c.createGain(); wet.gain.value = 0.4;
    this.echoIn.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(this.musicG);
    this.echoIn.connect(this.musicG);
    this.padBus.connect(this.echoIn);
    // reverb (generated impulse) + sidechain duck bus for the custom track
    const ir = c.createBuffer(2, Math.floor(c.sampleRate * 2.6), c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const a = ir.getChannelData(ch); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 3.2); }
    this.dv = c.createGain(); this.dv.gain.value = 0.6; this.dv.connect(this.musicG);
    this.duck = c.createGain(); this.duck.connect(this.dv);
    this.verbIn = c.createGain(); const cv = c.createConvolver(); cv.buffer = ir; const vg = c.createGain(); vg.gain.value = 0.5;
    this.verbIn.connect(cv); cv.connect(vg); vg.connect(this.duck);
    this.rumbleIn = c.createGain(); const cv2 = c.createConvolver(); cv2.buffer = ir; const rl = c.createBiquadFilter(); rl.type = 'lowpass'; rl.frequency.value = 160; rl.Q.value = 2;
    const rg = c.createGain(); rg.gain.value = 0.9; this.rumbleIn.connect(cv2); cv2.connect(rl); rl.connect(rg); rg.connect(this.duck);
    this.dEcho = c.createGain(); const dl2 = this.dl2 = c.createDelay(1); dl2.delayTime.value = 60 / this.song.bpm * 0.75;
    const fb2 = c.createGain(); fb2.gain.value = 0.38; const lp2 = c.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 1800; const w2 = c.createGain(); w2.gain.value = 0.45;
    this.dEcho.connect(dl2); dl2.connect(lp2); lp2.connect(fb2); fb2.connect(dl2); lp2.connect(w2); w2.connect(this.duck); w2.connect(this.verbIn); this.dEcho.connect(this.duck);
    // chorus: two short delays drifting against each other, left and right
    this.chIn = c.createGain(); const chD = c.createGain(); chD.gain.value = 0.6; this.chIn.connect(chD); chD.connect(this.duck);
    for (const [base, rate, pan] of [[0.013, 0.55, -0.7], [0.019, 0.38, 0.7]]) {
      const d = c.createDelay(0.1), lfo = c.createOscillator(), lg = c.createGain(), pn = c.createStereoPanner(); d.delayTime.value = base; lfo.frequency.value = rate; lg.gain.value = 0.0035; pn.pan.value = pan;
      lfo.connect(lg); lg.connect(d.delayTime); lfo.start(); this.chIn.connect(d); d.connect(pn); pn.connect(this.duck);
    }
    const chV = c.createGain(); chV.gain.value = 0.4; this.chIn.connect(chV); chV.connect(this.verbIn);
    // dirt for the machine bass
    this.dirtIn = c.createGain(); const ws = c.createWaveShaper(), cv3 = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; cv3[i] = Math.tanh(x * 3) / Math.tanh(3); } ws.curve = cv3;
    const dlp = c.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2600; const dg0 = c.createGain(); dg0.gain.value = 0.3; this.dirtIn.connect(ws); ws.connect(dlp); dlp.connect(dg0); dg0.connect(this.duck);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = nb;
    this.p12 = pulseWave(c, 0.125); this.p25 = pulseWave(c, 0.25);
  },
  tone(wave, f, t, dur, vol, dest, slide, sustain) {
    vol *= this.lvl(); if (!vol) return;
    const k = this.mixOf(); if (k && k.wave) wave = k.wave;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    if (typeof wave === 'string') o.type = wave; else o.setPeriodicWave(wave);
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    if (sustain) g.gain.setValueAtTime(vol * 0.8, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfxG); o.start(t); o.stop(t + dur + 0.05);
  },
  noise(t, dur, vol, ftype, freq, dest, q) {
    vol *= this.lvl(); if (!vol) return;
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = ftype; f.frequency.value = freq; if (q) f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfxG);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  },
  // ---------- music
  startMusic() {
    if (!this.ctx || this.playing) return;
    this.playing = true; this.step = 0; this.next = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.sched(), 25);
  },
  sched() {
    while (this.next < this.ctx.currentTime + 0.15) { const S = this.song, e8 = 60 / S.bpm / (S.div || 2); if (S.wave) this.playWave(this.step, this.next, e8); else if (S.custom) this.playDevetina(this.step, this.next, e8); else this.playStep(this.step, this.next, e8); this.part = null; this.next += e8; this.step++; }
  },
  playStep(s, t, e8) {
    const raw = Math.floor(s / 8);
    const bar = raw < 28 ? raw : 4 + ((raw - 4) % 24);
    const S = this.song, i = s % 8, [root, minor] = S.prog[bar % 4], M = this.musicG, third = minor ? 3 : 4;
    // four-on-the-floor kick, deep and long
    this.part = 'drums';
    if (i % 2 === 0) { this.tone('sine', 130, t, 0.24, 0.95, M, 36); this.noise(t, 0.012, 0.25, 'lowpass', 1200, M); }
    if (bar >= 4) {
      // offbeat open hat, closed ticks, clap on 2 and 4
      if (i % 2 === 1) this.noise(t, 0.09, 0.07, 'highpass', 8000, M);
      else this.noise(t, 0.02, 0.03, 'highpass', 9500, M);
      if (i === 2 || i === 6) { this.noise(t, 0.16, 0.22, 'bandpass', 1300, M, 1.2); this.noise(t + 0.012, 0.12, 0.14, 'bandpass', 1500, M, 1.2); }
    }
    // rolling resonant saw bass — the filter breathes over each bar
    const cut = S.cut * (S.acid ? 1 + 1.6 * Math.abs(Math.sin((s % 32) / 32 * Math.PI)) : 1 + 0.5 * (i / 8));
    this.sub.frequency.setValueAtTime(cut, t); this.part = 'bass';
    if (S.bass[i] !== null) this.tone('sawtooth', mtof(root + S.bass[i]), t, e8 * 0.8, i % 2 ? 0.2 : 0.13, this.sub);
    if (i % 2 === 0) this.tone('square', mtof(root - 12), t, e8 * 0.9, 0.1, this.bassBus);
    // detuned saw pad, one chord per bar
    this.part = 'pad';
    if (bar >= 4 && i === 0) for (const n of [root + 24, root + 24 + third, root + 31]) {
      this.tone('sawtooth', mtof(n) * 0.997, t, e8 * 7.8, 0.022, this.padBus, null, true);
      this.tone('sawtooth', mtof(n) * 1.004, t, e8 * 7.8, 0.022, this.padBus, null, true);
    }
    // cold arpeggio
    this.part = 'arp';
    if (bar >= 8 && S.arp[i] !== null) {
      const tones = [root + 24, root + 24 + third, root + 31, root + 36];
      this.tone(this.p25, mtof(tones[S.arp[i]] + 12), t, e8 * 0.7, 0.03, this.echoIn);
    }
    // lead
    this.part = 'mel';
    if (bar >= 12) {
      const n = S.mel[(bar - 12) * 8 + i];
      if (n && n[0]) { this.tone(this.p12, mtof(n[0]), t, e8 * n[1] * 0.95, 0.055, this.echoIn, null, true); this.tone('sawtooth', mtof(n[0] - 12) * 1.003, t, e8 * n[1] * 0.95, 0.025, this.padBus, null, true); }
    }
  },
  // multi-oscillator voice: o = {waves, det (cents), atk, rel, cut, cutEnd, q, verb, echo, dry}
  voice(t, f, dur, vol, o) {
    vol *= this.lvl(); if (!vol) return;
    const k = this.mixOf();
    if (k) {
      const m = (v, x) => x === undefined ? v : v * x; o = { ...o, rel: m(o.rel || 0.06, k.rel), echo: Math.max(0, (o.echo || 0) + (k.echo || 0)), verb: Math.max(0, (o.verb || 0) + (k.verb || 0)) };
      if (o.cut) { o.cut = Math.min(16000, m(o.cut, k.cut)); if (o.cutEnd) o.cutEnd = Math.min(16000, m(o.cutEnd, k.cut)); o.q = m(o.q || 1, k.q); if (k.wave) o.waves = [k.wave]; }
    }
    const c = this.ctx, g = c.createGain(), atk = o.atk || 0.004, rel = o.rel || 0.06, waves = o.waves || ['sawtooth'], det = o.det || [0];
    let out = g;
    if (o.cut) {
      const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = o.q || 1;
      fl.frequency.setValueAtTime(o.cut, t); if (o.cutEnd) fl.frequency.exponentialRampToValueAtTime(o.cutEnd, t + atk + dur);
      g.connect(fl); out = fl;
    }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.setValueAtTime(vol, t + atk + dur * 0.6); g.gain.exponentialRampToValueAtTime(vol * 0.6, t + atk + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + atk + dur + rel);
    for (const w of waves) for (const d of det) {
      const os = c.createOscillator(); if (typeof w === 'string') os.type = w; else os.setPeriodicWave(w);
      os.frequency.setValueAtTime(f, t); os.detune.value = d; os.connect(g); os.start(t); os.stop(t + atk + dur + rel + 0.05);
    }
    if (o.dry !== 0) out.connect(o.dest || this.duck);
    const send = (node, amt) => { if (!amt) return; const sg = c.createGain(); sg.gain.value = amt; out.connect(sg); sg.connect(node); };
    send(this.verbIn, o.verb); send(this.dEcho, o.echo);
  },
  // "Devetina": intro 8 | groove 8 | hook 16 | breakdown 8 | drop 16, then loops groove..drop
  playDevetina(s, t, st) {
    const S = this.song, raw = Math.floor(s / 16), bar = raw < 56 ? raw : 8 + ((raw - 8) % 48), i = s % 16;
    const sec = bar < 8 ? 'in' : bar < 16 ? 'gr' : bar < 32 ? 'hk' : bar < 40 ? 'br' : 'dr';
    const [root, minor] = S.prog[bar % 8], third = minor ? 3 : 4, M = this.dv, beat = i % 4 === 0;
    const full = sec === 'gr' || sec === 'hk' || sec === 'dr', b4 = bar % 4;
    // ---- kick (+ sidechain duck + reverb rumble)
    this.part = 'drums';
    const fillGap = sec === 'hk' && bar === 31 && i >= 12;
    if (beat && (full && !fillGap || sec === 'in') && this.lvl()) {
      if (sec === 'in') this.tone('sine', 95, t, 0.3, bar < 4 ? 0.45 : 0.6, M, 38);
      else {
        this.tone('sine', 160, t, 0.32, 1.0, M, 40); this.tone('triangle', 900, t, 0.012, 0.25, M, 200);
        const kg = this.rumbleIn, rs = this.ctx.createGain(); rs.gain.value = 0.5; const lv = this.lvl(); // feed the rumble
        const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.2);
        rs.gain.setValueAtTime(0.5 * lv, t); rs.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.connect(rs); rs.connect(kg); o.start(t); o.stop(t + 0.3);
        const dg = this.duck.gain; dg.cancelScheduledValues(t); dg.setValueAtTime(0.3, t); dg.setTargetAtTime(1, t + 0.03, 0.07);
      }
    }
    // ---- rolling reese bass + sub
    const bo = S.bass[i]; this.part = 'bass';
    if ((full || sec === 'in' && bar >= 4) && bo !== null) {
      const sweep = sec === 'dr' ? 520 + 900 * (b4 * 16 + i) / 64 : sec === 'in' ? 160 + 40 * (bar - 4) : sec === 'gr' ? 260 + 30 * (bar - 8) : 480;
      this.voice(t, mtof(root + bo), st * 0.8, 0.09, { waves: ['sawtooth'], det: [-16, 16], cut: sweep * 1.8, cutEnd: sweep, q: 7, rel: 0.03 });
      if (sec !== 'in') this.voice(t, mtof(root + (bo === 12 ? 12 : 0)), st * 0.85, 0.2, { waves: ['sine'], rel: 0.02 });
    }
    if (sec === 'br' && i === 0) this.voice(t, mtof(root), st * 15, 0.14, { waves: ['sawtooth'], det: [-18, 18], cut: 220, cutEnd: 520, q: 4, atk: 0.2, rel: 0.4 });
    // ---- hats, ride, clap, snare roll
    this.part = 'drums';
    if (full || sec === 'in' && bar >= 4) {
      const acc = i % 4 === 2 ? 1 : i % 2 ? 0.45 : 0.6;
      this.noise(t, 0.025, (sec === 'in' ? 0.025 : 0.045) * acc, 'highpass', 9000, M);
      if (i % 4 === 2 && sec !== 'gr' && sec !== 'in') this.noise(t, 0.16, 0.06, 'highpass', 7000, M);
      if (sec === 'dr' && beat) this.noise(t, 0.4, 0.03, 'bandpass', 6500, M, 3);
    }
    if (full && (i === 4 || i === 12)) {
      for (let k = 0; k < 3; k++) this.noise(t + k * 0.011, 0.18 - k * 0.03, 0.2, 'bandpass', 1250 + k * 120, M, 1.3);
      this.noise(t, 0.2, 0.2, 'bandpass', 1300, this.verbIn, 1.2);
    }
    if (sec === 'hk' && bar === 31 && i >= 8 || sec === 'br' && bar >= 38) {
      const roll = bar === 39 ? 1 : bar === 38 ? (i % 2 === 0) : (i % 2 === 0);
      if (roll) { const v = sec === 'br' ? 0.06 + 0.16 * ((bar - 38) * 16 + i) / 32 : 0.1 + 0.012 * (i - 8); this.noise(t, 0.09, v, 'bandpass', 1800, M, 1); this.noise(t, 0.1, v * 0.6, 'bandpass', 1800, this.verbIn, 1); }
    }
    // ---- crash at section starts, risers before them
    if (i === 0 && (bar === 8 || bar === 16 || bar === 40 || raw >= 56 && bar === 8)) { this.noise(t, 2.2, 0.12, 'highpass', 5000, M); this.noise(t, 1.5, 0.1, 'highpass', 4000, this.verbIn); this.tone('sine', 55, t, 1.4, 0.35, M, 30); }
    if (i === 0 && (bar === 7 || bar === 15 || bar === 38) && this.lvl()) {
      const len = st * 16 * (bar === 38 ? 2 : 1), c = this.ctx, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      n.buffer = this.noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = 4; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(7000, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * this.lvl(), t + len); g.gain.linearRampToValueAtTime(0, t + len + 0.02);
      n.connect(f); f.connect(g); g.connect(M); g.connect(this.verbIn); n.start(t); n.stop(t + len + 0.05);
    }
    // ---- pads (slow attack, detuned, through reverb) — low and filtered
    this.part = 'pad';
    if (i === 0 && sec !== 'gr') {
      const lvl = sec === 'in' ? 0.014 : sec === 'br' ? 0.032 : 0.018, cut = sec === 'in' ? 380 + 80 * bar : sec === 'br' ? 600 + 160 * (bar - 32) : 900;
      for (const n of [root + 12, root + 12 + third, root + 19, root + 24]) this.voice(t, mtof(n + 12), st * 15, lvl, { det: [-12, 0, 13], cut, atk: sec === 'in' ? 1.2 : 0.4, rel: 0.7, verb: 0.7 });
    }
    // ---- chord stabs in the drop (offbeat, echoed, dull)
    this.part = 'stab';
    if (sec === 'dr' && (i === 6 || i === 14 && b4 % 2 === 1)) for (const n of [root + 24, root + 24 + third, root + 31])
      this.voice(t, mtof(n), st * 0.6, 0.03, { det: [-10, 10], cut: 1600, cutEnd: 350, q: 6, rel: 0.05, echo: 0.8, verb: 0.35 });
    // ---- low resonant pluck arpeggio; eerie metal ping in the intro
    const tones = [root + 24, root + 24 + third, root + 31, root + 25], an = S.arp[(i + bar) % 8]; this.part = 'arp';
    const arpOn = an !== null && (sec === 'hk' || sec === 'dr' || sec === 'br' && i % 4 === 0), introPing = sec === 'in' && i === 10 && bar % 2 === 1;
    if (introPing) {
      const f = mtof(root + 37);
      this.voice(t, f, st * 0.5, 0.03, { waves: ['triangle'], rel: 0.4, echo: 0.6, verb: 0.6 });
      this.voice(t, f * 2.76, st * 0.2, 0.01, { waves: ['sine'], rel: 0.3, echo: 0.4, verb: 0.5 });
    } else if (arpOn) {
      const n = tones[an];
      this.voice(t, mtof(n), st * 0.45, sec === 'br' ? 0.05 : 0.035, { waves: ['sawtooth'], cut: 1100 + (sec === 'dr' ? 500 * b4 / 3 : 0), cutEnd: 220, q: 9, rel: 0.1, echo: 0.6, verb: 0.3 });
    }
    // ---- lead: low detuned saw stack, dark filter, square sub-octave
    this.part = 'hook';
    if (sec === 'hk' || sec === 'dr') {
      const n = S.hook[((bar - (sec === 'hk' ? 16 : 40)) % 8) * 16 + i];
      if (n && n[0]) {
        const d = st * n[1] * 0.9, f = mtof(n[0]);
        this.voice(t, f, d, 0.05, { waves: ['sawtooth'], det: [-13, 0, 12], cut: 1500, cutEnd: 550, q: 5, rel: 0.12, echo: 0.5, verb: 0.4 });
        this.voice(t, f / 2, d, 0.03, { waves: ['square'], cut: 700, rel: 0.08 });
        if (sec === 'dr' || bar >= 24) this.voice(t, f * 1.5, d, 0.012, { waves: ['sawtooth'], det: [-6, 6], cut: 900, rel: 0.1, echo: 0.7, verb: 0.6 });
      }
    }
    this.part = 'slow';
    if (sec === 'br') {
      const n = S.slow[(bar - 32) * 16 + i];
      if (n && n[0]) {
        this.voice(t, mtof(n[0]), st * n[1] * 0.95, 0.045, { waves: ['sawtooth'], det: [-14, 14], cut: 1000, q: 3, atk: 0.4, rel: 0.9, verb: 0.9, echo: 0.4 });
        this.voice(t, mtof(n[0] - 12), st * n[1] * 0.95, 0.03, { waves: ['sawtooth'], cut: 500, atk: 0.4, rel: 0.9, verb: 0.5 });
      }
    }
  },
  // intro 8 | verse 16 (machine + guitar) | hook 16 (high bass) | bridge 8 (no drums) | full 16, then loops verse..full
  playWave(s, t, st) {
    const S = this.song, raw = Math.floor(s / 16), bar = raw < 64 ? raw : 8 + ((raw - 8) % 56), i = s % 16, M = this.dv;
    const sec = bar < 8 ? 'in' : bar < 24 ? 'vs' : bar < 40 ? 'hk' : bar < 48 ? 'br' : 'fl', drums = sec !== 'in' && sec !== 'br', b8 = bar % 8;
    const [root, minor] = S.prog[b8], third = minor ? 3 : 4, last = b8 === 7, on = (p, k) => p && p[k] !== '.';
    // ---- drum machine: short, dry, a little boxy
    this.part = 'drums'; const lv = this.lvl();
    if ((drums || sec === 'in' && bar >= 4) && on(S.kick, i) && !(bar === 39 && i > 7) && lv) {
      this.tone('sine', 170, t, 0.2, drums ? 0.95 : 0.6, M, 46); this.tone('triangle', 1100, t, 0.01, 0.2, M, 300);
      const dg = this.duck.gain; dg.cancelScheduledValues(t); dg.setValueAtTime(drums ? 0.45 : 0.7, t); dg.setTargetAtTime(1, t + 0.02, 0.06);
    }
    if (drums && on(S.snare, i)) {   // gated: a burst of room that is cut off
      this.tone('triangle', 230, t, 0.09, 0.3, M, 130); this.noise(t, 0.07, 0.3, 'highpass', 1500, M);
      const c = this.ctx, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.6;
      g.gain.setValueAtTime(0.16 * lv, t); g.gain.setValueAtTime(0.13 * lv, t + S.gate); g.gain.linearRampToValueAtTime(0, t + S.gate + 0.02); n.connect(f); f.connect(g); g.connect(M); n.start(t); n.stop(t + S.gate + 0.05);
      if (S.clap && sec !== 'vs') for (let k = 0; k < 3; k++) this.noise(t + k * 0.012, 0.09, 0.12, 'bandpass', 1300 + k * 150, M, 1.4);
    }
    if ((drums || sec === 'in' && bar >= 6) && on(S.hat, i)) this.noise(t, S.hat[i] === 'o' ? 0.12 : 0.022, (S.hat[i] === 'o' ? 0.05 : 0.04) * (i % 4 === 0 ? 0.7 : 1), 'highpass', S.hat[i] === 'o' ? 7000 : 9000, M);
    if (drums && sec !== 'vs' && on(S.rim, i)) this.tone('square', 1700, t, 0.018, 0.05, M, 900);
    if (S.anvil && (drums || sec === 'br' && bar % 2 === 0) && on(S.anvil, i)) for (const [f, v] of [[523, 0.03], [811, 0.024], [1373, 0.016]]) this.voice(t, f * (i % 8 < 4 ? 1 : 0.84), st * 0.2, v, { waves: ['square'], cut: 3200, cutEnd: 900, q: 2, rel: 0.22, verb: 0.6, echo: 0.2 });   // hammer on a rail
    if (S.tom && last && i >= 10 && (drums || sec === 'br') && i % 2 === 0) { const f = [190, 150, 110][(i - 10) / 2]; this.tone('sine', f, t, 0.24, 0.42, M, f * 0.55); this.noise(t, 0.05, 0.1, 'lowpass', 900, M); }
    if (sec === 'br' && bar >= 46 && (i % 4 === 0 || bar === 47 && i % 2 === 0)) this.noise(t, 0.08, 0.05 + 0.1 * ((bar - 46) * 16 + i) / 32, 'bandpass', 1700, this.verbIn, 1);
    if (i === 0 && (bar === 8 || bar === 24 || bar === 48)) { this.noise(t, 1.8, 0.09, 'highpass', 5200, M); this.noise(t, 1.2, 0.08, 'highpass', 4200, this.verbIn); }
    this.part = 'breath';
    if (S.breath && sec !== 'in' && (i === 6 || i === 14 && bar % 2)) this.voiceNoise(t, st * 1.7, 0.045);
    // ---- machine bass: the filter opens over eight bars
    if (S.dirty && i === 0) this.dirtIn.gain.setValueAtTime(S.dirty, t);
    const bo = S.bass[i]; this.part = 'bass';
    if (bo !== null && (sec !== 'br' || bar < 44) && !(sec === 'in' && bar < 2)) {
      const cut = S.bcut * (sec === 'in' ? 0.5 + bar * 0.06 : sec === 'br' ? 0.6 : 0.85 + 0.6 * Math.abs(Math.sin((b8 * 16 + i) / 128 * Math.PI)) + (sec === 'fl' ? 0.35 : 0)), f = mtof(root + bo), acc = i % 4 === 2 ? 1 : 0.8;
      this.voice(t, f, st * 0.62, 0.085 * acc, { waves: S.bwave, det: [-5, 5], cut: cut * 2.6, cutEnd: cut * 0.7, q: S.bq, rel: 0.03, dest: S.dirty ? this.dirtIn : null });
      this.voice(t, mtof(root + (root < 27 ? 12 : 0)), st * 0.7, 0.13, { waves: ['sine'], rel: 0.02 });
    }
    // ---- wet guitar: plucked, chorused, always the same figure
    this.part = 'gtr'; const gn = S.gtr && i % 2 === 0 ? S.gtr[minor ? 'm' : 'M'][i / 2] : null;
    if (gn !== null && !(sec === 'in' && bar < 2)) {
      const f = mtof(root + 24 + gn);
      this.voice(t, f, st * 1.2, S.gtr.vol * (i % 8 === 0 ? 1.15 : 0.9), { waves: ['sawtooth', 'triangle'], det: [-4, 5], cut: 2600, cutEnd: 480, q: 1.5, rel: 0.45, dest: this.chIn, echo: 0.25 });
    }
    // ---- ticking sequencer
    this.part = 'seq'; const qn = S.seq ? S.seq[minor ? 'm' : 'M'][(i + bar * 2) % 8] : null;
    if (qn !== null && (sec !== 'in' || bar >= 4)) this.voice(t, mtof(root + 24 + qn), st * 0.35, S.seq.vol * (sec === 'br' ? 1.3 : 1), { waves: [this.p25], cut: 1500 + 500 * Math.sin(bar * 0.8), cutEnd: 500, q: 4, rel: 0.06, echo: 0.35, verb: 0.15 });
    // ---- string machine
    this.part = 'pad';
    if (i === 0 && (sec !== 'vs' || bar >= 16)) for (const n of [root + 24, root + 24 + third, root + 31]) this.voice(t, mtof(n + (n < 52 ? 12 : 0)), st * 14.5, S.str * (sec === 'br' ? 1.7 : 1), { det: [-9, 8], cut: sec === 'br' ? 1500 : 1000, atk: 0.35, rel: 0.6, dest: this.chIn });
    // ---- the high bass that sings
    this.part = 'hb';
    if (S.hb && (sec === 'hk' || sec === 'fl')) {
      const n = S.hb[b8 * 16 + i];
      if (n && n[0]) { const f = mtof(n[0]), d = st * n[1] * 0.93; this.voice(t, f, d, 0.085, { waves: ['sawtooth', 'square'], det: [-3, 3], cut: 2100, cutEnd: 620, q: 2, rel: 0.09, dest: this.chIn, echo: 0.2 }); this.voice(t, f, d, 0.05, { waves: ['triangle'], rel: 0.06 }); }
    }
    // ---- cold synth line: alone in the bridge, on top at the end (without a high bass it carries the hook)
    this.part = 'syn';
    if (sec === 'br' || sec === 'fl' || !S.hb && sec === 'hk') {
      const n = S.syn[b8 * 16 + i];
      if (n && n[0]) { const f = mtof(n[0]), d = st * n[1] * 0.9; this.voice(t, f, d, S.hb ? 0.026 : 0.05, { waves: ['sawtooth', this.p25], det: [-8, 7], cut: S.hb ? 1700 : 2000, cutEnd: 700, q: 3, atk: S.hb ? 0.05 : 0.004, rel: 0.16, echo: 0.5, verb: 0.5 }); if (!S.hb) this.voice(t, f / 2, d, 0.035, { waves: ['square'], cut: 800, rel: 0.08, verb: 0.2 }); }
    }
  },
  voiceNoise(t, dur, vol) {   // an exhale
    vol *= this.lvl(); if (!vol) return;
    const c = this.ctx, n = c.createBufferSource(), f = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.noiseBuf;
    f.type = 'bandpass'; f.Q.value = 2.5; f.frequency.setValueAtTime(1900, t); f.frequency.exponentialRampToValueAtTime(900, t + dur); f2.type = 'highpass'; f2.frequency.value = 500;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    n.connect(f); f.connect(f2); f2.connect(g); g.connect(this.dv); g.connect(this.verbIn); n.start(t, Math.random() * 0.4); n.stop(t + dur + 0.03);
  },
  stopMusic() { clearInterval(this.timer); this.playing = false; },
  toggleMusic() {
    if (!this.ctx) return;
    this.musicOn = !this.musicOn;
    this.musicG.gain.setTargetAtTime(this.musicOn ? 0.42 : 0, this.ctx.currentTime, 0.05);
  },
  // ---------- sfx
  sfx(name, arg) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'shot':
        this.noise(t, 0.16, arg ? 0.32 : 0.5, 'lowpass', arg ? 2200 : 3300);
        this.tone('square', arg ? 170 : 240, t, 0.09, 0.2, null, 45); break;
      case 'zip': this.noise(t, 0.2, arg ? 0.3 : 0.45, 'bandpass', 1500, null, 0.7); this.tone('square', 320, t, 0.12, 0.18, null, 60); break;
      case 'shotgun': this.noise(t, 0.3, arg ? 0.45 : 0.7, 'lowpass', 2000); this.tone('square', 150, t, 0.18, 0.3, null, 35); break;
      case 'ak': this.noise(t, 0.09, arg ? 0.28 : 0.42, 'lowpass', 3800); this.tone('square', 260, t, 0.05, 0.15, null, 70); break;
      case 'tt': this.noise(t, 0.18, arg ? 0.36 : 0.55, 'lowpass', 3800); this.tone('square', arg ? 200 : 280, t, 0.08, 0.22, null, 50); break;
      case 'ak47': this.noise(t, 0.12, arg ? 0.32 : 0.5, 'lowpass', 2600); this.tone('square', 190, t, 0.07, 0.2, null, 50); break;
      case 'ray': this.noise(t, 0.05, arg ? 0.3 : 0.45, 'highpass', 3200); this.tone('triangle', 330, t, 0.09, arg ? 0.16 : 0.26, null, 70); this.tone('sawtooth', 100, t, 0.16, 0.05, null, 62); break;   // coil gun: a snap and a hum
      case 'rifle': this.noise(t, 0.25, arg ? 0.4 : 0.6, 'lowpass', 4500); this.tone('square', 300, t, 0.12, 0.25, null, 40); break;
      case 'boom': this.noise(t, 0.9, 0.9, 'lowpass', 900); this.tone('sine', 110, t, 0.8, 0.8, null, 28); this.noise(t, 0.3, 0.4, 'lowpass', 3000); break;
      case 'glass': this.noise(t, 0.15, 0.35, 'highpass', 5000); this.noise(t + 0.05, 0.6, 0.25, 'lowpass', 700); break;
      case 'swing': this.noise(t, 0.07, 0.14, 'bandpass', 2600, null, 1); break;
      case 'stab': this.tone('square', 700, t, 0.07, 0.18, null, 90); this.noise(t, 0.06, 0.2, 'bandpass', 1200, null, 2); break;
      case 'ring': for (const q of [0, 0.42]) { this.tone('square', 860, t + q, 0.3, 0.05); this.tone('square', 690, t + q + 0.02, 0.3, 0.04); } break;
      case 'lighter': this.noise(t, 0.04, 0.2, 'highpass', 4200); this.noise(t + 0.09, 0.05, 0.24, 'highpass', 3600); break;
      case 'squeak': { const f = 2300 + Math.random() * 1500; this.tone('square', f, t, 0.045, 0.016, null, f * 1.3); this.tone('square', f * 1.15, t + 0.07, 0.04, 0.012, null, f); break; }
      case 'pee': this.noise(t, 0.2, 0.05, 'bandpass', 2300, null, 0.8); this.noise(t, 0.2, 0.03, 'highpass', 4200); break;
      case 'wind': this.noise(t, 1.6, 0.1, 'bandpass', 520, null, 1.4); break;
      case 'punch': this.tone('square', 160, t, 0.08, 0.25, null, 60); this.noise(t, 0.05, 0.2, 'lowpass', 900); break;
      case 'death': this.noise(t, 0.22, 0.3, 'lowpass', 1200); this.tone('square', 300, t, 0.3, 0.14, null, 40); break;
      case 'click': this.tone('square', 1400, t, 0.025, 0.1); break;
      case 'pickup': this.tone(this.p25, 660, t, 0.05, 0.12); this.tone(this.p25, 990, t + 0.05, 0.07, 0.12); break;
      case 'growl': this.tone('sawtooth', 78, t, 0.35, 0.16, null, 52); this.noise(t, 0.32, 0.22, 'bandpass', 420, null, 2); break;
      case 'screech': this.tone('sawtooth', 1050, t, 0.22, 0.07, null, 520); this.noise(t, 0.2, 0.16, 'bandpass', 2400, null, 4); break;
      case 'crack': this.noise(t, 0.05, 0.5, 'bandpass', 1900, null, 2); this.tone('square', 130, t, 0.09, 0.28, null, 45); this.noise(t + 0.03, 0.08, 0.25, 'lowpass', 700); break;
      case 'chop': this.noise(t, 0.05, 0.4, 'highpass', 2600); this.noise(t + 0.02, 0.16, 0.45, 'lowpass', 800); this.tone('triangle', 170, t, 0.12, 0.4, null, 45); break;
      case 'steam': this.noise(t, 1.1, 0.16, 'highpass', 2600); this.noise(t, 0.5, 0.12, 'bandpass', 900, null, 1); break;
      case 'buzz': this.tone('sawtooth', 100, t, 0.5, 0.12, null, 96); this.tone('square', 50, t, 0.5, 0.1, null, 49); this.noise(t, 0.4, 0.12, 'highpass', 3500); break;
      case 'siren': this.tone('sawtooth', 330, t, 0.55, 0.07, null, 520); this.tone('sawtooth', 520, t + 0.55, 0.6, 0.07, null, 330); break;
      case 'rail': for (const q of [0, 0.13]) { this.noise(t + q, 0.07, arg ? 0.13 : 0.07, 'lowpass', 420); this.tone('sine', 92, t + q, 0.08, arg ? 0.11 : 0.06, null, 58); } break;   // two axles over a joint
      case 'horn': this.tone('sawtooth', 311, t, 0.75, 0.05, null, 309, true); this.tone('sawtooth', 370, t, 0.75, 0.05, null, 368, true); this.noise(t, 0.6, 0.03, 'bandpass', 900, null, 1); break;
      case 'brake': this.tone('sawtooth', 1480, t, 1, 0.035, null, 860, true); this.tone('sawtooth', 1510, t, 1, 0.03, null, 905, true); this.noise(t, 1.1, 0.14, 'bandpass', 2600, null, 2); break;
      case 'splash': this.noise(t, 0.28, 0.26, 'bandpass', 700, null, 0.8); this.noise(t + 0.05, 0.3, 0.14, 'highpass', 2400); break;
      case 'croak': this.tone('square', 95, t, 0.16, 0.12, null, 70); this.tone('square', 88, t + 0.14, 0.2, 0.12, null, 55); break;
      case 'harpoon': this.noise(t, 0.14, 0.34, 'bandpass', 1400, null, 1); this.tone('triangle', 420, t, 0.12, 0.2, null, 90); break;
      case 'bow': this.tone('triangle', 240, t, 0.08, 0.18, null, 80); this.noise(t, 0.05, 0.1, 'bandpass', 2000, null, 1); break;
      case 'lever': this.tone('square', 120, t, 0.09, 0.25, null, 60); this.noise(t + 0.08, 0.5, 0.3, 'lowpass', 600); this.tone('sawtooth', 60, t + 0.1, 0.5, 0.12, null, 45); break;
      case 'roar': this.tone('sawtooth', 70, t, 0.9, 0.3, null, 34); this.tone('square', 46, t, 0.9, 0.22, null, 28); this.noise(t, 0.9, 0.3, 'bandpass', 320, null, 1.5); break;
      case 'rev': this.tone('sawtooth', 48, t, 0.5, 0.2, null, 105); this.tone('square', 36, t, 0.5, 0.12, null, 80); this.noise(t, 0.45, 0.16, 'bandpass', 260, null, 2); break;
      case 'clank': this.tone('square', 760, t, 0.07, 0.07, null, 520); this.tone('triangle', 1430, t, 0.12, 0.1, null, 1200); this.noise(t, 0.04, 0.16, 'highpass', 3000); break;
      case 'press': this.noise(t, 0.3, 0.6, 'lowpass', 700); this.tone('sine', 90, t, 0.35, 0.6, null, 30); this.tone('square', 410, t, 0.1, 0.06, null, 300); this.noise(t + 0.12, 0.4, 0.1, 'highpass', 3000); break;
      case 'flame': this.noise(t, 0.4, 0.2, 'lowpass', 900); this.noise(t, 0.3, 0.09, 'bandpass', 2200, null, 0.7); break;
      case 'nail': this.noise(t, 0.05, arg ? 0.2 : 0.3, 'highpass', 2400); this.tone('square', 520, t, 0.04, 0.12, null, 120); this.noise(t + 0.03, 0.09, 0.1, 'bandpass', 5000); break;
      case 'laugh': for (let i = 0; i < 6; i++) { const u = t + i * 0.085; this.tone('sawtooth', 330 - i * 22 + (i & 1) * 60, u, 0.06, 0.13, null, 210 - i * 10, true); this.noise(u, 0.05, 0.1, 'bandpass', 1500, null, 2.5); } break;   // a high broken giggle
      case 'shout': this.tone('sawtooth', 215, t, 0.26, 0.17, null, 150, true); this.tone('square', 108, t, 0.24, 0.07, null, 78); this.noise(t, 0.24, 0.24, 'bandpass', 950, null, 2.2); this.noise(t + 0.02, 0.18, 0.12, 'bandpass', 2300, null, 3); break;   // a man yelling
      case 'neigh': [980, 1120, 900, 1020, 760, 840, 560, 420].forEach((f, k) => this.tone('sawtooth', f, t + k * 0.075, 0.09, 0.07, null, f * 0.84)); this.noise(t, 0.6, 0.14, 'bandpass', 1500, null, 1.6); break;
      case 'moo': this.tone('sawtooth', 130, t, 0.7, 0.12, null, 95, true); this.tone('square', 65, t, 0.7, 0.05, null, 48, true); break;
      case 'zap': this.noise(t, 0.08, 0.12, 'highpass', 4000); this.tone('square', 1800, t, 0.05, 0.05, null, 600); break;
      case 'thud': this.tone('triangle', 220, t, 0.1, 0.3, null, 70); break;
      case 'clear': [69, 72, 76, 81].forEach((m, k) => this.tone(this.p25, mtof(m), t + k * 0.09, 0.25, 0.12)); break;
      case 'die': [64, 60, 57, 52].forEach((m, k) => this.tone(this.p12, mtof(m), t + k * 0.14, 0.3, 0.12)); break;
    }
  },
};
