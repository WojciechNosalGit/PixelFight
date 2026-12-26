'use strict';
// ───────── Drugie superataki: fala mocy po ziemi, a po trafieniu wielkie przyzwanie na cały ekran ─────────
// gładka krzywa przez podane punkty, próbkowana mniej więcej co 2 piksele
function curve(P) {
  const o = [], q = i => P[clamp(i, 0, P.length - 1)];
  for (let i = 0; i < P.length - 1; i++) {
    const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), n = max(1, round(hypot(c[0] - b[0], c[1] - b[1]) / 2));
    for (let j = 0; j < n; j++) { const t = j / n, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); o.push([f(0), f(1)]); }
  }
  return o;
}
// przyciemniona rampa: wielkie bryły dostają poświatę na cały ekran, więc bez tego byłyby wyprane z cieni
const shade = (c, k) => c.map(v => (255 << 24 | (v >> 16 & 255) * k << 16 | (v >> 8 & 255) * k << 8 | (v & 255) * k) >>> 0);
const Big = {
  // chmury pod górną krawędzią kadru
  clouds(L, k, c, t) { for (let r = 0; r < 3; r++) for (let i = -1; i < 15; i++) { const x = Cam.ox + i * 30 + ((t * (.2 + r * .15) + r * 13) % 30), y = 26 - r * 9 - (1 - k) * 60 + sin(i * 2.3 + r + t * .02) * 5; L.disc(x, y, 24, c[4 - r], 16, 13); } },
  // smok: ciało z segmentów wzdłuż krzywej; h = numer punktu, w którym jest głowa. W pętlach część ciała jest przed rywalem, część za nim
  dragon(F, B, path, h, d, c, t) {
    const N = 92, at_ = i => path[clamp(floor(i), 0, path.length - 1)], front = i => { const p = at_(i), q = at_(i - 4); return p[1] > 84 && (p[0] - q[0]) * d > 0; };
    for (let i = N; i >= 0; i--) {
      const k = h - i * 2.4; if (k < 1 || k >= path.length) continue; const [x, y] = at_(k), [x0, y0] = at_(k - 5), l = hypot(x - x0, y - y0) || 1, ux = (x - x0) / l, uy = (y - y0) / l, s = ux < 0 ? -1 : 1, nx = uy * s, ny = -ux * s; // (nx, ny) = grzbiet
      const r = (i < 6 ? 8 + i * .7 : 12.5 * (1 - (i - 6) / N)) + 1.2, L = front(k) ? F : B; if (y > GROUND + 1) continue;
      if (i % 4 === 0) L.poly([[x + nx * r * .7 - ux * 4, y + ny * r * .7 - uy * 4], [x + nx * (r + 8) - ux * 7, y + ny * (r + 8) - uy * 7], [x + nx * r * .7 + ux * 4, y + ny * r * .7 + uy * 4]], c[1]);
      L.disc(x, y, r + 1.4, c[4]); L.disc(x, y, r, c[2]); L.disc(x - nx * r * .35, y - ny * r * .35, r * .62, c[1]); L.disc(x - nx * r * .5, y - ny * r * .5, r * .3, c[0]); if (i % 3 === 0) L.line(x + nx * r * .9, y + ny * r * .9, x + nx * r * .3 - ux * 3, y + ny * r * .3 - uy * 3, c[3], 2);
      if (i === 20 || i === 58) for (const e of [0, 1]) { const g = sin(t * .3 + e * 2 + i) * 4, X = x - nx * (r + 9) + ux * (e * 9 + g), Y = y - ny * (r + 9) + uy * (e * 9 + g); L.line(x, y, X, Y, c[2], 4); for (const w of [-4, 0, 4]) L.line(X, Y, X + ux * 5 - nx * 3 + uy * w, Y + uy * 5 - ny * 3 - ux * w, c[0], 1); }
    }
    if (h < 6 || h >= path.length) return; const [x, y] = at_(h), [x0, y0] = at_(h - 9), a = atan2(y - y0, x - x0), s = cos(a) < 0 ? -1 : 1, L = front(h) ? F : B; if (y > GROUND - 2) return;
    const j = 4 + 3 * sin(t * .35), g = (o, k) => L.poly(o.map(([u, v]) => at([x, y], a, u * 1.45, v * 1.45 * s)), k), ln = (u0, v0, u1, v1, k, w = 1) => L.line(...at([x, y], a, u0 * 1.45, v0 * 1.45 * s), ...at([x, y], a, u1 * 1.45, v1 * 1.45 * s), k, w);
    for (const [u, v] of [[-20, -11], [-24, -3], [-23, 5], [-17, 11]]) g([[-4, -7], [u, v], [-4, 7]], c[1]); // grzywa
    g([[-7, 2], [5, 4], [18, 6 + j], [15, 10 + j], [0, 10]], c[4]); g([[-5, 3], [5, 5], [16, 7 + j], [14, 9 + j], [1, 8]], c[2]); // żuchwa
    g([[-9, -8], [3, -10], [17, -5], [22, -1], [19, 4], [4, 4], [-9, 6]], c[4]); g([[-7, -6], [3, -8], [16, -4], [20, -1], [17, 2], [4, 2], [-7, 5]], c[2]); g([[-6, -5], [3, -7], [15, -3], [18, -1], [3, -2]], c[1]);
    for (const u of [8, 12, 16]) { g([[u, 2], [u + 1.5, 6], [u + 3, 2]], WHITE); g([[u - 2, 5 + j * .8], [u, 2 + j * .8], [u + 1, 6 + j * .8]], WHITE); }
    g([[-3, -6], [-12, -16], [-23, -19], [-13, -11], [-7, -4]], c[0]); g([[2, -5], [7, -5], [5, -2], [1, -2]], WHITE); for (const e of [0, 1]) { const w = sin(t * .2 + e * 2) * 6; ln(17, -2 + e * 3, 4, -12 + e * 28 + w, c[1]); ln(4, -12 + e * 28 + w, -14, -17 + e * 38 - w, c[1]); } // rogi, oko, wąsy
  },
  // olbrzymi żniwiarz: k = jak bardzo wyrósł z ziemi, q = kąt kosy, q0 = skąd idzie zamach
  reaper(F, B, x, d, k, q, q0, c, t, arc) {
    if (k <= 0) return; const Y = GROUND + 2 + (1 - k) * 150, cut = P4 => P4.map(([u, v]) => [x + u, min(GROUND + 2, Y + v)]), w = i => sin(t * .07 + i) * 4;
    const body = col('#0a1622'), fold = col('#16303c'), cl = q => [[-96 - q, 0], [-80 - q + w(1), -26], [-66 - q + w(3), -62], [-60 - q, -98], [-34, -116 - q], [-22 - q, -128], [-20 - q, -150], [-6, -166 - q], [6, -166 - q], [20 + q, -150], [22 + q, -128], [34, -116 - q], [60 + q, -98], [66 + q + w(4), -62], [80 + q + w(2), -26], [96 + q, 0]];
    B.poly(cut(cl(2)), c[2]); B.poly(cut(cl(0)), body); for (let i = 0; i < 9; i++) if (k > .9) Fx.flame(x - 84 + i * 21, GROUND + rnd(-6, 2), chance(.25) ? 1 : 0, .7, c, 6);
    for (const [u, v] of [[-62, -30], [-38, -62], [-12, -20], [16, -44], [42, -24], [64, -40]]) B.line(...cut([[u, v + 30]])[0], ...cut([[u * .55, v - 48]])[0], fold, 3); // fałdy
    if (Y - 128 < GROUND) { B.disc(x, Y - 136, 20, c[4], 16, 25); B.disc(x, Y - 135, 18, BLACK, 16, 23); Fx.skull(B, x + d, Y - 130, 2.6, c); for (const e of [-1, 1]) B.disc(x + d + e * 8, Y - 133, 2.2 + sin(t * .2) * .8, c[0]); }
    for (let i = 0; i < 4; i++) if (Y - 88 + i * 9 < GROUND) B.line(x - 15 + i * 2, Y - 88 + i * 9, x + 15 - i * 2, Y - 88 + i * 9, c[2], 2); // żebra
    const o = [x + d * 16, Y - 84], hd = at(o, q, 30, 0); for (const [s, p] of [[-1, o], [1, hd]]) { B.line(x + s * 40, Y - 102, (x + s * 40 + p[0]) / 2 + s * 14, (Y - 102 + p[1]) / 2 + 12, c[4], 11); B.line((x + s * 40 + p[0]) / 2 + s * 14, (Y - 102 + p[1]) / 2 + 12, ...p, c[2], 4); }
    if (arc > 0) { const A = [], n = 14; for (let i = 0; i <= n; i++) A.push(at(o, lerp(q0, q, i / n), 118, 0)); for (let i = n; i >= 0; i--) A.push(at(o, lerp(q0, q, i / n), 118 - 52 * i / n, 0)); F.poly(A, c[2], 9 * arc); for (let i = 1; i <= n; i++) F.line(...A[i - 1], ...A[i], c[0], 2, 0, 16 * arc); }
    const L = arc > 0 ? F : B; L.line(...at(o, q, -46, 0), ...at(o, q, 86, 0), c[4], 6); L.line(...at(o, q, -46, 0), ...at(o, q, 86, 0), c[1], 2); scytheFx(L, o, q, 2.5, c, d); for (const p of [o, hd]) { L.disc(...p, 6, c[4]); L.disc(...p, 4.6, c[1]); }
  },
  obelisk(L, x, y, T, c, lit) {
    const p = q => q.map(([u, v]) => [x + u, min(GROUND + 3, y + v)]); L.poly(p([[-13, 3], [-9, -84], [0, -100], [9, -84], [13, 3]]), T[4]); L.poly(p([[-11, 2], [-7, -83], [7, -83], [11, 2]]), T[2]); L.poly(p([[2, 2], [2, -83], [7, -83], [11, 2]]), T[3]); L.poly(p([[-8, -84], [0, -97], [8, -84]]), lit ? c[0] : T[0]);
    for (let i = 0; i < 6; i++) { const Y = y - 74 + i * 12; if (Y > GROUND) break; const k = lit ? c[0] : T[4]; if (i % 3 === 0) { L.ring(x, Y, 3, k); } else if (i % 3 === 1) { L.line(x - 3, Y - 2, x + 3, Y - 2, k); L.line(x, Y - 2, x, Y + 3, k); } else { L.line(x - 3, Y, x, Y - 3, k); L.line(x, Y - 3, x + 3, Y, k); L.line(x - 3, Y + 2, x + 3, Y + 2, k); } }
  },
  // tarcza słońca z okiem
  sun(L, x, y, r, c, t, open) {
    if (r < 3) return; L.disc(x, y, r * 1.75, c[3], 4); L.disc(x, y, r * 1.4, c[2], 6);
    for (let i = 0; i < 16; i++) { const a = t * .012 + i / 16 * TAU, R = r * (i & 1 ? 1.45 : 1.8) + sin(t * .2 + i) * 2; L.poly([at([x, y], a, r * 1.08, -r * .13), at([x, y], a, R, 0), at([x, y], a, r * 1.08, r * .13)], c[i & 1 ? 2 : 1]); }
    L.disc(x, y, r, c[3]); L.disc(x, y, r - 2, c[1]); const h = r * .42 * open, w = r * .74; if (h < 1) { L.line(x - w, y, x + w, y, c[4], 2); return; }
    L.poly([[x - w, y], [x - w * .4, y - h], [x + w * .3, y - h], [x + w, y], [x + w * .3, y + h * .8], [x - w * .4, y + h * .8]], c[4]); L.disc(x, y, h * .8, c[2]); L.disc(x, y, h * .4, BLACK); L.line(x - w, y - h - 5, x + w * .8, y - h - 6, c[4], 2); L.line(x - 1, y + h, x - 4, y + h + 9, c[4], 2); L.line(x + 3, y + h, x + w * .7, y + h + 8, c[4], 2);
  },
  // katana zwrócona ostrzem w stronę kąta a; (x, y) = czubek; w ziemi widać tylko to, co wystaje
  katana(L, x, y, a, c, k = 1, lit) {
    const p = (u, v = 0) => at([x, y], a, -u, v), d = 16 * k; let u0 = 0; if (y > GROUND + 3) u0 = min(20, (y - GROUND - 3) / max(.2, sin(a)));
    L.line(...p(u0), ...p(27), c[lit ? 1 : 3], 3, 0, d); L.line(...p(u0), ...p(27), c[0], 1, 0, d); L.line(...p(27, -4), ...p(27, 4), c[1], 2, 0, d); L.line(...p(29), ...p(37), c[lit ? 1 : 4], 2, 0, d); if (lit) L.disc(...p(14), 5, c[2], 5);
  },
  torii(L, x, k, c) {
    const y = GROUND + 2 + (1 - k) * 170, R = (u, v, w, h, q) => { const Y = y + v; if (Y < GROUND + 2) L.rect(x + u, Y, w, min(h, GROUND + 2 - Y), q); };
    for (const s of [-1, 1]) { R(s * 74 - 7, -128, 14, 130, c[4]); R(s * 74 - 5, -128, 6, 130, c[3]); R(s * 74 - 9, -8, 18, 10, BLACK); } R(-98, -112, 196, 11, c[4]); R(-98, -112, 196, 4, c[3]); R(-7, -132, 14, 22, c[4]); R(-116, -142, 232, 14, c[4]); R(-116, -142, 232, 5, c[2]); R(-122, -147, 14, 9, c[3]); R(108, -147, 14, 9, c[3]);
  },
  // skała w ogniu; d = kierunek lotu w poziomie
  meteor(L, x, y, r, d, c, t) {
    const v = [d * .72, .7]; for (const [k, q] of [[3.4, 3], [2.7, 2], [2, 1]]) L.poly([[x - v[1] * r * 1.12, y + v[0] * r * 1.12], [x - v[0] * r * k + sin(t * .7 + k) * r * .2, y - v[1] * r * k], [x + v[1] * r * 1.12, y - v[0] * r * 1.12]], c[q], 14);
    L.disc(x, y, r * 1.22, c[3]); L.disc(x, y, r * 1.1, c[1]); L.disc(x, y, r, col('#3a2030')); L.disc(x - r * .18, y - r * .2, r * .76, col('#5a3440')); if (r < 14) return;
    for (const [u, w, s] of [[-.4, -.35, .2], [.3, -.1, .26], [-.2, .4, .22], [.5, .5, .14], [.15, -.65, .13]]) { L.disc(x + u * r, y + w * r, s * r, col('#24121e')); L.disc(x + u * r + 1, y + w * r + 1, s * r * .6, c[3]); }
    for (let i = 0; i < 7; i++) { const a = i * 2.1, p = at([x, y], a, r * .3, 0), q = at([x, y], a + .4, r * .64, 0); L.line(...p, ...q, c[2], 2); L.line(...q, ...at([x, y], a + .15, r * .96, 0), c[1], 1); }
  }
};
// kolejny cios w trakcie sceny: rywalem szarpie, ale życie schodzi dopiero na końcu
function jolt(a, v, i, big, x = v.x + rnd(-8, 8), y = v.gx - rnd(16, 50)) {
  const en = a.S.en; v.play([[3, i & 1 ? POSE.hit2 : POSE.hit]]); v.flash = 3; v.flashC = null; Fx.star(x, y, en, big ? 36 : 22); Fx.sparks(x, y, en, big ? 24 : 12, big ? 7 : 5); Fx.add({ k: 'slash', x, y, a: rnd(PI), s: big ? 60 : 34, w: 3, life: 11, c: en });
  Game.shake(big ? 9 : 4); Snd.play(big ? 'heavy' : 'hit', a.char); if (big) { Fx.ring(x, y, en, 60, 18); Game.flash(a.S.flash, .3); }
}

Object.assign(Cine, {
  // fala mocy biegnąca po ziemi (początek każdego drugiego superataku)
  surge(f) {
    const en = f.S.en; Snd.play('boom'); Snd.play(f.snd); Game.shake(9); Game.flash(f.S.flash, .35); Fx.crack(f.x + f.face * 16, en, 60); Fx.ring(f.x, GROUND, en, 150, 26, .2); Fx.debris(f.x + f.face * 20, GROUND, 14, 6);
    for (let i = -3; i <= 8; i++) { const x = f.x + i * 36 * f.face, wait = 1 + abs(i) * 2.4; if (x < 0 || x > SW) continue; Fx.add({ k: 'ring', x, y: GROUND + 1, c: en, s: 30, life: 20, ry: .25, wait }); for (let j = 0; j < 9; j++) Fx.add({ k: j % 3 ? 'spark' : 'fire', x: x + rnd(-15, 15), y: GROUND, vx: 0, vy: -rnd(2, 6), drag: .93, life: rnd(12, 26), s: rnd(3, 6), c: en, wait: wait + rnd(3) }); }
  },
  // wspólna rama: ustawienie, scena postaci, wybuch i obrażenia
  *ultBig(a, v, h) {
    const d = v.x >= a.x ? 1 : -1, en = a.S.en; a.face = d; v.face = -d; Game.shots = []; Game.zones = []; Game.hudT = 0; Game.bars = 1; Game.dimT = .8; v.freeze = false; v.vx = v.vy = a.vx = 0; v.fix = a.fix = true; a.trail.length = 0; v.play([[6, POSE.hit]]); Game.tween(v, { y: 0 }, 8, 'in'); jolt(a, v, 0, 1);
    a.gcT = 1; a.aura = 1; a.bladeT = 1; yield* this['+' + a.char + (h.ult === 3 ? 3 : '')](a, v, d, en);
    v.x = clamp(v.x, 24, SW - 24); if (abs(a.x - v.x) < 40) a.x = v.x + (v.x < 90 ? 44 : v.x > SW - 90 ? -44 : -d * 44); a.y = 0; a.vis = true; a.ghost = 0; a.trail.length = 0; a.face = v.x >= a.x ? 1 : -1; v.face = -a.face;
    Game.paint = Game.hook = Game.ink = null; Game.ts = 1; v.tint = null; v.tintK = 0; v.vis = true; v.y = 0; Game.flash('#ffffff', .95); Snd.play('boom'); Game.shake(18); Fx.boom(v.x, GROUND - 30, en, 2.2); Fx.crack(v.x, en, 90); Fx.debris(v.x, GROUND, 34, 8); Fx.ring(v.x, GROUND, en, 190, 30, .2); Fx.ring(v.x, GROUND - 30, en, 120, 26);
    this.end(a); this.end(v); a.set_('move'); Cam.tgt = null; Game.bars = 0; Game.dimT = 0; Game.hudT = 1; Game.phase = Game.phaseBack || 'fight'; Game.hurt(a, v, h, a.face); Game.slow(.3, 34);
  },
  // kadr na całą scenę
  wide(a, v, z = 1.08, spd = .1) { this.cam(clamp((a.x + v.x) / 2, v.x - 90, v.x + 90), GROUND - 80, z, 0, spd); },

  // ── VAELIS: Smok Burzy — smok z błyskawic oplata rywala i spada na niego z nieba ──
  *'+vaelis'(a, v, d, en) {
    const G = { c: 0, h: 0 }, X = v.x; this.wide(a, v); a.play([[12, POSE.win, 'back']]); Snd.play('thunder'); Snd.play('gong'); Game.tween(G, { c: 1 }, 26); const ink = ramp('#2c3c6c', '#24305c', '#1c264c', '#161c3c', '#10142c');
    let path = curve([[X - d * 330, 40], [X - d * 210, 74], [X - d * 110, 40], [X, 62], [X + d * 110, 34], [X + d * 150, 84], [X + d * 100, 152], [X + d * 30, 176], [X - d * 40, 164], [X - d * 38, 146], [X + d * 38, 156], [X + d * 42, 138], [X - d * 36, 128], [X - d * 38, 110], [X + d * 34, 116], [X + d * 48, 80], [X + d * 10, 30], [X - d * 40, -40], [X - d * 60, -160], [X - d * 60, -420]]);
    Game.paint = (F, B) => { Big.clouds(B, G.c, ink, Game.time); if (G.h > 0) Big.dragon(F, B, path, G.h, d, en, Game.time); };
    Game.hook = () => {
      for (let i = 0; i < 3; i++) Fx.add({ k: 'rain', x: Cam.ox + rnd(-10, W + 10), y: 20, vx: -1.6, vy: 9, gy: GROUND + rnd(2, 20), life: 40, c: EN.smoke }); if (chance(.09)) { const x = Cam.ox + rnd(W); Fx.bolt(x, SKY, x + rnd(-30, 30), GROUND, en, 9, 1.6, true); Game.flash('#8fd0ff', .16); }
      if (G.h > 20 && G.h < path.length && chance(.5)) { const p = path[floor(max(0, G.h - rnd(160)))]; Fx.bolt(p[0], p[1], p[0] + rnd(-34, 34), p[1] + rnd(-30, 30), en, 6, .5); }
    };
    yield 24; this.tipBolt(a, 1); yield 10; Snd.play('dragon'); Snd.play('lunge'); Game.tween(G, { h: path.length - 1 }, 150, 'lin'); yield 52;
    for (let i = 0; i < 9; i++) { jolt(a, v, i, i % 3 === 2); Fx.bolt(X + rnd(-44, 44), GROUND - rnd(80), X, v.gx - 32, en, 9, 1); if (i % 3 === 0) Snd.play('zap'); yield 6; }
    v.play([[16, POSE.dizzy]]); yield 30; Snd.play('charge'); Game.flash('#bff4ff', .5); path = curve([[X - d * 40, -330], [X - d * 34, -120], [X - d * 14, 0], [X, 90], [X + d * 4, GROUND + 60], [X + d * 4, GROUND + 330]]); G.h = 30; a.play([[14, MOVES.vaelisD.keys[1][1], 'in']]); Game.tween(G, { h: 262 }, 20, 'in'); yield 19;
    Snd.play('thunder'); Snd.play('nova'); Game.tween(G, { h: path.length }, 24, 'lin'); for (let i = 0; i < 5; i++) { Game.flash('#ffffff', .4); jolt(a, v, i, 1); Fx.bolt(X + rnd(-90, 90), SKY, X + rnd(-12, 12), GROUND, en, 14, 2); Fx.ring(X, GROUND, en, 70 + i * 26, 18, .22); yield 4; }
    for (let i = 0; i < 6; i++) Fx.bolt(X + rnd(-160, 160), SKY, X + rnd(-70, 70), GROUND, en, 18, 2);
  },

  // ── NEKROS: Król Umarłych — olbrzymi żniwiarz, pochód czaszek i trzy cięcia wielkiej kosy ──
  *'+nekros'(a, v, d, en) {
    const G = { k: 0, q: -PI / 2 - d * .5, q0: 0, arc: 0, s: 0, h: 0 }, X = v.x, C = X - d * 26, S = Array.from({ length: 34 }, (_, i) => ({ t: i * 2.3, y: GROUND - 14 - (i * 37) % 96, s: .9 + (i % 4) * .35, f: i % 3 }));
    this.wide(a, v); a.play([[14, POSE.win, 'back']]); Snd.play('gong'); Snd.play('hands'); Game.tween(G, { h: 1 }, 30, 'back'); v.play([[14, POSE.hit]]);
    Game.paint = (F, B) => {
      const t = Game.time; Big.reaper(F, B, C, d, G.k, G.q, G.q0, en, t, G.arc);
      for (let i = 0; i < 17; i++) if (G.h > 0) Fx.hand(i & 1 ? B : F, Cam.ox + 6 + i * 24, GROUND + 3 + (i % 3) * 5, (20 + (i * 13) % 22) * G.h, en, t + i * 19, sin(i) * .4);
      if (G.s > 0) for (const q of S) { const x = X - d * 250 + d * (G.s - q.t) * 8.6, y = q.y + sin(G.s * .16 + q.t) * 7; if (G.s < q.t || abs(x - X) > 260) continue; const L = q.f ? F : B; for (let j = 3; j > 0; j--) L.disc(x - d * j * 7 * q.s, y + sin(G.s * .3 + j) * 2, (5.5 - j) * q.s, en[3], 13 - j * 3); Fx.skull(L, x, y, q.s, en); }
    };
    Game.hook = () => { if (chance(.7)) Fx.souls(Cam.ox + rnd(W), GROUND - rnd(8), 1, en); if (chance(.8)) Fx.add({ k: 'smoke', x: Cam.ox + rnd(W), y: GROUND + rnd(-4, 14), vx: d * rnd(.3, 1), vy: -.15, life: 50, s: rnd(5, 9), c: en.map((_, i) => en[max(3, i)]) }); };
    yield 18; Snd.play('charge'); Game.shake(6); Game.tween(G, { k: 1 }, 40, 'back'); for (let i = 0; i < 5; i++) { Fx.debris(C + rnd(-70, 70), GROUND, 8, 5); Game.shake(4); yield 8; }
    Snd.play('soul'); Snd.play('teleport'); Game.tween(G, { s: 124 }, 78, 'lin'); yield 20; for (let i = 0; i < 9; i++) { jolt(a, v, i, 0); Fx.souls(X, GROUND - 34, 3, en); if (i % 3 === 0) Snd.play('soul'); yield 6; } G.s = 0; v.play([[14, POSE.dizzy]]);
    // trzy zamachy: w przód, z powrotem, z góry
    const A = d > 0 ? [[-2.5, .62], [.9, -2.4], [-2.9, .95]] : [[PI + 2.5, PI - .62], [PI - .9, PI + 2.4], [PI + 2.9, PI - .95]]; let n = 0;
    for (const [q0, q1] of A) { Game.tween(G, { q: q0 }, 15, 'io'); yield 17; G.q0 = q0; G.arc = 1; Snd.play('scythe'); Snd.play('swing2', a.char); Game.tween(G, { q: q1 }, 8, 'in'); yield 6; jolt(a, v, n, 1, X, GROUND - 34); Fx.add({ k: 'slash', x: X, y: GROUND - 34, a: [.35, -.35, 1.2 * d][n], s: 190, w: 9, life: 18, c: en }); Snd.play('slice'); Game.shake(12); Fx.souls(X, GROUND - 34, 16, en); Fx.debris(X, GROUND, 10, 6); yield 3; Game.tween(G, { arc: 0 }, 10); yield n++ === 2 ? 8 : 10; }
    v.tint = en; v.tintK = .7; Snd.play('heart'); Fx.souls(X, GROUND - 30, 50, en); Game.tween(G, { k: .001, h: 0 }, 22, 'in'); yield 20;
  },

  // ── ANKHAR: Oko Słońca — piramidy, spadające obeliski i promień ze słońca ──
  *'+ankhar'(a, v, d, en) {
    const T = a.S.trim, G = { p: 0, s: 0, o: 0, w: 0, l: 0 }, X = v.x, sy = 64, O = [-128, 128, -68, 68].map(u => ({ x: X + u, y: -40, on: 0 })), sand = ramp('#d8a850', '#b88238', '#8a5a2c', '#5c3a28', '#3a2424');
    this.wide(a, v); a.play([[14, PLANT, 'back']]); Snd.play('gong'); Snd.play('whirl'); Game.tween(G, { p: 1 }, 50); Game.tween(G, { s: 1 }, 60, 'back');
    Game.paint = (F, B) => {
      const t = Game.time; for (const o of O) if (o.y > 0) if (G.l > 0) { const y0 = o.y - 98, x1 = lerp(o.x, X, G.l), y1 = lerp(y0, sy, G.l); B.line(o.x, y0, x1, y1, en[2], 5, 0, 11); B.line(o.x, y0, x1, y1, en[0], 2); }
      Big.sun(B, X, sy + (1 - G.s) * 120, 30 * G.s + G.w * .22, en, t, G.o);
      for (const [u, h] of [[-118, 78], [122, 92], [4, 56]]) { const x = X + u, y = GROUND + 2 - h * G.p; B.poly([[x - h * 1.15, GROUND + 2], [x, y], [x + h * 1.15, GROUND + 2]], sand[4]); B.poly([[x - h * 1.1, GROUND + 2], [x, y + 2], [x + h * .24, GROUND + 2]], sand[2]); for (let j = 10; j < h * G.p; j += 9) B.line(x - j * 1.1, y + j, x + j * .24, y + j, sand[3]); }
      for (const o of O) { if (o.y > -40) Big.obelisk(B, o.x, o.y, T, en, G.l > 0); }
      if (G.w > 0) { const w = G.w + sin(t * 1.3) * 2; const y0 = sy + 30, h = GROUND + 2 - y0; for (const [q, i] of [[1, 2], [.8, 1], [.5, 0]]) B.poly([[X - w * q * .7, y0], [X + w * q * .7, y0], [X + w * q, y0 + h], [X - w * q, y0 + h]], en[i]); B.disc(X, GROUND + 2, w * 1.7, en[1], 16, w * .4); for (let i = 0; i < 9; i++) { const y = y0 + (t * 9 + i * 31) % (h - 14); F.line(X + sin(i * 5) * w * .9, y, X + sin(i * 5) * w * .9, y + 16, en[1]); } F.ring(X, GROUND + 2, w * 1.5 + (t * 2) % 16, en[0], w * .4); }
    };
    Game.hook = () => { for (let i = 0; i < 3; i++) Fx.add({ k: 'spark', x: d > 0 ? Cam.ox - 6 : Cam.ox + W + 6, y: rnd(40, GROUND + 18), vx: d * rnd(6, 11), vy: rnd(-.4, .4), life: 60, c: sand }); if (chance(.35)) Fx.add({ k: 'smoke', x: d > 0 ? Cam.ox - 8 : Cam.ox + W + 8, y: rnd(90, GROUND), vx: d * rnd(3, 6), vy: rnd(-.2, .2), life: 70, s: rnd(6, 11), c: sand }); };
    yield 34; for (let i = 0; i < 4; i++) { const o = O[i]; Game.tween(o, { y: GROUND + 2 }, 9, 'in'); yield 9; Snd.play('coffin'); Snd.play('boom'); Game.shake(11); Fx.sand(o.x, GROUND - 4, 34, en, 4, 4); Fx.debris(o.x, GROUND, 12, 6); Fx.crack(o.x, en, 40); Fx.ring(o.x, GROUND, en, 54, 16, .25); jolt(a, v, i, 0); yield 5; }
    v.play([[12, POSE.kneel]]); Snd.play('charge'); Game.tween(G, { o: 1 }, 18, 'back'); Game.shake(5); yield 14; a.play([[10, P({ hy: -25, wx: 11, wy: -14, sw: -1.5, ox: 12, oy: -15 })]]); Snd.play('spear'); Game.tween(G, { l: 1 }, 16); yield 26; Snd.play('heart'); yield 10;
    a.play([[6, PLANT, 'in']]); Game.flash('#fff0b0', .8); Snd.play('scales'); Snd.play('fire'); v.play([[8, P({ ln: -.3, hd: -.5, wx: -9, wy: -8, sw: -2.4, ox: -7, oy: -10 })]]); Game.tween(G, { w: 27 }, 8, 'back'); v.tint = ramp('#6a3418', '#4a2214', '#30160e', '#1c0c0a', '#0e0606'); v.tintK = 1;
    for (let i = 0; i < 11; i++) { Game.shake(8); Fx.sparks(X + rnd(-20, 20), GROUND - rnd(60), en, 14, 6); Fx.sand(X, GROUND - 3, 12, en, 5, 3); Fx.ring(X, GROUND, en, 90, 16, .22); if (i % 2 === 0) { Snd.play('hit', a.char); v.flash = 3; v.flashC = null; } if (i % 4 === 0) Snd.play('sand'); yield 5; }
    for (const o of O) { Fx.boom(o.x, GROUND - 50, en, .8); Fx.debris(o.x, GROUND - 30, 16, 6); Fx.sand(o.x, GROUND - 40, 30, en, 4); o.y = -40; } Snd.play('shatter'); Game.tween(G, { w: 60 }, 7, 'in'); yield 7;
  },

  // ── KAGE: Deszcz Ostrzy — dziesiątki katan zawisają w powietrzu i spadają na rywala ──
  *'+kage'(a, v, d, en) {
    const G = { k: 0, t: 0, lit: 0 }, X = v.x, C = [a.x - d * 6, GROUND - 40], B0 = Array.from({ length: 62 }, (_, i) => {
      const r = i % 3, m = floor(i / 3), an = PI + .1 + (m + r * .33) / 21 * (PI - .2), R = 54 + r * 26, x1 = X + Dice.rnd(-88, 88), y1 = GROUND + Dice.rnd(4, 14), x0 = C[0] + cos(an) * R * 1.15, y0 = C[1] + sin(an) * R; return { x0, y0, x1, y1, an, a: atan2(y1 - y0, x1 - x0), on: i * .4, go: 46 + i * 1.35, done: 0, f: i % 2 };
    });
    this.wide(a, v); a.play([[12, IAI, 'back']]); Snd.play('gong'); Snd.play('stance'); Game.tween(G, { k: 1 }, 34, 'back'); Fx.petals(a.x, GROUND - 40, 70, en);
    Game.paint = (F, B) => {
      Big.torii(B, X, G.k, en); for (const s of B0) {
        if (s.x0 === undefined || G.t < s.on) continue; const q = clamp((G.t - s.go) / 7, 0, 1), k = min(1, (G.t - s.on) / 8), turn = EASE.io(clamp((G.t - 28) / 14, 0, 1)), an = s.an + atan2(sin(s.a - s.an), cos(s.a - s.an)) * turn;
        const w = q ? 0 : sin(G.t * .15 + s.on) * 2, L = s.f || q > 0 && q < 1 ? F : B, x = lerp(s.x0, s.x1, q), y = lerp(s.y0, s.y1, q) + w; if (q > 0 && q < 1) L.line(x, y, x - cos(an) * 70, y - sin(an) * 70, en[2], 3, 0, 9); Big.katana(L, x, y, an, en, k, G.lit || !q);
      }
    };
    Game.hook = () => { G.t += Game.ts; if (chance(.8)) Fx.petals(Cam.ox + rnd(W + 60), GROUND - 175, 1, en, 1); let n = 0; for (const s of B0) if (!s.done && G.t > s.go + 7) { s.done = 1; const i = B0.indexOf(s); Fx.sparks(s.x1, GROUND, en, 7, 4); if (i % 4 === 0) { Snd.play(i % 8 ? 'swing' : 'shuriken', a.char); } if (i % 5 === 0 && !n++) jolt(a, v, i, i % 15 === 0); Game.shake(3); } };
    yield 30; Snd.play('charge'); yield 14; a.play([[5, DRAW, 'in']]); Snd.play('iaido'); Snd.play('dash'); Game.flash(a.S.flash, .5); yield 98; // wszystkie ostrza w ziemi
    v.play([[14, POSE.dizzy]]); a.play([[34, P({ hx: -1, hy: -21, ln: .1, hd: .15, wx: 3, wy: 10, sw: 2.7, sl: .55, ox: 5, oy: 11 }), 'io']]); this.cam(X, GROUND - 66, 1.25, d * .02, .06); Snd.play('heart'); yield 36; Snd.play('parry'); G.lit = 1; Fx.star(...a.wp(a.J.hF), en, 18); Game.flash(a.S.flash, .5); yield 14;
    this.wide(a, v, 1.08, .3); Snd.play('slice'); Snd.play('shatter'); for (let i = 0; i < B0.length; i++) { const s = B0[i]; s.x0 = undefined; Fx.add({ k: 'slash', x: s.x1, y: GROUND - 26, a: s.a + rnd(-.3, .3), s: rnd(50, 110), w: 4, life: rnd(14, 26), c: en }); Fx.petals(s.x1, GROUND - 24, 5, en); if (i % 12 === 11) { jolt(a, v, i, 1); yield 3; } }
    for (let i = 0; i < 6; i++) Fx.add({ k: 'slash', x: X + rnd(-20, 20), y: GROUND - rnd(20, 60), a: rnd(PI), s: 220, w: 7, life: 20 + i, c: en }); Fx.petals(X, GROUND - 40, 170, en); yield 6;
  },

  // ── MORGRATH: Upadek Gwiazdy — deszcz meteorów i jeden ogromny na koniec ──
  *'+morgrath'(a, v, d, en) {
    const G = { c: 0, t: 0, m: 0, b: 0, r: 46 }, X = v.x, sky = ramp('#b83a28', '#8a2430', '#5c1a30', '#3c1430', '#240e24'), M = Array.from({ length: 36 }, (_, i) => ({ x: X + [0, -120, 96, -46, 150, 38, -160, -14][i % 8] + Dice.rnd(-16, 16), go: 22 + i * 2.8, r: Dice.rnd(5, 12), done: 0, hit: i % 8 === 0 }));
    this.wide(a, v); a.play([[14, POSE.win, 'back']]); Snd.play('gong'); Snd.play('charge'); Game.tween(G, { c: 1 }, 30);
    Game.paint = (F, B) => {
      const t = Game.time; Big.clouds(B, G.c, sky, t); if (G.m > 0 && G.m < 1) { const x = lerp(X - d * 215, X, G.m), y = lerp(-70, GROUND - 26, G.m); B.disc(X, GROUND + 3, 20 + 60 * G.m, en[3], 5 + 9 * G.m, (20 + 60 * G.m) * .2); Big.meteor(G.m > .55 ? F : B, x, y, G.r, d, en, t); }
      for (const s of M) { const q = (G.t - s.go) / 15; if (q > 0 && q < 1) Big.meteor(F, s.x - d * 105 * (1 - q), lerp(-10, GROUND - 4, q), s.r, d, en, t); }
      if (G.b > 0) { const r = 175 * G.b; for (const [k, i] of [[1, 3], [.9, 2], [.74, 1], [.52, 0]]) F.poly(Array.from({ length: 25 }, (_, j) => { const q = PI + j / 24 * PI; return [X + cos(q) * r * k, GROUND + 3 + sin(q) * r * k * (.92 + .06 * sin(j * 3 + t))]; }), en[i]); }
    };
    Game.hook = () => {
      G.t += Game.ts; for (let i = 0; i < 2; i++) Fx.add({ k: 'ember', x: Cam.ox + rnd(W), y: GROUND + rnd(-4, 16), vx: rnd(-.4, .4), vy: -rnd(.8, 2.4), life: 70, c: en }); if (G.m > 0 && G.m < 1) { Game.shake(2 + G.m * 6); const x = lerp(X - d * 215, X, G.m), y = lerp(-70, GROUND - 26, G.m); Fx.flame(x - d * 40 + rnd(-26, 26), y - 36 + rnd(-26, 26), 3, 1.4, en, 11); Fx.dust(X + rnd(-90, 90), GROUND, 1); }
      for (const s of M) if (!s.done && G.t > s.go + 15) { s.done = 1; Fx.boom(s.x, GROUND - 6, en, .65); Fx.debris(s.x, GROUND, 7, 6); Fx.crack(s.x, en, 34); Game.shake(6); Snd.play(s.hit ? 'boom' : 'pillar'); if (abs(s.x - X) < 60) jolt(a, v, s.go | 0, s.hit); }
    };
    yield 16; this.jets(a, 16); yield 14; Snd.play('fireball'); yield 98; v.play([[20, P({ hy: -12, ln: -.1, hd: -.6, fx: 10, bx: -13, ba: .8, wx: 9, wy: -12, sw: -2, ox: 11, oy: -14 })]]); a.play([[12, P({ hy: -25, ln: -.25, wx: -4, wy: -18, sw: -2.4, ox: 6, oy: -18 })]]);
    Snd.play('heart'); Snd.play('dive'); Game.tween(G, { m: .999 }, 66, 'in'); yield 30; Snd.play('firedash'); Snd.play('heart'); yield 24; a.play([[8, MOVES.morgrathU.keys[1][1], 'in']]); yield 12;
    G.m = 0; Game.flash('#ffffff', 1); Game.shake(24); Snd.play('boom'); Snd.play('shatter'); Snd.play('fire'); Game.ts = .5; Game.tween(G, { b: 1 }, 14); jolt(a, v, 1, 1); Fx.debris(X, GROUND, 50, 10); Fx.crack(X, en, 120); for (let i = 0; i < 4; i++) { Fx.ring(X, GROUND, en, 110 + i * 40, 26 + i * 5, .2); Fx.crack(X + rnd(-120, 120), en, 50); } yield 12;
    Game.ts = 1; v.tint = EN.ash; v.tintK = .8; for (let i = -5; i <= 5; i++) for (let j = 0; j < 5; j++) Fx.flame(X + i * 26 + rnd(-10, 10), GROUND - rnd(30), 1, 2.4, en, 11); Game.shake(14); Game.tween(G, { b: .001 }, 16, 'in'); yield 14;
  }
});
