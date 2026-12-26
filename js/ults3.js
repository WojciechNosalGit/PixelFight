'use strict';
// ───────── Trzecie superataki: szybkie sceny w ruchu, kamera goni akcję ─────────
// Rysunki mają układ: (0, 0) = środek, u = w stronę lotu (dir), v = w dół; s = skala, a = obrót
const spot = (x, y, s, dir, a = 0) => (u, v) => { const c = cos(a), q = sin(a); return [x + (u * c - v * q) * s * dir, y + (u * q + v * c) * s]; };
Object.assign(Big, {
  // widmowy koń w galopie; y = kopyta, rider = z jeźdźcem
  horse(L, x, y, s, dir, t, c, rider, rear = 0) {
    const bob = sin(t * .55) * 1.6, m = spot(x, y - 20 * s, s, dir, -rear), P2 = (q, k, d) => L.poly(q.map(([u, v]) => m(u, v + bob)), k, d), ln = (u0, v0, u1, v1, k, w) => L.line(...m(u0, v0 + bob), ...m(u1, v1 + bob), k, w);
    for (let i = 0; i < 6; i++) { const w = sin(t * .4 + i) * 3; P2([[-13, -5 + i], [-26 - i * 3, -9 + i * 2 + w], [-13, -1 + i]], c[2 + (i & 1)], 12); } // ogon
    [[-11, 0], [-8, 2.6], [10, 1.2], [13, 3.9]].forEach(([u, ph], i) => { // nogi
      const q = rear && i > 1 ? 1.1 + sin(t * .5 + i) * .4 : sin(t * .55 + ph), ku = u + q * 6, kv = 11 - max(0, q) * 2, fu = ku - 4 + (rear && i > 1 ? 5 : cos(t * .55 + ph) * 7), fv = 20 - max(0, cos(t * .55 + ph)) * 6; const k = i & 1 ? c[4] : c[2];
      ln(u, 3, ku, kv, c[4], round(6 * s)); ln(ku, kv, fu, fv, c[4], round(5 * s)); ln(u, 3, ku, kv, k, round(4 * s)); ln(ku, kv, fu, fv, k, round(2.6 * s)); ln(fu - 1, fv, fu + 3, fv, c[0], round(2 * s));
    });
    P2([[-17, -6], [-6, -9], [8, -8], [17, -6], [18, 2], [10, 7], [-8, 5], [-16, 6], [-19, 0]], c[4]); P2([[-15, -5], [-6, -7], [8, -6], [15, -5], [16, 1], [9, 5], [-8, 3], [-15, 4], [-17, 0]], c[3]); P2([[-14, -5], [-5, -7], [8, -6], [14, -4], [5, -3], [-8, -3]], c[2]);
    for (let i = 0; i < 5; i++) ln(-6 + i * 3.6, -5, -7.5 + i * 3.6, 3, c[1], max(1, round(s * .8))); // żebra
    P2([[8, -7], [17, -24], [26, -23], [19, -2]], c[4]); P2([[10, -6], [18, -22], [24, -21], [17, -3]], c[3]); P2([[14, -26], [18, -37], [22, -31], [31, -28], [42, -17], [42, -11], [36, -10], [28, -14], [20, -14]], c[4]); P2([[16, -26], [19, -33], [22, -29], [30, -26], [40, -16], [40, -13], [36, -12], [28, -17], [21, -17]], c[2]); P2([[18, -28], [22, -28], [30, -25], [39, -16], [30, -20]], c[1]); L.disc(...m(26, -22 + bob), 2.6 * s, c[4]); L.disc(...m(26.4, -22 + bob), 1.3 * s, c[0]); L.disc(...m(38, -14 + bob), .9 * s, c[4]); ln(30, -14, 37, -12, c[4], round(s));
    for (let i = 0; i < 6; i++) { const w = sin(t * .5 + i * .8) * 3; P2([[17 - i * 2, -28 + i * 4.2], [6 - i * 2.4, -33 + i * 4 + w], [14 - i * 2, -23 + i * 4.2]], c[i & 1 ? 1 : 2]); } // grzywa z dusz
    if (!rider) return; P2([[-9, -7], [-12 - sin(t * .3) * 3, -16], [-6, -29], [2, -31], [7, -20], [5, -6]], c[4]); P2([[-7, -8], [-9, -16], [-4, -27], [1, -28], [5, -19], [3, -7]], col('#0a1622')); const h = m(1, -27 + bob), k = s * dir; L.disc(h[0], h[1], 5.4 * s, c[4]); L.disc(h[0], h[1], 4.3 * s, c[0]); L.rect(round(h[0] - 2.6 * s), round(h[1] + 2 * s), round(5.2 * s), round(3.4 * s), c[0]); for (const u of [-.6, 2.4]) L.disc(h[0] + u * k, h[1] + .3 * s, 1.3 * s, c[4]); for (const u of [-1, .8]) L.rect(round(h[0] + u * k), round(h[1] + 3.4 * s), 1, round(2 * s), c[4]); ln(-6, -34, 34, -10, c[1], max(1, round(s * 1.4))); P2([[31, -15], [44, -4], [30, -8]], c[0]);
  },
  // wielka pięść z piasku i złota; leci w stronę kąta a
  fist(L, x, y, s, a, T, c, d = 16) {
    const f = cos(a) < 0 ? -1 : 1, m = (u, v) => at([x, y], a, u * s, v * s * f), P2 = (q, k, e = d) => L.poly(q.map(([u, v]) => m(u, v)), k, e);
    P2([[-70, -7], [-14, -11], [-14, 11], [-70, 7]], c[3], d * .7); P2([[-52, -7], [-14, -9], [-14, 2], [-52, 1]], c[2], d * .8); for (const u of [-24, -36]) { P2([[u - 4, -12], [u + 4, -12], [u + 4, 12], [u - 4, 12]], T[3]); P2([[u - 3, -11], [u + 3, -11], [u + 3, 3], [u - 3, 3]], T[1]); }
    P2([[-17, -14], [7, -17], [16, -12], [19, -1], [17, 10], [9, 16], [-17, 14]], T[4]); P2([[-15, -12], [6, -15], [14, -11], [17, -1], [15, 9], [8, 14], [-15, 12]], T[2]); P2([[-14, -11], [6, -14], [13, -10], [12, -5], [-14, -4]], T[1]);
    for (const v of [-7, 0, 7]) L.line(...m(5, v), ...m(16, v * .9), T[4], max(1, round(s))); P2([[-6, 3], [6, 2], [9, 8], [2, 13], [-7, 11]], T[3]); P2([[-5, 4], [5, 3], [7, 7], [1, 11], [-6, 10]], T[1]);
  },
  // olbrzymia głowa Anubisa z piasku; k = jak bardzo wyrosła
  anubis(L, x, k, dir, S, t, lit) {
    const T = S.trim, c = S.en, C = S.cloth, Y = GROUND + 4 + (1 - k) * 160, P2 = (q, z) => L.poly(q.map(([u, v]) => [x + u * dir, min(GROUND + 3, Y + v)]), z), dk = col('#1c1a34'), md = col('#33305c'), hi = col('#5a5690');
    P2([[-84, 0], [-62, -46], [-34, -66], [30, -66], [58, -46], [80, 0]], T[4]); P2([[-78, 0], [-58, -43], [-32, -62], [28, -62], [54, -43], [74, 0]], T[3]); for (let i = 0; i < 4; i++) P2([[-66 + i * 9, 0], [-48 + i * 6, -40 + i * 3], [44 - i * 6, -40 + i * 3], [62 - i * 9, 0]], i & 1 ? T[4] : C[3]); // kołnierz
    P2([[-36, -50], [-32, -112], [-22, -170], [-10, -128], [-2, -128], [6, -172], [16, -116], [34, -100], [66, -88], [68, -78], [40, -72], [24, -62], [22, -50]], T[1]); P2([[-34, -50], [-30, -112], [-22, -164], [-11, -125], [-2, -125], [6, -166], [14, -114], [33, -98], [63, -87], [65, -80], [38, -74], [22, -64], [20, -50]], dk);
    P2([[-14, -120], [4, -122], [14, -110], [34, -96], [62, -86], [40, -84], [12, -90], [-8, -100]], md); P2([[8, -114], [34, -96], [60, -87], [34, -91], [12, -100]], hi); P2([[-26, -112], [-22, -152], [-15, -122]], T[2]); P2([[3, -124], [6, -156], [10, -118]], T[2]); L.line(x + 40 * dir, Y - 77, x + 64 * dir, Y - 81, BLACK, 2);
    if (Y - 100 < GROUND) { L.poly([[2, -103], [12, -108], [24, -99], [12, -98]].map(([u, v]) => [x + u * dir, Y + v]), lit ? c[0] : T[0]); L.line(x + 24 * dir, Y - 99, x + 32 * dir, Y - 95, T[1], 2); if (lit) L.disc(x + 13 * dir, Y - 102, 8 + sin(t * .4) * 2, c[1], 6); }
    for (let i = 0; i < 4; i++) L.line(x + (-32 + i) * dir, min(GROUND, Y - 104 + i * 15), x + (-2 - i * 2) * dir, min(GROUND, Y - 98 + i * 14), T[2], 3);
  },
  // duch lisa; run = faza biegu, tails = jak bardzo rozłożone ogony
  fox(L, x, y, s, dir, a, t, c, tails = 1) {
    const m = spot(x, y, s, dir, a), P2 = (q, k, d) => L.poly(q.map(([u, v]) => m(u, v)), k, d), leg = (u, v, q, k) => { const K = [u + q * 9, v + 10], F = [u + q * 17 - 2, v + 19 - abs(q) * 5]; for (const [w, z] of [[7, c[4]], [4.4, k]]) { L.line(...m(u, v), ...m(...K), z, round(w * s)); L.line(...m(...K), ...m(...F), z, round((w - 1) * s)); } L.line(...m(...F), ...m(F[0] + 5, F[1]), c[0], round(3 * s)); };
    for (let i = 0; i < 9; i++) { // dziewięć ogonów
      const q = PI + (i - 4) * .27 * tails + .25, n = 9, w = sin(t * .13 + i * .8) * .5; let p = [-24, -3], an = q; const D = []; for (let j = 0; j < n * 3; j++) { const l = 2.5, J = j / 3; p = [p[0] + cos(an) * l, p[1] + sin(an) * l]; D.push([...m(...p), max(.6, (J < 3 ? 2.2 + J * 1.4 : 6.4 * (1 - (J - 3) / (n - 2.6))) * s), J]); an += (w * .28 + (4 - i) * -.035 * tails) / 3; }
      for (const [x, y, r] of D) L.disc(x, y, r + 1.6, c[4]); for (const [x, y, r, J] of D) L.disc(x, y, r, J > 6 ? c[0] : c[i & 1 ? 2 : 3]); for (const [x, y, r, J] of D) if (J > 2 && J <= 6) L.disc(x, y - r * .35, r * .4, c[i & 1 ? 1 : 2]);
    }
    const g = sin(t * .5); leg(-17, 4, -g, c[3]); leg(15, 4, g, c[3]);
    P2([[-28, -6], [-14, -12], [6, -11], [24, -15], [27, -3], [20, 8], [2, 6], [-14, 9], [-27, 5]], c[4]); P2([[-26, -5], [-14, -10], [6, -9], [23, -13], [25, -3], [19, 6], [2, 4], [-14, 7], [-25, 4]], c[2]); P2([[-24, -4], [-13, -9], [7, -8], [22, -12], [16, -7], [-6, -5]], c[1]); P2([[8, -7], [22, -10], [24, -2], [18, 7], [12, 3]], c[0]); leg(-20, 4, g, c[2]); leg(19, 4, -g, c[2]);
    P2([[17, -8], [18, -22], [17, -36], [25, -28], [31, -37], [34, -24], [50, -12], [47, -7], [34, -5], [24, -2]], c[4]); P2([[19, -9], [20, -22], [19, -32], [25, -26], [30, -33], [32, -23], [48, -12], [46, -9], [33, -7], [24, -4]], c[2]); P2([[22, -21], [30, -23], [44, -13], [36, -14]], c[1]); P2([[24, -8], [32, -13], [46, -11], [45, -9], [33, -7]], c[0]); P2([[34, -6], [46, -7], [42, -1], [34, 0]], c[3]); for (const u of [38, 42]) P2([[u, -8], [u + 1.5, -4], [u + 3, -8]], WHITE); // głowa i kły
    P2([[27, -22], [38, -16], [29, -15]], BLACK); L.disc(...m(32, -17.5), 1.2 * s, col('#ffe070')); L.disc(...m(48, -12), 1.5 * s, c[4]); P2([[21, -25], [20, -30], [24, -26]], c[4]); P2([[28, -27], [30, -31], [31, -25]], c[4]);
  },
  // feniks; a = kąt lotu, fl = faza machania skrzydłami
  phoenix(L, x, y, s, a, fl, c, t) {
    const f = cos(a) < 0 ? -1 : 1, m = (u, v) => at([x, y], a, u * s, v * s * f), P2 = (q, k, d) => L.poly(q.map(([u, v]) => m(u, v)), k, d), W2 = sin(fl);
    for (let i = 0; i < 5; i++) { const w = sin(t * .25 + i) * 6, v = (i - 2) * 6; P2([[-12, v * .3 - 3], [-44, v + w - 5], [-78 - (i % 2) * 14, v * 1.7 - w], [-44, v + w + 4], [-12, v * .3 + 3]], c[3 - (i & 1)]); P2([[-14, v * .3 - 1], [-44, v + w - 2], [-70, v * 1.6 - w], [-44, v + w + 2]], c[1]); L.disc(...m(-74 - (i % 2) * 14, v * 1.7 - w), 4 * s, c[0]); } // ogon z piór
    for (const [side, k] of [[1, 0], [0, 1]]) for (let i = 0; i < 8; i++) { // skrzydła: dalsze, potem bliższe
      const q = -PI / 2 - .25 - i * .19 + (side ? .32 : 0), l = (70 - i * 5.5) * (side ? .86 : 1), h = W2 * .9 + .1, e = [cos(q) * l - 2, sin(q) * l * h], o = [8 - i * 3.2, -3], nx = 5 + i * .3; for (const [w, z, r] of [[1.5, side ? 4 : 3, 1.06], [1, side ? 3 : 2, 1], [.5, side ? 2 : 1, .88]]) P2([[o[0] - nx * w, o[1]], [o[0] + (e[0] - o[0]) * .6 - nx * w, o[1] + (e[1] - o[1]) * .6], [o[0] + (e[0] - o[0]) * r, o[1] + (e[1] - o[1]) * r], [o[0] + (e[0] - o[0]) * .6 + nx * w, o[1] + (e[1] - o[1]) * .6], [o[0] + nx * w, o[1]]], c[z]);
    }
    P2([[-18, -4], [-4, -10], [12, -9], [22, -12], [33, -9], [42, -3], [32, -1], [22, 3], [8, 9], [-8, 7]], c[3]); P2([[-16, -3], [-4, -8], [12, -7], [22, -10], [31, -8], [31, -3], [21, 1], [8, 7], [-8, 5]], c[1]); P2([[-8, -3], [12, -5], [28, -7], [18, -1], [4, 3]], c[0]); P2([[30, -8], [44, -2], [31, -3]], c[2]); L.disc(...m(26, -6), 1.8 * s, c[4]); for (let i = 0; i < 3; i++) P2([[22 - i * 3, -9], [12 - i * 5, -20 - i * 2 + sin(t * .4 + i) * 2], [18 - i * 3, -8]], c[1 + (i & 1)]);
  }
});
// trafienie rywala wirującego w powietrzu
function joltAir(a, v, i, big) { jolt(a, v, i, big); v.play([[4, P({ sp: i & 1 ? 1.1 : -1.1, wx: i & 1 ? 12 : -9 }, POSE.air)]]); }

Object.assign(Cine, {
  // kamera, która pilnuje podanego punktu
  chase(x, y, z, roll = 0, spd = .16) { this.cam(x, y, z, roll, spd); },

  // ── VAELIS: Prędkość Gromu — ściga wybitego w powietrze rywala jako błyskawica ──
  *'+vaelis3'(a, v, d, en) {
    const G = { s: 0, up: 1, ink: 0 }, ink = ramp('#2c3c6c', '#24305c', '#1c264c', '#161c3c', '#10142c'); let X = v.x;
    Game.paint = (F, B) => { Big.clouds(B, G.ink, ink, Game.time); if (G.s > 0) { const t = [a.x + d * 7, a.gx - 34], l = 150 * G.s, q = PI / 2, m = (u, w) => at(t, q, u, w); for (const [k, i] of [[1, 3], [.78, 2], [.5, 1], [.22, 0]]) F.poly([m(-14, -13 * k), m(l * .75, -15 * k), m(l * (1 + .1 * k), 0), m(l * .75, 15 * k), m(-14, 13 * k)], en[i]); F.poly([m(-10, -30), m(-3, -30), m(2, 0), m(-3, 30), m(-10, 30)], en[1]); for (let i = 0; i < 2; i++) drawBolt(F, jag(...m(0, 0), ...m(l * 1.1, 0), 26), en, .9); } };
    Game.hook = () => { for (let i = 0; i < 2; i++) Fx.add({ k: 'spark', x: Cam.ox + rnd(W), y: G.up > 0 ? rnd(-10, 60) : GROUND, vx: 0, vy: G.up * rnd(8, 14), life: 16, c: ink }); if (chance(.1)) Fx.bolt(Cam.ox + rnd(W), SKY, Cam.ox + rnd(W), GROUND, en, 8, 1, true); };
    Game.tween(G, { ink: 1 }, 20); a.play([[5, MOVES.launch.keys[1][1], 'in']]); a.ghost = 400; Game.tween(a, { x: v.x - d * 26 }, 5, 'in'); Snd.play('lunge'); yield 5; joltAir(a, v, 0, 1); Snd.play('thunder'); Fx.crack(v.x, en, 50); Fx.debris(v.x, GROUND, 16, 7); Game.tween(v, { y: -92 }, 12); this.chase(v.x, GROUND - 92, 1.35, 0, .2); yield 10;
    // zygzaki: każde przejście jest szybsze od poprzedniego
    let vx = v.x, vy = -92; for (let i = 0; i < 19; i++) {
      const s = i & 1 ? 1 : -1, n = max(3, 8 - floor(i / 2.4)), px = a.x, py = a.gx - 30, tx = clamp(vx + s * d * Dice.rnd(52, 76), 30, SW - 30), ty = clamp(vy + Dice.pick([-26, 26, -8, 34]), -104, -4); a.face = sign(tx - a.x) || d; a.pose = { ...[MOVES.vaelisF.keys[1][1], MOVES.L2.keys[1][1], MOVES.H.keys[1][1]][i % 3] }; a.play([[30, a.pose]]); a.trail.length = 0; Game.tween(a, { x: tx, y: ty }, 3, 'in'); yield 2;
      Fx.bolt(px, py, tx, GROUND + ty - 30, en, 15, 2); Fx.add({ k: 'slash', x: v.x, y: v.gx - 30, a: atan2(GROUND + ty - 30 - py, tx - px), s: 90, w: 5, life: 13, c: en }); joltAir(a, v, i, i % 4 === 3); Snd.play(i % 3 ? 'swing' : 'zap', a.char); vx = clamp(vx + s * d * Dice.rnd(10, 34) + (X < SW / 2 ? 5 : -5), 90, SW - 90); vy = clamp(vy + Dice.rnd(-22, 22), -94, -48); Game.tween(v, { x: vx, y: vy }, n + 1); this.chase(vx, GROUND + vy - 14, 1.32, s * .03, .22); yield n - 2 || 1;
    }
    // na szczycie: ogromne ostrze i uderzenie w ziemię
    X = v.x; v.play([[8, POSE.air]]); a.face = d; a.play([[8, P({ ln: .2, hd: .3, wx: 5, wy: 6, sw: 1.57, ox: 8, oy: 5, fx: 6, fy: -9, bx: -7, by: -6 }, AIR)]]); Game.tween(a, { x: X - d * 7, y: -112 }, 7); Game.tween(v, { y: -50 }, 10); Snd.play('charge'); Snd.play('nova'); this.chase(X, GROUND - 90, 1.16, 0, .25); yield 6; Game.ts = .55; Game.tween(G, { s: .72 }, 12, 'back'); Game.flash('#bff4ff', .7); this.tipBolt(a, 1); yield 15;
    Game.ts = 1; G.up = -1; Snd.play('lunge'); Game.tween(a, { y: -40 }, 5, 'in'); Game.tween(v, { y: 0 }, 5, 'in'); Game.tween(G, { s: .8 }, 4); yield 5; v.play([[3, POSE.down]]); jolt(a, v, 1, 1); Snd.play('thunder'); Snd.play('boom'); Game.flash('#ffffff', .8); Game.shake(20); Fx.crack(X, en, 110); Fx.debris(X, GROUND, 40, 9);
    for (let i = 1; i < 7; i++) { for (const s of [-1, 1]) { Fx.bolt(X + s * i * 34 + rnd(-20, 20), SKY, X + s * i * 34, GROUND, en, 13, 2); Fx.ring(X + s * i * 34, GROUND, en, 34, 14, .25); Fx.debris(X + s * i * 34, GROUND, 4, 5); } if (i & 1) Snd.play('zap'); Game.shake(8); yield 3; } G.s = 0; a.x = X - d * 44;
  },

  // ── NEKROS: Dziki Gon — trzy fale widmowych jeźdźców, na końcu on sam na olbrzymim koniu ──
  *'+nekros3'(a, v, d, en) {
    const G = { t: 0, c: 0, vy: 0, hx: 0, hs: 0, hr: 0, on: 0, hd: d }, X = v.x, ink = ramp('#1c4a48', '#163c40', '#122e36', '#0e222c', '#0a1822'), R = []; let hits = 0;
    const wave = (t0, dir, n, sp) => { for (let i = 0; i < n; i++) R.push({ t: t0 + i * 6.5 + (i % 2) * 2, dir, sp, y: GROUND + 2 + (i % 3) * 5, s: 1.05 + (i % 3) * .22, done: 0 }); }; wave(16, d, 5, 8.5); wave(66, -d, 6, 10); wave(112, d, 7, 12);
    const rx = r => X - r.dir * 260 + r.dir * (G.t - r.t) * r.sp;
    Game.paint = (F, B) => { const t = Game.time; Big.clouds(B, G.c, ink, t); for (const r of R) { const x = rx(r); if (G.t > r.t && abs(x - X) < 270) Big.horse(r.s < 1.2 ? B : F, x, r.y, r.s, r.dir, t + r.t * 9, en, 1); } if (G.on) Big.horse(B, G.hx, GROUND + 4, G.hs, G.hd, t * .8, en, 0, G.hr); };
    Game.hook = () => {
      G.t += Game.ts; if (G.on !== 2) { G.vy += .42 * Game.ts; v.y = clamp(v.y + G.vy * Game.ts, -72, 0); if (v.y === 0) G.vy = 0; } for (const r of R) { const x = rx(r); if (G.t > r.t && abs(x - X) < 230 && chance(.6)) { Fx.dust(x - r.dir * 18, GROUND + 3, 1, -r.dir); Fx.flame(x - r.dir * 26, r.y - rnd(8, 34) * r.s, 1, .8, en, 6); } if (!r.done && G.t > r.t && (x - X) * r.dir > -14) { r.done = 1; G.vy = -4.4; joltAir(a, v, hits++, hits % 4 === 0); Snd.play(hits % 3 ? 'swing2' : 'soul', a.char); Fx.souls(X, v.gx - 30, 3, en); } }
      if (G.on) { a.x = G.hx - G.hd * 3 * G.hs; a.y = -19 * G.hs - 2 + sin(Game.time * .8 * .55) * 1.6 * G.hs + 18 - (G.hr ? 8 : 0); if (chance(.9)) Fx.flame(G.hx - G.hd * rnd(20, 50), GROUND - rnd(70), 2, 1.2, en, 9); } if (chance(.5)) Fx.add({ k: 'smoke', x: Cam.ox + rnd(W), y: GROUND + rnd(-2, 14), vx: rnd(-1, 1), vy: -.2, life: 45, s: rnd(5, 9), c: ink });
    };
    this.wide(a, v, 1.12, .14); a.play([[12, POSE.win, 'back']]); Snd.play('gong'); Snd.play('hands'); Game.tween(G, { c: 1 }, 24); Fx.souls(a.x, GROUND - 30, 20, en); yield 16; Snd.play('soul'); Snd.play('teleport'); this.chase(X, GROUND - 66, 1.25, d * .02, .1); yield 44; this.chase(X, GROUND - 66, 1.25, -d * .035, .14); Snd.play('scythe'); yield 46; this.chase(X, GROUND - 66, 1.32, d * .035, .14); Snd.play('scythe'); yield 44;
    // Nekros wskakuje na olbrzymiego konia
    v.play([[14, POSE.dizzy]]); const s0 = X > SW / 2 ? 1 : -1; G.hd = s0; G.hx = X - s0 * 150; G.hs = 2.1; Fx.ring(a.x, GROUND - 30, en, 60); Fx.souls(a.x, GROUND - 30, 20, en); G.on = 1; a.face = s0; a.pose = { ...POSE.win }; a.play([[20, P({ hy: -20, ln: .2, fx: 13, fy: -7, bx: 8, by: -4, wx: -8, wy: -14, sw: -2.6, ox: 14, oy: 3 })]]); a.trail.length = 0; Fx.boom(G.hx, GROUND - 40, en, 1.6); Snd.play('charge'); Snd.play('boom'); Game.shake(12); this.chase(X - s0 * 74, GROUND - 74, 1.18, 0, .2); Game.tween(G, { hr: .55 }, 12, 'back'); yield 24; Snd.play('heart'); Game.tween(G, { hr: 0 }, 7, 'in'); yield 7; Game.shake(12); Fx.crack(G.hx, en, 60); Fx.debris(G.hx, GROUND, 18, 6);
    const x1 = X - s0 * 40; a.play([[9, MOVES.H.keys[0][1]], [15, MOVES.H.keys[1][1], 'in']], [8, 17]); a.ghost = 60; Snd.play('scythe'); Game.tween(G, { hx: x1 }, 9, 'in'); yield 9; G.on = 2; jolt(a, v, 0, 1); Snd.play('slice'); Game.flash('#ffffff', .6); Game.ts = .5; Fx.add({ k: 'slash', x: X, y: GROUND - 34, a: -.5 * s0, s: 230, w: 12, life: 20, c: en }); Fx.souls(X, GROUND - 34, 26, en); yield 5; Game.ts = 1;
    // niesie rywala przed sobą przez arenę
    const x2 = clamp(X - s0 * 40 + (s0 > 0 ? -1 : 1) * 0 + s0 * 210, 90, SW - 90), n = max(8, round(abs(x2 - G.hx) / 11)); Game.tween(G, { hx: x2 }, n, 'lin'); for (let i = 0; i < n; i++) { v.x = G.hx + s0 * 62; v.y = -34 + sin(i) * 5; this.chase(G.hx + s0 * 20, GROUND - 74, 1.2, s0 * .03, .3); if (i % 4 === 0) { joltAir(a, v, i, 0); Fx.dust(G.hx, GROUND, 5); Fx.crack(G.hx, en, 34); } Game.shake(5); yield 1; }
    v.x = clamp(v.x, 24, SW - 24); Game.tween(v, { y: 0 }, 4, 'in'); yield 4; G.on = 0; a.y = 0; Fx.boom(G.hx, GROUND - 30, en, 1.8); Fx.souls(v.x, GROUND - 30, 60, en); Snd.play('shatter'); Snd.play('soul'); a.x = v.x - s0 * 60;
  },

  // ── ANKHAR: Pięści Anubisa — grad pięści z piasku, klaśnięcie i cios z góry ──
  *'+ankhar3'(a, v, d, en) {
    const T = a.S.trim, sand = ramp('#ffe9a8', '#e8bc60', '#c08a3c', '#8a5a2c', '#4c301c'), G = { k: 0, lit: 0, t: 0, vy: 0, free: 1, cl: 0, top: 0 }, X = v.x, A = [], ang = [0, PI, -.7, -2.4, .25, PI - .25, -1.3, -1.85]; let t0 = 0; for (let i = 0; i < 38; i++) { A.push({ t: t0, a: PI + ang[i * 3 % 8] + Dice.rnd(-.12, .12), s: Dice.rnd(.85, 1.35), y: Dice.rnd(-16, 14), done: 0 }); t0 += max(2.2, 7 - i * .3); }
    Game.paint = (F, B) => {
      const t = Game.time; Big.anubis(B, X, G.k, -d, a.S, t, G.lit);
      for (const q of A) { const e = G.t - q.t; if (e < 0 || e > 15) continue; const k = e < 6 ? (e / 6) ** 2 : 1 - (e - 6) / 12, l = lerp(170, 20 * q.s, k), dir = q.a + PI; Big.fist(e < 6 || q.s > 1.1 ? F : B, X + cos(q.a) * l, v.gx - 32 + q.y + sin(q.a) * l * .9, q.s, dir, T, sand, e < 7 ? 16 : 16 - (e - 7) * 2); }
      if (G.cl > 0) for (const s of [-1, 1]) Big.fist(F, X - s * lerp(230, 34, G.cl), GROUND - 40, 2.1, s > 0 ? 0 : PI, T, sand); if (G.top > 0) Big.fist(F, X, lerp(-90, GROUND - 40, G.top), 2.9, PI / 2, T, sand);
    };
    Game.hook = () => {
      G.t += Game.ts; if (G.free) { G.vy += .4 * Game.ts; v.y = clamp(v.y + G.vy * Game.ts, -46, 0); } let n = 0; for (const q of A) if (!q.done && G.t > q.t + 6) { q.done = 1; const i = A.indexOf(q); G.vy = i > 3 ? -2.6 : -1; if (!n++) { joltAir(a, v, i, i % 6 === 5); if (i % 3 === 0) Snd.play('boom'); else if (i % 3 === 1) Snd.play('sand'); } Fx.sand(X - cos(q.a) * 8, v.gx - 32, 12, sand, 4, 1); Fx.ring(X, v.gx - 32, sand, 40, 12); Game.shake(5); this.chase(X - cos(q.a) * 12, GROUND - 78, 1.22, cos(q.a) * .035, .3); }
      if (chance(.8)) Fx.sand(X + rnd(-90, 90), GROUND - 3, 2, sand, 1.4, 3);
    };
    G.t = -34; this.wide(a, v, 1.12, .14); a.play([[12, PLANT, 'back']]); Snd.play('gong'); Snd.play('whirl'); Game.tween(G, { k: 1 }, 32, 'back'); Game.shake(8); Fx.sand(X, GROUND - 4, 70, sand, 4, 5); yield 26; G.lit = 1; Snd.play('charge'); Game.flash('#ffe08a', .5); yield 8;
    a.play([[4, MOVES.L1.keys[1][1]], [8, MOVES.L2.keys[1][1]], [12, MOVES.L1.keys[1][1]], [16, MOVES.L2.keys[1][1]], [20, MOVES.H.keys[1][1]], [24, MOVES.L2.keys[1][1]], [28, MOVES.L1.keys[1][1]], [150, PLANT]]); yield t0 + 14;
    // klaśnięcie
    G.free = 0; Game.tween(v, { y: -12 }, 8); v.play([[8, POSE.dizzy]]); this.chase(X, GROUND - 80, 1.1, 0, .25); Snd.play('scales'); G.cl = .01; Game.tween(G, { cl: .3 }, 13, 'out'); a.play([[12, P({ hx: -3, ln: -.2, wx: -14, wy: -4, sw: -2, ox: 19, oy: -6 })]]); yield 16; Game.tween(G, { cl: 1 }, 5, 'in'); yield 5; jolt(a, v, 0, 1); Snd.play('coffin'); Snd.play('boom'); Game.flash('#ffffff', .7); Game.shake(18); Fx.sand(X, GROUND - 40, 120, sand, 7, 3); Fx.ring(X, GROUND - 40, en, 130, 22); yield 12;
    Game.tween(G, { cl: .01 }, 9, 'in'); Snd.play('heart'); a.play([[8, P({ hy: -25, wx: 11, wy: -14, sw: -1.5, ox: 12, oy: -15 })]]); G.top = .01; Game.tween(G, { top: .24 }, 14); yield 17; G.cl = 0; a.play([[4, PLANT, 'in']]); Snd.play('dive'); Game.tween(G, { top: 1 }, 5, 'in'); Game.tween(v, { y: 0 }, 5, 'in'); yield 5; v.play([[2, POSE.down]]); jolt(a, v, 1, 1); Snd.play('boom'); Snd.play('shatter'); Game.flash('#fff0b0', .9); Game.shake(24); Fx.crack(X, en, 120); Fx.debris(X, GROUND, 50, 10); for (let i = 0; i < 4; i++) Fx.ring(X, GROUND, en, 80 + i * 45, 20 + i * 5, .2); Fx.sand(X, GROUND - 6, 160, sand, 8, 6); yield 14; G.top = 0; Fx.sand(X, GROUND - 60, 120, sand, 5, 2);
  },

  // ── KAGE: Dziewięć Ogonów — olbrzymi duch lisa skacze po rywalu, a ogony spadają jak włócznie ──
  *'+kage3'(a, v, d, en) {
    const G = { on: 0, x: a.x - d * 30, y: GROUND - 40, a: 0, dir: d, s: .1, f: 0, tl: 1, vy: 0, free: 1 }, X = v.x, st = Array.from({ length: 9 }, () => 0);
    Game.paint = (F, B) => {
      const t = Game.time, L = G.f ? F : B; if (G.s > .15) Big.fox(L, G.x, G.y, G.s, G.dir, G.a, t * (G.f ? 1.6 : .7), en, G.tl);
      st.forEach((k, i) => { if (k <= 0) return; const x0 = G.x - G.dir * 30 * G.s, y0 = G.y - 6, x1 = X + (i - 4) * 9, y1 = GROUND - 4 - (i % 3) * 14, mx = lerp(x0, x1, .45), my = 14 + (i % 3) * 12, P3 = curve([[x0, y0], [mx - G.dir * 10, my], [lerp(mx, x1, .7), my + 24], [x1, y1]]), n = floor(P3.length * min(1, k)); for (let j = 0; j < n; j += 3) { const q = j / P3.length, r = 2 + sin(min(1, q * 1.1) * PI) * 6; F.disc(...P3[j], r + 1.2, en[3]); } for (let j = 0; j < n; j += 3) { const q = j / P3.length, r = 2 + sin(min(1, q * 1.1) * PI) * 6; F.disc(...P3[j], r, q > .75 ? en[0] : en[i & 1 ? 1 : 2]); } });
    };
    Game.hook = () => { if (G.free) { G.vy += .42 * Game.ts; v.y = clamp(v.y + G.vy * Game.ts, -60, 0); if (v.y === 0) G.vy = 0; } if (chance(.7)) Fx.petals(Cam.ox + rnd(W + 60), 12, 1, en, 1); if (G.s > .5 && chance(.7)) Fx.flame(G.x - G.dir * rnd(20, 60) * G.s, G.y + rnd(-20, 20), 1, 1, en, 7); };
    const claws = (s, big) => { for (let i = -1; i <= 1; i++) Fx.add({ k: 'slash', x: X + i * 13, y: v.gx - 32 + i * 5, a: s * .95, s: big ? 95 : 62, w: 5, life: 15 + i, c: en }); Fx.petals(X, v.gx - 32, 16, en); Snd.play('slice'); };
    this.wide(a, v, 1.14, .14); a.play([[12, POSE.cast, 'back']]); Snd.play('gong'); Snd.play('stance'); Fx.petals(a.x, GROUND - 40, 70, en); Game.tween(G, { s: 1.5 }, 26, 'back'); G.x = a.x - d * 26; G.y = GROUND - 34; yield 26; Snd.play('charge'); Game.flash(a.S.flash, .5); Game.shake(7); Fx.ring(G.x, G.y, en, 110, 22); yield 12;
    // skoki z boku na bok, coraz szybciej
    G.f = 1; for (let i = 0; i < 8; i++) {
      const s = G.dir, n = max(7, 15 - i * 1.4), x0 = G.x, x1 = X + s * 118, H0 = 30 + (i % 3) * 12, J = { k: 0 }; Snd.play(i % 2 ? 'dash' : 'iaido'); this.chase(X, GROUND - 76, 1.2, s * .035, .25); Game.tween(J, { k: 1 }, n, 'lin'); let hit_ = 0;
      for (let j = 0; j < n; j++) { yield 1; G.x = lerp(x0, x1, J.k); G.y = GROUND - 34 - sin(J.k * PI) * H0; G.a = lerp(-.45, .5, J.k); Fx.add({ k: 'ring', x: G.x, y: G.y, c: en, s: 16, life: 8, ry: 1 }); if (!hit_ && (G.x - X) * s > -12) { hit_ = 1; G.vy = -4; joltAir(a, v, i, i % 3 === 2); claws(i & 1 ? 1 : -1, i % 3 === 2); } }
      G.x = x1; G.y = GROUND - 34; G.a = 0; G.dir = -s; Fx.dust(G.x, GROUND, 10); Game.shake(4); yield i < 3 ? 3 : 1;
    }
    // ogony jak włócznie
    this.chase(X + (G.x - X) * .3, GROUND - 80, 1.12, 0, .2); G.f = 0; G.tl = 1.3; Snd.play('stance'); yield 10; for (let i = 0; i < 9; i++) { const o = { k: 0 }, q = [4, 0, 8, 2, 6, 1, 7, 3, 5][i]; let k = 0; for (let j = 0; j < 4; j++) { st[q] = k += .25; yield 1; } G.vy = -2; joltAir(a, v, i, i === 8); Snd.play(i & 1 ? 'spear' : 'swing2', a.char); Fx.sparks(X + (q - 4) * 9, GROUND - 10, en, 12, 5); Fx.crack(X + (q - 4) * 9, en, 24); Game.shake(7); }
    yield 8; for (let j = 0; j < 5; j++) { for (let i = 0; i < 9; i++) st[i] -= .2; yield 1; } st.fill(0);
    // lis spada z góry, a Kage tnie w tej samej chwili
    v.play([[12, POSE.dizzy]]); Game.tween(G, { y: -70 }, 9, 'in'); Snd.play('teleport'); yield 12; Snd.play('heart'); a.play([[8, IAI]]); G.x = X - d * 34; G.dir = d; G.a = 1.05; G.f = 1; G.s = 1.9; this.chase(X, GROUND - 78, 1.2, 0, .2); yield 12; Game.tween(G, { y: GROUND - 52, x: X - d * 8 }, 6, 'in'); a.play([[4, DRAW, 'in']]); a.ghost = 20; Game.tween(a, { x: clamp(X + d * 70, 24, SW - 24) }, 6, 'in'); Snd.play('iaido'); yield 6;
    jolt(a, v, 0, 1); claws(1, 1); claws(-1, 1); Snd.play('shatter'); Game.flash('#ffffff', .8); Game.shake(20); Game.ts = .45; for (const q of [.6, -.6]) Fx.add({ k: 'slash', x: X, y: GROUND - 34, a: q, s: 260, w: 12, life: 24, c: en }); yield 7; Game.ts = 1; G.s = .1; Fx.petals(X, GROUND - 50, 220, en); Fx.ring(X, GROUND - 40, en, 150, 26); yield 5;
  },

  // ── MORGRATH: Lot Feniksa — zmienia się w ognistego ptaka, porywa rywala i spada z nim z nieba ──
  *'+morgrath3'(a, v, d, en) {
    const X = v.x, y0 = GROUND - 34, G = { h: -1, c: 0, hold: 0, cd: 0, n: 0, vy: 0, s: 1.15 }, sky = ramp('#b83a28', '#8a2430', '#5c1a30', '#3c1430', '#240e24'), wall = [];
    const path = curve([[a.x, GROUND - 30], [a.x - d * 40, 90], [a.x + d * 10, 44], [X - d * 60, 70], [X, y0], [X + d * 90, y0 - 4], [X + d * 200, 96], [X + d * 250, 60], [X + d * 180, 40], [X + d * 90, 96], [X, y0], [X - d * 90, y0 - 2], [X - d * 200, 100], [X - d * 250, 70], [X - d * 180, 48], [X - d * 80, 120], [X, y0 + 2], [X + d * 70, 128], [X + d * 96, 76], [X + d * 50, 36], [X - d * 30, 40], [X - d * 72, 84], [X - d * 30, 124], [X + d * 34, 96], [X + d * 30, 40], [X, 10], [X, -30]]); const L0 = path.length - 1, pt = h => path[clamp(floor(h), 0, L0)], dir = h => { const p = pt(h + 3), q = pt(h - 5); return atan2(p[1] - q[1], p[0] - q[0]); };
    Game.paint = (F, B) => { const t = Game.time; Big.clouds(B, G.c, sky, t); if (G.h >= 0 && G.h < L0) { const [x, y] = pt(G.h); Big.phoenix(F, x, y, G.s, dir(G.h), t * .42, en, t); } if (G.dv !== undefined) Big.phoenix(F, X, G.dv, 1.5, PI / 2, 1.9 + sin(t * .3) * .2, en, t); };
    Game.hook = () => {
      G.cd -= Game.ts; if (!G.hold) { G.vy += .4 * Game.ts; v.y = min(0, v.y + G.vy * Game.ts); if (v.y === 0) G.vy = 0; } if (G.h >= 0 && G.h < L0) {
        const [x, y] = pt(G.h); Fx.flame(x + rnd(-14, 14), y + rnd(-10, 10), 3, 1.6, en, 10); if (chance(.5)) Fx.petals(x, y, 1, en); this.chase(lerp(X, x, .45), min(GROUND - 60, y + 20), 1.2, clamp((x - X) / 5000, -.05, .05), .14);
        if (y > 128 && G.h > 60) { if (Game.time % 4 === 0) { Fx.crack(x, en, 26); wall.push({ x, t: 0 }); } } if (!G.hold && G.cd <= 0 && G.h > 60 && abs(x - X) < 22 && y > 110) { G.cd = 20; G.n++; joltAir(a, v, G.n, 1); Snd.play('boom'); Snd.play('fire'); Fx.boom(X, v.gx - 30, en, 1); G.vy = -4.6; if (G.n === 3) { G.hold = 1; Snd.play('gong'); } }
        if (G.hold) { v.x = x; v.y = min(0, y + 34 - GROUND + 18); if (Game.time % 7 === 0) { joltAir(a, v, Game.time, 0); Snd.play('fire'); } }
      }
      for (const w of wall) { w.t += Game.ts; if (w.t < 46 && chance(.8)) Fx.add({ k: 'fire', x: w.x + rnd(-9, 9), y: GROUND - rnd(8), vx: rnd(-.4, .4), vy: -rnd(2, 5.5), drag: .95, life: rnd(12, 24), s: rnd(4, 9), c: en }); } if (chance(.7)) Fx.add({ k: 'ember', x: Cam.ox + rnd(W), y: GROUND + rnd(-4, 16), vx: rnd(-.4, .4), vy: -rnd(1, 3), life: 60, c: en });
    };
    this.wide(a, v, 1.14, .14); a.play([[12, POSE.win, 'back']]); Snd.play('gong'); Snd.play('charge'); Game.tween(G, { c: 1 }, 24); yield 14; this.jets(a, 20); yield 8; Snd.play('fireball'); Game.flash('#ffd080', .7); Fx.boom(a.x, GROUND - 34, en, 1.8); a.vis = false; a.trail.length = 0; G.h = 0; Snd.play('firedash'); Game.tween(G, { h: L0 }, 158, 'lin'); yield 60; Snd.play('firedash'); yield 44; Snd.play('firedash'); yield 54;
    // z chmur prosto w ziemię
    G.h = L0; v.vis = false; Snd.play('heart'); this.chase(X, GROUND - 80, 1.1, 0, .2); for (let i = 0; i < 3; i++) { Fx.add({ k: 'ring', x: X, y: GROUND + 1, c: en, s: 70 - i * 16, life: 16, ry: .22 }); for (let j = 0; j < 16; j++) Fx.flame(X + rnd(-150, 150), rnd(-6, 24), 1, 1.6, en, 11); Game.shake(4); yield 3; } Snd.play('dive'); G.dv = -70; v.vis = true; v.x = X; v.y = -200; v.play([[2, POSE.air]]); Game.tween(G, { dv: GROUND - 60 }, 11, 'in'); for (let i = 0; i < 11; i++) { v.y = min(0, G.dv + 60 - GROUND); Fx.flame(X + rnd(-26, 26), G.dv - 40, 5, 2, en, 13); yield 1; }
    G.dv = undefined; v.y = 0; v.play([[2, POSE.down]]); jolt(a, v, 0, 1); Snd.play('boom'); Snd.play('shatter'); Game.flash('#ffffff', 1); Game.shake(24); Fx.crack(X, en, 120); Fx.debris(X, GROUND, 44, 10); for (let i = 0; i < 4; i++) Fx.ring(X, GROUND, en, 90 + i * 45, 22 + i * 5, .2);
    for (let i = 0; i < 9; i++) { for (const s of [-1, 1]) { const x = X + s * i * 24; wall.push({ x, t: 20 }); for (let j = 0; j < 9; j++) Fx.add({ k: 'fire', x: x + rnd(-10, 10), y: GROUND - rnd(12), vx: rnd(-.5, .5), vy: -rnd(4, 11), drag: .94, life: rnd(14, 28), s: rnd(5, 11), c: en }); } if (i % 3 === 0) Snd.play('pillar'); Game.shake(6); yield 2; } Fx.petals(X, GROUND - 90, 90, en, 1); a.x = clamp(X - d * 62, 24, SW - 24); a.vis = true; Fx.boom(a.x, GROUND - 34, en, 1); a.play([[2, POSE.kneel]]);
  }
});
