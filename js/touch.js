'use strict';
// ───────── Dotyk (telefon, tablet): gałka pod lewym kciukiem, przyciski pod prawym ─────────
// Przyciski są na osobnym płótnie nad całym oknem, więc na szerokim telefonie wchodzą na boczne pasy.
// #dotyk na końcu adresu włącza ten tryb także na komputerze (do sprawdzania myszą).
const Touch = {
  on: location.hash.includes('dotyk') || matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent),
  down: {}, hit: new Set(), pts: new Map(), stick: null, tap: true, key: '', upright: false, w: 480, h: 216, u: 2, L: null, cv: null,
  R: 30, DEAD: 8, // promień gałki i martwa strefa w środku

  // gracz trzyma telefon w ręku; po naciśnięciu czegokolwiek na padzie steruje pad, po dotknięciu ekranu znów dotyk
  get me() { return Net.on ? Net.side : 0; }, // online gość gra po prawej
  get ui() { return this.on && Game.cfg.dev[this.me] === 'touch'; },
  get play() { return this.ui && Game.mode === 'fight' && !this.upright && !Net.asking; },
  use(d) {
    const c = Game.cfg, m = this.me; if (c.dev[m] === d) return false; c.dev[m] = d; if (!Net.on) c.dev[1] = 'cpu'; this.release();
    if (!Game.demo && Game.mode !== 'select') Game.f[m].dev = d; if (Game.mode === 'select') { Sel.edit = null; Sel.foc = {}; Sel.row = [0, 0]; for (const n of [0, 1]) Sel.prev['pad' + n] = Sel.pad(n); } return true;
  },
  tick() { // przed resztą gry w każdej klatce
    if (!this.on) return; const d = Game.cfg.dev[this.me]; if (d.startsWith('pad') && !Pads.get(+d[3])) { this.use('touch'); Game.pause(); }
    for (const n of [0, 1]) { const p = Pads.get(n); if (p && p.buttons.some(b => Pads.on(b)) && !(d.startsWith('pad') && Pads.get(+d[3]))) { this.use('pad' + n); break; } }
    const up = innerHeight > innerWidth; if (up !== this.upright) { this.upright = up; this.release(); if (up) Game.pause(); }
  },
  read() { const o = {}; for (const a of ACT) o[a] = !!this.down[a] || this.hit.has(a); return o; },
  release() { this.pts.clear(); this.stick = null; this.down = {}; this.hit.clear(); },

  // ── układ (w dużych pikselach nakładki) ──
  layout() {
    const vw = innerWidth, vh = innerHeight; this.u = clamp(min(vw / 440, vh / 216), 1, 2.4); this.w = Math.ceil(vw / this.u); this.h = Math.ceil(vh / this.u);
    const x = this.w - 56, y = this.h - 50, d = 27; this.home = [58, this.h - 56];
    this.btn = { H: [x, y - d, 18, 'Y'], L: [x - d, y, 18, 'X'], S: [x + d, y, 18, 'B'], U: [x, y + d, 18, 'A'] };
    this.bar = { B: [x - 47, y - 81, 45, 26, 'BLOK'], D: [x + 2, y - 81, 45, 26, 'UNIK'] };
    const r = screen_.getBoundingClientRect(); this.pz = [(r.left + r.width / 2) / this.u, (r.top + r.height * 45 / H) / this.u, r.height * 24 / H / this.u];
  },
  pos(e) { return [e.clientX / this.u, e.clientY / this.u]; },
  // co jest pod palcem: między BLOKIEM a UNIKIEM oba naraz (wyrwanie się jednym kciukiem)
  at(x, y) {
    const b = this.bar.B, m = b[0] + b[2] + 2; if (x > b[0] - 8 && x < this.bar.D[0] + this.bar.D[2] + 12 && y > b[1] - 12 && y < b[1] + b[3] + 3) return abs(x - m) < 7 ? 'BD' : x < m ? 'B' : 'D';
    let k = '', best = 27; for (const a in this.btn) { const q = this.btn[a], l = hypot(x - q[0], y - q[1]); if (l < best) { best = l; k = a; } } return k;
  },
  steer(x, y) {
    const s = this.stick; let dx = x - s.x, dy = y - s.y; const l = hypot(dx, dy) || 1; if (l > this.R) { s.x += dx * (1 - this.R / l); s.y += dy * (1 - this.R / l); dx *= this.R / l; dy *= this.R / l; } // za daleko: gałka idzie za palcem
    s.dx = dx; s.dy = dy; const q = min(l, this.R);
    s.k = l < this.DEAD ? '' : (dx < -.4 * q ? 'l' : dx > .4 * q ? 'r' : '') + (dy < -.62 * q ? 'u' : dy > .55 * q ? 'd' : '');
  },
  sync() { const o = {}; for (const p of this.pts.values()) for (const a of p) o[a] = 1; if (this.stick) for (const a of this.stick.k) o[a] = 1; for (const a in o) if (!this.down[a]) this.hit.add(a); this.down = o; },
  start(e) {
    if (!this.play) return; e.preventDefault(); const [x, y] = this.pos(e);
    if (abs(x - this.pz[0]) < this.pz[2] && y < this.pz[1] + this.pz[2]) { this.release(); if (Net.on) Net.ask(); else Game.pause(); return; }
    try { this.cv.setPointerCapture(e.pointerId); } catch (q) { } // palec może zjechać z przycisku
    if (x < this.w * .45) { if (!this.stick) { this.stick = { id: e.pointerId, x: max(x, 34), y: min(y, this.h - 34), dx: 0, dy: 0, k: '' }; this.steer(x, y); } } else this.pts.set(e.pointerId, this.at(x, y)); this.sync();
  },
  move(e) { const [x, y] = this.pos(e); if (this.stick && this.stick.id === e.pointerId) this.steer(x, y); else if (this.pts.has(e.pointerId)) { const k = this.at(x, y); if (k) this.pts.set(e.pointerId, k); } else return; this.sync(); },
  end(e) { if (this.stick && this.stick.id === e.pointerId) this.stick = null; this.pts.delete(e.pointerId); this.sync(); },

  // ── rysowanie (tylko gdy coś się zmieniło) ──
  draw() {
    if (!this.on) return; const show = this.play, f = Game.f[this.me], fin = Game.phase === 'finish', full = show && f.power >= 100, pow = show && f.power >= 20, s = this.stick;
    const key = this.upright ? 'obrót' : !show ? '' : [Object.keys(this.down).join(''), full, pow, fin, full && floor(Game.time / 10) & 1, s && [s.x, s.y, s.dx, s.dy].map(floor)].join();
    const op = this.upright ? 1 : show ? round(Game.hudK * 9) / 10 : 0; if (op !== this.op) { this.op = op; this.cv.style.opacity = op; }
    const pe = show || this.upright ? 'auto' : 'none'; if (pe !== this.pe) { this.pe = pe; this.cv.style.pointerEvents = pe; } if (key === this.key) return; this.key = key;
    if (!this.L || this.L.w !== this.w || this.L.h !== this.h) { this.L = new Layer(this.w, this.h); this.cv.width = this.w; this.cv.height = this.h; this.cv.style.width = this.w * this.u + 'px'; this.cv.style.height = this.h * this.u + 'px'; }
    const L = this.L, on = this.down; L.clear();
    if (this.upright) { L.rect(0, 0, L.w, L.h, col('#0b0918')); const x = L.w >> 1, y = L.h >> 1; L.rect(x - 31, y - 51, 62, 34, GOLD[1]); L.rect(x - 28, y - 48, 56, 28, DARK); text(L, 'OBRÓĆ TELEFON', x, y, GOLD.slice(0, 3), 2, .5); text(L, 'GRA DZIAŁA W POZIOMIE', x, y + 24, WHITE, 1, .5); }
    else if (show) {
      // gałka
      const [hx, hy] = s ? [s.x, s.y] : this.home, dk = col('#14122a'), rim = col('#6a63a0'); L.disc(hx, hy, this.R + 2, BLACK, 8); L.disc(hx, hy, this.R, dk, 8); L.ring(hx, hy, this.R, rim, this.R, 0, 0, 2);
      for (const [k, X, Y] of [['←', -21, 0], ['→', 21, 0], ['↑', 0, -21], ['↓', 0, 21]]) text(L, k, hx + X + .5, hy + Y - 3, on['lrud'['←→↑↓'.indexOf(k)]] ? GOLD[1] : rim, 1, .5);
      const kx = hx + (s ? s.dx : 0) * .6, ky = hy + (s ? s.dy : 0) * .6; L.disc(kx, ky, 14, BLACK); L.disc(kx, ky, 12.5, s ? GOLD[2] : rim); L.disc(kx, ky - 1, 11, s ? GOLD[1] : col('#b8b4d0'));
      // X Y B A jak na padzie; moc i superatak gasną, gdy brakuje mocy
      for (const a in this.btn) {
        const [x, y, r, t] = this.btn[a], off = !fin && (a === 'U' ? !full : a === 'S' && !pow), c = Help.COL[a]; if (a === 'U' && full && floor(Game.time / 10) & 1) L.disc(x, y, r + 1.5, WHITE);
        L.disc(x, y, r, BLACK); L.disc(x, y, r - 2, on[a] ? WHITE : off ? col('#2a2550') : c); if (off) L.ring(x, y, r - 3, c, r - 3, 0, 0, 1); else if (!on[a]) L.disc(x, y - 1, r - 4, c); text(L, t, x + 1, y - 10, off && !on[a] ? c : BLACK, 3, .5, 0);
      }
      for (const a in this.bar) { const [x, y, w, h, t] = this.bar[a], c = Help.COL[a]; L.rect(x + 1, y, w - 2, h, BLACK); L.rect(x, y + 1, w, h - 2, BLACK); L.rect(x + 2, y + 2, w - 4, h - 4, on[a] ? WHITE : c); if (!on[a]) L.rect(x + 2, y + h - 4, w - 4, 2, col('#5a5480')); text(L, t, x + w / 2 + .5, y + 9, BLACK, 1, .5, 0); }
      const [px, py] = this.pz; L.rect(px - 11, py - 8, 22, 16, BLACK, 10); L.rect(px - 5, py - 5, 4, 10, WHITE); L.rect(px + 1, py - 5, 4, 10, WHITE); // pauza (działa też dotknięcie zegara)
    }
    this.cv.getContext('2d').putImageData(L.img, 0, 0);
  },
  // pełny ekran i blokada w poziomie (Android); przeglądarka zgadza się tylko w odpowiedzi na dotknięcie
  async wide() { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (e) { } },
  // duży przycisk w menu
  button(L, s, x, y, w, h, on, v) { L.rect(x, y, w, h, BLACK); L.rect(x + 1, y + 1, w - 2, h - 2, on ? GOLD[2] : col('#3a3560')); L.rect(x + 2, y + 2, w - 4, h - 4, on ? col('#5a1c30') : col('#221e40')); if (v !== undefined) { text(L, s, x + w / 2, y + (h >> 1) - 9, GREY, 1, .5); text(L, v, x + w / 2, y + (h >> 1) + 4, on ? GOLD[1] : WHITE, 1, .5); } else text(L, s, x + w / 2, y + ((h - 7) >> 1), on ? GOLD[1] : WHITE, 1, .5); },
  init() {
    if (!this.on) return; const st = document.createElement('style'); st.textContent = 'html,body{touch-action:none;overscroll-behavior:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}canvas#screen{width:min(100dvw,177.778dvh);height:min(56.25dvw,100dvh)}#dotyk{position:fixed;left:0;top:0;width:auto;height:auto;image-rendering:pixelated;touch-action:none;pointer-events:none}'; document.head.append(st);
    const c = this.cv = document.createElement('canvas'); c.id = 'dotyk'; document.body.append(c); this.layout();
    c.addEventListener('pointerdown', e => this.start(e)); c.addEventListener('pointermove', e => this.move(e)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(n, e => this.end(e));
    c.addEventListener('contextmenu', e => e.preventDefault()); screen_.addEventListener('contextmenu', e => e.preventDefault());
    // menu reaguje tylko na dotknięcia zaczęte na nim samym, a nie na puszczenie przycisku walki; dotknięcie przy grze padem tylko przywraca dotyk
    addEventListener('pointerdown', e => { this.tap = e.target === screen_ && !this.use('touch'); }, true);
    for (const n of ['resize', 'orientationchange']) addEventListener(n, () => { this.release(); this.layout(); this.key = '-'; });
    document.addEventListener('visibilitychange', () => { this.release(); if (document.hidden) { Game.pause(); if (Snd.ctx) Snd.ctx.suspend(); } else if (Snd.ctx) Snd.ctx.resume(); });
  }
};
