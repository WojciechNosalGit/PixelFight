'use strict';
// ───────── Areny: wspólne narzędzia i rysowanie. Same areny są w js/arenas, każda w swoim pliku ─────────
// Arena to wyłącznie wygląd, nie wpływa na walkę. Wpis na liście ARENAS:
//   name    nazwa na ekranie wyboru, short = podpis pod miniaturą (do 9 znaków)
//   music   opcjonalnie: utwór z TRACKS w js/music.js; bez niego gra wspólny
//   themes  trzy pory dnia, po jednej na rundę
//   build   rysuje warstwy (raz na porę dnia): { layers: od najdalszej do planu walki, fg: pierwszy plan }
//   tick    cząsteczki w powietrzu; tu tylko zwykła kostka (rnd, chance), nigdy Dice
//   live    opcjonalnie: ruchome tło rysowane w każdej klatce, zaraz za wojownikami
// Każda arena ma na niebie tarczę w miejscu ECL (warstwa .1), bo pokazuje ją finisher Gniew Zaćmienia.
const ARENAS = [];
const ECL = { x: 192, y: 74, r: 35 };

// płótna warstw i losowanie z ziarnem: arena za każdym razem wygląda tak samo
function stageKit() {
  const ceil = Math.ceil; let seed = 77; const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const mk = p => { const o = ceil(EDGE * p), w = ceil(W + (SW - W) * p) + o, c = mkCanvas(w + o, H), x = c.getContext('2d'); x.translate(o, 0); return { cv: c, x, p, o, w, // rysujemy od -o do w
    r(a, b, w, h, k) { x.fillStyle = k; x.fillRect(floor(a), floor(b), max(1, floor(w)), max(1, floor(h))); } }; };
  // rysowanie kształtów (koła, wielokąty, linie) na warstwie
  const art = (m, f) => { const L = new Layer(m.w + m.o, H); L.ox = -m.o; f(L); L.flush(); m.x.drawImage(L.cv, -m.o, 0); };
  return { R, mk, art };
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

const Stage = {
  cache: {}, arena: 0, theme: 0,
  ready(i) { return !!(ARENAS[i] && ARENAS[i].build); },
  random() { return pick(ARENAS.map((_, i) => i).filter(i => this.ready(i))); },
  of(a, t) { const k = a * 3 + t; return this.cache[k] || (this.cache[k] = ARENAS[a].build(ARENAS[a].themes[t])); },
  keep() { for (const k in this.cache) if (floor(k / 3) !== this.arena) delete this.cache[k]; }, // gotowe obrazy innych aren tylko zajmują pamięć
  paint(ctx, s, camx) { for (const l of s.layers) ctx.drawImage(l.cv, -floor(camx * l.p) - l.o, 0); },
  get() { return this.of(this.arena, this.theme); },
  draw(ctx, camx) { const A = ARENAS[this.arena]; this.paint(ctx, this.get(), camx); if (A.live) A.live(ctx, camx, A.themes[this.theme]); },
  drawFg(ctx, camx) { const f = this.get().fg; ctx.drawImage(f.cv, -floor(camx * f.p) - f.o, 0); },
  tick(dt) { const A = ARENAS[this.arena]; A.tick(A.themes[this.theme], dt); }
};
