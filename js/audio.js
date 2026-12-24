'use strict';
// ───────── Dźwięk: wszystko syntezowane w WebAudio ─────────
const Snd = {
  ctx: null, on: true, music: true, intensity: 0, last: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A();
    const comp = c.createDynamicsCompressor(); comp.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.gain.value = .5; this.sfx.connect(comp);
    this.mus = c.createGain(); this.mus.gain.value = this.music ? .2 : 0; this.mus.connect(comp);
    const n = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    // prosty pogłos
    const ir = c.createBuffer(2, c.sampleRate * 1.6, c.sampleRate);
    for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (random() * 2 - 1) * pow(1 - i / q.length, 3); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .35; this.rev.connect(rg); rg.connect(comp);
    this.sfx.connect(this.rev);
    this.step = 0; this.next = c.currentTime + .1;
    setInterval(() => this.seq(), 40);
  },
  setMusic(v) { this.music = v; if (this.mus) this.mus.gain.value = v ? .2 : 0; },
  tone(f0, f1, dur, type = 'square', vol = .3, at = 0, dst) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(dst || this.sfx); o.start(t); o.stop(t + dur);
  },
  noise(f0, f1, dur, vol = .4, q = 1, type = 'bandpass', at = 0, dst) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dst || this.sfx); s.start(t, random()); s.stop(t + dur);
  },
  play(n) {
    if (!this.ctx || !this.on || Game.demo) return;
    const now = this.ctx.currentTime; if (now - (this.last[n] || 0) < .035) return; this.last[n] = now;
    const T = this.tone.bind(this), N = this.noise.bind(this), r = rnd(.92, 1.08);
    switch (n) {
      case 'swing': N(900 * r, 3200, .13, .28, 1.5); break;
      case 'swing2': N(500 * r, 2200, .24, .45, 1.2); T(180, 60, .2, 'triangle', .15); break;
      case 'hit': N(2400, 300, .14, .7, .7); T(260 * r, 60, .13, 'square', .28); T(1900 * r, 900, .1, 'triangle', .16); break;
      case 'heavy': N(1600, 90, .35, 1, .6); T(170 * r, 32, .35, 'sawtooth', .5); T(2300 * r, 700, .18, 'triangle', .2); break;
      case 'block': T(1500 * r, 1250, .16, 'square', .13); T(2230 * r, 2000, .24, 'triangle', .22); N(4000, 2000, .07, .35); break;
      case 'parry': T(1760, 1750, .7, 'triangle', .35); T(2637, 2630, .9, 'sine', .3); N(6000, 3000, .12, .5); break;
      case 'clash': T(1318 * r, 1300, .5, 'triangle', .35); T(1870 * r, 1800, .5, 'square', .09); N(5000, 900, .25, .7); break;
      case 'jump': T(160, 330, .12, 'triangle', .2); N(600, 1200, .1, .15); break;
      case 'land': N(300, 80, .13, .5, .7, 'lowpass'); break;
      case 'dash': N(400, 2600, .2, .4, .8); break;
      case 'thunder': N(5000, 60, 1.1, 1, .4, 'lowpass'); N(7000, 2000, .1, .8); T(90, 28, .8, 'sawtooth', .4); break;
      case 'zap': T(1400 * r, 130, .2, 'sawtooth', .22); N(6000, 1500, .16, .4); break;
      case 'fire': N(300, 1500, .3, .55, .6); N(1200, 120, .55, .45, .5, 'lowpass', .1); break;
      case 'boom': N(1800, 40, 1, 1.2, .4, 'lowpass'); T(110, 24, .9, 'sine', .9); break;
      case 'charge': T(110, 880, .75, 'sawtooth', .12); T(165, 1320, .75, 'square', .06); N(300, 5000, .75, .2); break;
      case 'soul': T(740 * r, 210, .6, 'sine', .3); T(1110 * r, 280, .5, 'triangle', .12, .05); N(700, 2600, .5, .25, 4); break;
      case 'slice': N(9000, 1200, .32, .8, 2.5); T(3200, 500, .25, 'triangle', .22); break;
      case 'shatter': for (let i = 0; i < 7; i++) T(rnd(1500, 4200), rnd(800, 1500), .2, 'triangle', .13, i * .035); N(7000, 1500, .5, .6); break;
      case 'gong': T(98, 95, 2.2, 'sine', .7); T(147, 144, 1.6, 'triangle', .25); T(233, 230, 1.1, 'triangle', .16); N(900, 100, .3, .4); break;
      case 'break': N(3000, 200, .5, .9, .6); T(500, 50, .5, 'square', .25); break;
      case 'move': T(520, 640, .05, 'square', .1); break;
      case 'ok': T(440, 440, .07, 'square', .12); T(660, 660, .12, 'square', .12, .07); break;
      case 'heart': T(62, 40, .16, 'sine', .9); T(55, 36, .2, 'sine', .7, .2); break;
    }
  },
  // Mroczna pętla: bas, arpeggio, bębny (16 kroków × 8 taktów)
  seq() {
    const c = this.ctx; if (!c || !this.music) { if (c) this.next = c.currentTime + .1; return; }
    if (this.next < c.currentTime - .5) this.next = c.currentTime + .05;
    const sp = 60 / 138 / 4;
    while (this.next < c.currentTime + .14) {
      const at = this.next - c.currentTime, s = this.step & 15, bar = (this.step >> 4) & 7;
      const root = [38, 38, 34, 36, 38, 41, 34, 33][bar], F = m => 440 * pow(2, (m - 69) / 12);
      const third = [3, 3, 4, 4, 3, 4, 4, 4][bar], hot = this.intensity > 0;
      if ([0, 3, 6, 8, 11, 14].includes(s)) this.tone(F(root), F(root), .15, 'sawtooth', .5, at, this.mus);
      const arp = [0, 7, 12, 12 + third, 19, 12 + third, 12, 7][(this.step >> 1) & 7];
      if (!(s & 1)) this.tone(F(root + 24 + arp), F(root + 24 + arp), .11, 'square', hot ? .14 : .08, at, this.mus);
      if (hot && s % 4 === 2) this.tone(F(root + 36 + arp), F(root + 36 + arp), .09, 'square', .07, at, this.mus);
      if (s === 0) { this.tone(F(root + 12), F(root + 12), sp * 15, 'triangle', .3, at, this.mus); this.tone(F(root + 19), F(root + 19), sp * 15, 'triangle', .2, at, this.mus); }
      if (hot) {
        if (s % 8 === 0 || s === 10) { this.tone(150, 38, .16, 'sine', 1.3, at, this.mus); }
        if (s === 4 || s === 12) this.noise(1900, 900, .14, .8, .6, 'bandpass', at, this.mus);
        if (s % 2 === 0) this.noise(8000, 8000, .04, .3, 1, 'highpass', at, this.mus);
        const mel = [[0, 12], [3, 15], [6, 14], [8, 12], [12, 7]].find(m => m[0] === s);
        if (mel && bar >= 4) this.tone(F(root + 24 + mel[1]), F(root + 24 + mel[1]), .24, 'sawtooth', .15, at, this.mus);
      } else if (s === 0) this.tone(90, 36, .3, 'sine', .8, at, this.mus);
      this.step++; this.next += sp;
    }
  }
};
