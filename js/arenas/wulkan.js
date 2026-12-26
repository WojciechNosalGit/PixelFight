'use strict';
// ───────── Arena: Serce Wulkanu ─────────
{
  const themes = [
    { // żar
      sky: ['#100a14', '#1c0e18', '#30141c', '#4a1c1e', '#682820', '#843a24'], star: '#7c3428', corona: ['#ffcc70', '#f07028', '#7c2820'], disc: '#0e0810', smoke: '#241620',
      far: '#40202a', far2: '#2e1822', mid: '#201420', near: '#130d16', edge: '#5c3844', rock: ['#3e2c38', '#2c202c', '#1e1620'], lava: ['#ffe084', '#ff9430', '#e04a1c', '#84241c'], floor: ['#2c222c', '#261d28', '#201822', '#1a141c'], seam: '#100b12', shine: '#46343e', crack: 6
    },
    { // popiół i dym
      sky: ['#121116', '#1a181e', '#252128', '#322a30', '#403234', '#4e3a36'], star: '#584844', corona: ['#d8a080', '#985040', '#4c3034'], disc: '#0e0d12', smoke: '#2c282e',
      far: '#383036', far2: '#28242a', mid: '#1d1a20', near: '#121014', edge: '#544a50', rock: ['#3a343a', '#2a262c', '#1c1a1e'], lava: ['#f0a860', '#c05c2c', '#8c3420', '#50221e'], floor: ['#2a262a', '#242125', '#1e1b20', '#18161a'], seam: '#0e0c10', shine: '#423c42', crack: 3, ash: true
    },
    { // erupcja
      sky: ['#160609', '#280a0c', '#44100e', '#6a1a12', '#962e14', '#be4c1c'], star: '#c04420', corona: ['#fff0a0', '#ff9030', '#b8341c'], disc: '#10060a', smoke: '#2c1216',
      far: '#501a1e', far2: '#36121a', mid: '#240e18', near: '#160810', edge: '#74323a', rock: ['#44242e', '#301a24', '#20121a'], lava: ['#fff0a0', '#ffac38', '#f4541c', '#a02418'], floor: ['#321c26', '#2a1822', '#22131c', '#1a0f16'], seam: '#10080d', shine: '#54303a', crack: 9, erupt: true
    }
  ];
  const TOP = [304, 68], FALLS = [[92, 82, 9], [420, 74, 11], [-60, 86, 8], [560, 84, 9]], FIRES = [[250, 88], [390, 80]]; // krater (warstwa .2), lawospady (.42): x, góra, szerokość

  function build(T) {
    const kit = stageKit(), { R, mk, art } = kit, sky = paintSky(kit, T), c = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Array.isArray(v) ? v.map(q => col(q)) : typeof v === 'string' ? col(v) : v]));

    // zaćmienie w dymie
    const ec = mk(.1); art(ec, L => {
      const { x, y, r } = ECL, m = c.corona; for (let i = 0; i < 5; i++) L.disc(x, y, r + 20 - i * 4, m[2], 1.6 + i * 1.6); L.disc(x, y, r + 3, m[2]); L.disc(x, y, r + 1.8, m[1]); L.disc(x + 1, y + 1, r + .6, m[0]); L.disc(x - .5, y - .5, r - .5, c.disc);
      for (let i = 0; i < 9; i++) { const Y = y - 6 + i * 6 + R(4), X = x + R(-90, 60), w = R(26, 60); L.disc(X, Y, w, c.smoke, R(5, 10), R(2, 5)); }
    });

    // stożek wulkanu i poszarpane szczyty
    const far = mk(.2); art(far, L => {
      for (let x = -far.o - 10; x < far.w + 20; x += R(18, 40)) { const h = R(20, 52), w = R(18, 36); L.poly([[x - w, 154], [x - w * .3, 154 - h * .7], [x, 154 - h], [x + w * .24, 154 - h * .62], [x + w, 154]], c.far2); }
      const [x, y] = TOP; for (let i = 0; i < 16; i++) { const k = i / 15; L.disc(x + 8 + k * 60 + R(-6, 6), y - 6 - k * 66, 9 + k * 24, c.smoke, 14 - k * 6, 7 + k * 13); } // słup dymu
      for (let i = 0; i < 4; i++) L.disc(x, y - 1, 34 - i * 6, c.lava[2], 1.5 + i * 1.6, 19 - i * 4); L.poly([[x - 110, 154], [x - 52, 112], [x - 26, 76], [x - 15, y], [x + 14, y + 1], [x + 27, 80], [x + 56, 116], [x + 116, 154]], c.far); L.poly([[x + 14, y + 1], [x + 27, 80], [x + 56, 116], [x + 116, 154], [x + 40, 154], [x + 16, 110], [x + 6, 80]], c.far2, 9);
      L.poly([[x - 15, y], [x + 14, y + 1], [x + 9, y + 5], [x - 10, y + 5]], c.lava[1]); L.rect(x - 11, y, 22, 2, c.lava[0]);
      const run = (X, Y, d, n) => { for (let i = 0; i < n; i++) { const X2 = X + d * R(1, 5) + R(-3, 3), Y2 = Y + R(5, 10); L.line(X, Y, X2, Y2, c.lava[i < 2 ? 1 : i < n * .6 ? 2 : 3], i < 3 ? 3 : 2); X = X2; Y = Y2; } }; run(x - 8, y + 4, -1.2, 9); run(x + 2, y + 4, .1, 8); run(x + 9, y + 4, 1.3, 8);
      L.rect(-far.o, 150, far.w + far.o, 66, c.far2);
    });

    // ruiny kuźni, skały z lawospadami i rzeka lawy
    const mid = mk(.42); art(mid, L => {
      const k = c.mid, N = c.near; for (const [x, y, w] of FALLS) { L.poly([[x - 46, 156], [x - 32, y + 22], [x - 14, y - 6], [x - w / 2, y + 1], [x + w / 2, y + 1], [x + 16, y - 9], [x + 30, y + 16], [x + 48, 156]], k); L.line(x - 14, y - 6, x - 30, y + 22, c.edge, 1, 0, 8); L.rect(x - w / 2, y, w, 156 - y, c.lava[3]); }
      const chimney = (x, w, h) => { L.poly([[x - w / 2 - 2, 156], [x - w / 2, 156 - h], [x + w / 2, 156 - h], [x + w / 2 + 2, 156]], k); L.rect(x - w / 2 - 2, 154 - h, w + 4, 4, k); for (let y = 164 - h; y < 146; y += 9) if (R() < .6) L.rect(x - 1, y, 3, 4, c.lava[2]); }; chimney(180, 15, 74); chimney(204, 11, 54); chimney(334, 13, 62); chimney(8, 14, 66); chimney(492, 14, 70); chimney(-116, 13, 60);
      for (const x of [226, 262, 298]) { L.rect(x - 4, 104, 8, 52, k); L.ring(x + 18, 118, 15, k, 14, 0, 0, 4); } L.rect(222, 100, 84, 6, k); L.poly([[300, 104], [312, 98], [308, 108]], k);
      const gear = (x, y, r) => { for (let i = 0; i < 10; i++) { const q = i / 10 * TAU; L.disc(x + cos(q) * r, y + sin(q) * r, 3.4, k); } L.ring(x, y, r - 1, k, r - 1, 0, 0, 4); L.ring(x, y, r - 3, k, r - 3, 0, 0, 3); L.line(x - r, y, x + r, y, k, 3); L.line(x, y - r, x, y + r, k, 3); L.disc(x, y, 4, k); }; gear(154, 128, 17); gear(376, 132, 14); gear(-20, 130, 15);
      L.rect(-mid.o, 146, mid.w + mid.o, 70, N); for (let x = -mid.o; x < mid.w; x += R(14, 34)) L.disc(x, 147, R(8, 18), N, 16, R(3, 6));
      L.rect(-mid.o, 140, mid.w + mid.o, 7, c.lava[2]); L.rect(-mid.o, 141, mid.w + mid.o, 3, c.lava[1], 9); L.rect(-mid.o, 139, mid.w + mid.o, 1, c.lava[3]); for (let i = 0; i < 90; i++) L.rect(R(-mid.o, mid.w), 140 + floor(R(6)), R(4, 14), 1, c.lava[R() < .3 ? 0 : 3], 12);
    });

    // bazaltowe słupy, łańcuchy, skalna krawędź i popękane płyty
    const fl = mk(1), F = c.floor; art(fl, L => {
      const [s0, s1, s2] = c.rock, a = -EDGE, w = SW + 2 * EDGE;
      const chain = (x0, y0, x1, y1, sag) => { for (let i = 0; i <= 46; i++) { const t = i / 46; L.rect(lerp(x0, x1, t), lerp(y0, y1, t) + sin(t * PI) * sag, i % 2 ? 3 : 2, i % 2 ? 1 : 2, c.near); } };
      chain(70, 18, 250, 90, 26); chain(390, 82, 570, 18, 26); chain(-120, 18, 60, 24, 40); chain(760, 18, 580, 24, 40);
      const basalt = (x, top, n) => { for (let i = 0; i < n; i++) { const X = x + (i - n / 2) * 11, t = top + abs(i - (n - 1) / 2) * R(9, 17) + R(8), k = [s1, s0, s2][i % 3]; L.rect(X, t, 11, 158 - t, k); L.rect(X, t, 2, 158 - t, s0, 9); L.rect(X + 9, t, 2, 158 - t, s2); L.poly([[X, t], [X + 3, t - 3], [X + 8, t - 3], [X + 11, t]], c.edge); for (let y = t + R(8, 16); y < 150; y += R(12, 24)) L.rect(X, y, 11, 1, s2); if (R() < .5) { let q = X + 5, y = t + R(20, 40); for (let j = 0; j < 5 && y < 146; j++) { const q2 = q + R(-3, 3), y2 = y + R(4, 8); L.line(q, y, q2, y2, c.lava[j < 2 ? 2 : 3]); q = q2; y = y2; } } } };
      basalt(66, 20, 5); basalt(574, 16, 5); basalt(-130, 22, 5); basalt(770, 22, 5);
      const forge = (x, top) => { L.rect(x - 8, top + 6, 16, 152 - top, s1); L.rect(x - 8, top + 6, 3, 152 - top, s0); L.rect(x + 4, top + 6, 4, 152 - top, s2); for (let y = top + 18; y < 150; y += 16) { L.rect(x - 10, y, 20, 3, c.near); L.rect(x - 10, y, 20, 1, c.edge); } L.poly([[x - 14, top - 4], [x + 14, top - 4], [x + 9, top + 7], [x - 9, top + 7]], c.near); L.rect(x - 15, top - 5, 31, 2, c.edge); L.rect(x - 12, top - 6, 25, 1, c.lava[1]); L.rect(x - 11, 149, 22, 9, s2); L.rect(x - 11, 149, 22, 1, c.edge); }; forge(250, 94); forge(390, 86);
      // kowadło w tle
      L.poly([[304, 128], [342, 128], [342, 133], [330, 137], [328, 146], [336, 150], [308, 150], [316, 146], [314, 137], [296, 131]], c.near); L.rect(304, 127, 38, 1, c.edge);
      for (let x = a; x < SW + EDGE; x += R(10, 24)) { const h = R(4, 12), q = R(12, 26); L.poly([[x - q * .6, 157], [x - q * .4, 150 - h], [x + q * .2, 148 - h], [x + q * .7, 157]], R() < .5 ? s1 : s2); L.line(x - q * .4, 150 - h, x + q * .2, 148 - h, c.edge); }
      L.rect(a, 150, w, 7, s2); L.rect(a, 156, w, 61, F[0]); L.rect(a, 156, w, 1, c.edge); L.rect(a, 157, w, 4, c.near);
      const rows = [161, 170, 181, 195, 217]; for (let k = 0; k < 4; k++) { // nieregularne płyty; w szczelinach żarzy się lawa
        const y = rows[k], y2 = rows[k + 1]; L.rect(a, y, w, y2 - y, F[k]); for (let x = a - R(30); x < SW + EDGE;) { const q = R(30, 66) * (1 + k * .2), d = R(-7, 7), hot = R() * 16 < T.crack; L.line(x, y, x + d, y2, c.seam, 2); if (hot) L.line(x, y + 1, x + d, y2 - 1, c.lava[3]); if (hot && R() < .5) L.line(x + d * .3, y + (y2 - y) * .3, x + d * .7, y + (y2 - y) * .7, c.lava[2]); L.rect(x + 3, y + 1, q - 7, 1, c.shine, 8); if (R() < .35) { const X = x + R(8, q - 6); L.line(X, y + 2, X + R(-8, 8), y2 - 2, c.seam); } x += q; }
        L.rect(a, y, w, 1, c.seam); for (let x = a; x < SW + EDGE; x += R(20, 60)) if (R() * 16 < T.crack) L.rect(x, y, R(8, 26), 1, c.lava[R() < .25 ? 2 : 3]);
      }
      for (let i = 0; i < 200; i++) L.rect(R(a, SW + EDGE), R(160, 216), R(1, 4), 1, R() < .4 ? c.shine : c.seam, 10);
    });
    const fg = mk(1.35); fg.r(-fg.o, 0, 9, H, '#08070f'); fg.r(fg.w - 9, 0, 9, H, '#08070f');
    return { T, layers: [sky, ec, far, mid, fl], fg };
  }
  function tick(T, dt) {
    for (const [x, y] of FIRES) if (chance(.55 * dt)) Fx.add({ k: 'fire', back: 1, x: x + rnd(-8, 8), y: y + rnd(-1, 2), vx: rnd(-.15, .15), vy: rnd(-.9, -.4), life: rnd(14, 28), s: rnd(1.6, 3.8), c: EN.fire });
    if (chance((T.erupt ? .6 : T.ash ? .12 : .32) * dt)) Fx.add({ k: 'ember', back: chance(.7), x: Cam.ox + rnd(-20, W + 20), y: rnd(120, 215), vx: rnd(-.4, .4), vy: rnd(-.9, -.3), life: rnd(100, 230), c: EN.fire });
    if (T.ash && chance(.5 * dt)) Fx.add({ k: 'petal', back: chance(.75), x: Cam.ox + rnd(-20, W + 40), y: -6, vx: rnd(-.35, .1), vy: rnd(.35, .8), life: 280, s: irnd(0, 3), c: EN.dust });
    if (T.erupt && chance(.006 * dt)) { // wybuch w kraterze
      const x = TOP[0] + Cam.ox - floor(Cam.ox * .2), y = TOP[1]; Game.flash('#ff6a20', .16); for (let i = 0; i < 22; i++) Fx.add({ k: i % 3 ? 'spark' : 'fire', back: 1, x: x + rnd(-8, 8), y, vx: rnd(-1.5, 1.5), vy: rnd(-3.4, -1.2), g: .055, floor: 150, life: rnd(40, 80), s: rnd(2, 4), c: EN.fire });
    }
  }
  // płynąca lawa: lawospady i błyski na rzece
  function live(x, camx, T) {
    const o = floor(camx * .42), t = Game.time, c = T.lava, gap = 139;
    for (const [X, Y, w] of FALLS) { const sx = X - o - (w >> 1); if (sx < -20 || sx > W + 20) continue; x.fillStyle = c[2]; x.fillRect(sx, Y, w, gap - Y); for (let i = 0; i < w; i += 2) { const s = i * 31 % 17, l = 9 + s % 7, v = .5 + s % 3 * .16; for (let k = 0; k < 3; k++) { const y = Y + (t * v + s * 5 + k * 22) % (gap - Y); x.fillStyle = c[k ? 1 : 0]; x.fillRect(sx + i, floor(y), 1 + (s & 1), min(l, floor(gap - y))); } } x.fillStyle = c[0]; x.fillRect(sx - 2, gap - 1 + (floor(t / 8) & 1), w + 4, 2); }
  }
  ARENAS.push({ name: 'SERCE WULKANU', short: 'WULKAN', music: 'wulkan', themes, build, tick, live });
}
