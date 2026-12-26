'use strict';
// ───────── Arena: Zamarznięta Twierdza ─────────
{
  const themes = [
    { // zorza
      sky: ['#070a1c', '#0b1230', '#101c42', '#162a54', '#1e3c66', '#2a5276'], star: '#90b4dc', moon: ['#f0f8ff', '#b0ccec', '#40649c'], dark: '#7c9cc8', cloud: '#24406c', aurora: ['#58f0b0', '#38b8c8', '#7868e0'],
      far: '#2a4470', far2: '#1c3058', snow: '#6c90bc', mid: '#15233f', near: '#0c1428', edge: '#5c80ac', glow: '#7ce4ff', glow2: '#2c6ca4', stone: ['#34456a', '#25324f', '#182238'], ice: ['#c4ecff', '#74b0dc', '#3c6ca4', '#223f6c'], floor: ['#24406a', '#1e365c', '#192d4e', '#142440'], seam: '#0c1830', shine: '#5484b4', mist: '#a4c8e8', fog: .07, flakes: .16
    },
    { // zamieć
      sky: ['#1a2230', '#232e3e', '#2f3d50', '#3e5064', '#4e6478', '#60788c'], star: '#50667c', moon: ['#c8d8e4', '#98b0c4', '#5c7488'], dark: '#8ca4b8', cloud: '#5c7084',
      far: '#48607a', far2: '#384c62', snow: '#8ca4b8', mid: '#243444', near: '#141d2a', edge: '#7890a4', glow: '#a0dcf4', glow2: '#447490', stone: ['#44566a', '#304050', '#1f2b38'], ice: ['#d4e8f4', '#90b0c8', '#527490', '#304a62'], floor: ['#34506a', '#2c445c', '#253a50', '#1d2e40'], seam: '#141f2e', shine: '#6c8ca8', mist: '#d0e0ec', fog: .16, flakes: .5, storm: true
    },
    { // szkarłatna zorza
      sky: ['#12061e', '#200a30', '#341042', '#4e1a52', '#6c285e', '#8c3c68'], star: '#d088b8', moon: ['#ffe4e8', '#f498ac', '#94305c'], dark: '#c06080', cloud: '#5c2858', aurora: ['#ff5c8c', '#d848c0', '#7c50e8'],
      far: '#50305e', far2: '#3a2048', snow: '#a878a4', mid: '#261638', near: '#140c22', edge: '#8c6098', glow: '#ff9cd0', glow2: '#8c3c80', stone: ['#463660', '#322644', '#20182e'], ice: ['#ffd8f0', '#c88cc8', '#7c5098', '#483264'], floor: ['#40305e', '#362850', '#2c2142', '#221934'], seam: '#130d20', shine: '#8c64a4', mist: '#e0a8d0', fog: .08, flakes: .22
    }
  ];
  const ROSE = ramp('#ffffff', '#ffdcee', '#ff9cc8', '#cc4c94', '#642060');
  const FIRES = [[222, 96], [418, 96]], AW = 3, sheets = new Map(); // misy z zimnym ogniem; szerokość paska zorzy; płótno zorzy dla każdej pory

  // zorza: trzy falujące wstęgi, malowane na własnej warstwie za górami
  function aurora(m, T, t) {
    const x = m.x; x.clearRect(-m.o, 0, m.w + m.o, H); if (!T.aurora) return;
    T.aurora.forEach((k, i) => { x.fillStyle = k; for (let X = -m.o; X < m.w; X += AW) {
      const u = X * .017 + i * 2.1, y = 98 - i * 14 + sin(u + t * .006) * 9 + sin(u * 2.3 - t * .009) * 5, p = .5 + .5 * sin(X * .045 + t * .013 + i * 3) * sin(X * .021 - t * .007), h = 26 + p * 34; if (p < .12) continue;
      for (const [q, w, a] of [[0, .16, .5], [.16, .24, .34], [.4, .28, .2], [.68, .32, .09]]) { x.globalAlpha = min(1, a * p * 1.4); x.fillRect(X, floor(y - h * (q + w)), AW, max(1, ceil_(h * w))); } x.globalAlpha = .8 * p; x.fillRect(X, floor(y), AW, 1);
    } }); x.globalAlpha = 1;
  }
  const ceil_ = v => -floor(-v);

  function build(T) {
    const kit = stageKit(), { R, mk, art } = kit, sky = paintSky(kit, T), c = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Array.isArray(v) ? v.map(q => col(q)) : typeof v === 'string' ? col(v) : v])), I = c.ice;
    // kryształ o podstawie w (x, y), kącie a, długości l i połowie szerokości w; sopel wisi pod (x, y)
    const shard = (L, x, y, a, l, w, k = I) => { const p = (u, v) => [x + cos(a) * u - sin(a) * v, y + sin(a) * u + cos(a) * v]; L.poly([p(0, -w), p(l * .7, -w * .8), p(l, 0), p(l * .7, w * .8), p(0, w)], k[3]); L.poly([p(0, -w + 1), p(l * .7, -w * .8 + 1), p(l - 2, 0), p(0, 0)], k[2]); L.line(...p(2, -w * .35), ...p(l - 3, 0), k[1]); };
    const drip = (L, x, y, l, w = 2) => { L.poly([[x - w, y], [x + w, y], [x, y + l]], I[3]); L.line(x - w + 1, y, x, y + l - 1, I[2]); L.set(x, y + l - 1, I[1]); };

    // księżyc w lodowej poświacie
    const mo = mk(.1); art(mo, L => {
      const { x, y, r } = ECL, m = c.moon; for (let i = 0; i < 4; i++) L.disc(x, y, r + 20 - i * 5, m[2], 1.4 + i * 1.5); L.ring(x, y, r + 26, m[2], r + 26, 0, 0, 1, 6);
      L.disc(x, y, r, m[1]); L.disc(x - 3, y - 3, r - 4, m[0], 11); L.disc(x - 5, y - 6, r - 11, m[0]); for (const [a, b, q] of [[13, 9, 8], [-10, 15, 6], [18, -10, 5], [2, 22, 4], [-18, -4, 4], [5, -2, 3]]) L.disc(x + a, y + b, q, c.dark, 10);
      for (let i = 0; i < 7; i++) { const Y = y + 14 + i * 5 + R(3), w = R(26, 80), X = x + R(-80, 30); L.line(X, Y, X + w, Y, c.cloud); L.line(X + 7, Y + 1, X + w * .7, Y + 1, c.cloud); }
    });
    const au = mk(.08); aurora(au, T, 0); sheets.set(T, au);

    // ośnieżone szczyty i dalekie wieże
    const far = mk(.2); art(far, L => {
      const peak = (x, h, w, k) => { const t = 154 - h; L.poly([[x - w, 156], [x - w * .45, t + h * .42], [x, t], [x + w * .4, t + h * .38], [x + w, 156]], k); L.poly([[x, t], [x + w * .4, t + h * .38], [x + w, 156], [x + w * .25, 156], [x + w * .06, t + h * .4]], c.far2, 10); L.poly([[x - w * .24, t + h * .23], [x, t], [x + w * .22, t + h * .21], [x + w * .1, t + h * .19], [x + w * .03, t + h * .32], [x - w * .06, t + h * .2], [x - w * .13, t + h * .33]], c.snow); };
      for (let x = -far.o; x < far.w + 30; x += R(34, 58)) peak(x, R(34, 62), R(34, 54), c.far2); peak(96, 84, 74, c.far); peak(366, 92, 80, c.far); peak(-40, 70, 60, c.far);
      const X = 262, k = c.far2; for (const [u, h, w] of [[-34, 54, 12], [-17, 76, 12], [2, 98, 14], [21, 70, 12], [38, 48, 12]]) { L.rect(X + u - w / 2, 154 - h, w, h, k); L.poly([[X + u - w / 2 - 2, 155 - h], [X + u, 132 - h - w], [X + u + w / 2 + 2, 155 - h]], k); L.line(X + u - w / 2 - 1, 154 - h, X + u, 133 - h - w, c.snow); for (let y = 164 - h; y < 142; y += 15) L.rect(X + u - 1, y, 2, 5, R() < .75 ? c.glow : c.glow2); }
      L.rect(-far.o, 148, far.w + far.o, 68, k); for (let i = 0; i < 7; i++) L.rect(-far.o, 128 + i * 4, far.w + far.o, 1, c.mist, 1.5 + i * .5);
    });

    // mury z blankami, baszty i zamarznięte wodospady, przed nimi świerki
    const mid = mk(.42); art(mid, L => {
      const k = c.mid, a = -mid.o, w = mid.w + mid.o; L.rect(a, 118, w, 40, k); for (let x = a; x < mid.w; x += 12) { L.rect(x, 112, 7, 7, k); L.rect(x, 111, 7, 1, c.snow); } L.rect(a, 119, w, 1, c.edge, 6); for (let i = 0; i < 60; i++) L.rect(R(a, mid.w), 124 + floor(R(5)) * 5, R(5, 11), 1, c.near, 9);
      const tower = (x, h, q) => { const y = 156 - h; L.rect(x - q, y, q * 2, h, k); L.rect(x - q - 4, y - 3, q * 2 + 8, 8, k); for (let u = -q - 4; u < q + 3; u += 8) { L.rect(x + u, y - 9, 5, 7, k); L.rect(x + u, y - 10, 5, 1, c.snow); } L.rect(x - q, y + 5, 1, h, c.edge, 8); for (let u = -q - 2; u < q + 3; u += R(3, 5)) drip(L, x + u, y + 5, R(4, 13), 1.4); for (let v = y + 18; v < 140; v += 22) { L.disc(x, v, 3, c.glow2); L.rect(x - 3, v, 6, 9, c.glow2); L.rect(x - 1, v - 1, 2, 9, c.glow); } }; tower(30, 82, 15); tower(214, 70, 13); tower(388, 88, 16); tower(-70, 74, 14); tower(520, 78, 14);
      for (const [x, y, q] of [[118, 112, 14], [306, 112, 12], [-8, 112, 10], [458, 112, 13]]) { L.rect(x - q, y + 2, q * 2, 42, I[3]); for (let u = -q; u < q; u += 2) { const l = R(18, 42); L.rect(x + u, y + 2, 1 + (R() < .4), l, I[2], 13); if (R() < .4) L.rect(x + u, y + 4 + R(8), 1, l * .5, I[1], 11); } for (let u = -q; u < q; u += 5) drip(L, x + u + 2, 148, R(3, 7)); }
      const pine = (x, h) => { for (let i = 0; i < 4; i++) { const y = 156 - h + i * h * .22, q = 4 + i * h * .075; L.poly([[x, y - 5], [x - q, y + h * .26], [x + q, y + h * .26]], c.near); L.line(x - 1, y - 3, x - q + 1, y + h * .24, c.snow, 1, 0, 12); } }; for (let x = a; x < mid.w; x += R(17, 44)) pine(x, R(24, 46));
      L.rect(a, 151, w, 65, c.near); for (let i = 0; i < 7; i++) L.rect(a, 132 + i * 3, w, 1, c.mist, 1 + i * .4);
    });

    // filary z soplami, tron z lodu, wojownicy zamknięci w bryłach i lodowa posadzka
    const fl = mk(1), F = c.floor; art(fl, L => {
      const [s0, s1, s2] = c.stone, N = c.near, a = -EDGE, w = SW + 2 * EDGE;
      const arch = (x0, x1) => { for (let x = x0; x <= x1; x++) { const q = (x - x0) / (x1 - x0), h = sin(q * PI) * 22; L.rect(x, 8, 1, 30 - h, N); L.set(x, 38 - h, c.edge); if (x % 7 === 3 && R() < .85) drip(L, x, 38 - h, R(5, 20), 1.6); } }; arch(84, 236); arch(404, 556); arch(-116, 56); arch(584, 756);
      const pillar = x => { L.rect(x - 14, 0, 28, 158, s1); L.rect(x - 14, 0, 4, 158, s0); L.rect(x + 7, 0, 7, 158, s2); for (const u of [-6, 1]) L.rect(x + u, 30, 2, 118, s2); for (let y = 44; y < 148; y += 26) L.rect(x - 14, y, 28, 1, s2); for (const [y, q] of [[24, 19], [146, 20]]) { L.rect(x - q, y, q * 2, 10, s1); L.rect(x - q, y, q * 2, 2, c.snow); L.rect(x - q, y + 9, q * 2, 1, N); } for (let u = -17; u < 18; u += 5) drip(L, x + u, 34, R(6, 24)); for (const [u, q, l, g] of [[-15, -.3, 34, 5], [14, .26, 42, 6], [-6, -.08, 26, 5], [5, .12, 20, 4]]) shard(L, x + u, 160, -PI / 2 + q, l, g); }; pillar(70); pillar(570); pillar(-130); pillar(770);
      // zamarznięci wojownicy
      const frozen = (x, s) => { L.poly([[x - 17, 159], [x - 20, 122], [x - 13, 96], [x + 2, 90], [x + 15, 99], [x + 19, 128], [x + 17, 159]], I[3]); L.poly([[x - 14, 157], [x - 17, 123], [x - 11, 99], [x + 1, 93], [x + 1, 157]], I[2], 9); const p = (A, k = N) => L.poly(A.map(([u, v]) => [x + u * s, v]), k); p([[-7, 156], [-5, 134], [6, 134], [9, 156], [4, 156], [1, 140], [-2, 156]]); p([[-7, 136], [-8, 115], [7, 114], [7, 136]]); L.disc(x + s, 109, 5, N); p([[-3, 104], [1, 98], [3, 105]]); L.line(x + 7 * s, 118, x + 12 * s, 126, N, 3); L.line(x + 11 * s, 152, x + 13 * s, 106, N, 2); L.rect(x + s * 2 - 1, 108, 3, 1, c.glow2);
        L.line(x - 13, 98, x + 1, 91, I[0]); L.line(x - 19, 122, x - 13, 98, I[1]); L.line(x - 9, 104, x - 14, 132, I[1]); L.line(x + 9, 100, x + 13, 120, I[1], 1, 0, 11); L.poly([[x - 17, 92], [x - 6, 86], [x + 8, 86], [x + 17, 97], [x + 2, 92], [x - 10, 97]], c.snow); }; frozen(150, 1); frozen(490, -1); frozen(-40, 1); frozen(680, -1);
      // tron: wachlarz kryształów za oparciem
      for (const [u, q, l, g] of [[-30, -.62, 50, 6], [30, .62, 50, 6], [-22, -.38, 68, 7], [22, .38, 68, 7], [-12, -.17, 82, 7], [12, .17, 82, 7], [0, 0, 94, 8]]) shard(L, 320 + u, 152, -PI / 2 + q, l, g);
      L.poly([[298, 152], [301, 104], [311, 96], [329, 96], [339, 104], [342, 152]], N); L.poly([[305, 132], [307, 108], [320, 101], [333, 108], [335, 132]], s1); L.line(305, 131, 307, 108, c.edge); L.line(307, 108, 320, 101, c.edge); L.disc(320, 111, 3, c.glow2); L.disc(320, 111, 1.4, c.glow); L.rect(300, 131, 40, 5, s0); L.rect(300, 131, 40, 1, c.snow); for (const u of [294, 338]) { L.rect(u, 122, 8, 30, s1); L.rect(u - 1, 121, 10, 2, c.snow); } for (let x = 302; x < 340; x += 5) drip(L, x, 136, R(4, 10), 1.5);
      for (const [y, q] of [[147, 40], [152, 52]]) { L.rect(320 - q, y, q * 2, 6, s1); L.rect(320 - q, y, q * 2, 1, c.edge); }
      for (const [x, y] of FIRES) { L.rect(x - 3, y + 8, 6, 148 - y, s2); L.rect(x - 3, y + 8, 1, 148 - y, c.edge); L.poly([[x - 11, y], [x + 11, y], [x + 6, y + 9], [x - 6, y + 9]], N); L.rect(x - 12, y - 1, 24, 2, c.edge); L.rect(x - 9, 150, 18, 8, s2); for (const u of [-8, -2, 5]) drip(L, x + u, y + 5, R(5, 12), 1.4); }
      // zaspy przy ścianie
      L.rect(a, 156, w, 61, F[0]); for (let x = a; x < SW + EDGE; x += R(20, 46)) { const q = R(20, 44), h = R(3, 8); L.disc(x, 159, q, c.snow, 16, h); L.disc(x + 3, 161, q, c.edge, 12, h - 1); } L.rect(a, 160, w, 57, F[0]); L.rect(a, 160, w, 1, c.edge);
      const rows = [161, 171, 184, 199, 217]; for (let k = 0; k < 4; k++) { const y = rows[k], y2 = rows[k + 1]; L.rect(a, y, w, y2 - y, F[k]); L.rect(a, y, w, 1, F[max(0, k - 1)], 8); }
      // odbicia w lodzie
      for (const [x, q, k, d] of [[70, 13, s0, 8], [570, 13, s0, 8], [-130, 13, s0, 8], [770, 13, s0, 8], [320, 26, I[2], 7], [150, 15, I[2], 6], [490, 15, I[2], 6], [222, 5, c.glow2, 9], [418, 5, c.glow2, 9]]) for (let y = 162; y < 212; y++) { const f = 1 - (y - 162) / 50, u = sin(y * 1.3) * 1.5; L.rect(x - q + u, y, q * 2, 1, k, d * f); }
      // pęknięcia i rysy po łyżwach
      const crack = (x, y, d, n) => { for (let i = 0; i < n; i++) { const X = x + d * R(7, 17), Y = y + R(-3, 5); if (Y > 214 || Y < 163) return; L.line(x, y + 1, X, Y + 1, c.seam); L.line(x, y, X, Y, I[1], 1, 0, 11); if (R() < .4 && n > 2) crack(X, Y, R() < .5 ? d : -d, n - 3); x = X; y = Y; } }; for (let i = 0; i < 17; i++) crack(R(a, SW + EDGE), R(166, 208), R() < .5 ? 1 : -1, 6);
      for (let i = 0; i < 90; i++) { const x = R(a, SW + EDGE), y = R(163, 214), l = R(5, 24); L.line(x, y, x + l, y - l * .12, c.shine, 1, 0, 9); } for (let i = 0; i < 60; i++) { const x = R(a, SW + EDGE), y = R(164, 214); L.set(x, y, I[0]); if (R() < .3) { L.set(x - 1, y, I[1]); L.set(x + 1, y, I[1]); } }
      for (let i = 0; i < 26; i++) L.disc(R(a, SW + EDGE), R(164, 214), R(8, 22), c.snow, R(3, 7), R(1, 2.4)); // nawiany śnieg
    });
    const fg = mk(1.35); fg.r(-fg.o, 0, 9, H, '#08070f'); fg.r(fg.w - 9, 0, 9, H, '#08070f');
    return { T, layers: [sky, mo, au, far, mid, fl], fg };
  }
  function tick(T, dt) {
    const E = T === themes[2] ? ROSE : EN.frost;
    for (const [x, y] of FIRES) if (chance(.5 * dt)) Fx.add({ k: 'fire', back: 1, x: x + rnd(-6, 6), y: y + rnd(-1, 2), vx: rnd(-.15, .15), vy: rnd(-.9, -.4), life: rnd(14, 28), s: rnd(1.6, 3.4), c: E });
    if (chance(T.flakes * dt)) { const v = T.storm ? rnd(-3.4, -1.6) : rnd(-.5, .1); Fx.add({ k: 'flake', back: chance(.75), x: Cam.ox + rnd(-20, W + (T.storm ? 220 : 40)), y: -6, vx: v, vy: rnd(.45, 1.1) * (T.storm ? 1.6 : 1), life: T.storm ? 170 : 300, s: irnd(0, 2), c: EN.ice }); }
  }
  // zorza, mgła przy ziemi, a w zamieci smugi śniegu
  function live(x, camx, T) {
    const t = Game.time, r = (X, Y, w, h) => x.fillRect(floor(X), floor(Y), w, h), m = sheets.get(T); if (m && T.aurora && floor(t) % 4 === 0) aurora(m, T, t);
    x.fillStyle = T.mist; for (let i = 0; i < 12; i++) { const w = 90 + i * 47 % 110, X = W + 60 - (t * (T.storm ? 1.6 : .16) * (1 + i % 4 * .4) + i * 83 + camx * .85) % (W + 280), Y = 136 + i * 29 % 28; x.globalAlpha = T.fog * (.5 + i % 3 * .3); r(X, Y, w, 3); r(X + 14, Y - 2, w - 36, 2); r(X + 24, Y + 3, w - 52, 2); }
    if (T.storm) for (let i = 0; i < 26; i++) { const l = 10 + i * 13 % 22, X = W + 40 - (t * (5 + i % 5) + i * 97 + camx * .7) % (W + 90), Y = (i * 61 + t * (.8 + i % 3 * .3)) % 168; x.globalAlpha = .1 + i % 4 * .05; r(X, Y, l, 1); } x.globalAlpha = 1;
  }
  ARENAS.push({ name: 'ZAMARZNIĘTA TWIERDZA', short: 'TWIERDZA', music: 'twierdza', themes, build, tick, live });
}
