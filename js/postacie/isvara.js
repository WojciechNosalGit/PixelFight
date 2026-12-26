'use strict';
// ───────── ISVARA, Królowa Zimy: cała postać w jednym pliku ─────────
// ── wygląd ──
HELM.isvara = { ox: 11, oy: 19, map: [
    '.......C....C.........', '...C...Cc...C.........', '...Cc.CCc..CC...C.....', '....CcCCc..CCc.CC.....', '.C..CcCCcc.CCc.Cc..C..', '.Cc.CCCWCc.CWcCCc.CC..', '..CcCCCWCccCWcCCcCCc..', '..cCCHHCCHHCCHHCCHc...', '..GGHHHHHHHHHHHHHHH...', '.GHHGGHHHGGGGGGGGGg...', '.GHGGHHGGgLWWWWWWWL...', 'GHHGHHGGgLWWWWWWWWWL..',
    'GHGGHGGHgLWKKKWWKKKW..', 'GHGHHGHHgLWKeeKWKeeK..', 'GHGHGGHGgMLWWWWWWWWL..', 'GHGHGHHGgMLLWWWWLWL...', 'GHHGGHGgg.MLWWWccL....', '.GHGHHGg..KMLWWWL.....', '.GHGHGGg...KKMMK......', '..GHGHGg.....K........', '..GHHGg...............', '...GHg................'] };
STYLES.isvara = [
  mkStyle('isvara', ramp('#ffffff', '#dfe7fb', '#a8b4e0', '#6b74b8', '#3a3c78'), ramp('#d6ecff', '#8cb4ff', '#4c68dc', '#30409e', '#1c2260'), ramp('#ffffff', '#e2eaf6', '#a4b4d0', '#64749c', '#363f66'), col('#3a78ff'), EN.frost, col('#10123a'), ramp('#f4faff', '#b8ccf6', '#7c92d8', '#4c5caa', '#2a3270')),
  mkStyle('isvara', ramp('#ffeef6', '#d8a8c4', '#94648c', '#5c3c62', '#342440'), ramp('#ffd0dc', '#f06a94', '#b02c62', '#701c4c', '#3c1034'), ramp('#fff4ec', '#e8c8c0', '#b08890', '#6c5064', '#3c2c44'), col('#ff4a7a'), ramp('#ffffff', '#ffdcea', '#ff9cc4', '#d04c8c', '#6c2060'), col('#1c0a20'), ramp('#fff0f6', '#eab0cc', '#b0708c', '#704460', '#40283e'))];
LOOK.isvara = {
  sl: .78, sr: 4.4, bare: 1,
  cape(L, J, S, o) { // płaszcz ze szronu, na końcu sople
    const p = o.cape, C = S.cape, n = p.length - 1, a = p[n], b = p[n - 1], q = atan2(a[1] - b[1], a[0] - b[0]);
    for (let i = -3; i <= 3; i++) { const h = at(a, q, -3, i * 3.4), e = at(a, q, 9 - abs(i) * 1.4 + (i & 1 ? 4 : 0), i * 4); L.poly([at(h, q, 0, -2.2), e, at(h, q, 0, 2.2)], C[i & 1 ? 0 : 1]); } L.end();
    drawRibbon(L, p, 4, 12.5, C, o.t, .9, C[0]);
    const s = J.cape; for (const [u, v, w] of [[-13, -11, 2.6], [-15, -4, 2.6], [-9, -16, 2.4], [-14, 3, 2.4]]) L.poly([at(s, J.ln, 1, -3 + v * .2), at(s, J.ln, u, v), at(s, J.ln, 1, w + v * .2)], C[v < -8 ? 0 : 1]); L.end(); // kołnierz z sopli
  },
  chest(L, S, h) { const A = S.arm, C = S.cloth; L.poly([h(-3, -15), h(8, -15), h(4, -8)], C[2]); L.line(...h(-3, -15), ...h(4, -8), A[0]); L.line(...h(8, -15), ...h(4, -8), A[0]); L.poly([h(3, -13), h(5, -10.5), h(3, -8), h(1, -10.5)], C[0]); L.line(...h(-5, -6), ...h(5, -5), A[3]); },
  skirt(L, J, S, o, h) { // długa suknia z lodowych płyt, z przodu rozcięta
    const [f, b] = J.knF[0] + J.anF[0] > J.knB[0] + J.anB[0] ? [[J.knF, J.anF], [J.knB, J.anB]] : [[J.knB, J.anB], [J.knF, J.anF]], w = sin(o.t * .06) * 1.6 + o.sway, X = (q, k) => [lerp(q[0][0], q[1][0], k), lerp(q[0][1], q[1][1], k)], G = X(f, .45), E = X(b, .85), C = S.cloth, A = S.arm;
    const T0 = h(-7, -2), T1 = h(7.5, -2), E1 = [E[0] - 9 + w, E[1] + 1], E2 = [E[0] + 3 + w, E[1] + 3], M = [(G[0] + E[0]) / 2 + w * .5, (G[1] + E[1]) / 2 + 3], G1 = [G[0] + 5, G[1] - 1];
    L.poly([T0, T1, G1, M, E2, E1], C[2]); L.poly([T0, h(-2, -2), [(E1[0] + E2[0]) / 2, E2[1]], E1], C[3]); L.poly([h(2, -2), T1, G1, [lerp(G1[0], M[0], .55), lerp(G1[1], M[1], .55)]], C[1]);
    L.line(...h(-3, -1), ...E2, C[1]); L.line(...h(3, -1), ...M, C[0]); L.line(...E1, ...E2, A[0], 2); L.line(...E2, ...M, A[0]); L.line(...M, ...G1, A[0], 2); L.end();
    L.poly([h(3, -2), h(8.5, -2), h(9, 5), h(6, 10), h(3, 5)], A[2]); L.poly([h(5, -1), h(8, -1), h(8, 5), h(6, 8)], A[0]); L.end(); L.poly([h(-8, -2), h(-2, -2), h(-3, 5), h(-6, 10), h(-9.5, 5)], A[3]); L.poly([h(-7, -1), h(-4, -1), h(-5, 5), h(-6.5, 8)], A[1]); L.end();
  },
  shoulder(L, S, s, a) { const C = S.cloth, A = S.arm; for (const [x, y, k] of [[-10, -7, 1], [-6, -12, 0], [0, -11, 1]]) L.poly([at(s, a, x * .3 - 2.4, -1), at(s, a, x, y), at(s, a, x * .3 + 2.4, -2)], k ? C[0] : A[0]); L.line(...at(s, a, -4, 2), ...at(s, a, 3, 3), C[1]); }
};
// halabarda z lodu
WEAPON.isvara = (L, S, J, hot, en) => {
  const a = J.sw, k = J.sl, f = J.flip ? -1 : 1, q = (u, v) => at(J.hF, a, u > 6 ? 6 + (u - 6) * k : u, v * f), C = hot ? en : S.cape, T = S.trim, o = hot ? en[3] : L.out;
  L.line(...q(-20, 0), ...q(34, 0), S.cloth[3], 3); L.line(...q(-20, -1), ...q(34, -1), S.cloth[1]); for (const u of [-18, -7, 14, 25]) L.line(...q(u, -2), ...q(u, 2), T[1], 2); L.end(); L.poly([q(-26, 0), q(-19, -2.5), q(-19, 2.5)], C[1]); L.end(o);
  L.poly([q(27, -1), q(23, -11), q(31, -7), q(36, -1)], C[2]); L.line(...q(23, -11), ...q(31, -6), C[0]); L.end(o);
  L.poly([q(26, 1), q(20, 9), q(21, 18), q(28, 14), q(34, 18), q(41, 11), q(39, 2)], C[2]); L.poly([q(28, 1), q(23, 9), q(23, 15), q(29, 11), q(33, 15), q(37, 9), q(36, 1)], C[1]); L.line(...q(21, 18), ...q(28, 14), C[0]); L.line(...q(28, 14), ...q(34, 18), C[0]); L.line(...q(34, 18), ...q(41, 11), C[0]); L.line(...q(29, 2), ...q(28, 12), C[0]); L.end(o);
  L.poly([q(34, -3.4), q(41, -4), q(54, 0), q(41, 4), q(34, 3.4)], C[1]); L.poly([q(35, -2.6), q(41, -3.4), q(53, 0), q(35, 0)], C[0]); L.end(o); L.ball(...q(33, 0), 2.6, S.cloth); L.end();
};

// ── dźwięki i głos ──
Object.assign(SOUNDS, { frost: [['magia/lod', .5]], lance: [['magia/lodowa-wlocznia', .6]], slide: [['magia/slizg', .6]], spikes: [['magia/kolce-lodu', .6]], wall: [['magia/lodowa-sciana', .65]], freeze: [['magia/zamrozenie', .7]], ice: [['magia/pekajacy-lod', .7]], blizzard: [['magia/wichura', .75]] }); heroSounds('isvara');
VOX.isvara = { f: 215, k: 1.14, rough: .05, br: .7, det: 1.004, vib: 5 };
CRY.isvara = { atk: [[['a', 'e', .18, 1.1, .95]], [['y', 'a', .17, 1, 1.15]]], hurt: [[['a', 'u', .15, 1.2, .85]], [['e', 'o', .16, 1.3, .9]]], ult: [[['u', 'a', .3, .9, 1.1], ['a', 'a', .6, 1.3, 1.5]]], ko: [[['a', 'u', 1, 1.6, .7]]], win: [[['a', 'a', .5, 1, .85]]] };

// ── postać i ruchy ──
CHARS.isvara = {
  name: 'ISVARA', title: 'KRÓLOWA ZIMY', el: 'frost', snd: 'frost', stat: [3, 3, 5], spd: 1.03, pw: 1.04, ult: ['ODDECH ZIMY', 'LODOWY OLBRZYM', 'TANIEC NA LODZIE'], fin: ['LODOWA RZEŹBA', 'POD TAFLĄ', 'KULA ŚNIEŻNA', 'ZIMOWY WALC'],
  burst(x, y, n, sp) { Fx.ice(x, y, n, EN.frost, sp); Fx.snow(x, y, n / 3); },
  emit(f, dt) { const t = f.wp(f.J.tip), b = f.wp(f.J.base), k = rnd(), x = lerp(b[0], t[0], k), y = lerp(b[1], t[1], k); if (chance(.5 * dt)) Fx.snow(x, y, 1, f.S.en); if (chance(.3 * dt)) Fx.add({ k: 'smoke', x, y, vx: rnd(-.3, .3), vy: rnd(.1, .5), life: 24, s: 3, c: f.S.en }); if (f.aura && chance(.8 * dt)) Fx.add({ k: 'shard', x: f.x + rnd(-30, 30), y: GROUND - rnd(6), vy: -rnd(1.5, 3.5), drag: .97, life: rnd(16, 32), s: rnd(2, 4), a: rnd(TAU), w: .1, c: f.S.en }); },
  back(f, o, d, mine) { return mine('wall') ? 0 : Game.shots.some(s => s.own === o && !s.dead && abs(s.x - f.x) > 70 && abs(s.x - f.x) < 150 && (s.vx > 0) === (f.x > s.x)) ? .2 : d > 80 && d < 150 ? .012 : 0; },
  after(f) { for (let i = 0; i < 6; i++) Game.zones.push({ k: 'spike', own: f, x: f.x + f.face * (14 + i * 26), h: 44 + (i % 3) * 16, w: 20, t: 0, delay: i * 2, dur: 34, hit: null }); }
};
ROSTER.push('isvara');
Object.assign(MOVES, {
  // Lodowa Włócznia
  isvaraS: { dur: 38, sp: 1, keys: [[10, P({ hx: -4, hy: -20, ln: -.2, wx: -9, wy: 5, sw: 2.7, ox: -6, oy: -10 })], [15, P({ hx: 4, hy: -19, ln: .35, fx: 15, wx: -10, wy: 7, sw: 2.6, ox: 20, oy: -2 }), 'in'], [25, P({ hx: 4, hy: -19, ln: .3, fx: 15, wx: -10, wy: 7, sw: 2.6, ox: 19, oy: -1 })], [38, STANCE]], ev: [[14, f => icicle(f, f.x + f.face * 26, f.gx - 36, 7.4, 0, 1)]] },
  // Ślizg: flat = od–do klatki, w których jest tuż nad ziemią i przechodzi pod pociskami
  isvaraF: { dur: 44, sp: 1, flat: [7, 27], keys: [[7, P({ hy: -11, ln: -.4, fx: 14, bx: -9, wx: -8, wy: 6, sw: 2.8, ox: 8, oy: 7 }, CR)], [12, P({ hx: -6, hy: -7, ln: -.75, hd: .5, fx: 18, fy: 0, fa: -.3, bx: 5, by: 0, wx: 14, wy: 12, sw: -.12, ox: -9, oy: 9 }), 'in'], [27, P({ hx: -6, hy: -7, ln: -.75, hd: .5, fx: 18, fa: -.3, bx: 5, wx: 15, wy: 12, sw: -.05, ox: -9, oy: 9 })], [44, STANCE]], trail: [10, 24],
    ev: [[8, f => { f.rush(12.5, 16); f.ghost = 10; Snd.play('slide'); }], ...[10, 14, 18, 22].map(t => [t, f => { Fx.ice(f.x - f.face * 8, GROUND - 2, 5, f.S.en, 2.6); Fx.add({ k: 'crack', back: 1, x: f.x, y: 0, seg: [[f.x - 22, GROUND + 3, f.x + 22, GROUND + 3], [f.x - 14, GROUND + 5, f.x + 12, GROUND + 5]], life: 90, c: f.S.en }); }])],
    hits: [{ s: 9, e: 25, x: [-6, 56], y: [-26, 2], dmg: 11.5, st: 32, kb: 2, vy: -4.6, kd: 1, big: 1, el: 1, gd: 20, frost: 1 }] },
  // Kolce Zimy
  isvaraD: { dur: 50, sp: 1, keys: [[10, P({ hy: -25, ln: -.15, wx: 8, wy: -15, sw: 1.57, ox: 11, oy: -14 })], [15, P({ hy: -16, ln: .4, wx: 13, wy: 3, sw: 1.57, sl: .75, ox: 14, oy: 8 }, CR), 'in'], [36, P({ hy: -16, ln: .4, wx: 13, wy: 3, sw: 1.57, sl: .75, ox: 14, oy: 8 }, CR)], [50, STANCE]],
    ev: [[15, f => { const x = f.x + f.face * 18; Fx.crack(x, f.S.en, 30); Game.shake(4); Snd.play('spikes'); for (let i = 0; i < 5; i++) Game.zones.push({ k: 'spike', own: f, x: x + f.face * (16 + i * 31), h: 44 + i * 5, w: 28, hh: 44 + i * 5, act: 8, t: 0, delay: 1 + i * 4, dur: 28, hit: { dmg: 10, st: 32, kb: 1.8, vy: -5.8, kd: 1, big: 1, el: 1, gd: 18, frost: 1 } }); }]] },
  // Grad
  isvaraA: { dur: 42, sp: 1, air: 1, hover: 25, keys: [[8, P({ ln: -.2, wx: 4, wy: -17, sw: -1.2, ox: 7, oy: -16 }, AIR)], [13, P({ ln: .4, wx: 14, wy: 6, sw: .8, ox: 16, oy: 6 }, AIR), 'in'], [42, AIR]], trail: [8, 16], ev: [11, 15, 19].map((t, i) => [t, f => icicle(f, f.x + f.face * (6 + i * 9), f.gx - 44, 3.6 + i * .9, 5.4, 0)]) },
  // Lodowa Ściana
  isvaraB: { dur: 32, sp: 1, keys: [[9, P({ hx: -2, hy: -18, ln: .2, wx: -9, wy: 7, sw: 2.6, ox: 12, oy: 13 }, CR)], [14, P({ hx: -3, hy: -23, ln: -.2, hd: -.1, wx: -10, wy: 6, sw: 2.6, ox: 16, oy: -13 }), 'in'], [20, P({ hx: -3, hy: -23, ln: -.2, hd: -.1, wx: -10, wy: 6, sw: 2.6, ox: 16, oy: -14 })], [32, STANCE]],
    ev: [[13, f => { Game.zones = Game.zones.filter(z => !(z.k === 'wall' && z.own === f)); Game.zones.push({ k: 'wall', own: f, x: clamp(f.x + f.face * 34, 62, SW - 62), w: 30, hh: 54, act: 5, t: 0, delay: 1, dur: 150, hit: { dmg: 5, st: 26, kb: 4.4, el: 1, gd: 14, frost: 1 } }); }]] },
  // Oddech Zimy
  isvaraU: { ...MOVES.morgrathU, keys: [[9, P({ hx: -5, hy: -21, ln: -.35, hd: -.3, wx: -11, wy: 5, sw: 2.7, ox: -8, oy: -12 })], [14, P({ hx: 6, hy: -18, ln: .5, hd: -.2, fx: 17, bx: -14, wx: -11, wy: 6, sw: 2.6, ox: 19, oy: -3 }), 'in'], [38, P({ hx: 6, hy: -18, ln: .5, hd: -.2, fx: 17, bx: -14, wx: -11, wy: 6, sw: 2.6, ox: 19, oy: -2 })], [60, STANCE]], trail: 0,
    ev: [[2, CHARGE], [13, f => { Snd.play('blizzard'); Game.shake(8); Game.flash('#e8f2ff', .4); }], ...[13, 15, 17, 19, 21, 23, 25].map(t => [t, f => breath(f)])], hits: [{ ...MOVES.morgrathU.hits[0], x: [-30, 138], y: [-84, 4], dmg: 30 }] }
});
bigUlts('isvara');
// sopel: big = włócznia z mocy zwykłej, bez niego mały odłamek Gradu
function icicle(f, x, y, vx, vy, big) { Game.shots.push({ k: 'icicle', own: f, x, y, vx: f.face * vx, vy, big, t: 0, r: big ? 10 : 7, hit: big ? { dmg: 8, st: 28, kb: 4, big: 1, el: 1, gd: 16, ice: 1 } : { dmg: 4, st: 22, kb: 1.6, el: 1, gd: 8, ice: 1 } }); Fx.ice(x, y, big ? 9 : 4, f.S.en, 2.4); if (big) Fx.ring(x, y, f.S.en, 28, 12); Snd.play('lance'); }
function breath(f) { for (let i = 0; i < 16; i++) { const v = rnd(3, 10), y = f.gx - 46; Fx.add({ k: i % 3 ? 'smoke' : 'shard', x: f.x + f.face * 14, y: y + rnd(-3, 3), vx: f.face * v, vy: rnd(-.16, .3) * v, drag: .95, life: rnd(18, 36), s: i % 3 ? rnd(3, 8) : rnd(2, 5), a: rnd(TAU), w: .2, c: f.S.en }); } }
// zęby olbrzyma
function iceTeeth(x, Y, br, dir, B, c) { if (Y - 120 > GROUND) return; for (let i = 0; i < 4; i++) B.poly([[x + (7 + i * 4) * dir, Y - 119 + br + i * .7], [x + (10 + i * 4) * dir, Y - 119 + br + i * .7], [x + (8.5 + i * 4) * dir, Y - 113 + br]], c[4]); }
// kryształ: kolec o podstawie w (x, y) i kącie a
function crystal(L, x, y, a, l, w, c, d = 16) { const p = (u, v) => at([x, y], a, u, v); L.poly([p(0, -w), p(l * .72, -w * .8), p(l, 0), p(l * .72, w * .8), p(0, w)], c[3], d); L.poly([p(0, -w + 1), p(l * .71, -w * .8 + 1), p(l - 2, 0), p(0, w * .5)], c[2], d); L.poly([p(0, -w + 1), p(l * .7, -w * .7), p(l - 2, 0), p(0, -w * .15)], c[1], d); L.line(...p(0, -w * .2), ...p(l - 3, 0), c[0], 1, 0, d); }

SHOT.icicle = {
  tick(s, dt, en) { if (chance((s.big ? .8 : .4) * dt)) Fx.snow(s.x, s.y, 1, en); if (s.big && chance(.4 * dt)) Fx.add({ k: 'smoke', x: s.x - s.vx * 3, y: s.y, life: 18, s: 3, c: en }); if (s.y > GROUND - 2) { s.dead = 1; Fx.ice(s.x, GROUND - 3, 9, en, 3); Snd.play('ice'); } },
  draw(F, B, s, c) { const a = atan2(s.vy || 0, s.vx), l = s.big ? 40 : 22, w = s.big ? 5 : 3.4, b = at([s.x, s.y], a, -l * .7, 0); crystal(F, ...b, a, l, w, c); if (s.big) for (const v of [-1, 1]) F.poly([at([s.x, s.y], a, -18, v * 3), at([s.x, s.y], a, -32, v * 9), at([s.x, s.y], a, -26, v * 2)], c[1]); },
  hit(s, en) { Fx.ice(s.x, s.y, s.big ? 24 : 10, en, 4.6); Snd.play('ice'); }
};
ZONE.spike = {
  go(z, en) { Fx.ice(z.x, GROUND - 6, 8, en, 3.4); Fx.ring(z.x, GROUND, en, 28, 14, .25); Game.shake(3); if (!z.hit) return; if (z.delay > 12) Snd.play('ice'); },
  tick(z, dt, en) { if (!z.end && z.t > z.delay + z.dur - 3) { z.end = 1; Fx.ice(z.x, GROUND - z.h * .4, 8, en, 2.4); } },
  draw(F, B, z, c, p) { const k = min(1, p * 7) * (p > .85 ? (1 - p) / .15 : 1); for (const [u, q, l, w] of [[-9, -.42, .62, 3.6], [9, .4, .68, 3.8], [0, .05, 1, 5]]) crystal(u ? B : F, z.x + u, GROUND + 5, -PI / 2 + q * z.own.face, z.h * l * k + 5, w, c); }
};
ZONE.wall = {
  go(z, en) { const o = z.own.opp; z.side = o.x >= z.x ? 1 : -1; z.px = o.x; Fx.ice(z.x, GROUND - 26, 24, en, 3.4); Fx.ring(z.x, GROUND, en, 46, 16, .25); Fx.dust(z.x, GROUND, 8); Snd.play('wall'); Game.shake(5); },
  tick(z, dt, en) {
    const o = z.own.opp, end = z.delay + z.dur, crash = () => { z.t = end; z.done = 1; Fx.ice(z.x, GROUND - 28, 44, en, 5.4); Fx.ring(z.x, GROUND - 28, en, 50, 16); Snd.play('ice'); Game.shake(5); }; if (z.t >= end) return Fx.ice(z.x, GROUND - 20, 20, en, 2);
    const b = { x: z.x - 13, y: GROUND - 54, w: 26, h: 54 }, m = o.st === 'attack' && o.mv.hits; if (m && z.t > z.delay + 4 && m.some(h => o.t >= h.s && o.t < h.e && hit(o.box(h), b))) return crash();
    for (const s of Game.shots) if (s.own === o && !s.dead && s.y > GROUND - 58 && abs(s.x - z.x) < 14 + abs(s.vx)) { s.dead = 1; Fx.star(s.x, s.y, s.own.S.en, 22); Fx.ice(s.x, s.y, 10, en, 3.4); Snd.play('ice'); if (s.big || s.boom || s.whirl) return crash(); }
    // bryła zatrzymuje rywala, dopóki jej nie przeskoczy; teleport omija ścianę
    if (o.vis && !o.fix && abs(o.x - z.px) < 40 && o.y > -44) { if ((o.x - z.x) * z.side < 19) { o.x = z.x + z.side * 19; if (o.vx * z.side < 0) o.vx *= o.st === 'launched' ? -.4 : 0; } } else if (abs(o.x - z.x) > 2) z.side = o.x > z.x ? 1 : -1; z.px = o.x;
  },
  draw(F, B, z, c, p) { const k = min(1, p * 26), t = z.dur * (1 - p) < 30 && floor(Game.time / 4) & 1; for (const [u, q, l, w, L] of [[-11, -.16, 42, 6, B], [11, .14, 46, 6, B], [-5, -.05, 56, 7, F], [6, .06, 50, 7, F]]) crystal(L, z.x + u, GROUND + 5, -PI / 2 + q, l * k + 4, w, t ? [c[0], c[0], c[1], c[2]] : c); F.line(z.x - 6, GROUND - 34 * k, z.x + 2, GROUND - 20 * k, c[0]); F.line(z.x + 2, GROUND - 20 * k, z.x - 3, GROUND - 8, c[0]); }
};

// ── sceny ──
Object.assign(Big, {
  // olbrzym z lodowych brył; k = jak bardzo wyrósł, L/R = [x, y] pięści
  colossus(F, B, x, k, dir, en, t, L, R, lit) {
    const c = shade(en, .66);
    const Y = GROUND + 6 + (1 - k) * 170, br = sin(t * .05) * 2, P2 = (q, z, G = B) => G.poly(q.map(([u, v]) => [x + u * dir, min(GROUND + 4, Y + v)]), z);
    for (const [u, l, a] of [[-46, 60, -.5], [-30, 84, -.28], [-52, 40, -.9], [44, 52, .5], [28, 70, .25]]) if (Y - 88 < GROUND) crystal(B, x + u * dir, min(GROUND + 4, Y - 88 + br), -PI / 2 + a * dir, l * .62, 8, c); // sople na barkach
    P2([[-44, 0], [-60, -50], [-56, -92 + br], [-22, -112 + br], [24, -112 + br], [54, -92 + br], [54, -50], [38, 0]], c[4]); P2([[-40, 0], [-56, -50], [-52, -90 + br], [-20, -109 + br], [22, -109 + br], [50, -90 + br], [50, -50], [34, 0]], c[3]); P2([[-20, -106 + br], [22, -106 + br], [40, -86 + br], [8, -60], [-24, -78]], c[2]); P2([[8, -60], [40, -86 + br], [44, -52], [28, -20]], c[2]); P2([[6, -100 + br], [22, -105 + br], [36, -86 + br], [14, -72]], c[1]); P2([[-6, -60], [6, -74], [18, -58], [6, -34]], lit ? c[0] : c[1]);
    P2([[-20, -108 + br], [-24, -136 + br], [-10, -154 + br], [14, -152 + br], [28, -134 + br], [24, -116 + br], [8, -104 + br]], c[4]); P2([[-17, -109 + br], [-20, -135 + br], [-8, -151 + br], [13, -149 + br], [25, -133 + br], [21, -118 + br], [7, -107 + br]], c[2]); P2([[-6, -148 + br], [13, -148 + br], [23, -133 + br], [6, -136 + br]], c[1]); P2([[1, -138 + br], [27, -133 + br], [23, -123 + br], [4, -125 + br]], c[4]);
    if (Y - 130 < GROUND) { for (const u of [9, 19]) { B.disc(x + u * dir, Y - 129 + br, lit ? 3.4 : 2.2, en[1]); if (lit) B.disc(x + u * dir, Y - 129 + br, 2, WHITE); } } iceTeeth(x, Y, br, dir, B, c);
    for (const [u, l, a] of [[-14, 26, -.4], [-4, 34, -.12], [8, 30, .14], [18, 22, .4]]) if (Y - 148 < GROUND) crystal(B, x + u * dir, Y - 146 + br, -PI / 2 + a * dir, l, 4.6, c);
    for (const [q, s, G] of [[L, -1, B], [R, 1, F]]) { if (!q || k < .7) continue; const S0 = [x + s * 50 * dir, Y - 84 + br], m = [(S0[0] + q[0]) / 2 + s * 16 * dir, (S0[1] + q[1]) / 2 - 10]; for (const [w, z] of [[24, 4], [20, 3], [11, 2]]) { G.line(...S0, ...m, c[z], w); G.line(...m, ...q, c[z], w - 2); } G.disc(...m, 12, c[2]); this.iceFist(G, ...q, c); }
  },
  iceFist(L, x, y, c) { const P2 = (q, z) => L.poly(q.map(([u, v]) => [x + u, y + v]), z); P2([[-22, -16], [-10, -24], [14, -23], [24, -10], [22, 12], [10, 21], [-14, 20], [-24, 8]], c[4]); P2([[-19, -15], [-9, -21], [13, -20], [21, -9], [19, 10], [9, 18], [-13, 17], [-21, 7]], c[2]); P2([[-18, -14], [-9, -20], [12, -19], [18, -9], [-4, -4]], c[1]); for (const u of [-9, 1, 11]) L.line(x + u, y - 2, x + u - 1, y + 16, c[3], 2); P2([[-12, -16], [0, -19], [-4, -11]], c[0]); for (const u of [-14, -3, 9]) crystal(L, x + u, y - 17, -PI / 2 + u * .03, 13, 3, c); },
  // lodowa tafla na posadzce; k = 0..1, r = połowa szerokości
  rink(B, x, k, c, t, r = 260) { const R = r * k; if (R < 4) return; for (let y = 0; y < 26; y++) { const w = R * sqrt(max(0, 1 - ((y - 8) / 19) ** 2)); B.rect(x - w, GROUND - 1 + y, w * 2, 1, c[y < 2 ? 1 : 3], y < 2 ? 14 : 9); } for (let i = 0; i < 16; i++) { const u = ((i * 97) % 200 / 100 - 1) * R * .85, y = GROUND + 3 + (i * 7) % 18, l = 12 + (i * 13) % 26; B.line(x + u, y, x + u + l, y - 3, c[i & 1 ? 0 : 1], 1, 0, 10 + sin(t * .06 + i) * 4); } },
  // bryła lodu, w której tkwi postać
  block(F, B, x, y, k, c) { if (k <= 0) return; const W2 = 21, H2 = 66 * k; for (const [L, d] of [[B, 16], [F, 3]]) { L.poly([[x - W2, y + 4], [x - W2 - 3, y - H2 * .5], [x - W2 + 6, y - H2], [x + W2 - 8, y - H2 - 3], [x + W2 + 2, y - H2 * .6], [x + W2, y + 4]], L === B ? shade(c, .8)[3] : c[1], d); } F.line(x - W2 + 6, y - H2, x + W2 - 8, y - H2 - 3, c[0]); F.line(x - W2 - 3, y - H2 * .5, x - W2 + 6, y - H2, c[0]); F.line(x - W2, y + 4, x - W2 - 3, y - H2 * .5, c[1]); F.line(x + W2 + 2, y - H2 * .6, x + W2 - 8, y - H2 - 3, c[1]); F.line(x + W2, y + 4, x + W2 + 2, y - H2 * .6, c[2]); F.line(x - 12, y - H2 * .84, x - 15, y - H2 * .4, c[0], 2); F.line(x + 9, y - H2 * .35, x + 13, y - H2 * .1, c[0]); }
});
Object.assign(Cine, {
  // ── Lodowy Olbrzym: kolos z lodu wyrasta za rywalem i miażdży go pięściami ──
  *'+isvara'(a, v, d, en) {
    const X = v.x, G = { k: 0, lit: 0, c: 0, bl: 0 }, C = X + d * 30, L = { x: C + d * 60, y: GROUND - 70 }, R = { x: C - d * 60, y: GROUND - 70 }, sky = ramp('#5a6cb8', '#404e94', '#2c3672', '#1e2454', '#141838');
    this.wide(a, v, 1.08, .12); a.play([[14, POSE.win, 'back']]); Snd.play('gong'); Snd.play('blizzard'); Game.tween(G, { c: 1 }, 26);
    Game.paint = (F, B) => { const t = Game.time; Big.clouds(B, G.c, sky, t); if (G.k > 0) Big.colossus(F, B, C, G.k, -d, en, t, [L.x, L.y], [R.x, R.y], G.lit); Big.block(F, B, X, v.gx, G.bl, en); };
    Game.hook = () => { for (let i = 0; i < 2; i++) Fx.add({ k: 'flake', x: Cam.ox + rnd(W + 80) * 1 - 20, y: rnd(-8, 40), vx: -d * rnd(1.5, 3.5), vy: rnd(1, 2.4), life: 90, s: irnd(0, 2), c: en }); if (G.k > .2 && G.k < 1) { Game.shake(3); Fx.debris(C + rnd(-70, 70), GROUND, 1, 5); Fx.ice(C + rnd(-70, 70), GROUND - 4, 2, en, 4); } };
    yield 20; Snd.play('hands'); Game.tween(G, { k: 1 }, 40, 'out'); yield 40; G.lit = 1; Snd.play('charge'); Snd.play('wall'); Game.flash('#dcecff', .45); Fx.ring(C, GROUND - 130, en, 90, 22); yield 14;
    const smash = function* (f, i, big) { Game.tween(f, { x: X + rnd(-4, 4), y: 34 }, 11, 'out'); yield 12; Snd.play('dive'); Game.tween(f, { x: X, y: GROUND - 20 }, 5, 'in'); yield 5; v.play([[2, POSE.down]]); jolt(a, v, i, 1, X, GROUND - 16); v.play([[2, POSE.down]]); Snd.play('boom'); Game.shake(14 + big * 6); Fx.crack(X, en, 60 + big * 40); Fx.ice(X, GROUND - 8, 26, en, 6); Fx.debris(X, GROUND, 14, 7); Fx.ring(X, GROUND, en, 110, 20, .22); yield 5; Game.tween(f, { x: f === L ? C + d * 56 : C - d * 56, y: GROUND - 76 }, 10); };
    a.play([[6, MOVES.H.keys[0][1]], [18, MOVES.H.keys[1][1], 'in'], [30, MOVES.L2.keys[1][1]], [44, MOVES.H.keys[1][1]], [90, POSE.cast]]); yield* smash(R, 0, 0); yield 3; yield* smash(L, 1, 0); yield 3; yield* smash(R, 2, 1); yield 8;
    // zamyka rywala w bryle i rozbija ją oburącz
    v.play([[14, POSE.dizzy]]); Snd.play('freeze'); Game.tween(G, { bl: 1 }, 18); v.tint = EN.ice; Game.tween(v, { tintK: 1 }, 18); this.chase(X, GROUND - 66, 1.3, d * .02, .12); yield 26; Snd.play('heart'); Game.tween(L, { x: X + d * 16, y: 14 }, 16); Game.tween(R, { x: X - d * 16, y: 14 }, 16); this.chase(X, GROUND - 82, 1.1, 0, .2); a.play([[14, POSE.win]]); yield 22;
    Snd.play('dive'); a.play([[5, MOVES.H.keys[1][1], 'in']]); Game.tween(L, { y: GROUND - 26 }, 5, 'in'); Game.tween(R, { y: GROUND - 26 }, 5, 'in'); yield 5; G.bl = 0; v.tint = null; v.tintK = 0; jolt(a, v, 0, 1); Snd.play('ice'); Snd.play('shatter'); Snd.play('boom'); Game.flash('#ffffff', .9); Game.shake(24); Fx.ice(X, GROUND - 34, 110, en, 9); Fx.crack(X, en, 120); for (let i = 0; i < 3; i++) Fx.ring(X, GROUND, en, 100 + i * 50, 22 + i * 5, .2); yield 12;
    G.lit = 0; Fx.ice(C, GROUND - 90, 90, en, 6); Fx.ice(C, GROUND - 40, 70, en, 6); G.k = 0; Snd.play('ice'); yield 7;
  },
  // ── Taniec na Lodzie: arena zamarza, a ona jeździ jak na łyżwach i tnie z każdej strony ──
  *'+isvara3'(a, v, d, en) {
    const X = v.x, G = { k: 0, f: 0 }, tr = [], sky = ramp('#5a6cb8', '#404e94', '#2c3672', '#1e2454', '#141838'); let n = 0;
    Game.paint = (F, B) => { const t = Game.time; Big.clouds(B, G.k, sky, t); Big.rink(B, X, G.k, en, t); for (let i = 1; i < tr.length; i++) { const p = tr[i - 1], q = tr[i]; if (q.n) continue; const e = (t - q.t) / 90; if (e > 1) continue; B.line(p.x, p.y, q.x, q.y, en[e < .3 ? 0 : 1], e < .5 ? 2 : 1, 0, 16 - e * 14); if (q.air) F.line(p.x, p.a, q.x, q.a, en[e < .1 ? 0 : 2], 2, 0, max(0, 14 - e * 60)); } if (G.f > 0) for (let i = 0; i < 9; i++) crystal(i & 1 ? B : F, X + (i - 4) * 11, GROUND + 6, -PI / 2 + (i - 4) * .17, (74 - abs(i - 4) * 11) * G.f, 7, en); };
    let was = 0; Game.hook = () => { if (was) tr.push({ x: a.x, y: GROUND + 4 + sin(Game.time * .13) * 5, a: a.gx - 34, t: Game.time, air: a.y < -3 }); if (chance(.8)) Fx.add({ k: 'flake', x: Cam.ox + rnd(W), y: rnd(-8, 60), vx: rnd(-.4, .4), vy: rnd(.5, 1.3), life: 100, s: irnd(0, 2), c: en }); if (was && a.y > -3) Fx.ice(a.x - a.face * 6, GROUND - 1, 1, en, 2.4); };
    const sk = [P({ hx: 3, hy: -20, ln: .6, hd: -.3, fx: 7, bx: -22, by: -12, ba: 1.1, wx: 18, wy: -2, sw: -.1, ox: -15, oy: -5 }), P({ hx: 2, hy: -21, ln: .3, fx: 8, bx: -17, by: -15, ba: 1.2, wx: 12, wy: -14, sw: -1.1, ox: -16, oy: 2 }), P({ hx: 0, hy: -15, ln: .5, fx: 20, fy: -5, bx: -3, wx: 17, wy: 7, sw: .3, ox: -14, oy: 0 })];
    this.wide(a, v, 1.12, .14); a.play([[14, PLANT, 'back']]); Snd.play('gong'); yield 14; a.play([[4, MOVES.isvaraD.keys[1][1], 'in']]); yield 4; Snd.play('freeze'); Snd.play('blizzard'); Game.tween(G, { k: 1 }, 26); Game.flash('#dcecff', .5); Fx.ice(a.x, GROUND - 4, 40, en, 5); Fx.ring(a.x, GROUND, en, 240, 30, .18); v.play([[14, POSE.dizzy]]); yield 22;
    // przejazdy: coraz szybsze, co trzeci z wyskokiem i obrotem
    was = 1; for (let i = 0; i < 10; i++) {
      const s = a.x < X ? 1 : -1, jump = i % 3 === 2, m = max(8, 17 - i), x1 = clamp(X + s * (70 + (i % 3) * 16), 26, SW - 26); a.face = s; a.trail.length = 0; a.ghost = m; a.play(jump ? [[4, sk[2]], [m, P({ sp: TAU * 1, fx: 2, bx: -2, by: -2, wx: 15, wy: -4, sw: -.4, ox: -13, oy: -4 }), 'lin']] : [[3, sk[i % 2]], [m, sk[(i + 1) % 2]]], [1, m]); Game.tween(a, { x: x1 }, m, 'io'); if (jump) { Game.tween(a, { y: -46 }, m / 2); Snd.play('swing2', 'isvara'); } else Snd.play('slide'); this.chase(X, GROUND - 74, 1.2, s * .03, .2); yield floor(m / 2);
      joltAir(a, v, n++, jump); v.y = jump ? -14 : -5; Game.tween(v, { y: 0 }, 8, 'in'); Fx.add({ k: 'slash', x: X, y: v.gx - 32, a: s * (jump ? .9 : .2 - (i % 2) * .5), s: 90, w: 5, life: 14, c: en }); Fx.ice(X, v.gx - 32, 12, en, 4); Snd.play(i & 1 ? 'slice' : 'ice'); if (jump) Game.tween(a, { y: 0 }, m / 2, 'in'); yield m - floor(m / 2); a.y = 0;
    }
    // piruet i lodowy kwiat
    was = 0; a.x = clamp(X - d * 64, 26, SW - 26); a.face = d; a.trail.length = 0; v.play([[10, POSE.dizzy]]); Snd.play('charge'); this.chase(X, GROUND - 60, 1.35, 0, .14); a.play([[30, P({ sp: TAU * 0, hy: -24, fx: 2, bx: -2, wx: 4, wy: -18, sw: -1.5, ox: -4, oy: -18 })]]); for (let i = 0; i < 14; i++) { a.face = -a.face; Fx.ice(a.x, GROUND - rnd(60), 3, en, 4); if (i % 4 === 0) Snd.play('swing', 'isvara'); yield 2; } a.face = d; Snd.play('heart'); yield 5;
    a.play([[4, MOVES.H.keys[1][1], 'in']], [0, 5]); yield 4; Snd.play('spikes'); Snd.play('shatter'); Game.tween(G, { f: 1 }, 6, 'back'); Game.tween(v, { y: -30 }, 6); joltAir(a, v, 0, 1); Fx.ice(X, GROUND - 20, 70, en, 7); Game.flash('#ffffff', .8); Game.shake(18); Game.ts = .5; yield 9; Game.ts = 1; yield 8; Game.tween(v, { y: 0 }, 5, 'in'); Fx.ice(X, GROUND - 40, 90, en, 8); Snd.play('ice'); G.f = 0; yield 5;
  },
  // ── finisher 1: Lodowa Rzeźba ──
  *isvara0(a, v) {
    const d = a.face, en = a.S.en, G = { b: 0, cr: 0 }, X = v.x; if (abs(X - a.x) < 66) a.x = clamp(X - d * 74, -60, SW + 60);
    this.cam((a.x + X) / 2, GROUND - 48, 1.6); a.play([[16, P({ hx: -4, hy: -22, ln: -.25, hd: -.2, wx: -10, wy: 6, sw: 2.7, ox: -4, oy: -15 })]]); a.aura = 1; a.gcT = 1; Snd.play('charge'); yield 40;
    a.play([[8, P({ hx: 4, hy: -20, ln: .35, hd: -.1, fx: 14, wx: -10, wy: 7, sw: 2.6, ox: 17, oy: -8 }), 'in']]); yield 6; Snd.play('blizzard'); v.play([[30, P({ hx: -4, ln: -.35, hd: -.4, wx: -6, wy: -10, sw: -2.4, ox: 12, oy: -13, fx: 9, bx: -11 })]]); v.freezeCape = true; v.tint = EN.ice; Game.tween(v, { tintK: 1 }, 60, 'lin'); this.cam(X - d * 14, GROUND - 46, 1.75, 0, .06);
    Game.paint = (F, B) => { Big.block(F, B, X, GROUND, G.b, en); if (G.cr > 0) for (let i = 0; i < 9; i++) { const q = i * .7 + .3, l = 34 * G.cr; F.line(X, GROUND - 38, X + cos(q) * l * .5 + 3, GROUND - 38 + sin(q) * l * .5, WHITE); F.line(X + cos(q) * l * .5 + 3, GROUND - 38 + sin(q) * l * .5, X + cos(q + .3) * l, GROUND - 38 + sin(q + .3) * l * .95, en[0]); } };
    for (let i = 0; i < 16; i++) { breath(a); Game.shake(1.5); yield 4; } a.aura = 0; Snd.play('freeze'); Game.tween(G, { b: 1 }, 22, 'back'); yield 24; Snd.play('wall'); Fx.ice(X, GROUND - 30, 16, en, 2); a.gcT = 0;
    // cisza, podchodzi i stuka palcem
    a.play([[20, STANCE]]); yield 22; this.cam(X - d * 16, GROUND - 46, 2.05, 0, .06); a.ghost = 0; a.play([[8, P({ fx: 14, bx: -6 })], [16, P({ fx: 2, bx: -2 })], [26, P({ fx: 12, bx: -10 })]]); Game.tween(a, { x: X - d * 40 }, 26, 'io'); yield 34; Snd.play('heart');
    a.play([[16, P({ ln: .05, wx: -8, wy: 9, sw: 2.4, ox: 13, oy: -9 })], [20, P({ ln: .12, wx: -8, wy: 9, sw: 2.4, ox: 20, oy: -8 }), 'in']]); yield 20; Snd.play('ice'); Fx.star(X - d * 17, GROUND - 44, en, 14); G.cr = .35; yield 16; Snd.play('ice'); G.cr = .7; yield 12; Snd.play('ice'); G.cr = 1; yield 18;
    Game.ts = .45; this.ink(a, v, .5 * d, X, GROUND - 36); yield 9; Game.ink = null; G.b = G.cr = 0; Game.flash('#ffffff', 1); Snd.play('shatter'); Snd.play('ice'); Snd.play('boom'); Game.shake(14); v.shatter({ v: 5, vy: -1.4, c: EN.ice, hot: .2, g: .13 }); Fx.ice(X, GROUND - 34, 130, en, 7); Fx.ring(X, GROUND - 34, en, 100, 26); Fx.star(X, GROUND - 34, en, 60); yield 34; Game.ts = 1; Game.paint = null; Fx.snow(X, GROUND - 60, 50, en); yield 30;
  },
  // ── finisher 2: Pod Taflą ──
  *isvara1(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { k: 0, cr: 0, h: 0, sk: 0, hand: 0, fr: 0 }; if (abs(X - a.x) < 84) a.x = clamp(X - d * 92, -60, SW + 60);
    const water = ramp('#8cc8ff', '#2c4a9c', '#182c6c', '#0e1a48', '#080e2c');
    Game.paint = (F, B) => {
      const t = Game.time; Big.rink(B, X, G.k, en, t, 190); if (G.cr > 0) for (let i = 0; i < 11; i++) { const q = i / 11 * TAU + .2, r = 46 * G.cr, p = [X + cos(q) * r * .5, GROUND + 7 + sin(q) * r * .1], e = [X + cos(q + .15) * r, GROUND + 7 + sin(q + .15) * r * .2]; B.line(X, GROUND + 7, ...p, en[0]); B.line(...p, ...e, en[0]); }
      if (G.h > 0) { B.disc(X, GROUND + 8, 33 * G.h, en[0], 16, 11 * G.h); B.disc(X, GROUND + 8, 30 * G.h, water[3], 16, 9 * G.h); B.disc(X, GROUND + 9, 24 * G.h, water[2], 9, 6 * G.h); }
      if (G.sk > 0) for (const [y0, c, dd] of [[-G.sk * 62 + sin(t * .1) * 2, 0, 0]]) v.eachPx((x, y, p) => { const Y = GROUND + 8 + y - y0; if (Y > GROUND + 7 || Y < GROUND - 70) return; B.set(X + x * v.face, Y, p); }); // zanurza się coraz głębiej
      if (G.fr > 0) { const lid = shade(en, .62); B.disc(X, GROUND + 8, 33, lid[2], 16 * G.fr, 11); B.disc(X, GROUND + 7, 28, lid[3], 10 * G.fr, 8); for (let i = 0; i < 7; i++) B.line(X - 24 + i * 7, GROUND + 5 + (i * 5) % 8, X - 14 + i * 7, GROUND + 3 + (i * 5) % 8, en[0], 1, 0, 16 * G.fr); }
      if (G.hand > 0) for (const s of [-1, 1]) { const x = X + s * 9, y = GROUND + 8 - 0; B.disc(x, y, 4.4, water[0], 6 + 10 * G.hand, 2.8); for (let i = -2; i <= 2; i++) B.line(x + i * 1.5, y, x + i * 3, y - 4, water[0], 1, 0, 6 + 10 * G.hand); }
    };
    this.cam((a.x + X) / 2, GROUND - 46, 1.55); a.play([[16, PLANT, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 40; a.play([[5, MOVES.isvaraD.keys[1][1], 'in']]); yield 5; Snd.play('freeze'); Snd.play('blizzard'); Game.shake(8); Game.flash('#dcecff', .6); Fx.ice(a.x + d * 14, GROUND - 4, 40, en, 5); Game.tween(G, { k: 1 }, 34); a.mcT = 0; a.aura = 0; yield 34;
    this.cam(X, GROUND - 36, 1.8, 0, .08); v.play([[20, P({ ln: .5, hd: .6, wx: 6, wy: 12, sw: 1, ox: 10, oy: 10 })]]); yield 22; for (const k of [.4, .7, 1]) { G.cr = k; Snd.play('ice'); Game.shake(3); Fx.ice(X + rnd(-20, 20), GROUND, 6, en, 2.4); yield 15; } v.play([[10, P({ ln: -.1, hd: -.3, wx: -10, wy: -10, sw: -2.2, ox: 14, oy: -11 })]]); Snd.play('heart'); yield 22;
    // lód pęka
    v.scream(); v.fix = true; v.sink = true; v.build(); v.vis = false; G.sk = .001; G.h = .2; Game.tween(G, { h: 1 }, 5); G.cr = 0; Snd.play('shatter'); Snd.play('ice'); Snd.play('nest'); Game.shake(14); Fx.ice(X, GROUND + 2, 80, en, 6); for (let i = 0; i < 34; i++) Fx.add({ k: 'drop', x: X + rnd(-26, 26), y: GROUND + 4, vx: rnd(-1.6, 1.6), vy: -rnd(2, 6), g: .22, life: rnd(26, 50), s: rnd(1.4, 3), c: water }); Game.tween(G, { sk: .62 }, 16, 'out'); yield 26; Game.tween(G, { sk: .5 }, 10); yield 14; Game.tween(G, { sk: 1.2 }, 34, 'in'); for (let i = 0; i < 6; i++) { Fx.add({ k: 'bub', x: X + rnd(-14, 14), y: GROUND + 7, vy: -.4, life: 34, s: rnd(2, 4), c: water }); yield 6; } G.sk = 0;
    a.play([[24, STANCE]]); this.cam(X, GROUND - 22, 2.05, 0, .06); yield 10; Snd.play('freeze'); Game.tween(G, { fr: 1 }, 40, 'lin'); yield 46; for (let i = 0; i < 3; i++) { G.hand = 1; Snd.play('heart'); Game.shake(3 - i); Fx.ring(X, GROUND + 8, en, 22, 12, .3); yield 7; Game.tween(G, { hand: .1 }, 14); yield 15; } G.hand = 0; Fx.snow(X, GROUND - 40, 30, en); yield 46; v.sink = false; a.gcT = 0; Game.paint = null;
  },
  // ── finisher 3: Kula Śnieżna ──
  *isvara2(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { r: 0, s: 1, x: X, y: GROUND - 36, big: 0, sh: 0, on: 1, a: 0, eye: 0, cr: 0 }, sn = Array.from({ length: 70 }, (_, i) => ({ q: i * 2.4, r: .15 + (i * 13 % 80) / 100, v: .5 + (i % 5) * .2 })); let storm = 0, st = 0; this.apart(a, v, 84);
    // kula o promieniu r z rywalem w środku
    const globe = (F, x, y, r, big) => {
      const t = Game.time, c = shade(en, big ? .75 : .95), k = r / 40; F.disc(x, y, r + 1.5, c[4]); F.disc(x, y, r, col('#16245a')); F.disc(x, y + r * .1, r * .86, col('#22367c'), 8); F.disc(x, y + r * .82, r * .56, c[1], 16, r * .17); F.disc(x, y + r * .8, r * .5, c[0], 9, r * .1);
      if (v.buf) mini(F, v, x + sin(t * .9) * G.sh * 5 * k, y + r * .78 - abs(sin(t * .7)) * G.sh * 9 * k, k * .92, v.face, p => dark(p, .8), 16, (X2, Y2) => hypot(X2 - x, Y2 - y) < r - 1); for (const s of sn) { const q = s.q + st * s.v, X2 = storm > .02 ? cos(q) * s.r : sin(s.q * 3) * s.r, Y2 = storm > .02 ? sin(q * 1.3 + s.q) * s.r * .9 : ((s.r * 2 + t * .006 * s.v) % 1.6) - .85; if (hypot(X2, Y2) > .9) continue; const w = big ? 2 : 1; F.rect(x + X2 * r, y + Y2 * r, w, w, WHITE); }
      F.ring(x, y, r, c[1], r, 0, 0, big ? 2 : 1); for (let i = 0; i < 9; i++) { const q = PI * 1.06 + i * .06; F.disc(x + cos(q) * r * .82, y + sin(q) * r * .82, max(.6, r * .045), WHITE); } F.disc(x + r * .5, y + r * .48, r * .06, c[0]);
      if (r > 8) { F.poly([[x - r * .72, y + r * .8], [x + r * .72, y + r * .8], [x + r * .86, y + r * 1.16], [x - r * .86, y + r * 1.16]], c[4]); F.poly([[x - r * .68, y + r * .83], [x + r * .68, y + r * .83], [x + r * .8, y + r * 1.12], [x - r * .8, y + r * 1.12]], c[3]); F.line(x - r * .66, y + r * .88, x + r * .66, y + r * .88, c[1], max(1, floor(r / 20))); }
      if (G.cr > 0) for (let i = 0; i < 8; i++) { const q = i * .8, m = [x + cos(q) * r * .45 * G.cr, y + sin(q) * r * .5 * G.cr]; F.line(x, y, ...m, WHITE); F.line(...m, x + cos(q + .3) * r * G.cr, y + sin(q + .3) * r * G.cr, WHITE); }
    };
    Game.paint = (F, B) => {
      const t = Game.time; st += storm * .16; if (G.big > 0) { // zbliżenie: olbrzymia Isvara zagląda do kuli
        const cx = Cam.ox + W / 2; B.px.fill(0); F.rect(Cam.ox, 0, W, H, col('#070a1e')); for (let i = 0; i < 40; i++) F.set(Cam.ox + (i * 97 + t * .3) % W, (i * 53 + t * .5) % H, en[3]); helmet(F, a, cx + d * (G.eye - 1) * 60 - d * 74, 92, 8, 0, p => { const c = [p & 255, p >> 8 & 255, p >> 16 & 255]; return (255 << 24 | c[2] * .4 << 16 | c[1] * .32 << 8 | c[0] * .27) >>> 0; }); globe(F, cx + d * 40 + sin(t * 1.1) * G.sh * 9, 102 + cos(t * .8) * G.sh * 5, 72, 1); return;
      }
      if (G.on && G.r > 1) globe(F, G.x, G.y, G.r, 0);
    };
    Game.hook = () => { if (G.hold) { const h = a.wp(a.J.hB); G.x = h[0] + d * 2 + sin(Game.time * 1.2) * G.sh * 3; G.y = h[1] - G.r * 1.1; } };
    this.cam((a.x + X) / 2, GROUND - 48, 1.55); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 38; a.play([[7, P({ hx: 2, ln: .1, wx: -8, wy: 8, sw: 2.5, ox: 18, oy: -9 }), 'in']]); yield 7; a.mcT = 0; Snd.play('freeze'); Snd.play('blizzard'); v.fix = true; Fx.snow(X, GROUND - 50, 40, en); v.play([[10, SCARED]]); yield 12;
    // szkło zamyka się wokół rywala i razem z nim maleje
    v.build(); v.vis = false; Game.tween(G, { r: 42 }, 18, 'back'); Snd.play('wall'); Game.flash('#dcecff', .5); this.cam(X, GROUND - 48, 1.6, 0, .1); yield 24; v.scream(); for (let i = 0; i < 3; i++) { v.pose = { ...(i & 1 ? P({ hd: -.2, ln: .2, wx: 14, wy: -6, sw: -1.4, sl: .6, ox: 9, oy: -14 }) : P({ hd: -.4, wx: 8, wy: -13, sw: -1.5, sl: .6, ox: 14, oy: -7 })) }; v.J = solve(v.pose); v.build(); Snd.play('block'); Fx.star(X + (i & 1 ? 20 : -20), GROUND - 50, en, 14); Game.shake(3); yield 13; }
    Snd.play('teleport'); Snd.play('ice'); Fx.ring(X, GROUND - 36, en, 80, 20); Game.tween(G, { r: 9 }, 26, 'io'); Game.tween(G, { y: GROUND - 10 }, 26, 'in'); yield 28; Snd.play('land'); yield 14; this.cam((a.x + X) / 2, GROUND - 50, 1.6, 0, .09); const h = a.wp(a.J.hB); Game.tween(G, { x: h[0] + d * 2, y: h[1] - 10 }, 34, 'io'); Snd.play('frost'); yield 35; G.hold = 1; a.play([[18, P({ ln: .08, hd: .3, wx: -8, wy: 9, sw: 2.5, ox: 14, oy: -3 }), 'io']]); a.aura = 0; yield 28;
    // zagląda, potrząsa, zagląda jeszcze raz
    G.big = 1; this.cam(a.x + d * 14, GROUND - 80, 1.02, 0, .4); Cam.z = 1.02; Cam.y = 108; Game.flash('#ffffff', .35); Game.tween(G, { eye: 1 }, 40, 'io'); Snd.play('soul'); yield 52; storm = 1; Game.tween(G, { sh: 1 }, 6); for (let i = 0; i < 7; i++) { Snd.play(i & 1 ? 'block' : 'ice'); if (i % 3 === 0) Snd.play('blizzard'); Game.shake(7); v.pose = { ...(i & 1 ? POSE.air : P({ sp: .5 }, POSE.air)) }; v.J = solve(v.pose); v.build(); yield 8; } Game.tween(G, { sh: 0 }, 10); v.pose = { ...POSE.dizzy }; v.J = solve(v.pose); v.build(); yield 16; for (let i = 0; i < 10; i++) { storm *= .8; yield 4; } storm = 0; Snd.play('heart'); yield 40;
    // nudzi ją: upuszcza
    G.big = 0; Game.flash('#ffffff', .3); this.cam(a.x + d * 14, GROUND - 48, 1.7, 0, .5); Cam.z = 1.6; a.play([[16, P({ ln: 0, hd: -.15, wx: -8, wy: 9, sw: 2.5, ox: 19, oy: -4 }), 'io']]); yield 34; G.hold = 0; a.play([[8, P({ ln: -.05, hd: -.2, wx: -8, wy: 9, sw: 2.5, ox: 17, oy: -9 })]]); Game.ts = .35; Game.tween(G, { y: GROUND - 9 }, 13, 'in'); yield 12; Game.ts = 1; const gx = G.x; v.x = gx + d * 4; v.y = 0; v.pose = { ...SCARED }; v.J = solve(v.pose); v.tint = EN.ice; v.tintK = 1; v.vis = true; v.build(); this.ink(a, v, -.35 * d, gx, GROUND - 20); yield 18; Game.ink = null;
    // z małej kuli wydostaje się cała zima
    G.on = 0; Game.ts = .45; Game.flash('#ffffff', 1); Snd.play('shatter'); Snd.play('ice'); Snd.play('boom'); Snd.play('blizzard'); Game.shake(28); v.shatter({ v: 6, vx: d * 1.2, vy: -1.8, c: EN.ice, hot: .25, g: .13 }); Fx.ice(gx, GROUND - 10, 170, en, 10); Fx.star(gx, GROUND - 14, en, 70); Fx.crack(gx, en, 120); for (let i = 0; i < 3; i++) Fx.ring(gx, GROUND - 8, en, 90 + i * 60, 24 + i * 6, i ? .25 : 1); Fx.snow(gx, GROUND - 60, 80, en); this.cam(gx, GROUND - 60, 1.3, 0, .2); yield 24; Game.ts = 1; a.play([[20, STANCE, 'io']]); for (let i = 0; i < 6; i++) { Fx.snow(gx + rnd(-70, 70), 50, 10, en); yield 8; } a.gcT = 0; Game.paint = Game.hook = null;
  },
  // ── finisher 4: Zimowy Walc ──
  *isvara3(a, v) {
    const d = a.face, en = a.S.en, M = (a.x + v.x) / 2, G = { k: 0, f: 0, th: d > 0 ? PI : 0, r: 34, m: 0 }, sky = ramp('#5a6cb8', '#404e94', '#2c3672', '#1e2454', '#141838'); let on = 0, w = 0, prev = 1; const tr = [];
    // płatek śniegu na całe niebo, rośnie z każdym obrotem
    const flake = (L, x, y, r, c, rot) => { for (let i = 0; i < 6; i++) { const q = rot + i * PI / 3, p = (u, s) => at([x, y], q, u * r, s * r); L.line(...p(0, 0), ...p(1, 0), c, 2); for (const u of [.35, .6, .82]) for (const s of [-1, 1]) L.line(...p(u, 0), ...p(u + .16, s * .17), c); } for (let i = 0; i < 6; i++) L.line(...at([x, y], rot + i * PI / 3, r * .3, 0), ...at([x, y], rot + (i + 1) * PI / 3, r * .3, 0), c); };
    Game.paint = (F, B) => { const t = Game.time; Big.clouds(B, G.k, sky, t); if (G.f > 0) flake(B, M, GROUND - 96, 66 * G.f, en[2], t * .006); Big.rink(B, M, G.k, en, t); for (let i = 1; i < tr.length; i++) { const e = (t - tr[i].t) / 160; if (e < 1) B.line(tr[i - 1].x, tr[i - 1].y, tr[i].x, tr[i].y, en[e < .4 ? 0 : 1], 1, 0, 14 - e * 12); } };
    Game.hook = () => {
      if (chance(.7)) Fx.add({ k: 'flake', x: Cam.ox + rnd(W), y: rnd(0, 50), vx: rnd(-.4, .4), vy: rnd(.5, 1.2), life: 120, s: irnd(0, 2), c: en }); if (!on) return;
      G.th += w * Game.ts; const c = cos(G.th), s = sin(G.th); a.x = M + c * G.r; v.x = M - c * G.r; a.y = -abs(s) * 3; v.y = -abs(s) * 3; if (abs(c) > .12) { a.face = c > 0 ? -1 : 1; v.face = -a.face; } if (on < 2) tr.push({ x: M + c * G.r, y: GROUND + 8 + s * 6, t: Game.time }); if (sign(c) !== prev) { prev = sign(c); Fx.ice(M, GROUND - 2, 8, en, 3); Snd.play('slide'); }
    };
    this.cam(M, GROUND - 50, 1.5); a.play([[16, PLANT, 'back']]); a.aura = 1; a.gcT = 1; Snd.play('charge'); yield 34; a.play([[5, MOVES.isvaraD.keys[1][1], 'in']]); yield 5; Snd.play('freeze'); Game.flash('#dcecff', .5); Game.tween(G, { k: 1 }, 30); Fx.ring(a.x, GROUND, en, 240, 30, .18); this.cam(M, GROUND - 70, 1.25, 0, .08); v.play([[14, POSE.dizzy]]); yield 34;
    // zaproszenie: ukłon i podana dłoń
    a.gcT = 0; a.fix = v.fix = true; a.play([[16, P({ hx: -2, hy: -19, ln: .4, hd: .3, fx: 12, bx: -12, wx: -9, wy: 6, sw: 2.5, ox: 18, oy: 2 }), 'io']]); yield 34; Snd.play('heart'); const HA = P({ hx: 1, hy: -23, ln: -.05, hd: -.12, fx: 6, bx: -8, by: -2, ba: .4, wx: -9, wy: 8, sw: 2.4, ox: 18, oy: -3 }), HV = P({ hx: 0, hy: -22, ln: .02, hd: .1, fx: 6, bx: -8, wx: 3, wy: 14, sw: 1.7, ox: 18, oy: -3 }); a.play([[16, HA, 'io']]); v.play([[16, HV, 'io']]); const c0 = d > 0 ? -1 : 1; Game.tween(a, { x: M + c0 * 22 }, 18, 'io'); Game.tween(v, { x: M - c0 * 22 }, 18, 'io'); yield 20; v.tint = EN.ice; v.tintK = 0; G.r = 22; prev = c0; on = 1;
    // trzy czwarte: raz, dwa, trzy; z każdym obrotem więcej szronu
    const mel = [[69, 76, 76], [72, 76, 76], [71, 74, 74], [68, 74, 74], [69, 72, 72], [76, 81, 81], [80, 83, 83], [81, 84, 88]], bass = [45, 45, 40, 40, 45, 41, 40, 45]; v.freezeCape = false;
    for (let i = 0; i < 8; i++) { w = .055 + i * .011; Game.tween(v, { tintK: (i + 1) / 8 }, 24, 'lin'); Game.tween(G, { f: (i + 1) / 8 }, 24, 'io'); const n = max(9, 14 - floor(i * .7)); for (let j = 0; j < 3; j++) { note(mel[i][j], j ? .1 : .2, .7, 'sine'); note(j ? bass[i] + 24 + (j > 1 ? 3 : 0) : bass[i], j ? .05 : .16, .5); a.play([[n, P({ ...HA, hy: j ? -24 : -20, ln: -.05 + (j - 1) * .05 })]]); v.play([[n, P({ ...HV, hy: j ? -23 : -20, ln: .02 - (j - 1) * .04 * (1 - i / 8) })]]); if (i > 3) Fx.snow(v.x, v.gx - 40, 2, en); yield n; } Snd.play(i > 5 ? 'ice' : 'frost'); Fx.ice(v.x, GROUND - 30, 4 + i, en, 2); }
    // ostatni obrót i ukłon
    w = .2; yield 26; on = 0; v.freezeCape = true; a.y = v.y = 0; a.face = d; v.face = -d; Game.tween(a, { x: M - d * 46 }, 22, 'out'); Game.tween(v, { x: M + d * 26 }, 14, 'out'); a.play([[22, P({ sp: 0, hy: -23, wx: -11, wy: -3, sw: 2.9, ox: 17, oy: -9 }), 'out']]); v.play([[10, HV]]); Snd.play('freeze'); Fx.ice(M + d * 26, GROUND - 30, 24, en, 3); note(81, .16, 1.6, 'sine'); yield 40; this.cam(M, GROUND - 52, 1.6, 0, .07); Snd.play('heart'); yield 30;
    a.play([[30, P({ hx: -4, hy: -15, ln: .6, hd: .45, fx: 14, bx: -14, wx: -12, wy: 1, sw: 2.9, ox: -6, oy: 10 }), 'io']]); yield 44; Snd.play('ice'); Fx.star(v.x - d * 6, GROUND - 46, en, 12); yield 20; Snd.play('ice'); Snd.play('tick2'); yield 14;
    this.ink(a, v, .6 * d, v.x, GROUND - 38); yield 18; Game.ink = null; Game.ts = .45; Game.flash('#ffffff', 1); Snd.play('shatter'); Snd.play('ice'); Snd.play('boom'); Snd.play('gong'); Game.shake(26); const vx = v.x; v.shatter({ v: 4.6, vy: -1.8, c: EN.ice, hot: .3, g: .02, drag: .95, life: 1.3 }); for (let i = 0; i < 6; i++) for (let j = 1; j < 14; j++) { const q = i * PI / 3 + .2, u = j * .75; Fx.add({ k: j & 1 ? 'shard' : 'flake', x: vx, y: GROUND - 38, vx: cos(q) * u, vy: sin(q) * u, drag: .94, life: rnd(50, 90), s: 3, a: q, w: .04, c: en }); } Fx.star(vx, GROUND - 38, en, 70); for (let i = 0; i < 2; i++) Fx.ring(vx, GROUND - 38, en, 120 + i * 70, 28 + i * 7); Fx.crack(vx, en, 100); Fx.snow(vx, GROUND - 60, 120, en); this.cam(M, GROUND - 74, 1.2, 0, .16); Game.tween(G, { f: 1.5 }, 30, 'out'); yield 26; Game.ts = 1; Game.tween(G, { f: 0, k: 0 }, 50, 'in'); a.play([[34, STANCE, 'io']]); for (let i = 0; i < 6; i++) { Fx.snow(vx + rnd(-90, 90), 50, 12, en); yield 9; } a.aura = 0; a.fix = false; v.freezeCape = false; Game.paint = Game.hook = null;
  }
});
