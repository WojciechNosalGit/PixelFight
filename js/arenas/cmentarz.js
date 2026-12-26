'use strict';
// ───────── Arena: Cmentarz Dusz ─────────
{
  const themes = [
    { // północ
      sky: ['#0a0c1c', '#10142a', '#182038', '#1e2e44', '#263e4c', '#304e50'], star: '#6c9890', moon: ['#e4f4dc', '#a4c8b0', '#3c7060'], dark: '#14202c', cloud: '#3c5c60',
      far: '#22343f', far2: '#1a2835', mid: '#141d2a', near: '#0d121e', edge: '#46606a', glow: '#5cd894', glow2: '#246850', stone: ['#3a4150', '#2a303f', '#1c2130'], floor: ['#292c3a', '#232632', '#1d1f2b', '#171924'], seam: '#0e101a', shine: '#40485a', moss: '#2c4a42', fog: '#80a8a0', mist: .1, souls: .02
    },
    { // fioletowa mgła
      sky: ['#160c26', '#241238', '#371a4c', '#4c2460', '#64306e', '#7c3e78'], star: '#a870b8', moon: ['#f8dcff', '#d49ce8', '#8440a4'], dark: '#2a1640', cloud: '#8c4c90',
      far: '#4c2a60', far2: '#381f4e', mid: '#24163a', near: '#140d24', edge: '#74508c', glow: '#7cf0a8', glow2: '#2c7060', stone: ['#483a60', '#342946', '#221b32'], floor: ['#33284a', '#2a213e', '#221b33', '#1a1528'], seam: '#100b1a', shine: '#54406c', moss: '#2c5450', fog: '#c484dc', mist: .15, souls: .025
    },
    { // noc dusz
      sky: ['#0c0618', '#160c28', '#1c183a', '#18304a', '#145048', '#1a7454'], star: '#54c890', moon: ['#c0ffcc', '#54dc90', '#187858'], dark: '#0e2a30', cloud: '#2c9068',
      far: '#1a3c40', far2: '#142a36', mid: '#10192a', near: '#0b0d1a', edge: '#3c7068', glow: '#90ffac', glow2: '#1c8458', stone: ['#363852', '#262840', '#191a2c'], floor: ['#26243a', '#201e32', '#1a1829', '#141321'], seam: '#0b0a14', shine: '#3e4260', moss: '#1f5644', fog: '#58d898', mist: .1, souls: .075
    }
  ];
  const FIRES = [[246, 78], [394, 78]], CAGES = [[86, 62, 26], [554, 62, 26], [-94, 62, 26], [734, 62, 26]]; // znicze na słupach bramy; klatki na gałęziach: x, y, długość łańcucha

  function build(T) {
    const kit = stageKit(), { R, mk, art } = kit, sky = paintSky(kit, T), c = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Array.isArray(v) ? v.map(q => col(q)) : typeof v === 'string' ? col(v) : v]));
    // naga gałąź rozchodząca się na coraz cieńsze
    const twig = (L, x, y, a, l, w, k) => { const X = x + cos(a) * l, Y = y + sin(a) * l; L.line(x, y, X, Y, k, max(1, round(w))); if (l > 5) { const n = w > 2 ? 3 : 2; for (let i = 0; i < n; i++) twig(L, X, Y, a + (i - (n - 1) / 2) * R(.5, .95) + R(-.2, .2), l * R(.58, .8), w * .62, k); } };

    // księżyc: cienki sierp jak ostrze kosy, reszta tarczy ledwo widoczna
    const mo = mk(.1); art(mo, L => {
      const { x, y, r } = ECL, m = c.moon; for (let i = 0; i < 5; i++) L.disc(x, y, r + 22 - i * 4, m[2], 1.4 + i * 1.4); L.disc(x, y, r, c.dark); for (const [a, b, q] of [[2, -14, 6], [14, 2, 8], [-2, 12, 5], [18, -14, 4], [8, 20, 4]]) L.disc(x + a, y + b, q, c.far2, 9);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = hypot(i, j), e = hypot(i - 12, j + 5); if (d < r && e > r - 3) L.putD(x + i + mo.o, y + j, e > r + 1 ? m[0] : m[1], e > r - 1 ? 16 : 9); } L.ring(x, y, r - .5, m[1], r - .5, 0, 0, 1, 7);
      for (let i = 0; i < 6; i++) { const Y = y + 18 + i * 5 + R(3), w = R(26, 70), X = x + R(-70, 30); L.line(X, Y, X + w, Y, c.cloud); L.line(X + 6, Y + 1, X + w * .7, Y + 1, c.cloud); }
    });

    // wzgórza, martwy las i zrujnowana katedra
    const far = mk(.2); art(far, L => {
      for (let x = -far.o; x < far.w; x += R(9, 20)) twig(L, x, 146, -PI / 2 + R(-.15, .15), R(10, 17), 2, c.far);
      const k = c.far2, X = 318; L.rect(X - 34, 92, 68, 62, k); L.poly([[X - 38, 93], [X, 68], [X + 38, 93]], k); for (const [s, h] of [[-1, 88], [1, 64]]) { const x = X + s * 42; L.rect(x - 9, 152 - h, 18, h, k); if (s < 0) { L.poly([[x - 11, 153 - h], [x, 122 - h], [x + 11, 153 - h]], k); L.line(x, 112 - h, x, 124 - h, k); L.line(x - 3, 116 - h, x + 3, 116 - h, k); } else L.poly([[x - 9, 153 - h], [x - 9, 144 - h], [x - 3, 150 - h], [x + 2, 141 - h], [x + 6, 149 - h], [x + 9, 153 - h]], k); for (let y = 164 - h; y < 140; y += 18) L.rect(x - 1, y, 3, 8, c.glow2); }
      L.disc(X, 100, 11, c.glow2); L.disc(X, 100, 8, c.glow, 8); for (let i = 0; i < 4; i++) { const a = i / 4 * PI; L.line(X - cos(a) * 11, 100 - sin(a) * 11, X + cos(a) * 11, 100 + sin(a) * 11, k); } L.ring(X, 100, 5, k); for (const s of [-1, 0, 1]) { L.rect(X + s * 19 - 3, 120, 6, 22, c.glow2, s ? 16 : 10); L.disc(X + s * 19, 120, 3, c.glow2, s ? 16 : 10); }
      for (let x = -far.o; x < far.w; x += R(30, 60)) { const r = R(28, 56); L.disc(x, 156, r, k, 16, R(9, 17)); } L.rect(-far.o, 150, far.w + far.o, 66, k); for (let i = 0; i < 7; i++) L.rect(-far.o, 126 + i * 4, far.w + far.o, 1, c.cloud, 2 + i * .5);
    });

    // nagrobki, krzyże i grobowce
    const mid = mk(.42); art(mid, L => {
      const k = c.mid, tomb = (x, y, i) => { const h = R(12, 22), l = R(-2, 2); if (i === 0) { L.poly([[x - 6 + l, y - h], [x + 6 + l, y - h], [x + 6, y + 6], [x - 6, y + 6]], k); L.disc(x + l, y - h, 6, k); L.line(x - 2 + l, y - h + 3, x + 3 + l, y - h + 3, c.edge, 1, 0, 8); } else if (i === 1) { L.line(x, y + 6, x + l, y - h - 7, k, 4); L.line(x - 7 + l, y - h + 1, x + 7 + l, y - h + 1 + l, k, 4); } else if (i === 2) { L.poly([[x - 4, y + 6], [x - 3, y - h - 6], [x, y - h - 12], [x + 3, y - h - 6], [x + 4, y + 6]], k); L.rect(x - 7, y - 2, 14, 8, k); } else { L.line(x, y + 6, x + l, y - h - 5, k, 3); L.ring(x + l, y - h - 2, 5, k, 5, 0, 0, 2); L.line(x - 7 + l, y - h - 2, x + 7 + l, y - h - 2, k, 3); } };
      const crypt = x => { L.rect(x - 22, 112, 44, 44, k); L.poly([[x - 27, 113], [x, 96], [x + 27, 113]], k); L.line(x - 26, 112, x, 96, c.edge, 1, 0, 8); L.rect(x - 24, 113, 48, 1, c.edge, 8); for (const u of [-18, 13]) L.rect(x + u, 116, 5, 34, c.near); L.disc(x, 126, 7, c.glow2); L.rect(x - 7, 126, 14, 24, c.glow2); L.rect(x - 5, 132, 10, 18, c.glow, 4); for (const u of [-4, 0, 4]) L.rect(x + u, 120, 1, 30, k); L.line(x, 84, x, 98, k, 2); L.line(x - 4, 88, x + 4, 88, k, 2); };
      crypt(138); crypt(404); crypt(-60); crypt(540); for (const [x, s] of [[36, 1], [318, -1], [474, 1], [-116, -1]]) twig(L, x, 154, -PI / 2 + s * .12, 26, 5, k);
      for (let x = -mid.o; x < mid.w; x += R(13, 27)) tomb(x, 147, floor(R(4))); for (let x = -mid.o; x < mid.w; x += R(26, 60)) L.disc(x, 153, R(20, 44), k, 16, R(4, 8)); L.rect(-mid.o, 149, mid.w + mid.o, 68, k);
      for (let i = 0; i < 6; i++) L.rect(-mid.o, 131 + i * 3, mid.w + mid.o, 1, c.fog, 1 + i * .35);
    });

    // martwe drzewa, kuta brama, płot i stary bruk
    const fl = mk(1), F = c.floor; art(fl, L => {
      const [s0, s1, s2] = c.stone, N = c.near, a = -EDGE, w = SW + 2 * EDGE;
      const tree = (x, s) => { L.poly([[x - 15, 158], [x - 8, 130], [x - 9, 100], [x - 5 + s * 4, 70], [x + 6 + s * 4, 70], [x + 7, 102], [x + 8, 132], [x + 17, 158]], N); L.line(x - 5, 152, x - 5, 104, c.edge, 1, 6); twig(L, x + s * 4, 74, -PI / 2 - s * .3, 24, 6, N); twig(L, x + s * 5, 82, -PI / 2 + s * 1.05, 34, 6, N); twig(L, x - s * 3, 96, -PI / 2 - s * 1.1, 22, 5, N); L.disc(x + 1, 118, 4, BLACK, 16, 6); L.line(x - 14, 157, x - 26, 160, N, 3); L.line(x + 15, 157, x + 28, 160, N, 3); };
      tree(44, 1); tree(596, -1); tree(-136, 1); tree(776, -1);
      const angel = (x, s) => { const p = (A, k, d) => L.poly(A.map(([u, v]) => [x + u * s, v]), k, d); // zakapturzona postać z kosą
        p([[-15, 158], [-13, 140], [13, 140], [15, 158]], s2); L.rect(x - 14, 139, 28, 2, c.edge); p([[-11, 140], [-9, 108], [-5, 92], [5, 91], [9, 106], [11, 140]], s1); p([[-10, 138], [-8, 110], [-4, 96], [-2, 138]], s0, 10); L.disc(x + s, 89, 7, s1, 16, 8); L.disc(x + s * 3, 90, 4.4, BLACK, 16, 5.4); L.set(x + s * 2, 89, c.glow); L.set(x + s * 5, 89, c.glow); L.line(x + s * 12, 140, x + s * 12, 76, s2, 2); p([[12, 78], [2, 72], [-9, 74], [-17, 82], [-7, 79], [2, 79], [12, 83]], s0); p([[4, 104], [13, 106], [13, 111], [4, 112]], s0); };
      angel(160, 1); angel(480, -1);
      // brama: dwa słupy z czaszkami i ażurowy łuk
      for (const [x, s] of [[246, 1], [394, -1]]) { L.rect(x - 10, 92, 20, 66, s1); L.rect(x - 10, 92, 3, 66, s0); L.rect(x + 5, 92, 5, 66, s2); for (let y = 102; y < 150; y += 12) L.rect(x - 10, y, 20, 1, s2); L.rect(x - 14, 87, 28, 6, s2); L.rect(x - 14, 86, 28, 1, c.edge); L.poly([[x - 8, 81], [x + 8, 81], [x + 4, 87], [x - 4, 87]], N); L.rect(x - 9, 80, 18, 1, c.edge); L.rect(x - 13, 150, 26, 9, s2); L.rect(x - 13, 150, 26, 1, c.edge); Fx.skull(L, x, 116, 1, c.stone.concat(N, N).map((q, i) => i < 3 ? [c.edge, c.edge, s0][i] : BLACK)); }
      for (let i = 0; i <= 128; i++) { const q = i / 128, x = 256 + i, h = sin(q * PI) * 26; L.rect(x, 90 - h, 1, 2, N); L.rect(x, 97 - h * .8, 1, 2, N); if (i % 8 === 4) L.line(x, 90 - h, x, 98 - h * .8, N); if (i % 16 === 8) L.line(x, 90 - h, x, 84 - h, N); } L.ring(320, 60, 7, N, 7, 0, 0, 2); L.line(320, 50, 320, 72, N, 2);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 320 + s * (62 - i * 7), y = 104 - i * 3; L.line(x, y, x - s * 1, 156, N, 2); L.poly([[x - 2, y], [x, y - 6], [x + 3, y]], N); if (i < 3) L.ring(x - s * 3, 126, 3, N); } // uchylone skrzydła
      for (let x = a; x < SW + EDGE; x += 9) { if (x > 236 && x < 404) continue; const b = R(-2, 2); L.line(x, 156, x + b, 127, N, 2); L.poly([[x - 2 + b, 128], [x + b, 121], [x + 3 + b, 128]], N); L.set(x + b, 123, c.edge); } for (const [x, q] of [[a, 436], [404, 436]]) for (const y of [131, 148]) { L.rect(x, y, q, 2, N); L.rect(x, y, q, 1, c.edge, 6); }
      L.rect(a, 156, w, 61, F[0]); L.rect(a, 155, w, 1, c.edge); L.rect(a, 156, w, 5, N); L.rect(a, 162, w, 1, c.shine, 10);
      const rows = [162, 168, 175, 183, 192, 203, 217]; for (let k = 0; k < 6; k++) { // bruk z mchem w szczelinach
        const y = rows[k], h = rows[k + 1] - y; L.rect(a, y, w, h, c.seam); for (let x = a - R(12); x < SW + EDGE;) { const q = R(12, 25) * (1 + k * .16), f = F[min(3, (k >> 1) + (R() < .3 ? 1 : 0))]; L.rect(x + 1, y + 1, q - 2, h - 1, f); L.rect(x + 2, y + 1, q - 4, 1, c.shine, 7); L.set(x + 1, y + 1, c.seam); L.set(x + q - 2, y + 1, c.seam); if (R() < .2) L.rect(x + R(q * .5), y + h - 2, R(4, 10), 2, c.moss, 11); x += q; }
      }
      for (let i = 0; i < 90; i++) { const x = R(a, SW + EDGE), y = R() < .6 ? 161 : R(168, 214), k = R() < .5 ? c.moss : N; for (let j = -1; j <= 1; j++) L.line(x + j, y, x + j * 2, y - R(2, 6), k); } // kępki trawy
      for (let i = 0; i < 8; i++) { const x = R(a, SW + EDGE), y = R(166, 172); L.line(x, y, x + R(6, 10), y + 1, c.edge, 1, 0, 11); L.rect(x - 1, y - 1, 2, 3, c.edge, 11); } // kości
    });
    const fg = mk(1.35); fg.r(-fg.o, 0, 9, H, '#08070f'); fg.r(fg.w - 9, 0, 9, H, '#08070f');
    return { T, layers: [sky, mo, far, mid, fl], fg };
  }
  function tick(T, dt) {
    for (const [x, y] of FIRES) if (chance(.5 * dt)) Fx.add({ k: 'fire', back: 1, x: x + rnd(-4, 4), y: y + rnd(-1, 2), vx: rnd(-.15, .15), vy: rnd(-.9, -.4), life: rnd(14, 28), s: rnd(1.6, 3.4), c: EN.soul });
    if (chance(T.souls * dt)) Fx.add({ k: 'soul', back: 1, x: Cam.ox + rnd(W), y: rnd(146, 166), vx: rnd(-.3, .3), vy: rnd(-.7, -.35), life: rnd(130, 220), s: rnd(1.6, 3), c: EN.soul });
    if (chance(.12 * dt)) Fx.add({ k: 'px', back: chance(.7), x: Cam.ox + rnd(W), y: rnd(110, 205), vx: rnd(-.25, .25), vy: rnd(-.3, -.05), life: rnd(90, 200), s: 1, c: EN.soul, col: col(T.glow) });
  }
  // nietoperze, klatki na gałęziach i płynąca mgła
  function live(x, camx, T) {
    const t = Game.time, r = (X, Y, w, h) => x.fillRect(floor(X), floor(Y), w, h); x.fillStyle = T.near;
    for (let i = 0; i < 6; i++) { const X = (t * (.55 + i * .09) + i * 131) % (W + 80) - 40, Y = 44 + i * 9 + sin(t * .03 + i * 2) * 9, f = floor(t / 6 + i) & 3, u = f === 0 ? -2 : f === 2 ? 1 : 0; r(X - 1, Y, 3, 2); r(X - 4, Y + u, 3, 1); r(X + 2, Y + u, 3, 1); r(X - 6, Y + u * 2, 2, 1); r(X + 5, Y + u * 2, 2, 1); }
    CAGES.forEach(([X, Y, l], i) => { const sx = X - camx; if (sx < -14 || sx > W + 14) return; const a = sin(t * .018 + i * 2) * 4; x.fillStyle = T.near; for (let v = 0; v < l; v += 2) r(sx + a * v / l, Y + v, 1, 2); const q = floor(sx + a), y = Y + l; r(q - 3, y, 7, 2); r(q - 5, y + 2, 11, 1); for (const u of [-5, -2, 2, 5]) r(q + u, y + 2, 1, 14); r(q - 5, y + 9, 11, 1); r(q - 6, y + 16, 13, 2); x.fillStyle = T.glow; const b = floor(t / 10 + i) & 1; r(q - 1, y + 5 - b, 3, 4); r(q, y + 4 - b, 1, 7); });
    x.fillStyle = T.fog; for (let i = 0; i < 14; i++) { const w = 90 + i * 47 % 110, X = W + 60 - (t * (.14 + i % 4 * .07) + i * 83 + camx * .85) % (W + 280), Y = 128 + i * 29 % 32; x.globalAlpha = T.mist * (.5 + i % 3 * .3); r(X, Y, w, 3); r(X + 14, Y - 2, w - 36, 2); r(X + 24, Y + 3, w - 52, 2); } x.globalAlpha = 1;
  }
  ARENAS.push({ name: 'CMENTARZ DUSZ', short: 'CMENTARZ', music: 'cmentarz', themes, build, tick, live });
}
