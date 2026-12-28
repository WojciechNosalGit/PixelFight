'use strict';
// ───────── Małe figurki na wieży w kampanii: głowa jak na portretach i drobne ciało w kolorach postaci ─────────
const MiniBuf = new PartBuf();
// broń: l(od, do, kolor, grubość) rysuje kreskę, o = odległość od dłoni wzdłuż broni i w poprzek
const MINI_ARM = {
  vaelis: (l, S) => { l([-3, 0], [3, 0], S.trim[1], 2); l([3, 0], [15, 0], S.arm[0], 2); l([5, 1], [14, 1], S.en[1]); l([3, -2], [3, 3], S.trim[0]); },
  kage: (l, S) => { l([-4, 0], [2, 0], S.trim[2], 2); l([2, 0], [12, -1], S.arm[0]); l([12, -1], [17, -3], S.arm[0]); l([3, 1], [12, 0], S.en[1]); },
  morgrath: (l, S) => { l([-3, 0], [3, 0], S.trim[1], 2); l([3, 0], [16, 0], S.en[1], 4); l([4, 0], [14, 0], S.en[0], 2); l([3, -3], [3, 4], S.trim[1]); },
  ankhar: (l, S) => { l([-11, 0], [12, 0], S.trim[3], 2); l([12, 0], [19, 0], S.trim[0], 2); l([12, -2], [12, 3], S.trim[1]); },
  isvara: (l, S) => { l([-11, 0], [12, 0], S.arm[3], 2); l([12, 0], [19, 0], S.en[0], 2); l([10, 2], [15, 6], S.en[1], 3); },
  nekros: (l, S) => { l([-11, 0], [15, 0], S.trim[3], 2); l([15, 0], [14, 6], S.arm[0], 2); l([14, 6], [9, 11], S.arm[1], 2); },
  zhaira: (l, S) => { l([-1, 0], [2, 0], S.trim[1], 2); l([2, 0], [9, -2], S.arm[0], 2); },
  gorvald: (l, S) => { l([-7, 0], [10, 0], S.trim[3], 2); l([12, -5], [12, 6], S.arm[2], 6); l([10, -5], [10, 6], S.arm[0]); },
  orryn: (l, S) => { const h = S.hand || S.en; l([-3, 0], [16, 0], h[1], 2); l([7, -2], [7, 3], h[0], 2); }
};
// x, y = stopy; o.run = faza biegu (albo nic), o.cheer = broń w górę
function drawMini(L, S, x, y, T, o = {}) {
  const B = MiniBuf, A = S.arm, C = S.cape, F = [A[1], A[2], A[3], A[4], A[4]], q = o.run, go = q !== undefined, bob = go ? abs(sin(q)) * 2 : sin(T * .07) * .6, hy = -7 - bob, sy = hy - 7, big = S.kind === 'gorvald' || S.kind === 'morgrath' ? 1 : 0;
  B.clear(); B.out = S.out;
  const w = k => sin(T * .11 - k * 1.1) * (go ? 2 : 1), len = go ? 13 : 7, drop = go ? 5 : 13; // peleryna
  B.poly([[-2, sy - 1], [4, sy], [2, hy + 4], [-len * .5 + w(1), sy + drop * .6 + 4], [-len + w(2), sy + drop + 1], [-len - 1 + w(2), sy + drop * .75], [-len * .6 + w(1), sy + drop * .3]], C[2]); B.line(-2, sy, -len * .7 + w(1), sy + drop * .45, C[1], 2); B.end();
  const leg = (p, R) => { const fx = go ? cos(p) * 5 : p, fy = go ? min(0, sin(p) * 3.5) : 0; B.limb(p > 0 && !go ? 1 : 0, hy, fx, fy - 2, 2.4 + big * .5, 2, R); B.rect(fx - 2, fy - 2, 6, 2, R[2]); B.end(); };
  leg(go ? q + PI : -3, F); const a2 = go ? cos(q) * 4 : -2; B.limb(-1, sy + 1, -2 + a2, sy + 6, 2, 1.8, F); B.end(); // tylna noga i ręka
  leg(go ? q : 3, A); B.limb(0, sy + 1, 0, hy, 4.6 + big, 3.8 + big, A); B.rect(-3, hy, 7, 2, S.trim[1]); B.rect(1, hy + 1, 3, 4, S.cloth[1]); B.end();
  headOf(B, S, FX0 - 10, FY0 + floor(sy) + 1 - S.map.map.length); B.end();
  const an = o.cheer ? -1.35 + sin(T * .12) * .12 : go ? -.5 + sin(q) * .25 : -.62 + sin(T * .07) * .04, hx = o.cheer ? 7 : 7 + (go ? sin(q) * 1.5 : 0), Y = o.cheer ? sy - 5 : sy + 5, c = cos(an), s = sin(an); // przednia ręka z bronią
  const l = (p, r, k, t) => B.line(hx + p[0] * c - p[1] * s, Y + p[0] * s + p[1] * c, hx + r[0] * c - r[1] * s, Y + r[0] * s + r[1] * c, k, t); (MINI_ARM[S.kind] || MINI_ARM.vaelis)(l, S); B.end();
  B.limb(2, sy + 1, hx, Y, 2.4 + big * .5, 2, A); B.end();
  x = floor(x); y = floor(y); for (let v = FY0 - 60; v < FY0 + 6; v++) for (let u = FX0 - 40; u < FX0 + 44; u++) { const p = B.px[v * FW + u]; if (p) L.put(x + u - FX0, y + v - FY0, p); }
}
function padlock(L, x, y) { L.rect(x, y + 3, 9, 7, BLACK); L.rect(x + 1, y, 7, 4, BLACK); L.rect(x + 2, y + 1, 5, 1, GOLD[0]); L.rect(x + 2, y + 2, 1, 2, GOLD[1]); L.rect(x + 6, y + 2, 1, 2, GOLD[1]); L.rect(x + 1, y + 4, 7, 5, GOLD[1]); L.rect(x + 1, y + 7, 7, 2, GOLD[2]); L.rect(x + 4, y + 5, 1, 2, BLACK); }
