'use strict';
// ───────── Wieża: każda postać po kolei na swojej arenie, coraz trudniejsze boty, na szczycie własny cień ─────────
const TOWER_LEVEL = [ // jak bot gra na kolejnych piętrach (od której części drogi) i jak mocny jest boss: siła, otrzymywane obrażenia
  { s: 'ŁATWA', lives: 5, steps: [[0, 0], [.7, 1]], boss: [1, 1, .95] },
  { s: 'NORMALNA', lives: 3, steps: [[0, 0], [.25, 1], [.8, 2]], boss: [2, 1.05, .9] },
  { s: 'TRUDNA', lives: 2, steps: [[0, 1], [.25, 2]], boss: [2, 1.15, .8] }];
const TOWER_HOME = { vaelis: 'MIASTO', kage: 'WIŚNIE', ankhar: 'GROBOWIEC', morgrath: 'WULKAN', nekros: 'CMENTARZ', isvara: 'TWIERDZA', zhaira: 'DŻUNGLA', gorvald: 'KUŹNIA' }; // short z ARENAS; kto nie ma domu, walczy na losowej
const SAVES = 6; // ile kampanii można mieć zapisanych naraz
const mixCol = (a, b, k) => (255 << 24 | lerp(a >> 16 & 255, b >> 16 & 255, k) << 16 | lerp(a >> 8 & 255, b >> 8 & 255, k) << 8 | lerp(a & 255, b & 255, k)) >>> 0;
const Tower = {
  stage: 'map', run: null, data: { done: {}, skin: [0, 0], saves: [] }, pick: '', v: 0, t: 0, won: false, prize: '', last: null,

  // ── zapis w przeglądarce ──
  load() {
    try {
      const o = JSON.parse(localStorage.getItem('pixelfight-wieza')) || {}, D = this.data; for (const c of ROSTER) { const d = o.done && o.done[c]; if (d && [0, 1, 2].includes(d.lvl) && d.time > 0) D.done[c] = { lvl: d.lvl, time: d.time, loss: d.loss | 0 }; }
      if (Array.isArray(o.skin)) D.skin = [0, 1].map(i => [0, 2, 3].includes(o.skin[i]) ? o.skin[i] : 0);
      const old = o.run ? [o.run] : []; for (const r of (Array.isArray(o.saves) ? o.saves : old).slice(0, SAVES)) if (r && ROSTER.includes(r.ch) && TOWER_LEVEL[r.lvl] && Array.isArray(r.order) && r.order.length && r.order.every(c => ROSTER.includes(c) && c !== r.ch) && r.f >= 0 && r.f <= r.order.length && r.lives > 0) D.saves.push({ at: +r.at || 0, ch: r.ch, lvl: r.lvl, order: r.order, f: r.f | 0, lives: min(r.lives | 0, 5), loss: r.loss | 0, time: r.time | 0, skin: this.skins(r.ch).includes(r.skin) ? r.skin : 0 });
    } catch (e) { }
  },
  save() { if (this.kept) this.run.at = Date.now(); this.write(); },
  get kept() { return !!this.run && this.data.saves.includes(this.run); }, // czy bieżąca kampania ma swój zapis
  drop(r) { this.data.saves = this.data.saves.filter(q => q !== r); this.write(); },
  write() { try { localStorage.setItem('pixelfight-wieza', JSON.stringify(this.data)); } catch (e) { } },
  skins(c) { const d = this.data.done[c]; return d ? d.lvl > 1 ? [0, 2, 3] : [0, 2] : [0]; }, // odblokowane zbroje postaci

  // ── przebieg ──
  get N() { return this.run.order.length + 1; }, get boss() { return !!this.run && this.run.f === this.run.order.length; },
  open(src) { Mode.enter('tower', src); this.run = null; if (this.data.saves.length) this.list(''); else Mode.select(); },
  anew(src) { Mode.enter('tower', src); this.run = null; if (this.data.saves.length < SAVES) Mode.select(); else this.list('full'); },
  // lista zapisów; pick: '' = wczytaj, 'del' = usuń, 'full' = usuń, żeby zrobić miejsce na nową kampanię
  list(pick) { this.data.saves.sort((a, b) => b.at - a.at); this.pick = pick; this.show('load'); },
  choose(r) {
    if (!this.pick) { this.run = r; this.v = r.f; return this.show('map'); }
    Game.ask(CHARS[r.ch].name + ', ' + this.where(r), () => { this.drop(r); if (this.pick === 'full') return Mode.select(); if (this.data.saves.length) this.list(''); else this.menu(); }, 'USUNĄĆ ZAPIS?', 'TEGO NIE DA SIĘ COFNĄĆ');
  },
  back() { if (this.stage === 'load' && this.pick === 'del') this.list(''); else this.menu(); },
  where(r) { return r.f >= r.order.length ? 'SZCZYT WIEŻY' : `PIĘTRO ${r.f + 1} Z ${r.order.length + 1}`; },
  when(t) { if (!t) return ''; const d = new Date(t), n = new Date(), z = q => String(q).padStart(2, '0'); return (d.toDateString() === n.toDateString() ? 'DZIŚ' : z(d.getDate()) + '.' + z(d.getMonth() + 1)) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); },
  // lista ma dwie kolumny, więc strzałki chodzą po siatce
  nav(I) { const n = this.data.saves.length, N = this.items().length, G = []; for (let i = 0; i < n; i += 2) G.push(i + 1 < n ? [i, i + 1] : [i]); G.push(N - n > 1 ? [n, n + 1] : [n]); let r = G.findIndex(g => g.includes(Game.sel)), c = G[r].indexOf(Game.sel); if (I.u || I.d) r = (r + (I.d ? 1 : -1) + G.length) % G.length; else if (I.l || I.r) c = 1 - c; else return; Game.sel = G[r][min(c, G[r].length - 1)]; Snd.play('move'); I.u = I.d = I.l = I.r = false; },
  begin() { // po wyborze postaci
    const c = Game.cfg, i = c.any[0] ? irnd(0, ROSTER.length - 1) : ROSTER.indexOf(c.ch[0]), ch = ROSTER[i], order = ROSTER.filter(k => k !== ch); for (let k = order.length - 1; k > 0; k--) { const q = irnd(0, k); [order[k], order[q]] = [order[q], order[k]]; }
    this.run = { ch, lvl: c.lvl[1], order, f: 0, lives: TOWER_LEVEL[c.lvl[1]].lives, loss: 0, time: 0, skin: Sel.skin(0) }; this.data.saves.push(this.run); this.save(); this.v = -1; this.show('map');
  },
  show(s) { this.stage = s; this.t = 0; Game.demo = false; Game.mode = 'tower'; Game.sel = 0; Snd.intensity = 0; },
  level() { const k = this.run.f / (this.N - 1), q = TOWER_LEVEL[this.run.lvl]; return this.boss ? q.boss[0] : q.steps.filter(s => k >= s[0]).pop()[1]; },
  foe(i = this.run.f) { return i < this.run.order.length ? this.run.order[i] : this.run.ch; },
  alt(i) { const r = this.run; return !i ? r.skin : this.boss ? (r.skin === 3 ? 1 : 3) : 0; },
  fight() {
    const c = Game.cfg, r = this.run; c.ch = [r.ch, this.foe()]; c.any = [false, false]; c.lvl = [1, this.level()];
    const a = this.boss ? 0 : ARENAS.findIndex(q => q.short === TOWER_HOME[this.foe()]); Stage.arena = a >= 0 && Stage.ready(a) ? a : Stage.random(); Game.newMatch(false);
  },
  ready() { if (!this.boss) return; const b = Game.f[1], [, pw, tough] = TOWER_LEVEL[this.run.lvl].boss; b.info = { ...b.info, title: 'WŁADCA WIEŻY', pw: b.info.pw * pw, tough: (b.info.tough || 1) * tough }; b.name = 'TWÓJ CIEŃ'; },
  over(w) {
    const r = this.run, d = this.data.done[r.ch]; this.won = !w.side; this.last = r; this.prize = ''; if (!this.won) return this.lose();
    if (this.boss) { // wieża zdobyta: liczy się najtrudniejszy poziom, a na nim najlepszy czas
      const was = this.skins(r.ch); if (!d || r.lvl > d.lvl || (r.lvl === d.lvl && r.time < d.time)) this.data.done[r.ch] = { lvl: r.lvl, time: r.time, loss: r.loss }; const got = this.skins(r.ch).filter(k => !was.includes(k)); this.prize = got.map(k => SKINS[k]).join(' I '); if (got.length) this.data.skin[0] = got[got.length - 1]; r.f++; this.drop(r); return;
    }
    r.f++; this.save();
  },
  lose() { const r = this.run; r.lives--; r.loss++; if (r.lives > 0) this.save(); else this.drop(r); },
  giveUp() { this.last = this.run; this.lose(); this.v = this.run.f; this.show(this.run.lives > 0 ? 'map' : 'dead'); },
  menu() { if (this.kept) this.save(); this.run = null; Game.sel = 1; Game.newMatch(true); },
  fresh() { Game.cfg.lvl[1] = this.run.lvl; this.run = null; Mode.select(); },

  items() {
    const menu = { s: 'MENU', go: () => this.menu() }, out = { s: 'ZAPISZ I WYJDŹ', go: () => this.menu() }, fresh = { s: 'NOWA KAMPANIA', go: () => this.fresh() }, r = this.run;
    if (Game.mode === 'over') return this.won ? [{ s: 'DALEJ', go: () => this.show(r.f >= this.N ? 'end' : 'map') }] : r.lives > 0 ? [{ s: 'JESZCZE RAZ', go: () => this.fight() }, { s: 'WRÓĆ DO WIEŻY', go: () => { this.v = r.f; this.show('map'); } }, out] : [fresh, menu];
    if (Game.mode === 'pause') return [{ s: 'WRÓĆ DO WALKI', go: () => Game.resume() }, { s: 'STEROWANIE', go: src => Help.open('pause', src) }, { s: 'USTAWIENIA', go: () => Game.settings('pause') }, { s: 'PEŁNY EKRAN', go: () => fullscreen() }, { s: 'PODDAJ PIĘTRO', go: () => Game.ask('STRACISZ JEDNĄ PRÓBĘ', () => this.giveUp()) }, { s: 'ZAPISZ I WYJDŹ', go: () => Game.ask('NIE STRACISZ ŻADNEJ PRÓBY', () => this.menu(), 'ZAPISAĆ I WYJŚĆ?', 'TO PIĘTRO ZACZNIESZ OD NOWA') }];
    if (this.stage === 'load') return [...this.data.saves.map(q => ({ s: CHARS[q.ch].name, go: () => this.choose(q) })), ...(this.pick ? [] : [{ s: 'USUŃ ZAPIS', go: () => this.list('del') }]), { s: 'WRÓĆ', go: () => this.back() }];
    return this.stage === 'map' ? [{ s: 'WALCZ!', go: () => this.fight() }, out] : [fresh, menu];
  },
  overText() { const r = this.run, n = r.lives; return this.won ? r.f >= this.N ? 'WIEŻA ZDOBYTA!' : `PIĘTRO ${r.f} ZDOBYTE` : n > 0 ? (n === 1 ? 'ZOSTAŁA OSTATNIA PRÓBA' : `ZOSTAŁY ${n} PRÓBY`) : 'KONIEC PRÓB'; },

  // ── rysowanie ──
  clock(n) { const s = floor(n / 60); return floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); },
  hearts(L, x, y, n, all) { for (let i = 0; i < all; i++) { const X = x + i * 10, c = i < n ? RED : col('#35305a'); L.rect(X, y + 1, 7, 3, c); L.rect(X + 1, y, 2, 1, c); L.rect(X + 4, y, 2, 1, c); L.rect(X + 1, y + 4, 5, 1, c); L.rect(X + 2, y + 5, 3, 1, c); L.set(X + 3, y + 6, c); if (i < n) L.set(X + 1, y + 1, WHITE); } },
  star(L, x, y, c) { L.rect(x + 3, y, 1, 7, c); L.rect(x, y + 2, 7, 2, c); L.rect(x + 1, y + 4, 5, 1, c); L.set(x + 1, y + 5, c); L.set(x + 5, y + 5, c); },
  draw(L) {
    if (this.stage === 'load') return this.drawList(L);
    const r = this.run, T = Game.time, N = this.N, end = this.stage === 'end', FH = 42, aim = min(r.f, N - 1) + (end ? .75 : 0); this.t++; if (this.t > 14) this.v += (aim - this.v) * .06; if (abs(aim - this.v) < .004) this.v = aim;
    const v = this.v, k = clamp(v / (N - 1), 0, 1), low = ['#2a2350', '#3a2b5e', '#533468', '#74406c', '#9a5468', '#c4705e'].map(col), top = (end ? ['#3a5a9a', '#5f86bc', '#93b0cc', '#d8c8b4', '#ffdc9c', '#ffb868'] : ['#07060f', '#0d0a1e', '#170e2c', '#28102f', '#451330', '#6c1a30']).map(col);
    for (let i = 0; i < 6; i++) { const c = mixCol(low[i], top[i], k); L.rect(0, i * 36, W, 36, c); if (i) for (let d = 1; d < 6; d++) L.rect(0, i * 36 - d, W, 1, c, 14 - d * 2.4); }
    if (!end) for (let i = 0; i < 46; i++) { const x = (i * 97) % W, y = ((i * 61) % 230 + v * 9) % 230; if ((T + i * 13) % 150 > 14) L.set(x, y, i % 5 ? col('#8a86b8') : WHITE); }
    const my = 44 + v * 3; L.disc(152, my, 19, mixCol(col('#ffe8c0'), end ? col('#fff6d0') : col('#d83040'), k), 6); L.disc(152, my, 15, mixCol(col('#ffe8c0'), end ? col('#fff6d0') : col('#d83040'), k));
    for (let i = 0; i < 5; i++) { const y = 150 + i * 46 + v * 15 - 215 * (i & 1) + (i * 31) % 20, x = ((i * 83 + T * (.05 + i * .02)) % 300) - 60; if (y > -10 && y < H) for (const [a, b, w] of [[0, 0, 44], [9, -4, 24], [-6, 4, 58]]) L.rect(x + a, y + b, w, 4, mixCol(low[4], top[3], k), 9); }
    // ziemia
    const by = i => 178 - (i - v) * FH, g = by(0); if (g < H) { L.rect(0, g, W, H - g, col('#1c1630')); L.rect(0, g, W, 2, col('#5a4470')); for (let i = 0; i < 24; i++) L.poly([[i * 17 - 6, g + 1], [i * 17 + 2, g - 9 - (i * 7) % 13], [i * 17 + 10, g + 1]], col('#2a1f44')); }
    // piętra
    const X = 100, st = [col('#8a80a8'), col('#665c86'), col('#4c4468'), col('#383152'), col('#211c34')];
    for (let i = 0; i < N; i++) {
      const y = by(i), boss = i === N - 1, done = i < r.f, now = i === r.f, w = boss ? 46 : 41; if (y < -70 || y - FH > H) continue; const h = FH;
      L.rect(X - w - 1, y - h, w * 2 + 2, h, BLACK); L.rect(X - w, y - h, w * 2, h, st[2]); L.rect(X - w, y - h, 7, h, st[1]); L.rect(X + w - 9, y - h, 9, h, st[3]);
      for (let q = 0; q < 6; q++) for (let j = 0; j < 7; j++) { const bx = X - w + 8 + j * 12 + (q & 1) * 6; if (bx < X + w - 14) { L.rect(bx, y - h + 4 + q * 6, 11, 1, st[3]); if ((i * 5 + q * 3 + j) % 4 === 0) L.rect(bx, y - h + 5 + q * 6, 10, 4, st[1], 6); } }
      L.rect(X - w - 4, y - 4, w * 2 + 8, 4, BLACK); L.rect(X - w - 3, y - 4, w * 2 + 6, 1, st[0]); L.rect(X - w - 3, y - 3, w * 2 + 6, 2, st[1]);
      const fr = now && floor(T / 14) & 1 ? GOLD[0] : now ? GOLD[1] : boss ? col('#a02840') : done ? col('#b08a4a') : st[0], wx = X - 15, wy = y - 35; // okno z rywalem
      L.disc(X, wy + 8, 17, BLACK); L.rect(wx - 2, wy + 8, 34, 24, BLACK); L.disc(X, wy + 8, 16, fr); L.rect(wx - 1, wy + 8, 32, 23, fr); const ins = done ? col('#5a3a2c') : now ? col('#5a1c30') : boss ? col('#30081c') : col('#110e20'); L.disc(X, wy + 8, 14.5, ins); L.rect(wx + 1, wy + 8, 28, 21, ins);
      const S = STYLES[this.foe(i)][boss ? this.alt.call({ run: r, boss: true }, 1) : 0], mh = S.map.map.length, hid = !done && !now; headOf(L, S, X - 11, wy + 30 - mh, 1, hid ? p => p === S.pal.e ? boss ? RED : col('#6f66a0') : col('#241e3c') : done ? p => mixCol(p, col('#3a2a30'), .5) : 0);
      if (done) { L.line(X + 5, wy + 22, X + 9, wy + 27, BLACK, 5); L.line(X + 9, wy + 27, X + 18, wy + 14, BLACK, 5); L.line(X + 5, wy + 22, X + 9, wy + 27, LVCOL[0], 3); L.line(X + 9, wy + 27, X + 18, wy + 14, LVCOL[0], 3); }
      for (const s of [-1, 1]) { const tx = X + s * 27, ty = y - 20; L.rect(tx - 1, ty, 3, 8, col('#241a2c')); L.rect(tx - 2, ty - 1, 5, 2, st[0]); if (done || now || boss) { const f = sin(T * .3 + i * 2 + s) * 1.2, e = boss ? EN.gloom : EN.fire; L.disc(tx + .5, ty - 5, 9, e[3], 4); L.poly([[tx - 3, ty - 1], [tx + f, ty - 11], [tx + 4, ty - 1]], e[2]); L.poly([[tx - 1, ty - 1], [tx + f * .6, ty - 7], [tx + 2.5, ty - 1]], e[0]); } }
      if (boss) { const t = y - h; L.poly([[X - 52, t], [X, t - 46], [X + 52, t]], BLACK); L.poly([[X - 48, t - 1], [X, t - 43], [X + 48, t - 1]], col('#5a1830')); L.poly([[X, t - 43], [X + 48, t - 1], [X + 8, t - 1]], col('#3c1026')); for (let q = 1; q < 5; q++) L.line(X - 48 + q * 10, t - q * 9, X + 48 - q * 10, t - q * 9, col('#7a2440')); L.rect(X, t - 62, 1, 20, st[0]); const f = sin(T * .1) * 2; L.poly([[X + 1, t - 62], [X + 17, t - 58 + f], [X + 1, t - 52]], end ? GOLD[1] : RED); for (const s of [-1, 1]) { L.rect(X + s * 49 - 4, t - 14, 9, 14, BLACK); L.rect(X + s * 49 - 3, t - 13, 7, 13, st[1]); L.poly([[X + s * 49 - 5, t - 13], [X + s * 49, t - 27], [X + s * 49 + 5, t - 13]], col('#7a2440')); } }
    }
    // winda z graczem
    L.rect(26, 0, 1, 172, col('#8a80a8')); for (let y = floor(v * FH) % 6; y < 150; y += 6) L.rect(25, y, 3, 3, col('#5c547c')); const y0 = end ? 176 : 174; L.rect(8, y0, 38, 6, BLACK); L.rect(9, y0 + 1, 36, 2, GOLD[1]); L.rect(9, y0 + 3, 36, 2, GOLD[3]); if (!end) L.rect(45, y0 + 1, 11, 2, st[0]);
    const P = STYLES[r.ch][r.skin], ph = P.map.map.length; L.disc(27, 160, 18, P.en[3], 5); headOf(L, P, 16, 173 - ph);
    this.panel(L);
  },
  drawList(L) {
    const T = Game.time, it = this.items(), S = this.data.saves, low = ['#1a1638', '#241c48', '#33265a', '#4a3064', '#643c66', '#7c4a62'].map(col); low.forEach((c, i) => { L.rect(0, i * 36, W, 36, c); if (i) for (let d = 1; d < 6; d++) L.rect(0, i * 36 - d, W, 1, c, 14 - d * 2.4); }); for (let i = 0; i < 46; i++) if ((T + i * 13) % 150 > 14) L.set((i * 97) % W, (i * 61) % 170, i % 5 ? col('#8a86b8') : WHITE);
    text(L, this.pick === 'full' ? 'BRAK MIEJSCA, USUŃ JEDEN ZAPIS' : this.pick ? 'KTÓRY ZAPIS USUNĄĆ?' : 'WCZYTAJ KAMPANIĘ', 192, 10, this.pick ? [WHITE, RED] : GOLD.slice(0, 4), 2, .5); Game.rows = [];
    S.forEach((r, i) => {
      const on = i === Game.sel, x = 8 + (i & 1) * 186, y = 32 + (i >> 1) * 48, w = 182, h = 44, q = TOWER_LEVEL[r.lvl], P = STYLES[r.ch][r.skin], R = x + w - 7; Game.rows.push([y - 2, y + h + 2, x - 2, x + w + 2]);
      L.rect(x, y, w, h, BLACK); L.rect(x + 1, y + 1, w - 2, h - 2, on ? this.pick ? RED : GOLD[1] : col('#4a4478')); L.rect(x + 2, y + 2, w - 4, h - 4, on ? col(this.pick ? '#3c1026' : '#2a2352') : DARK); L.rect(x + 5, y + 5, 34, 34, BLACK); L.rect(x + 6, y + 6, 32, 32, P.cloth[4]); L.disc(x + 22, y + 22, 14, P.en[3], 4); headOf(L, P, x + 11, y + 22 - (P.map.map.length >> 1));
      text(L, CHARS[r.ch].name, x + 45, y + 5, P.en.slice(0, 3), 2); text(L, this.where(r), x + 45, y + 22, WHITE); text(L, q.s, R, y + 22, LVCOL[r.lvl], 1, 1); this.hearts(L, x + 45, y + 32, r.lives, q.lives); text(L, this.when(r.at), R, y + 32, GREY, 1, 1);
    });
    const n = S.length, b = it.length - n, w = 120; for (let i = 0; i < b; i++) this.button(L, it[n + i].s, 192 - (b * (w + 6) - 6) / 2 + i * (w + 6), 181, w, Touch.on ? 28 : 18, n + i); if (!Touch.on && Game.mode === 'tower') text(L, '←→↑↓ WYBÓR  ENTER / A = OK  ESC / B = WRÓĆ', 192, 205, col('#8a84b0'), 1, .5);
  },
  // nagroda za ten poziom; zdobyta wcześniej jest szara (ch = null: postać jeszcze niewylosowana)
  reward(L, x, R, y, ch, lvl) { text(L, 'NAGRODA', x, y, GREY); (lvl > 1 ? [2, 3] : [2]).forEach((k, i) => { const has = !!ch && this.skins(ch).includes(k); text(L, SKINS[k] + ' ZBROJA' + (has ? ' (MASZ)' : ''), R, y + i * 11, has ? GREY : k > 2 ? EN.gloom[1] : GOLD[1], 1, 1); }); },
  panel(L) {
    const r = this.run, T = Game.time, N = this.N, x = 178, w = 200, q = TOWER_LEVEL[r.lvl], end = this.stage === 'end', dead = this.stage === 'dead', it = this.items(), lvc = LVCOL[r.lvl], R = x + w - 8; L.rect(x, 6, w, 204, BLACK); L.rect(x + 1, 7, w - 2, 202, GOLD[2]); L.rect(x + 2, 8, w - 4, 200, DARK);
    const big = (S, X, Y, f) => { const h = S.map.map.length * 3; L.rect(X - 3, Y - 3, 72, 72, BLACK); L.rect(X - 2, Y - 2, 70, 70, S.trim[2]); L.rect(X - 1, Y - 1, 68, 68, S.cloth[4]); L.disc(X + 33, Y + 36, 30, S.en[3], 4); headOf(L, S, X, Y + 33 - (h >> 1), 3, f); };
    if (end || dead) {
      const S = STYLES[r.ch][end ? this.prize.includes(SKINS[3]) ? 3 : 2 : r.skin]; text(L, end ? 'WIEŻA ZDOBYTA!' : 'KONIEC PRÓB', x + w / 2, 14, end ? GOLD.slice(0, 4) : [WHITE, RED], 2, .5); big(S, x + 12, 42); text(L, CHARS[r.ch].name, x + 86, 42, S.en.slice(0, 3), 2);
      const row = (s, v2, y, c = WHITE) => { text(L, s, x + 86, y, GREY); text(L, v2, R, y, c, 1, 1); }, mid = (s, y, c) => text(L, s, x + w / 2, y, c, 1, .5); row('POZIOM', q.s, 66, lvc); row(end ? 'CZAS WALKI' : 'ZDOBYTE PIĘTRA', end ? this.clock(r.time) : String(r.f), 79);
      if (end) { row('PORAŻKI', String(r.loss), 92); if (this.prize) { mid('NOWA ZBROJA: ' + this.prize, 120, floor(T / 14) & 1 ? GOLD[0] : GOLD[1]); mid('ZAŁOŻYSZ JĄ PRZY WYBORZE', 132, GREY); } if (this.data.done[r.ch].lvl < 2) mid('NA TRUDNEJ CZEKA MROCZNA', 145, LVCOL[2]); }
    } else {
      const boss = this.boss, foe = this.foe(), S = STYLES[foe][this.alt(1)], lv = this.level(), a = boss ? 'MIASTO ZAĆMIENIA' : (ARENAS.find(k => k.short === TOWER_HOME[foe]) || { name: 'LOSOWA ARENA' }).name;
      text(L, boss ? 'SZCZYT WIEŻY' : `PIĘTRO ${r.f + 1} Z ${N}`, x + 10, 14, GOLD.slice(0, 3), 2); this.hearts(L, x + 10, 34, r.lives, q.lives); text(L, 'PRÓBY', x + 14 + q.lives * 10, 34, GREY); text(L, q.s, R, 34, lvc, 1, 1);
      big(S, x + 12, 51); const X = x + 86; text(L, boss ? 'TWÓJ' : CHARS[foe].name, X, 51, S.en.slice(0, 3), 2); if (boss) text(L, 'CIEŃ', X, 68, S.en.slice(0, 3), 2);
      if (!boss) { const t = CHARS[foe].title.split(' '); t.forEach((s, i) => text(L, s, X, 69 + i * 9, GREY)); } else text(L, 'WŁADCA WIEŻY', X, 85, GREY);
      text(L, 'BOT', X, 97, GREY); text(L, LEVELS[lv], X + 24, 97, LVCOL[lv]); if (boss) text(L, 'DO 2 WYGRANYCH', X, 108, WHITE); else text(L, '1 RUNDA', X, 108, WHITE);
      text(L, a, x + 10, 127, col('#b8b4d0')); text(L, this.clock(r.time), R, 127, GREY, 1, 1); this.reward(L, x + 10, R, 139, r.ch, r.lvl);
    }
    Game.rows = []; const n = it.length, h = n > 2 ? 17 : 21, y0 = 205 - (n > 2 ? n * (h + 1) : h * 2 + 2); if (n < 3 && it.length === 2) it.forEach((b, i) => { const y = y0 - 2 + i * (h + 2); this.button(L, b.s, x + 8, y, w - 16, h, i); }); else it.forEach((b, i) => this.button(L, b.s, x + 8, y0 - 1 + i * (h + 1), w - 16, h, i));
  },
  button(L, s, x, y, w, h, i) { Touch.button(L, s, x, y, w, h, i === Game.sel); Game.rows.push([y, y + h, x, x + w]); }
};
Tower.load();
