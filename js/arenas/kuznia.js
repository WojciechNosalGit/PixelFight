'use strict';
// ───────── Arena: Podziemna Kuźnia ─────────
{
  const themes = [
    { // rozpalony piec
      sky: ['#0b1018', '#101924', '#162430', '#1e303a', '#2a3a3e', '#3c4238'], star: '#28505a', moon: ['#f0f4dc', '#b8ccc0', '#54787c'], dark: '#8ca8a4', rim: '#0c121a', beam: '#a8c8c4', beamA: .07,
      far: '#22343f', far2: '#1a2934', mid: '#141f29', near: '#0c141c', edge: '#58707a', lamp: '#ffb040', lamp2: '#985020', hot: ['#fff0b0', '#ffb040', '#e8641c', '#8c3014'], rune: ['#a0fff0', '#38c8b8', '#1c6468'], stone: ['#506070', '#384654', '#26323e'], bronze: ['#e0a858', '#9c6830', '#5c3c24'], floor: ['#34424e', '#2c3843', '#242f39', '#1c252e'], seam: '#10171e', shine: '#5c7280', dust: .12, fire: 'fire', pour: 1
    },
    { // nocna zmiana: piec wygasł, świecą runy i kryształy
      sky: ['#070a1a', '#0b1028', '#101838', '#162248', '#1e2e58', '#2a3c68'], star: '#4868b0', moon: ['#f0f8ff', '#a8ccf4', '#4870ac'], dark: '#7ca4d8', rim: '#080c1c', beam: '#90c0ff', beamA: .11,
      far: '#1c2a54', far2: '#152044', mid: '#101834', near: '#090e22', edge: '#5470b4', lamp: '#60d8ff', lamp2: '#2858a0', hot: ['#d8fcff', '#60d0f8', '#2c7cc8', '#1c3c78'], rune: ['#e0fcff', '#58d0ff', '#2860a8'], stone: ['#465688', '#303c68', '#20294c'], bronze: ['#90a4d0', '#586c9c', '#343f6c'], floor: ['#2a3662', '#232d54', '#1c2546', '#161d38'], seam: '#0b1024', shine: '#5870ac', dust: .08, fire: 'frost', pour: 0
    },
    { // gorączka: wielki wytop
      sky: ['#160810', '#260e18', '#3c1622', '#582228', '#7a342c', '#a04c30'], star: '#a04838', moon: ['#fff4c0', '#ffc460', '#b85828'], dark: '#e89c48', rim: '#14080e', beam: '#ffc070', beamA: .08,
      far: '#4c222c', far2: '#381a26', mid: '#28131e', near: '#170b14', edge: '#945058', lamp: '#ffdc70', lamp2: '#c0501c', hot: ['#ffffe0', '#ffdc60', '#ff8c24', '#b03c14'], rune: ['#fff8c0', '#ffb038', '#a04418'], stone: ['#64404c', '#482c3a', '#301e2a'], bronze: ['#ffc868', '#b87030', '#6c3c20'], floor: ['#442a38', '#3a2430', '#301e2a', '#261722'], seam: '#160c14', shine: '#7c505c', dust: .35, fire: 'fire', pour: 2
    }
  ];
  const FIRES = [[214, 100], [426, 100]], GEARS = [[60, 82, 22, 1], [90, 106, 13, -1.7], [448, 82, 22, -1], [-62, 84, 20, 1], [548, 82, 20, -1]]; // misy; koła zębate (warstwa .42): x, y, promień, obroty
  const PIEC = 334, POUR = [[136, 88], [-14, 88], [508, 88]], HAMMER = [[186, 124], [420, 124]]; // kadzie lejące metal i młoty mechaniczne (.42)
  const RUNES = ['x.x|xxx|.x.|.x.', '.x.|x.x|.x.|x.x', 'xx.|x.x|xx.|x..', 'x..|xx.|x.x|x..', '.x.|.xx|.x.|xx.', 'x.x|.x.|x.x|.x.'].map(s => s.split('|'));
  const BANDS = []; for (const x of [70, 570, -130, 770]) for (let i = 0; i < 4; i++) BANDS.push([x, 40 + i * 26, (i + (x > 100 ? 2 : 0)) % 6]); // runy na filarach

  function build(T) {
    const kit = stageKit(), { R, mk, art } = kit, sky = paintSky(kit, T), c = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, k === 'fire' ? v : Array.isArray(v) ? v.map(q => col(q)) : typeof v === 'string' ? col(v) : v]));

    // szyb w stropie: księżyc widać przez dziurę w górze
    const mo = mk(.1); art(mo, L => {
      const { x, y, r } = ECL, m = c.moon, hole = (q, k, d) => { const P = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, l = q * (1 + .1 * sin(a * 5 + 1) + .06 * sin(a * 9)); P.push([x + cos(a) * l, y + sin(a) * l * .95]); } L.poly(P, k, d); };
      hole(r + 34, c.rim, 9); hole(r + 27, c.rim); hole(r + 19, c.edge); hole(r + 17, c.far2); hole(r + 13, m[2]); L.disc(x, y, r, m[1]); L.disc(x - 2, y - 3, r - 5, m[0], 11); L.disc(x - 3, y - 5, r - 12, m[0]); for (const [a, b, q] of [[13, 9, 7], [-13, 13, 5], [15, -13, 5], [1, 22, 4]]) L.disc(x + a, y + b, q, c.dark, 8);
      for (let i = 0; i < 9; i++) { const a = R(PI * 1.05, PI * 1.95), l = R(10, 24), X = x + cos(a) * (r + 18), Y = y + sin(a) * (r + 16); L.poly([[X - 4, Y - 3], [X + 4, Y - 3], [X + R(-2, 2), Y + l]], c.far2); } // korzenie i sople skalne na brzegu
    });

    // miasto wykute w skale: filary, okna, most i dwaj kamienni królowie
    const far = mk(.2); art(far, L => {
      const a = -far.o, k = c.far, d = c.far2, tw = (x, w, top) => { L.rect(x - w / 2, top, w, 160 - top, k); L.rect(x - w / 2 - 3, top, w + 6, 4, k); L.rect(x - w / 2 - 3, top, w + 6, 1, c.edge, 7); L.rect(x + w / 2 - 3, top + 4, 3, 160, d); for (let y = top + 10; y < 146; y += 9) for (let X = x - w / 2 + 4; X < x + w / 2 - 4; X += 7) if (R() < .5) { L.rect(X, y, 2, 4, R() < .6 ? c.lamp2 : c.lamp); } };
      for (let x = a; x < far.w; x += R(26, 40)) if (abs(x - 218) > 50) tw(x, R(16, 28), R(66, 104));
      for (let x = a - 20; x < far.w + 20; x += R(12, 26)) { const l = R(16, 44), w = R(7, 14); if (abs(x - 200) > 64) L.poly([[x - w, 0], [x + w, 0], [x + 2, l], [x - 1, l + 5]], d); } // strop
      // most na łukach
      L.rect(a, 116, far.w - a, 6, d); L.rect(a, 115, far.w - a, 1, c.edge, 9); for (let x = a; x < far.w; x += 34) { L.rect(x, 122, 7, 40, d); L.ring(x + 20, 136, 14, d, 14, 0, 0, 4); L.rect(x + 2, 109, 3, 7, d); L.rect(x + 2, 108, 3, 2, c.lamp); }
      const king = x => { // król krasnoludów: hełm, broda i dłonie oparte na młocie
        const N = c.far2, F = c.mid, E = c.edge; L.poly([[x - 44, 160], [x - 40, 96], [x - 30, 80], [x + 30, 80], [x + 40, 96], [x + 44, 160]], N); L.line(x - 40, 96, x - 30, 80, E, 2); L.line(x + 40, 96, x + 30, 80, E, 2);
        L.poly([[x - 19, 74], [x - 17, 44], [x - 9, 33], [x, 28], [x + 9, 33], [x + 17, 44], [x + 19, 74]], k); L.poly([[x - 21, 58], [x + 21, 58], [x + 20, 63], [x - 20, 63]], N); L.rect(x - 21, 57, 42, 1, E); L.rect(x - 2, 30, 4, 28, N); L.poly([[x - 3, 60], [x + 3, 60], [x + 4, 74], [x - 4, 74]], N); for (const s of [-1, 1]) { L.poly([[x + s * 18, 52], [x + s * 32, 44], [x + s * 36, 28], [x + s * 28, 40], [x + s * 17, 44]], k); L.line(x + s * 32, 43, x + s * 36, 28, E); L.rect(x + s * 9 - 4, 66, 8, 3, F); L.rect(x + s * 9 - 2, 67, 4, 1, c.lamp); }
        L.poly([[x - 21, 70], [x + 21, 70], [x + 25, 92], [x + 13, 122], [x, 136], [x - 13, 122], [x - 25, 92]], k); L.poly([[x - 9, 78], [x + 9, 78], [x + 6, 82], [x - 6, 82]], F); for (let i = -4; i <= 4; i++) L.line(x + i * 5, 80 + abs(i), x + i * 2.4, 128 - abs(i) * 4, N, abs(i) % 2 ? 1 : 2); for (const s of [-1, 1]) { L.rect(x + s * 13 - 4, 100, 8, 5, c.bronze[2]); L.rect(x + s * 13 - 4, 100, 8, 1, c.bronze[1]); }
        L.rect(x - 3, 126, 6, 34, F); L.rect(x - 14, 122, 28, 11, N); L.rect(x - 14, 122, 28, 1, E); L.rect(x - 16, 124, 4, 8, k); L.rect(x + 12, 124, 4, 8, k); }; king(108); king(394);
      L.rect(a, 150, far.w - a, 66, d);
    });

    // hala: wielki piec, kadzie, koła, młoty i szyny
    const mid = mk(.42); art(mid, L => {
      const k = c.mid, N = c.near, E = c.edge, B = c.bronze, a = -mid.o, X = PIEC, h = c.hot;
      const beamV = x => { L.rect(x - 6, 0, 12, 158, k); L.rect(x - 6, 0, 1, 158, E, 8); for (let y = 10; y < 150; y += 22) { L.rect(x - 8, y, 16, 3, N); L.rect(x - 7, y + 1, 1, 1, B[1]); L.rect(x + 5, y + 1, 1, 1, B[1]); } }; for (const x of [16, 160, 396, 476, -100, 566]) beamV(x);
      L.rect(a, 52, mid.w - a, 7, k); L.rect(a, 52, mid.w - a, 1, E, 8); for (let x = a; x < mid.w; x += 14) { L.line(x, 59, x + 7, 64, k, 2); L.line(x + 7, 64, x + 14, 59, k, 2); }
      // piec
      for (let i = 0; i < 4; i++) L.disc(X, 128, 74 - i * 9, h[3], 1.5 + i * 1.3, 60 - i * 8); L.poly([[X - 58, 158], [X - 54, 110], [X - 40, 84], [X - 21, 74], [X - 17, 44], [X + 17, 44], [X + 21, 74], [X + 40, 84], [X + 54, 110], [X + 58, 158]], N); L.poly([[X - 55, 158], [X - 51, 111], [X - 38, 87], [X - 19, 77], [X - 15, 46], [X + 15, 46], [X + 19, 77], [X + 38, 87], [X + 51, 111], [X + 55, 158]], k);
      for (let y = 88; y < 156; y += 8) for (let x = X - 50 + (y >> 3 & 1) * 6; x < X + 48; x += 12) if (abs(x - X) < 16 + (y - 60) * .5) L.rect(x, y, 10, 1, N); for (const y of [46, 76, 108]) { const q = y === 46 ? 19 : y === 76 ? 22 : 54; L.rect(X - q, y, q * 2, 4, B[2]); L.rect(X - q, y, q * 2, 1, B[1]); for (let i = -q + 3; i < q; i += 9) L.rect(X + i, y + 1, 2, 2, B[0]); }
      const arch = (q, t, C) => { L.disc(X, t, q, C); L.rect(X - q, t, q * 2 + 1, 160 - t, C); }; arch(31, 136, N); arch(29, 136, B[2]); arch(26, 136, h[3]); arch(22, 138, h[2]); arch(16, 143, h[1]); arch(9, 148, h[0]); for (let i = -4; i <= 4; i++) L.rect(X + i * 6 - 1, 112, 2, 46, N); for (const y of [126, 140]) L.rect(X - 26, y, 53, 2, N); // krata
      L.poly([[X - 7, 92], [X + 7, 92], [X + 5, 100], [X, 104], [X - 5, 100]], B[1]); L.rect(X - 8, 90, 16, 3, B[0]); L.rect(X - 1, 98, 2, 8, B[0]); // godło: kowadło
      // kadzie na łańcuchach
      for (const [x, y] of POUR) { for (const s of [-1, 1]) for (let v = 58; v < y - 4; v += 3) L.rect(x + s * 13 - (v / 3 & 1), v, 2 + (v / 3 & 1), 2, N); L.poly([[x - 17, y - 6], [x + 17, y - 6], [x + 12, y + 12], [x - 9, y + 12], [x - 20, y - 1]], N); L.poly([[x - 14, y - 4], [x + 15, y - 4], [x + 10, y + 10], [x - 8, y + 10]], k); L.rect(x - 15, y - 6, 31, 2, B[1]); L.rect(x - 13, y - 7, 27, 1, h[1]); L.rect(x - 13, y + 3, 26, 2, B[2]);
        L.rect(x - 32, 142, 26, 14, N); L.rect(x - 30, 143, 22, 3, h[2]); L.rect(x - 28, 143, 18, 1, h[0]); } // forma
      // podstawy młotów i kowadła
      for (const [x, y] of HAMMER) { for (const s of [-1, 1]) { L.rect(x + s * 17 - 3, 62, 6, 96, N); L.rect(x + s * 17 - 3, 62, 1, 96, E, 8); } L.rect(x - 22, 62, 44, 7, N); L.rect(x - 22, 62, 44, 1, E, 9); L.poly([[x - 13, y + 6], [x + 13, y + 6], [x + 13, y + 11], [x + 6, y + 16], [x + 9, y + 34], [x - 9, y + 34], [x - 6, y + 16], [x - 13, y + 11]], N); L.rect(x - 13, y + 6, 26, 1, E); }
      // sterty rudy, wagoniki i szyny
      for (let x = a; x < mid.w; x += R(20, 40)) { const q = R(10, 20); if (abs(x - X) < 62) continue; L.poly([[x - q, 158], [x - q * .5, 150], [x, 158 - q * .8], [x + q * .6, 151], [x + q, 158]], N); for (let i = 0; i < 4; i++) L.rect(x + R(-q, q) * .6, R(150, 156), 2, 1, c.rune[R() < .4 ? 1 : 2]); }
      L.rect(a, 150, mid.w - a, 66, N); L.rect(a, 150, mid.w - a, 1, E, 9); const cart = x => { L.poly([[x - 15, 135], [x + 15, 135], [x + 11, 148], [x - 11, 148]], N); L.rect(x - 16, 134, 32, 2, B[2]); for (let i = -11; i < 11; i += 5) L.disc(x + i + 2, 134, 3, c.rune[2]); for (let i = -8; i < 11; i += 7) L.rect(x + i, 131, 2, 2, c.rune[1]); for (const s of [-1, 1]) L.disc(x + s * 8, 149, 3, B[2]); }; cart(240); cart(66); cart(-54); cart(536);
    });

    // filary z runami, posadzka z brązowymi wstawkami, łańcuchy i kryształy
    const fl = mk(1), F = c.floor; art(fl, L => {
      const [s0, s1, s2] = c.stone, N = c.near, E = c.edge, B = c.bronze, G = c.rune, a = -EDGE, w = SW + 2 * EDGE;
      for (let x = a - 10; x < SW + EDGE; x += R(14, 30)) { const l = R(8, 26), q = R(7, 14); L.poly([[x - q, 0], [x + q, 0], [x + 3, l * .7], [x, l], [x - 3, l * .6]], N); } // sople skalne
      const chain = (x0, y0, x1, y1, sag) => { const n = floor(hypot(x1 - x0, y1 - y0) / 3.4); for (let i = 0; i <= n; i++) { const t = i / n; L.rect(lerp(x0, x1, t), lerp(y0, y1, t) + sin(t * PI) * sag, i % 2 ? 3 : 2, i % 2 ? 1 : 2, N); } }; chain(84, 14, 214, 92, 22); chain(426, 92, 556, 14, 22); chain(60, 14, -116, 16, 34); chain(580, 14, 756, 16, 34); chain(160, 0, 160, 40, 0); chain(480, 0, 480, 40, 0);
      for (const x of [160, 480]) { L.rect(x - 5, 40, 12, 3, N); L.rect(x - 4, 43, 10, 12, B[2]); L.rect(x - 2, 45, 6, 8, c.hot[1]); L.rect(x, 46, 2, 6, c.hot[0]); L.rect(x - 5, 55, 12, 2, N); for (let i = 0; i < 3; i++) L.disc(x + 1, 49, 22 - i * 6, c.lamp, 1 + i * .6); } // latarnie
      const pillar = x => { L.rect(x - 17, 0, 34, 158, N); L.rect(x - 15, 0, 30, 158, s1); L.poly([[x - 15, 0], [x - 9, 0], [x - 9, 158], [x - 15, 158]], s0); L.rect(x + 8, 0, 7, 158, s2); for (let y = 26; y < 150; y += 26) { L.rect(x - 15, y, 30, 1, N); L.rect(x - 15, y + 1, 30, 1, s0, 8); }
        for (const [y, q, h] of [[18, 22, 9], [139, 22, 8], [147, 26, 11]]) { L.rect(x - q - 1, y - 1, q * 2 + 2, h + 1, N); L.rect(x - q, y, q * 2, h, s1); L.rect(x - q, y, q * 2, 1, E); L.rect(x - q, y + h - 2, q * 2, 2, B[2]); for (let i = -q + 4; i < q - 2; i += 9) L.rect(x + i, y + 3, 2, 2, B[0]); }
        for (let y = 128; y < 138; y += 3) { L.line(x - 15, y + 4, x, y, B[1]); L.line(x, y, x + 15, y + 4, B[1]); } }; pillar(70); pillar(570); pillar(-130); pillar(770); for (const [x, y, i] of BANDS) { L.rect(x - 6, y - 2, 12, 16, s2); L.rect(x - 6, y - 2, 12, 1, N); RUNES[i].forEach((r, v) => { for (let u = 0; u < 3; u++) if (r[u] === 'x') L.rect(x - 4 + u * 3, y + v * 3, 3, 3, G[2]); }); }
      // wielkie kowadło na stopniach w środku tyłu
      const X = 320; L.rect(X - 46, 151, 92, 7, s2); L.rect(X - 46, 151, 92, 1, E); L.rect(X - 36, 145, 72, 6, s1); L.rect(X - 36, 145, 72, 1, E); L.poly([[X - 30, 118], [X + 28, 118], [X + 28, 126], [X + 14, 132], [X + 11, 139], [X + 20, 145], [X - 20, 145], [X - 11, 139], [X - 14, 132], [X - 28, 127], [X - 46, 119]], N); L.poly([[X - 28, 120], [X + 26, 120], [X + 26, 125], [X + 12, 131], [X + 9, 139], [X + 15, 144], [X - 15, 144], [X - 9, 139], [X - 12, 131], [X - 27, 126], [X - 41, 120]], s1); L.rect(X - 44, 118, 72, 2, s0); L.rect(X - 40, 118, 60, 1, E); L.rect(X - 13, 132, 26, 1, s2);
      L.line(X + 18, 117, X + 40, 92, N, 5); L.line(X + 18, 116, X + 40, 91, B[1], 2); L.poly([[X + 4, 104], [X + 14, 98], [X + 27, 112], [X + 17, 119]], N); L.poly([[X + 6, 105], [X + 13, 100], [X + 24, 112], [X + 17, 117]], s0); L.line(X + 6, 105, X + 13, 100, E); // młot oparty o kowadło
      for (const [x, y] of FIRES) { L.rect(x - 3, y + 8, 6, 148 - y, N); L.rect(x - 2, y + 8, 2, 148 - y, B[1]); L.poly([[x - 13, y], [x + 13, y], [x + 7, y + 9], [x - 7, y + 9]], N); L.rect(x - 14, y - 1, 28, 2, B[1]); L.rect(x - 14, y - 1, 28, 1, B[0]); L.poly([[x - 9, 158], [x - 3, 148], [x + 3, 148], [x + 9, 158]], N); L.rect(x - 9, 152, 18, 1, B[1]); }
      // kryształy przy filarach
      const crys = (x, n, q) => { for (let i = 0; i < n; i++) { const l = q * R(.6, 1.2), t = (i - (n - 1) / 2) * .34 + R(-.1, .1), bx = x + (i - n / 2) * 6, tx = bx + sin(t) * l, ty = 158 - cos(t) * l; L.poly([[bx - 4, 158], [tx - 3, ty + 5], [tx, ty], [tx + 3, ty + 5], [bx + 4, 158]], G[2]); L.poly([[bx - 2, 158], [tx - 2, ty + 5], [tx, ty + 1], [tx, ty + 6], [bx, 158]], G[1], 10); L.set(tx, ty, G[0]); L.set(tx - 1, ty + 4, G[0]); } }; crys(116, 5, 22); crys(526, 5, 24); crys(20, 4, 17); crys(618, 4, 18); crys(-76, 5, 22); crys(716, 5, 22);
      for (let x = a; x < SW + EDGE; x += R(12, 26)) if (abs(x - X) > 54) { const q = R(5, 12), h = R(3, 8); L.poly([[x - q, 158], [x - q * .4, 157 - h], [x + q * .3, 156 - h * .8], [x + q, 158]], R() < .5 ? s1 : s2); L.line(x - q * .4, 157 - h, x + q * .3, 156 - h * .8, E); }
      L.rect(a, 156, w, 61, F[0]); L.rect(a, 156, w, 1, E); L.rect(a, 157, w, 4, N); for (let x = a; x < SW + EDGE; x += 16) L.rect(x, 158, 3, 2, B[1]);
      const rows = [161, 169, 179, 191, 204, 217]; for (let k = 0; k < 5; k++) { const y = rows[k], h = rows[k + 1] - y, q = 44 * (1 + k * .16), i0 = floor((a - X) / q) - 1; L.rect(a, y, w, h, c.seam); // równe płyty zbiegające się ku środkowi, co druga z brązową ramką
        for (let i = i0; X + i * q < SW + EDGE; i++) { const x = X + i * q - (k & 1 ? q / 2 : 0), z = (i + k * 2) % 3 === 0; L.rect(x + 1, y + 1, q - 2, h - 1, F[min(3, max(0, k - (R() < .35 ? 1 : 0)))]); L.rect(x + 2, y + 1, q - 4, 1, c.shine, 8); if (z && h > 8) { const m = 4, C = B[2]; L.rect(x + m, y + 3, q - m * 2, 1, C); L.rect(x + m, y + h - 2, q - m * 2, 1, C); L.rect(x + m, y + 3, 1, h - 4, C); L.rect(x + q - m - 1, y + 3, 1, h - 4, C); L.line(x + q / 2 - 5, y + h / 2 + .5, x + q / 2, y + 4, B[1], 1, 0, 10); L.line(x + q / 2, y + 4, x + q / 2 + 5, y + h / 2 + .5, B[1], 1, 0, 10); } if (R() < .22) { let u = x + R(6, q - 6), v = y + 1; for (let j = 0; j < 3; j++) { const u2 = u + R(-7, 7), v2 = v + h / 3; L.line(u, v, u2, v2, c.seam); u = u2; v = v2; } } } }
      for (const [x, q, k, d] of [[320, 40, c.hot[2], 2.6], [214, 9, c.lamp2, 8], [426, 9, c.lamp2, 8], [116, 14, G[2], 7], [526, 14, G[2], 7], [-76, 14, G[2], 7], [716, 14, G[2], 7], [70, 14, s0, 4], [570, 14, s0, 4]]) for (let y = 163; y < 208; y++) L.rect(x - q + sin(y * 1.1) * 2, y, q * 2, 1, k, d * (1 - (y - 163) / 45)); // odblaski
      for (let i = 0; i < 160; i++) L.rect(R(a, SW + EDGE), R(160, 216), R(1, 3), 1, R() < .4 ? c.shine : c.seam, 10);
    });
    const fg = mk(1.35); fg.r(-fg.o, 0, 9, H, '#08070f'); fg.r(fg.w - 9, 0, 9, H, '#08070f');
    return { T, layers: [sky, mo, far, mid, fl], fg };
  }
  // młot mechaniczny: powoli w górę, szybko w dół; oba biją na zmianę
  const BEAT = 150, lift = i => { const q = (Game.time + i * BEAT / 2) % BEAT; return q < 8 ? 0 : q < 118 ? (q - 8) / 110 : q < 138 ? 1 : 1 - pow((q - 138) / 12, 2); };
  function tick(T, dt) {
    for (const [x, y] of FIRES) if (chance(.55 * dt)) Fx.add({ k: 'fire', back: 1, x: x + rnd(-8, 8), y: y + rnd(-1, 2), vx: rnd(-.15, .15), vy: rnd(-.95, -.4), life: rnd(14, 28), s: rnd(1.6, 3.6), c: EN[T.fire] });
    if (chance(T.dust * dt)) Fx.add({ k: 'ember', back: chance(.75), x: Cam.ox + rnd(-20, W + 20), y: rnd(120, 212), vx: rnd(-.3, .3), vy: rnd(-.75, -.25), life: rnd(90, 200), c: EN[T.fire] });
    HAMMER.forEach(([X, Y], i) => { if ((Game.time + i * BEAT / 2) % BEAT) return; const x = X - floor(Cam.ox * .42) + Cam.ox; for (let j = 0; j < 9; j++) Fx.add({ k: 'spark', back: 1, x: x + rnd(-9, 9), y: Y + 4, vx: rnd(-2, 2), vy: rnd(-2, -.5), g: .1, floor: 152, life: rnd(14, 30), s: rnd(1, 2.5), c: EN[T.fire] }); });
  }
  // koła, młoty, lejący się metal, żar pieca, światło z szybu i pulsujące runy
  function live(x, camx, T) {
    const t = Game.time, o = floor(camx * .42), r = (X, Y, w, h) => x.fillRect(floor(X), floor(Y), w, h), h = T.hot;
    { const X = ECL.x - floor(camx * .1); x.fillStyle = T.beam; for (let i = 0; i < 3; i++) { const a = T.beamA * (.8 + .2 * sin(t * .013 + i * 2)), w = 15 - i * 3; x.globalAlpha = a; x.beginPath(); x.moveTo(X - w + i * 9 - 9, 88); x.lineTo(X + w + i * 9 - 9, 88); x.lineTo(X + 34 + i * 46, 157); x.lineTo(X - 46 + i * 34, 157); x.fill(); } x.globalAlpha = .5; for (let i = 0; i < 14; i++) r(X - 24 + (i * 37 + t * .1) % 92, 92 + (i * 23 + t * (.05 + i % 3 * .03)) % 62, 1, 1); x.globalAlpha = 1; }
    for (const [X, Y, q, v] of GEARS) { const sx = X - o; if (sx < -q - 6 || sx > W + q + 6) continue; const a = t * .008 * v; const n = q > 18 ? 12 : 8; x.fillStyle = T.near; for (let i = 0; i < n; i++) { const b = a + i / n * TAU; r(sx + cos(b) * q - 3, Y + sin(b) * q - 3, 6, 6); } x.strokeStyle = T.near; x.lineWidth = 7; x.beginPath(); x.arc(sx, Y, q - 3, 0, TAU); x.stroke(); x.strokeStyle = T.bronze[2]; x.lineWidth = 3; x.beginPath(); x.arc(sx, Y, q - 3, 0, TAU); x.stroke(); x.fillStyle = T.bronze[2]; for (let i = 0; i < 4; i++) { const b = a + i / 4 * TAU; for (let u = 3; u < q - 4; u += 2) r(sx + cos(b) * u - 1, Y + sin(b) * u - 1, 3, 3); } x.fillStyle = T.bronze[1]; r(sx - 3, Y - 3, 6, 6); x.fillStyle = T.near; r(sx - 1, Y - 1, 2, 2); }
    HAMMER.forEach(([X, Y], i) => { const sx = X - o; if (sx < -30 || sx > W + 30) return; const y = floor(Y - 14 - lift(i) * 34), q = (t + i * BEAT / 2) % BEAT; x.fillStyle = T.near; r(sx - 3, 66, 6, y - 66); r(sx - 13, y, 26, 19); x.fillStyle = T.stone[2]; r(sx - 12, y + 1, 24, 14); x.fillStyle = T.stone[1]; r(sx - 12, y + 1, 24, 2); x.fillStyle = T.bronze[1]; r(sx - 12, y + 9, 24, 2); x.fillStyle = h[q < 40 ? 0 : 1]; r(sx - 7, Y + 5, 14, 2); if (q < 7) { x.fillStyle = h[0]; x.globalAlpha = .6 - q * .08; r(sx - 20 - q, Y + 3, 40 + q * 2, 3); x.globalAlpha = 1; } });
    if (T.pour) for (const [X, Y] of POUR) { const sx = X - o - 19; if (sx < -20 || sx > W + 30) continue; const w = T.pour > 1 ? 5 : 3; x.fillStyle = h[2]; r(sx - 1, Y, w + 2, 143 - Y); x.fillStyle = h[1]; r(sx, Y, w, 143 - Y); x.fillStyle = h[0]; for (let k = 0; k < 4; k++) r(sx + k % w, Y + (t * 1.6 + k * 17) % (134 - Y), 1, 9); r(sx - 4, 142 + (floor(t / 6) & 1), w + 8, 1); }
    { const sx = PIEC - o, p = .5 + .3 * sin(t * .05) + .2 * sin(t * .13 + 1); x.fillStyle = h[1]; x.globalAlpha = .1 + .12 * p; r(sx - 26, 116, 53, 42); r(sx - 20, 110, 41, 6); x.fillStyle = h[0]; for (let i = 0; i < 9; i++) { const v = (t * (.35 + i % 3 * .15) + i * 13) % 40; x.globalAlpha = .7 * (1 - v / 40); const u = sx - 23 + i * 5.4; r(u + sin(t * .06 + i) * 1.5, 156 - v, 2, 3); } x.globalAlpha = 1; }
    { const l = Stage.get().layers[4]; x.drawImage(l.cv, -floor(camx) - l.o, 0); } // filary i kowadło stoją przed kołami i piecem
    for (const [X, Y, i] of BANDS) { const sx = X - floor(camx); if (sx < -10 || sx > W + 10) continue; const p = .5 + .5 * sin(t * .03 - Y * .05 + X); x.fillStyle = T.rune[1]; x.globalAlpha = p * .8; RUNES[i].forEach((q, v) => { for (let u = 0; u < 3; u++) if (q[u] === 'x') r(sx - 4 + u * 3, Y + v * 3, 3, 3); }); x.globalAlpha = p * .12; r(sx - 9, Y - 5, 18, 22); x.globalAlpha = 1; }
  }
  ARENAS.push({ name: 'PODZIEMNA KUŹNIA', short: 'KUŹNIA', music: 'kuznia', themes, build, tick, live });
}
