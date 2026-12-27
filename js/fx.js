'use strict';
// ───────── Efekty: cząsteczki, błyskawice, kręgi magiczne ─────────
const EN = { // rampy energii: biel, jasny, średni, ciemny, głęboki
  blue: ramp('#ffffff', '#7df6ff', '#22b4f5', '#1668c8', '#16307a'),
  fire: ramp('#fffbe0', '#ffe36a', '#ff9a2a', '#e8401f', '#7a1830'),
  green: ramp('#ffffff', '#c8ff9a', '#4fe070', '#1a9a5e', '#124a48'),
  violet: ramp('#ffffff', '#ffb8ff', '#e85af0', '#8a2ad0', '#3c1670'),
  sakura: ramp('#fff4fc', '#ffb4e8', '#f45cc0', '#a82a9c', '#48186c'),
  sand: ramp('#fffde8', '#ffe98a', '#e8bc48', '#a8742a', '#543418'),
  nile: ramp('#f4fffb', '#8cf8e0', '#2cd0b8', '#128090', '#103c54'),
  soul: ramp('#f6ffe8', '#aaff96', '#3fe08a', '#148a70', '#123c4c'),
  dust: ramp('#d8d4dc', '#a09aa8', '#6c6678', '#443f52', '#2a2636'),
  gold: ramp('#ffffff', '#ffe27a', '#ffb02e', '#c86e1c', '#6b3010'),
  smoke: ramp('#8c7f9c', '#6b5f80', '#4b4264', '#332c4a', '#221d36'),
  frost: ramp('#ffffff', '#b4dcff', '#6ea4fa', '#3c58d4', '#20287c'),
  venom: ramp('#fdffd8', '#e2ff56', '#9ade1c', '#4c8c1a', '#20401c'),
  rune: ramp('#fff6e8', '#ffcf9a', '#f0905a', '#a8502e', '#4c2418'),
  rock: ramp('#d8d4dc', '#a6a2b0', '#747080', '#4a4756', '#2a2834'),
  ice: ramp('#ffffff', '#d8f8ff', '#8fd8f8', '#4a90d0', '#28508c'),
  clock: ramp('#fffdee', '#aefff0', '#36dcca', '#13808e', '#0f3448'),
  amber: ramp('#fffbe6', '#ffd98c', '#f0a038', '#ae5820', '#4a2214'),
  ash: ramp('#ff9a2a', '#a83a28', '#4a3038', '#2c2028', '#181218')
};
function jag(x0, y0, x1, y1, amp) {
  let p = [[x0, y0], [x1, y1]];
  while (hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) > 9 && p.length < 130) {
    const q = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, o = rnd(-amp, amp); q.push([(a[0] + b[0]) / 2 - dy / l * o, (a[1] + b[1]) / 2 + dx / l * o], b); }
    p = q; amp *= .55;
  }
  return p;
}
function drawBolt(L, p, c, w = 1) {
  const f = (k, t) => { for (let i = 1; i < p.length; i++) L.line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], k, t); };
  if (w > 1.5) f(c[3], 7); if (w > .8) f(c[2], w > 1.5 ? 5 : 3); if (w > 1.5) f(c[1], 3); f(w > .5 ? c[0] : c[1], 1);
}
const SKULL = ['..WWWWWWW..', '.WWWWWWWWW.', 'WWWWWWWWWWW', 'WKKKWWWKKKW', 'WKKKWWWKKKW', 'WWKWWKWWKWW', '.WWWKKKWWW.', '..WWWWWWW..', '..WKWKWKW..', '..W.W.W.W..'];
const Fx = {
  list: [], front: new Layer(W, H), back: new Layer(W, H),
  add(p) { if (this.list.length > 5200) return; p.t = 0; p.life = p.life || 20; p.vx = p.vx || 0; p.vy = p.vy || 0; this.list.push(p); return p; },
  clear() { this.list.length = 0; },
  sparks(x, y, c, n = 12, sp = 4, dir = 0, spread = TAU) { for (let i = 0; i < n; i++) { const a = dir + rnd(-spread / 2, spread / 2), v = rnd(.25, 1) * sp; this.add({ k: 'spark', x, y, vx: cos(a) * v, vy: sin(a) * v, g: .13, drag: .95, life: rnd(10, 30), c }); } },
  star(x, y, c, s = 16) { this.add({ k: 'star', x, y, c, s, life: 9, a: rnd(-.5, .5) }); },
  ring(x, y, c, s = 40, life = 18, ry = 1) { this.add({ k: 'ring', x, y, c, s, life, ry }); },
  dust(x, y, n = 6, dir = 0) { for (let i = 0; i < n; i++) this.add({ k: 'smoke', x: x + rnd(-5, 5), y: y - rnd(3), vx: rnd(-1, 1) + dir, vy: rnd(-.6, -.1), drag: .92, life: rnd(14, 30), s: rnd(2, 5), c: EN.smoke }); },
  flame(x, y, n, sp = 1, c = EN.fire, s = 4) { for (let i = 0; i < n; i++) this.add({ k: 'fire', x: x + rnd(-3, 3), y: y + rnd(-3, 3), vx: rnd(-sp, sp), vy: rnd(-sp * 1.4, sp * .3), life: rnd(12, 30), s: rnd(.5, 1) * s, c }); },
  bolt(x0, y0, x1, y1, c, life = 10, w = 1, back = false) { return this.add({ k: 'bolt', x: x0, y: y0, x1, y1, c, life, w, back, amp: hypot(x1 - x0, y1 - y0) * .13 }); },
  boom(x, y, c, s = 1) {
    this.star(x, y, c, 26 * s); this.ring(x, y, c, 46 * s, 20); this.ring(x, y, c, 28 * s, 14); this.sparks(x, y, c, 26 * s, 6);
    this.flame(x, y, 16 * s, 2.2 * s, c, 8 * s); for (let i = 0; i < 6 * s; i++) this.add({ k: 'smoke', x, y, vx: rnd(-1.6, 1.6), vy: rnd(-1.8, .2), drag: .94, life: rnd(26, 50), s: rnd(4, 9) * s, c: EN.smoke });
  },
  debris(x, y, n = 10, sp = 4) { for (let i = 0; i < n; i++) this.add({ k: 'rock', x: x + rnd(-8, 8), y: y - 2, vx: rnd(-sp, sp) * .6, vy: -rnd(.4, 1) * sp, g: .22, life: rnd(35, 70), s: irnd(1, 3) }); },
  crack(x, c, s = 30) {
    const seg = []; for (let k = 0; k < 7; k++) { let a = rnd(TAU), X = x, Y = GROUND + 3; for (let i = 0; i < 4; i++) { const l = rnd(.15, .4) * s, X2 = X + cos(a) * l, Y2 = clamp(Y + sin(a) * l * .2, GROUND - 14, H + 9); seg.push([X, Y, X2, Y2]); X = X2; Y = Y2; a += rnd(-.7, .7); } }
    this.add({ k: 'crack', back: 1, x, y: 0, seg, life: 260, c });
  },
  say(x, y, s, c = EN.gold, big = 1) { this.add({ k: 'txt', x, y, s, c, vy: -.5, drag: .94, life: 46, big }); },
  petals(x, y, n, c = EN.sakura, fall = 0) { for (let i = 0; i < n; i++) this.add({ k: 'petal', x: x + rnd(-14, 14), y: y + rnd(-20, 20), vx: fall ? rnd(-.9, .2) : rnd(-3.2, 3.2), vy: fall ? rnd(.6, 1.2) : rnd(-3, .8), drag: fall ? 1 : .955, g: fall ? 0 : .018, life: fall ? rnd(110, 160) : rnd(50, 120), s: irnd(0, 3), c }); },
  // sypki piasek: ziarna i kurz
  sand(x, y, n, c = EN.sand, sp = 3, up = 1) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.2, 1) * sp; this.add({ k: 'px', x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: cos(a) * v, vy: sin(a) * v - rnd(up), g: .1, drag: .96, life: rnd(22, 60), s: irnd(1, 2), c }); if (i % 6 === 0) this.add({ k: 'smoke', x: x + rnd(-8, 8), y: y + rnd(-5, 5), vx: cos(a) * v * .4, vy: -rnd(.1, .7), drag: .94, life: rnd(18, 40), s: rnd(3, 6), c }); } },
  // trąba piaskowa
  twister(L, x, y, h, r, c, t, d = 16) {
    for (let j = 0; j < h; j += 2) { const k = j / h, w = r * (.22 + .78 * k) + sin(t * .3 + j * .2) * 1.5, X = x + sin(t * .16 + j * .07) * 4 * k; L.disc(X, y - j, w, c[3], d * .45, w * .2 + 1); L.ring(X, y - j, w, c[1 + (j >> 1) % 3], w * .24 + 1, 4, -t * .35 + j * .13, 1, d); }
  },
  // włócznia z piasku; (x, y) = grot, a = kierunek lotu
  spear(L, x, y, a, l, c, d = 16) { const u = cos(a), v = sin(a), p = (k, s) => [x - u * k - v * s, y - v * k + u * s]; L.line(...p(l, 0), ...p(12, 0), c[3], 3, 0, d); L.line(...p(l, 0), ...p(12, 0), c[1], 1, 0, d); L.poly([p(0, 0), p(13, -5), p(17, 0), p(13, 5)], c[2], d); L.poly([p(1, 0), p(12, -3), p(14, 0)], c[0], d); },
  // sarkofag: open = wnętrze (za postacią), inaczej wieko; wszystko poniżej ziemi jest ucięte
  coffin(L, x, y, S, open) {
    const T = S.trim, C = S.cloth, p = (k, up = 0) => [[-9, -80], [9, -80], [18, -62], [12, 0], [-12, 0], [-18, -62]].map(([u, v]) => [x + u * k, min(y + v * (k + .0) + up, GROUND + 3)]), ln = (a, b, c, th = 1) => { if (y + a[1] < GROUND + 3 && y + b[1] < GROUND + 3) L.line(x + a[0], y + a[1], x + b[0], y + b[1], c, th); };
    L.poly(p(1.08, 2), T[4]); L.poly(p(1), T[open ? 3 : 2]); L.poly(p(.86, -5), open ? BLACK : T[1]); if (open) { L.poly(p(.7, -9), S.en[4]); return; }
    for (let v = -48; v < -4; v += 7) { ln([-13 + (v + 48) * .06, v], [13 - (v + 48) * .06, v], C[1], 2); ln([-13 + (v + 48) * .06, v + 2], [13 - (v + 48) * .06, v + 2], C[3]); }
    if (y - 62 < GROUND) { L.poly([[x - 9, y - 72], [x + 9, y - 72], [x + 13, y - 54], [x - 13, y - 54]], C[2]); L.disc(x, y - 63, 6.5, T[0], 16, 7.5); for (const s of [-1, 1]) L.rect(x + s * 3 - 1, y - 65, 3, 2, BLACK); L.rect(x - 2, y - 59, 4, 1, T[3]); L.rect(x - 1, y - 56, 2, 6, C[1]); }
  },
  souls(x, y, n, c = EN.soul, to) { for (let i = 0; i < n; i++) this.add({ k: 'soul', x: x + rnd(-14, 14), y: y + rnd(-16, 16), vx: rnd(-1.4, 1.4), vy: rnd(-1.8, -.3), drag: .97, life: rnd(40, 80), s: rnd(2.2, 3.8), c, to }); },
  // widmowa ręka wyrastająca z ziemi
  hand(L, x, y, h, c, t, lean = 0) {
    if (h < 3) return; const w = sin(t * .13) * 3, X = x + lean * h * .4 + w, Y = y - h; L.line(x, y, (x + X) / 2 - w, y - h * .5, c[3], 5); L.line((x + X) / 2 - w, y - h * .5, X, Y, c[3], 5); L.line(x, y, (x + X) / 2 - w, y - h * .5, c[2], 3); L.line((x + X) / 2 - w, y - h * .5, X, Y, c[1], 3); L.disc(X, Y, 3.6, c[1]);
    for (let i = -2; i <= 2; i++) { const a = -PI / 2 + i * .42 + sin(t * .2 + i) * .12, fx = X + cos(a) * 6, fy = Y + sin(a) * 6; L.line(X, Y, fx, fy, c[1], 2); L.line(fx, fy, fx + cos(a + .5) * 4, fy + sin(a + .5) * 4, c[0]); }
  },
  skull(L, x, y, s, c, d = 16) { SKULL.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') L.rect(x + (i - 5.5) * s, y + (j - 5) * s, Math.ceil(s), Math.ceil(s), r[i] === 'K' ? c[4] : j < 3 ? c[1] : j < 7 ? c[2] : c[3], r[i] === 'K' ? 16 : d); }); },
  // odłamki lodu i mroźna mgiełka
  ice(x, y, n, c = EN.frost, sp = 4) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * sp; this.add({ k: 'shard', x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: cos(a) * v, vy: sin(a) * v - 1, g: .16, drag: .97, life: rnd(18, 44), s: rnd(2, 5), a: rnd(TAU), w: rnd(-.25, .25), c }); if (i % 4 === 0) this.add({ k: 'smoke', x, y, vx: cos(a) * v * .5, vy: sin(a) * v * .3, drag: .93, life: rnd(20, 38), s: rnd(3, 6), c }); } },
  snow(x, y, n, c = EN.frost, vx = 0) { for (let i = 0; i < n; i++) this.add({ k: 'flake', x: x + rnd(-14, 14), y: y + rnd(-14, 14), vx: vx + rnd(-.6, .6), vy: rnd(.3, 1.1), life: rnd(50, 110), s: irnd(0, 2), c }); },
  // krople jadu i bąble
  venom(x, y, n, c = EN.venom, sp = 3.4) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * sp; if (i % 3) this.add({ k: 'drop', x: x + rnd(-5, 5), y: y + rnd(-5, 5), vx: cos(a) * v, vy: sin(a) * v - 1.4, g: .2, drag: .98, life: rnd(18, 40), s: rnd(1.4, 3.2), c }); else this.add({ k: 'bub', x: x + rnd(-9, 9), y: y + rnd(-9, 9), vx: rnd(-.5, .5), vy: -rnd(.3, 1.1), drag: .98, life: rnd(24, 50), s: rnd(1.5, 4), c }); } },
  tick(dt) {
    const L = this.list; let n = 0;
    for (let i = 0; i < L.length; i++) {
      const p = L[i]; p.t += dt; if (p.t >= p.life) continue;
      if (p.wait > 0) { p.wait -= dt; p.t -= dt; L[n++] = p; continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; if (p.drag) { const d = pow(p.drag, dt); p.vx *= d; p.vy *= d; }
      if (p.k === 'soul') { if (p.to) { const dx = p.to.x - p.x, dy = p.to.gx - 34 - p.y, l = hypot(dx, dy) || 1; if (l < 12) { this.sparks(p.x, p.y, p.c, 3, 2); continue; } p.vx += dx / l * .5 * dt; p.vy += dy / l * .5 * dt; } p.vx += sin(p.t * .18 + p.life) * .09 * dt; }
      if (p.k === 'ember') p.vx += sin(p.t * .07 + p.life) * .02 * dt;
      if (p.k === 'rain' && p.y > p.gy) { this.add({ k: 'px', x: p.x, y: p.gy, vx: rnd(-.5, .5), vy: -.8, g: .15, life: 8, c: EN.smoke }); continue; }
      if ((p.k === 'rock' || p.k === 'px' || p.k === 'cog' || p.k === 'spark') && p.g > 0 && p.y > (p.floor || GROUND + 4) && p.vy > 0) { p.vy *= -.38; p.vx *= .6; p.y = p.floor || GROUND + 4; }
      L[n++] = p;
    }
    L.length = n;
  },
  draw() {
    const F = this.front, B = this.back;
    for (const p of this.list) {
      if (p.wait > 0) { if (p.k === 'px') F.set(p.x, p.y, p.col); continue; }
      const L = p.back ? B : F, q = p.t / p.life, c = p.c, ci = c && c[min(4, floor(q * 5))];
      switch (p.k) {
        case 'px': { const k = p.col ? (p.hot && q < p.hot ? c[min(3, floor(q / p.hot * 4))] : p.col) : ci; L.set(p.x, p.y, k); if (p.s > 1 && q < .5) L.set(p.x + 1, p.y, k); break; }
        case 'spark': L.line(p.x, p.y, p.x - p.vx * 1.8, p.y - p.vy * 1.8, c[min(3, floor(q * 4))]); break;
        case 'ember': { const f = (floor(p.t / 9) & 3); L.set(p.x, p.y, c[1 + (f & 1)]); if (f) L.set(p.x + 1, p.y + (f > 1 ? 1 : 0), c[2]); break; }
        case 'rain': L.line(p.x, p.y, p.x + 2, p.y - 7, col('#4a5c96'), 1, 0, 10); break;
        case 'rock': L.rect(p.x, p.y, p.s, p.s, col('#6b5a80')); L.rect(p.x, p.y + p.s - 1, p.s, 1, col('#2a2240')); break;
        case 'smoke': L.disc(p.x, p.y, p.s * (.6 + q), c[1 + min(3, floor(q * 4))], 16 - q * 15); break;
        case 'fire': { const r = p.s * (1 - q * .8); L.disc(p.x, p.y, r, c[min(4, floor(q * 5.2))], q > .7 ? 9 : 16); if (q < .55 && r > 2) L.disc(p.x, p.y + r * .25, r * .55, c[max(0, floor(q * 5.2) - 1)]); break; }
        case 'shard': { const a = p.a + p.w * p.t, r = p.s * (q > .7 ? (1 - q) / .3 : 1), u = cos(a) * r, v = sin(a) * r; L.poly([[p.x + u * 1.5, p.y + v * 1.5], [p.x - v * .55, p.y + u * .55], [p.x - u, p.y - v], [p.x + v * .55, p.y - u * .55]], c[q < .4 ? 1 : 2]); L.line(p.x, p.y, p.x + u, p.y + v, c[0]); break; }
        case 'cog': cog(L, p.x, p.y, p.s * (q > .75 ? (1 - q) / .25 : 1), 7, p.a + p.w * p.t, c); break;
        case 'flake': { const X = p.x + sin(p.t * .07 + p.s * 2) * 3; if (q > .85 && floor(p.t) & 2) break; L.set(X, p.y, c[0]); if (p.s) { L.set(X + 1, p.y, c[1]); L.set(X, p.y + 1, c[1]); } if (p.s > 1) { L.set(X - 1, p.y, c[1]); L.set(X, p.y - 1, c[1]); } break; }
        case 'drop': { const r = p.s * (1 - q * .5); L.disc(p.x, p.y, r + .8, c[3]); L.disc(p.x, p.y, r, c[q < .5 ? 1 : 2]); break; }
        case 'bub': { const r = p.s * (.6 + q * .6); if (q > .92) { L.set(p.x - r, p.y, c[1]); L.set(p.x + r, p.y, c[1]); break; } L.ring(p.x, p.y, r, c[1]); L.set(p.x - r * .4, p.y - r * .4, c[0]); break; }
        case 'petal': { const f = floor(p.t / 5 + p.s) & 3, X = p.x + sin(p.t * .09 + p.s * 2) * 4, k = c[p.s ? 1 : 0], m = c[2]; if (q > .85 && f & 1) break; L.set(X, p.y, k); if (f !== 1) L.set(X + 1, p.y, k); if (f !== 3) L.set(X + (f ? 1 : 0), p.y + 1, m); if (f === 2) L.set(X + 2, p.y + 1, m); break; }
        case 'soul': { const r = (p.s || 3) * (q > .7 ? (1 - q) / .3 : 1); L.line(p.x, p.y, p.x - p.vx * 5, p.y - p.vy * 5 + 2, c[3], 3); L.line(p.x, p.y, p.x - p.vx * 3, p.y - p.vy * 3, c[2], 2); L.disc(p.x, p.y, r, c[1]); if (r > 2) { L.set(p.x - 1, p.y - 1, c[4]); L.set(p.x + 1, p.y - 1, c[4]); L.set(p.x, p.y + 1, c[4]); } break; }
        case 'star': { const r = p.s * (1 - q * q), w = max(1, p.s * .16 * (1 - q)); for (let i = 0; i < 4; i++) { const a = p.a + i * PI / 2, l = i & 1 ? r * .55 : r; L.poly([[p.x + cos(a) * l, p.y + sin(a) * l], [p.x + cos(a + PI / 2) * w, p.y + sin(a + PI / 2) * w], [p.x + cos(a - PI / 2) * w, p.y + sin(a - PI / 2) * w]], q < .5 ? c[0] : c[1]); } L.disc(p.x, p.y, w * 2, c[0]); break; }
        case 'ring': { const e = EASE.out(q), r = p.s * e; L.ring(p.x, p.y, r, c[min(3, floor(q * 4))], r * p.ry, 0, 0, q < .4 ? 2 : 1, 16 - q * 9); break; }
        case 'bolt': if (!p.p || p.t - p.r > 3) { p.p = jag(p.x, p.y, p.x1, p.y1, p.amp); p.r = p.t; p.b = []; if (p.w >= 1) for (let i = 0; i < 3; i++) { const s = pick(p.p); p.b.push(jag(s[0], s[1], s[0] + rnd(-26, 26), s[1] + rnd(6, 30), 7)); } }
          drawBolt(L, p.p, c, q > .7 ? .4 : p.w); for (const b of p.b) drawBolt(L, b, c, .4); break;
        case 'crack': for (const s of p.seg) L.line(s[0], s[1], s[2], s[3], q < .6 ? c[min(4, 1 + floor(q * 6))] : BLACK, 1, 0, q > .85 ? 7 : 16); break;
        case 'slash': { const k = EASE.out(min(1, q * 2.5)), a = p.a, l = p.s * k, w = (p.w || 3) * (1 - q); L.poly([[p.x - cos(a) * l, p.y - sin(a) * l], [p.x - sin(a) * w, p.y + cos(a) * w], [p.x + cos(a) * l, p.y + sin(a) * l], [p.x + sin(a) * w, p.y - cos(a) * w]], c[2]); L.line(p.x - cos(a) * l, p.y - sin(a) * l, p.x + cos(a) * l, p.y + sin(a) * l, c[0]); break; }
        case 'txt': if (q > .75 && floor(p.t / 3) & 1) break; text(L, p.s, p.x - L.ox, p.y - L.oy, [c[0], c[1], c[2]], p.big, .5); break;
      }
    }
  },
  // Pionowy krąg magiczny jak na referencji
  circle(L, x, y, r, rot, c, k = 1) {
    const e = EASE.back(clamp(k, 0, 1)); r *= e; if (r < 3) return; const d = 16 * clamp(k * 2, 0, 1);
    L.ring(x, y, r, c[2], r, 0, 0, 1, d); L.ring(x, y, r - 3, c[2], r - 3, 0, 0, 1, d); L.ring(x, y, r * .42, c[3], r * .42, 3, -rot * 2, 1, d);
    const P = []; for (let i = 0; i < 6; i++) { const a = rot + i / 6 * TAU; P.push([x + cos(a) * r, y + sin(a) * r, a]); }
    for (let i = 0; i < 6; i++) { const q = P[i], w = P[(i + 2) % 6]; L.line(q[0], q[1], w[0], w[1], c[3], 1, 4, d); }
    for (const [X, Y, a] of P) { const u = 6, v = 3.4; L.poly([[X + cos(a) * u, Y + sin(a) * u], [X - sin(a) * v, Y + cos(a) * v], [X - cos(a) * u, Y - sin(a) * u], [X + sin(a) * v, Y - cos(a) * v]], c[1], d); }
  },
  // Krąg runiczny na ziemi
  ground(L, x, y, r, rot, c, k = 1) {
    r *= EASE.out(clamp(k, 0, 1)); if (r < 4) return; const ry = r * .25;
    L.ring(x, y, r, c[1], ry); L.ring(x, y, r * .55, c[2], ry * .55, 4, rot); L.ring(x, y, r * .16, c[1], ry * .3);
    for (let i = 0; i < 8; i++) {
      const a = rot + i / 8 * TAU, X = floor(x + cos(a) * r * .8), Y = floor(y + sin(a) * ry * .8), k2 = c[i & 1];
      if (i % 3 === 0) { L.line(X - 2, Y - 2, X - 2, Y + 2, k2); L.line(X + 2, Y - 2, X + 2, Y + 2, k2); L.line(X - 2, Y, X + 2, Y, k2); }
      else if (i % 3 === 1) { L.line(X, Y - 3, X, Y + 3, k2); L.line(X - 2, Y - 1, X + 2, Y - 1, k2); L.set(X - 2, Y + 3, k2); L.set(X + 2, Y + 3, k2); }
      else { L.line(X - 3, Y, X + 3, Y, k2); L.line(X, Y - 3, X, Y + 3, k2); }
    }
  }
};
