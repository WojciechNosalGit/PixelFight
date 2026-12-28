'use strict';
// ───────── Okno „Sterowanie”: zakładki KLAWIATURA / PAD ─────────
const Help = {
  tab: 0, boxes: [],
  TABS: ['KLAWIATURA', 'PAD', 'DOTYK'], use: Touch.on ? [2, 1] : [0, 1], // na telefonie zamiast klawiatury jest dotyk
  // każda akcja ma jeden kolor na rysunku i w listach
  COL: { L: col('#4fc3ff'), H: col('#ff9a3c'), S: col('#6fe07a'), B: col('#b79cff'), D: col('#ffe27a'), U: col('#ff6a5c'), u: col('#e8e4f4'), d: col('#e8e4f4'), l: col('#e8e4f4'), r: col('#e8e4f4') },
  KEY: [{ L: 'F', H: 'G', S: 'H', B: 'R', D: 'T', U: 'Y', u: 'W', d: 'S', l: 'A', r: 'D' }, { L: 'X', H: 'Y', S: 'B', B: 'LB', D: 'RB', U: 'A', u: '↑', d: '↓', l: '←', r: '→' }, { L: 'X', H: 'Y', S: 'B', B: 'BLOK', D: 'UNIK', U: 'A', u: '↑', d: '↓', l: '←', r: '→' }],
  NAME: { L: 'LEKKI', H: 'CIĘŻKI', S: 'MOC', B: 'BLOK', D: 'UNIK', U: 'SUPERATAK' },
  // przyciski po kolei; + = razem, / = albo; reszta to zwykły tekst
  LISTS: [['CIOSY I KOMBINACJE', [['SERIA CIOSÓW', 'L L L'], ['SERIA Z MOCĄ', 'L L L S'], ['PODCIĘCIE', 'd + H'], ['PODBICIE W GÓRĘ', 'd + L'], ['COMBO W POWIETRZU', 'd + L u L S'], ['CIOS W SKOKU', 'u L'], ['UDERZENIE O ZIEMIĘ', 'u H'], ['FINISHER 1-4', 'S / H / L / U']]],
    ['MOCE I OBRONA', [['MOC', 'S'], ['MOC Z KIERUNKIEM', 'l / r / u / d + S'], ['SUPERATAK (PEŁNY PASEK)', 'U'], ['BLOK (TRZYMAJ)', 'B'], ['PARADA (TUŻ PRZED CIOSEM)', 'B'], ['UNIK', 'D'], ['WYRWIJ SIĘ (40 MOCY)', 'B + D']]]],

  open(from, src) { this.tab = src && src.startsWith('pad') ? 1 : this.use[0]; this.from = from; Game.mode = 'help'; },
  close() { Game.mode = this.from; Snd.play('ok', '', 1); },
  set(n) { if (n === this.tab) return; this.tab = n; Snd.play('move', '', 1); },
  tick(I) {
    if (I.back) return this.close();
    if ((I.l && !Keys.hit.has('KeyA')) || (I.r && !Keys.hit.has('KeyD'))) this.set(this.use.find(q => q !== this.tab)); // A i D tylko podświetlają się na rysunku
  },
  click(e) {
    const r = screen_.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, b = this.boxes.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); if (b) b.go();
  },
  // co jest teraz wciśnięte: klawisz lub przycisk zapala się na rysunku
  held() { const o = {}; if (this.tab === 2) return Touch.read(); if (!this.tab) { const k = readDevice('kbA'); for (const a of ACT) o[a] = k[a]; } else for (let n = 0; n < 2; n++) { const p = Pads.read(n); for (const a in p) o[a] = o[a] || p[a]; } return o; },

  cap(L, x, y, w, h, s, c, on) { L.rect(x, y, w, h, BLACK); L.rect(x + 1, y + 1, w - 2, h - 2, on ? WHITE : c); L.rect(x + 1, y + h - 2, w - 2, 1, on ? c : col('#5a5480')); this.ink(L, s, x + (w >> 1), y + ((h - 8) >> 1)); },
  ink(L, s, x, y) { text(L, s, x + .5, y, BLACK, 1, .5, 0); },
  // znaczek przycisku w liście
  icon(L, a, x, y) { const s = this.KEY[this.tab][a], w = this.iconW(a), c = this.COL[a]; L.rect(x, y, w, 9, c); L.rect(x, y + 9, w, 1, col('#5a5480')); this.ink(L, s, x + w / 2, y + 1); },
  iconW(a) { return this.KEY[this.tab][a].length * 6 + 3; },
  combo(L, str, right, y) {
    const T = str.split(' '), W1 = t => this.COL[t] ? this.iconW(t) : t.length * 6 - 1; const gap = i => T[i] === '/' || T[i + 1] === '/' ? 1 : 3; /* ukośnik stoi ciaśniej */ let x = right - T.reduce((q, t, i) => q + W1(t) + (i < T.length - 1 ? gap(i) : 0), 0);
    T.forEach((t, i) => { if (this.COL[t]) this.icon(L, t, x, y); else text(L, t, x, y + 1, GREY); x += W1(t) + gap(i); });
  },

  draw(L) {
    this.boxes = []; text(L, 'STEROWANIE', 192, 4, GOLD.slice(0, 3), 2, .5);
    this.use.forEach((i, j) => { const s = this.TABS[i], x = 88 + j * 106, on = this.tab === i; this.boxes.push({ x, y: Touch.on ? 14 : 20, w: 102, h: Touch.on ? 24 : 14, go: () => this.set(i) }); L.rect(x, 21, 102, 13, BLACK); L.rect(x + 1, 22, 100, 11, on ? GOLD[2] : col('#3a3560')); L.rect(x + 2, 23, 98, on ? 10 : 9, on ? col('#5a1c30') : DARK); text(L, s, x + 51, 24, on ? GOLD[1] : GREY, 1, .5); });
    text(L, '←', 78, 24, GOLD[2], 1, .5); text(L, '→', 307, 24, GOLD[2], 1, .5);
    this.tab === 2 ? this.drawTouch(L) : this.tab ? this.drawPad(L, this.held()) : this.drawKeys(L, this.held());
    this.LISTS.forEach(([name, rows], i) => { const x = i ? 197 : 5, r = x + 182; text(L, name, x, 103, GOLD[1]); L.rect(x, 112, 182, 1, col('#3a3560')); rows.forEach(([s, k], j) => { const y = 113 + j * 10; text(L, this.tab === 2 ? s.replace(' (40 MOCY)', '') : s, x, y + 1, WHITE); this.combo(L, k, r, y); }); });
    if (Touch.on) { Touch.button(L, '← WRÓĆ', 3, 3, 66, 26, false); this.boxes.push({ x: 0, y: 0, w: 74, h: 34, go: () => this.close() }); return; }
    this.boxes.push({ x: 120, y: 202, w: 144, h: 14, go: () => this.close() }); text(L, `←→ ZAKŁADKA  ${this.tab ? 'B' : 'ESC'} = WRÓĆ`, 192, 206, col('#8a84b0'), 1, .5);
  },
  drawTouch(L) {
    const C = this.COL, grey = col('#b8b4d0'), rim = col('#6a63a0'); L.disc(82, 68, 20, BLACK); L.disc(82, 68, 19, col('#2a2550')); L.ring(82, 68, 19, rim); L.disc(82, 68, 9, BLACK); L.disc(82, 68, 8, grey);
    text(L, '←', 69, 65, rim, 1, .5); text(L, '→', 96, 65, rim, 1, .5); text(L, 'SKOK', 82, 39, WHITE, 1, .5); text(L, 'KUCNIJ', 82, 91, WHITE, 1, .5); text(L, 'RUCH', 57, 65, WHITE, 1, 1); text(L, 'RUCH', 107, 65, WHITE);
    for (const [a, x] of [['B', 209], ['D', 246]]) { L.rect(x, 38, 34, 12, BLACK); L.rect(x + 1, 39, 32, 10, C[a]); this.ink(L, this.NAME[a], x + 17, 40); }
    const bt = (a, x, y) => { L.disc(x, y, 9, BLACK); L.disc(x, y, 8, C[a]); this.ink(L, this.KEY[2][a], x, y - 3); }; bt('H', 244, 61); bt('L', 230, 75); bt('S', 258, 75); bt('U', 244, 89);
    for (const [a, x, y] of [['H', 253, 61], ['S', 267, 75], ['U', 253, 89]]) { L.line(x + 1, y, 280, y, C[a]); text(L, this.NAME[a], 284, y - 3, C[a]); } L.line(208, 75, 220, 75, C.L); text(L, this.NAME.L, 204, 72, C.L, 1, 1);
  },
  drawKeys(L, on) {
    const K = this.KEY[0], mv = this.COL.u, k = (a, x, y, s, w = 24) => this.cap(L, x, y, w, 18, s, this.COL[a] || mv, on[a]);
    k('u', 70, 48, 'W'); k('l', 44, 68, 'A'); k('d', 70, 68, 'S'); k('r', 96, 68, 'D');
    text(L, 'SKOK', 82, 39, WHITE, 1, .5); text(L, 'RUCH', 28, 74, WHITE, 1, .5); text(L, 'KUCNIJ', 82, 89, WHITE, 1, .5); text(L, 'RUCH', 137, 74, WHITE, 1, .5);
    [['B', 'D', 'U'], ['L', 'H', 'S']].forEach((r, j) => r.forEach((a, i) => { const x = 206 + i * 58; k(a, x, 48 + j * 20, K[a]); text(L, this.NAME[a], x + 12, j ? 89 : 39, this.COL[a], 1, .5); }));
  },
  drawPad(L, on) {
    const C = this.COL, m = col('#4a4478'), m2 = col('#6a63a0'), hi = col('#8f88c8'), dk = col('#2a2550'), grey = col('#b8b4d0');
    // spusty i przyciski górne
    const sh = (x, y, w, s, c, o) => { L.rect(x - 1, y - 1, w + 2, 11, BLACK); L.rect(x, y, w, 9, o ? WHITE : c); this.ink(L, s, x + w / 2, y + 1); };
    // korpus: obrys, wypełnienie, światło
    for (const [g, c] of [[2, BLACK], [1, m2], [0, m]]) { for (const s of [-1, 1]) { L.disc(192 + s * 46, 72, 18 + g, c); L.poly([[192 + s * (65 + g), 72], [192 + s * (69 + g), 92 + g], [192 + s * 62, 99 + g], [192 + s * (52 - g), 97 + g], [192 + s * (34 - g), 84 + g], [192 + s * 34, 70]], c); } L.rect(146, 55 - g, 92, 31 + g * 2, c); }
    L.rect(150, 55, 84, 1, hi);
    sh(134, 35, 22, 'LT', m2); sh(130, 45, 28, 'LB', C.B, on.B); sh(228, 35, 22, 'RT', m2); sh(226, 45, 28, 'RB', C.D, on.D); // LT i RT są wolne
    // gałki i krzyżak
    const dir = on.l || on.r || on.d || on.nu, sx = on.l ? -2 : on.r ? 2 : 0, sy = on.nu ? -2 : on.d ? 2 : 0; L.disc(148, 67, 9, BLACK); L.disc(148, 67, 8, dk); L.disc(148 + sx, 67 + sy, 5.5, dir ? WHITE : grey);
    L.disc(210, 80, 7, BLACK); L.disc(210, 80, 6, dk); L.disc(210, 80, 4, m2);
    L.rect(167, 77, 17, 7, BLACK); L.rect(172, 72, 7, 17, BLACK); L.rect(168, 78, 15, 5, grey); L.rect(173, 73, 5, 15, grey); if (on.l) L.rect(168, 78, 5, 5, GOLD[1]); if (on.r) L.rect(178, 78, 5, 5, GOLD[1]); if (on.nu) L.rect(173, 73, 5, 5, GOLD[1]); if (on.d) L.rect(173, 83, 5, 5, GOLD[1]);
    L.rect(199, 62, 9, 5, BLACK); L.rect(200, 63, 7, 3, on.start ? WHITE : grey); L.rect(177, 62, 7, 4, dk);
    // przyciski akcji
    const bt = (x, y, s, c, o) => { L.disc(x, y, 6, BLACK); L.disc(x, y, 5, o ? WHITE : c); this.ink(L, s, x, y - 3); }; bt(236, 61, 'Y', C.H, on.H); bt(226, 69, 'X', C.L, on.L); bt(246, 69, 'B', C.S, on.S); bt(236, 77, 'A', C.U, on.U);
    // opisy z liniami
    const lab = (s, x, y, c, al, ...p) => { text(L, s, x, y - 3, c, 1, al); for (let i = 1; i < p.length; i++) L.line(...p[i - 1], ...p[i], c); };
    lab('BLOK', 104, 45, C.B, 1, [107, 45], [116, 45], [120, 49], [128, 49]); lab('RUCH', 104, 67, grey, 1, [107, 67], [138, 67]); lab('RUCH', 104, 90, grey, 1, [107, 90], [120, 90]); L.line(120, 90, 120, 80, grey); L.line(120, 80, 166, 80, grey);
    lab('UNIK', 278, 50, C.D, 0, [255, 50], [275, 50]); lab('CIĘŻKI', 278, 60, C.H, 0, [243, 60], [265, 60], [275, 60]); lab('MOC', 278, 70, C.S, 0, [253, 68], [268, 68], [270, 70], [275, 70]);
    lab('SUPERATAK', 278, 80, C.U, 0, [243, 78], [262, 78], [264, 80], [275, 80]); lab('LEKKI', 278, 91, C.L, 0, [226, 75], [226, 89], [228, 91], [275, 91]);
    text(L, 'PAUZA', 192, 38, grey, 1, .5); L.line(203, 47, 203, 61, grey);
    if (Pads.count()) text(L, 'PAD WYKRYTY', 5, 38, LVCOL[0]); else text(L, 'BRAK PADA', 5, 38, floor(Game.time / 30) & 1 ? GOLD[1] : GOLD[2]);
  }
};
