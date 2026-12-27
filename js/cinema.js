'use strict';
// ───────── Scenki: superataki i finishery (generatory; yield n = czekaj n klatek) ─────────
const SKY = -12;
const Cine = {
  cam(x, y, z, roll = 0, spd = .12, free) { if (!free) { z = min(z, 1.78); y = max(y, GROUND + 7 - (H / 2 - 16) / z); } Cam.tgt = { x, y, z, roll, spd }; },
  // klatka uderzeniowa: same kontury na czerni, jak na referencji
  ink(a, v, ang, x, y) { Game.ink = { a, v, ang, x: x === undefined ? v.x : x, y: y === undefined ? v.gx - 32 : y, t: 0, seed: irnd(1, 9999) }; Snd.play('slice'); Snd.play('heavy', a.char); Game.shake(9); if (Game.phase === 'cine' && a.char !== 'kage') v.scream(); }, // finishery Kage: cisza aż do końca
  end(f) { f.mcT = f.gcT = f.bladeT = f.aura = 0; f.fix = false; },
  tipBolt(a, big) { const t = a.wp(a.J.tip); Fx.bolt(t[0] + rnd(-50, 50), SKY, t[0], t[1], a.S.en, 13, 2); Fx.sparks(...t, a.S.en, 22, 6); Fx.star(...t, a.S.en, 24); Game.flash('#bff4ff', big ? .7 : .4); Game.shake(big ? 9 : 5); Snd.play('thunder'); },
  jets(a, n = 14) { if (a.info.burst) { for (let i = 0; i < 4; i++) a.info.burst(a.x + (i - 1.5) * 18, GROUND - 6, n, 4); Fx.ring(a.x, GROUND, a.S.en, 60, 18, .25); } else if (a.sand) { Fx.sand(a.x, GROUND - 6, n * 5, a.S.en, 4, 6); Fx.ring(a.x, GROUND, a.S.en, 60, 18, .25); } else for (let i = 0; i < n; i++) Fx.flame(a.x + rnd(-30, 30), GROUND, 2, 1.2, a.S.en, 7); Game.shake(5); Snd.play(a.snd); if (a.soul) Fx.souls(a.x, GROUND - 30, n / 2, a.S.en); if (a.petal) Fx.petals(a.x, GROUND - 40, n * 3, a.S.en); },

  // Wejście w superatak: zatrzymanie czasu, zbliżenie, krąg magiczny
  *ultIn(a, n) {
    const o = a.opp; Game.dimT = .72; Game.hudT = 0; Game.bars = 1; o.freeze = true; a.vx = 0; this.cam(a.x + a.face * 8, GROUND - 46, 1.95, -a.face * .03, .2);
    a.play([[14, POSE.win, 'back']]); a.mcT = a.gcT = 1; a.aura = 1; Snd.play('charge'); Game.banner(a.info.ult[n], 62, a.S.en, 2, 168);
    yield 20; if (a.elec) { this.tipBolt(a); a.bladeT = 1; yield 12; this.tipBolt(a, 1); } else { this.jets(a, 10); a.bladeT = 1; yield 12; this.jets(a, 18); Game.flash(a.S.flash, .4); }
    yield 26; a.mcT = 0; a.aura = 0; o.freeze = false; Game.hudT = 1; Cam.tgt = null; Game.bars = 0; Game.dimT = .45; a.start(a.char + 'UVW'[n]); a.hot = true;
  },
  // Trafienie superatakiem: seria klatek uderzeniowych
  *ultHit(a, v, h) {
    if (h.ult > 1) return yield* this.ultBig(a, v, h); // drugi i trzeci superatak: ults.js, ults3.js
    const d = a.face; Game.hudT = 0; Game.bars = 1; Game.dimT = .8; v.freeze = false; v.y = min(v.y, 0); v.vx = v.vy = 0; v.fix = a.fix = true; a.trail.length = 0; v.face = -d; v.play([[6, POSE.hit]]);
    this.cam((a.x + v.x) / 2, GROUND - 42, 1.6, 0, .3); a.bladeT = 1; if (this['=' + a.char]) yield* this['=' + a.char](a, v, d); else { // własna seria cięć postaci
    const cuts = a.soul ? [PI / 2, .5, -.8, .15, -.4] : a.elec ? [.28, -.5, .9, -.12, .3] : [-.75, .6, -.2, 1.1, -.45], ps = [MOVES.L1, MOVES.L2, MOVES.H, MOVES.L2, MOVES.H];
    for (let i = 0; i < 5; i++) {
      const x = v.x - d * (i & 1 ? -46 : 46); a.x = clamp(x, 24, SW - 24); a.face = a.x < v.x ? 1 : -1; a.pose = { ...ps[i].keys[1][1] }; v.pose = { ...(i & 1 ? POSE.hit2 : POSE.hit) }; a.play([[30, a.pose]]); v.play([[30, v.pose]]);
      this.ink(a, v, cuts[i], v.x + rnd(-5, 5), v.gx - rnd(22, 42)); yield i === 4 ? 16 : 7;
    } }
    Game.ink = null; Game.flash('#ffffff', .9); Fx.boom(v.x, v.gx - 32, a.S.en, 1.7); Snd.play('boom'); Game.shake(14); Fx.crack(v.x, a.S.en, 60); Fx.debris(v.x, GROUND, 24, 7);
    if (a.elec) for (let i = 0; i < 4; i++) Fx.bolt(v.x + rnd(-80, 80), SKY, v.x + rnd(-14, 14), GROUND, a.S.en, 18, 2); else if (a.sand) Fx.sand(v.x, GROUND - 34, 150, a.S.en, 6, 3); else if (a.info.burst) a.info.burst(v.x, GROUND - 34, 90, 7); else for (let i = 0; i < 26; i++) Fx.flame(v.x + rnd(-24, 24), GROUND - rnd(70), 1, 2, a.S.en, 10);
    a.face = d; a.x = clamp(v.x - d * 40, 24, SW - 24); this.end(a); this.end(v); a.set_('move'); a.flash = 0; Cam.tgt = null; Game.bars = 0; Game.dimT = 0; Game.hudT = 1; Game.phase = Game.phaseBack || 'fight';
    if (a.sand) Game.dune(a); else if (a.char === 'morgrath') Game.inferno(a); else if (a.info.after) a.info.after(a); // fala piachu / słupy ognia po ostatnim cięciu
    Game.hurt(a, v, h, d); Game.slow(.3, 34);
  },

  // ── VAELIS 1: Sąd Burzy — piorun w miecz, cięcie na pół ──
  *vaelis0(a, v) {
    const d = a.face, y = GROUND - 44;
    this.cam((a.x + v.x) / 2, y, 1.6, -d * .03); a.play([[18, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 44;
    this.tipBolt(a); a.bladeT = .6; yield 16; this.tipBolt(a); a.bladeT = 1; yield 13; this.tipBolt(a, 1); yield 34;
    this.cam((a.x + v.x) / 2, GROUND - 52, 1.3); a.mcT = 0; a.play([[14, MOVES.vaelisF.keys[0][1]]]); yield 30;
    Game.ts = .5; this.cam(v.x, y, 1.7, 0, .3); a.play([[4, MOVES.vaelisF.keys[1][1]]]); a.ghost = 40; const x1 = clamp(v.x + d * 86, -60, SW + 60); Game.tween(a, { x: x1 }, 6, 'in'); Snd.play('dash'); Snd.play('swing2', a.char); yield 5;
    Game.ts = 1; for (const [q, n] of [[.3, 13], [-.62, 10], [.3, 24]]) { this.ink(a, v, q * d); yield n; }
    Game.ink = null; Game.flash('#ffffff', 1); a.x = x1; a.ghost = 0; a.bladeT = 0; a.aura = 0; a.gcT = 0; a.trail.length = 0; a.play([[1, MOVES.H.keys[2][1]], [70, POSE.kneel, 'io']]); v.play([[4, POSE.hit]]);
    this.cam(v.x + d * 34, GROUND - 38, 2.1, d * .04, .3); yield 24; Snd.play('heart'); yield 26;
    Game.ts = .55; v.slice = { a: .42 * -d * v.face * -1, cy: -30, dx: 0, dy: 0, c: a.S.en }; Snd.play('slice'); Fx.add({ k: 'slash', x: v.x, y: v.gx - 30, a: .42 * d, s: 90, w: 5, life: 18, c: a.S.en }); Fx.sparks(v.x, v.gx - 30, a.S.en, 40, 5); Game.flash('#7df6ff', .5);
    Game.tween(v.slice, { dx: d * 24, dy: 13 }, 46, 'io'); yield 50;
    for (let i = 0; i < 3; i++) Fx.bolt(v.x + rnd(-40, 40), SKY, v.x + rnd(-8, 8), GROUND - 25, a.S.en, 16, 2); Snd.play('thunder'); Game.flash('#bff4ff', .8); Game.shake(10); v.shatter({ up: true, v: 5, vy: -1.5, hot: .4 }); yield 22;
    Snd.play('shatter'); Fx.boom(v.x, GROUND - 14, a.S.en, 1); v.shatter({ up: false, v: 3.6, vy: -1.6, hot: .5 }); v.vis = false; yield 34;
  },
  // ── VAELIS 2: Tysiąc Cięć — teleporty, lód, roztrzaskanie ──
  *vaelis1(a, v) {
    const d = a.face, en = a.S.en; a.fix = true; // teleporty bez lądowania i kroków
    this.cam((a.x + v.x) / 2, GROUND - 48, 1.45); a.play([[12, MOVES.vaelisF.keys[0][1]]]); a.aura = 1; a.gcT = 1; Snd.play('charge'); yield 38;
    a.addGhost(); a.vis = false; a.aura = 0; a.gcT = 0; Fx.ring(a.x, GROUND - 30, en, 50); Fx.sparks(a.x, GROUND - 30, en, 24, 5); Snd.play('zap'); this.cam(v.x, GROUND - 42, 1.95, 0, .16); yield 24;
    v.play([[4, POSE.hit]]);
    for (let i = 0; i < 17; i++) {
      const q = rnd(PI), cx = v.x + rnd(-7, 7), cy = v.gx - rnd(14, 54), s = i & 1 ? 1 : -1; Fx.add({ k: 'slash', x: cx, y: cy, a: q, s: rnd(60, 110), w: 4, life: 15, c: en }); Fx.sparks(cx, cy, en, 9, 6, q, 1.2);
      a.x = v.x + s * Dice.rnd(28, 60); a.y = -Dice.rnd(0, 40); a.face = -s; a.pose = { ...Dice.pick([MOVES.L1, MOVES.L2, MOVES.L3, MOVES.H]).keys[1][1] }; a.J = solve(a.pose); a.build(); a.addGhost();
      v.pose = { ...(i & 1 ? POSE.hit : POSE.hit2) }; v.play([[20, v.pose]]); v.flash = 2; v.flashC = en[1]; Snd.play(i % 3 ? 'slice' : 'hit'); Game.shake(4); Cam.tgt.roll = s * .035;
      if (i === 8 || i === 14) { a.vis = true; this.ink(a, v, q); yield 8; Game.ink = null; a.vis = false; } yield max(2, 9 - i * .6);
    }
    v.flashC = null; a.fix = false; a.y = 0; a.x = clamp(v.x + d * 74, -60, SW + 60); a.face = d; a.vis = true; a.trail.length = 0; a.pose = { ...MOVES.H.keys[2][1] }; a.play([[50, POSE.kneel, 'io']]); Fx.ring(a.x, GROUND - 30, en, 40);
    v.tint = EN.ice; v.tintK = 0; v.freezeCape = true; Game.tween(v, { tintK: 1 }, 26); Snd.play('zap'); this.cam(v.x + d * 26, GROUND - 40, 1.75, 0, .08); yield 34; Snd.play('heart'); yield 30;
    Game.ts = .5; Game.flash('#ffffff', .9); Snd.play('shatter'); Snd.play('boom'); Game.shake(12); Fx.ring(v.x, v.gx - 32, EN.ice, 90, 26); Fx.star(v.x, v.gx - 32, EN.ice, 60); v.shatter({ v: 6, vy: -1, c: EN.ice, hot: .2, g: .12 }); yield 36; Snd.play('shatter'); yield 14;
  },
  // ── MORGRATH 1: Serce Pożogi — przebicie, uniesienie, spopielenie od środka ──
  *morgrath0(a, v) {
    const d = a.face, en = a.S.en; this.cam((a.x + v.x) / 2, GROUND - 48, 1.5); a.play([[14, MOVES.L3.keys[0][1]]]); a.aura = 1; a.gcT = 1; a.bladeT = .4; this.jets(a, 9); yield 36;
    a.ghost = 24; const x1 = v.x - d * 30; Game.tween(a, { x: v.x - d * 30 }, 8, 'in'); a.play([[8, MOVES.L3.keys[1][1], 'in']]); Snd.play('dash'); yield 8;
    this.ink(a, v, 0, v.x, GROUND - 34); yield 20; Game.ink = null; a.ghost = 0; Game.flash('#ffb050', .8); Fx.boom(v.x, GROUND - 34, en, .9); Snd.play('heavy'); a.bladeT = 0; a.gcT = 0;
    v.fix = true; v.play([[5, P({ ln: .75, hd: .5, wx: 5, wy: 14, ox: 6, oy: 14, sw: 1.2, hx: -3 })]]); this.cam(v.x - d * 6, GROUND - 44, 2, 0, .2); Game.ts = .6; yield 26; Game.ts = 1;
    const hold = P({ hx: 1, hy: -22, ln: -.08, hd: -.25, fx: 12, bx: -12, wx: 9, wy: -13, sw: -1.0, ox: 6, oy: -10 }); a.play([[44, hold, 'io']]); v.play([[34, P({ ln: -.35, hd: -.55, hy: -22, fx: 5, fy: 3, fa: .7, bx: -5, by: 2, ba: .8, wx: -7, wy: 13, sw: 1.9, ox: -5, oy: 14, sp: -.45 })]]);
    Game.hook = () => { const b = a.wp(a.J.base), t = a.wp(a.J.tip); v.x = lerp(b[0], t[0], .66); v.y = min(0, lerp(b[1], t[1], .66) + 31 - GROUND); };
    this.cam(a.x + d * 22, GROUND - 64, 1.7, d * .03, .06); yield 56; Snd.play('charge'); a.aura = 1; a.mcT = 1; a.bladeT = .35; v.tint = EN.ash; Game.tween(v, { tintK: 1 }, 60, 'lin');
    for (let i = 0; i < 20; i++) { const t = a.wp(a.J.base), e = a.wp(a.J.tip), k = i / 20; Fx.flame(lerp(t[0], e[0], k), lerp(t[1], e[1], k), 5, 1.2, en, 7); if (i % 5 === 0) Snd.play('fire'); Game.shake(1 + i * .25); yield 3; }
    this.ink(a, v, -1.0 * d, v.x, v.gx - 32); yield 16; Game.ink = null; Game.ts = .5; Game.flash('#fff0b0', 1); Fx.boom(v.x, v.gx - 32, en, 2); Snd.play('boom'); Game.shake(14); for (let i = 0; i < 30; i++) Fx.flame(v.x, v.gx - 32, 1, 5, en, 10);
    v.shatter({ v: 4.5, vy: -1.2, g: -.012, drag: .95, c: en, hot: .55, life: 1.3 }); Game.hook = null; a.bladeT = 0; a.mcT = 0; yield 44;
  },
  // ── MORGRATH 2: Gniew Zaćmienia — ostrze spada z nieba ──
  *morgrath1(a, v) {
    const d = a.face, en = a.S.en; this.cam((a.x + v.x) / 2, GROUND - 48, 1.6); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; a.bladeT = 1; this.jets(a, 16); Snd.play('charge'); yield 50;
    const ex = () => ECL.x + Cam.ox - floor(Cam.ox * .1); this.cam(ex(), ECL.y + 8, 1.9, 0, .09, 1); let k = 0, sy = -90, on = 0; const S = { r: 0 };
    Game.paint = (F, B) => {
      const x = ex(), c = en; if (S.r > 0) { for (let i = 0; i < 4; i++) B.ring(x, ECL.y, ECL.r + 2 + i, c[i], ECL.r + 2 + i, 0, 0, 1, 16 * S.r); for (let i = 0; i < 22; i++) { const q = i / 22 * TAU + Game.time * .01, l = (10 + 9 * sin(i * 5 + Game.time * .13)) * S.r; B.poly([[x + cos(q - .07) * (ECL.r + 3), ECL.y + sin(q - .07) * (ECL.r + 3)], [x + cos(q) * (ECL.r + 4 + l), ECL.y + sin(q) * (ECL.r + 4 + l)], [x + cos(q + .07) * (ECL.r + 3), ECL.y + sin(q + .07) * (ECL.r + 3)]], c[2]); } }
      if (on) { const X = v.x, w = m => m + sin(Game.time * .4) * .8, bl = (m, q, cc) => F.poly([[X - w(m), sy - 92], [X - w(m) * 1.25, sy - 26], [X, sy + q], [X + w(m) * 1.25, sy - 26], [X + w(m), sy - 92]], cc); bl(17, 5, c[3]); bl(13, 0, c[2]); bl(9, -5, c[1]); bl(4.5, -13, c[0]); F.poly([[X - 36, sy - 104], [X - 28, sy - 92], [X + 28, sy - 92], [X + 36, sy - 104], [X, sy - 97]], a.S.trim[1]); F.rect(X - 3, sy - 128, 6, 30, a.S.trim[3]); }
    };
    Game.tween(S, { r: 1 }, 40); Snd.play('gong'); yield 24; for (let i = 0; i < 40; i++) { const q = rnd(TAU); Fx.add({ k: 'fire', x: ex() + cos(q) * 40, y: ECL.y + sin(q) * 40, vx: cos(q) * rnd(1.5), vy: sin(q) * rnd(1.5), life: rnd(16, 34), s: rnd(3, 6), c: en }); } Snd.play('fire'); Game.flash('#ff7030', .4); Game.shake(6); yield 34;
    this.cam(v.x, GROUND - 62, 1.25, 0, .14); v.play([[20, P({ ln: -.3, hd: -.6, wx: 4, wy: 13, sw: 1, ox: 3, oy: 14 })]]); on = 1; Snd.play('heart'); const B = { y: -20 }; Game.hook = () => { sy = B.y; if (chance(.9)) Fx.flame(v.x + rnd(-14, 14), sy - rnd(70), 2, 1.4, en, 7); }; Game.tween(B, { y: 100 }, 46, 'out'); yield 56;
    Game.ts = .6; Game.tween(B, { y: GROUND - 6 }, 8, 'in'); Snd.play('swing2', a.char); yield 7; Game.ts = 1; a.vis = true; this.ink(a, v, PI / 2, v.x, GROUND - 30); yield 22; Game.ink = null;
    Game.flash('#ffffff', 1); Snd.play('boom'); Snd.play('thunder'); Game.shake(20); Fx.boom(v.x, GROUND - 10, en, 2.6); Fx.crack(v.x, en, 95); Fx.debris(v.x, GROUND, 40, 9); Fx.ring(v.x, GROUND, en, 180, 34, .22); v.tint = EN.ash; v.tintK = 1; for (let i = 0; i < 44; i++) Fx.flame(v.x + rnd(-34, 34), GROUND - rnd(110), 1, 2, en, 12); this.cam(v.x, GROUND - 50, 1.35, 0, .2); yield 20;
    on = 0; Game.hook = null; a.aura = 0; a.mcT = a.gcT = 0; a.bladeT = 0; Game.tween(S, { r: 0 }, 60); a.play([[30, STANCE]]); this.cam(v.x, GROUND - 40, 2.1, 0, .07); for (let i = 0; i < 8; i++) { v.smolder(3); yield 6; } Snd.play('heart'); yield 22;
    Snd.play('break'); v.shatter({ v: .7, vx: d * .5, vy: -.1, g: .05, c: en, hot: .12, sweep: .75, life: 1.2 }); yield 74; Game.paint = null;
  },
  // ── NEKROS 1: Wyrwana Dusza ──
  *nekros0(a, v) {
    const d = a.face, en = a.S.en, G = { up: 0, k: 0, cut: 0 }; if (abs(v.x - a.x) < 60) a.x = clamp(v.x - d * 70, -60, SW + 60);
    this.cam((a.x + v.x) / 2, GROUND - 52, 1.6); a.play([[16, P({ hx: -3, hy: -20, ln: -.05, fx: 11, bx: -12, wx: -10, wy: 8, sw: 2.2, sl: .8, ox: 19, oy: -4 })]]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 40;
    v.fix = true; v.play([[26, P({ ln: -.4, hd: -.6, fx: 4, fy: 3, fa: .6, bx: -4, by: 2, ba: .7, wx: -9, wy: 9, sw: 1.8, ox: -7, oy: 10 })]]); Game.tween(v, { y: -14 }, 50, 'io'); Snd.play('soul'); this.cam(v.x - d * 14, GROUND - 66, 1.3, -d * .03, .07);
    Game.paint = F => { if (G.k <= 0) return; const s = sin(Game.time * .09) * 2; v.eachPx((x, y, p) => { const l = (p & 255) * .35 + (p >> 8 & 255) * .45 + (p >> 16 & 255) * .2, hi = y < -34, X = v.x + x * v.face + s * (1 - y / 60) + (hi ? d : -d) * G.cut * 14; F.set(X, v.gx + y - G.up - (hi ? G.cut * 6 : -G.cut * 4), en[l > 150 ? 0 : l > 80 ? 1 : l > 35 ? 2 : 3], G.k * 13); }); };
    Game.tween(G, { k: 1, up: 38 }, 74, 'io'); v.tint = EN.dust; Game.tween(v, { tintK: 1 }, 74, 'lin'); for (let i = 0; i < 9; i++) { Fx.souls(v.x, v.gx - 34, 3, en, a); if (i % 3 === 0) Snd.play('soul'); Game.shake(2); yield 9; }
    a.play([[14, MOVES.H.keys[0][1]]]); a.bladeT = 1; a.mcT = 0; yield 24; Game.ts = .5; a.ghost = 20; Game.tween(a, { x: v.x - d * 40 }, 8, 'in'); a.play([[8, MOVES.H.keys[1][1], 'in']], [0, 8]); Snd.play('swing2', a.char); yield 7; Game.ts = 1;
    this.ink(a, v, .55 * d, v.x, v.gx - 62); yield 13; this.ink(a, v, -.4 * d, v.x, v.gx - 70); yield 18; Game.ink = null; a.trail.length = 0; a.bladeT = 0; a.aura = 0; a.gcT = 0; Game.flash(a.S.flash, .9); Snd.play('slice'); Fx.add({ k: 'slash', x: v.x, y: v.gx - 78, a: .3 * d, s: 100, w: 5, life: 22, c: en });
    Game.ts = .6; Game.tween(G, { cut: 1 }, 26); yield 28; Snd.play('shatter'); Snd.play('soul'); Game.paint = null; Fx.star(v.x, v.gx - 70, en, 46); Fx.ring(v.x, v.gx - 70, en, 80, 24); Fx.souls(v.x, v.gx - 70, 34, en, a); Fx.sparks(v.x, v.gx - 70, en, 50, 6); Game.shake(9); yield 34;
    Game.ts = 1; Game.tween(v, { y: 0 }, 10, 'in'); v.play([[10, POSE.kneel, 'in']]); a.play([[30, STANCE]]); yield 10; Snd.play('land'); Fx.dust(v.x, GROUND, 12); this.cam(v.x, GROUND - 40, 1.75); yield 30; Snd.play('heart'); yield 18; Snd.play('break'); v.shatter({ v: .7, vx: d * .6, vy: -.1, g: .05, c: en, hot: .1, sweep: .7, life: 1.1 }); yield 70;
  },
  // ── NEKROS 2: Brama Otchłani ──
  *nekros1(a, v) {
    const d = a.face, en = a.S.en, G = { r: 0, h: 0, s: 0, y: 40 }; if (abs(v.x - a.x) < 74) a.x = clamp(v.x - d * 82, -60, SW + 60);
    this.cam((a.x + v.x) / 2, GROUND - 48, 1.6); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; a.bladeT = .8; Snd.play('charge'); yield 42; a.play([[8, MOVES.vaelisD.keys[1][1], 'in']]); yield 8; Snd.play('boom'); Fx.boom(a.x + d * 20, GROUND, en, .8); Game.shake(8); a.mcT = 0; a.bladeT = 0; a.aura = 0;
    Game.paint = (F, B) => {
      const t = Game.time, r = G.r; if (G.s > 0) Fx.skull(B, v.x + sin(t * .05) * 2, GROUND - 70 + G.y, 8.5, en, G.s * 9);
      if (r > 2) { B.disc(v.x, GROUND + 2, r + 3, en[3], 16, (r + 3) * .24); B.disc(v.x, GROUND + 2, r, en[1], 16, r * .24); B.disc(v.x, GROUND + 3, r - 2, BLACK, 16, (r - 2) * .22); B.ring(v.x, GROUND + 3, r * .66, en[3], r * .14, 4, t * .05); B.ring(v.x, GROUND + 3, r * .36, en[2], r * .07, 3, -t * .08); }
      if (G.h > 0) for (let i = 0; i < 7; i++) { const q = i / 6 * 2 - 1; Fx.hand(F, v.x + q * r * .8, GROUND + 4 + (i & 1) * 3, (24 + (i * 7) % 17) * G.h, en, t + i * 21, -q); }
    };
    this.cam(v.x, GROUND - 58, 1.45, d * .02, .12); Game.tween(G, { r: 54 }, 34, 'back'); v.play([[14, POSE.hit]]); Snd.play('soul'); yield 30; Game.tween(G, { s: 1, y: 0 }, 60); Game.tween(G, { h: 1 }, 26, 'back'); Snd.play('fire'); Snd.play('gong'); Game.shake(7); Fx.souls(v.x, GROUND - 10, 16, en); yield 44;
    this.ink(a, v, PI / 2, v.x, GROUND - 26); yield 16; Game.ink = null; Game.flash(a.S.flash, .5); v.fix = v.sink = true; v.play([[20, P({ ln: -.2, hd: -.5, wx: 7, wy: -16, sw: -1.3, ox: 10, oy: -17 })]]); v.tint = en; Game.tween(v, { tintK: .5 }, 80, 'lin'); this.cam(v.x, GROUND - 46, 1.7, -d * .03, .04);
    for (const [y, n] of [[14, 20], [30, 22], [48, 24], [104, 30]]) { Game.tween(v, { y }, 12, 'io'); Game.shake(6); Snd.play('heavy'); Snd.play('soul'); Fx.souls(v.x, GROUND - 6, 7, en); Fx.debris(v.x, GROUND, 6, 4); yield n; }
    v.vis = false; Game.tween(G, { h: 0 }, 12, 'in'); yield 16; Snd.play('heart'); yield 18; Game.tween(G, { r: 0, s: 0 }, 9, 'in'); yield 9; Game.paint = null; Snd.play('boom'); Snd.play('thunder'); Game.flash('#ffffff', .8); Game.shake(16); Fx.boom(v.x, GROUND - 4, en, 2); Fx.crack(v.x, en, 80); Fx.souls(v.x, GROUND - 20, 30, en); Fx.debris(v.x, GROUND, 26, 7); yield 60;
  },
  // ── KAGE 1: Kwiat Wiśni — miecz ładuje się płatkami, jedno cięcie, cisza, schowanie miecza ──
  *kage0(a, v) {
    const d = a.face, en = a.S.en; this.cam((a.x + v.x) / 2, GROUND - 48, 1.6); a.play([[20, MOVES.kageF.keys[0][1], 'io']]); a.gcT = 1; let rain = 1;
    Game.hook = () => { if (rain && chance(.8)) Fx.petals(v.x + rnd(-150, 150), GROUND - 130, 1, en, 1); }; Snd.play('soul'); yield 26;
    // ładowanie: płatki wirują i wsiąkają w ostrze, które rozjaśnia się od rękojeści po czubek, a za Kage rozkwita kwiat
    const G = { k: 0, v: 0, f: 0 }, dim = Game.dimT, on = k => a.wp(at(a.J.hF, a.J.sw, 6 + 41 * k * a.J.sl, -7 * k * k)); // punkt na zakrzywionej klindze
    Game.paint = (F, B) => {
      const t = Game.time, [mx, my] = G.c || on(.3);
      if (G.f > 0) for (let i = 0; i < 5; i++) { const q = -PI / 2 + i * TAU / 5 + t * .004, R = 48 * G.f, pet = (s, w) => [[.1, 0], [.45, -.27], [.8, -.32], [1, -.13], [.88, 0], [1, .13], [.8, .32], [.45, .27]].map(([u, h]) => at([mx, my], q, u * R * s, h * R * w)); B.poly(pet(1.05, 1.08), en[3], 13); B.poly(pet(.97, .95), en[2], 12); B.poly(pet(.6, .5), en[1], 9); }
      if (G.v > 0) for (let i = 0; i < 64; i++) { const u = (t * .017 + i * .618) % 1, r = 120 * pow(1 - u, 1.4), q = i * i * .73 + u * 5.5, [x, y] = on((i * 7 % 11) / 10 * max(.15, G.k)), X = x + cos(q) * r, Y = y + sin(q) * r * .62; if (u > G.v && G.k >= 1) continue; F.line(X, Y, X - cos(q + 1.2) * 5 * (1 - u), Y - sin(q + 1.2) * 3 * (1 - u), en[3], 1, 0, 10); F.rect(X, Y, 2, 2, en[u > .6 ? 0 : 1]); }
      if (G.k > 0) { const e = on(G.k), w = sin(t * .5) > 0 ? 1 : 0; for (const [c, th, dn] of [[3, 7 + w, 7], [2, 4 + w, 12], [0, 2, 16]]) for (let i = 0; i < 6; i++) F.line(...on(G.k * i / 6), ...on(G.k * (i + 1) / 6), en[c], th, 0, dn); F.disc(...e, 2 + w, en[0]); }
    };
    Game.dimT = .8; a.play([[16, P({ hx: -1, hy: -20, ln: -.04, hd: .05, fx: 12, bx: -11, wx: 9, wy: 1, sw: -1.52, ox: 8, oy: 5 }), 'io']]); this.cam(a.x + d * 6, GROUND - 52, 1.75, -d * .02, .09); Game.tween(G, { v: 1 }, 20); yield 16; Snd.play('charge');
    for (const k of [.34, .67, 1]) { Game.tween(G, { k }, 14, 'out'); yield 14; Fx.ring(...on(k), en, 18 + k * 24, 16); Fx.sparks(...on(k), en, 8 + k * 14, 3 + k * 3); Fx.ring(a.x, GROUND, en, 40 + k * 60, 18, .25); Game.shake(2 + k * 3); yield 6; }
    G.c = on(.3); Game.tween(G, { f: 1 }, 18, 'back'); Game.flash(a.S.flash, .45); Snd.play('iaido'); Fx.star(...on(1), en, 46); Fx.petals(...on(.5), 50, en); yield 34; // pełny rozkwit
    a.bladeT = .55; Game.tween(G, { f: 0, v: 0 }, 12, 'in'); Fx.petals(...on(.4), 40, en); a.play([[12, MOVES.kageF.keys[0][1], 'io']]); this.cam((a.x + v.x) / 2, GROUND - 48, 1.6, 0, .14); Game.dimT = dim; Snd.play('heart'); yield 28; Game.paint = null;
    const x1 = v.x + d * 74; a.ghost = 30; a.play([[4, MOVES.kageF.keys[1][1], 'in']]); Game.tween(a, { x: x1 }, 5, 'in'); Snd.play('dash'); yield 4;
    this.ink(a, v, -.12 * d, v.x, GROUND - 34); yield 26; Game.ink = null; a.x = x1; a.ghost = 0; a.trail.length = 0; a.gcT = 0; a.play([[1, MOVES.kageF.keys[1][1]], [56, P({ hx: -1, hy: -21, ln: .1, hd: .15, wx: 3, wy: 10, sw: 2.7, sl: .55, ox: 5, oy: 11 }), 'io']]); v.play([[3, v.pose]]);
    this.cam(v.x + d * 36, GROUND - 44, 1.7, 0, .2); yield 64; Snd.play('parry'); a.bladeT = 0; Fx.star(...a.wp(a.J.hF), en, 14); yield 16; // klik pochwy, blask gaśnie
    rain = 0; Game.ts = .45; Snd.play('slice'); Snd.play('shatter'); Game.flash(a.S.flash, .8); Game.shake(8); for (let i = 0; i < 9; i++) Fx.add({ k: 'slash', x: v.x + rnd(-6, 6), y: v.gx - rnd(12, 56), a: rnd(PI), s: rnd(50, 100), w: 4, life: 20 + i, c: en });
    yield 6; v.shatter({ v: 2.6, vy: -1, g: -.02, drag: .96, c: en, hot: .85, life: 1.1 }); Fx.petals(v.x, GROUND - 34, 170, en); Fx.ring(v.x, GROUND - 32, en, 110, 34); yield 44; Game.hook = null;
  },
  // ── KAGE 2: Księżyc Cieni — klony i cięcie na cztery części ──
  *kage1(a, v) {
    const d = a.face, en = a.S.en, G = { k: 0, m: 0, cut: 0, r: 105 }, seat = [-1, 1, -.55, .55]; this.cam((a.x + v.x) / 2, GROUND - 48, 1.6); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 40;
    a.vis = false; a.mcT = a.gcT = 0; a.aura = 0; Fx.petals(a.x, GROUND - 34, 60, en); Fx.ring(a.x, GROUND - 32, en, 50); Snd.play('soul'); this.cam(v.x, GROUND - 62, 1.25);
    a.pose = { ...MOVES.kageF.keys[0][1] }; a.play([[1, a.pose]]);
    Game.paint = (F, B) => {
      if (G.m > 0) { const X = v.x, Y = GROUND - 92; B.disc(X, Y, 46 * G.m, en[3]); B.disc(X, Y, 43 * G.m, en[1]); B.disc(X - 9, Y - 7, 9 * G.m, en[2], 8); B.disc(X + 14, Y + 12, 6 * G.m, en[2], 8); }
      if (G.k > 0) seat.forEach((s, i) => { const f = s < 0 ? 1 : -1, x = v.x + s * G.r, y = GROUND - (i > 1 ? 46 : 0); a.eachPx((px, py, p) => { const l = (p & 255) + (p >> 8 & 255) + (p >> 16 & 255); F.set(x + px * f, y + py, en[l > 420 ? 1 : l > 170 ? 2 : l > 90 ? 3 : 4], 15 * G.k); }); });
      if (G.cut > 0) v.eachPx((x, y, p) => { const q = y + 32, h = abs(x) > abs(q), e = abs(abs(x) - abs(q)), c = G.cut; F.set(v.x + x * v.face + (h ? sign(x) * v.face * c * 17 : 0), v.gx + y + (h ? c * c * 8 : q < 0 ? -c * 15 : c * 2), e < 1.3 ? en[0] : p); });
    };
    Game.tween(G, { m: 1 }, 40, 'back'); yield 26; Game.tween(G, { k: 1 }, 24); Snd.play('gong'); for (const s of seat) Fx.ring(v.x + s * G.r, GROUND - 32, en, 40); v.play([[14, POSE.hit]]); yield 50;
    a.build(); Game.tween(G, { r: 8 }, 9, 'in'); Snd.play('dash'); Snd.play('swing2', a.char); yield 9; G.k = 0;
    for (const q of [.785, -.785]) { this.ink(a, v, q, v.x, GROUND - 32); yield 13; } this.ink(a, v, .785, v.x, GROUND - 32); yield 8; Game.ink = null; Game.flash('#ffffff', 1); Game.shake(12); Snd.play('boom');
    v.build(); v.vis = false; G.cut = .01; a.x = v.x - d * 78; a.trail.length = 0; a.vis = true; a.play([[1, MOVES.H.keys[2][1]], [50, POSE.kneel, 'io']]); this.cam(v.x - d * 16, GROUND - 50, 1.5); yield 28; Snd.play('heart'); Game.ts = .6; Snd.play('slice'); Game.tween(G, { cut: 1 }, 44, 'io'); yield 48;
    Game.paint = null; Snd.play('shatter'); Fx.star(v.x, GROUND - 32, en, 60); Fx.ring(v.x, GROUND - 32, en, 100, 30); v.shatter({ v: 4.5, vy: -1.4, c: en, hot: .5 }); Fx.petals(v.x, GROUND - 32, 130, en); Game.shake(9); yield 42;
  },
  // ── ANKHAR 1: Waga Dusz — serce kontra pióro ──
  *ankhar0(a, v) {
    const d = a.face, en = a.S.en, T = a.S.trim, G = { k: 0, tilt: 0, h: 0, on: 0, sh: 0 }, top = GROUND - 124;
    if (abs(v.x - a.x) < 74) Game.tween(a, { x: v.x - d * 84 }, 16, 'io');
    this.cam((a.x + v.x) / 2, GROUND - 48, 1.6); a.play([[16, PLANT, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 40; this.cam(v.x - d * 18, GROUND - 72, 1.22, 0, .08); a.mcT = 0;
    const pan = s => { const q = G.tilt * s; return [v.x + s * 50 * cos(G.tilt), top + 10 + sin(q) * 50 + (1 - G.k) * 70 + 34]; };
    Game.paint = (F, B) => {
      if (G.k <= 0) return; const D = 16 * G.k, oy = (1 - G.k) * 70, X = v.x, Y = top + 10 + oy, L = [X - 50 * cos(G.tilt), Y - sin(G.tilt) * 50], R = [X + 50 * cos(G.tilt), Y + sin(G.tilt) * 50];
      B.line(X, Y, X, GROUND, T[3], 5, 0, D); B.line(X - 1, Y, X - 1, GROUND, T[1], 2, 0, D); B.disc(X, Y - 11, 9, en[2], D); B.disc(X, Y - 11, 6.5, en[0], D); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + Game.time * .01; B.line(X + cos(q) * 11, Y - 11 + sin(q) * 11, X + cos(q) * 15, Y - 11 + sin(q) * 15, en[1], 1, 0, D); }
      B.line(...L, ...R, T[3], 5, 0, D); B.line(L[0], L[1] - 1, R[0], R[1] - 1, T[1], 2, 0, D); B.disc(X, Y, 4, T[0], D);
      for (const s of [-1, 1]) { const [px, py] = pan(s), E = s < 0 ? L : R; B.line(...E, px - 15, py, T[2], 1, 2, D); B.line(...E, px + 15, py, T[2], 1, 2, D); B.disc(px, py + 1, 17, T[3], D, 5); B.disc(px, py, 16, T[1], D, 3.5); }
      const [fx, fy] = pan(d); if (G.k > .9) { B.poly([[fx - 3, fy - 2], [fx - 7, fy - 14], [fx + 1, fy - 27], [fx + 6, fy - 15], [fx + 2, fy - 3]], WHITE); B.line(fx - 1, fy - 1, fx + 1, fy - 25, T[1]); }
      if (G.on) { const [hx, hy] = pan(-d), k = G.h, x = lerp(v.x, hx, k), y = lerp(GROUND - 38, hy - 8, k) - sin(k * PI) * 26, r = 6 + (Game.time % 34 < 8 ? 1.6 : 0); F.disc(x - 3, y - 2, r * .62, col('#e03048')); F.disc(x + 3, y - 2, r * .62, col('#ff5a5a')); F.poly([[x - r, y], [x + r, y], [x, y + r + 2]], col('#e03048')); F.set(x + 3, y - 4, WHITE); }
    };
    Game.tween(G, { k: 1 }, 44, 'back'); Snd.play('gong'); Game.shake(5); for (let i = 0; i < 6; i++) { Fx.sand(v.x + rnd(-60, 60), GROUND - 4, 14, en, 2.4, 4); yield 8; }
    v.play([[14, POSE.hit]]); Game.flash('#ff8080', .3); Snd.play('heavy', a.char); v.scream(); G.on = 1; Fx.star(v.x, GROUND - 38, en, 34); Game.tween(G, { h: 1 }, 46, 'io'); yield 50; Snd.play('heart'); yield 34;
    Snd.play('scales'); Game.tween(G, { tilt: -d * .16 }, 14, 'io'); yield 16; Game.tween(G, { tilt: d * -.07 }, 14, 'io'); yield 18; Snd.play('heart'); Game.tween(G, { tilt: -d * .34 }, 16, 'in'); yield 15; // serce cięższe od pióra
    Game.shake(9); Snd.play('scales'); Snd.play('boom'); Game.flash('#ffe08a', .5); Fx.say(v.x, GROUND - 86, 'WINNY!', EN.fire, 2); yield 26;
    v.play([[24, POSE.kneel, 'io']]); v.tint = en; Game.tween(v, { tintK: 1 }, 56, 'lin'); Snd.play('sand'); this.cam(v.x - d * 14, GROUND - 50, 1.6, d * .02, .06); for (let i = 0; i < 9; i++) { Fx.sand(v.x + rnd(-10, 10), GROUND - rnd(50), 5, en, 1, 0); yield 7; }
    a.play([[8, P({ hy: -25, wx: 11, wy: -10, sw: -1.5, ox: 12, oy: -13 })], [12, PLANT, 'in']]); yield 12; Snd.play('heavy', a.char); Snd.play('sand'); Game.shake(12); Fx.ring(a.x + d * 14, GROUND, en, 120, 24, .22); Fx.crack(v.x, en, 60); yield 8;
    Game.tween(G, { k: 0 }, 40, 'in'); G.on = 0; v.shatter({ v: .8, vx: d * .7, vy: -.15, g: .06, c: en, hot: 0, sweep: .7, life: 1.3 }); a.aura = 0; a.gcT = 0; for (let i = 0; i < 9; i++) { Fx.sand(v.x + d * i * 3, GROUND - 4, 8, en, 1.5, 1); yield 7; } Game.paint = null; yield 14;
  },
  // ── ANKHAR 2: Grobowiec — trąba, sarkofag i włócznie ──
  *ankhar1(a, v) {
    const d = a.face, en = a.S.en, G = { tw: 0, y: 92, lid: 0, lx: 1, sp: 0, out: 1 }, ang = [.42, 2.72, -.12, 3.26, 1.05, 2.09];
    if (abs(v.x - a.x) < 74) Game.tween(a, { x: v.x - d * 88 }, 16, 'io');
    this.cam((a.x + v.x) / 2, GROUND - 50, 1.5); a.play([[14, P({ hx: -3, ln: -.1, wx: -9, wy: 5, sw: -1.9, ox: 18, oy: -10 }), 'back']]); a.aura = 1; a.gcT = 1; Snd.play('charge'); yield 34;
    Game.paint = (F, B) => {
      const t = Game.time; if (G.y < 90) Fx.coffin(B, v.x, GROUND + 1 + G.y, a.S, 1);
      if (G.tw > .03) Fx.twister(F, v.x, GROUND + 3, 92 * G.tw, 30 * G.tw, en, t * 1.8, 11);
      if (G.sp > 0) ang.forEach((q, i) => { const k = clamp(G.sp * 6 - i, 0, 1); if (k <= 0) return; const l = lerp(150, 6, k); Fx.spear(i & 1 ? B : F, v.x - cos(q) * l, GROUND - 38 + G.y - sin(q) * l * .8, q, 52, en, G.y > 20 ? 0 : 16); });
      if (G.lid > 0) Fx.coffin(F, v.x + d * G.lx * 60, GROUND + 1 + G.y - G.lx * 24, a.S, 0);
    };
    Snd.play('whirl'); Game.tween(G, { tw: 1 }, 26); v.fix = true; Game.tween(v, { y: -16 }, 40, 'io'); v.play([[20, P({ ln: -.3, hd: -.5, fx: 4, fy: 3, bx: -4, by: 2, wx: -9, wy: -4, sw: -2.4, ox: -7, oy: -8 })]]); for (let i = 0; i < 7; i++) { Fx.sand(v.x + rnd(-20, 20), GROUND - 5, 12, en, 2.6, 4); Game.shake(2); yield 8; }
    Snd.play('gong'); Game.tween(G, { y: 0 }, 34); Game.shake(8); Fx.debris(v.x, GROUND, 22, 6); Fx.crack(v.x, en, 50); this.cam(v.x - d * 10, GROUND - 58, 1.45, 0, .1); yield 38;
    Game.tween(G, { tw: 0 }, 16); Game.tween(v, { y: -4 }, 14, 'in'); v.play([[12, P({ ln: 0, hd: .1, fx: 3, bx: -3, wx: 4, wy: 6, sw: 1.5, sl: .4, ox: 3, oy: 6 })]]); yield 20; Snd.play('heart'); yield 16;
    G.lid = 1; Game.tween(G, { lx: 0 }, 13, 'in'); a.play([[10, P({ hx: 3, ln: .25, fx: 14, wx: -9, wy: 7, sw: -2, ox: 20, oy: 2 }), 'in']]); yield 13; v.scream(); v.vis = false; Snd.play('coffin'); Game.shake(14); Game.flash('#ffe08a', .6); Fx.sand(v.x, GROUND - 40, 60, en, 5); Fx.ring(v.x, GROUND - 40, en, 70); yield 34;
    a.play([[10, P({ hx: -3, ln: -.2, wx: 4, wy: -18, sw: -1.5, ox: 8, oy: -16 })]]); yield 16; a.play([[5, PLANT, 'in']]); Game.tween(G, { sp: 1 }, 26, 'lin'); for (let i = 0; i < 6; i++) { yield 4; Snd.play('spear'); Game.shake(6); Fx.sparks(v.x, GROUND - 40, en, 14, 5); } yield 6;
    v.vis = true; this.ink(a, v, .42 * d, v.x, GROUND - 38); yield 18; Game.ink = null; v.vis = false; Game.flash('#ffffff', .8); this.cam(v.x - d * 8, GROUND - 50, 1.6, -d * .02, .05); yield 26; Snd.play('heart'); yield 26;
    Game.tween(G, { y: 96 }, 66, 'in'); Snd.play('sand'); Snd.play('whirl'); for (let i = 0; i < 11; i++) { Fx.sand(v.x + rnd(-24, 24), GROUND - 3, 12, en, 2, 2.5); Game.shake(3); yield 6; }
    Game.paint = null; Snd.play('boom'); Game.shake(10); Fx.sand(v.x, GROUND - 6, 90, en, 4, 5); Fx.ring(v.x, GROUND, en, 110, 26, .22); Fx.crack(v.x, en, 60); a.aura = 0; a.gcT = 0; yield 44;
  },
  *finisher(a, v, n) {
    a.face = v.x >= a.x ? 1 : -1; v.face = -a.face; v.vx = a.vx = 0; Game.phase = 'cine'; Game.banner('', 1); Game.bars = 1; Game.dimT = .72; Game.hudT = 0;
    Fx.ring(a.x, GROUND - 32, a.S.en, 60); Snd.play('gong');
    // obaj muszą zmieścić się w kadrze: z daleka zwycięzca najpierw doskakuje
    if (abs(v.x - a.x) > 105) { this.cam(v.x - a.face * 45, GROUND - 48, 1.4, 0, .16); a.play([[6, POSE.dash]]); a.ghost = 16; Snd.play('dash'); Game.tween(a, { x: v.x - a.face * 90 }, 14, 'io'); yield 16; }
    yield* this[a.char + n](a, v);
    Game.ts = 1; this.end(a); a.trail.length = 0; a.y = 0; a.vis = true; a.set_('win'); v.vis = false; v.dead = true; Game.dimT = .35; this.cam(a.x, GROUND - 52, 1.6, 0, .07); Game.banner(CHARS[a.char].fin[n], 150, a.S.en, 3, 158); Game.sub = 'FINISHER!'; Snd.play('gong');
    yield 50; if (a.elec) this.tipBolt(a, 1); else this.jets(a, 20); yield 95;
    Cam.tgt = null; Game.bars = 0; Game.dimT = 0; Game.hudT = 1; a.wins++; Game.endMatch(a);
  }
};
