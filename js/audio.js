'use strict';
// ───────── Dźwięk: wszystko syntezowane w WebAudio ─────────
const Snd = {
  ctx: null, on: true, mv: 7, sv: 7, intensity: 0, last: {}, // mv / sv = głośność muzyki i efektów 0..10
  get music() { return this.mv > 0; },
  // przeglądarka wstrzymuje dźwięk do pierwszego klawisza / kliknięcia (chyba że gra ruszyła z pliku startowego)
  get blocked() { return !this.ctx || this.ctx.state === 'suspended'; },
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const c = this.ctx = new A();
    const comp = c.createDynamicsCompressor(); comp.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.gain.value = this.gain(this.sv, .5); this.sfx.connect(comp);
    this.mus = c.createGain(); this.mus.gain.value = this.gain(this.mv, .2); this.mus.connect(comp);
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
  gain(v, base) { return base * pow(v / 7, 1.5); },
  volume(k, d) { // k: 'mv' | 'sv'
    this[k] = clamp(this[k] + d, 0, 10); if (this.ctx) { this.mus.gain.value = this.gain(this.mv, .2); this.sfx.gain.value = this.gain(this.sv, .5); } if (k === 'sv') this.play('hit', 'azur', 1); this.save();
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
    const m = n === 'step' ? 2.4 : n === 'swing' || n === 'swing2' ? 1.8 : 1, r = rnd(.92, 1.08); // ciche z natury dźwięki podbite, żeby nie ginęły pod głosami
    const T = (a, b, d, w, v = .3, at) => this.tone(a, b, d, w, v * m, at), N = (a, b, d, v = .4, q, w, at) => this.noise(a, b, d, v * m, q, w, at);
    switch (n) {
      case 'swing': case 'swing2': {
        const b = n === 'swing2';
        if (who === 'kage') { N(3200 * r, 8500, b ? .17 : .09, b ? .55 : .36, 5); T(2900 * r, 4300, b ? .14 : .08, 'sine', .07); } // cienki świst katany
        else if (who === 'nekros') { N(260 * r, 900, b ? .36 : .22, b ? .8 : .5, 1.6); T(120 * r, 70, b ? .3 : .18, 'triangle', .2); N(1800, 3000, .1, .12, 3, 'bandpass', b ? .12 : .06); } // niski zamach kosy
        else if (who === 'ignis') { N(500 * r, 1500, b ? .28 : .17, b ? .6 : .4, .9); for (let i = 0; i < (b ? 7 : 4); i++) N(rnd(1800, 4200), 900, .025, .4, 2, 'bandpass', rnd(.02, b ? .3 : .18)); } // trzask płomienia
        else { N((b ? 500 : 900) * r, b ? 2200 : 3200, b ? .24 : .13, b ? .45 : .28, 1.3); if (who) T(1650 * r, 1500, b ? .3 : .16, 'triangle', .05); if (b) T(180, 60, .2, 'triangle', .15); } // stal rycerza
        break;
      }
      case 'hit': N(2400, 300, .14, .7, .7); T(260 * r, 60, .13, 'square', .28); T(1900 * r, 900, .1, 'triangle', .16); this.edge(who, 1); break;
      case 'heavy': N(1600, 90, .35, 1, .6); T(170 * r, 32, .35, 'sawtooth', .5); T(2300 * r, 700, .18, 'triangle', .2); this.edge(who, 1.4); break;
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
      case 'step': // zbroja, płyty, kości, miękkie sandały
        if (who === 'ignis') { N(220, 60, .1, .55, .7, 'lowpass'); N(1500 * r, 900, .05, .12, 3, 'bandpass', .02); } else if (who === 'nekros') { T(620 * r, 380, .035, 'triangle', .13); T(880 * r, 500, .03, 'triangle', .09, .035); N(260, 90, .05, .2, .7, 'lowpass'); }
        else if (who === 'kage') { N(420 * r, 160, .06, .26, .8, 'lowpass'); N(2600, 3600, .05, .04, 1.5); } else { N(300, 90, .07, .35, .7, 'lowpass'); T(2700 * r, 2300, .05, 'triangle', .05, .015); N(5200, 4000, .04, .07, 4, 'bandpass', .02); } break;
      case 'ready': [0, 7, 12, 19].forEach((q, i) => T(330 * pow(2, q / 12), 330 * pow(2, q / 12), .3, 'triangle', .22, i * .06)); N(1200, 7000, .35, .16, 2); break;
      case 'pulse': T(58, 38, .14, 'sine', .55); T(50, 34, .17, 'sine', .42, .17); break;
      case 'tick': T(1250, 1200, .045, 'square', .13); N(4200, 3000, .025, .25, 3); break;
      case 'tick2': T(1700, 1650, .09, 'square', .2); T(850, 830, .12, 'triangle', .24); break;
      case 'move': T(520, 640, .05, 'square', .1); break;
      case 'ok': T(440, 440, .07, 'square', .12); T(660, 660, .12, 'square', .12, .07); break;
      case 'heart': T(62, 40, .16, 'sine', .9); T(55, 36, .2, 'sine', .7, .2); break;
    }
  },
  // ślad broni przy trafieniu
  edge(who, v) {
    const T = this.tone.bind(this), N = this.noise.bind(this), r = rnd(.94, 1.06); if (who === 'kage') N(7500, 2500, .12, .4 * v, 3); else if (who === 'nekros') { T(420 * r, 180, .07, 'square', .12 * v); T(690 * r, 300, .05, 'triangle', .16 * v, .03); }
    else if (who === 'ignis') N(1400, 160, .28, .4 * v, .6, 'lowpass', .03); else if (who === 'azur') { T(1480 * r, 1440, .22, 'triangle', .1 * v); T(2210 * r, 2150, .16, 'sine', .08 * v); }
  },
  // rosnąca gama przy kolejnych ciosach combo
  combo(n) { if (!this.ctx || !this.on || Game.demo || n < 2) return; const k = min(n - 2, 14), f = 440 * pow(2, ([0, 3, 5, 7, 10][k % 5] + 12 * floor(k / 5)) / 12); this.tone(f, f, .16, 'triangle', .26); this.tone(f * 2, f * 2, .1, 'square', .05, .02); },
  // fanfara zwycięzcy; pętla muzyki czeka, aż wybrzmi
  fanfare() {
    if (!this.ctx || !this.music || Game.demo) return; const F = m => 440 * pow(2, (m - 69) / 12), b = .13;
    for (const [s, n, l] of [[0, 62, 1], [1, 62, 1], [2, 62, 1], [3, 65, 2], [5, 64, 1], [6, 65, 2], [8, 69, 2], [10, 67, 2], [12, 74, 10]]) for (const [d, v] of [[0, .3], [-5, .18], [-12, .22]]) { this.tone(F(n + d), F(n + d), b * l + .12, 'sawtooth', v, .1 + s * b, this.mus); }
    for (const n of [50, 57, 62, 66, 69]) this.tone(F(n), F(n), 1.7, 'triangle', .22, .1 + 12 * b, this.mus);
    for (const s of [0, 3, 6, 8, 10, 12]) { this.tone(110, 40, .3, 'sine', 1, .1 + s * b, this.mus); this.noise(1500, 500, .12, .4, .6, 'bandpass', .1 + s * b, this.mus); }
    this.next = this.ctx.currentTime + 3.4; this.step = 0;
  },
  track() { return Game.mode === 'select' ? 'select' : !this.intensity ? 'menu' : Game.round > 1 && Game.round === Game.need * 2 - 1 ? 'final' : 'fight'; },
  // Mroczna pętla: bas, arpeggio, bębny (16 kroków × 8 taktów); 'final' = szybciej, wyżej i gęściej
  seq() {
    const c = this.ctx; if (!c || !this.music) { if (c) this.next = c.currentTime + .1; return; }
    if (this.next < c.currentTime - .5) this.next = c.currentTime + .05;
    const tr = this.track(); if (tr !== this.cur) { this.cur = tr; this.step = 0; }
    const fin = tr === 'final', sp = 60 / (tr === 'select' ? 112 : fin ? 160 : 138) / 4;
    while (this.next < c.currentTime + .14) {
      const at = this.next - c.currentTime, s = this.step & 15, bar = (this.step >> 4) & 7, F = m => 440 * pow(2, (m - 69) / 12), M = this.mus; this.step++; this.next += sp;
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
