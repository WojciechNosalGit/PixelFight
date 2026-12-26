'use strict';
// ───────── Finishery 3 i 4: Vaelis, Nekros, Ankhar, Kage, Morgrath (Isvara i Zhaira mają swoje w js/postacie) ─────────
// Każda scena kończy się tak samo: cisza, a po niej jedno mocne uderzenie.

// ── pomocnicy ──
const lum = p => (p & 255) * .35 + (p >> 8 & 255) * .45 + (p >> 16 & 255) * .2;
const dark = (p, k) => (255 << 24 | (p >> 16 & 255) * k << 16 | (p >> 8 & 255) * k << 8 | (p & 255) * k) >>> 0; // postać rysowana w warstwie efektów dostaje poświatę, więc trzeba ją przyciemnić
const toRamp = (p, R) => { const l = lum(p); return R[l > 170 ? 0 : l > 115 ? 1 : l > 65 ? 2 : l > 32 ? 3 : 4]; };
const BONE = ramp('#efe8d0', '#c8bd9c', '#8c826f', '#544e58', '#2a2838'), PAPER = ramp('#fff4ec', '#f0d4dc', '#c89cb8', '#8a5c90', '#4a2c5c'), STEEL = ramp('#f2fbff', '#a8c4dc', '#6a8cb0', '#3e5880', '#1c2848');
// rysowanie ucięte na wysokości y (rzeczy wyłażące z ziemi)
const under = (L, fn, y = GROUND + 6) => { const h = L.h; L.h = clamp(floor(y - L.oy), 0, h); fn(); L.h = h; };
// postać z bufora w skali s; (x, y) = stopy; map(p) zmienia kolor, clip(x, y) = czy rysować ten punkt
function mini(L, f, x, y, s, face = f.face, map, d = 16, clip) {
  const px = f.buf.px; for (let Y = floor(y - 96 * s); Y <= y + 8 * s; Y++) { const v = round((Y - y) / s) + FY0; if (v < 0 || v >= FH) continue; for (let X = floor(x - 80 * s); X <= x + 80 * s; X++) { const u = round((X - x) * face / s) + FX0; if (u < 0 || u >= FW) continue; const p = px[v * FW + u]; if (p && (!clip || clip(X, Y))) L.set(X, Y, map ? map(p) : p, d); } }
}
// sam hełm w skali s
function helmet(L, f, x, y, s, a = 0, map) {
  const S = f.S; if (s === 1) return drawMap(L, S.map, S.pal, [x, y], a); const M = S.map.map;
  for (let j = 0; j < M.length; j++) for (let i = 0; i < M[0].length; i++) { const p = S.pal[M[j][i]]; if (p) L.rect(x + (i - 11) * s * f.face - (f.face < 0 ? s : 0), y + (j - 10) * s, Math.ceil(s), Math.ceil(s), map ? map(p) : p); }
}
// rozpad na sześć części: głowa, ręce, tułów, nogi
function bits(v, kick = 1) {
  v.build(); const o = Array.from({ length: 6 }, (_, i) => ({ i, p: [], sx: 0, sy: 0 })); v.eachPx((x, y, c) => { const b = o[y < -45 ? 0 : y < -21 ? (x < -7 ? 1 : x > 9 ? 2 : 3) : x < 0 ? 4 : 5]; x *= v.face; b.p.push([x, y, c]); b.sx += x; b.sy += y; });
  const V = [[.7, -2.6, .09], [-2.2, -1.6, -.13], [2, -1.9, .12], [-.3, -.8, .03], [-1.1, -.4, -.07], [1.2, -.5, .06]]; v.vis = false;
  return o.filter(b => b.p.length > 6).map(b => { const n = b.p.length, cx = b.sx / n, cy = b.sy / n; let lo = -99; for (const q of b.p) { q[0] -= cx; q[1] -= cy; lo = max(lo, q[1]); } const w = V[b.i]; return { i: b.i, p: b.p, x: v.x + cx, y: v.gx + cy, r: min(lo, 9), vx: w[0] * kick, vy: w[1] * kick, va: w[2], a: 0, wait: 0 }; });
}
function bitsTick(B, dt = Game.ts) { for (const b of B) { if ((b.wait -= dt) > 0) continue; b.vy += .24 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.y > GROUND + 3 - b.r && b.vy > 0) { if (b.vy > 1.2) { Fx.dust(b.x, GROUND, 3); if (!b.hit) { b.hit = 1; Snd.play(b.i ? 'land' : 'block'); } } b.y = GROUND + 3 - b.r; b.vy *= -.32; b.vx *= .6; b.va *= .45; } } }
function bitsDraw(L, B, map) { for (const b of B) { const c = cos(b.a), s = sin(b.a), w = abs(s) > .05 ? 2 : 1; for (const [x, y, p] of b.p) L.rect(b.x + x * c - y * s, b.y + x * s + y * c, w, 1, map ? map(p) : dark(p, .7)); } }
// krótka nuta pozytywki lub skrzypiec, tylko w scenkach
const note = (m, vol = .12, dur = .5, type = 'triangle', at = 0) => { if (Snd.ctx) { const f = 440 * pow(2, (m - 69) / 12); Snd.tone(f, f, dur, type, vol, at); } };

Object.assign(Big, {
  // wielki miecz: (x, y) = sztych, a = kierunek ostrza, k = ile już wykute (0..1), hot = jak rozżarzony
  sword(L, x, y, a, k, hot, en) {
    const m = (u, v) => at([x, y], a, u, v), C = shade(hot > .5 ? en : STEEL, .8), l = 92, e = -l + l * k; if (k <= 0) return;
    const bl = (w, c, t = 0) => L.poly(k > .97 ? [m(-l, -w), m(-13 - t, -w * .85), m(-t, 0), m(-13 - t, w * .85), m(-l, w)] : [m(-l, -w), m(e, -w), m(e + 5, 0), m(e, w), m(-l, w)], c);
    bl(12, C[4], -2); bl(10, C[2]); L.poly(k > .97 ? [m(-l, -10), m(-13, -8.5), m(0, 0), m(-l, 0)] : [m(-l, -10), m(e, -10), m(e + 5, 0), m(-l, 0)], C[1]); L.line(...m(-l, 0), ...m(k > .97 ? -10 : e, 0), C[hot > .5 ? 0 : 3], 3); L.line(...m(-l, -9), ...m(k > .97 ? -14 : e, -8), C[0]);
    const T = shade(GOLD, .85); L.poly([m(-l - 9, -27), m(-l + 5, -31), m(-l + 1, -8), m(-l + 7, 0), m(-l + 1, 8), m(-l + 5, 31), m(-l - 9, 27), m(-l - 6, 0)], T[3]); L.poly([m(-l - 6, -25), m(-l + 2, -28), m(-l - 1, -6), m(-l + 4, 0), m(-l - 1, 6), m(-l + 2, 28), m(-l - 6, 25), m(-l - 3, 0)], T[1]);
    L.line(...m(-l - 6, 0), ...m(-l - 28, 0), C[4], 8); for (let i = 0; i < 5; i++) L.line(...m(-l - 9 - i * 4, -3), ...m(-l - 11 - i * 4, 3), T[2], 2); L.disc(...m(-l - 31, 0), 6, T[3]); L.disc(...m(-l - 31, 0), 4.4, T[1]); L.disc(...m(-l, 0), 4.5, en[3]); L.disc(...m(-l, 0), 3, en[1]);
  },
  // nagrobek z imieniem; n = ile liter już wyryte
  grave(L, x, y, name, n, cr) {
    const C = ramp('#74798a', '#4c5060', '#383b4a', '#262834', '#14161e'), s = (g, o = 0) => { const q = [[x - 33 - g, y + 2]]; for (let i = 0; i <= 10; i++) { const a = PI + i / 10 * PI; q.push([x + cos(a) * (33 + g), y - 50 + sin(a) * (27 + g) + o]); } q.push([x + 33 + g, y + 2]); return q; };
    L.poly(s(2.4), C[4]); L.poly(s(0), C[1]); L.poly(s(-4, 1), C[2]); L.line(x - 28, y - 58, x - 32, y - 40, C[0]); for (const [u, v] of [[-22, -12], [16, -20], [20, -58], [-14, -66]]) L.line(x + u, y + v, x + u + 6, y + v + 5, C[3]);
    if (y > GROUND + 12) return; L.rect(x - 1, y - 71, 3, 15, C[4]); L.rect(x - 6, y - 67, 13, 3, C[4]); text(L, 'TU LEŻY', x - L.ox, y - 50 - L.oy, C[4], 1, .5, 0); if (n > 0) text(L, name.slice(0, n), x - textW(name) / 2 - L.ox, y - 38 - L.oy, EN.soul[1], 1, 0, C[4]);
    if (cr) for (const [p, q] of [[[0, -77], [5, -58]], [[5, -58], [-6, -42]], [[-6, -42], [3, -22]], [[3, -22], [-4, 0]], [[-6, -42], [-20, -34]], [[5, -58], [22, -50]]]) L.line(x + p[0], y + p[1], x + q[0], y + q[1], EN.soul[0], 2);
  },
  // kościotrup od pasa w górę, ręce wyciągnięte do punktu (tx, ty)
  skeleton(L, x, y, dir, tx, ty, t) {
    const w = sin(t * .17 + x) * 1.6, C = shade(BONE, .72), X = x + w; L.line(x, y + 26, X, y - 2, C[3], 4); L.line(x, y + 26, X, y - 2, C[1], 2); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { L.line(X, y + 3 + i * 4, X + s * (8 - i), y + 6 + i * 4, C[1], 2); }
    for (const s of [0, 1]) { const sx = X + (s ? 6 : -6), ex = tx - dir * (4 + s * 3), ey = ty + s * 12 + sin(t * .3 + s * 2) * 2, mx = (sx + ex) / 2, my = (y + ey) / 2 + 9; L.line(sx, y, mx, my, C[3], 4); L.line(mx, my, ex, ey, C[3], 4); L.line(sx, y, mx, my, C[1], 2); L.line(mx, my, ex, ey, C[1], 2); for (let i = -1; i < 2; i++) L.line(ex, ey, ex + dir * 5, ey + i * 3 + 1, C[0]); }
    SKULL.forEach((r, j) => { for (let i = 0; i < 11; i++) if (r[i] !== '.') L.rect(X + (i - 5.5) * 1.35, y - 16 + j * 1.35 + (j > 7 ? 1 + sin(t * .4) : 0), 2, 2, r[i] === 'K' ? BLACK : j < 3 ? C[0] : C[1]); }); for (const s of [-1, 1]) L.rect(X + s * 4.2 - 1, y - 10, 2, 2, EN.soul[1]);
  },
  // skarabeusz z góry; w = rozłożenie skrzydeł 0..1
  scarab(L, x, y, s, w, S, t) {
    const T = S.trim, C = S.cloth, E = shade(S.en, .8), f = sin(t * .9) * .18; if (w > 0) for (const q of [-1, 1]) for (const [l, a, c] of [[62, -.28, 3], [56, -.22, 2], [44, -.12, 1]]) { const A = (a + f) * 1, p = (u, v) => [x + q * (cos(A) * u - sin(A) * v) * s * w, y + (sin(A) * u + cos(A) * v) * s]; L.poly([p(6, -10), p(l * .6, -19), p(l, -10), p(l * .86, 8), p(l * .4, 13), p(6, 6)], E[c]); if (c === 1) for (let i = 0; i < 4; i++) L.line(...p(8, -4 + i * 2), ...p(l * .9, -12 + i * 6), E[3]); }
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const k = -9 + i * 9; L.line(x + q * 9 * s, y + k * s, x + q * 19 * s, y + (k - 5 + i * 4) * s, T[3], max(1, round(3 * s))); L.line(x + q * 19 * s, y + (k - 5 + i * 4) * s, x + q * 23 * s, y + (k + 3 + i * 5) * s, T[2], max(1, round(2 * s))); }
    L.disc(x, y + 3 * s, 15 * s, T[4], 16, 20 * s); L.disc(x, y + 3 * s, 13 * s, C[3], 16, 18 * s); L.disc(x - 3 * s, y, 9 * s, C[2], 16, 14 * s); L.disc(x - 5 * s, y - 4 * s, 4 * s, C[1], 16, 6 * s); L.line(x, y - 9 * s, x, y + 20 * s, T[1], max(1, round(2 * s))); L.disc(x, y - 13 * s, 12 * s, T[3], 16, 7 * s); L.disc(x, y - 14 * s, 10 * s, T[1], 16, 5 * s); L.disc(x, y - 21 * s, 7 * s, T[2], 16, 5 * s); for (const q of [-1, 1]) { L.line(x + q * 4 * s, y - 24 * s, x + q * 7 * s, y - 31 * s, T[1], max(1, round(2 * s))); L.disc(x + q * 5 * s, y - 21 * s, 2 * s, E[0]); }
    L.disc(x, y - 38 * s, 9 * s, S.en[2]); L.disc(x, y - 38 * s, 6.5 * s, S.en[0]);
  },
  glass: v => 5 + 34 * pow(sin(min(1, abs(v) / 58) * PI * .56), .8), // szerokość szkła na wysokości v od środka
  // klepsydra obrócona o a; sr = środek, 0..1 piasek w górnej i dolnej bańce (licząc w układzie klepsydry)
  hourglass(F, B, x, y, a, up, dn, S, t, flow) {
    const m = (u, v) => at([x, y], a, u, v), T = shade(S.trim, .85), c = shade(S.en, .85), e = shade(S.en, .55), W2 = Big.glass, side = (s, w0 = 0) => { const q = []; for (let v = -70; v <= 70; v += 5) q.push(m(s * (W2(v) - w0), v)); return q; };
    B.poly([...side(-1), ...side(1).reverse()], col('#1c2c40'), 9); const flip = cos(a) < 0 ? -1 : 1; // piasek zawsze leży u dołu bańki
    const fill = (v0, v1) => { if (abs(v1 - v0) < 1) return; const q = [], r = []; for (let i = 0; i <= 8; i++) { const v = lerp(v0, v1, i / 8); q.push(m(-(W2(v) - 2), v)); r.unshift(m(W2(v) - 2, v)); } F.poly([...q, ...r], e[2]); F.poly([...q.map(p => [lerp(p[0], x, .72), p[1]]), ...r], e[3], 7); F.line(...q[0], ...r[r.length - 1], c[1], 2); for (let i = 0; i < 60; i++) { const v = lerp(v0, v1, (i * .37) % 1); F.set(...m((W2(v) - 3) * sin(i * 7.3), v), i & 1 ? c[2] : e[4]); } };
    if (flip > 0) { if (up > .02) fill(-4 - 58 * up, -3); if (dn > .02) fill(69 - 58 * dn, 69); } else { if (dn > .02) fill(4 + 58 * dn, 3); if (up > .02) fill(-69 + 58 * up, -69); }
    if (flow) { const s = flip; F.line(...m(0, -5 * s), ...m(sin(t) * .8, 68 * s), c[1], 3); F.line(...m(0, -5 * s), ...m(0, 68 * s), c[0], 1, 3); }
    for (const s of [-1, 1]) { const q = side(s); for (let i = 1; i < q.length; i++) { F.line(...q[i - 1], ...q[i], col('#a8d8e8'), 2); } const h = side(s, 6); if (s < 0) for (let i = 2; i < 9; i++) F.line(...h[i - 1], ...h[i], WHITE, 1, 0, 10); }
    for (const s of [-1, 1]) { F.poly([m(-46, s * 70), m(46, s * 70), m(46, s * 80), m(-46, s * 80)], T[4]); F.poly([m(-44, s * 71), m(44, s * 71), m(44, s * 78), m(-44, s * 78)], T[2]); F.line(...m(-43, s * 73), ...m(43, s * 73), T[0]); for (let i = -3; i <= 3; i++) F.disc(...m(i * 12, s * 76), 2, S.cloth[1]); for (const q of [B, F]) { const u = q === F ? s * 42 : s * 38; q.line(...m(u, -70), ...m(u, 70), T[4], 5); q.line(...m(u, -70), ...m(u, 70), T[1], 2); } }
  },
  // żuraw z papieru; f = faza skrzydeł
  crane(L, x, y, s, dir, f, c, a = 0) {
    const m = spot(x, y, s, dir, a), P2 = (q, k) => L.poly(q.map(([u, v]) => m(u, v)), k), w = sin(f) * 15; P2([[-4, 2], [-16, -20 - w * 1.1], [8, -1]], c[3]); P2([[-9, 3], [-30, -9], [-6, 8]], c[2]); P2([[6, 1], [22, -17], [9, 7]], c[1]); P2([[22, -17], [30, -11], [20, -13]], c[0]); P2([[-10, 3], [1, -4], [11, 3], [1, 10]], c[2]); P2([[-10, 3], [1, -4], [1, 10]], c[1]); P2([[-6, 1], [2, -28 - w], [10, 1]], c[1]); P2([[2, -28 - w], [10, 1], [3, 2]], c[0]);
  },
  // tygiel na łańcuchach; a = przechył
  crucible(L, x, y, a, dir, en, t) {
    const m = spot(x, y, 1, dir, a), P2 = (q, k) => L.poly(q.map(([u, v]) => m(u, v)), k), C = ramp('#7a5a58', '#5a3e44', '#3e2a34', '#281a26', '#160e18'); for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const p = m(s * 27, -14); L.ring(p[0], p[1] - i * 8, 3, C[i & 1 ? 0 : 1], i & 1 ? 5 : 3, 0, 0, 2); }
    P2([[-34, -20], [34, -20], [28, 14], [16, 24], [-16, 24], [-28, 14]], C[4]); P2([[-31, -18], [31, -18], [26, 12], [15, 21], [-15, 21], [-26, 12]], C[2]); P2([[-28, -14], [-6, -14], [-8, 18], [-14, 18], [-23, 10]], C[1]); P2([[-33, -21], [33, -21], [31, -14], [-31, -14]], C[0]); const e = shade(en, .9); P2([[-28, -22], [28, -22], [26, -17], [-26, -17]], e[1]); for (let i = -2; i <= 2; i++) L.disc(...m(i * 11, -8), 2, C[4]); L.line(...m(-20, 4), ...m(20, 4), e[3], 2); for (let i = 0; i < 4; i++) L.line(...m(-18 + i * 11, 4), ...m(-14 + i * 11, 12), e[2]);
  },
  // paszcza lawowego smoka wystająca z ziemi, pyskiem do góry; o = rozwarcie 0..1, up = wynurzenie 0..1
  maw(L, x, y, o, up, dir, en, t, side) {
    const C = ramp('#64383c', '#482a34', '#301c28', '#1e121c', '#100a12'), e = shade(en, .85), D = GROUND + 30 + (1 - up) * 130, a = side * (o * .62 + .02) * dir, sc = side * dir, m = (u, v) => { const c = cos(a), s = sin(a), Y = v; return [x + sc * (5 + o * 14) + (sc * u) * c - Y * s, D + (sc * u) * s + Y * c]; }, P2 = (q, k) => L.poly(q.map(([u, v]) => m(u, v)), k);
    const top = side < 0; // połówka z okiem i rogami to górna szczęka
    P2([[-15, 0], [-13, -60], [-10, -112], [-4, -134], [8, -138], [17, -118], [24, -80], [34, -50], [38, 0]], C[4]); P2([[-12, 0], [-10, -60], [-8, -110], [-2, -130], [7, -134], [14, -116], [21, -78], [30, -48], [34, 0]], C[2]); P2([[2, -128], [8, -131], [12, -114], [18, -78], [27, -46], [30, -8], [18, -40], [8, -80]], C[1]);
    for (let i = 0; i < 7; i++) { const v = -26 - i * 15 - (top ? 7 : 0); P2([[-12, v - 7], [-26 + (i % 3) * 3, v - 1], [-12, v + 6]], C[4]); P2([[-11, v - 5], [-23 + (i % 3) * 3, v - 1], [-11, v + 4]], shade(BONE, .85)[i & 1 ? 0 : 1]); } // zęby do środka
    for (const [p, q] of [[[-2, -20], [10, -44]], [[10, -44], [4, -70]], [[4, -70], [12, -96]], [[10, -44], [24, -30]], [[12, -96], [6, -118]]]) { L.line(...m(...p), ...m(...q), e[3], 4); L.line(...m(...p), ...m(...q), e[1], 2); }
    if (top) { P2([[22, -84], [40, -112], [27, -70]], BONE[2]); P2([[28, -62], [54, -84], [33, -46]], BONE[1]); P2([[32, -40], [56, -50], [35, -24]], BONE[2]); L.disc(...m(15, -72), 9, C[4]); L.disc(...m(15, -72), 7, e[2]); L.disc(...m(15, -72), 4.5, e[0]); L.line(...m(15, -78), ...m(15, -66), BLACK, 2); L.line(...m(5, -80), ...m(24, -86), C[4], 4); L.disc(...m(10, -124), 2.6, e[2]); } else for (let i = 0; i < 4; i++) P2([[20 + i * 3, -88 + i * 18], [32 + i * 3, -84 + i * 18], [23 + i * 3, -76 + i * 18]], C[0]);
  }
});

// ustawia zwycięzcę w odległości co najmniej k od rywala
Cine.apart = (a, v, k) => { if (abs(v.x - a.x) < k) Game.tween(a, { x: clamp(v.x - a.face * (k + 6), -60, SW + 60) }, 14, 'io'); };
const WALK = [P({ fx: 14, bx: -7 }), P({ fx: 2, bx: -3 }), P({ fx: 12, bx: -10 })];
const SCARED = P({ hx: -4, ln: -.25, hd: -.55, wx: 4, wy: 12, sw: 1, ox: 12, oy: -12 });

Object.assign(Cine, {
  // ── VAELIS 3: Niebiańska Kuźnia: pioruny wykuwają w chmurach olbrzymi miecz ──
  *vaelis2(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { c: 0, k: 0, hot: 1, a: d > 0 ? 0 : PI, x: X - d * 26, y: 70, sh: 0, on: 0 }, sky = ramp('#5a78b8', '#3c5490', '#283a6c', '#1a264c', '#101630'); this.apart(a, v, 84);
    const tip = () => [G.x + cos(G.a) * 60, G.y + sin(G.a) * 60];
    Game.paint = (F, B) => { const t = Game.time; if (G.on) Big.sword(F, ...tip(), G.a, G.k, G.hot, en); if (G.c > 0) Big.clouds(F, G.c, sky, t); if (G.sh > 0) B.disc(X, GROUND + 3, 30 * G.sh, BLACK, 12, 5 * G.sh); };
    this.cam((a.x + X) / 2, GROUND - 48, 1.6); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 36; this.tipBolt(a, 1); a.bladeT = 1; Game.tween(G, { c: 1 }, 30); this.cam(X - d * 28, GROUND - 84, 1.08, 0, .1); yield 26;
    // cztery uderzenia młota: ruch ręki Vaelisa, piorun w chmurach, kolejny kawałek ostrza
    G.on = 1; a.mcT = 0; v.play([[18, SCARED]]); for (let i = 1; i <= 4; i++) {
      a.play([[8, POSE.win, 'out'], [12, MOVES.H.keys[1][1], 'in']]); yield 12; const e = G.x + d * (-60 + 92 * i / 4 - 6); for (const q of [-30, 24]) Fx.bolt(e + q, SKY, e, G.y - 6, en, 12, 2); Game.tween(G, { k: i / 4 }, 5, 'out'); Snd.play('thunder'); Snd.play('clash'); Snd.play('parry'); Game.flash('#bff4ff', .35 + i * .08); Game.shake(5 + i * 2); Fx.star(e, G.y, en, 34 + i * 6); Fx.sparks(e, G.y, en, 26, 6); Fx.sparks(e, G.y, GOLD, 16, 5); yield 13 - i * 2;
    }
    a.play([[14, POSE.win, 'back']]); Game.flash('#ffffff', .5); Snd.play('gong'); yield 14; G.hot = 0; Fx.ring(G.x, G.y, en, 90, 22, .4);
    // ostrze obraca się sztychem w dół nad rywalem: cisza
    Snd.play('swing2', 'vaelis'); Game.tween(G, { a: PI / 2, x: X, y: 58 }, 30, 'io'); Game.tween(G, { sh: 1 }, 34); yield 34; Snd.play('heart'); v.play([[16, P({ hx: -4, ln: -.35, hd: -.7, wx: 2, wy: 13, sw: 1.2, ox: 4, oy: 14 })]]); yield 34;
    a.play([[4, MOVES.H.keys[1][1], 'in']]); Game.tween(G, { y: GROUND - 50 }, 6, 'in'); Snd.play('dive'); yield 6; v.fix = true; this.ink(a, v, PI / 2, X, GROUND - 34); yield 20; Game.ink = null;
    Game.flash('#ffffff', 1); Snd.play('boom'); Snd.play('thunder'); Game.shake(24); Fx.boom(X, GROUND - 8, en, 2.2); Fx.crack(X, en, 110); Fx.debris(X, GROUND, 44, 9); for (let i = 0; i < 2; i++) Fx.ring(X, GROUND, en, 130 + i * 60, 26 + i * 6, .2); a.bladeT = 0; a.aura = 0; a.gcT = 0; v.play([[5, P({ hx: 2, hy: -15, ln: .5, hd: .5, fx: 11, bx: -13, wx: 9, wy: 13, sw: 1.3, ox: 10, oy: 13 })]]); G.sh = 0; yield 30;
    // wskakuje na jelec i opiera się o rękojeść
    a.fix = true; a.face = d; a.ghost = 14; Snd.play('jump'); a.play([[6, AIR], [22, P({ sp: TAU * .98, hy: -20 }, AIR), 'lin']]); Game.tween(a, { x: X - d * 19 }, 24, 'lin'); Game.tween(a, { y: -112 }, 15, 'out'); this.cam(X, GROUND - 82, 1.14, 0, .08); yield 15; Game.tween(a, { y: -89 }, 9, 'in'); yield 9; a.pose.sp = 0; Snd.play('land'); Game.shake(3); a.play([[12, P({ hx: -2, hy: -22, ln: .12, hd: .1, fx: 6, bx: -5, wx: -8, wy: 10, sw: 2.3, ox: 14, oy: -5 }), 'out']]); yield 34; Snd.play('heart'); yield 32;
    // piorun schodzi po mieczu w dół
    G.hot = 1; for (const q of [-46, 0, 44]) Fx.bolt(X + q, SKY, X, 34, en, 18, 3); Snd.play('thunder'); Snd.play('charge'); Game.shake(8); Game.flash('#bff4ff', .6); v.tint = en; Game.tween(v, { tintK: 1 }, 12); yield 13;
    Game.ts = .5; Game.flash('#ffffff', 1); Snd.play('boom'); Snd.play('shatter'); Snd.play('nova'); Game.shake(26); v.shatter({ v: 6, vy: -1.6, c: en, hot: .5 }); for (let i = 0; i < 6; i++) Fx.bolt(X, GROUND - 6, X + (i - 2.5) * 50, GROUND - rnd(4, 40), en, 20, 2); Fx.boom(X, GROUND - 26, en, 2); Fx.ring(X, GROUND, en, 220, 34, .2); yield 20; Game.ts = 1;
    G.on = 0; Snd.play('ice'); for (let i = 0; i < 90; i++) Fx.add({ k: i % 3 ? 'spark' : 'shard', x: X + rnd(-9, 9), y: GROUND - rnd(150), vx: rnd(-2, 2), vy: -rnd(.2, 2), drag: .97, life: rnd(24, 60), s: rnd(2, 4), a: rnd(TAU), w: .1, c: en }); Game.tween(a, { y: 0 }, 16, 'in'); a.play([[15, AIR], [22, POSE.kneel, 'out']]); yield 16; Snd.play('land'); Fx.dust(a.x, GROUND, 10); Game.shake(4); Game.tween(G, { c: 0 }, 26); yield 30; a.fix = false; Game.paint = null;
  },
  // ── VAELIS 4: Ostatni Pojedynek: jedno minięcie w deszczu ──
  *vaelis3(a, v) {
    const d = a.face, en = a.S.en, M = (a.x + v.x) / 2, G = { c: 0 }, sky = ramp('#3e4a70', '#2c3658', '#1e2642', '#141a30', '#0c1020'); let rain = 0;
    Game.paint = (F, B) => Big.clouds(B, G.c, sky, Game.time); Game.hook = () => { for (let i = 0; i < rain; i++) Fx.add({ k: 'rain', x: Cam.ox + rnd(-10, W + 40), y: 10, vx: -1.8, vy: 9, gy: GROUND + rnd(0, 22), life: 40, c: EN.smoke }); };
    a.fix = v.fix = true; Game.dimT = .8; Game.tween(G, { c: 1 }, 40); this.cam(M, GROUND - 62, 1.34, 0, .1); const go = (f, x) => { f.play([[8, WALK[0]], [16, WALK[1]], [24, WALK[2]], [32, STANCE]]); Game.tween(f, { x }, 30, 'io'); }; a.face = d; go(a, M - d * 84); go(v, M + d * 84); Snd.play('thunder'); rain = 2; yield 40; rain = 4;
    // twarzą w twarz: zbliżenia jak w pojedynku
    a.play([[24, MOVES.vaelisF.keys[0][1], 'io']]); this.cam(a.x + d * 8, GROUND - 50, 1.78, 0, .5); Snd.play('heart'); yield 34; v.play([[20, P({ hx: -3, hy: -17, ln: .3, wx: -6, wy: -4, sw: -2.4, ox: 11, oy: 4, fx: 12, bx: -14 }), 'io']]); this.cam(v.x - d * 8, GROUND - 50, 1.78, 0, .5); yield 34; this.cam(M, GROUND - 56, 1.3, 0, .5); Snd.play('heart'); yield 40;
    // błyskawica i minięcie
    Fx.bolt(M + rnd(-20, 20), SKY, M, GROUND, en, 10, 2); Game.flash('#ffffff', 1); Snd.play('thunder'); Snd.play('dash'); a.ghost = v.ghost = 14; a.play([[4, MOVES.vaelisF.keys[1][1], 'in']]); v.play([[4, MOVES.H.keys[1][1], 'in']]); Game.tween(a, { x: M + d * 76 }, 5, 'in'); Game.tween(v, { x: M - d * 76 }, 5, 'in'); yield 3; Game.ink = { a, v, ang: -.1 * d, x: M, y: GROUND - 34, t: 0, seed: 77 }; Snd.play('clash'); Snd.play('slice'); Game.shake(12); yield 30; Game.ink = null;
    a.x = M + d * 76; v.x = M - d * 76; a.trail.length = v.trail.length = 0; a.play([[1, MOVES.H.keys[2][1]]]); v.play([[1, MOVES.L2.keys[1][1]]]); Game.flash('#ffffff', .6); this.cam(M, GROUND - 56, 1.3, 0, .5); yield 62; rain = 3;
    // najpierw to Vaelis: kawałek naramiennika spada na ziemię
    this.cam(a.x, GROUND - 46, 1.78, 0, .14); yield 30; const s = a.wp(a.J.shF); for (let i = 0; i < 26; i++) Fx.add({ k: 'px', x: s[0] + rnd(-4, 4), y: s[1] + rnd(-4, 3), vx: -d * rnd(.1, .7), vy: -rnd(.6), g: .14, life: rnd(60, 100), s: 2, col: pick([a.S.arm[0], a.S.arm[1], a.S.arm[2], a.S.trim[1]]), c: en, floor: GROUND + rnd(2, 8) }); Snd.play('parry'); a.play([[8, POSE.hit2], [30, POSE.kneel, 'io']]); yield 44; Snd.play('heart'); yield 16;
    // rywal prostuje się, jakby wygrał
    this.cam(v.x + d * 14, GROUND - 48, 1.7, 0, .14); v.play([[24, P({ hy: -23, ln: 0, hd: -.1, wx: 7, wy: 11, sw: .9, ox: 5, oy: 13 }), 'io']]); yield 50; Snd.play('pulse'); yield 18;
    v.slice = { a: .38 * d * v.face, cy: -31, dx: 0, dy: 0, c: en }; Snd.play('slice'); Fx.add({ k: 'slash', x: v.x, y: v.gx - 31, a: .38 * d, s: 120, w: 6, life: 20, c: en }); Game.flash('#7df6ff', .6); yield 20; rain = 5;
    this.cam(M - d * 30, GROUND - 74, 1.16, 0, .3); Game.ts = .45; for (let i = 0; i < 6; i++) Fx.bolt(v.x + rnd(-70, 70), SKY, v.x + rnd(-9, 9), GROUND - rnd(40), en, 22, 3); Game.flash('#ffffff', 1); Snd.play('thunder'); Snd.play('boom'); Snd.play('nova'); Game.shake(26); Game.tween(v.slice, { dx: -d * 16, dy: 7 }, 12, 'out'); yield 6; Snd.play('shatter'); v.shatter({ up: true, v: 5.5, vy: -2, c: en, hot: .4 }); v.shatter({ up: false, v: 3.4, vy: -1.4, c: en, hot: .5 }); v.vis = false; Fx.boom(v.x, GROUND - 30, en, 2.2); Fx.crack(v.x, en, 100); Fx.debris(v.x, GROUND, 30, 8); Fx.ring(v.x, GROUND, en, 180, 30, .2); yield 22; Game.ts = 1;
    a.play([[40, STANCE, 'io']]); rain = 1; yield 34; rain = 0; Game.tween(G, { c: 0 }, 24); yield 24; a.fix = false; Game.hook = Game.paint = null;
  },

  // ── NEKROS 3: Własny Grób: rywal czyta na kamieniu swoje imię ──
  *nekros2(a, v) {
    const d = a.face, en = a.S.en, X = v.x, S = X + d * 52, G = { y: 96, n: 0, up: 0, m: 0, h: 0, fl: 0, cr: 0, hold: 0 }, name = v.info.name, hand = v.S.arm; this.apart(a, v, 84);
    Game.paint = (F, B) => {
      const t = Game.time; if (G.y < 95) under(B, () => Big.grave(B, S, GROUND + G.y, name, G.n, G.cr), GROUND + 3);
      if (G.hold > 0) { B.disc(X, GROUND + 4, 36 * G.hold, BLACK, 16, 7 * G.hold); B.ring(X, GROUND + 4, 36 * G.hold, en[2], 7 * G.hold); }
      if (G.up > 0) [[-27, 1, B], [25, -1, B], [-15, 1, F], [16, -1, F]].forEach(([u, q, L], i) => under(L, () => Big.skeleton(L, X + u, GROUND + 40 - (54 - i * 4) * G.up, q, X + q * 2, min(GROUND + 4, v.gx - 34 + i * 6), t + i * 30), GROUND + 5));
      if (G.m > 0) { F.disc(X, GROUND + 5, 34, col('#1a141e'), 16, 13 * G.m); F.disc(X - 2, GROUND + 3, 28, col('#2a202c'), 16, 9 * G.m); for (let i = 0; i < 9; i++) F.rect(X - 24 + i * 6, GROUND + 2 - (i * 5) % 7 * G.m, 2, 1, col('#5a4a58')); }
      if (G.fl) { const y = GROUND - 8 * G.m; F.line(X - d * 6, y, X + d * 8, y - 3, col('#2a7a4a')); F.line(X, y - 1, X + 2, y - 5, col('#2a7a4a')); F.disc(X + d * 10, y - 4, 3.6, col('#8a1030')); F.disc(X + d * 10, y - 5, 2.4, col('#e02848')); F.set(X + d * 10, y - 6, col('#ffb0c0')); }
      if (G.h > 0) Fx.hand(F, X + 4, GROUND - 2, 30 * G.h, hand, t * 2);
    };
    this.cam((a.x + X) / 2, GROUND - 48, 1.55); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; a.bladeT = .7; Snd.play('charge'); yield 38; a.play([[6, MOVES.vaelisD.keys[1][1], 'in']]); yield 6; Snd.play('boom'); Game.shake(8); Fx.ring(a.x + d * 16, GROUND, en, 120, 20, .2); a.mcT = 0; a.bladeT = 0;
    this.cam(X + d * 20, GROUND - 56, 1.5, 0, .12); Snd.play('hands'); Game.tween(G, { y: 0 }, 30, 'back'); for (let i = 0; i < 5; i++) { Fx.debris(S + rnd(-26, 26), GROUND, 6, 4); Game.shake(4); yield 6; } Snd.play('coffin'); yield 12;
    // odwraca się i czyta
    v.face = d; v.play([[14, STANCE]]); yield 16; Snd.play('heart'); this.cam(S - d * 14, GROUND - 48, 1.78, 0, .1); yield 24; for (let i = 1; i <= name.length; i++) { G.n = i; Snd.play('tick2'); Fx.sparks(S - textW(name) / 2 + i * 6 - 3, GROUND - 34, en, 5, 2.4); yield 8; } yield 16; v.play([[8, P({ hx: -5, ln: -.35, hd: -.4, wx: 3, wy: 13, sw: 1.1, ox: 11, oy: -12 })]]); Snd.play('pulse'); yield 26;
    // spod ziemi
    this.cam(X, GROUND - 50, 1.6, 0, .16); Snd.play('hands'); Snd.play('break'); v.fix = v.sink = true; Game.tween(G, { hold: 1 }, 14, 'back'); Game.tween(G, { up: 1 }, 18, 'back'); Fx.debris(X, GROUND, 34, 6); Fx.souls(X, GROUND - 6, 16, en); Game.shake(10); v.play([[8, POSE.hit]]); yield 26; v.scream();
    for (const [y, n] of [[12, 15], [26, 15], [42, 16]]) { v.play([[4, P({ ln: -.3, hd: -.5, wx: -4, wy: -14, sw: -2, ox: 12, oy: -14 })], [12, P({ ln: .25, hd: -.3, wx: 9, wy: -10, sw: -1, ox: 6, oy: -16 })]]); Game.tween(v, { y }, 9, 'io'); Game.tween(G, { up: 1 - y / 110 }, 9); Snd.play('heavy', 'nekros'); Snd.play('hands'); Game.shake(7); Fx.debris(X, GROUND, 9, 4); yield n; }
    this.ink(a, v, PI / 2, X, GROUND - 14); yield 16; Game.ink = null; Game.tween(v, { y: 100 }, 7, 'in'); Game.tween(G, { up: .01 }, 7, 'in'); yield 7; v.vis = false; G.up = 0; G.hold = 0; Game.tween(G, { m: 1 }, 6, 'back'); Snd.play('coffin'); Snd.play('boom'); Game.shake(16); Fx.dust(X, GROUND, 24); Fx.debris(X, GROUND, 24, 6); Fx.souls(X, GROUND - 10, 18, en); a.aura = 0; a.gcT = 0; yield 40;
    // kwiat na grób
    a.face = d; Snd.play('heart'); this.cam(X, GROUND - 44, 1.75, 0, .06); a.play([[9, WALK[0]], [18, WALK[1]], [27, WALK[2]]]); Game.tween(a, { x: X - d * 46 }, 30, 'io'); yield 32; a.play([[22, P({ hx: 2, hy: -13, ln: .6, hd: .3, fx: 13, bx: -13, ba: .7, wx: -7, wy: 4, sw: 2.4, ox: 18, oy: 11 }), 'io']]); yield 24; G.fl = 1; Snd.play('soul'); yield 30; a.play([[18, STANCE, 'io']]); yield 20; a.face = -d; a.play([[10, WALK[0]], [24, WALK[2]]]); Game.tween(a, { x: X - d * 56 }, 24, 'io'); yield 46;
    // ręka przebija ziemię; Nekros nawet się nie odwraca
    Game.tween(G, { h: 1 }, 5, 'back'); G.fl = 0; Fx.petals(X + d * 10, GROUND - 12, 14, EN.sakura); Snd.play('break'); Snd.play('hands'); Game.shake(9); Fx.debris(X, GROUND - 6, 18, 5); Game.flash(a.S.flash, .3); yield 26; Snd.play('heart'); yield 22; a.play([[9, POSE.win, 'out'], [14, PLANT, 'in']]); a.bladeT = 1; yield 14;
    G.h = 0; G.cr = 1; Game.ts = .5; Game.flash('#ffffff', 1); Snd.play('boom'); Snd.play('gong'); Snd.play('shatter'); Game.shake(24); Fx.boom(X, GROUND - 14, en, 2.4); Fx.crack(X, en, 120); Fx.souls(X, GROUND - 20, 60, en, a); for (let i = 0; i < 2; i++) Fx.ring(X, GROUND, en, 140 + i * 70, 26 + i * 7, .2); for (let i = 0; i < 26; i++) Fx.flame(X + rnd(-30, 30), GROUND - rnd(70), 1, 2, en, 10); this.cam(X, GROUND - 60, 1.3, 0, .2); yield 24; Game.ts = 1; a.bladeT = 0; yield 34; Game.tween(G, { y: 94 }, 34, 'in'); G.m = 0; Snd.play('sand'); yield 34; v.sink = false; Game.paint = null;
  },
  // ── NEKROS 4: Marionetka: taniec na nitkach dusz ──
  *nekros3(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { k: 0, y: 54, sw: 0, all: 0 }, cut = [0, 0, 0, 0, 0], K = ['hF', 'hB', 'anF', 'anB', 'neck'], sc = []; let B2 = null, dead = 0; this.apart(a, v, 92);
    const bar = i => [X + [-26, 26, -12, 12, 0][i] * cos(G.sw * .4) + G.sw * 6, G.y + 13 + [-26, 26, -12, 12, 0][i] * G.sw * .1];
    Game.paint = (F, B) => {
      const t = Game.time, C = shade(BONE, .75); if (G.k > 0) { // ręka śmierci z krzyżakiem
        const x = X + G.sw * 6, y = G.y - (1 - G.k) * 90; for (const q of [-1, 1]) { B.line(x + q * 3.5, y - 70, x + q * 3.5, y - 10, C[3], 7); B.line(x + q * 3.5, y - 70, x + q * 3.5, y - 10, C[1], 4); } B.disc(x, y - 6, 13, C[3], 16, 10); B.disc(x, y - 7, 11, C[1], 16, 8); for (let i = 0; i < 4; i++) { const u = x - 13 + i * 8.6; B.line(u, y - 2, u - 1 + sin(t * .2 + i) * 1.5, y + 8, C[3], 5); B.line(u, y - 2, u - 1 + sin(t * .2 + i) * 1.5, y + 8, C[0], 3); B.line(u - 1, y + 8, u + 1, y + 15, C[1], 3); }
        const p = bar(0), q = bar(1), w = col('#5a3a2a'); B.line(p[0], p[1] - (1 - G.k) * 90, q[0], q[1] - (1 - G.k) * 90, col('#241410'), 5); B.line(p[0], p[1] - (1 - G.k) * 90, q[0], q[1] - (1 - G.k) * 90, w, 3); B.line(x - 5, y + 9, x + 5, y + 18, w, 3);
      }
      if (G.all > 0 && !dead) K.forEach((n, i) => { const p = bar(i), q = v.wp(v.J[n]), w = sin(t * .3 + i) * 1.5, c = cut[i] ? min(1, (t - cut[i]) / 26) : 0, e = cut[i] ? .16 : G.all; if (c >= 1) return; const m = [lerp(p[0], q[0], e) + w + (cut[i] ? sin(t * .5 + i) * 5 : 0), lerp(p[1], q[1], e)]; F.line(...p, ...m, en[2], 2, 0, 9); F.line(...p, ...m, en[0], 1); if (!cut[i]) F.disc(...m, 2, en[1]); });
      for (const s of sc) { const k = (t - s.t) / 13; if (k > 1.2) continue; for (let i = 2; i >= 0; i--) scytheFx(i ? B : F, [X + s.d * lerp(-150, 170, k - i * .05), 92 + s.h], (t - i * 2) * .55 * s.d, .8, en, s.d); }
      if (B2) bitsDraw(F, B2);
    };
    let wob = 0; Game.hook = () => { G.sw = wob * sin(Game.time * .17); if (B2) bitsTick(B2); };
    this.cam((a.x + X) / 2, GROUND - 48, 1.55); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 38; a.mcT = 0; a.play([[12, P({ hx: 2, ln: .1, wx: -9, wy: 8, sw: 2.4, ox: 17, oy: -13 }), 'back']]); this.cam(X - d * 20, GROUND - 84, 1.12, 0, .1); Snd.play('soul'); Game.tween(G, { k: 1 }, 28, 'back'); yield 30;
    Snd.play('hunt'); Game.tween(G, { all: 1 }, 12, 'in'); yield 12; v.fix = true; Snd.play('whip'); Fx.star(X, GROUND - 40, en, 34); Game.shake(6); Game.flash(a.S.flash, .3); v.scream(); v.play([[6, P({ ln: .1, hd: .5, wx: 6, wy: 14, sw: 1.2, ox: 6, oy: 15, fx: 5, bx: -5 })], [20, P({ hy: -24, ln: 0, hd: .35, wx: 11, wy: -11, sw: .8, sl: .8, ox: 13, oy: -12, fx: 4, fy: 2, bx: -4, by: 1 })]]); Game.tween(v, { y: -10 }, 14); yield 28; Snd.play('heart'); yield 20;
    // taniec: rywal skacze do rytmu pozytywki, Nekros dyryguje
    wob = 1; const D = [P({ hd: .4, wx: 13, wy: -14, sw: -1, ox: 11, oy: 12, fx: 15, fy: -12, fa: -.5, bx: -5 }), P({ hd: -.3, wx: 9, wy: 13, sw: 1.1, ox: 14, oy: -15, fx: 5, bx: -16, by: -13, ba: .8 }), P({ hd: .45, hy: -17, wx: 14, wy: -3, sw: -.3, ox: 14, oy: -6, fx: 15, bx: -15 }), P({ hd: -.4, hy: -25, wx: 4, wy: -17, sw: -1.5, ox: 5, oy: -17, fx: 3, bx: -3 })], mel = [76, 75, 76, 75, 76, 71, 74, 72, 69, 69];
    for (let i = 0; i < 10; i++) { v.face = i % 4 < 2 ? -d : d; v.play([[5, D[i % 4], 'out'], [12, D[i % 4]]]); Game.tween(v, { y: i & 1 ? -20 : -6 }, 5, 'out'); a.play([[5, P({ hx: 2, ln: .1, wx: -9, wy: 8, sw: 2.4, ox: 16, oy: i & 1 ? -16 : -5 }), 'out']]); note(mel[i], .2, .5); note(mel[i] + 12, .07, .3, 'sine'); if (i % 2 === 0) note(45, .14, .4); Snd.play('tick'); if (i % 3 === 0) Fx.souls(X, v.gx - 30, 2, en); yield max(8, 13 - i * .4); }
    wob = .3; v.face = -d; v.play([[14, P({ hy: -24, hd: .5, wx: 11, wy: -11, sw: .8, ox: 13, oy: -12, fx: 4, bx: -4 })]]); Game.tween(v, { y: -12 }, 12); note(68, .2, 1.2); yield 34; Snd.play('heart'); yield 16;
    // kosa przecina nici, jedna po drugiej
    let p = P({ hy: -24, hd: .5, wx: 11, wy: -11, sw: .8, ox: 13, oy: -12, fx: 4, bx: -4 }); const H2 = [{ wx: 4, wy: 16, sw: 1.5 }, { ox: 3, oy: 17 }, { fx: 8, fy: 5, fa: .9, hx: -3 }, { bx: -5, by: 6, ba: .9 }];
    for (let i = 0; i < 4; i++) { const s = i & 1 ? -d : d; a.play([[4, MOVES.H.keys[0][1]], [9, MOVES.H.keys[1][1], 'in']], [4, 9]); sc.push({ t: Game.time, d: s, h: i * 4 }); Snd.play('scythe'); yield 7; cut[i] = Game.time; const q = bar(i); Snd.play('slice'); Snd.play('whip'); Fx.star(q[0], 90 + i * 4, en, 22); Fx.sparks(q[0], 90 + i * 4, en, 12, 4); Game.shake(5); p = { ...p, ...H2[i] }; v.play([[5, p, 'in']]); Game.tween(v, { y: -12 + i * 2.5 }, 5, 'in'); wob += .25; note(64 - i * 2, .18, .3); yield 17 - i * 2; }
    // ostatnia: ta, na której wisi głowa
    wob = .1; this.cam(X, GROUND - 74, 1.3, 0, .1); yield 22; Snd.play('heart'); yield 26; sc.push({ t: Game.time, d, h: 4 }); a.play([[5, MOVES.H.keys[1][1], 'in']], [0, 5]); Snd.play('swing2', 'nekros'); yield 6; this.ink(a, v, 0, X, GROUND - 74); yield 20; Game.ink = null; cut[4] = Game.time; Game.flash(a.S.flash, .8); v.play([[1, p]]); v.pose = { ...p }; v.J = solve(v.pose); B2 = bits(v, .7); B2.forEach((b, i) => b.wait = b.i ? i * 3 : 26); dead = 1; Snd.play('break'); Game.shake(9); this.cam(X - d * 16, GROUND - 58, 1.4, 0, .1); Game.tween(G, { k: 0 }, 40, 'in'); a.gcT = 0; a.aura = 0;
    // głowa toczy się pod nogi Nekrosa
    yield 56; const h = B2.find(b => b.i === 0); if (h) { h.vx = -d * 1.7; h.va = -d * .12; Game.tween(h, { x: a.x + d * 24, a: h.a - d * 9 }, 46, 'out'); } for (let i = 0; i < 4; i++) { Snd.play('tick2'); yield 9; } a.play([[24, STANCE, 'io']]); yield 28; Snd.play('heart'); yield 22; a.play([[9, POSE.win, 'out'], [14, PLANT, 'in']]); yield 14;
    Game.ts = .5; const hx = a.x + d * 24; for (const b of B2) { Fx.souls(b.x, b.y, 9, en); Fx.ring(b.x, b.y, en, 36, 16); for (const [x, y, c] of b.p) if (chance(.6)) { const q = rnd(TAU), s = rnd(5); Fx.add({ k: 'px', x: b.x + x, y: b.y + y, vx: cos(q) * s, vy: sin(q) * s - 1.5, g: .1, drag: .97, life: rnd(40, 90), s: 2, col: c, c: en, hot: .5 }); } } B2 = null; Game.flash('#ffffff', 1); Snd.play('boom'); Snd.play('shatter'); Snd.play('gong'); Game.shake(24); Fx.boom(hx, GROUND - 10, en, 2.2); Fx.crack(hx, en, 100); Fx.ring(hx, GROUND, en, 200, 30, .2); yield 22; Game.ts = 1; yield 34; Game.paint = Game.hook = null;
  },

  // ── ANKHAR 3: Plaga Skarabeuszy: czarna fala, pusta zbroja i to, co w niej zostało ──
  *ankhar2(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { t: -999, lv: 0, big: 0, y: GROUND - 30, w: 0, sun: 0 }, ink = ramp('#4ac8b8', '#1c4c58', '#122a38', '#0c1824', '#070d16'), Q = []; let B2 = null; this.apart(a, v, 90); v.build(); const body = []; v.eachPx((x, y) => { if (abs(x) < 26 && (x * 7 + y * 13) % 11 === 0) body.push([x * v.face, y]); });
    for (let i = 0; i < 240; i++) { const b = body[i * 17 % body.length] || [0, -30]; Q.push({ b, w: i * .55 + (i * 7 % 13), h: (i * 5) % 9, s: i % 5 ? 1 : 1.6, o: -(130 + (i * 11) % 60) }); }
    const bug = (L, x, y, s, t) => { const f = floor(t / 3) & 1; L.rect(x - 2 * s, y - s, 4 * s, 3 * s, ink[3]); L.rect(x - s, y - s, 2 * s, s, ink[1]); L.set(x, y - s, ink[0]); L.set(x - 2 * s - 1, y + (f ? 1 : 2), ink[2]); L.set(x + 2 * s, y + (f ? 2 : 1), ink[2]); };
    Game.paint = (F, B) => {
      const t = Game.time; if (G.sun > 0) Big.sun(B, X, GROUND - 96, 40 * G.sun, shade(en, .6), t, 0);
      if (G.t > -900 && G.lv < 1) Q.forEach((q, i) => { const k = (t - G.t - q.w) / 40; if (k <= 0) return; let x, y; if (k < 1) { x = lerp(X + d * q.o, X + q.b[0] * .4, k); y = GROUND + 2 + (q.h - 4) * .7; } else { const c = min(1, (k - 1) * 2.2); x = X + q.b[0] * lerp(.4, 1, c) + sin(t * .3 + i) * 1.3; y = lerp(GROUND, GROUND + q.b[1], c) + cos(t * .27 + i * 2) * 1.2; } if (G.lv > 0) { const c = clamp(G.lv * 1.5 - (i % 10) * .05, 0, 1); y = lerp(y, GROUND + (q.h - 4) * .7, min(1, c * 2.4)); x += d * max(0, c - .25) * 330; } bug(F, x, y, q.s, t + i); });
      if (B2) bitsDraw(F, B2); if (G.big > 0) Big.scarab(B, X, G.y, G.big, G.w, a.S, t);
    };
    Game.hook = () => { if (B2) bitsTick(B2); };
    this.cam((a.x + X) / 2, GROUND - 50, 1.5); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 38; a.play([[6, PLANT, 'in']]); yield 6; Snd.play('boom'); Snd.play('sand'); Fx.ring(a.x, GROUND, en, 140, 22, .2); Game.shake(8); a.mcT = 0; yield 14;
    // szelest, potem fala
    v.play([[14, P({ hd: .4, ln: .15, wx: 9, wy: 2, sw: -.8, ox: 9, oy: 2 })]]); for (let i = 0; i < 4; i++) { Snd.play('tick'); Game.shake(1 + i); yield 7; } G.t = Game.time; Snd.play('nest'); Snd.play('whirl'); this.cam(X - d * 12, GROUND - 52, 1.55, 0, .08); yield 38; v.fix = true; v.play([[8, POSE.hit2]]); v.tint = ink; Game.tween(v, { tintK: 1 }, 110, 'lin'); v.scream();
    for (let i = 0; i < 13; i++) { v.play([[4, i & 1 ? P({ ln: .3, hd: .4, wx: 10, wy: 11, sw: .9, ox: 12, oy: 4 }) : P({ ln: -.3, hd: -.4, wx: -4, wy: -12, sw: -2, ox: 13, oy: -12 })]]); Snd.play(i & 1 ? 'nest' : 'needles'); Game.shake(2 + i * .2); if (i % 3 === 0) Fx.sand(X, GROUND - rnd(50), 6, en, 2); yield 8; } v.play([[20, P({ ln: .05, hd: .35, wx: 6, wy: 14, sw: 1.3, ox: 6, oy: 14 })]]); yield 34;
    // odchodzą: w zbroi nikogo już nie ma
    v.freezeCape = true; const hollow = ramp('#8c8a94', '#5e5c6a', '#403e4c', '#282634', '#14121c'); v.tint = hollow; v.tintK = 1; Snd.play('sand'); Game.tween(G, { lv: 1 }, 62, 'lin'); a.aura = 0; a.gcT = 0; yield 66; a.play([[20, STANCE]]); this.cam(X, GROUND - 46, 1.78, 0, .06); yield 34; Snd.play('heart'); yield 34;
    for (let i = 0; i < 7; i++) { Snd.play(i & 1 ? 'tick2' : 'block'); v.x = X + (i & 1 ? 1.5 : -1.5); Game.shake(1.5 + i * .7); yield 10 - i; } v.x = X; yield 12; // coś się w niej rusza
    this.ink(a, v, -PI / 2, X, GROUND - 38); yield 18; Game.ink = null; B2 = bits(v, 1.7); B2.forEach(b => b.p.forEach(q => q[2] = toRamp(q[2], hollow))); Game.flash('#fff0b0', 1); Snd.play('boom'); Snd.play('shatter'); Snd.play('coffin'); Game.shake(26); Fx.sand(X, GROUND - 34, 150, en, 7, 3); Fx.boom(X, GROUND - 34, en, 2); Fx.crack(X, en, 110); for (let i = 0; i < 2; i++) Fx.ring(X, GROUND - 34, en, 110 + i * 60, 24 + i * 6);
    G.big = .4; this.cam(X, GROUND - 84, 1.12, 0, .2); Game.tween(G, { big: 1.05, y: GROUND - 92, w: 1, sun: 1 }, 22, 'back'); Game.ts = .6; yield 18; Game.ts = 1; Snd.play('gong'); for (let i = 0; i < 7; i++) { Fx.sand(X + rnd(-60, 60), GROUND - 96, 10, en, 2, 0); Snd.play('swing', 'ankhar'); yield 9; }
    a.play([[14, POSE.win, 'back']]); Game.tween(G, { y: -60, sun: 0 }, 22, 'in'); Snd.play('whirl'); yield 22; G.big = 0; Fx.sand(X, 20, 40, en, 4, 0); Game.shake(5); yield 24; v.freezeCape = false; Game.paint = Game.hook = null;
  },
  // ── ANKHAR 4: Klepsydra: czas rywala się przesypuje ──
  *ankhar3(a, v) {
    const d = a.face, en = a.S.en, X = v.x, Y = GROUND - 78, G = { k: 0, a: 0, up: 0, dn: 0, h: 0, re: 0, y: 110, fl: 0, cr: 0 }; this.apart(a, v, 104); const sandy = p => toRamp(p, en);
    Game.paint = (F, B) => {
      const t = Game.time; if (G.k <= 0) return; under(B, () => under(F, () => Big.hourglass(F, B, X, Y + G.y, G.a, G.up, G.dn, a.S, t, G.fl), GROUND + 4), GROUND + 4);
      if (G.h > 0) v.eachPx((x, y, p) => { if (y > -(1 - G.h) * 66 + 2 && G.h < 1) return; const e = y > -(1 - G.h) * 66 - 5 && G.h < 1; if (abs(x) > Big.glass(y - 8) - 2 || y < -60) return; B.set(X + x * v.face, Y - 8 + y, e ? en[1] : dark(p, .8)); }); // rywal w górnej bańce znika od stóp
      if (G.re > 0) v.eachPx((x, y, p) => { const vy = 68 + y * .92; if (y < -66 * G.re || abs(x * .92) > Big.glass(vy) - 2 || vy < 4) return; F.set(X + x * v.face * .92, Y + vy, dark(sandy(p), .68)); }); // i układa się z piasku w dolnej
      if (G.cr > 0) for (let i = 0; i < 9; i++) { const q = i * .7 + .2, l = 40 * G.cr, m = [X + cos(q) * l * .5, Y + 26 + sin(q) * l * .5 + 3]; F.line(X, Y + 26, ...m, WHITE); F.line(...m, X + cos(q + .3) * l, Y + 26 + sin(q + .3) * l * .8, WHITE); }
    };
    this.cam((a.x + X) / 2, GROUND - 48, 1.5); a.play([[16, PLANT, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; Snd.play('charge'); yield 38; a.mcT = 0; G.k = 1; this.cam(X - d * 26, GROUND - 84, 1.08, 0, .1); v.fix = true; v.play([[14, SCARED]]); Snd.play('coffin'); Game.tween(G, { y: 0 }, 34, 'out'); Game.tween(v, { y: -86 }, 34, 'out'); for (let i = 0; i < 6; i++) { Fx.sand(X + rnd(-40, 40), GROUND - 2, 14, en, 3, 4); Game.shake(5); yield 6; }
    v.play([[1, SCARED]]); v.pose = { ...SCARED }; v.build(); v.vis = false; v.y = 0; G.h = 1; Snd.play('gong'); Snd.play('scales'); Game.flash('#ffe08a', .4); yield 20; v.scream();
    // wali w szkło, a nogi już się sypią
    for (let i = 0; i < 3; i++) { v.pose = { ...(i & 1 ? P({ hd: -.2, ln: .2, wx: 14, wy: -6, sw: -1.4, sl: .7, ox: 9, oy: -14 }) : P({ hd: -.4, ln: -.05, wx: 8, wy: -13, sw: -1.5, sl: .7, ox: 14, oy: -7 })) }; v.J = solve(v.pose); v.build(); Snd.play('block'); Fx.star(X - d * 18, Y - 46, EN.ice, 16); Game.shake(4); yield 13; }
    G.fl = 1; Snd.play('sand'); Snd.play('whirl'); Game.tween(G, { h: .01, dn: .78 }, 112, 'lin'); Game.tween(G, { up: .16 }, 30); for (let i = 0; i < 14; i++) { Snd.play(i > 9 ? 'tick2' : 'tick'); if (i % 4 === 3) Snd.play('sand'); if (i === 9) Game.tween(G, { up: 0 }, 32, 'lin'); yield 8; } G.h = 0; G.fl = 0; G.up = 0; yield 14; Snd.play('heart'); yield 26;
    // obrót: piasek wraca i na chwilę znów jest nim
    a.play([[10, P({ hx: 2, ln: .1, wx: 12, wy: -6, sw: -1.3, ox: 15, oy: -14 })], [24, P({ hx: 3, ln: .3, wx: 13, wy: 0, sw: -1.2, ox: 14, oy: 12 }), 'io']]); Snd.play('scales'); Snd.play('coffin'); Game.tween(G, { a: PI }, 34, 'io'); yield 36; Game.shake(8); Fx.dust(X, GROUND, 14); Snd.play('land'); G.a = 0; G.up = G.dn; G.dn = 0; v.pose = P({ hd: -.3, wx: 9, wy: -12, sw: -1.4, sl: .8, ox: 13, oy: -11 }); v.J = solve(v.pose); v.build();
    G.fl = 1; Snd.play('sand'); Game.tween(G, { up: .02, dn: .1 }, 70, 'lin'); Game.tween(G, { re: 1.15 }, 74, 'io'); for (let i = 0; i < 9; i++) { Snd.play('tick'); yield 8; } G.fl = 0; G.up = 0; yield 10; Snd.play('heart'); this.cam(X - d * 16, GROUND - 60, 1.35, 0, .08); yield 32;
    // i rozbija
    a.play([[9, WALK[0]], [18, WALK[2]], [30, MOVES.H.keys[0][1], 'io']]); Game.tween(a, { x: X - d * 66 }, 20, 'io'); yield 40; Snd.play('swing2', 'ankhar'); a.bladeT = 1; a.play([[5, MOVES.H.keys[1][1], 'in']], [0, 5]); yield 5; Snd.play('ice'); G.cr = 1; Game.shake(6); yield 16;
    v.vis = true; this.ink(a, v, .3 * d, X, GROUND - 40); yield 16; Game.ink = null; v.vis = false; Game.ts = .45; G.k = 0; Game.flash('#ffffff', 1); Snd.play('shatter'); Snd.play('boom'); Snd.play('ice'); Game.shake(28); Fx.ice(X, GROUND - 50, 120, EN.ice, 9); Fx.ice(X, GROUND - 110, 80, EN.ice, 7); for (let i = 0; i < 4; i++) Fx.sand(X, GROUND - 20 - i * 30, 90, en, 7, 2); for (let i = 0; i < 26; i++) Fx.add({ k: 'px', x: X + rnd(-44, 44), y: GROUND - rnd(150), vx: rnd(-5, 5), vy: -rnd(4), g: .18, life: rnd(60, 100), s: 2, col: pick([a.S.trim[1], a.S.trim[2]]), c: en, floor: GROUND + rnd(12) }); Fx.boom(X, GROUND - 46, en, 2.4); Fx.crack(X, en, 120); for (let i = 0; i < 2; i++) Fx.ring(X, GROUND, en, 150 + i * 70, 28 + i * 6, .2); this.cam(X, GROUND - 70, 1.2, 0, .2); yield 22; Game.ts = 1; a.bladeT = 0; for (let i = 0; i < 6; i++) { Fx.sand(X + rnd(-50, 50), GROUND - 3, 6, en, 1.4, 1); yield 8; } a.aura = 0; a.gcT = 0; Game.paint = null;
  },

  // ── KAGE 3: Teatr Cieni: wszystko widać tylko jako sylwetki na papierze ──
  *kage2(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { k: 0, ax: 0, vx: 0, a: 0, s: 0, b: 0, l: 0 }, T = this.sheet = this.sheet || new Layer(W, H), pap = ramp('#b49468', '#a08058', '#8c6c48', '#5a4030', '#2c1c1c'), red = ramp('#c02840', '#981c34', '#70142a', '#480c1e', '#300814'), sum = col('#120c18'), spl = [];
    const split = (x, y) => (y - H / 2) - (x - W / 2) * -.32 * d; let last = 0; // linia cięcia w poprzek ekranu
    Game.paint = F => {
      if (G.k <= 0) return; const t = Game.time; T.ox = Cam.ox; T.oy = 0; const e = floor(W / 2 * G.k), fl = sin(t * .31) * 2 + sin(t * .13) * 2;
      T.px.fill(pap[2]); T.disc(Cam.ox + W / 2, 120, 190 + fl, pap[1], 16, 110); T.disc(Cam.ox + W / 2, 124, 120 + fl, pap[0], 16, 70); T.rect(Cam.ox, GROUND + 3, W, 40, pap[3]); T.rect(Cam.ox, GROUND + 2, W, 2, sum); // świeca za papierem
      for (const s of spl) T.disc(Cam.ox + s[0], s[1], s[2] * min(1, (t - s[3]) / 4), red[s[4]]);
      const put = (f, o, n) => mini(T, f, f.x + o, f.gx, 1, f.face, () => sum); if (a.vis) put(a, 0); if (v.vis) { if (!G.s) put(v, 0); else v.eachPx((x, y) => { const u = y + 34 - x * v.face * .3 * d < 0; T.set(v.x + x * v.face + (u ? d * G.s * 20 : 0), v.gx + y + (u ? G.s * 12 : 0), sum); }); }
      for (const f of [a]) if (f.vis && f.trail.length) for (let i = 1; i < f.trail.length; i++) { const p = f.trail[i - 1], q = f.trail[i]; T.poly([p.b, p.t, q.t, q.b], sum, 9); }
      for (let i = 0; i <= 8; i++) T.rect(Cam.ox + i * 48 - 1, 0, 3, H, pap[4]); for (let i = 0; i <= 4; i++) T.rect(Cam.ox, i * 46 + 6, W, 2, pap[4]); // kratka drzwi
      if (G.l > 0) { const l = W * G.l; for (let i = 0; i < l; i++) { const x = d > 0 ? i : W - i, y = H / 2 + (x - W / 2) * -.32 * d; T.put(x, floor(y), WHITE); T.put(x, floor(y) + 1, red[0]); T.put(x, floor(y) - 1, WHITE); } }
      // papier na ekran: drzwi zsuwają się od boków, a po cięciu połowy się rozjeżdżają
      const o = floor(G.b * 210), R = F.px, S = T.px; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = S[y * W + x]; if (o) { const up = split(x, y) < 0, nx = x + (up ? -d : d) * floor(o * .75), ny = y + (up ? -o : o); if (nx >= 0 && nx < W && ny >= 0 && ny < H) R[ny * W + nx] = c; } else if (x < e || x >= W - e) R[y * W + x] = c; }
    };
    this.cam((a.x + X) / 2, GROUND - 48, 1.55); a.play([[18, MOVES.kageF.keys[0][1], 'io']]); a.gcT = 1; Snd.play('soul'); Game.hook = () => { if (chance(.4) && G.k < 1) Fx.petals(X + rnd(-150, 150), GROUND - 130, 1, en, 1); }; yield 40;
    const M = (a.x + X) / 2; this.cam(M, GROUND - 80, 1, 0, .12); yield 14; Game.tween(G, { k: 1 }, 14, 'in'); Snd.play('slide'); yield 14; Snd.play('block'); Snd.play('coffin'); Game.shake(7); a.gcT = 0; G.k = 1; yield 30;
    // przedstawienie: rywal tnie pustkę, cień znika i staje za nim
    this.cam(M, GROUND - 64, 1.42, 0, .035); Snd.play('tick2'); yield 18; Snd.play('tick2'); yield 12; Snd.play('tick2'); yield 8; v.fix = a.fix = true; v.play([[14, MOVES.H.keys[0][1], 'io']]); yield 18; v.play([[5, MOVES.H.keys[1][1], 'in'], [26, MOVES.H.keys[2][1]]]); Game.tween(v, { x: X - d * 26 }, 6, 'in'); Snd.play('swing2'); yield 3; a.vis = false; Fx.petals(a.x, GROUND - 34, 30, en); Snd.play('teleport'); yield 30; v.play([[14, P({ hd: .3, ln: .1, wx: 9, wy: 3, sw: -.6, ox: 9, oy: 2 })]]); yield 14; v.face = d; yield 18; v.face = -d; yield 18; Snd.play('heart');
    a.x = v.x + d * 40; a.y = 0; a.face = -d; a.trail.length = 0; a.vis = true; a.pose = { ...MOVES.kageF.keys[0][1] }; a.play([[1, MOVES.kageF.keys[0][1]]]); yield 44; // stoi tuż za nim
    // jedno cięcie, czerwień na papierze
    const x1 = v.x - d * 58; a.play([[4, MOVES.kageF.keys[1][1], 'in'], [70, P({ hx: -1, hy: -21, ln: .1, hd: .15, wx: 3, wy: 10, sw: 2.7, sl: .55, ox: 5, oy: 11 }), 'io']], [0, 4]); Game.tween(a, { x: x1 }, 5, 'in'); Snd.play('iaido'); Snd.play('slice'); yield 4; Game.shake(6);
    const sx = v.x - Cam.ox; for (let i = 0; i < 46; i++) { const q = -.5 * d + rnd(-.55, .55), r = pow(rnd(), .6) * 150; spl.push([sx + d * cos(q) * r * .9, 148 - abs(sin(q)) * r * .9 + rnd(-14, 14), max(1, rnd(3, 13) * (1 - r / 190)), Game.time + r * .05, irnd(0, 2)]); } for (let i = 0; i < 6; i++) { const x = sx + d * rnd(10, 90), y = rnd(80, 130); for (let j = 0; j < 9; j++) spl.push([x, y + j * 4, 2.4 - j * .2, Game.time + 14 + j * 5, 1]); }
    yield 64; Snd.play('parry'); yield 26; G.s = .01; Game.tween(G, { s: 1 }, 34, 'in'); yield 30; // klik pochwy i sylwetka się rozjeżdża
    // cięcie idzie dalej: rozcina cały ekran
    Snd.play('iaido'); Game.tween(G, { l: 1 }, 7, 'in'); yield 9; Snd.play('slice'); Game.shake(10); yield 24; v.vis = false; v.fix = false; a.play([[1, P({ hx: -1, hy: -21, ln: .1, hd: .15, wx: 3, wy: 10, sw: 2.7, sl: .55, ox: 5, oy: 11 })]]); Snd.play('shatter'); Snd.play('boom'); Game.flash('#ffffff', .9); Game.shake(24); Game.tween(G, { b: 1 }, 34, 'in'); Fx.petals(v.x, GROUND - 40, 200, en); Fx.petals(v.x, GROUND - 90, 120, EN.fire.map((_, i) => red[max(0, i - 1)])); v.vis = true; v.shatter({ v: 5, vy: -1.4, g: .02, drag: .97, c: en, hot: .7, life: 1.2 }); for (let i = 0; i < 2; i++) Fx.ring(v.x, GROUND - 34, en, 120 + i * 70, 40 + i * 8); Fx.crack(v.x, en, 90); this.cam((a.x + v.x) / 2, GROUND - 62, 1.3, 0, .06); yield 40; Game.paint = null; yield 26; a.fix = false; Game.hook = null;
  },
  // ── KAGE 4: Tysiąc Żurawi: rywal składa się w papierowego ptaka ──
  *kage3(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { st: 0, k: 1, f: 0, x: X, y: GROUND - 34, s: 1.3, a: 0, moon: 0, fly: 0 }, fl = Array.from({ length: 34 }, (_, i) => ({ o: (i * 37) % 100 / 100, y: 34 + (i * 29) % 96, s: .28 + (i % 5) * .09, v: 1.6 + (i % 4) * .5, p: i * 1.7 })), P0 = shade(PAPER, .66); this.apart(a, v, 80); let go = 0;
    Game.paint = (F, B) => {
      const t = Game.time; if (G.moon > 0) { const c = shade(en, .5), x = X - d * 10; B.disc(x, 78, 47 * G.moon, c[3]); B.disc(x, 78, 44 * G.moon, c[1]); B.disc(x - 9, 71, 9 * G.moon, c[2], 8); B.disc(x + 14, 90, 6 * G.moon, c[2], 8); }
      if (go) for (const q of fl) { const x = X - d * 260 + d * ((t - go) * q.v - q.o * 260); if (abs(x - X) < 250) Big.crane(B, x, q.y + sin(t * .06 + q.p) * 5, q.s, d, t * .32 + q.p, shade(PAPER, .58)); }
      if (G.st === 1) v.eachPx((x, y, p) => { const hy = G.f && y < -33 ? -66 - y : y; F.set(X + x * v.face * G.k, GROUND + hy, (x + y) % 17 === 0 ? P0[3] : toRamp(p, P0)); }); // papierowa postać, składana na pół
      if (G.st === 2) { const s = 21 * G.k; F.poly([[X - s, G.y], [X, G.y - s * 1.2], [X + s, G.y], [X, G.y + s * 1.2]], P0[2]); F.poly([[X - s, G.y], [X, G.y - s * 1.2], [X, G.y + s * 1.2]], P0[1]); F.line(X, G.y - s * 1.2, X, G.y + s * 1.2, P0[3]); if (G.f) F.poly([[X - s, G.y], [X, G.y - s * 1.2 * G.f], [X + s, G.y]], P0[0]); }
      if (G.st === 3) { Big.crane(F, G.x, G.y, G.s, d, G.fly ? t * .3 : -1.2, P0, G.a); }
    };
    this.cam((a.x + X) / 2, GROUND - 48, 1.55); a.play([[16, P({ hx: 0, hy: -22, ln: .05, wx: -6, wy: 9, sw: 2.6, sl: .6, ox: 11, oy: -8 }), 'io']]); a.gcT = 1; Snd.play('soul'); Fx.petals(a.x, GROUND - 40, 30, en); yield 40; a.play([[8, P({ hx: 2, hy: -21, ln: .2, wx: -7, wy: 9, sw: 2.6, sl: .6, ox: 18, oy: -6 }), 'in']]); yield 8; Snd.play('skin'); Fx.star(X, GROUND - 38, en, 34); v.fix = true; v.freezeCape = true; v.play([[10, P({ hd: -.3, ln: -.1, wx: 9, wy: 11, sw: 1, ox: 12, oy: -8 })]]); v.tint = PAPER; Game.tween(v, { tintK: 1 }, 34, 'lin'); this.cam(X, GROUND - 46, 1.78, 0, .1); yield 48; Snd.play('heart'); yield 14;
    // składanie: każde zgięcie z trzaskiem papieru
    v.build(); v.vis = false; G.st = 1; const fold = () => { Snd.play('skin'); Snd.play('tick'); Game.shake(3); Fx.sparks(X, G.y, PAPER, 9, 3); }; fold(); Game.tween(G, { k: .5 }, 7, 'io'); yield 13; fold(); G.f = 1; yield 11; fold(); Game.tween(G, { k: .16 }, 6, 'in'); yield 9; G.st = 2; G.k = .2; G.f = 0; G.y = GROUND - 32; fold(); Game.tween(G, { k: 1 }, 7, 'back'); yield 13; fold(); G.f = .1; Game.tween(G, { f: 1 }, 7); yield 12; fold(); Game.tween(G, { k: .55 }, 6, 'in'); yield 8; G.st = 3; G.s = .4; fold(); Game.tween(G, { s: 1.3 }, 12, 'back'); Fx.ring(X, G.y, en, 50, 18); Snd.play('clone'); yield 34;
    // odlatuje, a z nim całe stado
    G.fly = 1; Snd.play('swing', 'kage'); this.cam(X, GROUND - 84, 1.1, 0, .08); Game.tween(G, { moon: 1 }, 40, 'back'); Game.tween(G, { y: 82, a: -.12 }, 74, 'io'); go = Game.time; for (let i = 0; i < 9; i++) { Snd.play(i % 3 ? 'swing' : 'teleport', 'kage'); note([76, 81, 83, 84, 88, 84, 83, 81, 76][i], .1, .7, 'sine'); yield 11; } yield 18;
    // skok przez księżyc
    a.gcT = 0; a.fix = true; a.play([[10, CR]]); yield 16; Snd.play('jump'); Snd.play('dash'); a.ghost = 24; a.play([[4, MOVES.kageF.keys[0][1]]]); Game.tween(a, { x: X - d * 42 }, 14, 'out'); Game.tween(a, { y: -86 }, 14, 'out'); yield 14; Game.ts = .3; yield 9; Snd.play('heart'); yield 5; Game.ts = 1; a.play([[4, MOVES.kageF.keys[1][1], 'in']], [0, 4]); Game.tween(a, { x: X + d * 58, y: -78 }, 5, 'in'); Snd.play('iaido'); yield 3;
    this.ink(a, v, -.22 * d, X, 82); yield 22; Game.ink = null; a.trail.length = 0; Game.flash('#ffffff', .4); a.play([[1, MOVES.kageF.keys[1][1]], [16, AIR]]); Game.tween(a, { y: 0 }, 22, 'in'); yield 20; a.play([[30, P({ hx: -1, hy: -21, ln: .1, hd: .15, wx: 3, wy: 10, sw: 2.7, sl: .55, ox: 5, oy: 11 }), 'io']]); Snd.play('land'); yield 40; G.fly = 0; Snd.play('parry'); yield 12;
    // klik pochwy: żuraw i całe stado wybuchają skrawkami
    Game.ts = .5; G.st = 0; v.scream(); Snd.play('shatter'); Snd.play('boom'); Snd.play('slice'); Game.flash('#ffffff', 1); Game.shake(24); const t = Game.time; for (const q of fl) { const x = X - d * 260 + d * ((t - go) * q.v - q.o * 260); if (abs(x - X) < 220) { Fx.petals(x, q.y, 7, PAPER); Fx.star(x, q.y, en, 12); } } go = 0; Fx.petals(X, 82, 150, PAPER); Fx.petals(X, 82, 120, en); for (let i = 0; i < 60; i++) Fx.add({ k: 'shard', x: X + rnd(-20, 20), y: 82 + rnd(-14, 14), vx: rnd(-6, 6), vy: rnd(-5, 3), g: .05, drag: .95, life: rnd(50, 100), s: rnd(3, 6), a: rnd(TAU), w: rnd(-.2, .2), c: PAPER }); for (const q of [-.22, .5, -.9]) Fx.add({ k: 'slash', x: X, y: 82, a: q * d, s: 170, w: 8, life: 22, c: en }); Fx.star(X, 82, en, 64); for (let i = 0; i < 2; i++) Fx.ring(X, 82, en, 100 + i * 70, 26 + i * 8); yield 26; Game.ts = 1; Game.tween(G, { moon: 0 }, 40, 'in'); Fx.petals(X, 50, 60, PAPER, 1); yield 48; a.fix = false; v.freezeCape = false; Game.paint = null;
  },

  // ── MORGRATH 3: Żywy Pomnik: odlany w metalu ──
  *morgrath2(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { y: -40, a: 0, st: 0, lv: 0, cool: 0, eye: 0, cr: 0 }, met = ramp('#d8b080', '#966844', '#644034', '#3c2428', '#1c1218'), CX = X - d * 36; this.apart(a, v, 100);
    Game.paint = (F, B) => {
      const t = Game.time; if (G.y > -39) Big.crucible(B, CX, G.y, G.a, d, en, t); if (G.st > 0) { const m = spot(CX, G.y, 1, d, G.a)(32, -20), y1 = lerp(m[1], v.gx - 60, G.st); for (const [w, c] of [[11, 3], [8, 2], [5, 1], [2, 0]]) { F.poly([[m[0] - w / 2, m[1]], [m[0] + w / 2, m[1] + 2], [X + w * .6 + sin(t * .5) * 1.2, y1], [X - w * .6 + sin(t * .6 + 1) * 1.2, y1]], en[c]); } if (G.st >= 1) { F.disc(X, v.gx - 58, 15 + sin(t * .7) * 2, en[2], 16, 6); F.disc(X, v.gx - 59, 11, en[0], 16, 4); } }
      if (G.lv > 0) { v.eachPx((x, y, p) => { const l = (y + 72) / 74, e = G.lv * 1.1 - l; if (e < 0) return; const k = clamp(G.cool * 1.5 - (1 - l) * .4, 0, 1); F.set(X + x * v.face, v.gx + y, BAYER[(y & 3) << 2 | (x & 3)] < k * 16 ? toRamp(p, met) : toRamp(p, en)); }); if (G.lv < 1) for (let i = -2; i < 3; i++) F.disc(X + i * 5, GROUND - 70 + 72 * G.lv + sin(t * .4 + i) * 3, 3, en[1]); }
      if (G.eye > 0) { const e = v.wp(v.J.head); F.disc(e[0] - d * 5, e[1], 4 * G.eye, en[2]); F.disc(e[0] - d * 5, e[1], 2.4 * G.eye, en[0]); }
      if (G.cr > 0) for (let i = 0; i < 10; i++) { const q = i * .66, l = 32 * G.cr, m = [X + cos(q) * l * .45, GROUND - 36 + sin(q) * l * .5 + 2]; F.line(X, GROUND - 36, ...m, en[1], 2); F.line(...m, X + cos(q + .4) * l * .8, GROUND - 36 + sin(q + .4) * l, en[2]); }
    };
    this.cam((a.x + X) / 2, GROUND - 48, 1.5); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; this.jets(a, 14); Snd.play('charge'); yield 38; a.mcT = 0; this.cam(X - d * 30, GROUND - 84, 1.1, 0, .12); Snd.play('scales'); Game.tween(G, { y: 56 }, 36, 'back'); for (let i = 0; i < 5; i++) { Snd.play('tick2'); yield 8; } v.play([[16, SCARED]]); Snd.play('heart'); yield 24;
    // odlew
    a.play([[14, P({ hx: 2, ln: .15, wx: -8, wy: 8, sw: 2.5, ox: 17, oy: 6 }), 'io']]); Snd.play('coffin'); Game.tween(G, { a: .95 }, 22, 'io'); yield 20; Game.tween(G, { st: 1 }, 9, 'in'); Snd.play('lob'); yield 9; v.fix = true; v.scream(); v.freezeCape = true; v.play([[5, POSE.hit], [26, P({ hx: -3, ln: -.2, hd: -.5, wx: -3, wy: -13, sw: -2, ox: 11, oy: -16 })]]); Game.tween(G, { lv: 1 }, 74, 'lin'); for (let i = 0; i < 12; i++) { Snd.play(i % 3 ? 'ember' : 'fire'); Fx.flame(X + rnd(-14, 14), GROUND - 70 + i * 6, 5, 2.4, en, 7); Fx.sparks(X, GROUND - 60, en, 9, 5); for (let j = 0; j < 3; j++) Fx.add({ k: 'drop', x: X + rnd(-9, 9), y: GROUND - 58, vx: rnd(-2.4, 2.4), vy: -rnd(1, 3), g: .2, life: 34, s: rnd(1.4, 3), c: en }); Game.shake(4); yield 7; }
    Game.tween(G, { a: 0 }, 18, 'io'); G.st = 0; yield 14; Game.tween(G, { y: -40 }, 28, 'in'); Snd.play('firedash'); Game.tween(G, { cool: 1 }, 60, 'lin'); for (let i = 0; i < 26; i++) Fx.add({ k: 'smoke', x: X + rnd(-20, 20), y: GROUND - rnd(70), vx: rnd(-.5, .5), vy: -rnd(.4, 1.6), life: rnd(40, 80), s: rnd(4, 9), c: EN.smoke, wait: i * 2 }); this.cam(X - d * 18, GROUND - 46, 1.7, 0, .06); a.aura = 0; a.gcT = 0; yield 64; Snd.play('coffin'); a.play([[24, STANCE, 'io']]); yield 36;
    // odchodzi, ale w środku jeszcze ktoś żyje
    a.face = -d; a.play([[10, WALK[0]], [20, WALK[1]], [30, WALK[2]]]); Game.tween(a, { x: a.x - d * 10 }, 30, 'io'); yield 40; Snd.play('heart'); Game.tween(G, { eye: 1 }, 10); yield 16; Snd.play('pulse'); Game.shake(2); G.cr = .3; Snd.play('break'); yield 22; a.play([[12, STANCE]]); yield 22;
    a.face = d; Snd.play('dash'); a.ghost = 14; a.play([[6, P({ hx: -5, hy: -19, ln: -.35, hd: .2, fx: 12, bx: -14, wx: -12, wy: 4, sw: 2.8, ox: -14, oy: 1 })]]); Game.tween(a, { x: X - d * 42 }, 10, 'io'); yield 13; Game.ts = .4; yield 5; Game.ts = 1; a.play([[4, P({ hx: 8, hy: -18, ln: .55, hd: -.3, fx: 18, bx: -16, wx: -12, wy: 5, sw: 2.8, ox: 20, oy: -1 }), 'in']]); yield 4; G.eye = 0;
    v.tint = met; v.tintK = 1; v.build(); this.ink(a, v, 0, X, GROUND - 40); yield 20; Game.ink = null; G.lv = G.cr = 0; Game.ts = .4; Game.flash('#fff0b0', 1); Snd.play('boom'); Snd.play('shatter'); Snd.play('clash'); Snd.play('fire'); Game.shake(30); v.shatter({ v: 6, vx: d * 2.6, vy: -1.4, g: .18, c: en, hot: .35, life: 1.3 }); Fx.boom(X + d * 8, GROUND - 38, en, 2.6); Fx.crack(X, en, 120); Fx.debris(X, GROUND - 30, 50, 9); for (let i = 0; i < 44; i++) { Fx.flame(X + rnd(-14, 14), GROUND - rnd(66), 1, 5, en, 10); Fx.add({ k: 'ember', x: X + rnd(-12, 12), y: GROUND - rnd(66), vx: d * rnd(0, 5), vy: rnd(-3, .5), drag: .97, life: rnd(60, 130), c: en }); } for (let i = 0; i < 2; i++) Fx.ring(X, GROUND - 38, en, 120 + i * 70, 24 + i * 7); this.cam(X, GROUND - 58, 1.35, 0, .2); yield 18; Game.ts = 1; for (let i = 0; i < 10; i++) { Fx.add({ k: 'ember', x: X + rnd(-30, 30), y: GROUND - rnd(10), vy: -rnd(.4, 1.2), life: 90, c: en }); yield 5; } v.freezeCape = false; Game.paint = null;
  },
  // ── MORGRATH 4: Smocza Paszcza: coś obudziło się pod areną ──
  *morgrath3(a, v) {
    const d = a.face, en = a.S.en, X = v.x, G = { up: 0, o: 1, p: 0, h: 0, hx: 0, hy: 0, ha: 0, gl: 0 }; this.apart(a, v, 112);
    Game.paint = (F, B) => {
      const t = Game.time; if (G.p > 0) { B.disc(X, GROUND + 6, 62 * G.p, en[4], 16, 12 * G.p); B.disc(X, GROUND + 6, 57 * G.p, en[3], 16, 10 * G.p); B.disc(X, GROUND + 7, 46 * G.p, en[2], 16, 7 * G.p); for (let i = 0; i < 5; i++) B.disc(X - 34 + i * 17, GROUND + 6 + (i & 1) * 3, 5 + sin(t * .15 + i * 2) * 3, en[1], 16, 2); }
      if (G.up > 0) { under(B, () => Big.maw(B, X, 0, G.o, G.up, d, en, t, 1), GROUND + 8); if (G.gl > 0) B.disc(X, GROUND - 26, 22 * G.gl, en[1], 10, 40 * G.gl); under(F, () => Big.maw(F, X, 0, G.o, G.up, d, en, t, -1), GROUND + 8); }
      if (G.h) helmet(F, v, G.hx, G.hy, 1, G.ha, 0);
    };
    this.cam((a.x + X) / 2, GROUND - 48, 1.5); a.play([[16, POSE.win, 'back']]); a.aura = 1; a.mcT = a.gcT = 1; this.jets(a, 14); Snd.play('charge'); yield 38; a.play([[6, MOVES.vaelisD.keys[1][1], 'in']]); yield 6; a.mcT = 0; Snd.play('boom'); Game.shake(10); Fx.crack(X, en, 110); Fx.crack(X, en, 70); Fx.ring(a.x + d * 16, GROUND, en, 130, 22, .2); this.cam(X - d * 14, GROUND - 52, 1.5, 0, .1); yield 30;
    // drżenie, jedno po drugim, coraz bliżej
    for (let i = 0; i < 3; i++) { Snd.play('heart'); Snd.play('heavy'); Game.shake(6 + i * 4); Fx.debris(X + rnd(-40, 40), GROUND, 10 + i * 4, 4); Fx.dust(X, GROUND, 8); v.play([[4, POSE.hit2], [16, P({ hd: .45, ln: .1, wx: 9, wy: 6, sw: -.3, ox: 9, oy: 4 })]]); yield 24 - i * 4; } Game.tween(G, { p: 1 }, 22, 'back'); Snd.play('pillar'); v.fix = true; v.play([[12, SCARED]]); Fx.flame(X, GROUND, 40, 4, en, 9); yield 24;
    this.cam(X - d * 16, GROUND - 84, 1.08, 0, .16); Snd.play('dive'); Snd.play('hands'); Snd.play('fire'); Game.tween(G, { up: 1 }, 20, 'back'); Game.shake(18); Fx.debris(X, GROUND, 50, 9); for (let i = 0; i < 40; i++) Fx.flame(X + rnd(-60, 60), GROUND - rnd(14), 1, 4, en, 9); v.scream(); Game.tween(v, { y: -26 }, 18, 'out'); v.play([[10, POSE.air], [30, P({ ln: -.1, hd: .4, wx: -5, wy: -12, sw: -2.2, ox: 13, oy: -11, fx: 8, fy: 0, bx: -8, by: 0 })]]); yield 24;
    // rozwarta paszcza: chwila ciszy
    G.gl = .4; Game.tween(G, { gl: 1 }, 40); Snd.play('hiss'); yield 26; Snd.play('heart'); a.play([[10, P({ hx: -1, ln: -.05, wx: -8, wy: 8, sw: 2.4, ox: 17, oy: -13 }), 'out']]); yield 30; a.play([[5, P({ hx: 2, ln: .2, wx: -8, wy: 8, sw: 2.4, ox: 16, oy: 9 }), 'in']]); yield 4; Game.tween(G, { o: 0 }, 5, 'in'); yield 4;
    this.ink(a, v, .9, X, GROUND - 60); yield 10; this.ink(a, v, -.9, X, GROUND - 60); yield 16; Game.ink = null; v.vis = false; G.o = 0; G.gl = 0; Game.flash('#ffffff', 1); Snd.play('bite'); Snd.play('boom'); Snd.play('coffin'); Game.shake(30); Fx.star(X, GROUND - 70, en, 70); Fx.sparks(X, GROUND - 70, en, 60, 9); Fx.debris(X, GROUND - 50, 40, 9); for (let i = 0; i < 2; i++) Fx.ring(X, GROUND - 66, en, 120 + i * 60, 24 + i * 6); v.vis = true; v.y = -26; v.shatter({ v: 3, vy: -2.4, c: en, hot: .5, life: .7 }); v.y = 0; yield 24;
    // przeżuwa, połyka, zieje w niebo i wraca pod ziemię
    for (let i = 0; i < 3; i++) { Game.tween(G, { o: .16 }, 5); yield 6; Game.tween(G, { o: 0 }, 4, 'in'); yield 4; Snd.play('bite'); Game.shake(8); Fx.sparks(X, GROUND - 80, en, 12, 5); yield 5; } Snd.play('charge'); yield 14; G.o = .3; Snd.play('pillar'); Snd.play('fire'); Game.flash('#ffb050', .7); Game.shake(16); for (let i = 0; i < 14; i++) { for (let j = 0; j < 5; j++) Fx.add({ k: 'fire', x: X + rnd(-8, 8), y: GROUND - 96, vx: rnd(-1.6, 1.6), vy: -rnd(3, 7), life: rnd(16, 32), s: rnd(6, 11), c: en }); if (i === 6) { G.h = 1; G.hx = X; G.hy = GROUND - 100; Game.tween(G, { hx: X - d * 52, ha: -d * 9 }, 44, 'lin'); Game.tween(G, { hy: 34 }, 18, 'out'); } yield 2; } G.o = 0; Game.tween(G, { up: 0 }, 22, 'in'); yield 4; Game.tween(G, { hy: GROUND - 6 }, 22, 'in'); yield 22; Snd.play('block'); Fx.dust(G.hx, GROUND, 6); Game.tween(G, { hy: GROUND - 20 }, 7, 'out'); yield 7; Game.tween(G, { hy: GROUND - 6 }, 7, 'in'); yield 7; G.ha = -d * TAU; Snd.play('land'); G.up = 0; Game.tween(G, { p: 0 }, 16, 'in'); Snd.play('coffin'); Game.shake(12); Fx.debris(X, GROUND, 20, 5); a.aura = 0; a.gcT = 0;
    // zostaje dymiący hełm
    a.play([[24, STANCE, 'io']]); this.cam(G.hx, GROUND - 40, 1.78, 0, .08); for (let i = 0; i < 12; i++) { Fx.add({ k: 'smoke', x: G.hx + rnd(-5, 5), y: GROUND - 14, vx: rnd(-.2, .2), vy: -rnd(.5, 1), life: 44, s: rnd(2, 5), c: EN.smoke }); if (i % 3 === 0) Fx.flame(G.hx + rnd(-6, 6), GROUND - 8, 1, .5, en, 3); if (i === 4) Snd.play('heart'); yield 6; }
    a.play([[8, P({ hx: 4, hy: -23, ln: .1, fx: 12, fy: -14, bx: -8, wx: -8, wy: 6, sw: 2.6, ox: 9, oy: -5 }), 'out'], [12, P({ hx: 6, hy: -18, ln: .3, fx: 15, bx: -13, wx: -8, wy: 8, sw: 2.6, ox: 9, oy: 6 }), 'in']]); if (abs(a.x - G.hx) > 16) Game.tween(a, { x: G.hx - d * 13 }, 11, 'io'); yield 12; G.h = 0; Snd.play('break'); Snd.play('boom'); Game.flash('#ffb050', .6); Game.shake(20); Fx.boom(G.hx, GROUND - 6, en, 1.8); Fx.crack(G.hx, en, 80); Fx.ring(G.hx, GROUND, en, 150, 26, .2); for (let i = 0; i < 60; i++) Fx.add({ k: 'px', x: G.hx + rnd(-8, 8), y: GROUND - rnd(16), vx: rnd(-5, 5), vy: -rnd(1, 5), g: .2, life: rnd(40, 80), s: 2, col: pick(v.S.arm), c: en, hot: .2, floor: GROUND + rnd(10) }); yield 40; Game.paint = null;
  }
});
