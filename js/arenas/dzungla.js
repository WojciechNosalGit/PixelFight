'use strict';
// ───────── Arena: Świątynia Węży ─────────
{
  const themes = [
    { // zmierzch w dżungli
      sky: ['#101c2c', '#1c2e3a', '#324440', '#5c5c40', '#94743c', '#c88c40'], star: '#7c8c70', moon: ['#fff4b8', '#fcc458', '#c8702c'], dark: '#e8a040', cloud: '#7c6440',
      far: '#3c5448', far2: '#2c4240', mid: '#1a2e2c', near: '#0e1c1e', edge: '#7c8c54', glow: '#ffc850', glow2: '#a8602c', stone: ['#5c6450', '#424a40', '#2a3230'], leaf: ['#84b44c', '#4c8040', '#2a5434'], water: ['#c8e4d0', '#6ca49c', '#38686c'], floor: ['#3c4840', '#343f3a', '#2b3532', '#212a2a'], seam: '#141c1c', shine: '#667458', fog: '#d0b878', mist: .07, bugs: .1, fire: 'fire'
    },
    { // nocna ulewa
      sky: ['#060c18', '#0a1626', '#0f2234', '#163042', '#1e4050', '#28525c'], star: '#2c5060', moon: ['#c4e4e4', '#84b4bc', '#386470'], dark: '#64949c', cloud: '#244450',
      far: '#1e3e48', far2: '#173038', mid: '#10232a', near: '#0a161c', edge: '#4c7c80', glow: '#58f0c8', glow2: '#207068', stone: ['#3c505a', '#2a3a44', '#1a262e'], leaf: ['#48987c', '#2a6858', '#1a4340'], water: ['#d4f4f4', '#74b4c0', '#2c6474'], floor: ['#28404a', '#223640', '#1c2d36', '#15222a'], seam: '#0b151b', shine: '#4c7c88', fog: '#80b0b4', mist: .1, bugs: .02, rain: true, fire: 'soul'
    },
    { // jadowa pełnia
      sky: ['#10081e', '#1c0e30', '#2c1644', '#3e2052', '#4c3058', '#54484e'], star: '#a478c0', moon: ['#f4ffb0', '#b4e040', '#54802c'], dark: '#8cb838', cloud: '#4c3458',
      far: '#40304e', far2: '#302440', mid: '#20182e', near: '#120d1e', edge: '#7c6494', glow: '#c8ff3c', glow2: '#54801c', stone: ['#4c4460', '#383048', '#241e32'], leaf: ['#80a850', '#4c7448', '#2c463a'], water: ['#ecffa0', '#a0d038', '#4c7c24'], floor: ['#3a324c', '#312a42', '#282236', '#1e1a2a'], seam: '#120e1c', shine: '#6c5c84', fog: '#a4d058', mist: .09, bugs: .16, fire: 'venom'
    }
  ];
  const FIRES = [[222, 98], [418, 98]], FALLS = [[96, 74, 15], [432, 66, 17], [-46, 78, 13], [566, 72, 14]]; // misy z ogniem; wodospady (warstwa .42): x, góra, szerokość
  const HANG = [[128, 84, 0], [516, 92, 2], [-70, 86, 1], [704, 88, 3]], EYES = [[34, 124], [168, 134], [268, 128], [352, 136], [392, 120], [486, 132], [-24, 130], [520, 122]]; // żywe węże na pnączach: x, długość, faza; oczy w gęstwinie (.42)

  function build(T) {
    const kit = stageKit(), { R, mk, art } = kit, sky = paintSky(kit, T), c = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, k === 'fire' ? v : Array.isArray(v) ? v.map(q => col(q)) : typeof v === 'string' ? col(v) : v]));
    // liść palmy: łuk z opadającymi piórami
    const frond = (L, x, y, a, l, k, k2) => { let X = x, Y = y, q = a; const n = floor(l / 3); for (let i = 0; i < n; i++) { const X2 = X + cos(q) * 3, Y2 = Y + sin(q) * 3, w = sin((i + 1) / (n + 1) * PI) * l * .3 + 1; L.line(X, Y, X2, Y2, k2 || k, 2); L.line(X2, Y2, X2 + cos(q) * 2 - 1, Y2 + w, k); L.line(X2, Y2, X2 + cos(q) * 4, Y2 + w * .7, k); X = X2; Y = Y2; q += (q > -PI / 2 && q < PI ? 1 : -1) * .9 / n * (cos(q) >= 0 ? 1 : -1) * (cos(a) >= 0 ? 1 : 1); } };
    const palm = (L, x, y, h, lean, l, k, k2) => { for (let i = 0; i < h; i++) { const u = i / h; L.rect(x + lean * u * u - 1, y - i, i % 5 ? 3 : 4, 1, k); } for (const a of [-2.9, -2.4, -1.9, -1.25, -.75, -.25]) frond(L, x + lean, y - h, a, l * R(.8, 1.1), k, k2); };
    // pnącze ze zwisem i listkami
    const vine = (L, x0, y0, x1, y1, sag, k, k2) => { const n = max(8, floor(hypot(x1 - x0, y1 - y0) / 3)); for (let i = 0; i <= n; i++) { const t = i / n, X = lerp(x0, x1, t), Y = lerp(y0, y1, t) + sin(t * PI) * sag; L.rect(X, Y, 2, 2, k); if (R() < .4) L.rect(X + R(-3, 3), Y + R(1, 4), 2, 2, k2); } };
    const bush = (L, x, y, r, k, k2) => { for (let i = 0; i < 7; i++) { const a = -PI + i / 6 * PI, l = r * R(.7, 1.15), X = x + cos(a) * l, Y = y + sin(a) * l * .8; L.poly([[x - 3, y], [x + cos(a - .2) * l * .6, y + sin(a - .2) * l * .5], [X, Y], [x + cos(a + .2) * l * .6, y + sin(a + .2) * l * .5], [x + 3, y]], i & 1 ? k : k2); L.line(x, y, X, Y, k); } };

    // tarcza za smugami chmur
    const mo = mk(.1); art(mo, L => {
      const { x, y, r } = ECL, m = c.moon; for (let i = 0; i < 5; i++) L.disc(x, y, r + 24 - i * 5, m[2], 1.4 + i * 1.5); L.disc(x, y, r, m[1]); L.disc(x - 2, y - 3, r - 5, m[0], 11); L.disc(x - 3, y - 5, r - 12, m[0]); for (const [a, b, q] of [[12, 10, 7], [-13, 12, 5], [16, -12, 5], [0, 22, 4]]) L.disc(x + a, y + b, q, c.dark, 8);
      for (let i = 0; i < 9; i++) { const Y = y - 4 + i * 6 + R(3), w = R(30, 90), X = x + R(-90, 40); L.rect(X, Y, w, 2, c.cloud, 13); L.rect(X + 8, Y + 2, w * .6, 1, c.cloud); }
    });

    // wzgórza, schodkowa piramida i palmy we mgle
    const far = mk(.2); art(far, L => {
      for (let x = -far.o; x < far.w + 20; x += R(22, 44)) L.disc(x, 146, R(24, 46), c.far, 16, R(18, 40)); for (let x = -far.o; x < far.w; x += R(26, 54)) palm(L, x, 128, R(12, 26), R(-6, 6), 13, c.far);
      const X = 268, k = c.far2; for (let i = 0; i < 7; i++) { const w = 74 - i * 9, y = 142 - i * 11; L.rect(X - w, y, w * 2, 12, k); L.rect(X - w, y, w * 2, 1, c.edge, 7); } L.rect(X - 14, 58, 28, 20, k); L.rect(X - 18, 55, 36, 4, k); L.rect(X - 17, 55, 34, 1, c.edge, 8); L.rect(X - 10, 50, 20, 6, k); L.rect(X - 4, 64, 8, 13, c.glow2); L.rect(X - 2, 66, 4, 11, c.glow); for (let y = 78; y < 152; y += 3) L.rect(X - 7, y, 14, 1, c.edge, 5); for (const s of [-1, 1]) L.line(X + s * 8, 78, X + s * 9, 152, c.far);
      for (let x = -far.o; x < far.w + 20; x += R(18, 38)) L.disc(x, 156, R(16, 34), k, 16, R(10, 20)); for (let x = -far.o; x < far.w; x += R(34, 70)) palm(L, x, 146, R(16, 34), R(-8, 8), 16, k); L.rect(-far.o, 150, far.w + far.o, 66, k); for (let i = 0; i < 7; i++) L.rect(-far.o, 124 + i * 4, far.w + far.o, 1, c.fog, 1.5 + i * .5);
    });

    // skały z wodospadami, ruiny z bramą i olbrzymie drzewa
    const mid = mk(.42); art(mid, L => {
      const k = c.mid, N = c.near, a = -mid.o; for (const [x, y, w] of FALLS) { L.poly([[x - 44, 158], [x - 36, y + 26], [x - 18, y - 4], [x - w / 2, y], [x + w / 2, y], [x + 20, y - 7], [x + 36, y + 20], [x + 46, 158]], k); L.rect(x - w / 2, y, w, 156 - y, c.water[2]); L.line(x - 18, y - 4, x - 35, y + 26, c.edge, 1, 0, 8); for (let i = 0; i < 9; i++) { const s = i & 1 ? 1 : -1; bush(L, x + s * R(w / 2 + 3, 34), y + R(4, 70), R(6, 11), k, c.leaf[2]); } }
      const gate = x => { for (const s of [-1, 1]) { L.rect(x + s * 22 - 6, 96, 12, 60, k); L.rect(x + s * 22 - 8, 94, 16, 4, k); L.rect(x + s * 22 - 8, 94, 16, 1, c.edge, 9); } L.rect(x - 34, 84, 68, 10, k); L.rect(x - 34, 84, 68, 1, c.edge, 9); L.poly([[x - 16, 85], [x, 72], [x + 16, 85]], k); L.rect(x - 2, 78, 4, 4, c.glow2); for (let i = 0; i < 6; i++) vine(L, x + R(-32, 32), 92, x + R(-32, 32), R(100, 122), 0, c.leaf[2], c.leaf[2]); }; gate(196); gate(338); gate(-120); gate(500);
      const tree = (x, s) => { L.poly([[x - 20, 158], [x - 10, 134], [x - 8, 90], [x - 12, 30], [x + 10, 30], [x + 8, 92], [x + 11, 134], [x + 22, 158]], N); for (const u of [-1, 1]) { L.line(x + u * 8, 136, x + u * 32, 158, N, 5); L.line(x, 70, x + u * 34, 40, N, 5); } for (let i = 0; i < 13; i++) L.disc(x + R(-46, 46), R(14, 48), R(12, 24), N, 16, R(6, 12)); for (let i = 0; i < 22; i++) L.disc(x + R(-50, 50), R(20, 56), R(3, 7), c.leaf[2], 12, R(2, 3)); for (let i = 0; i < 5; i++) vine(L, x + R(-44, 44), 50, x + R(-44, 44), R(74, 112), 0, N, c.leaf[2]); }; tree(22, 1); tree(262, -1); tree(416, 1); tree(-92, 1); tree(556, 1);
      for (let x = a; x < mid.w; x += R(9, 20)) bush(L, x, 156, R(9, 21), k, N); L.rect(a, 151, mid.w + mid.o, 65, N); for (let i = 0; i < 6; i++) L.rect(a, 134 + i * 3, mid.w + mid.o, 1, c.fog, 1 + i * .35);
    });

    // posąg kobry, kolumny z kamiennymi wężami, pnącza i omszała posadzka
    const fl = mk(1), F = c.floor; art(fl, L => {
      const [s0, s1, s2] = c.stone, N = c.near, [g0, g1, g2] = c.leaf, a = -EDGE, w = SW + 2 * EDGE;
      // posąg: cokół, zwoje, rozłożony kaptur i łeb z przodu
      const X = 320, V = v => 142 - (142 - v) * .74, sy = (A, k, d) => { L.poly([...A.map(([u, v]) => [X + u * 1.12, V(v)]), ...A.slice().reverse().map(([u, v]) => [X - u * 1.12, V(v)])], k, d); };
      sy([[0, 52], [15, 56], [31, 68], [41, 86], [38, 106], [25, 124], [17, 142], [0, 142]], N); sy([[0, 54], [14, 58], [29, 70], [38, 87], [35, 105], [22, 123], [15, 140], [0, 140]], s1); sy([[20, 66], [29, 71], [37, 87], [34, 104], [24, 119], [29, 100], [28, 82]], s2); for (const s of [-1, 1]) { L.line(X + s * 16, V(58), X + s * 32, V(70), c.edge); L.line(X + s * 32, V(70), X + s * 42, V(87), c.edge); L.ring(X + s * 28, V(94), 6, s2, 7, 0, 0, 2); L.disc(X + s * 28, V(94), 2, c.glow2); }
      sy([[0, 78], [13, 82], [16, 96], [12, 118], [10, 140], [0, 140]], s2); for (let y = 104; y < 140; y += 5) { const q = 15 - max(0, y - 112) * .14; L.rect(X - q, y, q * 2, 3, s0, 13); L.rect(X - q, y + 3, q * 2, 1, N); }
      sy([[0, 56], [10, 58], [17, 66], [16, 76], [10, 86], [5, 90], [0, 91]], N); sy([[0, 57], [9, 59], [15, 66], [14, 75], [9, 84], [0, 88]], s0); sy([[0, 72], [5, 76], [9, 84], [0, 88]], s1); for (const s of [-1, 1]) { L.poly([[X + s * 4, 90], [X + s * 14, 85], [X + s * 13, 92], [X + s * 6, 94]], N); L.set(X + s * 2, 97, N); L.poly([[X + s * 4, 101], [X + s * 8, 100], [X + s * 6, 109]], c.edge); L.line(X + s * 3, 87, X + s * 15, 83, N, 2); L.line(X + s * 2, 80, X + s * 10, 81, c.edge); } L.line(X - 9, 99, X, 103, N); L.line(X, 103, X + 9, 99, N);
      for (const [y, q, h] of [[142, 34, 7], [149, 44, 8]]) { L.disc(X, y, q + 1, N, 16, h + 1); L.disc(X, y, q, s1, 16, h); L.disc(X, y - 2, q - 3, s0, 9, h - 3); for (let i = -q + 4; i < q - 3; i += 7) L.line(X + i, y - 2, X + i + 3, y + h - 3, s2); } L.rect(X - 56, 152, 112, 7, s2); L.rect(X - 56, 152, 112, 1, c.edge); for (const [x, y] of [[-38, 106], [32, 90], [12, 134], [-22, 84], [40, 146], [-44, 146]]) { L.disc(X + x, y, 5, g1, 12, 2.4); L.rect(X + x - 2, y, 2, R(4, 12), g2); } // mech na posągu
      // kolumny owinięte wężem
      const pillar = (x, s) => { L.rect(x - 13, 0, 26, 158, s1); L.rect(x - 13, 0, 3, 158, s0); L.rect(x + 6, 0, 7, 158, s2); for (let y = 12; y < 150; y += 17) L.rect(x - 13, y, 26, 1, s2); for (const [y, q] of [[26, 18], [146, 19]]) { L.rect(x - q, y, q * 2, 9, s1); L.rect(x - q, y, q * 2, 1, c.edge); L.rect(x - q, y + 8, q * 2, 1, N); }
        for (let j = -1; j < 4; j++) for (const pass of [0, 1]) for (let i = 0; i <= 60; i++) { const u = i / 60, X = x + s * (u * 2 - 1) * 16, y = 138 - j * 23 - u * 13 - sin(u * PI) * -3; if (y > 150) continue; if (pass) { L.disc(X, y, 3.6, floor(i / 7) % 3 ? g1 : g2); L.set(X, y - 3, g0); L.set(X, y + 2, N); } else L.disc(X, y, 4.8, N); } const hx = x + s * 17, hy = 57; L.poly([[hx - s * 5, hy + 6], [hx - s * 6, hy - 4], [hx + s * 3, hy - 6], [hx + s * 12, hy], [hx + s * 11, hy + 3], [hx + s * 2, hy + 6]], N); L.poly([[hx - s * 4, hy + 4], [hx - s * 5, hy - 3], [hx + s * 3, hy - 4], [hx + s * 10, hy], [hx + s * 2, hy + 4]], g1); L.rect(hx + s * 2, hy - 2, 2, 2, c.glow);
        for (let i = 0; i < 5; i++) vine(L, x + R(-15, 15), 34, x + R(-17, 17), R(56, 104), 0, g2, g1); bush(L, x - 14, 158, 13, g2, N); bush(L, x + 15, 158, 11, g2, N); }; pillar(70, 1); pillar(570, -1); pillar(-130, 1); pillar(770, -1);
      vine(L, 84, 30, 236, 8, 30, g2, g1); vine(L, 404, 8, 556, 30, 30, g2, g1); vine(L, 60, 24, -116, 30, 34, g2, g1); vine(L, 580, 24, 756, 30, 34, g2, g1);
      for (let x = a; x < SW + EDGE; x += R(12, 26)) { const l = R(16, 30); frond(L, x, R(-8, 4), R() < .5 ? R(.2, .7) : PI - R(.2, .7), l, N, N); } // liście zwisające z góry
      for (const [x, y] of FIRES) { L.rect(x - 4, y + 8, 8, 148 - y, s2); L.rect(x - 4, y + 8, 2, 148 - y, s0); for (let v = y + 14; v < 148; v += 9) L.line(x - 4, v, x + 4, v + 4, g2, 2); L.poly([[x - 12, y], [x + 12, y], [x + 7, y + 9], [x - 7, y + 9]], N); L.rect(x - 13, y - 1, 26, 2, c.edge); L.rect(x - 9, 150, 18, 8, s2); L.rect(x - 9, 150, 18, 1, c.edge); }
      for (let x = a; x < SW + EDGE; x += R(14, 30)) if (abs(x - X) > 62) { if (R() < .4) { const q = R(9, 18), h = R(7, 15); L.rect(x, 157 - h, q, h, R() < .5 ? s1 : s2); L.rect(x, 157 - h, q, 1, c.edge); L.rect(x + 1, 158 - h, q * .5, 2, g1, 11); } else bush(L, x, 159, R(9, 16), g2, R() < .5 ? g1 : N); }
      L.rect(a, 156, w, 61, F[0]); L.rect(a, 156, w, 1, c.edge); L.rect(a, 157, w, 4, N); const rows = [161, 169, 179, 191, 204, 217]; for (let k = 0; k < 5; k++) { // wielkie płyty, na części wyryty wąż
        const y = rows[k], h = rows[k + 1] - y; L.rect(a, y, w, h, c.seam); for (let x = a - R(30); x < SW + EDGE;) { const q = R(46, 92) * (1 + k * .16); L.rect(x + 1, y + 1, q - 2, h - 1, F[min(3, k - (R() < .3 ? 1 : 0) < 0 ? 0 : k - (R() < .3 ? 1 : 0))]); L.rect(x + 2, y + 1, q - 4, 1, c.shine, 8); if (R() < .26 && h > 8) for (let i = 4; i < q - 6; i++) L.rect(x + i, y + h / 2 + sin(i * .42) * h * .2, 1, 2, c.seam, 13); if (R() < .3) L.disc(x + R(q), y + h - 1, R(5, 12), g2, 13, R(1.5, 3)); if (R() < .2) L.disc(x + R(q), y + h - 1, R(3, 7), g1, 11, R(1, 2)); x += q; } }
      for (const [x, q, k, d] of [[320, 30, s0, 5], [222, 6, c.glow2, 8], [418, 6, c.glow2, 8], [70, 12, s0, 5], [570, 12, s0, 5], [-130, 12, s0, 5], [770, 12, s0, 5]]) for (let y = 163; y < 206; y++) L.rect(x - q + sin(y * 1.1) * 2, y, q * 2, 1, k, d * (1 - (y - 163) / 43)); // wilgotny kamień odbija światło
      for (let i = 0; i < 70; i++) { const x = R(a, SW + EDGE), y = R() < .6 ? 162 : R(168, 214); for (let j = -1; j <= 1; j++) L.line(x + j, y, x + j * 2.4, y - R(2, 6), j ? g2 : g1); }
      if (T.rain) for (let i = 0; i < 16; i++) { const x = R(a, SW + EDGE), y = R(170, 212), q = R(12, 34); L.disc(x, y, q, c.water[2], 9, q * .13); L.line(x - q * .5, y - 1, x + q * .3, y - 1, c.water[1], 1, 0, 9); } // kałuże
    });
    const fg = mk(1.35); fg.r(-fg.o, 0, 9, H, '#08070f'); fg.r(fg.w - 9, 0, 9, H, '#08070f');
    return { T, layers: [sky, mo, far, mid, fl], fg };
  }
  const LEAF = ramp('#d8e070', '#8cac3c', '#4c7430', '#2c4c28', '#1a2c1e');
  function tick(T, dt) {
    for (const [x, y] of FIRES) if (chance(.55 * dt)) Fx.add({ k: 'fire', back: 1, x: x + rnd(-7, 7), y: y + rnd(-1, 2), vx: rnd(-.15, .15), vy: rnd(-.95, -.4), life: rnd(14, 28), s: rnd(1.6, 3.6), c: EN[T.fire] });
    if (chance(T.bugs * dt)) Fx.add({ k: 'px', back: chance(.75), x: Cam.ox + rnd(W), y: rnd(90, 200), vx: rnd(-.35, .35), vy: rnd(-.25, .12), life: rnd(90, 200), s: chance(.3) ? 2 : 1, c: EN[T.fire], col: col(T.glow) }); // świetliki
    if (!T.rain && chance(.05 * dt)) Fx.add({ k: 'petal', back: chance(.7), x: Cam.ox + rnd(-20, W + 40), y: -6, vx: rnd(-.5, .1), vy: rnd(.3, .7), life: 300, s: irnd(0, 3), c: LEAF });
    if (T.rain && chance(.0035 * dt)) Game.flash('#a8e8e0', .22); // daleka błyskawica
  }
  // wodospady, oczy posągu i w gęstwinie, węże na pnączach, deszcz i mgła
  function live(x, camx, T) {
    const t = Game.time, o = floor(camx * .42), r = (X, Y, w, h) => x.fillRect(floor(X), floor(Y), w, h), c = T.water;
    for (const [X, Y, w] of FALLS) { const sx = X - o - (w >> 1); if (sx < -24 || sx > W + 24) continue; for (let i = 0; i < w; i += 2) { const s = i * 31 % 17, v = .9 + s % 3 * .25; for (let k = 0; k < 3; k++) { const y = Y + (t * v + s * 5 + k * 27) % (150 - Y); x.fillStyle = c[k ? 1 : 0]; x.globalAlpha = k ? .7 : .85; r(sx + i, y, 1, min(7 + s % 9, floor(150 - y))); } } x.globalAlpha = .5; x.fillStyle = c[0]; for (let i = 0; i < 5; i++) r(sx - 3 + (i * 7 + t * .3) % (w + 4), 148 + sin(t * .2 + i) * 2, 3, 1); x.globalAlpha = 1; }
    x.fillStyle = T.glow; EYES.forEach(([X, Y], i) => { const sx = X - o, q = (t + i * 97) % 340; if (sx < -6 || sx > W + 6 || q > 230 || (q > 110 && q < 117)) return; r(sx - 3, Y, 2, 1); r(sx + 2, Y, 2, 1); });
    { const X = 320 - camx, p = .6 + .4 * sin(t * .035); if (X > -30 && X < W + 30) for (const s of [-1, 1]) { x.globalAlpha = p * .28; r(X + s * 9 - 6, 84, 12, 9); x.globalAlpha = p; r(X + s * 9 - 3, 88, 6, 4); x.globalAlpha = 1; x.fillStyle = '#0a0c10'; r(X + s * 9 - .5, 87, 1, 6); x.fillStyle = T.glow; } }
    HANG.forEach(([X, l, f], i) => { const sx = X - camx; if (sx < -24 || sx > W + 24) return; const b = i & 1 ? -1 : 1, U = v => sx + sin(t * .022 + f + v * .045) * 6 * v / l + sin(v * .16 + t * .05) * 1.6; for (let v = 0; v < l; v += 1) { const w = v > l - 9 ? 3 : 4; x.fillStyle = T.near; r(U(v) - 1, 12 + v, w + 2, 1); x.fillStyle = T.leaf[floor(v / 5) % 3 ? 1 : 0]; r(U(v), 12 + v, w, 1); } const hx = U(l), y = 12 + l; x.fillStyle = T.near; r(hx - 3, y - 1, 9, 7); x.fillStyle = T.leaf[0]; r(hx - 2, y, 7, 5); r(hx + (b > 0 ? 4 : -4), y + 1, 3, 3); x.fillStyle = T.glow; r(hx + (b > 0 ? 3 : -1), y + 1, 1, 2); if (floor(t / 9 + i * 5) % 7 < 2) { x.fillStyle = '#ff4a5a'; r(hx + (b > 0 ? 7 : -8), y + 3, 4, 1); } });
    if (T.rain) { x.fillStyle = c[1]; for (let i = 0; i < 70; i++) { const v = 6 + i % 4, Y = (t * v + i * 53) % 236 - 16, X = (i * 89 + W * 4 - Y * .22 - camx * .9) % (W + 20) - 10; x.globalAlpha = .22 + i % 3 * .1; r(X, Y, 1, 7 + i % 5); } for (let i = 0; i < 12; i++) { const q = (t + i * 13) % 26; if (q > 9) continue; x.globalAlpha = .4; const n = floor((t + i * 13) / 26), X = (i * 71 + n * 137) % W, Y = 166 + (i * 29 + n * 17) % 44; r(X - q * .5, Y, 1 + q, 1); } x.globalAlpha = 1; }
    x.fillStyle = T.fog; for (let i = 0; i < 13; i++) { const w = 90 + i * 47 % 110, X = W + 60 - (t * (.12 + i % 4 * .06) + i * 83 + camx * .85) % (W + 280), Y = 132 + i * 29 % 30; x.globalAlpha = T.mist * (.5 + i % 3 * .3); r(X, Y, w, 3); r(X + 14, Y - 2, w - 36, 2); r(X + 24, Y + 3, w - 52, 2); } x.globalAlpha = 1;
  }
  ARENAS.push({ name: 'ŚWIĄTYNIA WĘŻY', short: 'DŻUNGLA', music: 'dzungla', themes, build, tick, live });
}
