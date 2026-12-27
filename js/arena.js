'use strict';
// ───────── Wybór areny: drugi krok po wyborze postaci. Lokalnie wybiera gracz 1, online każdy swoją (arena to tylko wygląd) ─────────
const Arena = {
  on: false, sel: 0, t: 0, done: false, their: false, from: 0, thumbs: [], boxes: [],
  get any() { return ARENAS.length; }, // ostatni kafelek: LOSOWA
  can(i) { return i === this.any || Stage.ready(i); },

  open(i = Game.cfg.arena) { this.on = true; this.t = 0; this.done = this.their = false; // done, their: online ja i rywal już wybraliśmy
    this.sel = this.can(i) ? i : 0; Sel.edit = null; Stage.theme = 0; this.show(); },
  show() { if (this.sel !== this.any) Stage.arena = this.sel; },
  set(i) { if (!this.can(i) || i === this.sel || this.done) return; this.sel = i; this.show(); Snd.play('move'); },
  move(d) { const n = this.any + 1; let i = this.sel; do i = (i + d + n) % n; while (!this.can(i)); this.set(i); },
  ok() { if (this.done || this.t < 12) return; Game.cfg.arena = this.sel; Stage.arena = this.sel === this.any ? Stage.random() : this.sel; Snd.play('ok'); if (!Net.on) { Sel.draft(); return Game.newMatch(false); } this.done = true; Net.tell(); this.go(); },
  go() { if (this.done && this.their && !Net.side) { Sel.draft(); Net.launch(); } }, // online startuje gospodarz, gdy wybrali obaj
  back() { Snd.play('move'); if (this.done) { this.done = false; this.show(); Net.tell(); } else if (Net.on) Net.back2(); else Sel.open(); },

  // kto steruje: gracz 1; gdy to bot, to gracz 2; urządzenia bez właściciela też mogą
  may(d) { const v = Game.cfg.dev, own = v[0] !== 'cpu' ? v[0] : v[1]; return Net.on || d === own || !v.includes(d) || (own.startsWith('pad') && !Pads.get(+own[3])); },
  tick() {
    this.t++; const K = Keys.hit, has = (...k) => k.some(q => K.has(q));
    const miss = ARENAS.findIndex((_, i) => Stage.ready(i) && !this.thumbs[i]); if (miss >= 0 && this.t % 4 === 0) this.thumb(miss); // po jednej, żeby ekran nie przycinał
    if (this.sel === this.any && !this.done && this.t % 50 === 0) { const L = ARENAS.map((_, i) => i).filter(i => Stage.ready(i)); Stage.arena = L[(L.indexOf(Stage.arena) + 1) % L.length]; }
    const go = (d, I) => { if (I.back) return this.back(); if (!this.may(d)) return; if (I.l || I.u) this.move(-1); else if (I.r || I.d) this.move(1); else if (I.ok) this.ok(); };
    go('kbA', { l: has('KeyA', 'ArrowLeft'), r: has('KeyD', 'ArrowRight'), u: has('KeyW', 'ArrowUp'), d: has('KeyS', 'ArrowDown'), ok: has('KeyF', 'Space', 'Enter', 'NumpadEnter'), back: has('KeyG', 'Backspace', 'Escape') });
    for (let n = 0; n < 2 && this.on; n++) { const now = Sel.pad(n), was = Sel.prev['pad' + n] || {}, I = {}; for (const k of ['u', 'd', 'l', 'r', 'ok', 'back']) I[k] = now[k] && !was[k]; Sel.prev['pad' + n] = now; go('pad' + n, I); }
  },
  // miniatura: środek areny w pierwszej porze dnia
  thumb(i) { const a = mkCanvas(W, H), x = a.getContext('2d'), w = 56, h = 28, b = mkCanvas(w, h), y = b.getContext('2d', { willReadFrequently: true }); Stage.paint(x, Stage.of(i, 0), (SW - W) / 2); y.imageSmoothingQuality = 'high'; y.drawImage(a, 24, 24, 336, 168, 0, 0, w, h); this.thumbs[i] = new Uint32Array(y.getImageData(0, 0, w, h).data.buffer); },

  draw(L) {
    const T = Game.time, tu = Touch.ui, c = Game.cfg, A = this.sel === this.any ? null : ARENAS[this.sel], two = !Net.on && !c.dev.includes('cpu'), n = this.any + 1, N = 6; this.from = clamp(this.from, max(0, this.sel - N + 1), min(this.sel, max(0, n - N))); this.boxes = [];
    text(L, 'WYBIERZ ARENĘ', 192, 5, GOLD.slice(0, 3), 1, .5); text(L, A ? A.name : 'LOSOWA', 192, 16, [WHITE, GOLD[0], GOLD[1], GOLD[2]], 2, .5);
    const info = this.done ? 'CZEKAM NA RYWALA' + '.'.repeat(1 + floor(T / 25) % 3) : two ? 'WYBIERA ' + c.names[0] : Net.on && this.their ? 'RYWAL JUŻ WYBRAŁ' : ''; if (info) text(L, info, 192, 37, this.done ? GOLD[1] : WHITE, 1, .5);
    if (!tu) text(L, this.done ? 'ESC / B = ZMIEŃ ARENĘ' : '← → WYBÓR  ENTER / A = OK  ESC / B = WRÓĆ', 192, info ? 48 : 37, col('#c4c0dc'), 1, .5);
    L.rect(0, 166, W, 50, BLACK); L.rect(0, 167, W, 1, GOLD[2]); L.rect(0, 168, W, 48, DARK);
    for (let i = this.from; i < min(n, this.from + N); i++) { // widać sześć kafelków, reszta się przewija
      const w = 60, h = 42, x = 7 + (i - this.from) * 62, y = 171, on = i === this.sel, ok = this.can(i), q = i === this.any ? null : this.thumbs[i], f = on ? (floor(T / 14) & 1 ? GOLD[0] : GOLD[1]) : col('#3a3560');
      L.rect(x, y, w, h, BLACK); L.rect(x + 1, y + 1, w - 2, h - 2, f); L.rect(x + 2, y + 2, w - 4, h - 4, on ? col('#5a1c30') : col('#221e40')); this.boxes.push({ i, x, y: y - 5, w: w + 2, h: h + 8 });
      if (q) for (let v = 0; v < 28; v++) for (let u = 0; u < 56; u++) L.put(x + 2 + u, y + 2 + v, q[v * 56 + u]); else L.rect(x + 2, y + 2, 56, 28, col('#0e0c1e'));
      if (i === this.any) text(L, '?', x + 31, y + 6, on ? GOLD.slice(0, 3) : GREY, 3, .5); else if (!ok) text(L, 'WKRÓTCE', x + 31, y + 12, col('#6f6a90'), 1, .5);
      text(L, i === this.any ? 'LOSOWA' : ARENAS[i].short, x + 31, y + 32, on ? GOLD[1] : ok ? WHITE : col('#6f6a90'), 1, .5);
    }
    if (tu) { const bt = (s, x, w, on, go) => { Touch.button(L, s, x, 4, w, 30, on); this.boxes.push({ x: x - 4, y: 0, w: w + 8, h: 38, go }); }; bt('← WRÓĆ', 4, 76, false, () => this.back()); if (!this.done) bt('WALCZ!', 304, 76, true, () => this.ok()); }
    for (const [s, x, ok, d] of [['←', 6, this.from > 0, -1], ['→', 378, this.from + N < n, 1]]) if (ok) { L.rect(x - 6, 180, 12, 22, BLACK); text(L, s, x, 188, floor(T / 14) & 1 ? GOLD[0] : GOLD[1], 1, .5); this.boxes.unshift({ x: x - 12, y: 160, w: 24, h: 56, go: () => { if (this.done) return; let i = d < 0 ? this.from - 1 : this.from + N; while (i >= 0 && i < n && !this.can(i)) i += d; if (i >= 0 && i < n) this.set(i); } }); }
  },
  hover(e) { const b = Sel.at(e, this.boxes); if (b && b.i !== undefined && !Touch.on) this.set(b.i); },
  click(e) { const b = Sel.at(e, this.boxes); if (!b) return; if (b.go) return b.go(); if (this.done || !this.can(b.i)) return Snd.play('deny'); if (Touch.on) this.set(b.i); else { this.set(b.i); this.ok(); } }
};
