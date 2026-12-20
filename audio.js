'use strict';
// Original 8-bit post-punk style music + SFX, synthesized with WebAudio (no samples).
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

// A minor post-punk progression: Am – F – C – G
const PROG = [{ root: 45, third: 3 }, { root: 41, third: 4 }, { root: 48, third: 4 }, { root: 43, third: 4 }];
// lead melody, 8 bars, [midi, length in eighths]
const MEL_SRC = [
  [76,3],[74,1],[72,2],[71,2],  [72,4],[69,4],  [67,2],[69,2],[72,2],[74,2],  [71,6],[67,2],
  [76,2],[76,1],[77,1],[76,2],[74,2],  [72,2],[74,2],[72,2],[69,2],  [67,3],[72,1],[71,2],[67,2],  [69,8],
];
function melGrid(src) { const g = new Array(64).fill(null); let s = 0; for (const n of src) { g[s] = n; s += n[1]; } return g; }
// Pijaca: D harmonic minor, faster, galloping bass, syncopated kick — Dm – Bb – C – A
const MEL2_SRC = [
  [74,2],[77,2],[76,1],[74,1],[72,2],  [70,3],[72,1],[74,4],  [76,2],[74,1],[72,1],[76,2],[79,2],  [73,6],[69,2],
  [81,2],[79,1],[77,1],[76,2],[77,2],  [74,2],[77,2],[74,2],[70,2],  [72,3],[74,1],[76,2],[79,2],  [76,2],[73,2],[69,4],
];
// song 0 is the original theme, untouched; song 1 plays at the market
const SONGS = [
  { bpm: 138, prog: PROG, mel: melGrid(MEL_SRC), kick: [0, 4], snare: [2, 6], bass: [0, 0, 0, 0, 0, 0, 0, 0], arp: [0, 1, 2, 1, 3, 1, 2, 1], gtrFrom: 4 },
  { bpm: 150, prog: [{ root: 38, third: 3 }, { root: 46, third: 4 }, { root: 48, third: 4 }, { root: 45, third: 4 }],
    mel: melGrid(MEL2_SRC), kick: [0, 3, 4], snare: [2, 6], bass: [0, 0, 12, 0, 0, 12, 7, 12], arp: [3, 1, 2, 0, 2, 1, 3, 2], gtrFrom: 2 },
];

function pulseWave(c, duty) {
  const n = 64, real = new Float32Array(n), imag = new Float32Array(n);
  for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
  return c.createPeriodicWave(real, imag);
}

const AudioSys = {
  ctx: null, playing: false, musicOn: true, song: SONGS[0],
  setSong(i) {
    const sg = SONGS[i] || SONGS[0]; if (sg === this.song) return;
    this.song = sg; this.step = 0;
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
    // "chorus-y guitar" bus: dry + feedback echo
    this.echoIn = c.createGain();
    const dl = c.createDelay(1); dl.delayTime.value = 0.326;
    const fb = c.createGain(); fb.gain.value = 0.33;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    const wet = c.createGain(); wet.gain.value = 0.4;
    this.echoIn.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(this.musicG);
    this.echoIn.connect(this.musicG);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = nb;
    this.p12 = pulseWave(c, 0.125); this.p25 = pulseWave(c, 0.25);
  },
  tone(wave, f, t, dur, vol, dest, slide, sustain) {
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
    while (this.next < this.ctx.currentTime + 0.15) { const e8 = 60 / this.song.bpm / 2; this.playStep(this.step, this.next, e8); this.next += e8; this.step++; }
  },
  playStep(s, t, e8) {
    const raw = Math.floor(s / 8);
    const bar = raw < 16 ? raw : 4 + ((raw - 4) % 12); // intro once, then loop bars 4..15
    const S = this.song, i = s % 8, ch = S.prog[bar % 4], M = this.musicG;
    // drums
    if (S.kick.includes(i)) this.tone('sine', 150, t, 0.13, 0.7, M, 42);
    if (S.snare.includes(i)) { this.noise(t, 0.13, 0.3, 'bandpass', 1800, M, 0.8); this.tone('triangle', 190, t, 0.06, 0.15, M); }
    this.noise(t, 0.03, i % 2 ? 0.04 : 0.06, 'highpass', 7000, M);
    // driving eighth-note bass
    this.tone('square', mtof(ch.root + S.bass[i]), t, e8 * 0.85, 0.2, this.bassBus);
    // cold arpeggiated "guitar"
    if (bar >= S.gtrFrom) {
      const tones = [ch.root + 12, ch.root + 12 + ch.third, ch.root + 19, ch.root + 24];
      this.tone(this.p25, mtof(tones[S.arp[i]] + 12), t, e8 * 1.6, 0.045, this.echoIn);
    }
    // sad lead
    if (bar >= 8) {
      const n = S.mel[(bar - 8) * 8 + i];
      if (n) this.tone(this.p12, mtof(n[0]), t, e8 * n[1] * 0.95, 0.07, this.echoIn, null, true);
    }
  },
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
      case 'rifle': this.noise(t, 0.25, arg ? 0.4 : 0.6, 'lowpass', 4500); this.tone('square', 300, t, 0.12, 0.25, null, 40); break;
      case 'boom': this.noise(t, 0.9, 0.9, 'lowpass', 900); this.tone('sine', 110, t, 0.8, 0.8, null, 28); this.noise(t, 0.3, 0.4, 'lowpass', 3000); break;
      case 'glass': this.noise(t, 0.15, 0.35, 'highpass', 5000); this.noise(t + 0.05, 0.6, 0.25, 'lowpass', 700); break;
      case 'swing': this.noise(t, 0.07, 0.14, 'bandpass', 2600, null, 1); break;
      case 'stab': this.tone('square', 700, t, 0.07, 0.18, null, 90); this.noise(t, 0.06, 0.2, 'bandpass', 1200, null, 2); break;
      case 'punch': this.tone('square', 160, t, 0.08, 0.25, null, 60); this.noise(t, 0.05, 0.2, 'lowpass', 900); break;
      case 'death': this.noise(t, 0.22, 0.3, 'lowpass', 1200); this.tone('square', 300, t, 0.3, 0.14, null, 40); break;
      case 'click': this.tone('square', 1400, t, 0.025, 0.1); break;
      case 'pickup': this.tone(this.p25, 660, t, 0.05, 0.12); this.tone(this.p25, 990, t + 0.05, 0.07, 0.12); break;
      case 'moo': this.tone('sawtooth', 130, t, 0.7, 0.12, null, 95, true); this.tone('square', 65, t, 0.7, 0.05, null, 48, true); break;
      case 'zap': this.noise(t, 0.08, 0.12, 'highpass', 4000); this.tone('square', 1800, t, 0.05, 0.05, null, 600); break;
      case 'thud': this.tone('triangle', 220, t, 0.1, 0.3, null, 70); break;
      case 'clear': [69, 72, 76, 81].forEach((m, k) => this.tone(this.p25, mtof(m), t + k * 0.09, 0.25, 0.12)); break;
      case 'die': [64, 60, 57, 52].forEach((m, k) => this.tone(this.p12, mtof(m), t + k * 0.14, 0.3, 0.12)); break;
    }
  },
};
