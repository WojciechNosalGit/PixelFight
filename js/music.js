'use strict';
// ───────── Muzyka aren: instrumenty liczone w kodzie i zapis nutowy utworów ─────────
// Każdy dźwięk (instrument + nuta + długość) jest liczony raz i trzymany w pamięci, więc granie prawie nic nie kosztuje.
// Utwór (TRACKS) dostaje numer kroku k (16 kroków = takt) i oddaje nuty: [instrument, nuta MIDI, głośność, długość w krokach].
// bpm i fin = tempo zwykłe i w rundzie finałowej; bars = długość pętli w taktach, vol = głośność całości. Finał jest też wyższy o dwa półtony.
const INST = {
  // R = próbek na sekundę, f = częstotliwość, d = czas w sekundach; oddaje falę
  koto(R, f, d) { // szarpana struna (Karplus-Strong)
    const n = floor(R * 1.3), o = new Float32Array(n), P = R / f - .93, N = floor(P), q = P - N, b = new Float32Array(N + 2); let l = 0; for (let i = 0; i < b.length; i++) { l += (random() * 2 - 1 - l) * .62; b[i] = l; } const c = b.slice(), p = floor(N * .13) + 1; for (let i = 0; i < b.length; i++) b[i] = c[i] - c[(i + p) % c.length] * .8;
    let i0 = 0; const M = b.length, damp = pow(.001, 1 / (f * clamp(330 / f, .35, 1.6))); for (let i = 0; i < n; i++) { const a = b[i0], e = b[(i0 + 1) % M], g = b[(i0 + 2) % M], v = a * (1 - q) + e * q; o[i] = v; b[i0] = damp * (.5 * v + .5 * (e * (1 - q) + g * q)); i0 = (i0 + 1) % M; } return o;
  },
  flet(R, f, d) { // bambusowy flet: podjazd do nuty, oddech i drżenie pod koniec
    const n = floor(R * (d + .12)), o = new Float32Array(n), w = TAU * f / R, r = .992, k = 2 * r * Math.cos(w); let ph = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < n; i++) { const t = i / R, vib = clamp((t - .18) * 3, 0, 1) * .011 * Math.sin(TAU * 5.2 * t), sc = t < .09 ? -.045 * (1 - t / .09) : 0; ph += w * (1 + vib + sc); const y = (random() * 2 - 1) * .02 + k * y1 - r * r * y2; y2 = y1; y1 = y; const e = min(1, t / .055) * (t > d ? max(0, 1 - (t - d) / .12) : 1); o[i] = (Math.sin(ph) + .32 * Math.sin(2 * ph + .4) + .13 * Math.sin(3 * ph) + y * .55 * (1 + 2 * max(0, 1 - t / .1))) * e; } return o;
  },
  gitara(R, f, d) { // przesterowany akord: pryma, kwinta, oktawa; krótka nuta = struny tłumione dłonią
    const mute = d < .2, n = floor(R * (mute ? .24 : d + .1)), o = new Float32Array(n), F = [f, f * 1.004, f * 1.498, f * 1.503, f * 2], p = F.map(() => random()), A = [1, 1, .7, .7, .45]; let a = 0, b = 0, h = 0; const c = 1 - Math.exp(-TAU * (mute ? 1500 : 2900) / R);
    for (let i = 0; i < n; i++) { const t = i / R; let s = 0; for (let j = 0; j < F.length; j++) { p[j] += F[j] / R; p[j] -= floor(p[j]); s += (p[j] * 2 - 1) * A[j]; } const pre = mute ? Math.exp(-t * 17) : Math.exp(-t * .8); s = Math.tanh(s * 2.6 * pre); a += (s - a) * c; b += (a - b) * c; h += (b - h) * .008; o[i] = (b - h) * min(1, t / .003) * (mute ? max(0, 1 - t / .24) : t > d ? max(0, 1 - (t - d) / .1) : 1); } return o;
  },
  bas(R, f, d) { const n = floor(R * (d + .06)), o = new Float32Array(n); let p = 0, a = 0; for (let i = 0; i < n; i++) { const t = i / R; p += f / R; p -= floor(p); const s = Math.tanh(((p * 2 - 1) * .8 + Math.sin(TAU * p) * 1.2) * 1.8); a += (s - a) * (.05 + .12 * Math.exp(-t * 14)); o[i] = a * min(1, t / .004) * Math.exp(-t * 1.6) * (t > d ? max(0, 1 - (t - d) / .06) : 1); } return o; },
  rog(R, f, d) { // rogi: trzy rozstrojone piły, jaśniejsze w środku nuty
    const n = floor(R * (d + .16)), o = new Float32Array(n), F = [f, f * 1.006, f * .995, f / 2], p = F.map(() => random()); let a = 0, b = 0;
    for (let i = 0; i < n; i++) { const t = i / R; let s = 0; for (let j = 0; j < 4; j++) { p[j] += F[j] / R; p[j] -= floor(p[j]); s += p[j] * 2 - 1; } const c = 1 - Math.exp(-TAU * (450 + 1500 * min(1, t / .16) * Math.exp(-t * .7)) / R); a += (s - a) * c; b += (a - b) * c; o[i] = Math.tanh(b * .8) * min(1, t / .05) * (t > d ? max(0, 1 - (t - d) / .16) : 1); } return o;
  },
  // bębny i metal; nuta = wysokość tam, gdzie ma znaczenie
  taiko(R, f) { return drum(R, .75, f, f * 1.7, 24, 5.5, .35, 700); },
  shime(R, f) { return drum(R, .16, f, f * 1.25, 60, 26, .55, 3800); },
  stopa(R) { return drum(R, .42, 43, 150, 34, 8, .25, 2500, 1.8); },
  werbel(R) { return drum(R, .5, 165, 230, 40, 10, 1.1, 2600, 1.4); },
  kociol(R, f) { return drum(R, .55, f, f * 1.6, 22, 7, .3, 900, 1.4); },
  klocki(R) { return ringing(R, .09, [[1050, 1, 60], [1480, .8, 75], [2700, .3, 110]], .25); },
  kowadlo(R) { return ringing(R, 1.1, [[587, .5, 6], [1623, 1, 5], [2290, .75, 7], [3170, .7, 9], [4870, .5, 13], [6100, .3, 20]], .8); },
  talerz(R) { const n = floor(R * .05), o = new Float32Array(n); let l = 0; for (let i = 0; i < n; i++) { const v = random() * 2 - 1; o[i] = (v - l) * Math.exp(-i / R * 90); l = v; } return o; },
  blacha(R) { const n = floor(R * 1.5), o = new Float32Array(n); let l = 0; for (let i = 0; i < n; i++) { const v = random() * 2 - 1; o[i] = (v - l * .85) * Math.exp(-i / R * 3.2) * min(1, i / 60); l = v; } return o; }
};
// uderzenie w skórę: ton opadający z f1 do f0 i szum pałki
function drum(R, d, f0, f1, drop, decay, noise, cut, drive = 1) { const n = floor(R * d), o = new Float32Array(n), c = 1 - Math.exp(-TAU * cut / R); let p = 0, a = 0; for (let i = 0; i < n; i++) { const t = i / R; p += TAU * (f0 + (f1 - f0) * Math.exp(-t * drop)) / R; a += (random() * 2 - 1 - a) * c; o[i] = Math.tanh((Math.sin(p) * Math.exp(-t * decay) + a * noise * Math.exp(-t * decay * 2.4)) * drive) * min(1, i / 40) * min(1, (n - i) / 200); } return o; }
// dzwoniący metal albo drewno: składowe [częstotliwość, siła, szybkość gaśnięcia]
function ringing(R, d, parts, click) { const n = floor(R * d), o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / R; let s = (random() * 2 - 1) * click * Math.exp(-t * 300); for (const [f, v, k] of parts) s += Math.sin(TAU * f * t) * v * Math.exp(-t * k); o[i] = s * min(1, i / 20) * min(1, (n - i) / 200); } return o; }

const IN = [0, 1, 5, 7, 8], deg = (b, d) => b + IN[(d % 5 + 5) % 5] + 12 * floor(d / 5); // japońska skala miyako-bushi: stopień -> nuta
const TRACKS = {
  // Świątynia Wiśni: koto i taiko, od 9. taktu melodia fletu
  wisnie: {
    bpm: 101, fin: 115, bars: 16, vol: .42,
    KOTO: ['0.3.43.10.3.5.43', '0.34.31.0.13.10.', '4.3.43.14.3.5.43', '3.1.31.03.4.5678', '0.3.43.10.3.5.65', '2.4.54.22.4.5.42', '1.3.43.11.2.3.21', '3.1.0.133.435678'],
    BASS: [38, 38, 34, 33, 38, 43, 39, 33],
    MEL: [[[0, 3, 9], [10, 4, 2], [12, 3, 4]], [[0, 2, 6], [6, 1, 2], [8, 0, 8]], [[0, 0, 4], [4, 1, 4], [8, 2, 4], [12, 3, 4]], [[0, 4, 6], [6, 3, 9]], [[0, 5, 8], [8, 4, 4], [12, 3, 4]], [[0, 2, 6], [6, 3, 2], [8, 4, 4], [12, 2, 4]], [[0, 1, 8], [8, 2, 4], [12, 1, 4]], [[0, 0, 11]]],
    notes(k, fin) {
      const s = k & 15, bar = k >> 4, b = bar & 7, full = bar > 7, o = [], c = this.KOTO[b][s], r = this.BASS[b];
      if (c !== '.') o.push(['koto', deg(62, +c), s % 4 ? .5 : .66, 1, .3]); if (full && c !== '.' && s % 4 === 0) o.push(['koto', deg(74, +c), .22, 1, .3]);
      if (s === 0 || s === 6 || s === 8 || s === 14) o.push(['koto', r, s ? .6 : .85, 1]); if (s === 0) o.push(['bas', r, .42, 6]); if (s === 8) o.push(['bas', r, .36, 5]);
      const big = full ? { 0: 1, 3: .55, 6: .8, 10: .9, 12: .5 } : { 0: 1, 6: .55, 10: .8 }; if (big[s]) o.push(['taiko', 34, big[s] * .95, 1]);
      if (bar > 3 || fin) { if (s === 4 || s === 12) o.push(['shime', 58, .5, 1]); else if (s === 14 || s === 7 || (fin && s & 1)) o.push(['shime', 58, .2, 1]); } if (b === 7 && s > 7) o.push(['shime', s > 11 ? 60 : 58, .16 + (s - 8) * .04, 1]);
      if (s === 0 && b === 0 || (full && s === 12)) o.push(['klocki', 60, .34, 1, .5]); if (full && s % 4 === 2) o.push(['talerz', 60, .2, 1]);
      if (full) for (const [q, d, l] of this.MEL[b]) if (q === s) o.push(['flet', deg(74, d), .36, l, .35]); return o;
    }
  },
  // Serce Wulkanu: tłumione riffy i kowadło, od 9. taktu ciężkie akordy z rogami
  wulkan: {
    bpm: 98, fin: 116, bars: 16, vol: .39,
    RIFF: ['0.00.01.0.00.31.', '0.00.01.6===5===', '0.00.01.0.00.31.', '8===6===1===0...'], // półtony od E; = trzyma akord
    CH: [0, 1, 3, 1, 0, 8, 6, 1],
    MEL: [[[0, 64, 8], [8, 65, 4], [12, 67, 4]], [[0, 65, 12], [12, 64, 4]], [[0, 62, 8], [8, 64, 4], [12, 65, 4]], [[0, 65, 8], [8, 60, 8]], [[0, 67, 8], [8, 65, 4], [12, 64, 4]], [[0, 67, 8], [8, 72, 8]], [[0, 70, 8], [8, 65, 8]], [[0, 69, 6], [6, 65, 10]]],
    notes(k, fin) {
      const s = k & 15, bar = k >> 4, b = bar & 7, full = bar > 7, o = [], L = this.RIFF[b & 3];
      if (!full) { const c = L[s]; if (c !== '.' && c !== '=') { let l = 1; while (L[s + l] === '=') l++; o.push(['gitara', 40 + +c, l > 1 ? .5 : .46, l > 1 ? l : 1]); o.push(['bas', 28 + +c, .55, l > 1 ? l : 1.4]); } }
      else { const r = this.CH[b]; if (s === 0) { o.push(['gitara', 40 + r, .44, 6]); o.push(['bas', 28 + r, .6, 6]); } else if (s === 6) { o.push(['gitara', 40 + r, .4, 2]); o.push(['bas', 28 + r, .5, 2]); } else if (s > 7) { if (s % 4 !== 3) o.push(['gitara', 40 + r, .4, 1]); if (!(s & 1)) o.push(['bas', 28 + r, .5, 1.8]); } for (const [q, n, l] of this.MEL[b]) if (q === s) o.push(['rog', n, .42, l, .3]); }
      const kick = full ? [0, 2, 6, 10, 11, 14] : [0, 3, 6, 11]; if (kick.includes(s) || (fin && s % 4 === 2)) o.push(['stopa', 36, s ? .8 : 1, 1]); if (s === 8) o.push(['werbel', 36, .8, 1]);
      if (s === 4 || s === 12) o.push(['kowadlo', 60, s === 4 ? .3 : .22, 1, .3]); if (fin && full && s === 14) o.push(['kowadlo', 60, .16, 1, .3]); if (s % (fin ? 2 : 4) === 0) o.push(['talerz', 60, .22, 1]);
      if (s === 0 && b === 0) o.push(['blacha', 60, .34, 1]); if ((b === 3 || b === 7) && s > 11) o.push(['kociol', [50, 47, 43, 40][s - 12], .7, 1]); return o;
    }
  }
};

const Music = {
  bufs: {}, todo: {},
  of(i) { const A = ARENAS[i]; return A && TRACKS[A.music]; }, // arena bez własnego utworu gra wspólny
  sp(T, fin) { return 60 / (fin ? T.fin : T.bpm) / 4; },
  buf(T, [i, n, , l]) {
    const c = Snd.ctx, d = l * this.sp(T, false), key = i + n + ':' + round(d * 100); if (this.bufs[key]) return this.bufs[key];
    const w = INST[i](c.sampleRate, 440 * pow(2, (n - 69) / 12), d); let m = .001; for (const v of w) if (abs(v) > m) m = abs(v); for (let j = 0; j < w.length; j++) w[j] /= m;
    const b = c.createBuffer(1, w.length, c.sampleRate); b.getChannelData(0).set(w); return this.bufs[key] = b;
  },
  // dźwięki liczone po trochu przed walką, żeby start utworu nie przyciął gry
  warm(i) {
    const T = this.of(i); if (!T) return; const L = this.todo[ARENAS[i].music] = this.todo[ARENAS[i].music] || [false, true].flatMap(f => Array.from({ length: T.bars * 16 }, (_, k) => T.notes(k, f)).flat());
    const t = performance.now(); while (L.length && performance.now() - t < 4) this.buf(T, L.pop());
  },
  step(T, k, at, fin, M) {
    const c = Snd.ctx, t = c.currentTime + at; if (this.dst !== M) { this.dst = M; const e = this.echo = c.createDelay(1), g = c.createGain(); e.delayTime.value = .31; g.gain.value = .34; e.connect(g); g.connect(e); e.connect(M); }
    for (const N of T.notes(k % (T.bars * 16), fin)) {
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf(T, N); if (fin && ['koto', 'flet', 'gitara', 'bas', 'rog'].includes(N[0])) s.playbackRate.value = 1.122462; g.gain.value = N[2] * T.vol; s.connect(g); g.connect(M);
      if (N[4]) { const q = c.createGain(); q.gain.value = N[4]; g.connect(q); q.connect(this.echo); } s.start(max(t, c.currentTime));
    }
  }
};
