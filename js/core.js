'use strict';
// ───────── Rdzeń: matematyka, programowy rasteryzator pikseli, czcionka ─────────
const W = 384, H = 216, SCALE = 5;      // rozdzielczość gry (x5 = 1920x1080)
const EDGE = 200;                       // dorysowany pas za krawędzią areny (kamera w scenkach)
const SW = 640, GROUND = 188;           // szerokość areny, linia ziemi
const PI = Math.PI, TAU = PI * 2;
const { abs, min, max, floor, round, sqrt, random } = Math;
// Własne sin, cos, atan2, hypot i pow: wbudowane mogą się różnić ostatnią cyfrą między przeglądarkami,
// a w grze online obie strony muszą policzyć dokładnie to samo. Tu są tylko + - * / i sqrt (wzory fdlibm).
const sinK = x => { const z = x * x; return x + x * z * (-1.66666666666666324348e-1 + z * (8.33333333332248946124e-3 + z * (-1.98412698298579493134e-4 + z * (2.75573137070700676789e-6 + z * (-2.50507602534068634195e-8 + z * 1.58969099521155010221e-10))))); };
const cosK = x => { const z = x * x; return 1 - .5 * z + z * z * (4.16666666666666019037e-2 + z * (-1.38888888888741095749e-3 + z * (2.48015872894767294178e-5 + z * (-2.75573143513906633035e-7 + z * (2.08757232129817482790e-9 - z * 1.13596475577881948265e-11))))); };
const turn = (x, q) => { const n = floor(x * .6366197723675814 + .5), r = x - n * 1.57079632673412561417 - n * 6.07710050650619224932e-11, k = n + q & 3, v = k & 1 ? cosK(r) : sinK(r); return k & 2 ? -v : v; };
const sin = x => turn(x, 0), cos = x => turn(x, 1), hypot = (x, y) => sqrt(x * x + y * y);
const atanK = x => { // 0 <= x <= 1
  let b = 0; if (x > .4142135623730951) { b = PI / 4; x = (x - 1) / (x + 1); } const z = x * x;
  return b + x - x * z * (3.33333333333329318027e-1 + z * (-1.99999999998764832476e-1 + z * (1.42857142725034663711e-1 + z * (-1.11111104054623557880e-1 + z * (9.09088713343650656196e-2 + z * (-7.69187620504482999495e-2 + z * (6.66107313738753120669e-2 + z * (-5.83357013379057348645e-2 + z * (4.97687799461593236017e-2 + z * (-3.65315727442169155270e-2 + z * 1.62858201153657823623e-2))))))))));
};
const atan2 = (y, x) => { const Y = abs(y), X = abs(x); if (!X && !Y) return 0; let r = Y > X ? PI / 2 - atanK(X / Y) : atanK(Y / X); if (x < 0) r = PI - r; return y < 0 ? -r : r; };
const acos = x => atan2(sqrt(1 - x * x), x);
const LN2 = .6931471805599453;
const ln = x => { let k = 0; while (x > 1.4142135623730951) { x /= 2; k++; } while (x < .7071067811865476) { x *= 2; k--; } const s = (x - 1) / (x + 1), z = s * s; let r = 0; for (let i = 23; i > 0; i -= 2) r = r * z + 1 / i; return k * LN2 + 2 * s * r; };
const exp = x => { const k = round(x / LN2); if (k < -1000) return 0; let v = 1, r = x - k * LN2; for (let i = 13; i > 0; i--) v = 1 + v * r / i; for (let i = k; i > 0; i--) v *= 2; for (let i = k; i < 0; i++) v /= 2; return v; };
const pow = (x, y) => { // x < 0 tylko z całkowitym y
  if (y === floor(y) && y >= 0 && y < 64) { let r = 1; for (let i = y; i > 0; i--) r *= x; return r; }
  return x <= 0 ? 0 : exp(y * ln(x));
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
// Kostka wyglądu: iskry, płatki, drgania. Każdy komputer może rzucać po swojemu.
const rnd = (a = 1, b) => b === undefined ? random() * a : a + random() * (b - a);
const irnd = (a, b) => floor(rnd(a, b + 1));
const pick = a => a[floor(random() * a.length)];
const chance = p => random() < p;
// Kostka walki: wszystko, co wpływa na przebieg gry. To samo ziarno = te same rzuty na obu komputerach.
const Dice = {
  s: floor(random() * 4294967296), seed(n) { this.s = n >>> 0; },
  next() { let t = this.s = this.s + 0x6D2B79F5 >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; },
  rnd(a = 1, b) { return b === undefined ? this.next() * a : a + this.next() * (b - a); }, irnd(a, b) { return floor(this.rnd(a, b + 1)); },
  pick(a) { return a[floor(this.next() * a.length)]; }, chance(p) { return this.next() < p; }
};
const EASE = {
  lin: t => t, in: t => t * t * t, out: t => 1 - pow(1 - t, 3),
  io: t => t < .5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2,
  back: t => { const c = 1.9; return 1 + (c + 1) * pow(t - 1, 3) + c * pow(t - 1, 2); }
};
// #rrggbb -> ABGR (kolejność bajtów ImageData)
const col = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
const ramp = (...a) => a.map(col);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const WHITE = col('#ffffff'), BLACK = col('#07060f');

function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Warstwa pikseli bez antyaliasingu. ox/oy = przesunięcie kamery.
class Layer {
  constructor(w, h) {
    this.w = w; this.h = h; this.cv = mkCanvas(w, h);
    this.ctx = this.cv.getContext('2d', { willReadFrequently: true });
    this.img = this.ctx.createImageData(w, h);
    this.px = new Uint32Array(this.img.data.buffer);
    this.ox = 0; this.oy = 0;
  }
  clear() { this.px.fill(0); }
  flush() { this.ctx.putImageData(this.img, 0, 0); }
  put(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c; }
  // d: 0..16 gęstość ditheringu
  putD(x, y, c, d) { if (d >= 16 || BAYER[(y & 3) << 2 | (x & 3)] < d) this.put(x, y, c); }
  set(x, y, c, d = 16) { this.putD(floor(x - this.ox), floor(y - this.oy), c, d); }
  rect(x, y, w, h, c, d = 16) {
    x = floor(x - this.ox); y = floor(y - this.oy);
    for (let j = max(0, y); j < min(this.h, y + h); j++) for (let i = max(0, x); i < min(this.w, x + w); i++) this.putD(i, j, c, d);
  }
  line(x0, y0, x1, y1, c, th = 1, dash = 0, d = 16) {
    x0 = floor(x0 - this.ox); y0 = floor(y0 - this.oy); x1 = floor(x1 - this.ox); y1 = floor(y1 - this.oy);
    const dx = abs(x1 - x0), dy = abs(y1 - y0), n = max(dx, dy);
    if (n > 3000) return;
    const o = (th - 1) >> 1, steep = dy > dx;
    for (let i = 0; i <= n; i++) {
      if (dash && floor(i / dash) & 1) continue;
      const x = n ? round(x0 + (x1 - x0) * i / n) : x0, y = n ? round(y0 + (y1 - y0) * i / n) : y0;
      for (let k = 0; k < th; k++) steep ? this.putD(x + k - o, y, c, d) : this.putD(x, y + k - o, c, d);
    }
  }
  poly(p, c, d = 16) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    y0 = max(0, floor(y0 - this.oy)); y1 = min(this.h - 1, floor(y1 - this.oy));
    const n = p.length, xs = [];
    for (let y = y0; y <= y1; y++) {
      const Y = y + .5 + this.oy; xs.length = 0;
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[(i + 1) % n];
        if ((a[1] <= Y) !== (b[1] <= Y)) xs.push(a[0] + (Y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]) - this.ox);
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const e = min(this.w, max(round(xs[i + 1]), floor(xs[i]) + 1));
        for (let x = max(0, round(xs[i])); x < e; x++) this.putD(x, y, c, d);
      }
    }
  }
  disc(x, y, r, c, d = 16, ry = r) {
    x -= this.ox; y -= this.oy; if (r < .5) return;
    for (let j = max(0, floor(y - ry)); j <= min(this.h - 1, y + ry); j++) {
      const k = (j + .5 - y) / ry, q = 1 - k * k; if (q <= 0) continue;
      const w = sqrt(q) * r;
      for (let i = max(0, round(x - w)); i < min(this.w, round(x + w)); i++) this.putD(i, j, c, d);
    }
  }
  ring(x, y, r, c, ry = r, dash = 0, rot = 0, th = 1, d = 16) {
    const n = max(8, floor(TAU * max(r, ry) * 1.15)); let lx = 1e9, ly = 1e9;
    for (let i = 0; i < n; i++) {
      if (dash && floor(i / dash) & 1) continue;
      const a = i / n * TAU + rot, X = floor(x + cos(a) * r - this.ox), Y = floor(y + sin(a) * ry - this.oy);
      if (X === lx && Y === ly) continue; lx = X; ly = Y;
      for (let k = 0; k < th; k++) this.putD(X, Y + k, c, d);
    }
  }
}

// ───────── Czcionka 5x7 z polskimi znakami ─────────
const FONT = {};
{
  const src = `0 3E5149453E|1 00427F4000|2 4261514946|3 2141454B31|4 1814127F10|5 2745454539|6 3C4A494930|7 0171090503|8 3649494936|9 064949291E|A 7E1111117E|B 7F49494936|C 3E41414122|D 7F4141221C|E 7F49494941|F 7F09090901|G 3E4149497A|H 7F0808087F|I 00417F4100|J 2040413F01|K 7F08142241|L 7F40404040|M 7F020C027F|N 7F0408107F|O 3E4141413E|P 7F09090906|Q 3E4151215E|R 7F09192946|S 4649494931|T 01017F0101|U 3F4040403F|V 1F2040201F|W 3F4038403F|X 6314081463|Y 0708700807|Z 6151494543|! 00005F0000|? 0201510906|. 0060600000|, 0050300000|: 0036360000|- 0808080808|+ 08083E0808|/ 2010080402|( 001C224100|) 0041221C00|% 2313086462|' 0005030000|< 0814224100|> 0041221408|= 1414141414|* 14083E0814|↑ 04027F0204|↓ 10207F2010|→ 08082A1C08|← 081C2A0808|• 00183C1800|■ 7F7F7F7F7F|_ 4040404040`;
  for (const g of src.split('|')) {
    const pts = [];
    for (let x = 0; x < 5; x++) { const b = parseInt(g.substr(2 + x * 2, 2), 16); for (let y = 0; y < 7; y++) if (b >> y & 1) pts.push([x, y]); }
    FONT[g[0]] = pts;
  }
  const ac = [[3, -3], [2, -2]], og = [[3, 7], [4, 8]];
  FONT['Ó'] = [...FONT.O, ...ac]; FONT['Ś'] = [...FONT.S, ...ac]; FONT['Ć'] = [...FONT.C, ...ac];
  FONT['Ń'] = [...FONT.N, ...ac]; FONT['Ź'] = [...FONT.Z, ...ac]; FONT['Ż'] = [...FONT.Z, [2, -2]];
  FONT['Ą'] = [...FONT.A, ...og]; FONT['Ę'] = [...FONT.E, ...og]; FONT['Ł'] = [...FONT.L.map(p => [p[0], p[1]]), [1, 3], [2, 2]];
}
const textW = (s, sc = 1) => s.length * 6 * sc - sc;
// c: kolor lub tablica kolorów (gradient pionowy); al: 0 lewo, .5 środek, 1 prawo
function text(L, s, x, y, c = WHITE, sc = 1, al = 0, out = BLACK) {
  s = String(s).toUpperCase(); x = floor(x - textW(s, sc) * al); y = floor(y);
  const g = Array.isArray(c);
  for (let pass = out ? 0 : 1; pass < 2; pass++) {
    for (let i = 0; i < s.length; i++) {
      const f = FONT[s[i]]; if (!f) continue;
      for (const [a, b] of f) {
        const X = x + (i * 6 + a) * sc, Y = y + b * sc;
        for (let v = 0; v < sc; v++) for (let u = 0; u < sc; u++) {
          if (pass) L.put(X + u, Y + v, g ? c[clamp(floor((b * sc + v) / (7 * sc) * c.length), 0, c.length - 1)] : c);
          else { const o = sc > 2 ? 2 : 1; for (let q = -1; q <= o; q++) for (let p = -1; p <= o; p++) L.put(X + u + p, Y + v + q, out); }
        }
      }
    }
  }
}
