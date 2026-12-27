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
  oud(R, f, d) { const a = INST.koto(R, f, d), b = INST.koto(R, f * 1.0035, d); let l = 0; for (let i = 0; i < a.length; i++) { l += (a[i] + b[i] * .8 - l) * .34; a[i] = l * Math.exp(-i / R * 1.8); } return a; }, // lutnia: podwójna, ciemniejsza struna
  zurna(R, f, d) { // stroikowa piszczałka: nosowa barwa, przednutka z góry i szerokie drżenie
    const n = floor(R * (d + .1)), o = new Float32Array(n), H = [.55, .8, 1, .55, .5, .28, .2, .1]; let p = 0;
    for (let i = 0; i < n; i++) { const t = i / R, vib = clamp((t - .15) * 4, 0, 1) * .013 * Math.sin(TAU * 5.8 * t), gr = t < .07 ? .06 * (1 - t / .07) : 0; p += TAU * f * (1 + vib + gr) / R; let s = 0; for (let h = 0; h < 8; h++) s += Math.sin(p * (h + 1)) * H[h]; o[i] = s * min(1, t / .025) * (.85 + .15 * Math.sin(TAU * 5.8 * t + 1)) * (t > d ? max(0, 1 - (t - d) / .1) : 1); } return o;
  },
  dron(R, f, d) { // brzęczący burdon: pryma i kwinta z wędrującą jasnością
    const n = floor(R * (d + .25)), o = new Float32Array(n), F = [f, f * 1.003, f * 1.5, f * 2.004]; const p = F.map(() => random()); let a = 0, b = 0;
    for (let i = 0; i < n; i++) { const t = i / R; let s = 0; for (let j = 0; j < 4; j++) { p[j] += F[j] / R; p[j] -= floor(p[j]); s += p[j] * 2 - 1; } const c = 1 - Math.exp(-TAU * (500 + 350 * Math.sin(TAU * t / max(.5, d))) / R); a += (s - a) * c; b += (a - b) * c; o[i] = b * min(1, t / .2) * (t > d ? max(0, 1 - (t - d) / .25) : 1); } return o;
  },
  organy(R, f, d) { const n = floor(R * (d + .22)), o = new Float32Array(n), H = [[.5, .5], [1, 1], [2, .6], [3, .35], [4, .3], [6, .12], [8, .1]]; for (let i = 0; i < n; i++) { const t = i / R; let s = 0; for (const [h, v] of H) s += Math.sin(TAU * f * h * t + h) * v; o[i] = s * (1 + .08 * Math.sin(TAU * 3.1 * t)) * min(1, t / .06) * (t > d ? max(0, 1 - (t - d) / .22) : 1); } return o; },
  chor(R, f, d) { // głosy „aaa”: kilka rozstrojonych pił przez dwa rezonanse krtani
    const n = floor(R * (d + .3)), o = new Float32Array(n), V = [.994, 1, 1.007, 1.5 / 3], p = V.map(() => random()), res = [[700, 110, 1], [1150, 130, .7], [2700, 240, .22]].map(([q, bw, g]) => { const r = Math.exp(-PI * bw / R); return { a: 2 * r * Math.cos(TAU * q / R), b: r * r, g: g * (1 - r), y: 0, z: 0 }; });
    for (let i = 0; i < n; i++) { const t = i / R; let s = 0; for (let j = 0; j < 4; j++) { p[j] += f * V[j] * (1 + .009 * Math.sin(TAU * (4.6 + j * .5) * t + j * 2) * min(1, t * 2)) / R; p[j] -= floor(p[j]); s += p[j] * 2 - 1; } s += (random() * 2 - 1) * .25; let v = 0; for (const q of res) { const y = s * q.g + q.a * q.y - q.b * q.z; q.z = q.y; q.y = y; v += y; } o[i] = v * min(1, t / .16) * (t > d ? max(0, 1 - (t - d) / .3) : 1); } return o;
  },
  pozytywka(R, f) { return ringing(R, 1, [[f, 1, 5], [f * 2.76, .35, 11], [f * 5.4, .16, 22]], .15); },
  dzwon(R, f) { return ringing(R, 3, [[f * .5, .6, .9], [f, 1, 1.3], [f * 1.19, .7, 1.6], [f * 1.5, .4, 2], [f * 2, .7, 2.4], [f * 2.52, .35, 3.4], [f * 3.01, .25, 4.5]], .3); },
  smyczki(R, f, d) { // sekcja smyczków: rozstrojone piły; krótka nuta = ostre pociągnięcie smyczka
    const st = d < .35, e0 = d + (st ? .09 : .2), n = floor(R * e0), o = new Float32Array(n), F = [.995, 1, 1.004, 1.009], p = F.map(() => random()); let a = 0, b = 0, h = 0;
    for (let i = 0; i < n; i++) { const t = i / R, vib = st ? 0 : min(1, t * 3) * .006 * Math.sin(TAU * 5.4 * t); let s = 0; for (let j = 0; j < 4; j++) { p[j] += f * F[j] * (1 + vib) / R; p[j] -= floor(p[j]); s += p[j] * 2 - 1; } s += (random() * 2 - 1) * (st ? .5 * Math.exp(-t * 40) : .06); const c = 1 - Math.exp(-TAU * (st ? 900 + 3200 * Math.exp(-t * 16) : 2300) / R); a += (s - a) * c; b += (a - b) * c; h += (b - h) * .02; o[i] = (b - h * .7) * min(1, t / (st ? .006 : .07)) * (st ? Math.exp(-t * 7) : 1) * (t > d ? max(0, 1 - (t - d) / (e0 - d)) : 1); } return o;
  },
  szklo(R, f) { return ringing(R, 2.2, [[f, 1, 2.4], [f * 1.003, .5, 2.1], [f * 2.01, .28, 4], [f * 3.98, .2, 8], [f * 6.8, .08, 16]], .06); }, // uderzony kielich
  janczary(R) { const n = floor(R * .22), o = new Float32Array(n), F = [4180, 5230, 6120, 7350, 8640]; for (let i = 0; i < n; i++) { const t = i / R; let s = 0; for (let j = 0; j < 5; j++) { const q = t - j * .011; if (q > 0) s += Math.sin(TAU * F[j] * q) * Math.exp(-q * (26 + j * 5)); } o[i] = s * min(1, (n - i) / 300); } return o; }, // dzwonki u sań
  pungi(R, f, d) { // piszczałka zaklinacza węży: dwa stroiki, podjazd od dołu i coraz szersze drżenie
    const n = floor(R * (d + .1)), o = new Float32Array(n); let p = 0, q = 0, a = 0, h = 0;
    for (let i = 0; i < n; i++) { const t = i / R, k = 1 + (t < .11 ? -.075 * (1 - t / .11) : 0) + clamp((t - .16) * 3, 0, 1) * .015 * Math.sin(TAU * 6.3 * t); p += f * k / R; q += f * k * 1.006 / R; p -= floor(p); q -= floor(q); const s = (p < .3 ? 1 : -.43) + (q < .22 ? .8 : -.23) + (random() * 2 - 1) * .12; a += (s - a) * .3; h += (a - h) * .035; o[i] = (a - h) * min(1, t / .02) * (.9 + .1 * Math.sin(TAU * 6.3 * t)) * (t > d ? max(0, 1 - (t - d) / .1) : 1); } return o;
  },
  basy(R, f, d) { // chór niskich męskich głosów na „ooo”, z chropowatym gardłem
    const n = floor(R * (d + .28)), o = new Float32Array(n), V = [.992, 1, 1.006, 1.012, .5], p = V.map(() => random()), res = [[380, 90, 1], [760, 110, .75], [2300, 260, .12]].map(([q, bw, g]) => { const r = Math.exp(-PI * bw / R); return { a: 2 * r * Math.cos(TAU * q / R), b: r * r, g: g * (1 - r), y: 0, z: 0 }; });
    for (let i = 0; i < n; i++) { const t = i / R; let s = 0; for (let j = 0; j < 5; j++) { p[j] += f * V[j] * (1 + .007 * Math.sin(TAU * (4.1 + j * .4) * t + j * 2) * min(1, t * 2) - .04 * Math.exp(-t * 22)) / R; p[j] -= floor(p[j]); s += (p[j] * 2 - 1) * (j > 3 ? .5 : 1); } s += (random() * 2 - 1) * .2; let v = 0; for (const q of res) { const y = s * q.g + q.a * q.y - q.b * q.z; q.z = q.y; q.y = y; v += y; } o[i] = v * min(1, t / .07) * (t > d ? max(0, 1 - (t - d) / .28) : 1); } return o;
  },
  miech(R, f, d) { const n = floor(R * d), o = new Float32Array(n); let a = 0, b = 0; for (let i = 0; i < n; i++) { const u = i / n, e = Math.sin(PI * pow(u, .7)), c = 1 - Math.exp(-TAU * (260 + 900 * e) / R); a += (random() * 2 - 1 - a) * c; b += (a - b) * .02; o[i] = (a - b) * e * e; } return o; }, // sapnięcie miecha kowalskiego
  marimba(R, f) { return ringing(R, .6, [[f, 1, 8], [f * 2.01, .12, 14], [f * 3.93, .34, 26], [f * 9.3, .1, 60]], .14); },
  conga(R, f) { return drum(R, .32, f, f * 1.3, 45, 12, .32, 2800, 1.2); },
  grzechotka(R, f, d) { const n = floor(R * (d + .05)), o = new Float32Array(n), sh = d < .2; let l = 0, m = 0; for (let i = 0; i < n; i++) { const t = i / R, v = random() * 2 - 1, y = v - l; l = v; m += (y - m) * .6; o[i] = m * (sh ? Math.exp(-t * 34) * min(1, t / .008) : (.35 + .65 * pow(abs(Math.sin(PI * 21 * t)), 3)) * Math.sin(PI * min(1, t / d)) ** 1.5); } return o; }, // ogon grzechotnika; krótka nuta = jedno potrząśnięcie
  // bębny i metal; nuta = wysokość tam, gdzie ma znaczenie
  taiko(R, f) { return drum(R, .75, f, f * 1.7, 24, 5.5, .35, 700); },
  shime(R, f) { return drum(R, .16, f, f * 1.25, 60, 26, .55, 3800); },
  stopa(R) { return drum(R, .42, 43, 150, 34, 8, .25, 2500, 1.8); },
  werbel(R) { return drum(R, .5, 165, 230, 40, 10, 1.1, 2600, 1.4); },
  dum(R) { return drum(R, .4, 76, 125, 30, 9, .2, 900, 1.2); },
  tek(R) { return drum(R, .1, 430, 560, 80, 42, .9, 5200); },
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

const FIXED = ['taiko', 'shime', 'stopa', 'werbel', 'kociol', 'klocki', 'kowadlo', 'talerz', 'blacha', 'dum', 'tek', 'janczary', 'conga', 'grzechotka', 'miech']; // tych finał nie podwyższa
// skale: stopień -> nuta
const IN = [0, 1, 5, 7, 8], HIJAZ = [0, 1, 4, 5, 7, 8, 10], deg = (b, d, S = IN) => b + S[d % S.length] + 12 * floor(d / S.length);
const JAD = [0, 1, 3, 5, 6, 7, 10]; // frygijska z obniżoną kwintą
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
  },
  // Grobowiec Słońca: lutnia, darbuka i burdon, od 9. taktu melodia piszczałki
  grobowiec: {
    bpm: 104, fin: 120, bars: 16, vol: .42,
    OUD: ['7.76.5.4..4.5.4.', '4.43.2.1..1.2.1.', '7.76.5.4..5.6.7.', '4.42.1.0..0.1.2.', '3.34.5.6..6.5.3.', '6.65.4.3..3.4.5.', '5.53.1.3..5.3.1.', '4.2.1.0.01234567'],
    BASS: [38, 39, 38, 38, 43, 43, 39, 38],
    MEL: [[[0, 7, 3], [3, 6, 3], [6, 5, 2], [8, 4, 6], [14, 5, 2]], [[0, 4, 3], [3, 3, 3], [6, 1, 2], [8, 3, 6], [14, 4, 2]], [[0, 7, 3], [3, 6, 3], [6, 5, 2], [8, 7, 4], [12, 8, 4]], [[0, 7, 11]], [[0, 3, 3], [3, 4, 3], [6, 5, 2], [8, 6, 6], [14, 5, 2]], [[0, 3, 3], [3, 5, 3], [6, 6, 2], [8, 7, 8]], [[0, 8, 3], [3, 7, 3], [6, 5, 2], [8, 3, 4], [12, 1, 4]], [[0, 2, 3], [3, 1, 3], [6, 0, 9]]],
    notes(k, fin) {
      const s = k & 15, bar = k >> 4, b = bar & 7, full = bar > 7, o = [], c = this.OUD[b][s], r = this.BASS[b];
      if (c !== '.') o.push(['oud', deg(50, +c, HIJAZ), s % 4 ? .6 : .8, 1, .2]); if (s === 0) { o.push(['dron', 38, .3, 15]); o.push(['bas', r - 12, .5, 5]); } if (s === 8) o.push(['bas', r - 12, .45, 4]);
      if (s === 0 || s === 8 || (full && s === 7)) o.push(['dum', 40, s === 7 ? .5 : .95, 1]); if ([2, 6, 12].includes(s)) o.push(['tek', 70, .5, 1, .15]); if (bar > 3 && [4, 10, 14, 15].includes(s) || (fin && s & 1)) o.push(['tek', 70, .2, 1]);
      if (bar > 3 && s % 2 === 0) o.push(['talerz', 60, s % 4 ? .24 : .14, 1]); if (b === 7 && s > 11) o.push(['dum', 40, .4 + (s - 12) * .1, 1]);
      if (full) for (const [q, d, l] of this.MEL[b]) if (q === s) o.push(['zurna', deg(74, d, HIJAZ), .27, l, .4]); return o;
    }
  },
  // Cmentarz Dusz: szybki gotycki rock (klawesynowe pasaże, organy, gitara, pozytywka), od 9. taktu chór
  cmentarz: {
    bpm: 132, fin: 150, bars: 16, vol: .36,
    CH: [[60, 63, 67, 72], [60, 63, 68, 72], [60, 65, 68, 72], [59, 62, 67, 71], [60, 63, 67, 72], [58, 63, 67, 70], [61, 65, 68, 73], [59, 62, 65, 71]],
    BASS: [36, 32, 41, 43, 36, 39, 37, 43], ARP: [0, 1, 2, 3, 2, 1, 2, 3],
    MEL: [[[0, 72, 6], [6, 74, 2], [8, 75, 4], [12, 74, 2], [14, 72, 2]], [[0, 80, 6], [6, 79, 2], [8, 75, 8]], [[0, 77, 6], [6, 79, 2], [8, 80, 4], [12, 77, 4]], [[0, 79, 4], [4, 77, 2], [6, 74, 2], [8, 71, 8]], [[0, 72, 6], [6, 74, 2], [8, 75, 4], [12, 79, 4]], [[0, 82, 6], [6, 80, 2], [8, 79, 8]], [[0, 80, 6], [6, 77, 2], [8, 73, 4], [12, 77, 4]], [[0, 74, 4], [4, 77, 4], [8, 79, 8]]],
    notes(k, fin) {
      const s = k & 15, bar = k >> 4, b = bar & 7, full = bar > 7, o = [], C = this.CH[b], r = this.BASS[b];
      o.push(['koto', C[this.ARP[s & 7]], s % 4 ? .4 : .58, 1, .2]); if (s % 4 === 0) o.push(['pozytywka', C[3 - (s >> 2)] + 12, .3, 1, .35]);
      if (full) { if (s === 0) for (const n of C.slice(0, 3)) o.push(['organy', n - 12, .13, 14]); } else if (s === 0 || s === 6 || s === 12) for (const n of C.slice(0, 3)) o.push(['organy', n, .17, s === 12 ? 3 : 4, .2]);
      if (s % 2 === 0) o.push(['bas', r + (s % 8 === 6 ? 12 : 0), s % 4 ? .45 : .58, 1.7]);
      if (full) { if (s === 0 || s === 8) o.push(['gitara', r + 12, .34, 6]); else if (s === 6 || s === 14) o.push(['gitara', r + 12, .34, 1]); } else if (![4, 7, 12, 15].includes(s)) o.push(['gitara', r + 12, s % 8 ? .3 : .42, 1]);
      if (s === 0 && b % 4 === 0) o.push(['dzwon', 60, .45, 1, .3]); if (s === 0 && bar % 8 === 0) o.push(['blacha', 60, .3, 1]);
      if ((full ? [0, 3, 8, 10, 14] : [0, 8, 10]).includes(s) || (fin && s % 4 === 0)) o.push(['stopa', 36, s % 8 ? .75 : .95, 1]); if (s === 4 || (s === 12 && b !== 7)) o.push(['werbel', 36, .62, 1, .12]);
      if (s % 2 === 0 || fin) o.push(['talerz', 60, s % 4 === 2 ? .26 : .15, 1]); if (b === 7 && s > 11) { o.push(['kociol', [48, 45, 43, 38][s - 12], .65, 1]); o.push(['werbel', 36, .3 + (s - 12) * .1, 1]); }
      if (full) for (const [q, n, l] of this.MEL[b]) if (q === s) { o.push(['chor', n, .5, l, .3]); o.push(['organy', n, .16, l, .2]); } return o;
    }
  },
  // Zamarznięta Twierdza: ostre smyczki, szklane dzwonki i janczary, od 9. taktu skrzypce z rogami i chór
  twierdza: {
    bpm: 114, fin: 130, bars: 16, vol: .4,
    CH: [[59, 62, 66, 71], [55, 59, 62, 67], [57, 62, 66, 69], [57, 61, 64, 69], [59, 62, 66, 71], [55, 59, 64, 67], [55, 59, 62, 67], [54, 58, 61, 66]],
    BASS: [35, 31, 38, 33, 35, 40, 31, 30], OST: ['0.02.02.0.02.321', '0.03.02.0.03.212'],
    ICE: [[[2, 90], [6, 86], [8, 85], [12, 83]], [[2, 86], [6, 83], [10, 91]], [[2, 90], [6, 88], [8, 86], [12, 81]], [[4, 88], [10, 85]], [[2, 90], [6, 86], [8, 85], [12, 83]], [[2, 91], [6, 88], [8, 86], [12, 83]], [[2, 95], [6, 91], [8, 90], [12, 86]], [[4, 85], [8, 82], [12, 78]]],
    MEL: [[[0, 71, 6], [6, 73, 2], [8, 74, 4], [12, 78, 4]], [[0, 79, 6], [6, 78, 2], [8, 74, 8]], [[0, 78, 4], [4, 76, 2], [6, 74, 2], [8, 81, 8]], [[0, 76, 6], [6, 78, 2], [8, 73, 8]], [[0, 74, 6], [6, 76, 2], [8, 78, 4], [12, 83, 4]], [[0, 83, 6], [6, 81, 2], [8, 79, 8]], [[0, 79, 4], [4, 78, 4], [8, 74, 4], [12, 71, 4]], [[0, 73, 8], [8, 70, 8]]],
    notes(k, fin) {
      const s = k & 15, bar = k >> 4, b = bar & 7, full = bar > 7, o = [], C = this.CH[b], r = this.BASS[b], c = this.OST[b & 1][s];
      if (c !== '.') o.push(['smyczki', C[+c], s % 8 === 0 || s === 3 || s === 11 ? .62 : .42, 1, .12]); if (full && (s === 0 || s === 8)) o.push(['smyczki', C[0] - 12, .3, 7]);
      if (full) { if (s === 0) for (const n of C.slice(0, 3)) o.push(['chor', n, .17, 14, .2]); } else for (const [q, n] of this.ICE[b]) if (q === s) o.push(['szklo', n, .34, 1, .45]); if (full && s % 4 === 2) o.push(['szklo', C[3 - (s >> 2)] + 24, .17, 1, .4]);
      if (s === 0 || s === 6 || s === 8 || s === 14) o.push(['bas', r + (s === 14 ? 12 : 0), s % 8 ? .42 : .6, s % 8 ? 2 : 5]);
      if ((full ? [0, 3, 6, 8, 11, 14] : [0, 6, 10]).includes(s)) o.push(['taiko', 36, s % 8 ? .62 : .95, 1]); if (full && s % 8 === 0) o.push(['stopa', 36, .7, 1]);
      if (bar > 3 || fin) { if (s === 4 || s === 12) o.push(['werbel', 36, full ? .5 : .32, 1, .2]); if (full && s === 15) o.push(['werbel', 36, .2, 1]); }
      if (s % 4 === 0 || (s % 2 === 0 && (full || fin))) o.push(['janczary', 60, s % 4 ? .16 : .3, 1, .1]); if (fin && s & 1) o.push(['talerz', 60, .13, 1]);
      if (s === 0 && b === 0) { o.push(['blacha', 60, .28, 1]); o.push(['dzwon', 59, .32, 1, .3]); } if (b === 7 && s > 7) o.push(['kociol', [54, 54, 50, 50, 47, 45, 42, 42][s - 8], .4 + (s - 8) * .05, 1]);
      if (full) for (const [q, n, l] of this.MEL[b]) if (q === s) { o.push(['smyczki', n, .52, l, .35]); o.push(['rog', n - 12, .26, l, .2]); } return o;
    }
  },
  // Świątynia Węży: marimba, kongi i grzechotka, od 9. taktu piszczałka zaklinacza węży i plemienny chór
  dzungla: {
    bpm: 118, fin: 136, bars: 16, vol: .4,
    MAR: ['0.20.25.0.20.54.', '0.20.25.7.5.4.2.', '0.20.25.0.20.54.', '8.7.5.4.5.2.1.0.', '3.53.57.3.53.65.', '2.52.57.2.52.65.', '1.31.36.1.31.65.', '5.4.5.4.55446789'],
    BASS: [33, 33, 33, 34, 38, 36, 34, 28],
    MEL: [[[0, 5, 6], [6, 4, 2], [8, 5, 4], [12, 6, 2], [14, 5, 2]], [[0, 4, 3], [3, 2, 3], [6, 1, 2], [8, 0, 8]], [[0, 5, 6], [6, 6, 2], [8, 7, 4], [12, 8, 2], [14, 7, 2]], [[0, 8, 4], [4, 7, 4], [8, 5, 8]], [[0, 7, 6], [6, 6, 2], [8, 5, 4], [12, 3, 4]], [[0, 5, 6], [6, 4, 2], [8, 2, 8]], [[0, 3, 3], [3, 4, 3], [6, 5, 2], [8, 6, 4], [12, 8, 4]], [[0, 7, 4], [4, 5, 4], [8, 4, 2], [10, 2, 2], [12, 1, 4]]],
    notes(k, fin) {
      const s = k & 15, bar = k >> 4, b = bar & 7, full = bar > 7, o = [], c = this.MAR[b][s], r = this.BASS[b];
      if (c !== '.') { o.push(['marimba', deg(57, +c, JAD), s % 8 && s !== 3 && s !== 11 ? .5 : .72, 1, .2]); if (full && s % 8 === 0) o.push(['marimba', deg(69, +c, JAD), .3, 1, .3]); }
      if ([0, 3, 6, 8, 11, 14].includes(s)) o.push(['bas', r + (s === 14 ? 12 : 0), s % 8 ? .46 : .62, s % 8 ? 1.7 : 2.6]);
      if ([0, 3, 6, 10, 11, 14].includes(s)) o.push(['conga', 50, s % 8 ? .62 : .8, 1]); if ([2, 5, 7, 8, 12, 13, 15].includes(s) && (bar > 1 || s > 7)) o.push(['conga', s === 12 || s === 5 ? 62 : 57, s === 12 ? .6 : .36, 1, .1]);
      if (s === 0 || (s === 8 && bar > 3) || (full && s === 6)) o.push(['taiko', 33, s ? .7 : 1, 1]); if (s % 4 === 2 || (s % 2 === 1 && (full || fin))) o.push(['grzechotka', 60, s % 4 === 2 ? .34 : .14, 1]);
      if (b % 4 === 3 && s === 6) o.push(['grzechotka', 60, .3, 10, .3]); if (s === 4 && bar > 3) o.push(['klocki', 60, .3, 1, .4]); if (fin && s % 4 === 0) o.push(['stopa', 36, .7, 1]);
      if (full && (s === 0 || s === 6 || (b & 1 && s === 12))) for (const n of [r + 12, r + 19]) o.push(['chor', n < 45 ? n + 12 : n, .34, s ? 1.6 : 3, .15]); if (!full && bar > 3 && s === 0) o.push(['dron', 45, .16, 15]);
      if (s === 0 && b === 0) o.push(['blacha', 60, .22, 1]); if (b === 7 && s > 9) o.push(['kociol', [45, 45, 48, 48, 52, 52][s - 10], .45 + (s - 10) * .06, 1]);
      if (full) for (const [q, d, l] of this.MEL[b]) if (q === s) o.push(['pungi', deg(69, d, JAD), .3, l, .4]); return o;
    }
  },
  // Podziemna Kuźnia: pieśń pracy w rytm młotów, niski chór i smyczki, od 9. taktu rogi z melodią
  kuznia: {
    bpm: 104, fin: 122, bars: 16, vol: .42,
    ROOT: [38, 41, 36, 43, 38, 34, 36, 33], THIRD: [3, 4, 4, 3, 3, 4, 4, 4],
    SONG: [[[0, 50, 6], [6, 53, 2], [8, 57, 7]], [[0, 57, 6], [6, 55, 2], [8, 53, 7]], [[0, 52, 6], [6, 53, 2], [8, 55, 7]], [[0, 50, 4], [4, 52, 4], [8, 50, 7]], [[0, 50, 6], [6, 53, 2], [8, 57, 7]], [[0, 58, 6], [6, 57, 2], [8, 53, 7]], [[0, 55, 4], [4, 53, 4], [8, 52, 7]], [[0, 49, 8], [8, 52, 7]]],
    MEL: [[[0, 62, 6], [6, 65, 2], [8, 69, 8]], [[0, 72, 6], [6, 69, 2], [8, 65, 8]], [[0, 64, 4], [4, 67, 4], [8, 72, 8]], [[0, 70, 6], [6, 69, 2], [8, 67, 8]], [[0, 69, 4], [4, 74, 8], [12, 72, 4]], [[0, 70, 6], [6, 72, 2], [8, 74, 8]], [[0, 72, 4], [4, 70, 4], [8, 67, 4], [12, 64, 4]], [[0, 69, 8], [8, 61, 4], [12, 64, 4]]],
    notes(k, fin) {
      const s = k & 15, bar = k >> 4, b = bar & 7, full = bar > 7, o = [], r = this.ROOT[b], C = [0, 7, 12, 12 + this.THIRD[b]];
      const g = 'x.xxx.xxx.xxx.xx'[s] === 'x'; if (g) o.push(['smyczki', r + 12 + C[[0, 0, 1, 0, 2, 0, 1, 0, 0, 0, 1, 0, 3, 0, 2, 1][s]], s % 4 ? .34 : .52, 1, .08]); // galop smyczków
      if (s === 0 || s === 8 || s === 11) o.push(['bas', s === 11 ? r + 7 : r, s ? .46 : .62, s === 8 ? 2.5 : s ? 4 : 7]);
      for (const [q, n, l] of this.SONG[b]) if (q === s) { o.push(['basy', n, full ? .34 : .58, l, .22]); if (!full) o.push(['basy', n - 12, .3, l]); } // śpiewają kowale
      if (full) { for (const [q, n, l] of this.MEL[b]) if (q === s) { o.push(['rog', n, .5, l, .28]); if (fin) o.push(['rog', n - 12, .24, l]); } if (s === 0) for (const n of [r + 24, r + 24 + this.THIRD[b], r + 31]) o.push(['chor', n, .11, 14, .2]); }
      if (s === 4 || s === 12) o.push(['kowadlo', 60, s === 4 ? .34 : .27, 1, .3]); if ((s === 7 && b & 1) || (full && s === 15) || (b === 3 && s === 14)) o.push(['kowadlo', 60, .13, 1, .3]); // dwa młoty na zmianę
      if (s === 14 && !(b & 1)) o.push(['miech', 60, .4, 5]);
      if ((full ? [0, 3, 6, 8, 11, 14] : [0, 3, 8, 11]).includes(s)) o.push(['taiko', s === 3 || s === 11 ? 41 : 36, s % 8 ? .55 : .95, 1]); if (s % 8 === 0 && (full || fin)) o.push(['stopa', 36, .7, 1]); if (full && s % 8 === 4) o.push(['werbel', 36, .42, 1, .15]);
      if (s % 2 === 0 && (full || fin)) o.push(['talerz', 60, s % 4 ? .2 : .12, 1]); if (fin && s & 1) o.push(['shime', 60, .12, 1]);
      if (s === 0 && b === 0) { o.push(['blacha', 60, .28, 1]); o.push(['dzwon', 50, .3, 1, .3]); } if (b === 7 && s > 9) o.push(['kociol', [50, 50, 47, 45, 43, 38][s - 10], .45 + (s - 10) * .07, 1]); return o;
    }
  }
};

const Music = {
  bufs: {}, todo: null, work: null, last: null,
  of(i) { const A = ARENAS[i]; return A && TRACKS[A.music]; }, // arena bez własnego utworu gra wspólny
  sp(T, fin) { return 60 / (fin ? T.fin : T.bpm) / 4; },
  job(T, [i, n, , l]) { const d = l * this.sp(T, false); return { key: i + n + ':' + round(d * 100), i, R: Snd.ctx.sampleRate, f: 440 * pow(2, (n - 69) / 12), d }; },
  wave(j) { const w = INST[j.i](j.R, j.f, j.d); let m = .001; for (const v of w) if (abs(v) > m) m = abs(v); for (let k = 0; k < w.length; k++) w[k] /= m; return w; },
  put(j, w) { const b = Snd.ctx.createBuffer(1, w.length, j.R); b.getChannelData(0).set(w); this.bufs[j.key] = b; },
  // dźwięki liczy osobny wątek, żeby walka nigdy na nie nie czekała; w pamięci jest tylko jeden utwór
  warm(i) {
    const T = this.of(i); if (!T) return;
    if (this.last !== T) {
      this.last = T; this.bufs = {}; if (this.work) this.work.terminate(); this.work = null; const seen = {}; this.todo = [];
      for (const f of [false, true]) for (let k = 0; k < T.bars * 16; k++) for (const N of T.notes(k, f)) { const j = this.job(T, N); if (!seen[j.key]) { seen[j.key] = 1; this.todo.push(j); } }
      try {
        const src = "'use strict';const {abs,min,max,floor,round,sqrt,random,PI,pow}=Math,TAU=PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v;" + drum + ';' + ringing + ';const INST={' + Object.values(INST).join(',') + '};const wave=function ' + String(this.wave) + ';onmessage=e=>{const w=wave(e.data);postMessage([e.data,w],[w.buffer]);};';
        const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = this.work = new Worker(url), all = this.todo; this.todo = [];
        w.onmessage = e => { if (w === this.work) this.put(...e.data); }; w.onerror = () => { if (w === this.work) { this.work = null; this.todo = all.filter(j => !this.bufs[j.key]); } }; for (const j of all) w.postMessage(j); setTimeout(() => URL.revokeObjectURL(url), 5000);
      } catch (e) { this.work = null; }
    }
    const j = this.todo.shift(); if (j) this.put(j, this.wave(j)); // bez wątku: po jednym
  },
  step(T, k, at, fin, M) {
    const c = Snd.ctx, t = c.currentTime + at; if (this.dst !== M) { this.dst = M; const e = this.echo = c.createDelay(1), g = c.createGain(); e.delayTime.value = .31; g.gain.value = .34; e.connect(g); g.connect(e); e.connect(M); }
    for (const N of T.notes(k % (T.bars * 16), fin)) {
      const w = this.bufs[this.job(T, N).key]; if (!w) continue; /* jeszcze się liczy */ const s = c.createBufferSource(), g = c.createGain(); s.buffer = w; if (fin && !FIXED.includes(N[0])) s.playbackRate.value = 1.122462; g.gain.value = N[2] * T.vol; s.connect(g); g.connect(M);
      if (N[4]) { const q = c.createGain(); q.gain.value = N[4]; g.connect(q); q.connect(this.echo); } s.start(max(t, c.currentTime));
    }
  }
};
