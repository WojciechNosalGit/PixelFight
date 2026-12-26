'use strict';
// ───────── ZHAIRA, Jadowa Żmija: cała postać w jednym pliku ─────────
// ── wygląd ──
HELM.zhaira = { ox: 11, oy: 18, map: [
    '.........MMMMMMM........', '.......MMLLWWLLLMMM.....', '......MLLWWLLLLLLLLMM...', '.....MLLWLLLLLLKeLLLLM..', '....MLLLLLLLLLLKKLLLLLM.', '...MLLMMMMMMMMMMMMMMHWH.', '..MLLMDDDDDDDKKKKKKKH.H.', '.MLLMDGGDDGGDKKKKKKKK...', '.MLMDDDDGGDDDKKeeKKeeK..', 'MLLMDGGDDDGGDKKKeKKKeK..', 'MLMDDDDGGDDDDKKKKKKKKK..', 'MLMDGGDDDGGDDccCCCCCCC..',
    'MLMDDDDGGDDDDcCCCCCCC...', 'MLLMDGGDDGGDDccCcCcC....', '.MLMDDDGGDDD.ccCCCc.....', '.MLLMDGDDGD...cccc......', '..MLMMDGGD..............', '..MLLMMDD...............', '...MLLMM................', '....MMM.................'] };
STYLES.zhaira = [
  mkStyle('zhaira', ramp('#a4c88c', '#48684c', '#2a4238', '#1a2c2a', '#0e1a1c'), ramp('#f8ffb0', '#cbe844', '#86b22a', '#4c7422', '#28441e'), ramp('#fff0a8', '#f2c040', '#b87c24', '#70441e', '#402820'), col('#fff04a'), EN.venom, col('#081012'), ramp('#c8f060', '#70aa38', '#44782e', '#294e2a', '#162e22')),
  mkStyle('zhaira', ramp('#dca8c8', '#7c5078', '#503456', '#34223e', '#1e1428'), ramp('#ffc8f0', '#ec6ac8', '#a83294', '#641e64', '#361240'), ramp('#e8fff4', '#8ce0c0', '#4c9c8c', '#2c5c60', '#1c3440'), col('#fff07a'), ramp('#fff2ff', '#ffaaf4', '#e04cd0', '#8c248c', '#421650'), col('#140a18'), ramp('#ffc078', '#c8683c', '#8c4030', '#58282a', '#30161e'))];
for (const s of STYLES.zhaira) ['W', 'L', 'M', 'D'].forEach((k, i) => { s.pal[k] = s.cape[i]; }); // kaptur ma kolor łusek
LOOK.zhaira = {
  sl: .74, sr: 4, bare: 1,
  cape(L, J, S, o) { // dwa pasy łusek jak wężowe ogony
    const p = o.cape, C = S.cape; for (const [dy, w, k] of [[6, 2.2, 1], [0, 3, 0]]) { const q = p.map((c, i) => [c[0] + (k ? i * .8 : 0), c[1] + dy + sin(o.t * .1 - i * .8 + k) * (1 + i * .35)]); for (let i = 1; i < q.length; i++) L.limb(...q[i - 1], ...q[i], w * (1.5 - i * .13), w * (1.4 - i * .14), C); L.end(); for (let i = 1; i < q.length - 1; i++) L.line(q[i][0], q[i][1] - 2, q[i][0] + 1, q[i][1] + 2, S.trim[i & 1 ? 1 : 2]); L.end(); }
  },
  off(L, S, J, o) { fang(L, S, J.hB, atan2(J.hB[1] - J.elB[1], J.hB[0] - J.elB[0]) + .35, 25, o.hot, -1); },
  chest(L, S, h) { const A = S.arm, T = S.trim; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const u = -6 + i * 3 + (j & 1) * 1.5, v = -14 + j * 3; L.line(...h(u, v), ...h(u + 1.4, v + 1.6), A[3]); L.set(...h(u + 1.4, v), A[1]); } L.poly([h(4, -16), h(8.6, -14), h(6, -4), h(3, -4)], S.cloth[2]); for (const v of [-13, -10, -7]) L.line(...h(4, v), ...h(8, v), S.cloth[0]); L.line(...h(-6, -16), ...h(3, -5), T[1], 2); },
  skirt(L, J, S, o, h) { // krótka spódnica z łusek i jedna długa szarfa
    const C = S.cape, T = S.trim, w = sin(o.t * .08) * 1.5 + o.sway, tb = (u, v) => at(h(-3, 0), J.sp, u, v); L.poly([tb(-4, -1), tb(3, -1), tb(1 + w, 14), tb(-4 + w * 1.4, 21), tb(-7 + w, 13)], S.cloth[2]); L.line(...tb(0, 0), ...tb(-3 + w * 1.4, 20), S.cloth[1], 2); L.end();
    for (const [q, k] of [[J.knB, 1], [J.knF, 0]]) { const p = h(k ? -3 : 3, 0), a = atan2(q[1] - p[1], q[0] - p[0]); for (let i = 0; i < 2; i++) { const m = (u, v) => at(p, a, u + i * 4.5, v); L.poly([m(-1, -5.6), m(5, -6), m(8, -3), m(6, 0), m(8, 3), m(5, 6), m(-1, 5.6)], C[(i ? 1 : 2) + k]); L.line(...m(5, -6), ...m(8, -3), T[1 + k]); L.line(...m(6, 0), ...m(8, 3), T[1 + k]); } L.end(); }
  },
  shoulder(L, S, s, a) { const C = S.cape, T = S.trim; L.poly([at(s, a, -5, 1), at(s, a, -9, -6), at(s, a, -2, -4), at(s, a, 3, -5), at(s, a, 5, 2)], C[1]); L.line(...at(s, a, -8, -5), ...at(s, a, 4, 2), T[1]); L.set(...at(s, a, 1, -1), S.cloth[0]); }
};
// zakrzywione ostrze jak wężowy kieł; f = strona, w którą się wygina
function fang(L, S, h, a, l, hot, f) {
  const q = (u, v) => at(h, a, u, v * f), C = hot ? S.en : null, k = l / 34, m = [[5, -2.4], [14, -4.4], [24, -3.4], [32, 1], [37, 8], [30, 5.4], [22, 2.4], [13, 1.6], [5, 2.2]].map(([u, v]) => q(5 + (u - 5) * k, v * (.6 + .4 * k)));
  L.poly(m, C ? C[1] : col('#a8c0b0')); L.poly([m[0], m[1], m[2], m[3], m[4], q(5 + 22 * k, 0), q(5 + 9 * k, -1)], C ? C[0] : col('#eefbe4')); L.line(...m[4], ...m[6], C ? C[2] : S.cloth[1]); L.end(C ? C[3] : L.out);
  L.line(...q(-6, 0), ...q(4, 0), S.cape[3], 3); L.line(...q(4, -4), ...q(5, 4), S.trim[1], 2); L.ball(...q(-7, 0), 1.8, S.trim); L.end();
}
WEAPON.zhaira = (L, S, J, hot) => fang(L, S, J.hF, J.sw, 34 * max(.4, J.sl), hot, J.flip ? 1 : -1);

// ── dźwięki i głos ──
Object.assign(SOUNDS, { venom: [['magia/jad', .55]], spit: [['magia/plucie-jadem', .6]], lash: [['magia/atak-zmii', .6]], nest: [['magia/gniazdo', .65]], skin: [['magia/zrzucona-skora', .6]], hiss: [['magia/syk-weza', .65]] }); heroSounds('zhaira');
VOX.zhaira = { f: 190, k: 1.18, rough: .25, br: 1, det: 1.01, vib: 11 };
CRY.zhaira = { atk: [[['i', 'a', .13, 1.3, 1]], [['y', 'e', .12, 1.4, 1.1]]], hurt: [[['i', 'u', .13, 1.4, .9]], [['e', 'y', .14, 1.3, .9]]], ult: [[['i', 'i', .35, 1.1, 1.5], ['i', 'a', .5, 1.6, 1.1]]], ko: [[['i', 'o', .9, 1.8, .7]]], win: [[['i', 'e', .16, 1.3, 1.1], ['i', 'e', .16, 1.4, 1.2], ['i', 'a', .4, 1.4, .8]]] };

// ── postać i ruchy ──
CHARS.zhaira = {
  name: 'ZHAIRA', title: 'JADOWA ŻMIJA', el: 'venom', snd: 'venom', stat: [1, 5, 3], spd: 1.18, pw: .94, ult: ['STO UKĄSZEŃ', 'MATKA WĘŻY', 'SPLOT'], fin: ['KAMIENNY WZROK', 'JAMA WĘŻY', 'WYLINKA', 'POCAŁUNEK ŻMII'],
  burst(x, y, n, sp) { Fx.venom(x, y, n * 1.3, this.en || EN.venom, sp); },
  emit(f, dt) { const t = f.wp(f.J.tip), b = f.wp(f.J.base), k = rnd(.2, .9), x = lerp(b[0], t[0], k), y = lerp(b[1], t[1], k); if (chance(.35 * dt)) Fx.add({ k: 'drop', x, y, vx: rnd(-.4, .4), vy: rnd(-.6, .3), g: .16, life: rnd(16, 32), s: rnd(1.2, 2.4), c: f.S.en }); if (chance(.2 * dt)) Fx.add({ k: 'smoke', x, y, vy: -.3, life: 22, s: 3, c: f.S.en }); if (f.aura && chance(.6 * dt)) Fx.add({ k: 'bub', x: f.x + rnd(-28, 28), y: GROUND - rnd(8), vy: -rnd(.6, 1.8), life: rnd(24, 44), s: rnd(2, 4), c: f.S.en }); },
  back(f, o, d, mine) { return d < 80 && !mine('skin') ? .09 : 0; },
  after(f) { const x = f.x + f.face * 40; Fx.venom(x, GROUND - 20, 60, f.S.en, 6); Fx.ring(x, GROUND, f.S.en, 110, 24, .22); }
};
ROSTER.push('zhaira');
// prędkość pchnięcia: do 87 pikseli, ale zatrzymuje się tuż przed rywalem, żeby drugie nie poszło w pustkę
const lungeTo = f => { const D = (f.opp.x - f.x) * f.face; return D > 0 ? clamp((D - 32) / 7, 2, 12.5) : 12.5; };
const COIL = P({ hx: -5, hy: -15, ln: .45, hd: -.25, fx: 9, bx: -15, wx: -7, wy: 3, sw: 2.9, ox: 11, oy: -3 }), STING = P({ hx: 9, hy: -16, ln: .75, hd: -.4, fx: 20, bx: -17, wx: 20, wy: -1, sw: .02, ox: -11, oy: 0 }), STING2 = P({ hx: 10, hy: -15, ln: .8, hd: -.45, fx: 21, bx: -18, wx: -6, wy: 5, sw: 2.8, ox: 20, oy: -1 });
Object.assign(MOVES, {
  // Plucie Jadem
  zhairaS: { dur: 28, sp: 1, keys: [[7, P({ hx: -3, ln: -.25, hd: -.3, wx: -8, wy: 5, sw: 2.6, ox: -6, oy: 4 })], [11, P({ hx: 4, hy: -19, ln: .45, hd: .1, fx: 15, wx: -9, wy: 6, sw: 2.7, ox: -11, oy: 3 }), 'in'], [18, P({ hx: 4, hy: -19, ln: .4, hd: .05, fx: 15, wx: -9, wy: 6, sw: 2.7, ox: -11, oy: 3 })], [28, STANCE]],
    ev: [[10, f => { const x = f.x + f.face * 16, y = f.gx - 46; Game.shots.push({ k: 'spit', own: f, x, y, vx: f.face * 8, vy: .5, t: 0, r: 9, hit: { dmg: 5, st: 25, kb: 2.6, el: 1, gd: 10, ven: 1 } }); Fx.venom(x, y, 9, f.S.en, 2.4); Snd.play('spit'); }]] },
  // Atak Żmii: dwa pchnięcia, jedno za drugim
  zhairaF: { dur: 44, sp: 1, keys: [[8, COIL], [12, STING, 'in'], [17, STING], [21, STING2, 'in'], [30, STING2], [44, STANCE]], trail: [10, 16], stab: [10, 26],
    ev: [[8, f => { f.rush(lungeTo(f), 7); Snd.play('lash'); }], [18, f => { f.rush(lungeTo(f), 7); Snd.play('swing', 'zhaira'); }]], hits: [{ s: 10, e: 16, x: [-10, 54], y: [-58, -8], dmg: 4, st: 30, kb: 1.2, el: 1, gd: 10, ven: 1 }, { s: 20, e: 27, x: [-10, 56], y: [-58, -8], dmg: 7, st: 32, kb: 4, vy: -4.6, kd: 1, big: 1, el: 1, gd: 12, ven: 1 }] },
  // Gniazdo
  zhairaD: { dur: 42, sp: 1, keys: [[9, P({ hy: -24, ln: -.1, wx: 7, wy: -15, sw: -1.4, ox: 10, oy: -14 })], [14, P({ hy: -12, ln: .55, wx: 12, wy: 10, sw: 1.2, ox: 15, oy: 9 }, CR), 'in'], [28, P({ hy: -12, ln: .55, wx: 12, wy: 10, sw: 1.2, ox: 15, oy: 9 }, CR)], [42, STANCE]],
    ev: [[14, f => { const x = clamp(f.x + f.face * clamp(abs(f.opp.x - f.x), 40, 150), 34, SW - 34); Game.zones = Game.zones.filter(z => !(z.k === 'nest' && z.own === f)); Game.zones.push({ k: 'nest', own: f, x, w: 60, hh: 26, act: 8, t: 0, delay: 14, dur: 200, hit: { dmg: 5, st: 26, kb: .6, el: 1, gd: 12, ven: 1 } }); Fx.venom(f.x + f.face * 18, GROUND - 6, 12, f.S.en); }]] },
  // Spadający Kieł: bounce = po trafieniu odbija się od rywala i wraca w powietrze
  zhairaA: { dur: 80, sp: 1, air: 1, plunge: 1, dive: 1, keys: [[8, P({ ln: .3, hd: -.2, wx: -4, wy: -13, sw: -2.4, ox: 5, oy: -14, fx: 5, fy: -11, bx: -4, by: -10 }, AIR)], [12, P({ ln: .95, hd: -.5, wx: 15, wy: 9, sw: .85, ox: 14, oy: 5, fx: -2, fy: -10, bx: -13, by: -14, ba: 1 }, AIR), 'in'], [80, P({ ln: .95, hd: -.5, wx: 15, wy: 9, sw: .85, ox: 14, oy: 5, fx: -2, fy: -10, bx: -13, by: -14, ba: 1 }, AIR)]], trail: [8, 80], ev: [[9, () => Snd.play('lash')]], hits: [{ s: 9, e: 80, x: [-10, 42], y: [-50, 22], dmg: 8, st: 30, kb: 2.4, vy: -4.4, kd: 1, big: 1, el: 1, gd: 16, ven: 1, bounce: 1 }] },
  // Zrzucona Skóra
  zhairaB: { dur: 32, sp: 1, keys: [[4, COIL], [9, P({ hx: -4, hy: -24, ln: -.3, hd: .2, fx: 9, fy: -7, bx: -10, by: -4, wx: 9, wy: -6, sw: -1, ox: 13, oy: -6 }), 'in'], [20, POSE.bdash], [32, STANCE]],
    ev: [[4, f => { f.build(); Game.zones = Game.zones.filter(z => !(z.k === 'skin' && z.own === f)); Game.zones.push({ k: 'skin', own: f, x: f.x, face: f.face, px: f.buf.px.slice(), t: 0, delay: 8, dur: 150, hit: null }); Fx.venom(f.x, GROUND - 30, 14, f.S.en, 2.4); Snd.play('skin'); f.vy = -3.6; f.y = -.1; f.vx = -f.face * 6; f.ghost = 14; f.inv = 8; }]] },
  // Sto Ukąszeń
  zhairaU: { ...MOVES.vaelisU, keys: [[3, COIL], [7, STING, 'in'], [28, STING], [46, STANCE]], ev: [[3, f => { f.rush(20, 17); Snd.play('hiss'); Fx.venom(f.x, GROUND - 30, 24, f.S.en); }]], hits: [{ ...MOVES.vaelisU.hits[0], dmg: 28 }] }
});
bigUlts('zhaira');

SHOT.spit = {
  tick(s, dt, en) { if (chance(.8 * dt)) Fx.add({ k: 'drop', x: s.x - s.vx, y: s.y + rnd(-3, 3), vx: s.vx * .2, vy: rnd(-.6, .4), g: .14, life: 22, s: rnd(1.2, 2.6), c: en }); if (s.t > 17) { s.dead = 1; Fx.venom(s.x, s.y, 10, en, 2.4); } },
  draw(F, B, s, c) { const d = sign(s.vx), w = sin(s.t * .9) * 1.4; for (const [g, k] of [[1.6, 3], [0, 2]]) F.poly([[s.x + d * (11 + g), s.y], [s.x + d * 4, s.y - 7 - g + w], [s.x - d * 8, s.y - 5 - g], [s.x - d * (22 + g), s.y - w], [s.x - d * 8, s.y + 5 + g], [s.x + d * 4, s.y + 7 + g - w]], c[k]); F.disc(s.x + d * 3, s.y, 4.6, c[1]); F.disc(s.x + d * 4, s.y - 1.5, 2, c[0]); F.disc(s.x - d * 25, s.y + w * 2, 2, c[2]); },
  hit(s, en) { Fx.venom(s.x, s.y, 26, en, 4); }
};
ZONE.nest = {
  go(z, en) { Fx.venom(z.x, GROUND - 4, 26, en, 3.6); Fx.ring(z.x, GROUND, en, 44, 18, .25); Snd.play('nest'); },
  tick(z, dt, en) {
    const o = z.own.opp; if (chance(.16 * dt)) Fx.add({ k: 'bub', x: z.x + rnd(-24, 24), y: GROUND + rnd(0, 7), vy: -rnd(.2, .7), life: rnd(20, 40), s: rnd(1.5, 3.6), c: en });
    if (z.t > z.delay + 10 && !Game.cine && Game.phase === 'fight' && o.vis && !o.dead && !(o.inv > 0) && o.y > -4 && abs(o.x - z.x) < 32 && ['move', 'crouch', 'dash', 'attack', 'hit'].includes(o.st)) { if (!(o.pois > 0)) Fx.say(o.x, o.gx - 76, 'TRUCIZNA', EN.venom); o.pois = max(o.pois, 200); }
  },
  draw(F, B, z, c, p) { // kałuża i kilka węży w środku
    const t = Game.time, k = min(1, p * 12) * (p > .9 ? (1 - p) * 10 : 1), r = 32 * k; if (r < 2) return; B.disc(z.x, GROUND + 5, r + 2, c[4], 16, 8 * k); B.disc(z.x, GROUND + 5, r, c[3], 16, 6.6 * k); B.disc(z.x - 4, GROUND + 4, r * .7, c[2], 13, 4 * k); B.disc(z.x - 9, GROUND + 3, r * .28, c[1], 16, 1.8);
    for (let i = 0; i < 4; i++) { const x = z.x - 20 + i * 13, h = (13 + (i * 5) % 9 + sin(t * .09 + i * 2) * 4) * k, w = u => sin(t * .12 + i * 1.7 + u * 3) * 3.4 * u, L = i & 1 ? F : B; for (let j = 0; j < h; j++) { const u = j / h; L.disc(x + w(u), GROUND + 5 - j, 2.6 - u, z.own.S.cape[u > .6 ? 0 : 1 + (j >> 1 & 1)]); } const X = x + w(1), Y = GROUND + 5 - h, q = z.own.opp.x > x ? 1 : -1; L.disc(X + q, Y, 3, z.own.S.cape[0], 16, 2.2); L.set(X + q * 2, Y - 1, c[0]); if (floor(t / 7 + i) % 3 === 0) L.line(X + q * 4, Y, X + q * 7, Y + 1, col('#ff5a6a')); }
  }
};
// pusta skóra: uderzona albo dotknięta pęka i zatruwa
ZONE.skin = {
  go() { },
  tick(z, dt, en) {
    if (z.done || Game.cine) return; const f = z.own, o = f.opp, b = { x: z.x - 13, y: GROUND - 58, w: 26, h: 58 }, at_ = o.st === 'attack' && o.mv.hits && o.mv.hits.some(h => o.t >= h.s && o.t < h.e && hit(o.box(h), b)); if (z.t > z.delay + z.dur - 10 || (at_ && o.mv.ult)) { z.done = 1; z.t = max(z.t, z.delay + z.dur - 10); return Fx.venom(z.x, GROUND - 30, 12, en, 1.6); }
    if (o.dead || !o.vis || o.inv > 0 || !(at_ || (['move', 'crouch', 'air', 'dash', 'attack', 'block'].includes(o.st) && hit(o.hurt(), b)))) return;
    z.done = 1; z.t = z.delay + z.dur - 9; Fx.venom(z.x, GROUND - 32, 60, en, 5); Fx.ring(z.x, GROUND - 32, en, 62, 18); for (let i = 0; i < 10; i++) Fx.add({ k: 'smoke', x: z.x + rnd(-20, 20), y: GROUND - rnd(56), vx: rnd(-1, 1), vy: -rnd(.6), life: rnd(30, 56), s: rnd(6, 11), c: en }); Snd.play('venom'); Snd.play('hiss'); Game.shake(5);
    if (abs(o.x - z.x) < 95 && o.gx > GROUND - 90) Game.strike(f, o, { dmg: 5, st: 32, kb: 3, vy: -4.2, kd: 1, el: 1, gd: 18, ven: 1 }, [o.x, o.gx - 32], o.x >= z.x ? 1 : -1, true);
  },
  draw(F, B, z, c, p) { if (z.done) return; const k = p > .85 ? 16 * (1 - p) / .15 : 13, t = Game.time, px = z.px; for (let i = 0; i < px.length; i++) if (px[i]) { const x = i % FW, y = i / FW | 0, ly = y - FY0, e = !px[i - 1] || !px[i + 1] || !px[i - FW] || !px[i + FW], l = (px[i] & 255) * .35 + (px[i] >> 8 & 255) * .45 + (px[i] >> 16 & 255) * .2; if (!e && (x + y * 2) % 5 === 0) continue; B.set(z.x + (x - FX0) * z.face + (ly < -30 ? sin(t * .06 + ly * .05) : 0), GROUND + ly, e ? c[2] : [WHITE, col('#dfe6c0'), col('#a8b088'), col('#6c7858'), col('#46523e')][l > 150 ? 0 : l > 95 ? 1 : l > 50 ? 2 : l > 25 ? 3 : 4], k); } }
};

// ── sceny ──
Object.assign(Big, {
  // cielsko węża: P3 = punkty krzywej, r(k) = promień w miejscu k (0..1), sh = przesunięcie wzoru
  snake(L, P3, r, S, sh = 0, bulge) { const n = P3.length, C = shade(S.cape, .7), T = shade(S.trim, .75), R = i => { const k = i / n; return r(k) + (bulge === undefined ? 0 : max(0, 1 - abs(k - bulge) * 7) * 9); }; for (let i = 0; i < n; i += 2) L.disc(...P3[i], R(i) + 1.6, S.out); for (let i = 0; i < n; i += 2) { const [x, y] = P3[i], q = R(i), b = floor((i + sh) / 9) % 4; L.disc(x, y, q, C[b === 0 ? 3 : 2]); } for (let i = 0; i < n; i += 2) { const [x, y] = P3[i], q = R(i), b = floor((i + sh) / 9) % 4; L.disc(x, y - q * .35, q * .55, b === 0 ? T[2] : C[1]); if (b === 2) L.disc(x, y - q * .5, q * .25, C[0]); } },
  // łeb kobry z kapturem; (x, y) = środek łba, a > 0 = pyskiem w dół, open = 0..1 paszcza, hood = 0..1
  cobra(L, x, y, s, dir, a, open, c, S, t, hood = 1) {
    const m = spot(x, y, s, dir, a), n = spot(x, y, s, dir, a * .35), P2 = (q, k, g = m) => L.poly(q.map(([u, v]) => g(u, v)), k), C = shade(S.cape, .7), T = shade(S.trim, .75), w = hood; const W2 = [[-8, -10], [-24 * w, 0], [-36 * w, 22], [-30 * w, 46], [-12, 66], [0, 66], [14 * w, 46], [18 * w, 22], [8, 0]];
    P2(W2, S.out, n); P2(W2.map(([u, v]) => [u * .92 - .5, v * .96 + 1]), C[2], n); P2([[-9, 0], [-20 * w, 20], [-18 * w, 44], [-7, 60], [6 * w, 44], [8 * w, 20], [0, 2]], T[2], n); for (let i = 0; i < 7; i++) { const v = 10 + i * 7, k = sin((i + 1.4) / 8 * PI); L.line(...n(-7 - 12 * k * w, v), ...n(-7 + 13 * k * w, v + 1), T[i & 1 ? 0 : 1], max(1, round(2 * s))); } L.line(...n(-31 * w, 22), ...n(-26 * w, 44), C[0], 2); // kaptur
    const j = open * .85, J = q => q.map(([u, v]) => { const X = u + 10, Y = v - 2; return m(-10 + X * cos(j) - Y * sin(j), 2 + X * sin(j) + Y * cos(j)); }); if (open > .1) L.poly([m(-8, 0), m(28, 1), ...J([[24, 6], [-6, 4]])], col('#7a1830'));
    L.poly(J([[-15, 1], [8, 3], [27, 4], [26, 9], [6, 13], [-13, 10]]), S.out); L.poly(J([[-13, 2], [8, 4], [25, 5], [24, 8], [6, 11], [-12, 8]]), C[2]); L.poly(J([[-8, 7], [8, 8], [22, 7], [6, 10]]), T[1]);
    if (open > .2) { for (const u of [20, 26]) P2([[u - 2.4, 1], [u + 2.4, 1], [u - 1, 4 + 11 * open]], WHITE); L.poly(J([[17, 5], [21, 5], [20, -2]]), WHITE); }
    P2([[-19, -8], [-6, -17], [12, -15], [28, -8], [34, 0], [30, 4], [8, 3], [-16, 5]], S.out); P2([[-17, -7], [-5, -15], [12, -13], [27, -7], [32, 0], [28, 2], [8, 1], [-15, 3]], C[1]); P2([[-14, -8], [-4, -14], [12, -12], [24, -7], [6, -8]], C[0]); P2([[-14, 0], [8, -2], [30, 0], [8, 1]], C[2]); P2([[1, -12], [18, -10], [19, -3], [4, -2]], S.out); L.disc(...m(11, -6.6), 3.6 * s, c[1]); L.line(...m(11, -9.5), ...m(11.6, -4), BLACK, max(1, round(1.3 * s))); L.disc(...m(28, -3), 1 * s, S.out);
    if (open < .3 && floor(t / 9) % 3 === 0) { const q = m(33, 3), e = m(46, 5 + sin(t * .8) * 2); L.line(...q, ...e, col('#ff4a5a'), 2); L.line(...e, ...m(52, 2), col('#ff4a5a')); L.line(...e, ...m(52, 9), col('#ff4a5a')); }
  },
  // wielkie oko węża; k = 0..1 otwarcie
  serpentEye(L, x, y, r, k, c, t) { if (k <= .03) return; const A = g => { const q = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; q.push([x + u * (r + g), y - (1 - u * u) * (r * .62 * k + g * .6)]); } for (let i = 11; i > 0; i--) { const u = i / 6 - 1; q.push([x + u * (r + g), y + (1 - u * u) * (r * .5 * k + g * .6)]); } return q; }; L.poly(A(5), c[4]); L.poly(A(2), c[3]); L.poly(A(0), c[2]); const h = r * .5 * k; L.disc(x, y, min(r * .52, h + 2), c[1], 16, h); L.disc(x, y, r * .34, c[0], 9, h * .8); L.disc(x + sin(t * .05) * 2, y, r * .1 + 1, BLACK, 16, h * .92); L.disc(x - r * .22, y - h * .4, r * .08, WHITE); }
});
Object.assign(Cine, {
  // ── Matka Węży: olbrzymia kobra kąsa, połyka i wypluwa rywala ──
  *'+zhaira'(a, v, d, en) {
    const X = v.x, S = a.S, C = X - d * 104, G = { k: 0, c: 0, x: C + d * 20, y: GROUND + 60, a: 0, o: 0, b: -1 }, sky = ramp('#4c6a2c', '#36502a', '#243a26', '#182a20', '#0e1c18'), HX = C + d * 34, HY = GROUND - 122;
    Game.paint = (F, B) => {
      const t = Game.time; Big.clouds(B, G.c, sky, t); if (G.k <= 0) return; const w = sin(t * .07) * 5 * (G.o > .5 ? 0 : 1), hx = G.x + w * d, hy = G.y, ca = cos(G.a * .35), sa = sin(G.a * .35), nx = hx + (-6 * ca - 62 * sa) * 1.05 * d, ny = hy + (-6 * sa + 62 * ca) * 1.05, P3 = curve([[C - d * 96, GROUND + 14], [C - d * 60, GROUND + 6], [C - d * 14, GROUND + 9], [C + d * 26, GROUND + 6], [C + d * 38, GROUND - 14], [lerp(C, nx, .5), min(GROUND - 18, lerp(GROUND - 30, ny, .55))], [nx, min(GROUND - 6, ny)], [hx - d * 4, hy + 16]].map(([x, y]) => [x, y + (1 - G.k) * 90]));
      const L = G.f ? F : B; Big.snake(L, P3.filter(p => p[1] < GROUND + 16), k => k < .25 ? 4 + k * 40 : 14, S, -t * .2, G.b >= 0 ? G.b : undefined); if (hy < GROUND + 20) Big.cobra(L, hx, hy + (1 - G.k) * 90, 1.3, d, G.a, G.o, en, S, t, G.h === undefined ? 1 : G.h);
      B.disc(C - d * 20, GROUND + 6, 60 * G.k, en[4], 12, 9 * G.k);
    };
    Game.hook = () => { if (chance(.5)) Fx.add({ k: 'bub', x: Cam.ox + rnd(W), y: GROUND + rnd(-4, 14), vy: -rnd(.5, 1.6), life: 50, s: rnd(2, 4), c: en }); if (chance(.3)) Fx.add({ k: 'smoke', x: Cam.ox + rnd(W), y: GROUND + rnd(0, 14), vx: rnd(-.6, .6), vy: -.2, life: 50, s: rnd(5, 10), c: en.map((_, i) => en[max(3, i)]) }); };
    this.wide(a, v, 1.08, .12); a.play([[14, POSE.win, 'back']]); Snd.play('gong'); Snd.play('hands'); Game.tween(G, { c: 1 }, 24); yield 14; Fx.debris(C, GROUND, 30, 7); Fx.venom(C, GROUND - 6, 50, en, 6); Game.shake(8); Game.tween(G, { k: 1, x: HX, y: HY }, 30, 'back'); v.play([[14, P({ hx: -4, ln: -.3, hd: -.4 })]]); yield 32; Snd.play('hiss'); G.o = .7; Game.shake(6); Game.flash(S.flash, .35); Fx.venom(HX + d * 30, HY, 20, en, 4); yield 16; G.o = 0; yield 5;
    // trzy ukąszenia z góry
    a.play([[8, POSE.cast]]); for (let i = 0; i < 3; i++) { Game.tween(G, { x: HX - d * 14, y: HY - 6, a: -.2, o: 1 }, 7); yield 8; G.f = 1; Snd.play('lash'); Game.tween(G, { x: X - d * 26, y: GROUND - 40 - i * 6, a: .55 }, 5, 'in'); yield 5; jolt(a, v, i, 1, X, GROUND - 34); Fx.venom(X, GROUND - 34, 30, en, 5); Fx.crack(X, en, 44); Snd.play('bite'); G.o = .25; Game.shake(12); v.tint = EN.venom; v.tintK = .2 + i * .15; yield 4; Game.tween(G, { x: HX, y: HY, a: 0, o: 0 }, 9); yield 7; G.f = 0; }
    // połyka
    v.play([[14, POSE.dizzy]]); Snd.play('heart'); Game.tween(G, { x: X - d * 14, y: 26, a: .9, o: 1 }, 16); this.chase(X - d * 30, GROUND - 80, 1.14, d * .03, .14); G.f = 1; yield 22; Snd.play('hiss'); Game.tween(G, { x: X - d * 8, y: GROUND - 40, a: 1.35 }, 6, 'in'); yield 6; v.vis = false; G.o = .1; Snd.play('bite'); Snd.play('boom'); Game.shake(16); Fx.crack(X, en, 80); Fx.venom(X, GROUND - 20, 60, en, 6); yield 9; Game.tween(G, { x: HX, y: HY, a: -.35 }, 18); yield 14; G.b = .95; Game.tween(G, { b: .3 }, 34, 'io'); Snd.play('nest'); for (let i = 0; i < 4; i++) { yield 9; Snd.play('pulse'); Game.shake(4); }
    // i wypluwa
    Game.tween(G, { b: 1 }, 12, 'in'); yield 9; Game.tween(G, { a: .5, x: HX + d * 14 }, 4, 'in'); yield 3; G.b = -1; G.o = 1; Snd.play('spit'); Snd.play('hiss'); v.vis = true; v.x = HX + d * 34; v.y = min(0, HY + 30 - GROUND); v.play([[3, P({ sp: -1 }, POSE.air)]]); Game.tween(v, { x: X, y: 0 }, 8, 'in'); for (let i = 0; i < 8; i++) { Fx.venom(v.x, v.gx - 30, 9, en, 4); yield 1; } v.play([[2, POSE.down]]); jolt(a, v, 0, 1); v.tintK = .75; Fx.venom(X, GROUND - 10, 90, en, 8); Fx.ring(X, GROUND, en, 130, 24, .2); Snd.play('shatter'); Game.shake(20); yield 9; Game.tween(G, { k: 0, y: GROUND + 60 }, 12, 'in'); yield 9;
  },
  // ── Splot: rywala ściska olbrzymi wąż, a Zhaira przelatuje między zwojami i tnie ──
  *'+zhaira3'(a, v, d, en) {
    const X = v.x, S = a.S, G = { n: 0, r: 96, c: 0, h: 0 }, C = shade(S.cape, .7), T = shade(S.trim, .75), KN = 3.3, sky = ramp('#4c6a2c', '#36502a', '#243a26', '#182a20', '#0e1c18'); let k = 0;
    Game.paint = (F, B) => {
      const t = Game.time; Big.clouds(B, G.c, sky, t); if (G.n <= 0) return; const N = KN * G.n, step = .07;
      for (const [L, front] of [[B, 0], [F, 1]]) for (const [g, m] of [[1.8, -1], [0, 0], [0, 1]]) for (let q = 0; q < N * TAU; q += step) { const s = sin(q), lv = q / TAU; if ((s > 0) !== !!front) continue; const e = min(1, q / 3), r = G.r * (1 - lv * .04) + sin(lv * 2 + t * .05) * 3, x = X + cos(q) * r, y = GROUND + 6 - lv * 14 + s * r * .2, R = (4 + 5 * e) * (.8 + .2 * front), b = floor(q * 2.6 - t * .16) & 3; if (m < 0) L.disc(x, y, R + g, S.out); else if (!m) L.disc(x, y, R, C[(b ? 2 : 3) + (front ? 0 : 1)]); else { L.disc(x, y - R * .4, R * .5, b ? C[front ? 1 : 2] : T[front ? 1 : 3]); } }
      if (G.n > .9) { const q = N * TAU, lv = N, r = G.r * (1 - lv * .04), hx = X - d * (30 + G.r * .5) + sin(t * .06) * 4, hy = 58 + sin(t * .08) * 4; Big.snake(B, curve([[X + cos(q) * r, GROUND + 6 - lv * 14 + sin(q) * r * .2], [X - d * r * 1.1, GROUND - lv * 14 - 8], [hx - d * 16, hy + 70], [hx - d * 8, hy + 44]]), () => 9, S, -t * .2); Big.cobra(B, hx, hy, 1.05, d, .5 + sin(t * .06) * .1, G.h, en, S, t, .85); }
    };
    Game.hook = () => { if (chance(.6)) Fx.add({ k: 'bub', x: X + rnd(-90, 90), y: GROUND + rnd(-4, 10), vy: -rnd(.6, 2), life: 46, s: rnd(2, 4), c: en }); };
    this.wide(a, v, 1.14, .14); a.play([[14, POSE.cast, 'back']]); Snd.play('gong'); Snd.play('hiss'); Game.tween(G, { c: 1 }, 24); yield 14; Snd.play('whirl'); Game.shake(6); Game.tween(G, { n: 1 }, 40, 'io'); for (let i = 0; i < 8; i++) { Fx.dust(X + rnd(-80, 80), GROUND, 4); Fx.debris(X + rnd(-90, 90), GROUND, 3, 4); Game.shake(4); yield 5; } this.chase(X, GROUND - 66, 1.3, 0, .1); Game.tween(G, { r: 46 }, 18, 'io'); v.play([[14, P({ ln: -.1, hd: -.4, wx: 4, wy: -14, sw: -1.4, ox: 7, oy: -14 })]]); yield 16; Snd.play('heart');
    // przeloty między zwojami; po każdych trzech wąż ściska mocniej
    for (let i = 0; i < 12; i++) {
      const s = i & 1 ? -d : d, m = max(5, 10 - i * .5), y = [-6, -34, -18, -48][i % 4]; a.face = s; a.x = X - s * 118; a.y = y; a.trail.length = 0; a.vis = true; a.pose = { ...STING }; a.play([[m, i % 3 === 2 ? STING2 : STING], [m + 4, MOVES.L2.keys[1][1]]], [0, m]); a.ghost = 30; Snd.play(i % 3 ? 'swing' : 'lash', 'zhaira'); Game.tween(a, { x: X + s * 118, y: [-34, -6, -44, -14][i % 4] }, m, 'lin'); this.chase(X, GROUND - 66, 1.3, s * .035, .2); yield floor(m / 2);
      jolt(a, v, i, i % 3 === 2, X, GROUND - 30 + y * .4); v.play([[3, P({ hd: i & 1 ? .4 : -.4, ln: i & 1 ? .2 : -.2, ox: 5, oy: 13, wx: 4, wy: 13, sw: 1.4 })]]); Fx.add({ k: 'slash', x: X, y: GROUND - 32 + y * .4, a: atan2([-34, -6, -44, -14][i % 4] - y, 236 * s), s: 110, w: 5, life: 14, c: en }); Fx.venom(X, GROUND - 32, 9, en, 4); if (i % 3 === 2) { G.r = max(26, G.r - 6); Game.shake(8); Snd.play('bite'); } yield m - floor(m / 2);
    }
    // ostatni uścisk i kły z góry
    a.y = -112; a.x = X - d * 6; a.face = d; a.trail.length = 0; a.play([[10, P({ ln: .3, hd: .3, wx: 5, wy: -14, sw: -1.4, ox: 8, oy: -14, fx: 5, fy: -10, bx: -5, by: -9 }, AIR)]]); this.chase(X, GROUND - 82, 1.14, 0, .25); G.h = 1; Snd.play('hiss'); Snd.play('charge'); v.tint = EN.venom; Game.tween(v, { tintK: .8 }, 16); Game.tween(G, { r: 21 }, 16, 'in'); for (let i = 0; i < 4; i++) { Game.shake(5 + i * 2); Snd.play('pulse'); yield 4; } Game.ts = .6; yield 5; Game.ts = 1; Snd.play('dive'); a.play([[4, P({ ln: .7, wx: 12, wy: 12, sw: 1.4, ox: 15, oy: 10, fx: 2, fy: -11, bx: -9, by: -12 }, AIR), 'in']]); Game.tween(a, { y: -22 }, 5, 'in'); yield 5;
    jolt(a, v, 0, 1, X, GROUND - 40); Snd.play('shatter'); Snd.play('boom'); Game.flash('#ffffff', .8); Game.shake(22); for (const q of [1.1, -1.1]) Fx.add({ k: 'slash', x: X, y: GROUND - 34, a: q, s: 200, w: 10, life: 22, c: en }); G.n = 0; Fx.venom(X, GROUND - 40, 150, en, 9); for (let i = 0; i < 40; i++) Fx.add({ k: 'px', x: X + rnd(-40, 40), y: GROUND - rnd(90), vx: rnd(-6, 6), vy: -rnd(1, 6), g: .18, drag: .97, life: rnd(40, 80), s: 2, col: pick([C[1], C[2], T[1]]), c: en, floor: GROUND + rnd(12) }); yield 10; a.x = X + d * 52; a.y = 0; a.play([[3, POSE.kneel]]); yield 6;
  },
  // ── finisher 1: Kamienny Wzrok ──
  *zhaira0(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { k: 0, b: 0, cr: 0 }, st = ramp('#d8d4cc', '#a8a49e', '#78746f', '#4c4a4a', '#2c2a2e'); if (abs(X - a.x) < 60) a.x = clamp(X - d * 66, -60, SW + 60); v.fix = true;
    this.cam((a.x + X) / 2, GROUND - 50, 1.6); a.play([[18, P({ hx: 0, hy: -22, ln: .1, hd: .25, wx: -7, wy: 9, sw: 2.3, ox: -7, oy: 10 })]]); Snd.play('hiss'); a.aura = 1; yield 40;
    // olbrzymie oczy otwierają się w ciemności za nimi
    const M = (a.x + X) / 2; Game.dimT = .9; Game.paint = (F, B) => { for (const s of [-1, 1]) { Big.serpentEye(B, M + s * 58, GROUND - 108, 40, G.k * (1 - G.b), en, Game.time); if (G.k > .1) B.line(M + s * 96, GROUND - 138, M + s * 26, GROUND - 124, en[3], 4); } if (G.cr > 0) for (let i = 0; i < 8; i++) { const q = i * .82 + .4, l = 30 * G.cr, m = [X + cos(q) * l * .5, GROUND - 34 + sin(q) * l * .5 + 3]; F.line(X, GROUND - 34, ...m, st[4]); F.line(...m, X + cos(q + .35) * l, GROUND - 34 + sin(q + .35) * l, st[4]); } };
    this.cam(M, GROUND - 74, 1.3, 0, .08); a.play([[10, P({ hx: 3, hy: -22, ln: .3, hd: -.15, fx: 13, wx: -8, wy: 8, sw: 2.4, ox: -8, oy: 8 }), 'in']]); Snd.play('gong'); Snd.play('stance'); Game.tween(G, { k: 1 }, 16, 'back'); Game.flash(a.S.flash, .5); Game.shake(6); yield 30;
    v.play([[26, P({ hx: -5, ln: -.3, hd: -.35, wx: -2, wy: 9, sw: .5, ox: 15, oy: -14, fx: 8, bx: -13 })]]); v.freezeCape = true; Snd.play('heart'); yield 10; v.tint = st; Game.tween(v, { tintK: 1 }, 70, 'lin'); this.cam(X - d * 20, GROUND - 66, 1.42, d * .02, .05); for (let i = 0; i < 10; i++) { Fx.add({ k: 'smoke', x: X + rnd(-14, 14), y: GROUND - i * 6, vy: -.3, life: 34, s: rnd(3, 6), c: st }); if (i % 3 === 0) Snd.play('sand'); Game.shake(2); yield 7; } Snd.play('coffin'); v.flash = 3; yield 20;
    G.b = 0; Game.tween(G, { b: 1 }, 10); a.aura = 0; a.play([[18, STANCE]]); yield 22; Game.dimT = .72;
    // obchodzi posąg i trąca go ostrzem
    this.cam(X, GROUND - 46, 1.95, 0, .07); a.play([[10, P({ fx: 14, bx: -7 })], [20, P({ fx: 2, bx: -3 })], [30, P({ fx: 12, bx: -10 })]]); Game.tween(a, { x: X - d * 38 }, 28, 'io'); yield 34; Snd.play('heart'); a.play([[14, P({ ln: -.05, wx: -4, wy: -4, sw: -1.9, ox: 10, oy: 8 })], [19, P({ ln: .2, wx: 12, wy: -3, sw: -.2, ox: 6, oy: 9 }), 'in']]); yield 19; Snd.play('ice'); Fx.sparks(X - d * 6, GROUND - 42, GOLD, 8, 3); G.cr = .5; Game.shake(3); yield 18; Snd.play('break'); G.cr = 1; Game.shake(4); yield 16; a.play([[18, P({ ln: -.1, hd: .2, wx: 8, wy: 9, sw: .9, ox: 7, oy: 10 })]]); Game.tween(a, { x: X - d * 56 }, 18, 'io'); yield 12;
    G.cr = 0; Snd.play('shatter'); Snd.play('boom'); Game.shake(9); Fx.debris(X, GROUND - 10, 40, 5); for (let i = 0; i < 16; i++) Fx.add({ k: 'smoke', x: X + rnd(-20, 20), y: GROUND - rnd(50), vx: rnd(-1, 1), vy: -rnd(.4), life: rnd(40, 80), s: rnd(5, 10), c: st }); v.shatter({ v: 1.3, vy: .2, g: .15, c: st, hot: .05, sweep: .35, life: 1.4 }); yield 66; Game.paint = null;
  },
  // ── finisher 2: Jama Węży ──
  *zhaira1(a, v) {
    const d = a.face, en = a.S.en, S = a.S, X = v.x, G = { h: 0, up: 0, e: 0, off: 0, c: 0, x: X - d * 14, y: GROUND + 80, a: -1.15, o: 1, w: 1 }; if (abs(X - a.x) < 84) a.x = clamp(X - d * 92, -60, SW + 60); const E = Array.from({ length: 26 }, (_, i) => ({ x: X - 150 + (i * 71) % 300, y: GROUND - 16 - (i * 47) % 120, s: 2 + (i * 5) % 3, on: i, w: (i * 13) % 60 }));
    Game.paint = (F, B) => {
      const t = Game.time; for (const q of E) { if (q.on > G.e || E.length - q.on <= G.off) continue; if ((t + q.w * 3) % 130 < 6) continue; for (const s of [-1, 1]) { B.disc(q.x + s * q.s * 2, q.y, q.s * 1.2, en[2], 16, q.s * .9); B.disc(q.x + s * q.s * 2, q.y, q.s * .7, en[1], 16, q.s * .6); B.line(q.x + s * q.s * 2, q.y - q.s * .8, q.x + s * q.s * 2, q.y + q.s * .6, BLACK); } }
      if (G.h > 0) { B.disc(X, GROUND + 8, 44 * G.h, en[3], 16, 12 * G.h); B.disc(X, GROUND + 8, 41 * G.h, BLACK, 16, 10 * G.h); B.disc(X, GROUND + 10, 34 * G.h, en[4], 9, 6 * G.h); }
      if (G.c) { // Matka Węży wyskakuje z jamy
        const k = 1.24, q = G.a * .35, hx = G.x + sin(t * .3) * 1.5, nx = hx + (-6 * cos(q) - 58 * sin(q)) * k * d, ny = G.y + (-6 * sin(q) + 58 * cos(q)) * k;
        Big.snake(B, curve([[X + d * 6, GROUND + 40], [X + d * 9, GROUND + 14], [lerp(X, nx, .5) + d * 8, lerp(GROUND, ny, .5)], [nx, ny], [hx - d * 6, G.y + 14]]).filter(p => p[1] < GROUND + 12), () => 14, S, -t * .8); if (G.y < GROUND) Big.cobra(B, hx, G.y, k, d, G.a, G.o, en, S, t, G.w);
      }
      if (G.up > 0) for (let i = 0; i < 7; i++) { const s = i & 1 ? 1 : -1, L = i < 3 ? B : F, x0 = X + (i - 3) * 11, h = (30 + (i * 11) % 30) * G.up, w = sin(t * .11 + i * 2) * 4, Q = curve([[x0, GROUND + 9 + abs(i - 3) * -1], [x0 + s * 12 + w, GROUND - h * .35], [X - s * 12, GROUND - h * .7 + w * .5], [X + s * 10, GROUND - h]]); Big.snake(L, Q, k => 4.4 - k * 1.8, S, i * 5); const [x, y] = Q[Q.length - 1]; L.disc(x + s * 2, y, 4.6, S.out, 16, 3.6); L.disc(x + s * 2, y, 3.6, S.cape[1], 16, 2.6); L.set(x + s * 4, y - 1, en[0]); if (floor(t / 8 + i) % 3 === 0) L.line(x + s * 6, y, x + s * 10, y + 1, col('#ff4a5a')); }
    };
    this.cam((a.x + X) / 2, GROUND - 48, 1.55); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 36; a.play([[6, MOVES.zhairaD.keys[1][1], 'in']]); yield 6; Game.dimT = .94; Snd.play('hiss'); Game.shake(5); a.mcT = 0; this.cam(X, GROUND - 66, 1.3, 0, .1); yield 16;
    v.play([[18, P({ hd: -.3, ln: -.1, wx: 9, wy: 1, sw: -.9, ox: 11, oy: -2 })]]); for (let i = 1; i <= 26; i++) { G.e = i; if (i < 5) { Snd.play('tick'); yield 11; } else { if (i % 4 === 0) Snd.play('tick'); yield 2; } } v.play([[8, P({ hx: -2, hd: .3, ln: .1, wx: 10, wy: -3, sw: -1.2 })]]); Snd.play('hiss'); Snd.play('heart'); yield 26;
    // jama się otwiera, węże oplatają rywala i wciągają go w dół
    v.fix = true; Snd.play('hands'); Snd.play('nest'); Game.shake(8); Fx.debris(X, GROUND, 24, 5); Game.tween(G, { h: 1 }, 12, 'back'); yield 9; Game.tween(G, { up: 1 }, 16, 'back'); this.cam(X, GROUND - 46, 1.7, 0, .1); v.play([[10, P({ ln: -.15, hd: -.4, wx: -5, wy: -13, sw: -2, ox: 12, oy: -14 })]]); yield 18;
    for (let i = 0; i < 5; i++) { v.play([[3, i & 1 ? P({ ln: .2, hd: .3, wx: 6, wy: 12, sw: 1.2, ox: 9, oy: 11 }) : P({ ln: -.25, hd: -.4, wx: -6, wy: -10, sw: -2, ox: 11, oy: -13 })]]); v.flash = 2; v.flashC = en[1]; Fx.venom(X, GROUND - rnd(16, 50), 9, en, 3); Snd.play(i & 1 ? 'bite' : 'hit'); Game.shake(4); yield 9 - i; } v.flashC = null; v.tint = EN.venom; Game.tween(v, { tintK: .7 }, 30); v.scream();
    v.sink = true; Snd.play('heart'); Game.tween(v, { y: 20 }, 22, 'io'); yield 30; Game.tween(v, { y: 34 }, 14, 'io'); Game.tween(G, { up: .8 }, 14); yield 26; Snd.play('hiss'); Game.tween(v, { y: 92 }, 12, 'in'); Game.tween(G, { up: .02 }, 13, 'in'); yield 13; G.up = 0; v.vis = false; Snd.play('coffin'); Game.shake(8); yield 10;
    // cisza: oczy gasną, zostaje tylko czarna jama i bicie serca
    this.cam(X, GROUND - 74, 1.12, 0, .06); for (let i = 1; i <= 26; i++) { G.off = i; if (i % 3 === 0) yield 1; } a.aura = 0; a.gcT = 0; Game.dimT = 1; yield 20; Snd.play('heart'); yield 24; Snd.play('heart'); Game.shake(2); yield 16; for (let i = 0; i < 6; i++) { Game.shake(2 + i); Fx.debris(X + rnd(-34, 34), GROUND, 3, 2 + i * .5); Fx.add({ k: 'bub', x: X + rnd(-26, 26), y: GROUND + 6, vy: -rnd(.6, 1.6), life: 30, s: rnd(2, 5), c: en }); if (i % 2 === 0) Snd.play('pulse'); yield 4; }
    // olbrzymia kobra wystrzeliwuje z jamy i wyrzuca rywala w górę
    G.c = 1; v.sink = false; v.vis = true; v.x = X + d * 4; v.y = 0; v.tintK = .45; v.play([[2, P({ sp: -.6 }, POSE.air)], [40, P({ sp: -4.2 }, POSE.air)]]); a.play([[5, POSE.win, 'back']]); Game.dimT = .8; Game.flash(S.flash, .8); Game.shake(20); Snd.play('boom'); Snd.play('hiss'); Snd.play('hands'); Fx.debris(X, GROUND, 44, 9); Fx.crack(X, en, 90); Fx.venom(X, GROUND - 10, 90, en, 9); Fx.ring(X, GROUND, en, 170, 26, .2);
    Game.tween(G, { y: GROUND - 64 }, 12, 'out'); Game.tween(v, { y: -88 }, 15, 'out'); G.h = 1.15; yield 13; G.e = 26; G.off = 0; Snd.play('gong');
    // zawieszenie: rywal nad otwartą paszczą, wszystkie oczy patrzą
    Game.ts = .3; this.cam(X, GROUND - 84, 1.14, d * .03, .16); yield 9; Snd.play('heart'); yield 8; Game.ts = 1; Snd.play('lash'); a.play([[3, MOVES.H.keys[1][1], 'in']]); Game.tween(G, { x: X - d * 20, y: GROUND - 86, a: -.8 }, 4, 'in'); Game.tween(v, { y: -80 }, 4, 'in'); yield 4;
    // kły: dwa czarne kadry i rozpad
    const by = GROUND - 110; for (const q of [1.15, -1.15]) { this.ink(a, v, q * d, X, by); G.o = .12; yield 9; } Game.ink = null; Game.flash('#ffffff', 1); Snd.play('bite'); Snd.play('shatter'); Snd.play('boom'); Game.shake(26); v.shatter({ v: 5.5, vy: -1, c: EN.venom, hot: .3, g: .16 }); for (const q of [1.1, -1.1]) Fx.add({ k: 'slash', x: X, y: by, a: q, s: 230, w: 11, life: 22, c: en }); Fx.star(X, by, en, 70); Fx.venom(X, by, 170, en, 9); for (let i = 0; i < 2; i++) Fx.ring(X, by, en, 120 + i * 60, 24 + i * 6); Game.ts = .4; yield 11; Game.ts = 1; yield 16;
    // jad spada jak deszcz, kobra syczy i wraca do jamy
    for (let i = 0; i < 26; i++) Fx.add({ k: 'drop', x: X + rnd(-90, 90), y: rnd(20, 70), vy: rnd(0, 2), g: .16, life: rnd(40, 70), s: rnd(1.4, 3), c: en }); this.cam(X - d * 14, GROUND - 78, 1.14, 0, .08); Game.tween(G, { x: X - d * 14, y: GROUND - 74, a: 0 }, 14, 'io'); G.o = .7; Snd.play('hiss'); yield 20; G.o = 0; a.play([[20, STANCE]]); yield 24;
    Game.tween(G, { y: GROUND + 90, w: .5 }, 11, 'in'); yield 11; G.c = 0; Game.tween(G, { h: 0 }, 6, 'in'); yield 6; Snd.play('coffin'); Snd.play('boom'); Game.shake(14); Fx.dust(X, GROUND, 22); Fx.debris(X, GROUND, 14, 5); Fx.ring(X, GROUND, en, 100, 20, .22); yield 26; for (let i = 1; i <= 26; i++) { G.off = i; if (i > 21) yield 5; } yield 14; a.aura = 0; a.gcT = 0; v.sink = false; Game.paint = null; yield 6;
  },
  // ── finisher 3: Wylinka ──
  *zhaira2(a, v) {
    const d = a.face, en = a.S.en, S = a.S, X = v.x, G = { b: 0, cr: 0, n: 0, gone: 0, big: 0, open: 0 }, skin = ramp('#d0cca0', '#a0a470', '#747c4e', '#465232', '#222c1c'), pat = Array.from({ length: 12 }, (_, i) => ({ q: -2.9 + i * .52, l: 34 + (i * 17) % 26, y: -14 - (i * 23) % 44, s: i & 1 ? 1 : -1 })); this.apart(a, v, 76);
    const worm = (L, i, k) => { const p = pat[i], x0 = X + sin(i * 2) * 6, y0 = GROUND + p.y, t = Game.time, s = p.s, e = [x0 + s * p.l * k, y0 + (i % 3 - 1) * 12 * k + sin(t * .16 + i) * 5 * k]; const Q = curve([[x0, y0], [x0 + s * p.l * .35 * k, y0 - 9 * k + sin(t * .2 + i) * 3], [x0 + s * p.l * .7 * k, y0 + 7 * k + cos(t * .18 + i) * 3], e]); if (Q.length < 4) return; Big.snake(L, Q, u => 4.2 - u * 1.4, S, i * 7 - t * .3); L.disc(e[0] + s * 2, e[1], 4.6, S.out, 16, 3.6); L.disc(e[0] + s * 2, e[1], 3.6, S.cape[1], 16, 2.6); L.set(e[0] + s * 4, e[1] - 1, en[0]); if (floor(t / 7 + i) % 3 === 0) L.line(e[0] + s * 6, e[1], e[0] + s * 10, e[1] + 1, col('#ff4a5a')); };
    Game.paint = (F, B) => {
      const t = Game.time; if (G.b > 0) v.eachPx((x, y, p) => { const k = 1 + G.b * .34 * sin(clamp(-y / 64, 0, 1) * PI) * (1 + .12 * sin(t * .4 + y * .2)), X2 = X + x * v.face * k, c = toRamp(p, skin); F.set(X2, v.gx + y, c); if (k > 1.1) F.set(X2 + 1, v.gx + y, c); }); // napęczniała skóra
      if (G.cr > 0) for (let i = 0; i < 9; i++) { let x = X + sin(i * 4) * 9, y = GROUND - 10 - i * 6; for (let j = 0; j < 3 * G.cr; j++) { const nx = x + (i & 1 ? 5 : -5) + sin(i + j) * 3, ny = y + cos(i * 2 + j) * 6; F.line(x, y, nx, ny, en[j ? 1 : 0], 2); x = nx; y = ny; } }
      for (let i = 0; i < 12; i++) if (G.n > i && !G.gone) worm(i % 3 ? F : B, i, min(1, G.n - i));
      if (G.gone > 0) for (let i = 0; i < 12; i++) { const p = pat[i], u = G.gone * (240 + i * 14) - i * 12; if (u < 0) continue; const x0 = X + p.s * 14 - d * u, w = q => sin((x0 + q) * .16 + i) * 3; Big.snake(i % 2 ? F : B, curve([[x0 + d * 34, GROUND + 3 + w(34) + i % 4], [x0 + d * 22, GROUND + 3 + w(22) + i % 4], [x0 + d * 11, GROUND + 3 + w(11) + i % 4], [x0, GROUND + 3 + w(0) + i % 4]]), k => 1.5 + k * 2.2, S, i * 5 - t); } // spełzają do Zhairy
      if (G.big > 0) { const e = G.big, hx = X - d * 6 + sin(t * .1) * 4, hy = GROUND - 128 * e + 6; under(B, () => { Big.snake(B, curve([[X + d * 10, GROUND + 26], [X + d * 16, GROUND - 24 * e], [X + d * 2, GROUND - 58 * e], [hx + d * 4, hy + 30]]), () => 12, S, -t * .8); Big.cobra(B, hx, hy, 1.1, -d, .05, G.open, en, S, t, e); }, GROUND + 5); }
    };
    this.cam((a.x + X) / 2, GROUND - 48, 1.6); a.play([[18, COIL, 'io']]); a.aura = 1; Snd.play('hiss'); yield 38; a.ghost = 14; const x0 = X - d * 82; Game.tween(a, { x: X - d * 40 }, 6, 'in'); a.play([[5, STING, 'in'], [16, STING]], [0, 5]); Snd.play('lash'); yield 5; Snd.play('bite'); Fx.star(X, GROUND - 40, en, 30); Fx.venom(X, GROUND - 40, 20, en, 4); Game.shake(8); v.fix = true; v.play([[4, POSE.hit2]]); yield 14; Snd.play('dash'); Game.tween(a, { x: x0 }, 14, 'out'); a.play([[10, POSE.bdash], [24, STANCE]]); yield 24;
    // jad działa od środka
    this.cam(X, GROUND - 46, 1.78, 0, .08); v.tint = EN.venom; for (let i = 0; i < 4; i++) { Snd.play('pulse'); Game.tween(v, { tintK: .3 + i * .16 }, 5); v.play([[4, i & 1 ? POSE.hit2 : POSE.hit]]); Fx.venom(X, GROUND - 40, 6, en, 2); Game.shake(2 + i); yield 8; Game.tween(v, { tintK: .1 + i * .16 }, 9); yield 14 - i * 2; }
    v.freezeCape = true; v.scream(); v.play([[16, P({ hx: -2, ln: -.15, hd: -.6, wx: -5, wy: -10, sw: -2.2, ox: 14, oy: -10, fx: 11, bx: -12 }), 'back']]); yield 17; v.tint = null; v.tintK = 0; v.build(); v.vis = false; G.b = .01; Snd.play('skin'); Game.tween(G, { b: 1 }, 30, 'back'); for (let i = 1; i <= 4; i++) { G.cr = i / 4; Snd.play('break'); Snd.play('skin'); Game.shake(3 + i); Fx.venom(X, GROUND - rnd(20, 56), 6, en, 3); yield 12 - i; } Game.tween(G, { b: .7 }, 10); yield 22; Snd.play('heart'); yield 24;
    // stara skóra puszcza: węże
    this.cam(X, GROUND - 56, 1.5, 0, .1); for (let i = 1; i <= 12; i++) { Game.tween(G, { n: i }, 6, 'out'); Snd.play(i % 3 ? 'nest' : 'hiss'); Fx.venom(X + pat[i - 1].s * 10, GROUND + pat[i - 1].y, 6, en, 3); Game.shake(3 + i * .3); yield max(4, 10 - i * .6); } yield 16; Snd.play('charge'); Game.tween(G, { b: 1.5 }, 24, 'in'); for (let i = 0; i < 6; i++) { Game.shake(5 + i); Snd.play('pulse'); yield 4; }
    v.vis = true; v.tint = skin; v.tintK = 1; v.build(); this.ink(a, v, PI / 2, X, GROUND - 38); yield 18; Game.ink = null; G.b = G.cr = 0; G.n = 0; Game.ts = .5; Game.flash('#ffffff', 1); Snd.play('shatter'); Snd.play('boom'); Snd.play('hiss'); Game.shake(28); v.shatter({ v: 5, vy: -1.4, c: skin, hot: .1, g: .1, drag: .96, life: 1.3 }); Fx.venom(X, GROUND - 36, 170, en, 9); Fx.crack(X, en, 110); Fx.star(X, GROUND - 38, en, 66); for (let i = 0; i < 2; i++) Fx.ring(X, GROUND - 38, en, 120 + i * 70, 26 + i * 7);
    // z resztek podnosi się to, co urosło w środku
    this.cam(X - d * 14, GROUND - 84, 1.1, 0, .2); Game.tween(G, { big: 1, open: 1 }, 18, 'back'); G.gone = .001; Game.tween(G, { gone: 1 }, 84, 'lin'); yield 16; Game.ts = 1; Snd.play('gong'); yield 26; G.open = .3; a.play([[16, P({ ln: .05, hd: -.2, wx: -7, wy: 9, sw: 2.4, ox: 17, oy: -12 }), 'io']]); yield 26; Snd.play('hiss'); G.open = 0; Game.tween(G, { big: 0 }, 30, 'in'); yield 32; Fx.dust(X, GROUND, 14); a.aura = 0; v.freezeCape = false; Game.paint = null; yield 12;
  },
  // ── finisher 4: Pocałunek Żmii ──
  *zhaira3(a, v) {
    const d = a.face, en = a.S.en, S = a.S, X = v.x, G = { k: 0, d: [0, 0, 0], x: [0, 0, 0], e: 0, w: 0, n: 0 }, ven = ramp('#f0a0ff', '#b050d8', '#5c2a90', '#30185c', '#180c34'); this.apart(a, v, 84); let F3 = [d, d, -d];
    Game.paint = (F, B) => {
      const t = Game.time; if (G.w > 0) for (let i = 0; i < 9; i++) B.ring(X, GROUND - 40, ((t * 1.1 + i * 34) % 300), (i & 1 ? ven : en)[3], ((t * 1.1 + i * 34) % 300) * .75, 0, 0, 3, 9 * G.w);
      if (G.e > 0) for (const s of [-1, 1]) Big.serpentEye(B, X + s * 64, GROUND - 112, 42, G.e, en, t);
      if (G.k > 0) for (let i = 0; i < 3; i++) if (G.d[i] < 1) { const q = 15 * G.k * (1 - G.d[i]), w = sin(t * .12 + i * 2) * 3 * (1 + G.d[i] * 7); mini(i === 1 ? B : F, a, G.x[i] + w, GROUND + sin(t * .09 + i) * 2, 1, F3[i], p => (p & 7) === 1 ? p : i === G.n ? p : p, q); if (chance(.3)) Fx.add({ k: 'smoke', x: G.x[i] + rnd(-12, 12), y: GROUND - rnd(50), vy: -.3, life: 30, s: rnd(2, 5), c: ven }); }
    };
    this.cam((a.x + X) / 2, GROUND - 48, 1.6); a.play([[18, P({ hx: 0, hy: -22, ln: .05, hd: .15, wx: -8, wy: 9, sw: 2.4, ox: -8, oy: 9 }), 'io']]); a.aura = .6; Snd.play('hiss'); v.play([[16, P({ ln: .1, hd: .2, wx: 9, wy: 3, sw: -.7, ox: 9, oy: 3 })]]); yield 36;
    // podchodzi bez pośpiechu
    a.fix = v.fix = true; const g = P({ wx: -8, wy: 9, sw: 2.4, ox: -8, oy: 9 }); a.play([[14, { ...g, fx: 13, bx: -6 }], [28, { ...g, fx: 2, bx: -3 }], [42, { ...g, fx: 13, bx: -7 }]]); Game.tween(a, { x: X - d * 24 }, 44, 'io'); this.cam(X - d * 10, GROUND - 48, 1.78, 0, .06); for (let i = 0; i < 3; i++) { Snd.play('tick2'); yield 15; } v.play([[8, P({ hx: -2, ln: -.1, hd: -.3, wx: 6, wy: 12, sw: 1, ox: 9, oy: 9 })]]); Snd.play('heart'); yield 24;
    // ukąszenie w szyję
    a.play([[5, P({ hx: 7, hy: -22, ln: .3, hd: .45, fx: 12, bx: -9, wx: -7, wy: 9, sw: 2.4, ox: 9, oy: -2 }), 'in']]); Game.tween(a, { x: X - d * 20 }, 5, 'in'); yield 4; Snd.play('bite'); Game.flash(S.flash, .6); Game.shake(7); Fx.star(X - d * 4, GROUND - 46, en, 26); Fx.venom(X - d * 4, GROUND - 46, 14, en, 2.4); v.play([[5, P({ hx: -2, ln: -.25, hd: -.6, wx: 4, wy: 14, sw: 1.2, ox: 6, oy: 14 })]]); yield 40; a.play([[20, { ...g, hd: -.1 }, 'io']]); Game.tween(a, { x: X - d * 62 }, 34, 'io'); Snd.play('skin'); yield 34;
    // świat zaczyna falować
    v.tint = EN.venom; Game.tween(v, { tintK: .4 }, 60, 'lin'); v.play([[20, POSE.dizzy, 'io']]); Snd.play('soul'); Snd.play('pulse'); Game.tween(G, { w: 1 }, 50); Game.warp = { a: 0 }; Game.tween(Game.warp, { a: 5 }, 70, 'lin'); this.cam(X, GROUND - 64, 1.3, .03, .04); yield 30; this.cam(X, GROUND - 64, 1.3, -.04, .04); a.build(); a.vis = false; Fx.venom(a.x, GROUND - 34, 24, en, 3); G.x = [X - d * 62, X - d * 118, X + d * 66]; Game.tween(G, { k: 1 }, 34, 'lin'); Snd.play('clone'); Snd.play('hiss'); yield 50; Snd.play('pulse');
    // uderza raz, drugi: za każdym razem to nie ona
    const miss = function* (i, x, s) { v.face = s; v.play([[12, MOVES.H.keys[0][1], 'io']]); yield 16; v.play([[5, MOVES.H.keys[1][1], 'in'], [22, POSE.hit2, 'io']], [0, 5]); Game.tween(v, { x }, 7, 'in'); Snd.play('swing2'); yield 6; Game.tween(G.d, { [i]: 1 }, 14); Snd.play('teleport'); Snd.play('venom'); Fx.venom(G.x[i], GROUND - 34, 30, en, 4); Game.shake(4); };
    yield* miss(0, X - d * 34, -d); yield 24; Game.tween(Game.warp, { a: 9 }, 30, 'lin'); Snd.play('pulse'); this.cam(X, GROUND - 64, 1.35, .05, .05); yield* miss(2, X + d * 34, d); yield 26; Snd.play('heart');
    // prawdziwa stoi za nim
    v.play([[18, POSE.dizzy, 'io']]); Game.tween(G.d, { 1: 1 }, 16); yield 20; Game.tween(G, { e: 1 }, 18, 'back'); Snd.play('hiss'); Game.shake(5); const vx = v.x; a.x = vx - d * 40; a.y = 0; a.face = d; a.vis = true; a.trail.length = 0; a.pose = { ...COIL }; a.play([[1, COIL]]); Fx.venom(a.x, GROUND - 30, 20, en, 3); this.cam(vx - d * 12, GROUND - 66, 1.34, 0, .12); yield 30; v.face = -d; v.play([[8, P({ hx: -3, ln: -.25, hd: -.5, wx: 4, wy: 13, sw: 1, ox: 12, oy: -11 })]]); Snd.play('heart'); yield 26;
    // trzy żmije uderzają naraz
    G.d = [0, 0, 0]; G.k = 1; G.x = [vx - d * 120, vx + d * 100, vx + d * 40]; F3 = [d, -d, -d]; a.pose = { ...STING }; a.play([[4, STING]]); a.ghost = 16; Game.tween(G.x, { 0: vx - d * 20, 1: vx + d * 24, 2: vx + d * 10 }, 6, 'in'); Game.tween(a, { x: vx + d * 56 }, 6, 'in'); Snd.play('lash'); Snd.play('dash'); yield 5; G.k = 0; for (const q of [.3, -.5, PI / 2]) { this.ink(a, v, q, vx, GROUND - 40); Snd.play('bite'); yield 9; } yield 8; Game.ink = null; a.trail.length = 0; Game.warp = null; G.e = 0; G.w = 0;
    Game.ts = .45; Game.flash('#ffffff', 1); Snd.play('boom'); Snd.play('shatter'); Snd.play('hiss'); Game.shake(28); v.tint = EN.venom; v.tintK = .8; v.build(); v.shatter({ v: 5.4, vy: -1.5, c: ven, hot: .4, g: .12 }); Fx.venom(vx, GROUND - 38, 130, en, 9); Fx.venom(vx, GROUND - 38, 60, ven, 7); for (const q of [.3, -.5, 1.5]) Fx.add({ k: 'slash', x: vx, y: GROUND - 38, a: q, s: 170, w: 8, life: 22, c: en }); Fx.star(vx, GROUND - 38, en, 64); Fx.crack(vx, en, 100); for (let i = 0; i < 2; i++) Fx.ring(vx, GROUND - 38, en, 120 + i * 70, 26 + i * 7); a.play([[1, STING], [40, STANCE, 'io']]); this.cam(vx + d * 20, GROUND - 56, 1.4, 0, .2); yield 24; Game.ts = 1; yield 44; a.aura = 0; a.fix = false; Game.paint = null;
  }
});
