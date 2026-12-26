'use strict';
// ───────── Pozy i ruchy ─────────
// klucz: [czas, poza, easing]; hit: s–e aktywne klatki, x/y prostokąt przed postacią
const CR = P({ hy: -14, ln: .42, fx: 11, bx: -12, wx: 10, wy: 6, sw: -.35, ox: 9, oy: 7 }); // kucanie
const AIR = P({ hy: -25, fx: 7, fy: -7, fa: .3, bx: -7, by: -2, ba: .7, wx: 9, wy: 2, sw: -.8, ox: -8, oy: 2 });
const POSE = {
  idle: STANCE, crouch: CR, jump: AIR, fall: P({ hy: -25, fx: 9, fy: -3, bx: -9, by: -6, ba: .5, wx: 6, wy: -8, sw: -1.3, ox: -9, oy: -4 }),
  dash: P({ hx: 5, hy: -18, ln: .75, hd: -.35, fx: 15, bx: -17, by: -2, ba: .6, wx: -9, wy: 7, sw: 2.9, ox: 10, oy: 4 }),
  bdash: P({ hx: -4, hy: -20, ln: -.3, hd: .2, fx: 9, fy: -3, bx: -12, wx: 9, wy: 3, sw: -1, ox: 10, oy: -2 }),
  block: P({ hx: -3, hy: -19, ln: .05, hd: .15, wx: 14, wy: 3, sw: -1.75, ox: 12, oy: -3 }),
  cblock: P({ hy: -13, ln: .25, fx: 11, bx: -12, wx: 13, wy: 1, sw: -1.65, ox: 12, oy: -4 }),
  hit: P({ hx: -4, hy: -21, ln: -.35, hd: -.35, fx: 8, bx: -13, wx: 2, wy: 13, sw: .5, ox: -4, oy: 11 }),
  hit2: P({ hx: -3, hy: -18, ln: .75, hd: .5, fx: 9, bx: -14, wx: 7, wy: 13, sw: .9, ox: 6, oy: 14 }),
  air: P({ hy: -22, ln: -.5, hd: -.3, fx: 9, fy: -6, bx: 2, by: -1, wx: -4, wy: -9, sw: -2.2, ox: -6, oy: -8, sp: -.7 }),
  down: P({ hx: 0, hy: -6, ln: -.05, hd: -.1, fx: 6, fy: 15, bx: -1, by: 16, wx: 13, wy: -4, sw: .35, ox: -3, oy: -11, sp: -1.5 }),
  kneel: P({ hx: -2, hy: -12, ln: .45, hd: .35, fx: 10, bx: -13, ba: .8, wx: 13, wy: 7, sw: 1.45, sl: .55, ox: 6, oy: 12 }),
  dizzy: P({ hx: -1, hy: -20, ln: .3, hd: .4, fx: 7, bx: -9, wx: 5, wy: 15, sw: 1.1, sl: .7, ox: 3, oy: 16 }),
  win: P({ hx: 0, hy: -22, ln: 0, hd: -.1, fx: 9, bx: -9, wx: 6, wy: -17, sw: -1.57, ox: 9, oy: 9 }),
  intro: P({ hx: 0, hy: -23, ln: .05, fx: 8, bx: -8, wx: 10, wy: 3, sw: 1.5, sl: .62, ox: 11, oy: 2 }),
  cast: P({ hx: -3, hy: -20, ln: -.05, hd: 0, fx: 11, bx: -12, wx: -10, wy: 8, sw: 2.6, ox: 19, oy: -1 })
};
// szarża superataku: hamuje przed rywalem, żeby z bliska nie przelecieć za jego plecy przed ciosem
const CHARGE = f => f.rush(clamp((abs(f.opp.x - f.x) - 40) / 11, 1, 11), 11);
const FULL = { x: [-6, 58], y: [-64, 0] };
const MOVES = {
  L1: { dur: 21, chain: 'L2', keys: [[4, P({ hx: -3, ln: -.1, wx: -8, wy: -6, sw: -2.7, ox: 11, oy: 3 })], [8, P({ hx: 4, ln: .4, fx: 14, wx: 17, wy: 3, sw: .25, ox: -6, oy: 6 }), 'in'], [13, P({ hx: 4, ln: .42, fx: 14, wx: 12, wy: 9, sw: .7, ox: -7, oy: 7 })], [21, STANCE]],
    trail: [5, 11], push: [[4, 2.8]], hits: [{ s: 6, e: 10, x: [0, 58], y: [-64, -12], dmg: 2.4, st: 17, kb: 2.4, bs: 8 }] },
  L2: { dur: 21, chain: 'L3', keys: [[4, P({ hx: -1, ln: .35, wx: 0, wy: 14, sw: 1.7, sl: .7, ox: 8, oy: 4 })], [8, P({ hx: 5, ln: .02, fx: 14, wx: 16, wy: -7, sw: -1, ox: -9, oy: 6 }), 'in'], [13, P({ hx: 5, ln: -.08, fx: 14, wx: 7, wy: -16, sw: -1.9, ox: -9, oy: 7 })], [21, STANCE]],
    trail: [5, 11], push: [[4, 2.8]], hits: [{ s: 6, e: 10, x: [0, 56], y: [-74, -8], dmg: 2.4, st: 18, kb: 2.4, bs: 8 }] },
  L3: { dur: 40, keys: [[7, P({ hx: -6, hy: -18, ln: .1, wx: -13, wy: 3, sw: -.05, ox: 15, oy: 2 })], [11, P({ hx: 9, hy: -17, ln: .55, hd: -.3, fx: 20, bx: -14, wx: 20, wy: 4, sw: 0, ox: -12, oy: 2 }), 'in'], [24, P({ hx: 9, hy: -17, ln: .5, hd: -.3, fx: 20, bx: -14, wx: 18, wy: 4, sw: .05, ox: -12, oy: 3 })], [40, STANCE]],
    push: [[8, 6]], stab: [9, 15], hits: [{ s: 9, e: 15, x: [4, 70], y: [-56, -16], dmg: 5.2, st: 24, kb: 5.5, big: 1, bs: 8 }] },
  H: { dur: 40, heavy: 1, keys: [[13, P({ hx: -5, hy: -23, ln: -.3, hd: .2, fx: 7, bx: -11, wx: -3, wy: -17, sw: -2.95, ox: 2, oy: -14 })], [18, P({ hx: 7, hy: -16, ln: .65, hd: -.35, fx: 18, bx: -14, wx: 16, wy: 10, sw: .75, ox: 14, oy: 8 }), 'in'], [27, P({ hx: 7, hy: -16, ln: .65, hd: -.35, fx: 18, bx: -14, wx: 15, wy: 12, sw: .85, ox: 13, oy: 10 })], [40, STANCE]],
    trail: [13, 21], push: [[13, 5.5]], ev: [[18, f => { if (!f.y) { Fx.dust(f.x + f.face * 44, GROUND, 8); Game.shake(3); } }]], hits: [{ s: 15, e: 20, x: [-4, 62], y: [-78, 0], dmg: 11, st: 32, kb: 6, big: 1, gd: 34 }] },
  sweep: { dur: 32, low: 1, keys: [[8, P({ hy: -12, ln: .4, fx: 9, bx: -13, wx: -13, wy: 9, sw: 2.9, ox: 11, oy: 6 }, CR)], [12, P({ hy: -11, ln: .6, wx: 4, wy: 14, sw: 1.57, sl: .3, ox: 2, oy: 8 }, CR), 'in'], [15, P({ hx: 3, hy: -11, ln: .65, hd: -.3, fx: 15, wx: 18, wy: 11, sw: .08, ox: -9, oy: 5 }, CR), 'lin'], [21, P({ hx: 3, hy: -11, ln: .6, fx: 15, wx: 14, wy: 8, sw: -.3, ox: -9, oy: 5 }, CR)], [32, CR]],
    trail: [9, 18], push: [[9, 3]], hits: [{ s: 11, e: 17, x: [0, 60], y: [-24, 2], dmg: 7, st: 20, kb: 2, vy: -4.2, kd: 1 }] },
  launch: { dur: 36, keys: [[7, P({ hy: -12, ln: .55, wx: -2, wy: 13, sw: 2, sl: .55, ox: 8, oy: 5 }, CR)], [12, P({ hx: 4, hy: -27, ln: -.15, hd: -.2, fx: 9, bx: -7, ba: .5, wx: 13, wy: -15, sw: -1.25, ox: -8, oy: 8 }), 'in'], [21, P({ hx: 3, hy: -26, ln: -.2, hd: -.3, fx: 9, bx: -7, ba: .4, wx: 4, wy: -18, sw: -1.9, ox: -8, oy: 9 })], [36, STANCE]],
    trail: [7, 16], push: [[7, 3.5]], hits: [{ s: 9, e: 15, x: [-2, 50], y: [-96, -4], dmg: 8, st: 30, kb: 1.6, vy: -8.4, kd: 1, big: 1 }] },
  aL: { dur: 24, air: 1, keys: [[4, P({ wx: -4, wy: -13, sw: -2.5, ox: 8, oy: 0 }, AIR)], [9, P({ ln: .45, wx: 15, wy: 7, sw: .7, ox: -8, oy: 0 }, AIR), 'in'], [24, AIR]], trail: [4, 12], hits: [{ s: 5, e: 12, x: [-4, 54], y: [-66, 8], dmg: 6, st: 21, kb: 2.6, avy: -4.6 }] },
  aH: { dur: 90, air: 1, plunge: 1, keys: [[8, P({ ln: 0, wx: 4, wy: -16, sw: -1.4, ox: 6, oy: -15, fx: 5, fy: -9, bx: -5, by: -8 }, AIR)], [13, P({ ln: .5, hd: -.2, wx: 10, wy: 10, sw: 1.35, ox: 9, oy: 6, fx: 5, fy: -10, bx: -9, by: -9 }, AIR), 'in'], [90, P({ ln: .5, hd: -.2, wx: 10, wy: 10, sw: 1.35, ox: 9, oy: 6, fx: 5, fy: -10, bx: -9, by: -9 }, AIR)]], trail: [9, 90], hits: [{ s: 10, e: 90, x: [-12, 32], y: [-44, 26], dmg: 10, st: 30, kb: 3.6, vy: -3.6, kd: 1, big: 1, gd: 26 }] },
  land: { dur: 20, keys: [[2, P({ hy: -10, ln: .7, hd: -.2, wx: 14, wy: 8, sw: 1.2, sl: .6 }, CR)], [11, P({ hy: -11, ln: .6, wx: 13, wy: 7, sw: 1.1, sl: .7 }, CR)], [20, STANCE]] },

  burst: { dur: 24, keys: [[4, P({ hy: -23, ln: -.1, hd: -.2, fx: 13, bx: -14, wx: -12, wy: -9, sw: -2.6, ox: 15, oy: -8 }), 'in'], [14, P({ hy: -23, ln: -.12, hd: -.2, fx: 13, bx: -14, wx: -12, wy: -9, sw: -2.6, ox: 15, oy: -8 })], [24, STANCE]] }, // wyrwanie się: blok + unik

  // ── Vaelis: błyskawice ──
  vaelisS: { dur: 38, sp: 1, keys: [[11, P({ hx: -5, hy: -19, ln: -.25, wx: -11, wy: -3, sw: -3, ox: 12, oy: 0 })], [16, P({ hx: 6, hy: -18, ln: .5, fx: 17, wx: 18, wy: 1, sw: .1, ox: -11, oy: 5 }), 'in'], [25, P({ hx: 6, hy: -18, ln: .45, fx: 17, wx: 16, wy: 4, sw: .3, ox: -11, oy: 6 })], [38, STANCE]], trail: [11, 19], ev: [[15, f => Game.shoot(f)]] },
  vaelisF: { dur: 42, sp: 1, keys: [[11, P({ hx: -6, hy: -14, ln: .5, fx: 10, bx: -16, wx: -13, wy: 6, sw: 2.8, ox: 13, oy: 4 })], [15, P({ hx: 9, hy: -16, ln: .8, hd: -.4, fx: 20, bx: -17, wx: 19, wy: 2, sw: -.05, ox: -12, oy: 0 }), 'in'], [26, P({ hx: 9, hy: -16, ln: .75, hd: -.4, fx: 20, bx: -17, wx: 18, wy: 4, sw: .1, ox: -12, oy: 0 })], [42, STANCE]], trail: [14, 24], stab: [12, 23],
    ev: [[11, f => { f.rush(17, 11); Snd.play('lunge'); }]], hits: [{ s: 11, e: 24, x: [-22, 52], y: [-60, 0], dmg: 11, st: 34, kb: -1, vy: -5, kd: 1, big: 1, el: 1, gd: 22 }] },
  vaelisD: { dur: 48, sp: 1, keys: [[10, P({ hy: -24, ln: -.1, wx: 6, wy: -17, sw: -1.6, ox: 9, oy: -12 })], [16, P({ hy: -13, ln: .5, hd: -.1, wx: 10, wy: 9, sw: 1.5, sl: .6, ox: 11, oy: 7 }, CR), 'in'], [34, P({ hy: -13, ln: .5, hd: -.1, wx: 10, wy: 9, sw: 1.5, sl: .6, ox: 11, oy: 7 }, CR)], [48, STANCE]], ev: [[16, f => Game.nova(f)]], hits: [{ s: 16, e: 24, x: [-68, 68], y: [-74, 4], dmg: 12, st: 34, kb: 4.6, vy: -5.6, kd: 1, big: 1, el: 1, gd: 22 }] },
  vaelisA: { dur: 40, sp: 1, air: 1, hover: 24, keys: [[8, P({ wx: 3, wy: -18, sw: -1.5, ox: -8, oy: -4 }, AIR)], [14, P({ ln: .4, wx: 14, wy: 6, sw: .7, ox: -9, oy: 0 }, AIR), 'in'], [40, AIR]], trail: [8, 17], ev: [[13, f => Game.skyBolt(f)]] },
  vaelisU: { dur: 46, ult: 1, sp: 1, keys: [[3, P({ hx: -6, hy: -14, ln: .5, bx: -16, wx: -13, wy: 6, sw: 2.8, ox: 13, oy: 4 })], [8, P({ hx: 9, hy: -16, ln: .8, hd: -.4, fx: 20, bx: -17, wx: 19, wy: 0, sw: .05, ox: -12, oy: 0 }), 'in'], [28, P({ hx: 9, hy: -16, ln: .75, hd: -.4, fx: 20, bx: -17, wx: 18, wy: 4, sw: .1, ox: -12, oy: 0 })], [46, STANCE]], trail: [7, 24], ev: [[3, f => f.rush(20, 17)]], hits: [{ s: 3, e: 24, x: [-24, 62], y: [-88, 4], dmg: 30, st: 40, kb: 7, vy: -6, kd: 1, big: 1, ult: 1, gd: 100, el: 1 }] },

  // ── Morgrath: ogień ──
  morgrathS: { dur: 40, sp: 1, keys: [[12, P({ hx: -5, hy: -19, ln: -.1, wx: -11, wy: 8, sw: 2.7, ox: -4, oy: 3 })], [16, POSE.cast, 'in'], [28, POSE.cast], [40, STANCE]], ev: [[16, f => Game.shoot(f)]] },
  morgrathF: { dur: 46, sp: 1, keys: [[13, P({ hx: -5, hy: -17, ln: 0, wx: -8, wy: -12, sw: -2.8, ox: 13, oy: 2 })], [19, P({ hx: 8, hy: -15, ln: .7, hd: -.35, fx: 19, bx: -15, wx: 17, wy: 9, sw: .6, ox: 10, oy: 9 }), 'in'], [30, P({ hx: 8, hy: -15, ln: .7, hd: -.35, fx: 19, bx: -15, wx: 15, wy: 11, sw: .8, ox: 10, oy: 10 })], [46, STANCE]], trail: [12, 24],
    ev: [[11, f => { f.rush(10.5, 11); Snd.play('firedash'); }], [19, f => { Fx.boom(f.x + f.face * 38, GROUND - 6, f.S.en, .8); Fx.crack(f.x + f.face * 36, f.S.en); Snd.play('boom'); Game.shake(6); }]], hits: [{ s: 14, e: 23, x: [-8, 66], y: [-78, 2], dmg: 13, st: 36, kb: 7.5, vy: -4, kd: 1, big: 1, el: 1, gd: 30 }] },
  morgrathD: { dur: 54, sp: 1, keys: [[11, P({ hy: -25, ln: -.2, wx: 5, wy: -17, sw: -1.6, ox: 9, oy: -14 })], [17, P({ hy: -13, ln: .6, wx: 13, wy: 9, sw: 1.4, sl: .6, ox: 14, oy: 7 }, CR), 'in'], [40, P({ hy: -13, ln: .55, wx: 13, wy: 9, sw: 1.4, sl: .6, ox: 14, oy: 7 }, CR)], [54, STANCE]], ev: [[17, f => Game.pillars(f)]] },
  morgrathA: { dur: 80, sp: 1, air: 1, plunge: 1, dive: 1, keys: [[8, P({ ln: -.3, wx: -6, wy: -14, sw: -2.7, ox: 6, oy: -8 }, AIR)], [13, P({ ln: .8, hd: -.4, wx: 15, wy: 8, sw: .75, ox: 10, oy: 8, fx: 2, fy: -9, bx: -12, by: -12 }, AIR), 'in'], [80, P({ ln: .8, hd: -.4, wx: 15, wy: 8, sw: .75, ox: 10, oy: 8, fx: 2, fy: -9, bx: -12, by: -12 }, AIR)]], trail: [8, 80], ev: [[9, () => Snd.play('dive')]], hits: [{ s: 9, e: 80, x: [-10, 46], y: [-52, 24], dmg: 12, st: 34, kb: 5.5, vy: -5, kd: 1, big: 1, el: 1, gd: 26 }] },
  morgrathU: { dur: 60, ult: 1, sp: 1, keys: [[8, P({ hx: -5, hy: -20, ln: -.35, wx: -4, wy: -17, sw: -2.7, ox: 2, oy: -14 })], [14, P({ hx: 8, hy: -13, ln: .75, hd: -.3, fx: 19, bx: -15, wx: 16, wy: 11, sw: .85, ox: 14, oy: 10 }), 'in'], [36, P({ hx: 8, hy: -13, ln: .7, hd: -.3, fx: 19, bx: -15, wx: 15, wy: 12, sw: .9, ox: 13, oy: 11 })], [60, STANCE]], trail: [8, 18], ev: [[2, CHARGE], [14, f => Game.inferno(f)]], hits: [{ s: 13, e: 26, x: [-70, 130], y: [-110, 4], dmg: 32, st: 40, kb: 7, vy: -6.5, kd: 1, big: 1, ult: 1, gd: 100, el: 1 }] }
};

// ── Nekros: dusze i kosa ──
Object.assign(MOVES, {
  nekrosL3: { dur: 42, keys: [[8, P({ hx: -4, ln: .1, wx: -12, wy: 2, sw: 2.7, sl: .8, ox: 12, oy: 3 })], [11, P({ hx: 2, ln: .35, wx: 5, wy: 8, sw: 1.5, sl: .35, ox: 2, oy: 8 }), 'in'], [15, P({ hx: 6, hy: -19, ln: .5, hd: -.2, fx: 17, bx: -13, wx: 18, wy: 1, sw: -.25, ox: -10, oy: 5 }), 'lin'], [27, P({ hx: 6, hy: -19, ln: .4, fx: 17, bx: -13, wx: 12, wy: -5, sw: -.8, ox: -10, oy: 6 })], [42, STANCE]], trail: [9, 18], push: [[8, 5]], hits: [{ s: 10, e: 17, x: [0, 70], y: [-64, -8], dmg: 5.2, st: 24, kb: 5.5, big: 1, bs: 8 }] },
  nekrosS: { ...MOVES.vaelisS, dur: 40 },
  nekrosF: { dur: 50, sp: 1, keys: [[8, P({ hy: -13, ln: .5, wx: -8, wy: 6, sw: 2.6, ox: 9, oy: 8 }, CR)], [18, P({ hx: -5, hy: -23, ln: -.3, wx: -4, wy: -16, sw: -2.9, ox: 3, oy: -13 })], [24, P({ hx: 7, hy: -16, ln: .6, hd: -.3, fx: 18, bx: -14, wx: 16, wy: 8, sw: .6, ox: 12, oy: 8 }), 'in'], [34, P({ hx: 7, hy: -16, ln: .6, hd: -.3, fx: 18, bx: -14, wx: 14, wy: 11, sw: .9, ox: 12, oy: 10 })], [50, STANCE]], trail: [19, 28],
    ev: [[8, f => { Fx.ring(f.x, f.gx - 30, f.S.en, 40); Fx.souls(f.x, f.gx - 30, 5, f.S.en); f.smolder(8); f.vis = false; Snd.play('teleport'); }], [17, f => { const o = f.opp; f.x = clamp(o.x - o.face * 40, 24, SW - 24); if (abs(f.x - o.x) < 30) f.x = o.x + o.face * 40; f.face = o.x >= f.x ? 1 : -1; f.trail.length = 0; f.vis = true; f.vx = 0; Fx.ring(f.x, GROUND - 30, f.S.en, 44); Fx.souls(f.x, GROUND - 30, 5, f.S.en); Snd.play('soul'); }]], hits: [{ s: 21, e: 27, x: [-6, 62], y: [-78, 0], dmg: 11, st: 34, kb: 4, vy: -5, kd: 1, big: 1, el: 1, gd: 22 }] },
  nekrosD: { dur: 46, sp: 1, keys: MOVES.vaelisD.keys, ev: [[16, f => Game.hands(f)]] },
  nekrosA: { dur: 40, sp: 1, air: 1, keys: [[6, P({ wx: -5, wy: -13, sw: -2.4 }, AIR)], [28, P({ ln: .4, wx: 15, wy: 2, sw: .3, sp: TAU }, AIR), 'lin'], [40, P({ sp: TAU }, AIR)]], trail: [6, 28], ev: [[6, f => { f.vy = -3.2; f.vx = f.face * 5.2; f.ghost = 20; Snd.play('spin'); }]], hits: [{ s: 7, e: 28, x: [-34, 48], y: [-72, 18], dmg: 11, st: 32, kb: 4, vy: -5, kd: 1, big: 1, el: 1, gd: 24 }] },
  nekrosU: { ...MOVES.vaelisU, trail: [3, 26], ev: [[3, f => f.rush(16, 17)], [6, f => Fx.souls(f.x, GROUND - 30, 12, f.S.en)]], hits: [{ ...MOVES.vaelisU.hits[0], x: [-24, 72], dmg: 30 }] }
});

// ── Kage: iaido, shurikeny, kontra ──
const IAI = P({ hx: -5, hy: -15, ln: .55, hd: -.2, fx: 12, bx: -15, wx: -4, wy: 11, sw: 2.75, sl: .7, ox: 6, oy: 12 }), DRAW = P({ hx: 8, hy: -15, ln: .7, hd: -.35, fx: 20, bx: -17, wx: 19, wy: 0, sw: -.12, ox: -12, oy: 5 });
Object.assign(MOVES, {
  kageS: { dur: 34, sp: 1, keys: [[9, P({ hx: -4, ln: -.1, wx: -9, wy: 7, sw: 2.6, ox: -6, oy: -6 })], [13, P({ hx: 3, ln: .35, fx: 14, wx: -9, wy: 9, sw: 2.7, ox: 20, oy: -1 }), 'in'], [22, P({ hx: 3, ln: .3, fx: 14, wx: -9, wy: 9, sw: 2.7, ox: 18, oy: 2 })], [34, STANCE]], ev: [[12, f => Game.stars(f)]] },
  kageF: { dur: 48, sp: 1, keys: [[9, IAI], [12, DRAW, 'in'], [24, DRAW], [36, IAI], [48, STANCE]], trail: [9, 18], ev: [[9, f => { f.rush(21, 9); Snd.play('iaido'); }], [30, f => { // cięcie "dochodzi" dopiero po chwili
    const o = f.opp; if (!f.landedHit || (o.st !== 'hit' && o.st !== 'launched') || o.dead || !o.vis) return; for (let i = 0; i < 6; i++) Fx.add({ k: 'slash', x: o.x + rnd(-8, 8), y: o.gx - rnd(12, 54), a: rnd(PI), s: rnd(34, 70), w: 3, life: 13 + i, c: f.S.en }); Fx.petals(o.x, o.gx - 32, 26, f.S.en); Snd.play('slice'); Game.hurt(f, o, { dmg: 9, kb: 3, vy: -5.5, kd: 1, big: 1, el: 1 }, o.x >= f.x ? 1 : -1); }]],
    hits: [{ s: 9, e: 20, x: [-24, 54], y: [-60, 0], dmg: 3, st: 46, kb: .4, el: 1, gd: 20 }] },
  kageD: { dur: 44, sp: 1, counter: [3, 30], keys: [[4, IAI], [30, { ...IAI, hy: -14 }], [44, STANCE]], ev: [[2, f => { Fx.ring(f.x, GROUND - 28, f.S.en, 34, 20); Fx.petals(f.x, GROUND - 30, 8, f.S.en); Snd.play('stance'); }], [4, f => Game.starRing(f)]] },
  kageC: { dur: 34, sp: 1, keys: [[3, IAI], [7, DRAW, 'in'], [18, DRAW], [34, STANCE]], trail: [3, 12], push: [[4, 4]], hits: [{ s: 4, e: 12, x: [-14, 64], y: [-76, 4], dmg: 13, st: 34, kb: 5, vy: -5.4, kd: 1, big: 1, el: 1, gd: 40 }] },
  kageA: { dur: 36, sp: 1, air: 1, hover: 20, keys: [[8, P({ ln: -.2, wx: -8, wy: 4, sw: 2.6, ox: -4, oy: -13 }, AIR)], [12, P({ ln: .5, wx: -9, wy: 5, sw: 2.7, ox: 17, oy: 8 }, AIR), 'in'], [36, AIR]], ev: [[11, f => Game.stars(f, 1)]] },
  kageU: { ...MOVES.vaelisU, keys: [[3, IAI], [7, DRAW, 'in'], [28, DRAW], [46, STANCE]], ev: [[3, f => { f.rush(21, 16); Fx.petals(f.x, GROUND - 30, 50, f.S.en); }]], hits: [{ ...MOVES.vaelisU.hits[0], dmg: 30 }] }
});

// ── Ankhar: włócznia i piasek ──
const PLANT = P({ hx: -1, hy: -21, ln: .05, hd: -.05, fx: 10, bx: -11, wx: 13, wy: 0, sw: -1.5, ox: 12, oy: -9 });
Object.assign(MOVES, {
  ankharL3: { ...MOVES.L3, hits: [{ ...MOVES.L3.hits[0], x: [4, 78] }] },
  ankharS: { dur: 42, sp: 1, keys: [[11, P({ hx: -4, hy: -20, ln: -.15, wx: -9, wy: -8, sw: -2.4, ox: 8, oy: -4 })], [17, P({ hx: 5, hy: -18, ln: .4, fx: 16, wx: 15, wy: 10, sw: .7, ox: 17, oy: -3 }), 'in'], [28, P({ hx: 5, hy: -18, ln: .35, fx: 16, wx: 13, wy: 11, sw: .8, ox: 16, oy: -5 })], [42, STANCE]], trail: [11, 19], ev: [[16, f => Game.whirl(f)]] },
  // zmienia się w piasek, przesypuje się po ziemi i wyrasta z włócznią w górę
  ankharF: { dur: 50, sp: 1, keys: [[7, P({ hy: -10, ln: .7, wx: 8, wy: 10, sw: .9, ox: 8, oy: 10 }, CR)], [17, P({ hy: -11, ln: .5, wx: 2, wy: 12, sw: -1.1, ox: 6, oy: 6 }, CR)], [22, P({ hx: 4, hy: -27, ln: -.1, hd: -.25, fx: 9, bx: -7, ba: .5, wx: 10, wy: -17, sw: -1.35, ox: -8, oy: 8 }), 'in'], [33, P({ hx: 3, hy: -25, ln: -.1, hd: -.25, fx: 9, bx: -7, ba: .3, wx: 8, wy: -15, sw: -1.4, ox: -8, oy: 8 })], [50, STANCE]], trail: [18, 26],
    ev: [[6, f => { Fx.sand(f.x, GROUND - 26, 60, f.S.en, 3); f.vis = false; f.trail.length = 0; f.rush(14, 11); f.ghost = 0; }], ...[8, 10, 12, 14, 16].map(t => [t, f => { Fx.sand(f.x, GROUND - 4, 12, f.S.en, 2.4, 2); if (abs(f.opp.x - f.x) < 34 || (f.opp.x - f.x) * f.face < 0) { f.vx = 0; f.rushT = 0; } }]),
      [18, f => { f.vis = true; f.vx = 0; f.rushT = 0; f.face = f.opp.x >= f.x ? 1 : -1; f.trail.length = 0; Fx.sand(f.x + f.face * 14, GROUND - 6, 50, f.S.en, 4, 5); Fx.crack(f.x + f.face * 14, f.S.en, 34); Fx.ring(f.x + f.face * 14, GROUND, f.S.en, 48, 16, .25); Snd.play('sand'); Game.shake(5); }]],
    hits: [{ s: 19, e: 27, x: [-12, 48], y: [-100, 0], dmg: 11, st: 34, kb: 1.6, vy: -8, kd: 1, big: 1, el: 1, gd: 22 }] },
  ankharD: { dur: 44, sp: 1, keys: [[10, P({ hy: -25, ln: -.1, wx: 9, wy: -14, sw: -1.5, ox: 10, oy: -13 })], [16, P({ hy: -16, ln: .35, wx: 13, wy: 5, sw: -1.5, ox: 14, oy: 9 }, CR), 'in'], [32, P({ hy: -16, ln: .35, wx: 13, wy: 5, sw: -1.5, ox: 14, oy: 9 }, CR)], [44, STANCE]], ev: [[16, f => Game.quicksand(f)]] },
  ankharA: { dur: 40, sp: 1, air: 1, hover: 24, keys: [[8, P({ ln: -.2, wx: 2, wy: -18, sw: -1.5, ox: 7, oy: -16 }, AIR)], [14, P({ ln: .4, wx: 15, wy: 5, sw: .9, ox: 14, oy: 8 }, AIR), 'in'], [40, AIR]], trail: [8, 17], ev: [[13, f => Game.spears(f)]] },
  ankharU: { ...MOVES.morgrathU, ev: [[2, CHARGE], [14, f => Game.dune(f)]], hits: [{ ...MOVES.morgrathU.hits[0], dmg: 31 }] }
});
// ── Moc do tyłu (<nazwa>B) ──
Object.assign(MOVES, {
  // Wznoszący Grom: wyskok z cięciem w górę; po trafieniu można bić dalej w powietrzu, po pudle twarde lądowanie
  vaelisB: { dur: 90, sp: 1, rise: 1, keys: [[7, P({ hy: -11, ln: .6, wx: -6, wy: 13, sw: 2.3, sl: .7, ox: 9, oy: 6 }, CR)], [13, P({ hx: 3, hy: -27, ln: -.15, hd: -.35, fx: 7, fy: -10, fa: .4, bx: -5, by: -1, ba: .8, wx: 9, wy: -18, sw: -1.45, ox: -9, oy: 9 }), 'in'], [30, P({ hx: 2, hy: -27, ln: -.2, hd: -.3, fx: 7, fy: -8, fa: .4, bx: -6, by: -2, ba: .7, wx: 4, wy: -19, sw: -1.8, ox: -9, oy: 8 })], [60, POSE.fall]], trail: [7, 22],
    ev: [[8, f => { f.vy = -8.8; f.y = -.1; f.vx = f.face * 1.8; f.airDash = 0; f.ghost = 20; Snd.play('rise'); Fx.crack(f.x, f.S.en, 36); Fx.debris(f.x, GROUND, 10, 5); Fx.ring(f.x, GROUND, f.S.en, 56, 16, .25); Game.shake(5); }], ...[9, 13, 17].map((t, i) => [t, f => { const x = f.x + f.face * 16; Fx.bolt(x + rnd(-10, 10), GROUND, x + rnd(-14, 14), f.gx - 100, f.S.en, 12, i ? 1 : 2); Fx.bolt(x - 16, GROUND, x + 16, f.gx - 60, f.S.en, 9, .8); Fx.ring(x, f.gx - 30, f.S.en, 34, 12, .3); }]), [27, f => { if (f.landedHit && f.opp.st === 'launched') f.set_('air'); }]],
    hits: [{ s: 8, e: 24, x: [-12, 46], y: [-96, 4], dmg: 10, st: 34, kb: 1.4, vy: -8.6, kd: 1, big: 1, el: 1, gd: 20 }] },
  // Głodna Dusza: duch sam goni rywala
  nekrosB: { dur: 40, sp: 1, keys: [[10, P({ hx: -3, hy: -19, ln: -.1, wx: -9, wy: 6, sw: 2.7, ox: 2, oy: 12 })], [17, P({ hx: 2, hy: -23, ln: 0, hd: -.15, fx: 11, bx: -11, wx: -11, wy: 5, sw: 2.6, ox: 17, oy: -10 }), 'in'], [28, P({ hx: 2, hy: -23, ln: 0, hd: -.15, fx: 11, bx: -11, wx: -11, wy: 5, sw: 2.6, ox: 17, oy: -11 })], [40, STANCE]], ev: [[16, f => Game.hunter(f)]] },
  // Bicz Pustyni: grow = bicz się rozwija, pull = szarpnięcie pod włócznię
  ankharB: { dur: 46, sp: 1, whip: 1, keys: [[10, P({ hx: -4, hy: -20, ln: -.25, wx: -11, wy: 5, sw: 2.7, ox: -12, oy: -10 })], [15, P({ hx: 5, hy: -18, ln: .4, hd: -.15, fx: 16, bx: -13, wx: -11, wy: 6, sw: 2.6, ox: 20, oy: 0 }), 'in'], [23, P({ hx: 5, hy: -18, ln: .4, hd: -.15, fx: 16, bx: -13, wx: -11, wy: 6, sw: 2.6, ox: 20, oy: 1 })], [31, P({ hx: -4, hy: -18, ln: -.2, fx: 12, bx: -13, wx: -9, wy: 5, sw: 2.6, ox: 3, oy: 4 })], [46, STANCE]],
    ev: [[11, f => { Snd.play('whip'); Fx.sand(f.x + f.face * 16, f.gx - 34, 16, f.S.en, 3, 1); }]], hits: [{ s: 14, e: 23, grow: 8, x: [8, 250], y: [-48, -20], dmg: 5.5, st: 38, kb: 0, el: 1, pull: 1, gd: 16 }] },
  // Klon Cienia: odskok, a w miejscu Kage zostaje klon
  kageB: { dur: 34, sp: 1, keys: [[4, IAI], [9, P({ hx: -4, hy: -24, ln: -.25, hd: .15, fx: 9, fy: -6, bx: -10, by: -3, wx: -7, wy: 8, sw: 2.7, ox: 14, oy: -4 }), 'in'], [20, POSE.bdash], [34, STANCE]], ev: [[4, f => { Game.clone(f); f.vy = -3.7; f.y = -.1; f.vx = -f.face * 5.6; f.ghost = 14; f.inv = 8; }]] },
  // Żarowa Bomba: rzut łukiem, wybuch po chwili
  morgrathB: { dur: 42, sp: 1, keys: [[11, P({ hx: -5, hy: -19, ln: -.3, hd: .1, wx: -9, wy: 9, sw: 2.6, ox: -13, oy: -9 })], [16, P({ hx: 5, hy: -19, ln: .35, fx: 15, bx: -12, wx: -10, wy: 9, sw: 2.6, ox: 18, oy: -11 }), 'in'], [26, P({ hx: 5, hy: -19, ln: .35, fx: 15, bx: -12, wx: -10, wy: 9, sw: 2.6, ox: 18, oy: -4 })], [42, STANCE]], ev: [[15, f => Game.lob(f)]] }
});
// ── Drugi (<nazwa>V) i trzeci (<nazwa>W) superatak: ta sama fala mocy po ziemi, inna scena po trafieniu (ults.js, ults3.js) ──
function bigUlts(c) {
  MOVES[c + 'V'] = {
    dur: 60, ult: 1, sp: 1, keys: [[7, P({ hx: -4, hy: -24, ln: -.25, wx: 1, wy: -18, sw: -1.8, ox: 6, oy: -15 })], [12, P({ hx: 5, hy: -13, ln: .6, hd: -.2, fx: 15, bx: -14, wx: 13, wy: 10, sw: 1.3, sl: .6, ox: 14, oy: 9 }), 'in'], [40, P({ hx: 5, hy: -13, ln: .55, hd: -.2, fx: 15, bx: -14, wx: 13, wy: 10, sw: 1.3, sl: .6, ox: 14, oy: 9 })], [60, STANCE]],
    trail: [7, 15], ev: [[12, f => Cine.surge(f)]], hits: [{ s: 13, e: 36, grow: 21, x: [-110, 300], y: [-46, 4], dmg: MOVES[c + 'U'].hits[0].dmg, st: 40, kb: 7, vy: -6.5, kd: 1, big: 1, ult: 2, gd: 100, el: 1 }]
  };
  MOVES[c + 'W'] = { ...MOVES[c + 'V'], hits: [{ ...MOVES[c + 'V'].hits[0], ult: 3 }] };
}
for (const c of ['vaelis', 'nekros', 'ankhar', 'kage', 'morgrath']) bigUlts(c);
// stat = paski siła / szybkość / magia na ekranie wyboru; magia (trzecia liczba) działa naprawdę: ustala, jak szybko sama ładuje się moc
const MAGIC = [0, .8, .87, .93, 1, 1.08];
const CHARS = {
  ankhar: { name: 'ANKHAR', title: 'STRAŻNIK PIASKÓW', el: 'sand', stat: [4, 3, 3], spd: 1.02, pw: 1, ult: ['GNIEW PUSTYNI', 'OKO SŁOŃCA', 'PIĘŚCI ANUBISA'], fin: ['WAGA DUSZ', 'GROBOWIEC', 'PLAGA SKARABEUSZY', 'KLEPSYDRA'] },
  vaelis: { name: 'VAELIS', title: 'RYCERZ BURZY', el: 'bolt', stat: [3, 5, 5], spd: 1.12, pw: .95, ult: ['GROM OSTATECZNY', 'SMOK BURZY', 'PRĘDKOŚĆ GROMU'], fin: ['SĄD BURZY', 'TYSIĄC CIĘĆ', 'NIEBIAŃSKA KUŹNIA', 'OSTATNI POJEDYNEK'] },
  kage: { name: 'KAGE', title: 'OSTRZE ZMIERZCHU', el: 'petal', stat: [2, 5, 4], spd: 1.16, pw: .94, ult: ['TANIEC OSTRZY', 'DESZCZ OSTRZY', 'DZIEWIĘĆ OGONÓW'], fin: ['KWIAT WIŚNI', 'KSIĘŻYC CIENI', 'TEATR CIENI', 'TYSIĄC ŻURAWI'] },
  nekros: { name: 'NEKROS', title: 'ŻNIWIARZ DUSZ', el: 'soul', stat: [3, 4, 5], spd: 1.04, pw: .98, ult: ['OSTATNIE ŻNIWA', 'KRÓL UMARŁYCH', 'DZIKI GON'], fin: ['WYRWANA DUSZA', 'BRAMA OTCHŁANI', 'WŁASNY GRÓB', 'MARIONETKA'] },
  morgrath: { name: 'MORGRATH', title: 'WŁADCA POŻOGI', el: 'fire', stat: [4, 3, 4], spd: .98, pw: 1.08, ult: ['PIEKIELNY WYROK', 'UPADEK GWIAZDY', 'LOT FENIKSA'], fin: ['SERCE POŻOGI', 'GNIEW ZAĆMIENIA', 'ŻYWY POMNIK', 'SMOCZA PASZCZA'] }
};
const ROSTER = ['vaelis', 'nekros', 'ankhar', 'kage', 'morgrath']; // postacie z js/postacie dopisują się same
// własne pociski (SHOT) i ataki z ziemi (ZONE) postaci z osobnych plików; klucz = pole k
const SHOT = {}, ZONE = {};
function evalKeys(from, keys, t, out) {
  let a = from, ta = 0;
  for (const [tb, p, e] of keys) { if (t < tb) return mixPose(a, p, (EASE[e] || EASE.out)(clamp((t - ta) / (tb - ta), 0, 1)), out); a = p; ta = tb; }
  return mixPose(a, a, 0, out);
}
