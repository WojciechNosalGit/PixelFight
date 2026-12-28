'use strict';
// ───────── Dźwięk: muzyka i głosy syntezowane w WebAudio, efekty z plików (sounds.js) ─────────
const Snd = {
  ctx: null, on: true, mv: 7, sv: 7, intensity: 0, last: {}, // mv / sv = głośność muzyki i efektów 0..10
  get music() { return this.mv > 0; },
  // przeglądarka wstrzymuje dźwięk do pierwszego klawisza / kliknięcia (chyba że gra ruszyła z pliku startowego)
  get blocked() { return !this.ctx || this.ctx.state === 'suspended'; },
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); Files.warm(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A();
    const comp = c.createDynamicsCompressor(); comp.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.gain.value = this.gain(this.sv, .5); this.sfx.connect(comp);
    this.smp = c.createGain(); this.smp.gain.value = this.gain(this.sv, .5); this.smp.connect(comp); // efekty z plików (mają własny pogłos)
    this.mus = c.createGain(); this.mus.gain.value = this.gain(this.mv, .2); this.mus.connect(comp);
    const n = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    // prosty pogłos
    const ir = c.createBuffer(2, c.sampleRate * 1.6, c.sampleRate);
    for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (random() * 2 - 1) * pow(1 - i / q.length, 3); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .35; this.rev.connect(rg); rg.connect(comp);
    this.sfx.connect(this.rev);
    this.step = 0; this.next = c.currentTime + .1;
    setInterval(() => this.seq(), 40); Files.load();
  },
  gain(v, base) { return base * pow(v / 7, 1.5); },
  volume(k, d) { // k: 'mv' | 'sv'
    this[k] = clamp(this[k] + d, 0, 10); if (this.ctx) { this.mus.gain.value = this.gain(this.mv, .2); this.sfx.gain.value = this.smp.gain.value = this.gain(this.sv, .5); } if (k === 'sv') this.play('hit', 'vaelis', 1); this.save();
  },
  save() { try { localStorage.setItem('pixelfight-dzwiek', JSON.stringify({ mv: this.mv, sv: this.sv, need: Game.cfg.need })); } catch (e) { } },
  load() { try { const o = JSON.parse(localStorage.getItem('pixelfight-dzwiek')) || {}; for (const k of ['mv', 'sv']) if (Number.isInteger(o[k])) this[k] = clamp(o[k], 0, 10); if ([1, 2, 3].includes(o.need)) Game.cfg.need = o.need; } catch (e) { } },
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
  // who = postać: broń, trafienia i kroki każdej brzmią inaczej
  play(n, who = '', force) {
    if (!this.ctx || (this.blocked && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) || !this.on || (Game.demo && !force)) return;
    const now = this.ctx.currentTime, id = n + who; if (now - (this.last[id] || 0) < .035) return; this.last[id] = now;
    Files.play(who ? n + ':' + who : n);
  },
  // rosnąca gama przy kolejnych ciosach combo
  combo(n) { if (!this.ctx || !this.on || Game.demo || n < 2) return; const k = min(n - 2, 9); Files.play('combo', .75 * pow(2, ([0, 3, 5, 7, 10][k % 5] + 12 * floor(k / 5)) / 12)); },
  // fanfara zwycięzcy; pętla muzyki czeka, aż wybrzmi
  fanfare() {
    if (!this.ctx || !this.music || Game.demo) return; const F = m => 440 * pow(2, (m - 69) / 12), b = .13;
    for (const [s, n, l] of [[0, 62, 1], [1, 62, 1], [2, 62, 1], [3, 65, 2], [5, 64, 1], [6, 65, 2], [8, 69, 2], [10, 67, 2], [12, 74, 10]]) for (const [d, v] of [[0, .3], [-5, .18], [-12, .22]]) { this.tone(F(n + d), F(n + d), b * l + .12, 'sawtooth', v, .1 + s * b, this.mus); }
    for (const n of [50, 57, 62, 66, 69]) this.tone(F(n), F(n), 1.7, 'triangle', .22, .1 + 12 * b, this.mus);
    for (const s of [0, 3, 6, 8, 10, 12]) { this.tone(110, 40, .3, 'sine', 1, .1 + s * b, this.mus); this.noise(1500, 500, .12, .4, .6, 'bandpass', .1 + s * b, this.mus); }
    this.next = this.ctx.currentTime + 3.4; this.step = 0;
  },
  track() { return Game.mode === 'select' ? 'select' : !this.intensity ? 'menu' : (Game.round > 1 && Game.round === Game.need * 2 - 1) || (Mode.tower && Tower.boss) ? 'final' : 'fight'; },
  // Mroczna pętla: bas, arpeggio, bębny (16 kroków × 8 taktów); 'final' = szybciej, wyżej i gęściej
  seq() {
    const c = this.ctx; if (!c || !this.music) { if (c) this.next = c.currentTime + .1; return; }
    if (this.next < c.currentTime - .5) this.next = c.currentTime + .05;
    const tr = this.track(), T = (tr === 'fight' || tr === 'final') && Music.of(Stage.arena), id = T ? tr + Stage.arena : tr; if (id !== this.cur) { this.cur = id; this.step = 0; }
    if (T || (Game.mode === 'select' && Arena.on && Arena.sel !== Arena.any)) Music.warm(Stage.arena); // własny utwór areny
    const fin = tr === 'final', sp = T ? Music.sp(T, fin) : 60 / (tr === 'select' ? 112 : fin ? 160 : 138) / 4;
    while (this.next < c.currentTime + .14) {
      const at = this.next - c.currentTime, s = this.step & 15, bar = (this.step >> 4) & 7, F = m => 440 * pow(2, (m - 69) / 12), M = this.mus; this.step++; this.next += sp;
      if (T) { Music.step(T, this.step - 1, at, fin, M); continue; }
      if (tr === 'select') { this.selectStep(at, s, bar, F, sp); continue; }
      const root = [38, 38, 34, 36, 38, 41, 34, 33][bar] + (fin ? 2 : 0), third = [3, 3, 4, 4, 3, 4, 4, 4][bar], hot = this.intensity > 0;
      if ([0, 3, 6, 8, 11, 14].includes(s) || (fin && !(s & 1))) this.tone(F(root), F(root), .15, 'sawtooth', .5, at, M);
      const arp = [0, 7, 12, 12 + third, 19, 12 + third, 12, 7][((this.step - 1) >> 1) & 7];
      if (!(s & 1)) this.tone(F(root + 24 + arp), F(root + 24 + arp), .11, 'square', hot ? .14 : .08, at, M);
      if (hot && s % 4 === 2) this.tone(F(root + 36 + arp), F(root + 36 + arp), .09, 'square', .07, at, M);
      if (s === 0) { this.tone(F(root + 12), F(root + 12), sp * 15, 'triangle', .3, at, M); this.tone(F(root + 19), F(root + 19), sp * 15, 'triangle', .2, at, M); }
      if (hot) {
        if (s % (fin ? 4 : 8) === 0 || s === 10) this.tone(150, 38, .16, 'sine', 1.3, at, M);
        if (s === 4 || s === 12 || (fin && bar === 7 && s > 11)) this.noise(1900, 900, .14, .8, .6, 'bandpass', at, M);
        if (s % 2 === 0 || fin) this.noise(8000, 8000, .04, s & 1 ? .15 : .3, 1, 'highpass', at, M);
        const mel = [[0, 12], [3, 15], [6, 14], [8, 12], [12, 7]].find(m => m[0] === s);
        if (mel && (bar >= 4 || fin)) this.tone(F(root + 24 + mel[1]), F(root + 24 + mel[1]), .24, 'sawtooth', .15, at, M);
      } else if (s === 0) this.tone(90, 36, .3, 'sine', .8, at, M);
    }
  },
  // ekran wyboru: wolniejszy marsz z dzwonkami
  selectStep(at, s, bar, F, sp) {
    const M = this.mus, r = [38, 34, 41, 36, 38, 34, 31, 33][bar], maj = bar && bar !== 4 && bar !== 6 ? 4 : 3;
    if (s % 8 === 0 || s === 6) this.tone(F(r), F(r), .26, 'sawtooth', .42, at, M); if (s === 0 || s === 10) this.tone(120, 36, .2, 'sine', 1.1, at, M);
    if (s === 4 || s === 12) this.noise(1700, 900, .1, .4, .7, 'bandpass', at, M); if (s % 4 === 2) this.noise(8000, 8000, .03, .16, 1, 'highpass', at, M);
    if (s === 0) for (const n of [12, 12 + maj, 19]) this.tone(F(r + n), F(r + n), sp * 15, 'triangle', .17, at, M);
    const n = [[0, 74], [3, 77], [6, 76], [8, 72], [12, 74]], m2 = [[0, 81], [4, 79], [6, 77], [10, 76], [12, 72]], q = (bar & 1 ? m2 : n).find(m => m[0] === s);
    if (q) { this.tone(F(q[1]), F(q[1]), .4, 'triangle', .22, at, M); this.tone(F(q[1] + 12), F(q[1] + 12), .16, 'square', .035, at, M); }
  }
};
