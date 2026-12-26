'use strict';
// ───────── Arena: Grobowiec Słońca ─────────
{
  const themes = [
    { // złote popołudnie
      sky: ['#33243c', '#4c3240', '#6c4442', '#8e5c44', '#ac7846', '#c09250'], star: '#a87850', sun: ['#ffe6a0', '#f4c468', '#d88c3c'], cloud: '#c08c54',
      pyr: ['#a87a48', '#74503a'], dune: '#7c5640', mid: '#523a38', near: '#2c2230', edge: '#a88058', stone: ['#6a4c40', '#543c38', '#3e2c32'], glyph: '#c89a54', floor: ['#4e3a38', '#443234', '#3a2a2e', '#302328'], seam: '#241a22', shine: '#785a48'
    },
    { // turkusowa noc
      sky: ['#081126', '#0b1a34', '#112844', '#183852', '#204a5c', '#2a5c64'], star: '#74b0b8', sun: ['#c8f0e6', '#8cd4c8', '#328c94'], cloud: '#3a7078',
      pyr: ['#3a6670', '#223f54'], dune: '#26485a', mid: '#182f44', near: '#0f1a2c', edge: '#4a8088', stone: ['#304c58', '#243a48', '#1a2a38'], glyph: '#4cc0b0', floor: ['#253844', '#1f303c', '#1a2834', '#15202c'], seam: '#0e1620', shine: '#3c5c64'
    },
    { // burza piaskowa
      sky: ['#1e1510', '#30211a', '#463024', '#5e4230', '#74523a', '#866244'], star: '#7c5c40', sun: ['#f0b468', '#c88444', '#8a5834'], cloud: '#8a6444',
      pyr: ['#6e4e38', '#54392c'], dune: '#54392c', mid: '#3c2822', near: '#20161a', edge: '#806044', stone: ['#54392e', '#422c28', '#302022'], glyph: '#a8743c', floor: ['#443024', '#3a2922', '#30221e', '#261a1a'], seam: '#1a1214', shine: '#6a4c34', storm: true
    }
  ];
  const FIRES = [[250, 88], [390, 80], [-10, 100], [650, 100]];

  function build(T) {
    const kit = stageKit(), { R, mk, art } = kit, sky = paintSky(kit, T), c = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Array.isArray(v) ? v.map(q => col(q)) : typeof v === 'string' ? col(v) : v]));

    // tarcza słońca (w nocy księżyca) z promieniami
    const su = mk(.1); art(su, L => {
      const { x, y, r } = ECL, m = c.sun; for (let i = 0; i < 5; i++) L.disc(x, y, r + 22 - i * 4, m[2], 1.6 + i * 1.5); L.ring(x, y, r + 7, m[2], r + 7, 0, 0, 1);
      for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, l = i & 1 ? 8 : 16; L.poly([[x + cos(q - .05) * (r + 9), y + sin(q - .05) * (r + 9)], [x + cos(q) * (r + 9 + l), y + sin(q) * (r + 9 + l)], [x + cos(q + .05) * (r + 9), y + sin(q + .05) * (r + 9)]], m[2]); }
      L.disc(x, y, r, m[1]); L.disc(x, y - 1, r - 3, m[0], T.storm ? 9 : 16); for (let i = 0; i < 7; i++) { const Y = y + 14 + i * 4 + R(3), w = R(30, 80), X = x + R(-70, 30); L.line(X, Y, X + w, Y, c.cloud); }
    });

    // piramidy
    const far = mk(.2); art(far, L => {
      const pyr = (x, h, w) => { const y = 150 - h; L.poly([[x, y], [x + w * .28, 152], [x - w, 152]], c.pyr[0]); L.poly([[x, y], [x + w, 152], [x + w * .28, 152]], c.pyr[1]); for (let i = 4; i < h; i += 5) { const q = i / h; L.line(x - w * q, y + i, x + w * .28 * q, y + i, c.pyr[1], 1, 0, 5); for (let k = 0; k < 3; k++) if (R() < .5) L.rect(x + lerp(-w * q, w * .28 * q, R()), y + i - 3, 1, 3, c.pyr[1]); } L.poly([[x, y], [x + 2, y + 7], [x - 7, y + 7]], c.sun[1]); };
      pyr(322, 84, 92); pyr(62, 62, 70); pyr(212, 34, 40); pyr(-110, 70, 78); pyr(440, 52, 56);
      for (let x = -far.o; x < far.w; x += R(40, 80)) { const r = R(40, 80); L.disc(x, 156, r, c.dune, 16, R(8, 16)); } L.rect(-far.o, 150, far.w + far.o, 66, c.dune);
    });

    // obeliski, ruiny, palmy, wydmy
    const mid = mk(.42); art(mid, L => {
      const k = c.mid; for (const [x, h] of [[28, 74], [196, 48], [330, 58], [468, 80], [-70, 60], [540, 50]]) { L.poly([[x - 5, 152], [x - 3.5, 152 - h], [x, 145 - h], [x + 3.5, 152 - h], [x + 5, 152]], k); L.rect(x - 7, 146, 15, 8, k); L.line(x + 2, 152 - h, x + 3, 146, c.stone[0], 1, 0, 8); for (let y = 158 - h; y < 144; y += 6) L.rect(x - 1, y, 2, 3, c.glyph, 6); }
      for (const [x, n] of [[96, 3], [388, 4], [-130, 3]]) for (let i = 0; i < n; i++) { const h = R(18, 40), X = x + i * 15; L.rect(X, 152 - h, 7, h, k); L.rect(X - 2, 150 - h, 11, 3, k); if (i && R() < .7) L.rect(X - 15, 148 - h, 22, 3, k); }
      const palm = (x, h, s) => { L.line(x, 154, x + s * 5, 154 - h, k, 2); for (let i = 0; i < 7; i++) { const a = -PI * (i / 6), X = x + s * 5, Y = 154 - h; L.line(X, Y, X + cos(a) * 9, Y + sin(a) * 6 - 1, k, 2); L.line(X + cos(a) * 9, Y + sin(a) * 6 - 1, X + cos(a) * 15, Y + sin(a) * 4 + 5, k); } };
      palm(144, 38, 1); palm(156, 28, -1); palm(300, 32, 1); palm(436, 40, -1); palm(-30, 36, 1); palm(568, 32, -1);
      for (let x = -mid.o; x < mid.w; x += R(30, 70)) L.disc(x, 153, R(26, 56), k, 16, R(5, 11)); L.rect(-mid.o, 149, mid.w + mid.o, 68, k);
    });

    // posągi szakali, kolumny, mur z hieroglifami i kamienne płyty
    const fl = mk(1), F = c.floor; art(fl, L => {
      const [s0, s1, s2] = c.stone, N = c.near;
      const glyph = (x, y, q = 16) => { const k = c.glyph, i = floor(R(7)); if (i === 0) { L.ring(x + 2, y + 1, 1.6, k, 1.6, 0, 0, 1, q); L.line(x + 2, y + 3, x + 2, y + 6, k, 1, 0, q); L.line(x, y + 4, x + 4, y + 4, k, 1, 0, q); } else if (i === 1) { L.line(x, y + 2, x + 4, y + 2, k, 1, 0, q); L.rect(x + 2, y + 1, 1, 3, k, q); L.line(x + 3, y + 4, x + 4, y + 6, k, 1, 0, q); } else if (i === 2) for (let v = 0; v < 3; v++) L.line(x, y + v * 2 + 1, x + 4, y + v * 2 + 1, k, 1, 1, q); else if (i === 3) { L.poly([[x, y + 6], [x + 2.5, y], [x + 5, y + 6]], k, q); } else if (i === 4) { L.rect(x + 1, y, 2, 2, k, q); L.line(x + 2, y + 2, x + 2, y + 6, k, 1, 0, q); L.line(x + 2, y + 4, x + 4, y + 3, k, 1, 0, q); } else if (i === 5) { L.disc(x + 2.5, y + 2, 2, k, q); L.line(x, y + 6, x + 5, y + 6, k, 1, 0, q); } else { L.rect(x, y + 1, 1, 5, k, q); L.rect(x + 3, y + 1, 1, 5, k, q); L.rect(x, y + 1, 4, 1, k, q); } };
      const column = (x, w, top) => { // głowica jak kwiat lotosu
        L.rect(x - w / 2, top, w, 158 - top, s1); L.rect(x - w / 2, top, 3, 158 - top, s0); L.rect(x + w / 2 - 5, top, 5, 158 - top, s2); L.poly([[x - w / 2 - 6, top], [x + w / 2 + 6, top], [x + w / 2, top + 13], [x - w / 2, top + 13]], s1); for (let i = -2; i <= 2; i++) L.line(x + i * 5, top + 1, x + i * 3.4, top + 12, i < 0 ? s0 : s2); L.rect(x - w / 2 - 7, top - 4, w + 14, 5, s2); L.rect(x - w / 2 - 7, top - 4, w + 14, 1, c.edge);
        for (const y of [top + 14, top + 17, 138]) L.rect(x - w / 2, y, w, 1, c.glyph, 9); for (let y = top + 22; y < 134; y += 11) { glyph(x - 6, y, 10); glyph(x + 1, y, 10); } L.rect(x - w / 2 - 3, 149, w + 6, 9, s2); L.rect(x - w / 2 - 3, 149, w + 6, 1, c.edge);
      };
      const bowl = (x, y) => { L.poly([[x - 9, y - 6], [x + 9, y - 6], [x + 4, y], [x - 4, y]], N); L.rect(x - 10, y - 7, 21, 2, c.edge); };
      column(250, 20, 98); bowl(250, 94); column(390, 20, 90); bowl(390, 86); column(-10, 24, 110); bowl(-10, 106); column(650, 24, 110); bowl(650, 106);
      const jackal = (x, s) => { // siedzący strażnik; s = w którą stronę patrzy
        const p = (a, k, d) => L.poly(a.map(([u, v]) => [x + u * s, v]), k, d); p([[-34, 157], [-34, 134], [30, 134], [30, 157]], s2); p([[-34, 135], [-34, 133], [30, 133], [30, 135]], c.edge); for (let u = -29; u < 24; u += 8) glyph(x + u, 142, 12);
        p([[-28, 134], [-30, 112], [-22, 96], [-10, 84], [2, 80], [10, 90], [12, 134]], s1); p([[-28, 134], [-30, 112], [-22, 96], [-14, 92], [-20, 112], [-18, 134]], s2); p([[2, 134], [4, 96], [14, 92], [16, 122], [28, 126], [28, 134]], s1); p([[8, 120], [9, 98], [13, 96], [15, 122]], s0); p([[-18, 134], [-12, 114], [2, 112], [8, 134]], s0, 8);
        p([[-8, 90], [-9, 66], [-3, 56], [8, 54], [16, 62], [18, 78], [12, 92]], s1); p([[-9, 92], [-10, 66], [-4, 60], [-2, 92]], c.glyph, 9); p([[14, 92], [14, 78], [18, 76], [18, 92]], c.glyph, 9); p([[8, 56], [18, 60], [35, 66], [35, 71], [16, 74], [8, 72]], s1); p([[18, 60], [35, 66], [35, 68], [16, 64]], s0); p([[-6, 60], [-6, 30], [1, 40], [3, 57]], s1); p([[4, 57], [8, 30], [13, 42], [12, 59]], s1); p([[-4, 54], [-4, 38], [0, 45], [1, 55]], c.glyph, 8); p([[6, 55], [9, 38], [11, 46], [10, 57]], s0, 9); p([[13, 61], [18, 63], [14, 65]], c.sun[0]);
        p([[-10, 94], [14, 94], [13, 99], [-9, 99]], c.glyph, 11);
      };
      jackal(86, 1); jackal(554, -1); jackal(-120, 1); jackal(760, -1);
      const a = -EDGE, w = SW + 2 * EDGE; L.rect(a, 139, w, 18, s2); L.rect(a, 138, w, 2, c.edge); L.rect(a, 140, w, 1, s0); L.rect(a, 153, w, 1, s0, 8); for (let x = a + 3; x < SW + EDGE; x += 9) if (R() < .8) glyph(x, 144, 9); for (let x = a; x < SW + EDGE; x += R(34, 70)) L.rect(x, 140, 1, 16, N);
      L.rect(a, 156, w, 61, F[0]); L.rect(a, 156, w, 1, c.edge); L.rect(a, 157, w, 4, N); L.rect(a, 162, w, 1, c.shine);
      const rows = [163, 172, 183, 196, 217]; for (let k = 0; k < 4; k++) { const y = rows[k], h = rows[k + 1] - y; L.rect(a, y, w, h, F[k]); for (let x = a - R(30); x < SW + EDGE;) { const q = R(38, 80) * (1 + k * .18); L.rect(x, y, 1, h, c.seam); L.rect(x + 1, y + 1, q - 2, 1, c.shine, 7); if (R() < .3) L.line(x + R(q), y + 2, x + R(q), y + h - 1, c.seam, 1, 0, 11); x += q; } L.rect(a, y, w, 1, c.seam); }
      for (let i = 0; i < 26; i++) { const x = R(a, SW + EDGE), y = R(160, 214), r = R(14, 46); L.disc(x, y, r, c.shine, R(3, 7), R(1.5, 3.5)); } for (let i = 0; i < 240; i++) L.rect(R(a, SW + EDGE), R(160, 216), R(1, 3), 1, R() < .5 ? c.shine : c.seam, 10); // nawiany piasek
    });
    const fg = mk(1.35); fg.r(-fg.o, 0, 9, H, '#08070f'); fg.r(fg.w - 9, 0, 9, H, '#08070f');
    return { T, layers: [sky, su, far, mid, fl], fg };
  }
  function tick(T, dt) {
    const c = T === themes[1] ? EN.nile : EN.fire; for (const [x, y] of FIRES) if (chance(.5 * dt)) Fx.add({ k: 'fire', back: 1, x: x + rnd(-4, 4), y: y + rnd(-1, 2), vx: rnd(-.15, .15) - (T.storm ? .5 : 0), vy: rnd(-.9, -.4), life: rnd(14, 28), s: rnd(1.6, 3.6), c });
    if (chance((T.storm ? .9 : .2) * dt)) Fx.add({ k: 'px', back: chance(.8), x: Cam.ox + W + 10, y: rnd(60, 212), vx: T.storm ? rnd(-6, -3.5) : rnd(-1.6, -.7), vy: rnd(-.1, .2), life: T.storm ? 120 : 380, s: 2, c: EN.sand, col: col(T.shine) });
  }
  // smugi piasku na wietrze
  function live(x, camx, T) {
    const n = T.storm ? 34 : 7, t = Game.time; x.fillStyle = T.cloud;
    for (let i = 0; i < n; i++) { const v = T.storm ? 2.4 + i % 5 * .7 : .5 + i % 3 * .2, w = 26 + i * 37 % 60, X = W + 80 - (t * v + i * 97 + camx * .7) % (W + 180), Y = (T.storm ? 40 : 128) + i * 53 % (T.storm ? 116 : 26) + sin(t * .02 + i) * 3; x.globalAlpha = T.storm ? .16 + i % 4 * .05 : .16; x.fillRect(floor(X), floor(Y), w, 1 + i % 2); x.fillRect(floor(X) + 8, floor(Y) + 2, w * .6, 1); }
    x.globalAlpha = 1;
  }
  ARENAS.push({ name: 'GROBOWIEC SŁOŃCA', short: 'GROBOWIEC', music: 'grobowiec', themes, build, tick, live });
}
