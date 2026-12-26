'use strict';
// ───────── Arena: Świątynia Wiśni ─────────
{
  const themes = [
    { // różowy świt
      sky: ['#221a3e', '#36244e', '#54305c', '#783e66', '#9a526c', '#b26e74'], star: '#b87898', moon: ['#f8d8d0', '#e0aeb0', '#b8688a'], cloud: '#c88088',
      hill: '#6a4468', snow: '#c896a4', hill2: '#4c3258', mid: '#33244a', near: '#1f1834', win: '#ffb870', edge: '#7a5272',
      tree: ['#f0a0bc', '#c86a94', '#8a4274', '#532a58'], gate: ['#a8434a', '#74283a', '#451a30'], floor: ['#40293c', '#372336', '#2d1d2f', '#241828'], seam: '#1a1222', shine: '#5c3c4e'
    },
    { // błękitna noc
      sky: ['#090f24', '#0e1834', '#152546', '#1e3456', '#294664', '#355670'], star: '#6c8cc0', moon: ['#d8e4f8', '#a8bee4', '#4c6cac'], cloud: '#4c6c90',
      hill: '#2c4262', snow: '#86a4c4', hill2: '#1f3050', mid: '#16233e', near: '#0f182c', win: '#ffc86a', edge: '#48628a',
      tree: ['#c0a4dc', '#8c6cb4', '#584488', '#332c5c'], gate: ['#84384e', '#58243e', '#341a32'], floor: ['#28283f', '#222238', '#1c1c30', '#161628'], seam: '#0f101e', shine: '#404464'
    },
    { // czerwony księżyc
      sky: ['#11060e', '#1e0a17', '#340f20', '#501626', '#70222a', '#8e3630'], star: '#a04048', moon: ['#ff8a60', '#d84838', '#84202e'], cloud: '#9c4038',
      hill: '#4c1c2c', snow: '#a05050', hill2: '#361526', mid: '#25101f', near: '#170a16', win: '#ff9040', edge: '#7a3444',
      tree: ['#e07488', '#a83c5c', '#6a2244', '#3e1630'], gate: ['#983030', '#661c28', '#3c1220'], floor: ['#32182a', '#2a1424', '#22101e', '#1a0c18'], seam: '#12080f', shine: '#542a3a'
    }
  ];
  const LAMPS = [[268, 74], [372, 74], [64, 84], [576, 84], [-96, 84], [736, 84]]; // lampiony: miejsce zaczepienia

  function build(T) {
    const kit = stageKit(), { R, mk, art } = kit, sky = paintSky(kit, T), c = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Array.isArray(v) ? v.map(q => col(q)) : col(v)]));

    // księżyc z kraterami
    const mo = mk(.1); art(mo, L => {
      const { x, y, r } = ECL, m = c.moon; for (let i = 0; i < 5; i++) L.disc(x, y, r + 20 - i * 4, m[2], 1.4 + i * 1.3);
      L.disc(x, y, r, m[1]); L.disc(x - 2.5, y - 2, r - 3, m[0]); for (const [a, b, q] of [[-12, -10, 7], [10, 4, 9], [-6, 14, 6], [16, -16, 4], [-20, 6, 4], [2, -22, 3]]) L.disc(x + a, y + b, q, m[1], 11);
      for (let i = 0; i < 8; i++) { const Y = y + 12 + i * 4 + R(3), w = R(24, 60), X = x + R(-60, 40); L.line(X, Y, X + w, Y, c.cloud); L.line(X + 5, Y + 1, X + w * .7, Y + 1, c.cloud); }
    });

    // góry, w tym jedna ze śniegiem
    const far = mk(.2); art(far, L => {
      const peak = (x, y, w, k, snow) => { L.poly([[x - w, 152], [x - w * .42, y + (152 - y) * .55], [x - 6, y], [x + 7, y], [x + w * .45, y + (152 - y) * .56], [x + w, 152]], k); if (snow) { L.poly([[x - 21, y + 23], [x - 6, y], [x + 7, y], [x + 22, y + 24], [x + 14, y + 18], [x + 8, y + 27], [x + 1, y + 17], [x - 6, y + 26], [x - 13, y + 17]], snow); } };
      peak(334, 74, 110, c.hill, c.snow); peak(60, 100, 90, c.hill); peak(-110, 92, 80, c.hill);
      for (let x = -far.o; x < far.w; x += R(24, 50)) { const r = R(18, 40); L.disc(x, 152, r, c.hill2, 16, r * R(.5, .9)); }
      L.rect(-far.o, 146, far.w + far.o, 70, c.hill2); for (let i = 0; i < 6; i++) L.rect(-far.o, 128 + i * 4, far.w + far.o, 1, c.cloud, 3 - i * .3); // mgła w dolinie
    });

    // pagody, sosny i mur świątyni
    const mid = mk(.42); art(mid, L => {
      const roof = (x, y, w, h, k) => { L.poly([[x - w, y + h - 3], [x - w * .55, y + 2], [x - w * .4, y], [x + w * .4, y], [x + w * .55, y + 2], [x + w, y + h - 3], [x + w + 2, y + h - 6], [x + w * .9, y + h + 1], [x - w * .9, y + h + 1], [x - w - 2, y + h - 6]], k); };
      const pagoda = (x, n, w) => { let y = 152; for (let i = 0; i < n; i++) { const W2 = w * (1 - i * .13), hh = 15 - i; L.rect(x - W2 * .55, y - hh, W2 * 1.1, hh, c.mid); for (let u = -1; u <= 1; u++) if (R() < .75) L.rect(x + u * W2 * .32 - 1, y - hh + 6, 3, 5, c.win); y -= hh; roof(x, y - 8, W2, 9, c.near); L.line(x - W2 + 2, y - 1, x + W2 - 2, y - 1, c.edge, 1, 0, 9); y -= 6; } L.line(x, y - 3, x, y - 20, c.near, 2); for (let i = 0; i < 4; i++) L.rect(x - 2, y - 8 - i * 3, 5, 1, c.near); };
      pagoda(126, 5, 26); pagoda(396, 4, 23); pagoda(-46, 4, 24); pagoda(512, 5, 25);
      const pine = (x, h) => { L.line(x, 154, x + 2, 154 - h, c.mid, 2); for (let i = 0; i < 4; i++) L.disc(x + (i & 1 ? 5 : -4), 154 - h + i * h * .19, 9 + i * 1.6, c.mid, 16, 4); };
      for (let x = -mid.o; x < mid.w; x += R(18, 46)) pine(x, R(16, 36)); L.rect(-mid.o, 143, mid.w + mid.o, 74, c.mid); L.rect(-mid.o, 141, mid.w + mid.o, 2, c.near);
      for (let x = -mid.o; x < mid.w; x += R(26, 60)) { const r = R(9, 16); L.disc(x, 140, r, c.tree[3], 16, r * .6); L.disc(x - 2, 137, r * .7, c.tree[2], 9, r * .4); }
    });

    // brama torii, drzewa, balustrada i deski pomostu
    const fl = mk(1), F = T.floor; art(fl, L => {
      const torii = (x, w, y, th) => {
        const g = c.gate; for (const s of [-1, 1]) { const X = x + s * w / 2; L.poly([[X - th / 2, y], [X + th / 2, y], [X + th / 2 + s * 2 + 1, 156], [X - th / 2 + s * 2 - 1, 156]], g[1]); L.line(X - th / 2 + 2, y + 6, X - th / 2 + s * 2 + 1, 150, g[0]); L.line(X + th / 2 - 2, y + 6, X + th / 2 + s * 2 - 1, 150, g[2], 2); L.rect(X + s * 2 - th / 2 - 3, 147, th + 6, 10, c.near); L.rect(X + s * 2 - th / 2 - 3, 147, th + 6, 1, c.edge); }
        const b = w / 2 + 24; L.rect(x - w / 2 - 14, y + 18, w + 28, 7, g[1]); L.rect(x - w / 2 - 14, y + 18, w + 28, 1, g[0]); L.rect(x - w / 2 - 14, y + 24, w + 28, 1, g[2]); L.rect(x - 7, y + 4, 14, 16, c.near); L.rect(x - 5, y + 6, 10, 12, g[2]); L.disc(x, y + 12, 3.4, c.win);
        for (let u = -b; u <= b; u++) { const k = pow(abs(u) / b, 3) * 7, Y = y - k; L.rect(x + u, Y - 5, 1, 4, c.near); L.rect(x + u, Y - 6, 1, 1, c.edge); L.rect(x + u, Y - 1, 1, 5, g[1]); L.rect(x + u, Y - 1, 1, 1, g[0]); L.rect(x + u, Y + 4, 1, 1, g[2]); }
      };
      torii(320, 156, 46, 12);
      const crown = (x, y, r) => { const t = c.tree, D = []; for (let i = 0; i < 34; i++) { const a = R(TAU), q = sqrt(R()) * r * 1.1; D.push([x + cos(a) * q, y + sin(a) * q * .58, R(.17, .36) * r]); } D.sort((a, b) => b[1] - a[1]); for (const [X, Y, q] of D) L.disc(X, Y + 5, q, t[3]); for (const [X, Y, q] of D) L.disc(X, Y, q * .94, t[2]); for (const [X, Y, q] of D) L.disc(X - 2, Y - 3, q * .74, t[1], 11); for (const [X, Y, q] of D) L.disc(X - 3, Y - 5, q * .45, t[0], 6); for (let i = 0; i < r * 2; i++) { const a = R(TAU), q = sqrt(R()) * r * 1.35; L.set(x + cos(a) * q, y + sin(a) * q * .62, t[R() < .5 ? 0 : 1]); } };
      const tree = (x, s) => {
        const B = c.near; L.poly([[x - 12, 157], [x - 6, 126], [x - 7 + s * 6, 96], [x + s * 16, 66], [x + 6 + s * 16, 68], [x + 5 + s * 5, 98], [x + 7, 126], [x + 14, 157]], B); L.line(x + s * 3, 104, x - s * 30, 66, B, 5); L.line(x + s * 8, 90, x + s * 46, 58, B, 4); L.line(x - 4, 150, x - 3 + s * 5, 100, c.edge, 1, 5);
        crown(x - s * 32, 58, 30); crown(x + s * 44, 50, 32); crown(x + s * 8, 38, 40);
      };
      tree(40, 1); tree(600, -1); tree(-140, 1); tree(780, -1);
      // czerwona balustrada
      const g = c.gate, a = -EDGE, w = SW + 2 * EDGE; L.rect(a, 139, w, 4, g[1]); L.rect(a, 139, w, 1, g[0]); L.rect(a, 148, w, 3, g[1]); L.rect(a, 148, w, 1, g[0], 8); L.rect(a, 142, w, 1, g[2]);
      for (let x = a + 14; x < SW + EDGE; x += 44) { L.rect(x - 3, 135, 7, 21, g[2]); L.rect(x - 2, 135, 5, 21, g[1]); L.rect(x - 2, 135, 1, 21, g[0]); L.disc(x + .5, 133, 3.4, c.win, 16, 3); L.rect(x, 128, 1, 3, c.win); }
      L.rect(a, 155, w, 62, col(F[0])); L.rect(a, 155, w, 2, c.edge); L.rect(a, 157, w, 3, c.near); L.rect(a, 160, w, 1, c.shine);
      const rows = [161, 168, 176, 185, 195, 206, 217]; for (let k = 0; k < 6; k++) { // długie deski
        const y = rows[k], h = rows[k + 1] - y; L.rect(a, y, w, h, col(F[min(3, k >> 1 | (k & 1))])); for (let x = a + R(60); x < SW + EDGE; x += R(70, 150)) { L.rect(x, y, 1, h, c.seam); L.rect(x + 2, y + 2, 1, 1, c.shine); L.rect(x - 3, y + 2, 1, 1, c.shine); L.rect(x + 1, y + 1, R(20, 60), 1, c.shine, 7); }
        for (let i = 0; i < 26; i++) L.rect(R(a, SW + EDGE), y + R(2, h), R(6, 26), 1, c.seam, 8); L.rect(a, y, w, 1, c.seam);
      }
      for (let i = 0; i < 230; i++) { const x = R(a, SW + EDGE), y = R(158, 216); L.rect(x, y, R(1, 3), 1, c.tree[R() < .3 ? 1 : 2]); } // opadłe płatki
    });
    const fg = mk(1.35); fg.r(-fg.o, 0, 9, H, '#08070f'); fg.r(fg.w - 9, 0, 9, H, '#08070f');
    return { T, layers: [sky, mo, far, mid, fl], fg };
  }
  function tick(T, dt) {
    if (chance(.34 * dt)) Fx.add({ k: 'petal', back: chance(.75), x: Cam.ox + rnd(-10, W + 70), y: rnd(-10, 90), vx: rnd(-.9, -.25), vy: rnd(.3, .75), life: rnd(170, 260), s: irnd(0, 3), c: EN.sakura });
    if (chance(.03 * dt)) Fx.add({ k: 'ember', back: 1, x: Cam.ox + rnd(W), y: rnd(120, 170), vx: rnd(-.2, .2), vy: rnd(-.25, -.05), life: rnd(140, 260), c: EN.gold }); // świetliki
  }
  // kołyszące się lampiony
  function live(x, camx, T) {
    LAMPS.forEach(([X, Y], i) => {
      const a = sin(Game.time * .022 + i * 1.9) * 3, sx = floor(X - camx); if (sx < -14 || sx > W + 14) return; const r = (u, v, w, h, k) => { x.fillStyle = k; x.fillRect(sx + round(a * min(1, v / 14)) + u, Y + v, w, h); };
      for (let v = -12; v < 8; v += 2) r(0, v, 1, 2, T.near); r(-3, 8, 7, 2, T.near); r(-4, 10, 9, 11, '#c8402c'); r(-5, 12, 11, 7, '#c8402c'); r(-2, 11, 5, 9, '#ff9a3c'); r(-1, 13, 3, 5, floor(Game.time / 9 + i * 3) % 7 ? '#ffe28a' : '#ffc45a'); r(-4, 15, 9, 1, '#a02c28'); r(-3, 21, 7, 2, T.near); r(0, 23, 1, 5, '#c8402c');
    });
  }
  ARENAS.push({ name: 'ŚWIĄTYNIA WIŚNI', short: 'WIŚNIE', music: 'wisnie', themes, build, tick, live });
}
