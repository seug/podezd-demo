'use strict';
// Original 8-bit post-punk style music + SFX, synthesized with WebAudio (no samples).
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

function melGrid(src) { const g = new Array(128).fill(null); let s = 0; for (const n of src) { g[s] = n; s += n[1]; } return g; }
// Two original dark techno / darkwave themes. 28 bars — 4 bars kick+bass, then hats/clap/pad,
// then the cold arpeggio, then the lead (16 bars); loops bars 4..27.
// prog: [root midi, minor?] per bar (4-bar cycle). mel: [midi, length in eighths], 128 eighths, midi 0 = rest.
const SONGS = [
  { // "Devetina" — A minor, 122 bpm, Am Am F E
    bpm: 122, prog: [[33, 1], [33, 1], [29, 0], [28, 0]],
    bass: [0, 0, 12, 0, 0, 12, 0, 7], cut: 420, arp: [0, 2, 1, 2, 3, 2, 1, 2],
    mel: melGrid([[64, 6], [62, 2], [60, 4], [59, 4], [57, 8], [55, 4], [56, 4], [64, 6], [65, 2], [64, 4], [62, 4], [60, 6], [59, 2], [56, 8],
      [69, 6], [67, 2], [65, 4], [64, 4], [62, 8], [60, 4], [62, 4], [64, 4], [60, 4], [57, 4], [59, 4], [56, 8]]),
  },
  { // "Pijaca" — D minor, 128 bpm, driving: Dm Bb Gm A
    bpm: 128, prog: [[26, 1], [34, 0], [31, 1], [33, 0]],
    bass: [0, 12, 0, 12, 0, 12, 10, 12], cut: 520, arp: [3, 1, 2, 0, 2, 1, 3, 2], acid: true,
    mel: melGrid([[62, 2], [65, 2], [69, 4], [70, 4], [69, 2], [65, 2], [67, 8], [62, 4], [64, 4], [61, 8], [0, 24],
      [69, 2], [70, 2], [72, 4], [74, 4], [72, 2], [70, 2], [69, 8], [67, 4], [65, 4], [64, 4], [61, 4], [0, 24]]),
  },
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
    const bar = raw < 28 ? raw : 4 + ((raw - 4) % 24);
    const S = this.song, i = s % 8, [root, minor] = S.prog[bar % 4], M = this.musicG, third = minor ? 3 : 4;
    // four-on-the-floor kick, deep and long
    if (i % 2 === 0) { this.tone('sine', 130, t, 0.24, 0.95, M, 36); this.noise(t, 0.012, 0.25, 'lowpass', 1200, M); }
    if (bar >= 4) {
      // offbeat open hat, closed ticks, clap on 2 and 4
      if (i % 2 === 1) this.noise(t, 0.09, 0.07, 'highpass', 8000, M);
      else this.noise(t, 0.02, 0.03, 'highpass', 9500, M);
      if (i === 2 || i === 6) { this.noise(t, 0.16, 0.22, 'bandpass', 1300, M, 1.2); this.noise(t + 0.012, 0.12, 0.14, 'bandpass', 1500, M, 1.2); }
    }
    // rolling resonant saw bass — the filter breathes over each bar
    const cut = S.cut * (S.acid ? 1 + 1.6 * Math.abs(Math.sin((s % 32) / 32 * Math.PI)) : 1 + 0.5 * (i / 8));
    this.sub.frequency.setValueAtTime(cut, t);
    this.tone('sawtooth', mtof(root + S.bass[i]), t, e8 * 0.8, i % 2 ? 0.2 : 0.13, this.sub);
    if (i % 2 === 0) this.tone('square', mtof(root - 12), t, e8 * 0.9, 0.1, this.bassBus);
    // detuned saw pad, one chord per bar
    if (bar >= 4 && i === 0) for (const n of [root + 24, root + 24 + third, root + 31]) {
      this.tone('sawtooth', mtof(n) * 0.997, t, e8 * 7.8, 0.022, this.padBus, null, true);
      this.tone('sawtooth', mtof(n) * 1.004, t, e8 * 7.8, 0.022, this.padBus, null, true);
    }
    // cold arpeggio
    if (bar >= 8) {
      const tones = [root + 24, root + 24 + third, root + 31, root + 36];
      this.tone(this.p25, mtof(tones[S.arp[i]] + 12), t, e8 * 0.7, 0.03, this.echoIn);
    }
    // lead
    if (bar >= 12) {
      const n = S.mel[(bar - 12) * 8 + i];
      if (n && n[0]) { this.tone(this.p12, mtof(n[0]), t, e8 * n[1] * 0.95, 0.055, this.echoIn, null, true); this.tone('sawtooth', mtof(n[0] - 12) * 1.003, t, e8 * n[1] * 0.95, 0.025, this.padBus, null, true); }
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
      case 'tt': this.noise(t, 0.18, arg ? 0.36 : 0.55, 'lowpass', 3800); this.tone('square', arg ? 200 : 280, t, 0.08, 0.22, null, 50); break;
      case 'ak47': this.noise(t, 0.12, arg ? 0.32 : 0.5, 'lowpass', 2600); this.tone('square', 190, t, 0.07, 0.2, null, 50); break;
      case 'ray': this.tone('sawtooth', 1400, t, 0.18, arg ? 0.08 : 0.12, null, 180); this.tone(this.p25, 700, t, 0.2, 0.06, null, 90); break;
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
