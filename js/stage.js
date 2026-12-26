'use strict';
// ───────── Areny: warstwy paralaksy rysowane proceduralnie ─────────
// Arena to wyłącznie wygląd, nie wpływa na walkę. Każda ma trzy pory dnia (themes), po jednej na rundę,
// oraz tarczę (zaćmienie, księżyc, słońce) w miejscu ECL, bo tam celuje kamera w finisherze Zaćmienie.
const CITY = [
  { // zmierzch
    sky: ['#17133a', '#221b4c', '#33264f', '#4d2d50', '#743a4e', '#96494d'], far: '#6b3b52', far2: '#4f3052', mid: '#33264e', near: '#1d1836',
    ring: '#a89ab8', ring2: '#c0625a', disc: '#15112c', cloud: '#c77a63', star: '#a4566a', floor: ['#2b2446', '#241e3d', '#1e1934', '#19152c'], edge: '#6e4c74', pink: '#b0708a', win: '#d98a5a', dim: 0
  },
  { // noc
    sky: ['#0c0c20', '#12112a', '#191734', '#231d40', '#38233f', '#4c2a3e'], far: '#3a2540', far2: '#2a1f3e', mid: '#1c1836', near: '#110f24',
    ring: '#7e7aa6', ring2: '#74384c', disc: '#0a0a1a', cloud: '#5d3a58', star: '#6b4a78', floor: ['#262340', '#1f1c36', '#19172d', '#141226'], edge: '#59466e', pink: '#8f5f80', win: '#e0a050', dim: 0, rain: true
  },
  { // krwawe zaćmienie
    sky: ['#14060f', '#260a18', '#430f1f', '#6d1a22', '#a03224', '#d06030'], far: '#7e2a2c', far2: '#571d2c', mid: '#331426', near: '#1c0b18',
    ring: '#ffc070', ring2: '#ff6a30', disc: '#12040c', cloud: '#e8804a', star: '#d0503a', floor: ['#35192b', '#2b1424', '#22101e', '#1a0c18'], edge: '#8a4250', pink: '#d07058', win: '#ffc060', dim: 0, embers: true
  }
];
const ECL = { x: 192, y: 74, r: 35 };
const TORCH = [-110, 70, 250, 390, 570, 750];

// płótna warstw i losowanie z ziarnem: arena za każdym razem wygląda tak samo
function stageKit() {
  const ceil = Math.ceil; let seed = 77; const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const mk = p => { const o = ceil(EDGE * p), w = ceil(W + (SW - W) * p) + o, c = mkCanvas(w + o, H), x = c.getContext('2d'); x.translate(o, 0); return { cv: c, x, p, o, w, // rysujemy od -o do w
    r(a, b, w, h, k) { x.fillStyle = k; x.fillRect(floor(a), floor(b), max(1, floor(w)), max(1, floor(h))); } }; };
  return { R, mk };
}
// Niebo z ditherowanymi pasmami
function paintSky({ R, mk }, T) {
  const sky = mk(.06), hs = [0, 30, 58, 84, 108, 132];
  T.sky.forEach((c, i) => {
    sky.r(-sky.o, hs[i], sky.w + sky.o, H, c);
    if (i) for (let d = 1; d <= 6; d++) for (let x = -sky.o; x < sky.w; x++) if (BAYER[(d & 3) << 2 | (x & 3)] < 14 - d * 2.3) sky.r(x, hs[i] - d, 1, 1, c);
  });
  for (let i = 0; i < 70; i++) { const y = R(4, 120), x = R(sky.w); sky.r(x, y, R(8, 60), 1, T.sky[clamp(floor(y / 24) + (R() < .5 ? 1 : 0), 0, 5)]); }
  for (let i = 0; i < 26; i++) { const x = R(sky.w), y = R(100); sky.r(x, y, 1, 1, T.star); if (R() < .4) { sky.r(x - 1, y, 3, 1, T.star); sky.r(x, y - 2, 1, 5, T.star); } }
  return sky;
}

function buildCity(T) {
  const kit = stageKit(), { R, mk } = kit, sky = paintSky(kit, T);

  // Zaćmienie
  const ec = mk(.1); {
    const L = new Layer(ec.w, H), { x, y, r } = ECL, a = col(T.ring2), b = col(T.ring), c = col(T.cloud);
    L.ring(x, y, r + 14, a, r + 14, 3); L.ring(x, y, r + 10, a, r + 10, 7, .3); L.ring(x, y, r + 20, a, r + 20, 2, .1, 1, 8);
    for (let i = 0; i < 24; i++) { const q = i / 24 * TAU, l = i % 6 ? 3 : 14; L.line(x + cos(q) * (r + 10), y + sin(q) * (r + 10), x + cos(q) * (r + 10 + l), y + sin(q) * (r + 10 + l), a); }
    L.line(x - 95, y + 8, x - r - 6, y + 8, c, 1, 5); L.line(x + r + 6, y + 8, x + 95, y + 8, c, 1, 5);
    L.disc(x, y, r + 3, a); L.disc(x + 1.5, y + 1, r + 1.8, b); L.disc(x - .5, y, r + .6, col(T.sky[1])); L.disc(x, y - .5, r - .5, col(T.disc));
    for (let i = 0; i < 9; i++) { const Y = y + 18 + i * 3 + R(3); L.line(x - R(30, 80), Y, x + R(30, 80), Y, c, 1, floor(R(6, 24))); }
    L.flush(); ec.x.drawImage(L.cv, 0, 0);
  }

  // Gotyckie miasto
  const spire = (g, x, base, w, h, c, lit) => {
    g.r(x - w / 2, base - h, w, h + 90, c);
    const rh = w * R(1.4, 2.4); for (let i = 0; i < rh; i++) { const q = w * (i / rh) * 1.25; g.r(x - q / 2, base - h - rh + i, q, 1, c); }
    g.r(x, base - h - rh - R(5, 13), 1, 14, c);
    if (w > 9) for (const s of [-1, 1]) { g.r(x + s * w / 2 - 1, base - h - 7, 2, 9, c); g.r(x + s * w / 2, base - h - 12, 1, 6, c); }
    if (lit) for (let i = 0; i < h / 13; i++) if (R() < .5) g.r(x + R(-w / 3, w / 4), base - h + 5 + i * 12, 1, 3, lit);
  };
  const far = mk(.2);
  for (let x = -5 - far.o; x < far.w; x += R(5, 13)) spire(far, x, 150, R(4, 10), R(4, 32), T.far);
  for (let x = -far.o; x < far.w; x += R(9, 24)) spire(far, x, 152, R(6, 13), R(5, 28), T.far2, T.far);
  const mid = mk(.42);
  for (const [x, h] of [[-52, 40], [510, 44], [24, 60], [40, 34], [108, 22], [310, 26], [350, 74], [374, 40], [455, 52]]) spire(mid, x, 150, R(15, 24), h, T.mid, T.win);
  for (let x = -mid.o; x < mid.w; x += R(7, 18)) spire(mid, x, 153, R(5, 10), R(1, 13), T.mid);
  mid.r(-mid.o, 149, mid.w + mid.o, 60, T.mid);
  for (let x = -mid.o; x < mid.w; x++) if (R() < .5) mid.r(x, 149 - R(5), 1, 6, T.mid); // zarośla

  // Plan gry: balustrada, filary, posadzka
  const fl = mk(1), F = T.floor;
  const pillar = (x, w, top) => {
    fl.r(x - w / 2, top, w, 160 - top, T.near); fl.r(x - w / 2 + 2, top, 2, 160 - top, T.mid); fl.r(x + w / 2 - 4, top, 1, 160 - top, T.mid);
    for (let y = top + 6; y < 156; y += R(9, 16)) { fl.r(x - w / 2, y, w, 1, T.mid); if (R() < .5) fl.r(x - w / 2 + R(w - 6), y - 4, 5, 1, T.far2); }
    fl.r(x - w / 2 - 4, top, w + 8, 4, T.near); fl.r(x - w / 2 - 4, top, w + 8, 1, T.edge);
    fl.r(x - w / 2 - 3, 150, w + 6, 10, T.near); fl.r(x - w / 2 - 3, 150, w + 6, 1, T.edge);
    if (top > 5) for (let i = 0; i < w + 4; i++) fl.r(x - w / 2 - 2 + i, top - R(7), 1, 8, T.near); // odłamane szczyty
  };
  const banner = (x, y, c1, c2) => { for (let i = 0; i < 44; i++) { const w = i > 36 ? 10 - (i - 36) : 10; fl.r(x - w / 2, y + i, w, 1, i % 11 === 10 ? c2 : c1); } fl.r(x - 6, y - 1, 12, 2, T.edge); fl.r(x - 1, y + 10, 2, 14, c2); fl.r(x - 3, y + 14, 6, 2, c2); };
  const chain = (x0, y0, x1, y1, sag) => { for (let i = 0; i <= 46; i++) { const t = i / 46, x = lerp(x0, x1, t), y = lerp(y0, y1, t) + sin(t * PI) * sag; fl.r(x, y, i % 2 ? 3 : 2, i % 2 ? 1 : 2, T.near); } };
  chain(70, 20, 250, 58, 34); chain(390, 58, 570, 20, 34);
  pillar(70, 24, 14); pillar(250, 20, 92); pillar(390, 20, 84); pillar(570, 24, 14); pillar(4, 26, 0); pillar(636, 26, 0); pillar(-110, 24, 14); pillar(750, 24, 14); banner(-110, 40, '#4a1c38', '#8a3048'); banner(750, 40, '#1c2c58', '#2f5c98');
  banner(70, 40, '#4a1c38', '#8a3048'); banner(570, 40, '#1c2c58', '#2f5c98');
  for (let x = 10 - 208; x < SW + EDGE; x += 16) { fl.r(x, 143, 4, 13, T.near); fl.r(x - 1, 147, 6, 3, T.near); }
  fl.r(-EDGE, 140, SW + 2 * EDGE, 3, T.near); fl.r(-EDGE, 139, SW + 2 * EDGE, 1, T.edge);
  fl.r(-EDGE, 156, SW + 2 * EDGE, 60, F[0]); fl.r(-EDGE, 155, SW + 2 * EDGE, 1, T.edge); fl.r(-EDGE, 157, SW + 2 * EDGE, 4, T.near); fl.r(-EDGE, 164, SW + 2 * EDGE, 1, T.edge);
  for (let i = 0; i < 64; i++) fl.r(R(-EDGE, SW + EDGE), R() < .5 ? 155 : 164, R(3, 8), 1, T.pink);
  const rows = [165, 173, 183, 195, 208, 222];
  for (let k = 0; k < 5; k++) {
    const y = rows[k], h = rows[k + 1] - y; fl.r(-EDGE, y, SW + 2 * EDGE, h, F[min(3, k)]);
    for (let x = -EDGE - R(30); x < SW + EDGE;) { const w = R(24, 60) * (1 + k * .14); fl.r(x, y, 1, h, T.near); fl.r(x + 1, y + 1, w - 2, 1, F[max(0, k - 1)]); if (R() < .3) fl.r(x + R(w), y + R(h), R(3, 14), 1, T.near); if (R() < .16) fl.r(x + 3, y + 1, R(4, 9), 1, T.edge); x += w; }
    fl.r(-EDGE, y, SW + 2 * EDGE, 1, T.near);
  }
  for (let i = 0; i < 260; i++) fl.r(R(-EDGE, SW + EDGE), R(168, 216), R(1, 5), 1, R() < .5 ? F[3] : F[0]);

  // Ciemny pierwszy plan
  const fg = mk(1.35);
  fg.r(-fg.o, 0, 9, H, '#08070f'); fg.r(fg.w - 9, 0, 9, H, '#08070f');
  return { T, layers: [sky, ec, far, mid, fl], fg };
}
function tickCity(T, dt) {
  for (const x of TORCH) if (chance(.5 * dt)) Fx.add({ k: 'fire', back: 1, x: x + rnd(-3, 3), y: (x === 70 || x === 570 || x < 0 || x > SW ? 128 : x === 250 ? 90 : 82) + rnd(-1, 2), vx: rnd(-.15, .15), vy: rnd(-.9, -.4), life: rnd(14, 28), s: rnd(1.5, 3.4), c: EN.fire });
  if (chance((T.embers ? .5 : .16) * dt)) Fx.add({ k: 'ember', back: chance(.6), x: Cam.ox + rnd(-20, W + 20), y: rnd(120, 215), vx: rnd(-.5, .3), vy: rnd(-.7, -.2), life: rnd(100, 240), c: EN.fire });
  if (T.rain) for (let i = 0; i < 2; i++) if (chance(.8 * dt)) Fx.add({ k: 'rain', x: Cam.ox + rnd(0, W + 60), y: -10, vx: -2.2, vy: 8, life: 40, gy: rnd(172, 214) });
  if (T.rain && chance(.0022 * dt)) { Game.flash('#5a78c8', .35); Snd.play('thunder'); const x = Cam.ox + rnd(W); Fx.bolt(x, -5, x + rnd(-40, 40), 145, EN.blue, 12, 1, true); }
}

// short = podpis pod miniaturą (do 11 znaków); arena bez build jest jeszcze niegotowa i nie da się jej wybrać
const ARENAS = [
  { id: 'miasto', name: 'MIASTO ZAĆMIENIA', short: 'MIASTO', themes: CITY, build: buildCity, tick: tickCity },
  { id: 'wisnie', name: 'ŚWIĄTYNIA WIŚNI', short: 'WIŚNIE' },
  { id: 'grobowiec', name: 'GROBOWIEC SŁOŃCA', short: 'GROBOWIEC' },
  { id: 'wulkan', name: 'SERCE WULKANU', short: 'WULKAN' }
];
const Stage = {
  cache: {}, arena: 0, theme: 0,
  ready(i) { return !!(ARENAS[i] && ARENAS[i].build); },
  random() { return pick(ARENAS.map((_, i) => i).filter(i => this.ready(i))); },
  of(a, t) { const k = a * 3 + t; return this.cache[k] || (this.cache[k] = ARENAS[a].build(ARENAS[a].themes[t])); },
  keep() { for (const k in this.cache) if (floor(k / 3) !== this.arena) delete this.cache[k]; }, // gotowe obrazy innych aren tylko zajmują pamięć
  paint(ctx, s, camx) { for (const l of s.layers) ctx.drawImage(l.cv, -floor(camx * l.p) - l.o, 0); },
  get() { return this.of(this.arena, this.theme); },
  draw(ctx, camx) { this.paint(ctx, this.get(), camx); },
  drawFg(ctx, camx) { const f = this.get().fg; ctx.drawImage(f.cv, -floor(camx * f.p) - f.o, 0); },
  tick(dt) { const A = ARENAS[this.arena]; A.tick(A.themes[this.theme], dt); }
};
