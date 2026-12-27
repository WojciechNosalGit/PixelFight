'use strict';
// ───────── ORRYN, Pan Godzin: cała postać w jednym pliku ─────────
// ── wygląd ──
// głowa to tarcza zegara w mosiężnym kapturze; F, f = kremowa tarcza. Wskazówki na mapie widać na portretach, w walce rysuje je WEAPON.orryn
HELM.orryn = { ox: 11, oy: 21, map: [
  '...........gHHg.........', '..........gGHGGg........', '...........gGGg.........', '.......DMMGGGGGGG.......', '.....DMLLGGHHHHHGGG.....', '....DMLLGGFFFKFFFFGGG...', '...DMLLGGFFFFFFFFFFFGG..', '..DMMLLGFFKFFFFFFFKFfGG.', '..DMLLGGFFFFFFFFFKFFfGg.', '..DMLLGFFFKFFFFFKFFFffGg', '..DMLLGFFFFKKFFKFFFFffGg', '..DMLMGFKFFFFKeFFFFKffGg', '..DMMMGFFFFFFeFFFFFFffGg', '..DDMMGFFFFFFFFFFFFfffGg', '..DDMMGGFFFFFFFFFFffffGg', '...DDMMGFFKFFFFFFFKffGg.', '...DDMMGGfFFFFFFFffffGg.', '....DDMMGGffFKFffffGGg..', '.....DDMMGGGffffGGGgg...', '......DDDMMGGGGGGgg.....', '........DDDDMMggg.......', '..........DDDD..........'] };
STYLES.orryn = [
  mkStyle('orryn', ramp('#fff0b4', '#e6b04c', '#a8702c', '#6a4222', '#382218'), ramp('#86f0e2', '#1fa6a4', '#146c7c', '#11465a', '#0c283a'), ramp('#ffe4c4', '#e09058', '#a45a38', '#64342a', '#361d1e'), col('#36dcca'), EN.clock, col('#120c10')),
  mkStyle('orryn', ramp('#f6fbff', '#b0bccc', '#76829a', '#48506a', '#282c42'), ramp('#ff9c8c', '#c83c44', '#8c2440', '#58183a', '#30102a'), ramp('#fff0b8', '#ecb650', '#b07428', '#6c421e', '#3a2218'), col('#f0a038'), EN.amber, col('#0c0c18'))];
STYLES.orryn.forEach((S, i) => { S.pal.F = col(i ? '#fff8ea' : '#fdf4dc'); S.pal.f = col(i ? '#d8cdc4' : '#dcc8a0'); S.hand = i ? ramp('#fff2c8', '#f0c060', '#b07c2c', '#6c4620', '#3a2416') : ramp('#f0ffff', '#8cd4e4', '#3c86a4', '#24506c', '#142c44'); });
// koło zębate: r = promień z zębami, n = ile zębów, a = obrót
function cog(L, x, y, r, n, a, c, d = 16) {
  if (r < 1.5) return; const T = (k, w) => { const q = []; for (let i = 0; i < n; i++) for (const [u, v] of [[-.3, .82], [-.2, 1], [.2, 1], [.3, .82]]) { const t = a + (i + u * w) * TAU / n, R = r * v * k; q.push([x + cos(t) * R, y + sin(t) * R]); } return q; };
  L.poly(T(1, 1.2), c[4], d); if (r < 5) { L.disc(x, y, r * .8, c[2], d); L.disc(x - .5, y - .5, r * .5, c[1], d); L.set(x, y, c[4]); return; }
  const k = 1 - 1.2 / r; L.poly(T(k, 1), c[2], d); L.disc(x, y, r * .78, c[3], d); L.ring(x, y, r * .74, c[1], r * .74, 0, 0, max(1, round(r * .07)), d);
  L.disc(x, y, r * .6, c[4], d); for (let i = 0; i < 5; i++) { const t = a + i * TAU / 5; L.line(x, y, x + cos(t) * r * .66, y + sin(t) * r * .66, c[2], max(1, round(r * .16)), 0, d); } L.disc(x, y, r * .26, c[2], d); L.disc(x - r * .05, y - r * .05, r * .17, c[0], d); L.disc(x, y, r * .08, c[4], d);
  for (let i = 0; i < n; i++) { const t = a + i * TAU / n; if (sin(t) < -.2) L.line(x + cos(t - .3 * TAU / n * .6) * r * .97, y + sin(t - .3 * TAU / n * .6) * r * .97, x + cos(t + .3 * TAU / n * .6) * r * .97, y + sin(t + .3 * TAU / n * .6) * r * .97, c[0], max(1, round(r * .05)), 0, d); }
}
// wskazówka od środka (x, y): l = długość, a = kąt od godziny XII, w = szerokość; z kółkiem jak w starych zegarach
function clockHand(L, x, y, l, a, w, c, d = 16) {
  const q = (u, v) => [x + sin(a) * u + cos(a) * v, y - cos(a) * u + sin(a) * v]; L.poly([q(-l * .16, -w), q(l * .6, -w * .7), q(l * .74, -w * 1.7), q(l, 0), q(l * .74, w * 1.7), q(l * .6, w * .7), q(-l * .16, w)], c[3], d);
  L.poly([q(-l * .13, -w * .5), q(l * .6, -w * .3), q(l * .75, -w), q(l * .95, 0), q(l * .6, 0), q(-l * .13, 0)], c[1], d); if (w > 1.4) { L.disc(...q(l * .52, 0), w * 1.9, c[3], d); L.disc(...q(l * .52, 0), w * 1.4, c[1], d); L.disc(...q(l * .52, 0), w * .8, c[4], d); }
}
LOOK.orryn = {
  sl: .92, sr: 5.4, bare: 1, J: null, o: null,
  cape(L, J, S, o) { // koło zębate na plecach i poły płaszcza
    this.J = J; this.o = o; const A = S.arm, b = at(J.cape, J.ln, -6, 1), t = o.t * (o.hot || o.glow ? .09 : .025);
    drawRibbon(L, o.cape.map((p, i) => [p[0] - i * .4, p[1] + 4]), 3, 5.4, [S.cape[1], S.cape[2], S.cape[3], S.cape[3], S.cape[4]], o.t + 25, 1.4, S.trim[2]); drawRibbon(L, o.cape, 3.4, 6.4, S.cape, o.t, 1.2, S.trim[1]);
    cog(L, ...b, 13, 11, t, [A[1], A[2], A[3], A[4], S.out]); L.end(); cog(L, ...at(b, J.ln, -7, 11), 7, 8, -t * 1.6 + .2, [S.trim[1], S.trim[2], S.trim[3], S.trim[4], S.out]); L.end();
  },
  chest(L, S, h) { // napierśnik z okienkiem na mechanizm
    const A = S.arm, T = S.trim, e = S.en, o = this.o, c = h(3, -10.5), t = o.t * .06;
    L.line(...h(-6, -16.5), ...h(-3, -6), A[3], 2); L.line(...h(8, -16), ...h(8, -6), A[3]); L.line(...h(-5, -17), ...h(8, -16.4), A[0]);
    L.disc(...c, 5.6, T[3]); L.disc(...c, 4.8, T[1]); L.disc(...c, 3.8, e[4]); const g = (r, n, q, x, y, k) => { for (let i = 0; i < n; i++) L.set(x + cos(q + i * TAU / n) * r, y + sin(q + i * TAU / n) * r, k); }; L.disc(...c, 2, e[o.hot ? 0 : 2]); g(3, 6, t, ...c, e[1]); L.set(...c, e[4]);
    for (const [u, v] of [[-4, -9], [-3.4, -13]]) L.set(...h(u, v), T[0]);
  },
  skirt(L, J, S, o, h) { // rozcięty płaszcz i zegarek na łańcuszku
    const C = S.cloth, T = S.trim, A = S.arm, w = sin(o.t * .06) * 1 + o.sway, H = J.hip, b = (u, v) => at(H, J.sp, u, v), kF = J.knF[0] - H[0], kB = J.knB[0] - H[0];
    L.poly([h(-7, -2), h(0, -2), b(kB * .45 - 1 + w, 10), b(kB * .7 - 4 + w, 15), b(kB * .7 - 9 + w, 12)], C[3]); L.line(...b(kB * .7 - 4 + w, 15), ...b(kB * .7 - 9 + w, 12), T[2]); L.end();
    L.poly([h(0, -2), h(7.5, -2), b(kF * .6 + 7 + w, 9), b(kF * .6 + 3 + w, 14), b(kF * .3 - 1 + w, 10)], C[2]); L.poly([h(4, -2), h(7.5, -2), b(kF * .6 + 7 + w, 9), b(kF * .6 + 4 + w, 12)], C[1]); L.line(...b(kF * .6 + 7 + w, 9), ...b(kF * .6 + 3 + w, 14), T[1]); L.line(...b(kF * .6 + 3 + w, 14), ...b(kF * .3 - 1 + w, 10), T[1]); L.end();
    const s = sin(o.t * .11) * .5 - o.sway * .15, p = h(-3, -1), q = [p[0] + sin(s) * 9, p[1] + cos(s) * 9]; L.line(...p, ...q, T[0]); L.ball(...q, 2.6, A); L.set(...q, S.en[2]); L.end();
  },
  shoulder(L, S, s, a) { // naramiennik z obracającym się trybem
    const A = S.arm, T = S.trim, c = at(s, a * .5, -1.5, -2); cog(L, ...c, 7.6, 9, -this.o.t * (this.o.hot ? .12 : .035), [A[0], A[1], A[2], A[3], A[4]]); L.disc(...c, 3.2, T[3]); L.disc(...c, 2.4, T[1]); L.set(...c, S.en[1]);
  }
};
// miecz to wielka wskazówka minutowa. Tuż przed nim rysują się ruchome wskazówki na twarzy
WEAPON.orryn = (L, S, J, hot, en) => {
  const o = LOOK.orryn.o, f = at(J.neck, J.ha, 2.6, -9.4), t = o ? o.t : 0, m = t * (hot ? .5 : .045) + J.ha, h = t * (hot ? .06 : .0045) - 1 + J.ha, D = S.pal.F;
  L.disc(...f, 5.4, D); L.line(...f, f[0] + sin(h) * 4, f[1] - cos(h) * 4, S.out, 2); L.line(...f, f[0] + sin(m) * 6, f[1] - cos(m) * 6, S.out); L.set(...f, S.en[2]); L.end(D);
  const a = J.sw, k = J.sl, q = (u, v) => at(J.hF, a, u > 6 ? 6 + (u - 6) * k : u, v), C = hot ? en : S.hand, out = hot ? en[3] : L.out;
  L.poly([q(6, -2.2), q(23, -1.6), q(31, -4.6), q(44, 0), q(31, 4.6), q(23, 1.6), q(6, 2.2)], C[2]); L.poly([q(6, -2.2), q(23, -1.6), q(31, -4.6), q(44, 0), q(6, 0)], C[1]); L.line(...q(31, -4.2), ...q(43, 0), C[0]); L.end(out);
  L.disc(...q(23, 0), 4.6, C[3]); L.disc(...q(23, 0), 3.7, C[1]); L.disc(...q(23, 0), 1.9, hot ? en[0] : S.out); L.end(out);
  L.line(...q(-8, 0), ...q(4, 0), S.cloth[3], 3); L.ball(...q(-9, 0), 2.4, S.trim); L.end(); cog(L, ...q(5, 0), 5.6, 7, a + t * .03, [S.arm[0], S.arm[1], S.arm[2], S.arm[3], S.arm[4]]); L.end();
};

// ── dźwięki i głos ──
Object.assign(SOUNDS, { clock: [['magia/mechanizm', .55]], cogwheel: [['magia/zebatka', .6]], undo: [['magia/cofniecie', .6]], stasis: [['magia/zatrzymana-chwila', .7]], pendulum: [['magia/wahadlo', .7]], echo: [['magia/echo', .6]], chime: [['magia/kurant', .8]], gears: [['magia/wielkie-tryby', .85]], cuckoo: [['magia/kukulka', .8]], rust: [['magia/rdza', .7]] }); heroSounds('orryn');
VOX.orryn = { f: 122, k: 1.05, rough: .1, br: .5, det: 1.26, vib: 5 };
CRY.orryn = { atk: [[['i', 'e', .16, 1.1, 1]], [['e', 'a', .18, 1, 1.1]]], hurt: [[['e', 'u', .16, 1.2, .9]], [['i', 'u', .15, 1.3, .9]]], ult: [[['o', 'e', .9, .9, 1.25]]], ko: [[['e', 'u', 1.4, 1.4, .4]]], win: [[['e', 'e', .15, 1, 1], ['e', 'e', .15, 1, 1], ['a', 'a', .5, .8, .75]]] };

// ── postać i ruchy ──
CHARS.orryn = {
  name: 'ORRYN', title: 'PAN GODZIN', el: 'clock', snd: 'clock', stat: [2, 3, 5], spd: 1, pw: 1, cost: { B: 10 }, // Echo kosztuje połowę zwykłej mocy
  ult: ['DWUNASTA', 'WIELKI ZEGAR', 'COFNIĘTY CZAS'], fin: ['STAROŚĆ', 'ZATRZYMANY', 'KUKUŁKA', 'PÓŁNOC'],
  // Echo: life = jak długo cień czeka na moc, wait = klatki od użycia mocy do powtórzenia, dmg = część obrażeń
  shade: { life: 270, wait: 60, dmg: .6 },
  burst(x, y, n, sp) { cogs(x, y, max(1, n / 9), sp); Fx.sparks(x, y, EN.clock, n / 2, sp); },
  emit(f, dt) { const t = f.wp(f.J.tip), b = f.wp(f.J.base), k = rnd(), x = lerp(b[0], t[0], k), y = lerp(b[1], t[1], k); if (chance(.6 * dt)) Fx.sparks(x, y, f.S.en, 1, 1.6); if (chance(.07 * dt)) cogs(x, y, 1, 1.4, f.S.arm); if (f.aura && chance(.13 * dt)) Fx.add({ k: 'cog', x: f.x + rnd(-34, 34), y: GROUND - rnd(8), vx: 0, vy: -rnd(.8, 2), life: rnd(24, 44), s: rnd(2, 5), a: rnd(TAU), w: rnd(-.2, .2), c: f.S.arm }); },
  // rzucający = Orryn albo jego cień: { x, y, face, k = część obrażeń, z = cień }
  me(f) { return { x: f.x, y: f.y, face: f.face, k: 1, z: null }; },
  weak(h, k) { return k === 1 ? { ...h } : { ...h, dmg: h.dmg * k }; },
  gear(f, c) {
    for (const s of Game.shots) if (s.k === 'gear' && s.own === f && !s.dead && s.dim === !!c.z) s.fade(); const x = clamp(c.x + c.face * 26, 26, SW - 26);
    Game.shots.push({ k: 'gear', own: f, who: f, dim: !!c.z, x, y: GROUND - 14, vx: c.face * 4.4, t: 0, r: 13, a: 0, fade() { this.dead = 1; cogs(this.x, this.y, 5, 3); }, hit: this.weak({ dmg: 12, st: 30, kb: 4.2, vy: -3.6, kd: 1, big: 1, el: 1, gd: 20 }, c.k) }); Fx.ring(x, GROUND - 14, f.S.en, 26, 12); Fx.dust(x, GROUND, 6); Snd.play('cogwheel');
  },
  still(f, c) { Game.zones = Game.zones.filter(z => !(z.k === 'still' && z.own === f && z.dim === !!c.z)); Game.zones.push({ k: 'still', own: f, dim: !!c.z, x: clamp(c.x + c.face * 50, 30, SW - 30), R: 58, w: 108, hh: 74, act: 5, t: 0, delay: 0, dur: 190, hit: this.weak({ dmg: 7.2, st: 24, kb: 1, el: 1, gd: 16 }, c.k) }); },
  pend(f, c) { Game.zones.push({ k: 'pend', own: f, z: c.z, x: c.x, y: c.y, face: c.face, t: 0, delay: 0, dur: 21, a: -1.35, hit: null, blow: this.weak({ dmg: 13, st: 32, kb: 4.4, vy: -5, kd: 1, big: 1, el: 1, gd: 24 }, c.k) }); Snd.play('pendulum'); },
  // rady dla bota
  back(f, o, d, mine) { return f.power >= 30 && !mine('echo') ? d > 150 ? .2 : d > 90 ? .06 : 0 : 0; },
  think(f, o, d, L) {
    if (f.st === 'attack') { if (f.mn === 'orrynF' && f.t > 21 && !f.done[9]) { f.done[9] = 1; if ((!f.landedHit || f.blocked) && Dice.chance([.25, .55, .85][L])) return { S: 1 }; } return null; }
    if (!FREE[f.st] || f.power < 20 || !Dice.chance([.02, .05, .09][L]) || !Game.zones.some(z => z.k === 'echo' && z.own === f && !z.mn)) return null; // cień już czeka
    return d > 150 ? { S: 1 } : { [Dice.chance(.5) ? 'd' : o.x > f.x ? 'r' : 'l']: 1, S: 1 };
  }
};
ROSTER.push('orryn');
const HANDUP = P({ hx: -2, hy: -23, ln: -.12, hd: -.15, wx: -9, wy: 7, sw: 2.6, ox: 8, oy: -19 });
Object.assign(MOVES, {
  // Zębatka: toczy się po ziemi, staje i wiruje w miejscu
  orrynS: { dur: 40, sp: 1, fire: 16, keys: [[10, P({ hx: -4, hy: -15, ln: .3, bx: -15, wx: -11, wy: 7, sw: 2.7, ox: -6, oy: 6 })], [16, P({ hx: 5, hy: -14, ln: .65, hd: -.35, fx: 17, bx: -14, wx: -10, wy: 5, sw: 2.8, ox: 17, oy: 11 }), 'in'], [26, P({ hx: 5, hy: -14, ln: .6, hd: -.3, fx: 17, bx: -14, wx: -10, wy: 5, sw: 2.8, ox: 16, oy: 8 })], [40, STANCE]],
    ev: [[16, f => f.info.gear(f, f.info.me(f))]] },
  // Cofnięcie: skok z cięciem; ponowne naciśnięcie mocy wraca na miejsce startu
  orrynF: { dur: 48, sp: 1, again: [15, 47], undo(f) { const x = f.from.at; Fx.ring(f.x, f.gx - 30, f.S.en, 46, 16); Fx.sparks(f.x, f.gx - 30, f.S.en, 20, 4); for (let i = 0; i < 6; i++) Fx.add({ k: 'ring', x: lerp(f.x, x, i / 5), y: f.gx - 30, c: f.S.en, s: 18, life: 14, wait: i * 1.5 }); f.addGhost(); f.x = x; f.vx = f.rushT = 0; f.trail.length = 0; f.start('R'); Fx.ring(x, f.gx - 30, f.S.en, 50, 20); Snd.play('undo'); },
    keys: [[7, P({ hx: -5, hy: -14, ln: .45, bx: -15, wx: -9, wy: -4, sw: -2.8, ox: 11, oy: 2 })], [12, P({ hx: 3, hy: -27, ln: .15, hd: -.1, fx: 9, fy: -11, fa: .3, bx: -9, by: -8, ba: .6, wx: 0, wy: -18, sw: -2.3, ox: 10, oy: -10 })], [17, P({ hx: 7, hy: -16, ln: .65, hd: -.3, fx: 18, bx: -15, wx: 16, wy: 9, sw: .6, ox: -9, oy: 3 }), 'in'], [30, P({ hx: 7, hy: -16, ln: .6, hd: -.3, fx: 18, bx: -15, wx: 15, wy: 11, sw: .8, ox: -9, oy: 4 })], [48, STANCE]], trail: [12, 21],
    ev: [[1, f => { f.from.at = f.x; Fx.add({ k: 'ring', x: f.x, y: GROUND + 1, c: f.S.en, s: 20, life: 46, ry: .25 }); }], [6, f => f.rush(clamp((abs(f.opp.x - f.x) - 34) / 11, 5, 10.5), 11)]], hits: [{ s: 15, e: 21, x: [-10, 60], y: [-80, 0], dmg: 13, st: 34, kb: 4.6, vy: -4.6, kd: 1, big: 1, el: 1, gd: 22 }] },
  orrynR: { dur: 11, keys: [[3, P({ hx: -3, hy: -18, ln: -.2, hd: .1, wx: -8, wy: 6, sw: 2.6, ox: 8, oy: -8 }), 'in'], [11, STANCE]] },
  // Zatrzymana Chwila: krąg wstrzymuje pociski rywala i spowalnia jego samego
  orrynD: { dur: 44, sp: 1, fire: 15, keys: [[10, HANDUP], [15, P({ hx: 2, hy: -15, ln: .4, hd: -.2, fx: 14, bx: -13, wx: -9, wy: 6, sw: 2.7, ox: 15, oy: 13 }), 'in'], [30, P({ hx: 2, hy: -15, ln: .38, hd: -.2, fx: 14, bx: -13, wx: -9, wy: 6, sw: 2.7, ox: 15, oy: 11 })], [44, STANCE]],
    ev: [[15, f => f.info.still(f, f.info.me(f))]] },
  // Wahadło: szeroki zamach pod sobą
  orrynA: { dur: 44, sp: 1, air: 1, hover: 28, fire: 8, keys: [[8, P({ ln: -.15, wx: -5, wy: -14, sw: -2.6, ox: 5, oy: -15 }, AIR)], [18, P({ ln: .35, hd: .3, wx: -8, wy: -8, sw: -2.5, ox: 9, oy: 9, fx: 6, fy: -11, bx: -5, by: -9 }, AIR), 'io'], [28, P({ ln: .2, hd: .2, wx: -8, wy: -8, sw: -2.5, ox: 13, oy: 4, fx: 6, fy: -10, bx: -5, by: -8 }, AIR)], [44, AIR]],
    ev: [[8, f => f.info.pend(f, f.info.me(f))]] },
  // Echo: zostawia cień, który powtórzy następną moc
  orrynB: { dur: 20, sp: 1, keys: [[6, P({ hx: -3, hy: -18, ln: .2, wx: -9, wy: 5, sw: 2.7, ox: 6, oy: -8 })], [10, P({ hx: 1, hy: -23, ln: -.1, hd: -.1, fx: 11, wx: 11, wy: 6, sw: -.7, ox: 14, oy: -6 }), 'in'], [20, STANCE]],
    ev: [[7, f => { Game.zones = Game.zones.filter(z => !(z.k === 'echo' && z.own === f)); Game.zones.push({ k: 'echo', own: f, x: f.x, y: 0, face: f.face, pose: { ...STANCE }, mn: '', n: 0, a: 0, t: 0, delay: 0, dur: f.info.shade.life, hit: null }); Fx.ring(f.x, f.gx - 30, f.S.en, 48, 18); Fx.ring(f.x, GROUND, f.S.en, 44, 18, .25); Fx.sparks(f.x, f.gx - 30, f.S.en, 14, 3); Snd.play('echo'); }]] },
  // Dwunasta
  orrynU: { ...MOVES.vaelisU, ev: [[3, f => { f.rush(18, 17); Snd.play('chime'); }]], hits: [{ ...MOVES.vaelisU.hits[0], dmg: 31 }] }
});
bigUlts('orryn');
// małe tryby lecące na boki
function cogs(x, y, n, sp, c = STYLES.orryn[0].arm) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * sp; Fx.add({ k: 'cog', x: x + rnd(-8, 8), y: y + rnd(-8, 8), vx: cos(a) * v, vy: sin(a) * v - 1.4, g: .18, drag: .985, life: rnd(30, 64), s: rnd(2, 5.5), a: rnd(TAU), w: rnd(-.3, .3), c }); } }
SHOT.gear = {
  side: 1, // blok zawsze działa twarzą do Orryna, także gdy zębatka przyjeżdża od cienia
  roll: 34, spin: 105,
  tick(s, dt, en) {
    if (s.who !== s.own) { s.who = s.own; s.t = 0; s.vx = sign(s.own.opp.x - s.x || 1) * 4.6; } // odbita paradą
    if (s.t > this.roll) s.vx *= pow(.8, dt); if (s.x < 26 || s.x > SW - 26) { s.x = clamp(s.x, 26, SW - 26); s.vx = 0; s.t = max(s.t, this.roll); } const run = abs(s.vx) > .3; s.d = s.vx ? sign(s.vx) : s.d || 1; s.a += (run ? s.vx / 13 : s.d * .34) * dt;
    if (chance((run ? .5 : .7) * dt)) Fx.sparks(s.x - s.d * 5, GROUND - 1, EN.gold, 1, 3, run ? -PI / 2 - s.d : -PI / 2, 1.6); if (s.t % 24 < dt) Snd.play('tick', 1.3);
    const o = s.own.opp, m = o.st === 'attack' && o.mv.hits, cut = m && m.some(h => !h.grab && o.t >= h.s && o.t < h.e && hit(o.box(h), { x: s.x - 11, y: s.y - 11, w: 22, h: 22 })); // cios rywala ją rozbija
    if (cut || s.t > this.roll + this.spin || (Game.phase !== 'fight' && !Game.cine)) { s.fade(); if (cut) { Fx.star(s.x, s.y, EN.gold, 26); Snd.play('block'); } }
  },
  draw(F, B, s) { const k = min(1, s.t / 6, (this.roll + this.spin + 8 - s.t) / 8), c = s.dim ? s.own.S.en : s.own.S.arm; B.disc(s.x, s.y, 21, s.own.S.en[3], 4); if (abs(s.vx) < .3) F.ring(s.x, s.y, 15.5, s.own.S.en[1], 15.5, 5, s.a * 1.7); cog(F, s.x, s.y, 14 * k, 10, s.a, c, s.dim ? 12 : 16); F.disc(s.x, s.y, 2.4, s.own.S.en[1]); },
  hit(s, en) { cogs(s.x, s.y, 9, 5, s.own.S.arm); Fx.ring(s.x, s.y, en, 42, 15); Fx.sparks(s.x, s.y, EN.gold, 20, 6); Game.shake(5); }
};
// krąg Zatrzymanej Chwili
ZONE.still = {
  go(z, en) { Fx.ring(z.x, GROUND, en, z.R * 1.5, 24, .25); Fx.ring(z.x, GROUND - 30, en, z.R * 1.2, 20); Fx.sparks(z.x, GROUND - 24, en, 24, 5); Snd.play('stasis'); Game.shake(4); Game.flash(z.own.S.flash, .2); },
  in(z, x, y, m = 6) { return hypot(x - z.x, y - GROUND + 14) < z.R + m; },
  tick(z, dt) {
    if (Game.cine) return; const o = z.own.opp, end = z.t >= z.delay + z.dur - 2; if (Game.phase !== 'fight') z.t = max(z.t, z.delay + z.dur - 14);
    if (!end && !o.dead && this.in(z, o.x, o.gx - 30)) o.slowT = 3;
    for (const s of Game.shots) if (s.own === o && !s.dead && this.in(z, s.x, s.y, 18)) { if (!s.froze) { s.froze = 1; Fx.ring(s.x, s.y, z.own.S.en, 24, 14); Snd.play('tick2'); } s.hold = 3; if (end) { s.dead = 1; Fx.sparks(s.x, s.y, o.S.en, 14, 3); } } // na koniec pociski gasną
  },
  draw(F, B, z, c) {
    const e = z.delay + z.dur - z.t, k = EASE.out(min(1, z.t / 9)) * min(1, e / 14), r = z.R * k, x = z.x, y = GROUND + 2, d = e < 40 && floor(e / 4) & 1 ? 5 : 10, T = z.t; if (r < 4) return; if (k < 1) z.pop = 1;
    B.disc(x, y, r, c[4], 6, r * .25); B.ring(x, y, r, c[1], r * .25); B.ring(x, y, r * .86, c[2], r * .21, 4, 0); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, u = i % 3 ? .74 : .64; B.line(x + sin(a) * r * u, y - cos(a) * r * u * .25, x + sin(a) * r * .84, y - cos(a) * r * .21, c[i % 3 ? 2 : 0], i % 3 ? 1 : 2); }
    B.line(x, y, x + sin(.9) * r * .6, y - cos(.9) * r * .15, c[1], 2); B.line(x, y, x - sin(.5) * r * .36, y - cos(.5) * r * .09, c[1], 2); // wskazówki stoją
    for (let i = 0; i <= 44; i++) { const a = PI + i / 44 * PI, X = x + cos(a) * r, Y = GROUND - 2 + sin(a) * r * 1.02; if (z.dim ? i % 3 : (i + floor(T / 9)) % 5) F.set(X, Y, c[i % 4 ? 2 : 1], d); if (i % 11 === 0) F.line(X, Y, x + cos(a) * r * .9, GROUND - 2 + sin(a) * r * .92, c[1], 1, 0, d); }
    for (let i = 0; i < 16; i++) { const a = PI + ((i * 7919) % 97) / 97 * PI, q = r * (.25 + ((i * 53) % 61) / 61 * .65); F.set(x + cos(a) * q, GROUND - 6 + sin(a) * q, c[i % 3 ? 1 : 0], 12); } // pyłki wiszą nieruchomo
  }
};
// wahadło; z = cień, bez niego wahadło jedzie razem z Orrynem
ZONE.pend = {
  go() { },
  arm(z) { const X = z.x, Y = GROUND + z.y - 40, l = min(78, GROUND - 13 - Y), a = z.a * z.face; return [X, Y, X + sin(a) * l * 1.02, Y + cos(a) * l]; },
  tick(z, dt) {
    const f = z.own, o = f.opp; if (!z.z) { if (f.st !== 'attack' || f.mn !== 'orrynA') { z.t = 1e9; return; } z.x = f.x; z.y = f.y; } z.a = lerp(-1.35, 1.35, EASE.io(clamp(z.t / z.dur, 0, 1)));
    const [X, Y, x, y] = this.arm(z); if (z.done || Game.cine || Game.phase !== 'fight') return; const b = o.hurt(), q = (u, r) => hit({ x: lerp(X, x, u) - r, y: lerp(Y, y, u) - r, w: r * 2, h: r * 2 }, b); if (!q(1, 15) && !q(.62, 8)) return;
    if (Game.strike(f, o, z.blow, [clamp(x, o.x - 12, o.x + 12), clamp(y, b.y + 6, b.y + b.h - 6)], o.x >= f.x ? 1 : -1, true)) { z.done = 1; if (!z.z) f.landedHit = true; }
  },
  draw(F, B, z, c) {
    const S = z.own.S, A = z.z ? c : S.arm, d = z.z ? 11 : 16, p = clamp(z.t / z.dur, 0, 1), a0 = z.a; for (let i = 7; i > 0; i--) { z.a = lerp(-1.35, 1.35, EASE.io(max(0, p - i * .035))); const [, , x, y] = this.arm(z); F.disc(x, y, 14 - i, c[i > 4 ? 3 : 2], 9 - i); } z.a = a0;
    const [X, Y, x, y] = this.arm(z); F.line(X, Y, x, y, A[4], 4, 0, d); F.line(X, Y, x, y, A[1], 2, 0, d); F.disc(X, Y, 4, A[2], d); F.disc(x, y, 14, A[4], d); F.disc(x, y, 12.6, A[2], d); F.disc(x - 1, y - 1, 10.6, A[1], d); F.disc(x, y, 7.6, A[3], d); F.disc(x, y, 6.4, c[1], d); F.disc(x, y, 3.6, c[0], d); for (let i = 0; i < 12; i++) F.set(x + sin(i * TAU / 12) * 9.4, y - cos(i * TAU / 12) * 9.4, A[4]);
  }
};
// cień Orryna: czeka na jego moc, odlicza i powtarza ją ze swojego miejsca
ZONE.echo = {
  buf: null, go() { },
  tick(z, dt) {
    const f = z.own, o = f.opp, E = f.info.shade; if (Game.cine) { z.t -= dt; return; } if (Game.phase !== 'fight') { z.t = max(z.t, z.delay + z.dur - 12); return; }
    if (!z.mn) { if (f.st === 'attack' && f.t < 4 && /^orryn[SFDA]$/.test(f.mn)) { z.mn = f.mn; z.n = E.wait; z.t = 0; z.dur = E.wait + 60; Fx.ring(z.x, GROUND - 74, f.S.en, 22, 14); } return; } // zapamiętał moc
    if (z.n > 0) { const was = z.n; z.n -= dt; for (const q of [59, 40, 20]) if (was > q && z.n <= q) Snd.play('tick', 1.15); if (z.n > 0) return; z.face = o.x >= z.x ? 1 : -1; z.x0 = z.x; Snd.play('tick2'); Snd.play('swing2', 'orryn'); Fx.ring(z.x, GROUND - 30, f.S.en, 40, 14); }
    const m = MOVES[z.mn], was = z.a; z.a += dt; evalKeys(STANCE, m.keys, z.a, z.pose); const at_ = k => was < k && z.a >= k, c = { x: z.x, y: z.y, face: z.face, k: E.dmg, z };
    if (z.mn === 'orrynS') { if (at_(m.fire)) f.info.gear(f, c); }
    else if (z.mn === 'orrynD') { if (at_(m.fire)) f.info.still(f, c); }
    else if (z.mn === 'orrynA') { z.y = -72 * (z.a < 8 ? EASE.out(z.a / 8) : z.a > 32 ? 1 - EASE.in(min(1, (z.a - 32) / 12)) : 1); if (at_(m.fire)) f.info.pend(f, { ...c, y: -72 }); }
    else { // Cofnięcie: skok z cięciem, trafia raz
      if (z.a > 6 && z.a <= 17) z.x = clamp(z.x + z.face * clamp((abs(o.x - z.x0) - 34) / 11, 5, 10.5) * dt, 24, SW - 24); const h = m.hits[0]; if (!z.did && z.a >= h.s && z.a < h.e && hit({ x: z.x + (z.face > 0 ? h.x[0] : -h.x[1]), y: GROUND + h.y[0], w: h.x[1] - h.x[0], h: h.y[1] - h.y[0] }, o.hurt()) && Game.strike(f, o, f.info.weak(h, c.k), [o.x, o.gx - 34], o.x >= f.x ? 1 : -1, true)) z.did = 1;
      if (at_(17)) { Fx.add({ k: 'slash', x: z.x + z.face * 34, y: GROUND - 34, a: z.face * .9, s: 44, w: 4, life: 12, c: f.S.en }); }
    }
    if (z.a >= m.dur - 6) z.dur = min(z.dur, z.t - z.delay + 8);
  },
  draw(F, B, z, c) {
    const f = z.own, L = this.buf || (this.buf = new PartBuf()), e = z.delay + z.dur - z.t, T = Game.time, D = (z.n > 0 || z.a > 0 ? 13 : 9) * min(1, z.t / 8, e / 10), cp = []; if (D < 1) return; const J = solve(z.pose); for (let i = 0; i < 8; i++) cp.push([J.cape[0] - i * 4.4, J.cape[1] + i * 2.6 + sin(T * .05 + i) * 1.5]);
    drawKnight(L, J, f.S, { cape: cp, plume: null, t: z.n > 0 ? T * 3 : 0, sway: 0, hot: z.a > 0, glow: 0 }); const px = L.px, x0 = -70, x1 = 74, y0 = -100, y1 = 12; Fx.ground(B, z.x, GROUND + 2, 22, z.n > 0 ? T * .12 : 0, c, 1);
    for (let y = y0; y < y1; y++) { if ((y + (T >> 2) & 3) === 0) continue; for (let x = x0; x < x1; x++) { const i = (y + FY0) * FW + x + FX0, p = px[i]; if (!p) continue; const ed = !px[i - 1] || !px[i + 1] || !px[i - FW] || !px[i + FW]; B.set(z.x + x * z.face, GROUND + z.y + y, ed ? c[1] : c[lum(p) > 130 ? 2 : lum(p) > 60 ? 3 : 4], ed ? min(16, D + 3) : D); } } // sama sylwetka w kolorze czasu, w paski
    if (z.a > 0) return; const X = z.x, Y = GROUND - 80, run = z.n > 0, k = run ? z.n / f.info.shade.wait : 1, hot = run && z.n < 24, R = hot ? 9 + (floor(z.n / 4) & 1) : 8, W2 = hot ? EN.fire : c; F.disc(X, Y, R + 1.4, W2[3]); F.disc(X, Y, R, run ? W2[4] : c[4]); // tarcza nad głową: jasny wycinek znika, aż cień uderzy
    if (run) for (let i = 0; i < 48; i++) { const q = i / 48; if (q < k) { const a = -q * TAU; F.line(X, Y, X + sin(a) * (R - 1), Y - cos(a) * (R - 1), W2[q > k - .04 ? 0 : 1]); } } else { F.line(X, Y, X, Y - 5, c[2]); F.line(X, Y, X + 3, Y, c[2]); } F.set(X, Y, W2[0]);
  }
};

// ── sceny ──
const BRASS = shade(STYLES.orryn[0].arm, .72), COPPER = shade(STYLES.orryn[0].trim, .72), RUST = ramp('#cc8a5c', '#96502f', '#6a3426', '#42241f', '#241618'), HOURS = P({ hx: -2, hy: -23, ln: -.08, hd: -.2, wx: -9, wy: 9, sw: 2.6, ox: 15, oy: -14 });
Object.assign(Big, {
  // wielka tarcza zegara; h, m = kąty wskazówek od XII, lit = ile godzin już świeci, o = { hands: 0 bez wskazówek, night: ciemna tarcza, d: przezroczystość }
  dial(L, x, y, r, h, m, en, lit = 0, o = {}) {
    if (r < 4) return; const d = o.d || 16, T = BRASS, N = o.night, F = N ? shade(en, .3) : shade(ramp('#fdf4dc', '#e8d8b0', '#c8b088', '#7c6450', '#3c3030'), .62), k = N ? en : F; L.disc(x, y, r * 1.12, T[4], d); L.disc(x, y, r * 1.09, T[2], d); L.ring(x, y, r * 1.06, T[0], r * 1.06, 0, 0, 1, d); L.disc(x, y, r, T[3], d); L.disc(x, y, r * .97, N ? F[4] : F[1], d); L.disc(x, y, r * .6, N ? shade(en, .2)[4] : F[0], d); L.ring(x, y, r * .6, N ? en[3] : F[2], r * .6, 0, 0, 1, d); L.ring(x, y, r * .9, N ? en[3] : F[3], r * .9, 0, 0, 1, d);
    for (let i = 0; i < 60; i++) if (i % 5) { const a = i * TAU / 60; L.set(x + sin(a) * r * .94, y - cos(a) * r * .94, N ? en[3] : F[3]); }
    for (let i = 1; i <= 12; i++) { const a = i * TAU / 12, on = i <= lit, c = on ? en[0] : N ? en[2] : F[4], q = (u, v) => [x + sin(a) * r * u + cos(a) * v, y - cos(a) * r * u + sin(a) * v], w = max(1, round(r * .035)); if (on) L.disc(...q(.76, 0), r * .13, en[2], 6); for (const v of i % 3 ? [0] : [-r * .045, r * .045]) L.line(...q(.67, v), ...q(.86, v), c, w, 0, d); }
    if (o.hands !== 0) this.hands(L, x, y, r, h, m, en, N ? en : [k[0], k[2], k[3], k[4], BLACK], d);
  },
  hands(L, x, y, r, h, m, en, c, d = 16) { clockHand(L, x, y, r * .56, h, max(1.4, r * .05), c, d); clockHand(L, x, y, r * .88, m, max(1.2, r * .038), c, d); L.disc(x, y, r * .075, BRASS[4], d); L.disc(x, y, r * .055, BRASS[1], d); },
  // zegar z kukułką: (x, y) = środek podstawy, op = otwarcie drzwi, dir = dokąd patrzy ptak, jaw = dziób, ext = jak daleko wysunął się ptak
  clockHouse(L, x, y, op, m, en, t, sq = 1) {
    const W2 = ramp('#7a4c32', '#583624', '#3e261f', '#291a1a', '#160f14'), p = (q, c) => L.poly(q.map(([u, v]) => [x + u * (2 - sq), min(GROUND + 5, y + v * sq)]), c), pt = (u, v) => [x + u * (2 - sq), y + v * sq];
    p([[-46, 0], [-46, -112], [46, -112], [46, 0]], W2[4]); p([[-43, 0], [-43, -110], [43, -110], [43, 0]], W2[2]); for (let i = 0; i < 6; i++) p([[-43 + i * 14.4, 0], [-43 + i * 14.4, -110], [-41.6 + i * 14.4, -110], [-41.6 + i * 14.4, 0]], W2[3]); p([[-46, 0], [-46, -8], [46, -8], [46, 0]], W2[1]);
    p([[-64, -106], [0, -160], [64, -106], [54, -100], [0, -146], [-54, -100]], W2[4]); p([[-60, -106], [0, -157], [60, -106], [54, -103], [0, -149], [-54, -103]], BRASS[2]); p([[-60, -106], [0, -157], [0, -154], [-57, -104]], BRASS[0]); p([[-44, -108], [0, -146], [44, -108]], W2[1]); cog(L, ...pt(0, -122), 11, 9, t * .05, BRASS);
    this.dial(L, ...pt(0, -84), 24 * (sq < 1 ? sq : 1), -.4, m, en, 0);
    p([[-26, -8], [-26, -54], [26, -54], [26, -8]], W2[4]); if (op > .04) p([[-24, -8], [-24, -52], [24, -52], [24, -8]], BLACK); const w = 24 * (1 - op * .8); // dwoje drzwi
    p([[-24, -8], [-24, -52], [-24 + w, -52 + op * 3], [-24 + w, -8 - op * 3]], W2[1]); p([[24, -8], [24, -52], [24 - w, -52 + op * 3], [24 - w, -8 - op * 3]], W2[1]); if (op < .5) { for (const s of [-1, 1]) { p([[s * 20, -13], [s * 20, -47], [s * (22 - w), -47], [s * (22 - w), -13]], W2[3]); p([[s * 18.6, -15], [s * 18.6, -45], [s * (23.4 - w), -45], [s * (23.4 - w), -15]], W2[2]); p([[s * 12, -22], [s * 7, -30], [s * 12, -38], [s * 17, -30]], BRASS[2]); p([[s * 12, -25], [s * 9, -30], [s * 12, -35], [s * 15, -30]], W2[4]); } L.disc(...pt(-4, -29), 1.6, BRASS[0]); L.disc(...pt(4, -29), 1.6, BRASS[0]); }
    for (const [s, l] of [[-1, 26 + sin(t * .02) * 5], [1, 26 - sin(t * .02) * 5]]) if (y > GROUND - 4) { /* szyszki na łańcuchach */ L.line(...pt(s * 52, -100), ...pt(s * 52, -100 + l), BRASS[3], 1, 2); p([[s * 52 - 4, -100 + l], [s * 52 + 4, -100 + l], [s * 52 + 3, -88 + l], [s * 52, -84 + l], [s * 52 - 3, -88 + l]], W2[0]); }
  },
  // mechaniczna kukułka na sprężynie: (x0, y0) = drzwi, (x, y) = głowa, d = kierunek
  bird(L, x0, y0, x, y, d, jaw, en, hot) {
    const l = abs(x - x0), n = max(3, round(l / 9)), P2 = (q, c) => L.poly(q.map(([u, v]) => [x + u * d, y + v]), c); for (let i = 0; i < n; i++) { const a = lerp(x0, x - d * 14, i / n), b = lerp(x0, x - d * 14, (i + 1) / n), y1 = lerp(y0, y + 6, i / n), y2 = lerp(y0, y + 6, (i + 1) / n); L.line(a, y1 - 7, b, y2 + 7, BRASS[4], 4); L.line(a, y1 + 7, b, y2 - 7, BRASS[4], 4); L.line(a, y1 - 7, b, y2 + 7, BRASS[1], 2); L.line(a, y1 + 7, b, y2 - 7, BRASS[2], 2); L.disc((a + b) / 2, (y1 + y2) / 2, 2, BRASS[0]); }
    const C = shade(STYLES.orryn[0].cloth, .8); P2([[-30, -2], [-16, -10], [2, -14], [14, -8], [12, 8], [-4, 16], [-18, 10]], C[4]); P2([[-27, -1], [-15, -8], [2, -12], [12, -7], [10, 6], [-4, 13], [-16, 8]], C[2]); P2([[-15, -8], [2, -12], [12, -7], [4, -4], [-10, -3]], C[1]); P2([[-20, -2], [-4, -5], [2, 2], [-8, 8], [-18, 5]], BRASS[2]); P2([[-18, -1], [-5, -3], [0, 2], [-8, 4]], BRASS[1]); for (let i = 0; i < 3; i++) L.line(x + (-17 + i * 5) * d, y + 1 + i, x + (-12 + i * 5) * d, y + 6, BRASS[4]);
    const a = jaw * 7; P2([[10, -5], [30, -5 - a], [32, -2 - a], [12, 1]], BRASS[4]); P2([[10, -4], [28, -4 - a], [12, 0]], BRASS[0]); P2([[10, 1], [28, 1 + a], [26, 4 + a], [9, 5]], BRASS[4]); P2([[10, 1], [25, 2 + a], [10, 4]], BRASS[2]); L.disc(x + 6 * d, y - 5, 4, BLACK); L.disc(x + 6 * d, y - 5, 3, hot ? EN.fire[1] : en[1]); L.disc(x + 7 * d, y - 5, 1.2, BLACK); for (const u of [-2, 1, 4]) P2([[u - 2, -11], [u - 6, -20], [u + 2, -12]], C[0]);
  }
});
// tykanie z pauzą: krok wskazówki z lekkim odbiciem
const tock = (G, k, to, n = 5) => { Game.tween(G, { [k]: to }, n, 'back'); Snd.play('tick2'); };
Object.assign(Cine, {
  // ── Dwunasta: dwanaście cięć z dwunastu godzin tarczy, każde to jedno uderzenie zegara ──
  *'=orryn'(a, v, d) {
    const en = a.S.en, X = clamp(v.x, 60, SW - 60), Y = GROUND - 66, G = { r: 0, n: 0, h: 0, m: 0 }; Game.tween(v, { x: X, y: -30 }, 10, 'out'); this.cam(X, Y + 4, 1.42, 0, .25);
    Game.paint = (F, B) => { B.disc(X, Y, G.r * 1.5, en[4], 6); Big.dial(B, X, Y, G.r, G.h, G.m, en, G.n, { night: 1 }); }; Game.tween(G, { r: 72 }, 14, 'back'); Snd.play('stasis'); yield 14; const ps = [MOVES.L1, MOVES.H, MOVES.L2, MOVES.aL], N = [11, 10, 9, 8, 7, 7, 6, 6, 5, 5, 5];
    for (let i = 1; i <= 12; i++) {
      const q = i * TAU / 12, s = sin(q), c = cos(q); if (i === 12) { yield 12; Snd.play('heart'); yield 16; } a.addGhost(); a.x = X + (abs(s) < .3 ? -d * 34 : s * 62); a.y = min(0, -(66 + c * 46 - 32)); a.face = a.x < X ? 1 : -1; a.pose = { ...ps[i & 3].keys[1][1] }; a.play([[30, a.pose]]); G.n = i; Game.tween(G, { m: q }, 3, 'out'); G.h = q / 12;
      Snd.play('chime'); if (i % 3 === 0 && i < 12) { v.pose = { ...POSE.hit }; this.ink(a, v, q + PI / 2, X, v.gx - 32); yield 6; Game.ink = null; }
      if (i < 12) { jolt(a, v, i, i % 3 === 0, X + s * 8, v.gx - 32 - c * 8); Fx.add({ k: 'slash', x: X, y: v.gx - 32, a: q + PI / 2, s: 92, w: 5, life: 13, c: en }); Fx.ring(X + s * 58, Y - c * 58, en, 26, 12); yield N[i - 1]; }
    }
    v.pose = { ...POSE.hit2 }; v.build(); this.ink(a, v, PI / 2, X, v.gx - 32); Game.flash(a.S.flash, .5); yield 20; Game.ink = Game.paint = null; cogs(X, Y, 40, 8); v.x = X; a.y = 0; for (let i = 0; i < 3; i++) Fx.ring(X, Y, en, 90 + i * 50, 20 + i * 6);
  },
  // ── Wielki Zegar: rywal przechodzi między trybami olbrzymiego mechanizmu, a na końcu trafia go wskazówka ──
  *'+orryn'(a, v, d, en) {
    const X = clamp(v.x, 120, SW - 120), G = { k: 0, c: 0, a: 0, sp: .012, r: 0, m: -PI / 2, h: 0, ax: 0, bl: 0 }, sky = ramp('#4c6a70', '#34505a', '#243a46', '#182834', '#101a24'); Game.tween(v, { x: X }, 14, 'io'); let on = 0; const gy = g => GROUND + 6 + (1 - G.k) * 190 - g;
    const back = [[-128, 30, 58, 16, 1, COPPER, .7], [122, 66, 50, 14, -1.15, BRASS, .3], [-58, 128, 34, 10, -1.7, COPPER, .1], [64, 138, 26, 9, 2.1, COPPER, .5], [170, 0, 40, 12, 1.4, COPPER, 0]];
    Game.paint = (F, B) => { const t = Game.time; Big.clouds(B, G.c, sky, t); if (G.r > 0) { B.disc(X, GROUND - 96, G.r * 1.35, en[4], 6); Big.dial(B, X, GROUND - 96, G.r, G.h, G.m, en, on > 1 ? 12 : 0, { night: 1, hands: on > 1 ? 0 : 1 }); } if (G.k > 0) { under(B, () => { back.forEach(([u, g, r, n, s, c, q]) => cog(B, X + u, gy(g), r, n, G.a * s + q, shade(c, .62))); cog(B, X - 37, gy(74), 44, 13, G.a * 1.3, BRASS); }, GROUND + 6); under(F, () => cog(F, X + 41, gy(74), 44, 13, -G.a * 1.3 + .24, BRASS), GROUND + 6); }
      if (G.bl) { const s = sin(G.bl), c = cos(G.bl), x0 = X, y0 = GROUND - 206; clockHand(F, x0, y0, 184, PI - G.bl, 7, en); F.disc(x0, y0, 12, BRASS[2]); } };
    Game.hook = () => { G.a += G.sp * Game.ts; if (G.k > 0 && G.k < .97) { Game.shake(3); Fx.debris(X + rnd(-150, 150), GROUND, 1, 5); } if (G.sp > .05 && chance(.7)) Fx.sparks(X + rnd(-4, 6), GROUND - 74 + rnd(-30, 30), EN.gold, 3, 5); };
    this.wide(a, v, 1.08, .12); a.play([[14, HOURS, 'back']]); Snd.play('gong'); Game.tween(G, { c: 1 }, 26); Game.tween(a, { x: clamp(X - d * 118, 30, SW - 30) }, 24, 'io'); yield 16; Snd.play('gears'); Game.tween(G, { k: 1 }, 34, 'out'); v.play([[10, POSE.hit2], [30, SCARED]]); yield 36;
    // tryb podrywa rywala, a potem wciąga go między zęby
    Game.tween(G, { sp: .075 }, 20, 'in'); Snd.play('grab'); jolt(a, v, 0, 0); Game.tween(v, { x: X - 62, y: -70 }, 12, 'out'); v.play([[6, { ...POSE.air, sp: -1 }], [40, { ...POSE.air, sp: -1.8 }]]); yield 12; Game.tween(v, { x: X - 34, y: -122 }, 13, 'io'); this.chase(X, GROUND - 92, 1.16, d * .02, .1); yield 13; Game.tween(v, { x: X + 2, y: -112 }, 9, 'in'); yield 10; Snd.play('gears');
    const S = [[0, -96], [3, -84], [-1, -73], [3, -62], [-1, -51], [2, -40], [0, -30], [1, -22]]; for (let i = 0; i < S.length; i++) { G.sp = i & 1 ? .11 : .03; Game.tween(v, { x: X + S[i][0], y: S[i][1] }, 4, 'in'); joltAir(a, v, i, i % 3 === 2); v.shakeX = 2; Snd.play(i & 1 ? 'clock' : 'block'); cogs(X, GROUND - 74, 3, 5); Fx.sparks(X, v.gx - 32, EN.gold, 16, 7); this.chase(X, GROUND - 92 + i * 3, 1.18 + i * .02, (i & 1 ? 1 : -1) * .012, .25); yield 6; }
    G.sp = .13; Game.tween(v, { y: 0 }, 6, 'in'); yield 6; v.play([[3, POSE.down]]); jolt(a, v, 1, 1); Fx.dust(X, GROUND, 14); Game.tween(G, { sp: .004 }, 26, 'out'); yield 14; v.play([[20, POSE.kneel, 'io']]);
    // tryby chowają się, za rywalem wschodzi tarcza: trzy tyknięcia do północy
    Game.tween(G, { k: 0 }, 30, 'in'); Game.tween(G, { r: 88 }, 28, 'back'); G.h = -.12; G.m = -TAU * 3 / 60; this.chase(X, GROUND - 84, 1.12, 0, .1); a.play([[14, HOURS]]); yield 34; for (let i = 2; i >= 0; i--) { tock(G, 'm', -TAU * i / 60); if (!i) G.h = 0; Game.shake(2); yield 15 - (2 - i) * 2; } Snd.play('chime'); on = 1; Game.flash(a.S.flash, .5); yield 14;
    on = 2; a.play([[5, MOVES.orrynF.keys[2][1], 'in'], [40, MOVES.orrynF.keys[2][1]]], [0, 6]); G.bl = -d * 2.2; Game.tween(G, { bl: d * .02 }, 13, 'in'); Snd.play('pendulum'); yield 13; for (let i = 0; i < 4; i++) { jolt(a, v, i, 1, X, GROUND - 30); if (!i) { Snd.play('chime'); Snd.play('quake'); Fx.crack(X, en, 120); Fx.sparks(X, GROUND - 24, en, 70, 10); } cogs(X, GROUND - 20, 10, 8); Fx.ring(X, GROUND, en, 90 + i * 40, 20, .22); Game.shake(14); yield 4; }
  },
  // ── Cofnięty Czas: ta sama seria w przód, wstecz i jeszcze raz w przód, coraz szybciej ──
  *'+orryn3'(a, v, d, en) {
    const X = clamp(v.x, 110, SW - 110), R = [], H2 = []; let rec = 1, i0 = 0, mode = 0; Game.tween(v, { x: X }, 9, 'io'); const snap = () => R.push([a.x, a.y, a.face, { ...a.pose }, v.x, v.y, v.face, { ...v.pose }]);
    const show = k => { const r = R[clamp(floor(k), 0, R.length - 1)]; [a.x, a.y, a.face, , v.x, v.y, v.face] = r; a.an = v.an = null; a.pose = { ...r[3] }; v.pose = { ...r[7] }; a.J = solve(a.pose); v.J = solve(v.pose); };
    Game.hook = () => { if (rec) snap(); else if (mode) show(i0); }; Game.paint = (F, B) => { const t = Game.time, y = GROUND - 92; B.disc(X, y, 78, en[4], 5); B.ring(X, y, 78, en[3], 78); B.ring(X, y, 70, en[3], 70); for (let i = 0; i < 12; i++) { const q = i * TAU / 12; B.line(X + sin(q) * 62, y - cos(q) * 62, X + sin(q) * 69, y - cos(q) * 69, en[i % 3 ? 3 : 1], i % 3 ? 1 : 2); } const u = (rec ? R.length : i0) * TAU / 60; clockHand(B, X, y, 44, u / 12, 2.4, [en[1], en[2], en[3], en[3], en[4]]); clockHand(B, X, y, 64, u, 2, [en[1], en[2], en[3], en[3], en[4]]); if (mode === 1) for (let i = 0; i < 9; i++) F.line(Cam.ox, (t * 7 + i * 31) % H, Cam.ox + W, (t * 7 + i * 31) % H, en[2], 1, 0, 4); };
    const blow = (i, big, air) => { H2.push([R.length, big, v.x, v.gx - 32]); (air ? joltAir : jolt)(a, v, i, big); Fx.add({ k: 'slash', x: v.x, y: v.gx - 32, a: [.4, -.5, .1, 1.2, -.3, 1.5][i % 6], s: 76, w: 5, life: 12, c: en }); };
    // w przód: sześć ciosów
    this.wide(a, v, 1.16, .16); Snd.play('tick2'); a.play([[8, IAI]]); yield 10; Snd.play('dash'); a.ghost = 14; a.play([[4, MOVES.orrynF.keys[2][1], 'in'], [20, MOVES.orrynF.keys[2][1]]], [0, 6]); Game.tween(a, { x: X + d * 44 }, 5, 'in'); yield 5; blow(0, 0); yield 9; a.face = -d; a.play([[4, MOVES.L2.keys[1][1], 'in'], [20, MOVES.L2.keys[2][1]]], [0, 6]); yield 3; blow(1, 0); yield 9;
    a.ghost = 12; Game.tween(a, { x: X - d * 46 }, 5, 'in'); a.play([[5, MOVES.L3.keys[1][1], 'in'], [20, MOVES.L3.keys[1][1]]]); Snd.play('dash'); yield 5; a.face = d; blow(2, 1); yield 9; a.play([[4, MOVES.launch.keys[1][1], 'in'], [20, MOVES.launch.keys[2][1]]], [0, 7]); yield 3; blow(3, 1, 1); Game.tween(v, { y: -78 }, 13, 'out'); Game.tween(a, { y: -66, x: X - d * 36 }, 13, 'out'); yield 13;
    a.play([[4, MOVES.aL.keys[1][1], 'in'], [20, MOVES.aL.keys[1][1]]], [0, 6]); yield 3; blow(4, 0, 1); yield 9; a.play([[5, MOVES.aH.keys[0][1]], [9, MOVES.aH.keys[1][1], 'in']], [4, 12]); yield 8; blow(5, 1, 1); Game.tween(v, { y: 0 }, 7, 'in'); Game.tween(a, { y: 0 }, 9, 'in'); yield 7; Snd.play('heavy', 'orryn'); Fx.dust(X, GROUND, 12); Fx.crack(X, en, 60); Game.shake(12); v.play([[2, POSE.down]]); yield 12;
    // stop. Wskazówki ruszają do tyłu
    rec = 0; mode = 0; i0 = R.length - 1; Snd.play('stasis'); Game.flash(a.S.flash, .45); a.play([[40, a.pose]]); a.play([[10, HOURS, 'back']]); v.tint = en; v.tintK = .35; yield 26; Snd.play('undo'); mode = 1; Game.warp = { a: 2 }; const run = function* (sp, dir) { while (dir > 0 ? i0 < R.length - 1 : i0 > 0) { const p = i0; i0 = clamp(i0 + dir * sp, 0, R.length - 1); for (const [k, big, x, y] of H2) if (dir > 0 ? p < k && i0 >= k : p > k && i0 <= k) { v.flash = 4; v.flashC = en[1]; Fx.star(x, y, en, big ? 44 : 30); Fx.sparks(x, y, en, 24, 7); Fx.add({ k: 'slash', x, y, a: rnd(PI), s: 80, w: 5, life: 11, c: en }); Fx.ring(x, y, en, 46, 13); Snd.play(big ? 'heavy' : 'hit', a.char); Snd.play('clock'); Game.shake(big ? 10 : 6); } if (floor(i0) % 4 === 0) { a.addGhost(); } yield 1; } };
    yield* run(1.7, -1); mode = 2; Game.warp = null; v.tintK = .6; Snd.play('tick2'); Game.flash('#ffffff', .4); yield 10; Snd.play('dash'); yield* run(3.4, 1); Snd.play('chime'); v.tint = null; v.tintK = 0;
    mode = 0; a.y = 0; v.y = 0; Game.hook = null; a.x = X - d * 52; a.face = d; a.play([[10, MOVES.H.keys[0][1], 'io'], [15, MOVES.H.keys[1][1], 'in']], [10, 18]); yield 14; this.ink(a, v, .7 * d, X, GROUND - 30); yield 12; Game.ink = null; cogs(X, GROUND - 30, 30, 8);
  },
  // ── finisher 1: Starość: lata mijają w kilka sekund, zbroja rdzewieje i rozpada się od jednego dotknięcia ──
  *orryn0(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { r: 0, m: 0, sp: .02, sun: 0, on: 0, d: 0 }, Y = GROUND - 114; this.apart(a, v, 74);
    Game.paint = (F, B) => { if (G.on) { for (const [o, c, r] of [[0, EN.gold, 11], [PI, EN.frost, 8]]) { const q = G.sun + o, x = X - cos(q) * 168, y = GROUND - 30 - sin(q) * 116; if (sin(q) > 0) { B.disc(x, y, r * 1.9, c[2], 5); B.disc(x, y, r, c[1], 16 * G.on); if (o) B.disc(x + 4, y - 2, r * .8, c[3], 12 * G.on); } } } if (G.r > 0) { B.disc(X, Y, G.r * 1.6, en[4], 5); Big.dial(B, X, Y, G.r, G.m / 12, G.m, en, 0, { night: 1 }); } };
    Game.hook = () => { G.m += G.sp * Game.ts; G.sun += G.sp * .32 * Game.ts; if (G.d && chance(G.d)) { const y = v.gx - rnd(6, 58); Fx.add({ k: 'px', x: X + rnd(-13, 13), y, vx: rnd(-.4, .4), vy: rnd(.2), g: .05, life: rnd(40, 80), s: irnd(1, 2), c: RUST, col: pick(RUST), floor: GROUND + rnd(8) }); } };
    this.cam((a.x + X) / 2, GROUND - 78, 1.16); a.play([[16, HOURS, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); this.jets(a, 10); Game.tween(G, { r: 34 }, 26, 'back'); yield 40; a.mcT = 0; Snd.play('stasis'); G.on = 1; v.play([[12, SCARED]]); for (let i = 0; i < 3; i++) { Snd.play('tick2'); yield 13 - i * 2; }
    // godziny, dni, lata
    v.fix = true; Snd.play('rust'); Game.tween(G, { sp: .85 }, 60, 'in'); v.tint = RUST; Game.tween(v, { tintK: .5 }, 70, 'io'); v.play([[34, P({ ln: .28, hd: .25, hx: -2, wx: 9, wy: 11, sw: .6, ox: 6, oy: 12 }), 'io'], [70, P({ hy: -18, ln: .5, hd: .45, fx: 9, bx: -10, wx: 14, wy: 12, sw: 1.5, sl: .7, ox: 14, oy: 10 }), 'io']]); this.chase(X - d * 18, GROUND - 76, 1.22, 0, .06); for (let i = 0; i < 9; i++) { G.d = i / 8; if (i % 2) Snd.play('tick'); yield 8; }
    G.sp = 1; Game.tween(v, { tintK: .98 }, 60, 'io'); v.play([[50, P({ hy: -13, ln: .72, hd: .6, fx: 9, bx: -13, ba: .7, wx: 13, wy: 14, sw: 1.55, sl: .5, ox: 12, oy: 13 }), 'io']]); G.d = 1; for (let i = 0; i < 8; i++) { if (i === 4) { cogs(X, v.gx - 40, 1, 1, RUST); Snd.play('rust'); } if (i % 3 === 2) { Snd.play('stone'); v.shakeX = 2; Fx.sparks(X + rnd(-10, 10), v.gx - rnd(20, 50), RUST, 8, 2); } yield 8; }
    // cisza: zegar staje
    Game.tween(G, { sp: 0 }, 18, 'out'); G.d = .06; v.freezeCape = true; a.aura = a.gcT = 0; yield 20; Snd.play('tick2'); G.sp = 0; Game.tween(G, { on: 0 }, 20); yield 26; Game.tween(a, { x: X - d * 42 }, 40, 'io'); a.play([[10, WALK[0]], [20, WALK[1]], [30, WALK[2]], [42, STANCE]]); for (let i = 0; i < 3; i++) { Snd.play('step', 'orryn'); yield 13; } this.chase(X - d * 8, GROUND - 44, 1.75, 0, .08); Snd.play('heart'); yield 30;
    // jedno stuknięcie palcem
    a.play([[16, P({ hx: 0, ln: .12, hd: .1, wx: -9, wy: 9, sw: 2.6, ox: 8, oy: -4 }), 'io'], [21, P({ hx: 2, ln: .22, hd: .1, fx: 13, wx: -9, wy: 9, sw: 2.6, ox: 19, oy: -2 }), 'in'], [60, P({ hx: 2, ln: .22, hd: .1, fx: 13, wx: -9, wy: 9, sw: 2.6, ox: 18, oy: -2 })]]); yield 21; Snd.play('tick'); Fx.star(X - d * 9, v.gx - 34, en, 12); yield 22;
    v.pose.hd = .7; v.build(); Snd.play('shatter'); Snd.play('boom'); Snd.play('rust'); Game.shake(16); Game.flash('#e8a878', .5); G.r = 0; cogs(X, Y, 26, 6); v.shatter({ v: 1.5, vx: d * .5, vy: -.2, g: .09, c: RUST, life: 1.5, sweep: .5 }); for (let i = 0; i < 46; i++) Fx.add({ k: 'smoke', x: X + rnd(-14, 14), y: GROUND - rnd(56), vx: d * rnd(.2, 2.2), vy: -rnd(.1, .8), drag: .97, life: rnd(40, 100), s: rnd(4, 10), c: RUST, wait: rnd(24) }); Fx.ring(X, GROUND, RUST, 110, 30, .22); this.chase(X, GROUND - 48, 1.5, 0, .1); G.d = 0; yield 34; a.play([[20, STANCE, 'io']]); yield 24; Game.hook = Game.paint = null; v.freezeCape = false; v.tint = null; v.tintK = 0;
  },
  // ── finisher 2: Zatrzymany: świat staje w pół ruchu, a Orryn spokojnie obchodzi rywala dookoła ──
  *orryn1(a, v) {
    const d = a.face, en = a.S.en, G = { r: 0, k: 0 }, S = [], M = Array.from({ length: 34 }, () => [rnd(-150, 150), rnd(-150, -4), irnd(0, 2)]); this.apart(a, v, 104); yield 14; const X = a.x + d * 62;
    Game.paint = (F, B) => { if (G.k <= 0) return; B.px.fill(0); for (let i = 5; i > 0; i--) B.disc(X, GROUND - 40, G.r * i / 5, en[4], 3); B.ring(X, GROUND + 2, min(120, G.r), en[2], min(120, G.r) * .22); for (let i = 0; i < 12; i++) { const q = i * TAU / 12, r = min(120, G.r); B.line(X + sin(q) * r * .84, GROUND + 2 - cos(q) * r * .18, X + sin(q) * r * .95, GROUND + 2 - cos(q) * r * .21, en[i % 3 ? 2 : 0], i % 3 ? 1 : 2); }
      for (const [x, y, s] of M) { F.set(X + x, GROUND + y, en[s]); if (s < 2) F.set(X + x + 1, GROUND + y, en[s + 1]); }
      for (const s of S) { const u = cos(s.a), w = sin(s.a), l = s.l, q = s.lit ? 0 : 1; F.poly([[s.x - u * l, s.y - w * l], [s.x - w * 2.6, s.y + u * 2.6], [s.x + u * l, s.y + w * l], [s.x + w * 2.6, s.y - u * 2.6]], en[2 - q]); F.line(s.x - u * l * .9, s.y - w * l * .9, s.x + u * l * .9, s.y + w * l * .9, en[0]); for (let i = 0; i < 7; i++) F.set(s.x + u * l * (i / 3.5 - 1) - w * (3 + i % 3 * 2), s.y + w * l * (i / 3.5 - 1) + u * (3 + i % 3 * 2), en[1]); } };
    // rywal rzuca się do ostatniego ataku
    this.cam((a.x + v.x) / 2, GROUND - 52, 1.4); Snd.play('heart'); v.play([[14, P({ hx: -5, hy: -15, ln: .5, bx: -15, wx: -9, wy: 2, sw: 2.9, ox: 11, oy: 3 })]]); yield 20; v.fix = true; Snd.play('dash'); v.ghost = 16; v.play([[8, P({ ln: .1, wx: 1, wy: -18, sw: -2.4, ox: 9, oy: -9, fx: 8, fy: -9, bx: -8, by: -7 }, AIR)], [20, P({ ln: .5, hd: -.3, wx: 12, wy: -8, sw: -.9, ox: -8, oy: -3, fx: 10, fy: -10, bx: -11, by: -5 }, AIR), 'in']]); Game.tween(v, { x: X, y: -26 }, 17, 'out'); yield 14; a.play([[4, HANDUP, 'in']]); yield 4;
    // stop
    v.freeze = true; v.ghost = 0; v.ghosts.length = 0; v.shakeX = 0; Fx.clear(); Snd.play('stasis'); Game.flash('#ffffff', .7); G.k = 1; Game.dimT = .86; Game.tween(G, { r: 260 }, 24, 'out'); Game.shake(8); yield 40; Snd.play('tick2'); this.cam(X, GROUND - 56, 1.62, 0, .06); a.fix = true; a.play([[16, STANCE, 'io']]); yield 22;
    const walk = (x, n) => { a.face = x > a.x ? 1 : -1; Game.tween(a, { x }, n, 'lin'); const K = []; for (let i = 0; i < floor(n / 8); i++) K.push([8 * (i + 1), WALK[i % 3]]); K.push([n + 6, STANCE]); a.play(K); }, cut = (face, q, y, p) => { a.face = face; a.play([[9, MOVES.L1.keys[0][1], 'io'], [15, p, 'in'], [28, p], [36, STANCE]], [9, 17]); return { x: X + rnd(-3, 3), y: GROUND - 26 + y, a: q, l: 34 }; };
    let s = cut(d, .5 * d, -36, MOVES.L1.keys[1][1]); yield 13; S.push(s); Snd.play('slice'); yield 20; walk(X + d * 44, 40); for (let i = 0; i < 3; i++) { Snd.play('step', 'orryn'); yield 14; } // przechodzi obok, jakby nigdy nic
    s = cut(-d, -.45 * d, -26, MOVES.L2.keys[1][1]); yield 13; S.push(s); Snd.play('slice'); yield 18; s = cut(-d, .1, -44, MOVES.L3.keys[1][1]); yield 13; S.push(s); Snd.play('slice'); yield 22;
    a.play([[14, P({ ln: -.05, hd: .3, wx: -9, wy: 8, sw: 2.6, ox: 9, oy: -2 }), 'io'], [30, P({ ln: -.05, hd: .35, wx: -9, wy: 8, sw: 2.6, ox: 9, oy: -3 })]]); Snd.play('tick'); yield 15; Snd.play('tick'); yield 15; // sprawdza godzinę
    walk(X - d * 40, 40); for (let i = 0; i < 3; i++) { Snd.play('step', 'orryn'); yield 14; } s = cut(d, 1.45, -32, MOVES.H.keys[1][1]); yield 13; S.push(s); Snd.play('slice'); yield 18; s = cut(d, -.9 * d, -30, MOVES.launch.keys[1][1]); yield 13; S.push(s); Snd.play('slice'); yield 24;
    // odchodzi i odwraca się plecami
    walk(X - d * 76, 34); for (let i = 0; i < 3; i++) { Snd.play('step', 'orryn'); yield 12; } this.cam(X - d * 30, GROUND - 50, 1.5, 0, .1); a.play([[14, P({ hx: 0, hy: -22, ln: 0, hd: .1, wx: -7, wy: 10, sw: 2.2, ox: 10, oy: -12 }), 'io']]); Snd.play('heart'); yield 38; for (let i = 0; i < 3; i++) { Snd.play('tick2'); yield 12; }
    a.play([[3, P({ hx: 0, hy: -22, ln: 0, hd: .1, wx: -7, wy: 10, sw: 2.2, ox: 12, oy: -4 }), 'in']]); Snd.play('chime'); yield 3; v.freeze = false; for (let i = 0; i < S.length; i++) { S[i].lit = 1; jolt(a, v, i, i > 2, S[i].x, S[i].y); Fx.add({ k: 'slash', x: S[i].x, y: S[i].y, a: S[i].a, s: 110, w: 7, life: 14, c: en }); yield 3; } G.k = 0; S.length = 0; v.pose = { ...POSE.hit }; v.build(); this.ink(a, v, .5 * d, X, v.gx - 32); yield 22; Game.ink = null; Game.dimT = .5;
    Snd.play('boom'); Snd.play('shatter'); Game.flash('#ffffff', 1); Game.shake(30); Game.ts = .5; Fx.boom(X, GROUND - 56, en, 2); v.shatter({ v: 7, vy: -1.5, c: en, hot: .4, life: 1.2 }); cogs(X, GROUND - 56, 30, 7); for (let i = 0; i < 3; i++) Fx.ring(X, GROUND - 50, en, 100 + i * 50, 22 + i * 6); yield 18; Game.ts = 1; yield 34; Game.paint = null; a.face = d; a.play([[18, STANCE, 'io']]); yield 18;
  },
  // ── finisher 3: Kukułka ──
  *orryn2(a, v) {
    const d = a.face, en = a.S.en, X = clamp(v.x, 110, SW - 110), hx = X + d * 74, G = { y: -40, op: 0, m: -.8, bx: hx, by: GROUND - 32, jaw: 0, out: 0, sq: 1, on: 0 }; let hel = 0; this.apart(a, v, 74); Game.tween(v, { x: X }, 12, 'io'); const peck = n => { Game.tween(G, { bx: X + d * 16, jaw: 0 }, n, 'in'); }, home = n => Game.tween(G, { bx: hx - d * 6, jaw: .6 }, n, 'out');
    Game.paint = (F, B) => { if (!G.on) return; Big.clockHouse(B, hx, G.y, G.op, G.m, en, Game.time, G.sq); if (G.out) { const L = G.out > 1 ? F : B; Big.bird(F, hx, GROUND - 28, G.bx, G.by, -d, G.jaw, en, G.out > 2); if (hel) helmet(F, v, G.bx - d * 26, G.by + 8 + hel, 1, 0, p => dark(p, .6)); } };
    this.cam((a.x + X) / 2, GROUND - 52, 1.42); a.play([[16, HOURS, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); this.jets(a, 10); yield 36; a.mcT = 0; this.cam(X + d * 6, GROUND - 78, 1.12, 0, .12); G.on = 1; Game.tween(G, { y: GROUND + 4 }, 11, 'in'); Snd.play('dive'); yield 11; Snd.play('quake'); Snd.play('gears'); Game.shake(16); Fx.dust(hx, GROUND, 24); Fx.debris(hx, GROUND, 20, 6); v.play([[5, POSE.hit2], [22, STANCE]]); yield 26;
    v.face = d; v.play([[10, STANCE]]); yield 12; for (let i = 0; i < 4; i++) { tock(G, 'm', -.6 + i * .2); yield 14; } // rywal ogląda się na zegar, a ten bije pełną godzinę
    Snd.play('chime'); Game.shake(4); yield 12; G.out = 1; Game.tween(G, { op: 1 }, 5, 'back'); Snd.play('coffin'); yield 6; G.jaw = .6; G.bx = hx; for (let i = 0; i < 3; i++) { home(7); if (!i) { G.bx = hx; yield 6; } Snd.play('cuckoo'); G.jaw = 1; yield 22 - i * 5; peck(4); yield 4; jolt(a, v, i, i > 0, X + d * 8, GROUND - 38); Fx.star(X + d * 6, GROUND - 42, EN.gold, 34); Snd.play('block'); Game.shake(9); Game.tween(v, { x: X - d * 7 }, 4, 'out'); yield 6; Game.tween(v, { x: X }, 14, 'io'); home(9); v.play([[8, POSE.dizzy], [40, POSE.dizzy]]); yield 14; }
    // łapie go dziobem i wciąga do środka
    v.fix = true; G.out = 3; G.jaw = 1.6; Snd.play('heart'); v.play([[12, SCARED]]); yield 22; Game.tween(G, { bx: X + d * 24, jaw: 1.2 }, 5, 'in'); yield 5; G.jaw = .5; Snd.play('grab'); v.scream(); Game.shake(8); v.play([[6, { ...POSE.air, sp: -.5 }]]); yield 14; Game.tween(G, { bx: hx + d * 4 }, 12, 'in'); Game.tween(v, { x: hx - d * 12, y: -8 }, 12, 'in'); Snd.play('undo'); yield 11; v.vis = false; G.out = 0; Game.tween(G, { op: 0 }, 3, 'in'); yield 3; Snd.play('coffin'); Game.shake(12); Fx.dust(hx - d * 20, GROUND, 14); yield 12;
    for (let i = 0; i < 6; i++) { G.sq = i & 1 ? 1 : .96; Game.shake(6); Snd.play(i & 1 ? 'block' : 'gears'); cogs(hx + rnd(-30, 30), GROUND - rnd(30, 110), 4, 4); G.op = i & 1 ? 0 : .12; yield 6; } G.op = 0; G.sq = 1;
    // cisza. Tyk, tyk
    this.cam(hx - d * 52, GROUND - 70, 1.2, 0, .07); yield 30; Snd.play('tick'); yield 24; Snd.play('tick'); yield 24; a.play([[14, HANDUP, 'io']]); Snd.play('heart'); yield 30; a.play([[4, P({ hx: 4, hy: -18, ln: .35, hd: -.1, fx: 14, bx: -13, wx: -9, wy: 7, sw: 2.6, ox: 17, oy: 6 }), 'in']]); tock(G, 'm', 0, 3); yield 4; v.vis = true; v.x = hx; v.y = 0; v.pose = { ...POSE.hit2 }; v.build(); this.ink(a, v, 0, hx, GROUND - 40); yield 18; Game.ink = null; v.vis = false;
    Snd.play('chime'); Snd.play('boom'); Snd.play('quake'); Snd.play('shatter'); Game.flash('#ffffff', 1); Game.shake(32); Game.tween(G, { sq: .55 }, 3, 'in'); yield 3; v.vis = true; v.shatter({ v: 7.5, vy: -2, c: en, hot: .4, life: 1.2 }); cogs(hx, GROUND - 50, 60, 9); Fx.boom(hx, GROUND - 40, en, 2); Fx.crack(hx, en, 120); for (let i = 0; i < 3; i++) Fx.ring(hx, GROUND, en, 120 + i * 60, 24 + i * 6, .2); Game.tween(G, { sq: 1 }, 14, 'back'); yield 44;
    // kukułka wychodzi jeszcze raz, z hełmem w dziobie
    a.aura = a.gcT = 0; a.play([[20, STANCE, 'io']]); G.out = 1; G.bx = hx + d * 10; G.jaw = .45; hel = 1; Game.tween(G, { op: 1 }, 14, 'io'); yield 14; Game.tween(G, { bx: hx - d * 26 }, 20, 'io'); yield 26; Snd.play('cuckoo'); yield 34; G.jaw = 1.2; Game.hook = () => { if (hel > 0 && hel < 22) { hel += 1.6; if (hel >= 22) { Snd.play('land'); Fx.dust(G.bx - d * 26, GROUND, 4); } } }; hel = 1.1; yield 26; Game.hook = null; yield 14; Game.paint = null; cogs(hx, GROUND - 60, 16, 5); Fx.dust(hx, GROUND, 26);
  },
  // ── finisher 4: Północ: rywal przykuty do tarczy, a wskazówki schodzą się na dwunastej ──
  *orryn3(a, v) {
    const d = a.face, en = a.S.en, X = clamp(v.x, 110, SW - 110), Y = GROUND - 82, G = { r: 0, m: -TAU * 5 / 60, h: -TAU / 24, ch: 0, cr: 0, on: 0, lit: 0 }, sky = ramp('#3a4c78', '#26345a', '#1a2444', '#121a34', '#0c1226'), C = shade(en, .8); this.apart(a, v, 84); Game.tween(v, { x: X }, 14, 'io');
    Game.paint = (F, B) => { Big.clouds(B, G.on, sky, Game.time); if (G.r <= 0) return; B.disc(X, Y, G.r * 1.4, en[4], 6); Big.dial(B, X, Y, G.r, 0, 0, en, G.lit, { night: 1, hands: 0 }); if (G.ch > 0) for (const [q, u, w] of [[-1, -12, -44], [1, 12, -44], [-2.2, -9, -4], [2.2, 9, -4]]) { const x0 = X + sin(q) * G.r * .97, y0 = Y - cos(q) * G.r * .97, x1 = X + u, y1 = v.gx + w; for (let i = 0; i < 9; i++) if (i / 9 < G.ch) { const k = i / 9; B.ring(lerp(x0, x1, k), lerp(y0, y1, k), 2.4, BRASS[i & 1 ? 0 : 2]); } }
      if (G.cr) for (let i = 0; i < 11; i++) { const q = i * 2.4, r = G.r * G.cr; B.line(X, Y, X + sin(q) * r * .5, Y - cos(q) * r * .5, en[0]); B.line(X + sin(q) * r * .5, Y - cos(q) * r * .5, X + sin(q + .3) * r * .95, Y - cos(q + .3) * r * .95, en[1]); }
      if (G.r > 40 && !G.cr) { clockHand(F, X, Y, G.r * .6, G.h, 4.4, C); clockHand(F, X, Y, G.r * .95, G.m, 3.6, C); F.disc(X, Y, 6, BRASS[3]); F.disc(X, Y, 4.4, BRASS[0]); } };
    this.cam((a.x + X) / 2, GROUND - 52, 1.4); a.play([[16, HOURS, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); this.jets(a, 10); Game.tween(G, { on: 1 }, 30); yield 36; a.mcT = 0; this.cam(X - d * 14, GROUND - 84, 1.12, 0, .12); Snd.play('gears'); Snd.play('gong'); Game.tween(G, { r: 76 }, 26, 'back'); Game.shake(8); v.play([[12, SCARED]]); yield 30;
    v.fix = true; Snd.play('scales'); Game.tween(G, { ch: 1 }, 12); yield 12; Snd.play('grab'); Game.shake(6); Game.tween(v, { y: -50 }, 24, 'io'); const T = P({ hy: -22, ln: 0, hd: .1, fx: 8, fy: 2, fa: .5, bx: -8, by: 2, ba: .5, wx: 15, wy: -11, sw: -.4, ox: -14, oy: -11 }); v.play([[20, T, 'io']]); yield 34;
    // pięć minut do północy
    a.play([[14, HOURS, 'io']]); for (let i = 4; i >= 1; i--) { tock(G, 'm', -TAU * i / 60); Game.tween(G, { h: -TAU / 720 * i * 4 }, 5); Game.shake(2); v.play([[3, P({ hd: i & 1 ? -.4 : .4, hx: i & 1 ? 2 : -2 }, T)], [14, T]]); this.cam(X - d * 10, GROUND - 84, 1.12 + (5 - i) * .05, 0, .12); yield 26 - (4 - i) * 2; if (i < 3) Snd.play('heart'); }
    yield 24; a.play([[10, HANDUP, 'io']]); v.scream(); yield 24; Snd.play('pulse'); yield 30; // cisza
    a.play([[4, P({ hx: 3, hy: -19, ln: .3, fx: 14, bx: -12, wx: -9, wy: 7, sw: 2.6, ox: 14, oy: 11 }), 'in']]); Game.tween(G, { m: 0, h: 0 }, 4, 'in'); yield 4; v.build(); this.ink(a, v, PI / 2, X, Y); Snd.play('chime'); yield 24; Game.ink = null; G.ch = 0; G.lit = 12; G.cr = .01; Game.tween(G, { cr: 1 }, 10, 'out'); v.slice = { a: PI / 2, cy: -30, dx: 0, dy: 0, c: en }; Game.flash('#ffffff', .8); Game.shake(16); Snd.play('chime'); Snd.play('break'); Fx.add({ k: 'slash', x: X, y: Y, a: PI / 2, s: 120, w: 8, life: 20, c: en }); Game.ts = .5; Game.tween(v.slice, { dx: v.face * 13, dy: 8 }, 30, 'io'); yield 22; Game.ts = 1; for (let i = 0; i < 3; i++) { Snd.play('chime'); Fx.ring(X, Y, en, 90 + i * 26, 20); yield 9; }
    Snd.play('boom'); Snd.play('shatter'); Snd.play('quake'); Game.flash('#ffffff', 1); Game.shake(34); G.r = 0; v.shatter({ up: true, v: 5.5, vy: -1.5, hot: .4 }); v.shatter({ up: false, v: 5.5, vy: -1.5, hot: .4 }); v.vis = false; Fx.boom(X, Y, en, 2.2); cogs(X, Y, 60, 9); for (let i = 0; i < 90; i++) { const q = rnd(TAU), s = rnd(1, 8); Fx.add({ k: 'shard', x: X + cos(q) * rnd(70), y: Y + sin(q) * rnd(70), vx: cos(q) * s, vy: sin(q) * s - 1, g: .16, drag: .985, life: rnd(40, 90), s: rnd(3, 8), a: rnd(TAU), w: rnd(-.25, .25), c: en }); } for (let i = 0; i < 3; i++) Fx.ring(X, Y, en, 130 + i * 50, 24 + i * 6); this.cam(X, GROUND - 62, 1.25, 0, .2); a.aura = a.gcT = 0; Game.tween(G, { on: 0 }, 30); yield 30; a.play([[20, STANCE, 'io']]); yield 34; Game.paint = null;
  }
});
