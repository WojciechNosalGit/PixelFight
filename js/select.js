'use strict';
// ───────── Ekran wyboru: lewa strona = gracz 1, prawa = gracz 2 / bot ─────────
const PORTRAIT = 27, tile = j => { const N = ROSTER.length + 1, n = Math.ceil(N / 2), r = j < n ? 0 : 1; return [193 - (r ? N - n : n) * PORTRAIT / 2 + (j - r * n) * PORTRAIT, 10 + r * 34]; }; // portrety w dwóch rzędach, żeby nie wchodziły na długie imiona; ostatni to znak zapytania
const SHORT = { kbA: 'KLAWIATURA', touch: 'DOTYK', pad0: 'PAD 1', pad1: 'PAD 2', cpu: 'BOT' };
const SHADE = ramp('#4a4478', '#3a3560', '#2b2748', '#1f1b36', '#141126'); // sylwetka losowej postaci
const LEVELS = ['ŁATWY', 'NORMALNY', 'TRUDNY'], LVCOL = [col('#6fe07a'), col('#ffc83a'), col('#ff5040')];
// klawiatura ekranowa do wpisania nazwy padem; ostatni rząd to trzy szerokie klawisze: [od kolumny, ile kolumn, napis, przycisk pada, kolor]
const VKEYS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL-', 'ZXCVBNM.!?', 'ĄĆĘŁŃÓŚŹŻ+'];
const VACT = [[0, 3, 'SPACJA', 'Y', 'H'], [3, 3, 'USUŃ', 'X', 'L'], [6, 4, 'OK', 'START', '']];
const Sel = {
  row: [0, 0], ready: [false, false], go: 0, prev: {}, boxes: [], foc: {}, last: {}, want: [0, 0], edit: null, side: 0,

  open(src) {
    const c = Game.cfg, pads = Pads.count(); this.foc = {}; this.last = {}; this.want = [0, 0]; this.edit = null; this.side = 0; Arena.on = false; if (Mode.train) c.any[1] = false;  if (Touch.on) Touch.wide(); else
    if (!Net.on && !c.touched && pads === 1 && src) c.dev = [src, 'kbA']; // menu obsłużone padem = pad jest graczem 1
    if (!Touch.on && !Net.on) c.dev.forEach((d, i) => { if (d.startsWith('pad') && !Pads.get(+d[3])) c.dev[i] = c.dev[1 - i] === 'kbA' ? 'cpu' : 'kbA'; }); // klawiatura jest jedna
    this.row = [0, 0]; this.ready = [false, false]; this.go = 0; this.prev = {}; for (let i = 0; i < 2; i++) this.prev['pad' + i] = this.pad(i);
    Game.demo = false; Stage.theme = irnd(0, 2); Game.f = [0, 1].map(i => this.make(i)); Game.startRound(); Game.phase = 'select'; Game.mode = 'select'; Snd.intensity = 0;
    for (const f of Game.f) this.place(f); Cam.x = SW / 2; Cam.y = 167; Cam.z = 1.5; Cam.roll = 0;
  },
  // losowa postać, dla gracza i dla bota: cfg.any mówi, że wybrano „LOSOWY”, a cfg.ch trzyma wtedy tylko sylwetkę. Prawdziwe losowanie jest w chwili startu walki, online robi je gospodarz
  any(i) { return Game.cfg.any[i]; },
  // zbroja: 0 zwykła, 1 drugi kolor na pojedynek lustrzany, 2 i 3 zdobyte w Wieży (tylko dla ludzi i nie online)
  skins(i) { const c = Game.cfg; return Net.on || c.dev[i] === 'cpu' || this.any(i) ? [0] : Tower.skins(c.ch[i]); },
  skin(i) { const k = Tower.data.skin[i]; return this.skins(i).includes(k) ? k : 0; },
  alt(i) { const c = Game.cfg, same = c.ch[0] === c.ch[1], a = this.skin(i); return a && !(i && same && this.skin(0) === a) ? a : i && same ? 1 : 0; },
  locked(i) { return Mode.tower && !i && !this.any(0) && !Tower.has(Game.cfg.ch[0]); }, // w kampanii postać trzeba najpierw uwolnić
  draft() { for (const i of [0, 1]) if (this.any(i)) Game.cfg.ch[i] = ROSTER[irnd(0, ROSTER.length - 1)]; },
  spin(i) { const c = Game.cfg, n = ROSTER.length; let j = ROSTER.indexOf(c.ch[i]); do j = (j + 1) % n; while (ROSTER[j] === c.ch[1 - i]); c.ch[i] = ROSTER[j]; const f = Game.f[i] = this.make(i); this.place(f); f.set_('move'); if (this.ready[i]) this.cheer(f); },
  make(i) { const c = Game.cfg, f = new Fighter(i, c.ch[i], this.alt(i), 'cpu'); if (this.any(i)) { f.mask = true; f.tint = SHADE; f.tintK = 1; } else if (this.locked(i)) { f.tint = SHADE; f.tintK = 1; } return f; },
  place(f) { f.lock = true; f.x = this.home(f); for (const c of [f.cape, f.plume]) if (c) for (const p of c) p.x += f.x - (SW / 2 + (f.side ? 75 : -75)); f.J = solve(f.pose); f.build(); },
  home(f) { return SW / 2 + (f.side ? 66 : -66); },
  // podmiana podglądu + krótki pokaz ciosu
  refresh(i) {
    for (const j of [0, 1]) { const o = Game.f[j], alt = this.alt(j); if (j !== i && o.S === STYLES[Game.cfg.ch[j]][alt]) continue; const f = Game.f[j] = this.make(j); this.place(f); f.set_('move'); Fx.ring(f.x, GROUND - 32, f.S.en, 52, 18); Fx.sparks(f.x, GROUND - 32, f.S.en, 22, 5); if (j === i) this.show(f); if (this.ready[j]) this.cheer(f); }
  },
  show(f) { f.start(pick(['L1', 'H', 'L3'])); f.showT = 0; },
  cheer(f) { f.play([[12, POSE.win, 'back']]); f.gcT = 1; f.mcT = .8; f.aura = 1; },
  // bot nie ma własnego "gotowy" (chyba że grają dwa boty)
  rows(i) { const v = Game.cfg.dev; if (Net.on) return ['name', 'ch', 'go']; const sk = this.skins(i).length > 1 ? ['skin'] : []; if (Mode.kind) return i ? Mode.tower ? ['lvl'] : ['ch'] : Touch.on ? ['name', 'ch', 'go'] : ['name', 'ch', ...sk, 'dev', 'go']; if (Touch.on) return i ? ['ch', 'lvl'] : ['name', 'ch', 'go']; /* na telefonie zawsze gracz z botem */ return v[i] !== 'cpu' ? ['who', 'name', 'ch', ...sk, 'dev', 'go'] : v[1 - i] === 'cpu' && !i ? ['who', 'ch', 'lvl', 'go'] : ['who', 'ch', 'lvl']; },

  change(i, d, src) {
    const c = Game.cfg, r = this.rows(i)[this.row[i]]; if (this.ready[i]) return;
    if (r === 'ch') { const n = ROSTER.length + 1, j = ((this.any(i) ? ROSTER.length : ROSTER.indexOf(c.ch[i])) + d + n) % n; c.any[i] = j === ROSTER.length; if (!c.any[i]) c.ch[i] = ROSTER[j]; this.refresh(i); if (Net.on) Net.tell(); }
    else if (r === 'skin') this.dress(i, d);
    else if (r === 'lvl') c.lvl[i] = (c.lvl[i] + d + 3) % 3;
    else if (r === 'who') { // gracz <-> bot; człowiek dostaje pierwsze wolne sterowanie
      const free = q => q && q !== c.dev[1 - i] && (!q.startsWith('pad') || Pads.get(+q[3]));
      const nd = c.dev[i] === 'cpu' ? [src, 'pad0', 'pad1', 'kbA'].find(free) : 'cpu'; if (!nd) { this.want[i] = 240; Snd.play('deny'); return; } // klawiatura zajęta, a pada brak
      c.dev[i] = nd; c.touched = 1; this.foc = {}; for (const j of [0, 1]) { if (this.ready[j]) this.unready(j); this.row[j] = min(this.row[j], this.rows(j).length - 1); }
    } else if (r === 'dev') {
      // niepodłączonych padów nie ma na liście; z odłączonego pada schodzi się na wolne sterowanie (bez zamiany)
      const o = 1 - i, ms = this.missing(i), L = DEVICES.filter(q => q === c.dev[i] || (q !== 'cpu' && !((this.ready[o] || ms) && q === c.dev[o]) && (!q.startsWith('pad') || Pads.get(+q[3])))), n = L[(L.indexOf(c.dev[i]) + d + L.length) % L.length];
      if (ms && L.length < 2) { c.dev[i] = 'cpu'; this.row[i] = 0; Snd.play('move'); return; } // odłączony pad, a klawiatura zajęta: miejsce przejmuje bot
      if (n === c.dev[o]) c.dev[o] = c.dev[i]; c.dev[i] = n; c.touched = 1; this.foc = {}; // zajęte sterowanie = zamiana
    } else return;
    Snd.play('move');
  },
  dress(i, d) { const L = this.skins(i), s = Tower.data.skin; s[i] = L[(L.indexOf(this.skin(i)) + d + L.length) % L.length]; Tower.write(); this.refresh(i); },
  confirm(i, d) {
    if (this.ready[i]) return; const R = this.rows(i), v = Game.cfg.dev; if (R[this.row[i]] === 'name') return this.rename(i, d); if (R[this.row[i]] === 'go' && this.locked(i)) { Snd.play('deny'); return; } if (R[this.row[i]] === 'go' && [i, 1 - i].some(j => this.missing(j) && (j === i))) { Snd.play('deny'); return; }
    if (R[this.row[i]] !== 'go') { if (this.row[i] < R.length - 1) { this.row[i]++; Snd.play('move'); } return; }
    for (const j of v[1 - i] === 'cpu' ? [i, 1 - i] : [i]) this.accept(j); Snd.play('ok'); if (Net.on) { v[i] = d || (Touch.on ? 'touch' : 'kbA'); Net.tell(); } // gra tym, czym zatwierdził
  },
  accept(j) { this.ready[j] = true; this.go = 0; const f = Game.f[j]; this.cheer(f); f.elec ? Cine.tipBolt(f) : Cine.jets(f, 12); },
  // ── zmiana nazwy: pisanie z klawiatury albo klawiatura ekranowa dla pada ──
  rename(i, d) { const n = Game.cfg.names[i], pad = !!d && (d.startsWith('pad') || d === 'touch'); this.edit = { i, d, pad, buf: n === 'GRACZ ' + (i + 1) ? '' : n, r: 1, c: 0, hold: {}, fl: 0 }; Snd.play('move'); },
  typed(e) { // zdarzenie klawisza w trakcie edycji (AltGr = polskie litery)
    const E = this.edit, k = e.key; if (k === 'Enter') { if (!e.repeat) this.save(); } else if (k === 'Escape') { this.edit = null; Snd.play('move'); } else if (k === 'Backspace') E.buf = E.buf.slice(0, -1);
    else if (k.length === 1 && e.ctrlKey === e.altKey) { const u = k.toUpperCase(); if ((FONT[u] || u === ' ') && E.buf.length < 10) E.buf += u; }
  },
  save() { const E = this.edit; let N = Game.cfg.names; N[E.i] = E.buf.trim() || 'GRACZ ' + (E.i + 1); if (Net.on) { N = Net.keep.names; N[0] = E.buf.trim() || 'GRACZ 1'; Net.tell(); } this.edit = null; if (this.rows(E.i)[this.row[E.i]] === 'name') this.row[E.i]++; try { localStorage.setItem('pixelfight-nazwy', JSON.stringify(N)); } catch (e) { } Snd.play('ok'); },
  padEdit(I) {
    const E = this.edit; if (I.start) return this.save(); if (I.back) { this.edit = null; Snd.play('move'); return; }
    if (I.u || I.d) E.r = (E.r + (I.d ? 1 : 5)) % 6;
    if (I.l || I.r) E.c = E.r < 5 ? (E.c + (I.r ? 1 : 9)) % 10 : VACT[(this.vact(E.c) + (I.r ? 1 : 2)) % 3][0];
    if (I.u || I.d || I.l || I.r) Snd.play('move');
    if (I.L) this.erase(); else if (I.H) this.type(' '); else if (I.ok) this.press();
  },
  vact(c) { return c < 3 ? 0 : c < 6 ? 1 : 2; },
  press() { const E = this.edit, a = this.vact(E.c); E.fl = 6; if (E.r < 5) this.type(VKEYS[E.r][E.c]); else if (a === 0) this.type(' '); else if (a === 1) this.erase(); else this.save(); },
  type(ch) { const E = this.edit; if (E.buf.length >= 10) { Snd.play('deny'); return; } E.buf += ch; Snd.play('move'); },
  erase() { const E = this.edit; if (!E.buf) return; E.buf = E.buf.slice(0, -1); Snd.play('move'); },
  drawKeys(L) {
    if (Touch.ui) return this.drawKeysT(L);
    const E = this.edit, x = E.i ? 196 : 4, y = 93, w = 184, T = Game.time, S = Game.f[E.i].S; this.boxes = [{ x, y, w, h: 122 }];
    L.rect(x, y, w, 122, BLACK); L.rect(x + 1, y + 1, w - 2, 120, S.trim[2]); L.rect(x + 2, y + 2, w - 4, 118, DARK);
    text(L, 'NAZWA', x + 7, y + 8, GREY); L.rect(x + 42, y + 4, 135, 14, BLACK);
    for (let i = 0; i < 10; i++) { const X = x + 50 + i * 12; if (E.buf[i]) text(L, E.buf[i], X, y + 8, GOLD[1]); if (i !== E.buf.length || floor(T / 16) & 1) L.rect(X, y + 16, 5, 1, i === E.buf.length ? GOLD[1] : col('#4a4478')); }
    const key = (r, c, n, s, btn, k) => {
      const on = E.r === r && (r < 5 ? E.c === c : this.vact(E.c) === this.vact(c)), X = x + 7 + c * 17, Y = y + 21 + r * 14, ww = n * 17 - 1; this.boxes.unshift({ r, c, x: X, y: Y, w: ww + 1, h: 14 });
      L.rect(X, Y, ww, 13, on ? GOLD[0] : BLACK); L.rect(X + 1, Y + 1, ww - 2, 11, on ? (E.fl ? WHITE : GOLD[2]) : col('#2f2960')); const q = on ? BLACK : WHITE, o = on ? 0 : BLACK;
      if (!btn) return text(L, s, X + ww / 2 + .5, Y + 3, q, 1, .5, o);
      const bw = btn.length * 6 + 1; L.rect(X + 2, Y + 2, bw, 9, k ? Help.COL[k] : col('#b8b4d0')); text(L, btn, X + 3, Y + 3, BLACK, 1, 0, 0); text(L, s, X + 2 + bw + (ww - 4 - bw) / 2 + 1, Y + 3, q, 1, .5, o);
    };
    VKEYS.forEach((v, r) => [...v].forEach((s, c) => key(r, c, 1, s))); for (const [c, n, s, btn, k] of VACT) key(5, c, n, s, btn, k); if (E.fl) E.fl--;
    const tip = (X, b, s, k) => { L.rect(X, y + 108, 9, 9, Help.COL[k]); text(L, b, X + 2, y + 109, BLACK, 1, 0, 0); text(L, s, X + 13, y + 109, GREY); }; tip(x + 27, 'A', 'WPISZ', 'U'); tip(x + 104, 'B', 'ANULUJ', 'S');
  },
  // klawiatura na cały ekran, pod palec
  drawKeysT(L) {
    const E = this.edit, B = this.boxes = []; L.rect(0, 0, W, H, BLACK); L.rect(0, 0, W, H, DARK); text(L, 'NAZWA', 60, 14, GREY); L.rect(106, 4, 172, 28, BLACK);
    for (let i = 0; i < 10; i++) { const X = 114 + i * 16; if (E.buf[i]) text(L, E.buf[i], X, 10, GOLD[1], 2); if (i !== E.buf.length || floor(Game.time / 16) & 1) L.rect(X, 28, 11, 1, i === E.buf.length ? GOLD[1] : col('#4a4478')); }
    const key = (r, c, n, s) => { const x = 4 + c * 37.7, y = 37 + r * 30, w = floor(n * 37.7) - 3, on = E.fl && E.r === r && (r < 5 ? E.c === c : this.vact(E.c) === this.vact(c)); B.push({ r, c, x, y, w: w + 3, h: 30 }); L.rect(x, y, w, 27, BLACK); L.rect(x + 1, y + 1, w - 2, 25, on ? GOLD[1] : col('#2f2960')); text(L, s, x + w / 2 + 1, y + (n > 1 ? 10 : 7), on ? BLACK : WHITE, n > 1 ? 1 : 2, .5, on ? 0 : BLACK); };
    VKEYS.forEach((v, r) => [...v].forEach((s, c) => key(r, c, 1, s))); for (const [c, n, s] of VACT) key(5, c, n, s); if (E.fl) E.fl--;
  },
  unready(i) { this.ready[i] = false; const f = Game.f[i]; f.gcT = f.mcT = 0; f.aura = 0; f.set_('move'); this.go = 0; },
  back(i) { if (this.go > 40) return; if (this.ready[i]) { this.unready(i); if (Game.cfg.dev[1 - i] === 'cpu' && this.ready[1 - i]) this.unready(1 - i); Snd.play('move'); if (Net.on) Net.tell(); } else this.quit(); },
  quit() { if (Net.on) return Net.leave(); Game.sel = 0; Game.newMatch(true); },

  pad(n) { const p = Pads.read(n); p.u = p.nu; return p; },
  missing(i) { const d = Game.cfg.dev[i]; return d.startsWith('pad') && !Pads.get(+d[3]); },
  // które miejsce obsługuje dane urządzenie; foc = gracz zszedł kursorem do ustawień bota
  homeOf(d) {
    if (Net.on) return Net.side; // online każde urządzenie steruje moim panelem
    const v = Game.cfg.dev, s = v.indexOf(d); if (s >= 0) return s; if (v[0] === 'cpu' && v[1] === 'cpu') return d === 'kbA' || this.last[d] !== undefined ? 0 : -1;
    if (d === 'kbA') return [this.missing(0) ? 0 : this.missing(1) ? 1 : -1, v.indexOf('cpu')].find(q => q >= 0) ?? -1; // panel z niewykrytym padem obsługuje klawiatura
    return v[this.last[d]] === 'cpu' ? this.last[d] : -1;
  },
  // drugi panel jest niczyj (bot albo odłączony pad): można zejść na niego kursorem
  cross(h) { return h >= 0 && (Game.cfg.dev[1 - h] === 'cpu' || this.missing(1 - h)); },
  sideOf(d) { const h = this.homeOf(d); return this.foc[d] && this.cross(h) ? 1 - h : h; },
  apply(d, I) {
    let s = this.sideOf(d); const v = Game.cfg.dev; if (Mode.kind && s < 0) { if (!Touch.on && d.startsWith('pad') && I.any && !this.ready[0]) { v[0] = d; Snd.play('ok'); } return; } // jedyny gracz przesiada się na pada
    if (s < 0) { // wolny pad dołącza do gry (najpierw na swoje poprzednie miejsce)
      if (Touch.on || !d.startsWith('pad') || !I.any) return; const t = [this.last[d], ...[1, 0].filter(j => this.missing(j)), 1, 0].find(j => j !== undefined && (v[j].startsWith('kb') || this.missing(j) || (v[j] === 'cpu' && (this.want[j] || !Game.cfg.touched))) && !this.ready[j]); if (t === undefined) return; v[t] = d; this.want[t] = 0; this.row[t] = 0; Game.cfg.touched = 1; Snd.play('ok'); return;
    }
    const n = this.rows(s).length, own = this.homeOf(d), bot = this.cross(own); this.last[d] = s;
    if (I.back) { if (own >= 0 && s !== own) { this.foc[d] = 0; Snd.play('move'); return; } return this.back(s); }
    if (this.ready[s]) return;
    if (I.u || I.d) {
      const r = this.row[s] + (I.d ? 1 : -1); Snd.play('move');
      if (bot && (r < 0 || r >= n)) { const o = 1 - s; this.foc[d] = o !== own; this.row[o] = r < 0 ? this.rows(o).length - 1 : 0; return; } this.row[s] = (r + n) % n;
    }
    if (I.l) this.change(s, -1, d); if (I.r) this.change(s, 1, d);
    if (I.ok) { if (bot && s !== own && this.row[s] === n - 1) { this.foc[d] = 0; this.row[own] = this.rows(own).length - 1; Snd.play('move'); } else this.confirm(s, d); }
  },
  tick() {
    if (Arena.on) { this.anim(); return Arena.tick(); }
    if (this.edit) {
      this.anim(); for (let n = 0; n < 2; n++) {
        const now = this.pad(n), was = this.prev['pad' + n] || {}, I = {}, E = this.edit; this.prev['pad' + n] = now; if (!E || E.d !== 'pad' + n) continue;
        for (const k of ['u', 'd', 'l', 'r', 'L', 'H', 'ok', 'back', 'start']) I[k] = now[k] && !was[k];
        for (const k of ['u', 'd', 'l', 'r', 'L']) { E.hold[k] = now[k] ? (E.hold[k] || 0) + 1 : 0; if (E.hold[k] > 20 && E.hold[k] % 5 === 0) I[k] = true; } // przytrzymanie powtarza
        this.padEdit(I);
      } return;
    }
    const K = Keys.hit;
    this.anim();
    if (this.ready[0] && this.ready[1]) { if (++this.go > 62) { if (!Net.on) Mode.picked(); else if (this.go === 63) Net.both(); return; } } if (this.go > 40) return;
    if (K.has('Escape')) { if (Net.on) this.back(Net.side); else if (this.ready[1]) this.back(1); else if (this.ready[0]) this.back(0); else this.quit(); return; }
    const has = (...k) => k.some(q => K.has(q)); // w menu działają też strzałki i Enter
    this.apply('kbA', { u: has('KeyW', 'ArrowUp'), d: has('KeyS', 'ArrowDown'), l: has('KeyA', 'ArrowLeft'), r: has('KeyD', 'ArrowRight'), ok: has('KeyF', 'Space', 'Enter', 'NumpadEnter'), back: has('KeyG', 'Backspace') }); if (Game.mode !== 'select') return;
    for (let n = 0; n < 2; n++) { const now = this.pad(n), was = this.prev['pad' + n] || {}, I = {}; for (const k of ['u', 'd', 'l', 'r', 'ok', 'back', 'any']) I[k] = now[k] && !was[k]; this.prev['pad' + n] = now; this.apply('pad' + n, I); if (Game.mode !== 'select') return; }
  },
  anim() {
    for (const i of [0, 1]) if (this.want[i] > 1) this.want[i]--; // 1 = napis zniknął, ale miejsce dalej czeka na pada
    for (const i of [0, 1]) if (!!Game.f[i].mask !== !!this.any(i)) this.refresh(i); else if (this.any(i) && Game.time % 40 === 0) this.spin(i);
    Game.shots.length = Game.zones.length = 0; Cam.tgt = { x: SW / 2, y: Arena.on ? 132 : 167, z: Arena.on ? 1 : 1.5, roll: 0, spd: Arena.on ? .1 : .2 };
    for (const f of Game.f) { f.x += (this.home(f) - f.x) * .12; f.power = 0; if (!this.ready[f.side] && !f.mask && f.st === 'move' && (f.showT = (f.showT || 0) + 1) > 260 + f.side * 90) this.show(f); }
  },

  draw(L) {
    if (Arena.on) return Arena.draw(L); const T = Game.time, c = Game.cfg; this.boxes = []; const box = (s, i, x, y, w, h) => this.boxes.push({ s, i, x, y, w, h });
    const tu = Touch.ui; text(L, !tu ? Mode.tower ? 'KAMPANIA: WYBIERZ WOJOWNIKA' : Mode.train ? 'TRENING: WYBIERZ POSTACIE' : 'WYBIERZ WOJOWNIKA' : this.side && !Net.on ? 'WYBIERZ POSTAĆ BOTA' : 'WYBIERZ SWOJĄ POSTAĆ', 192, 5, GOLD.slice(0, 3), 1, .5);
    // portrety wszystkich postaci ze znacznikami graczy
    [...ROSTER, '?'].forEach((k, j) => {
      const q0 = tile(j), x = floor(q0[0] + 1.5), y = q0[1] + 7, rn = k === '?', st = STYLES[k] && STYLES[k][0], lk = Mode.tower && !rn && !Tower.has(k), on = [0, 1].map(s => (!s || !Mode.tower) && (rn ? this.any(s) : !this.any(s) && c.ch[s] === k)); L.rect(x - 1, y - 1, 24, 24, BLACK); L.rect(x, y, 22, 22, on[0] || on[1] ? (rn ? col('#5a1c30') : st.cloth[3]) : DARK);
      if (rn) text(L, '?', x + 11.5, y + 4, on[0] || on[1] ? GOLD.slice(0, 3) : GREY, 2, .5); else st.map.map.forEach((r, v) => { for (let u = 0; u < 22; u++) { const p = st.pal[r[u]]; if (p) L.put(x + u, y + 2 + v, lk ? p === st.pal.e ? col('#8a84b8') : col('#3f3868') : p); } }); if (lk) padlock(L, x + 12, y + 11); if (!Net.on && Tower.data.done[k]) { Tower.star(L, x + 14, y + 1, BLACK); Tower.star(L, x + 14, y, Tower.data.done[k].lvl > 1 ? RED : GOLD[1]); } /* gwiazdka: Wieża zdobyta, czerwona na trudnym */
      [0, 1].forEach(s => { if (!on[s]) return; const q = (rn ? GOLD : Game.f[s].S.en)[floor(T / 10) & 1 ? 0 : 1], X = s ? x + 11 : x - 1, both = on[0] && on[1]; const x0 = both ? X : x - 1, w = both ? 12 : 24; L.rect(x0, y - 1, w, 1, q); L.rect(x0, y + 22, w, 1, q); if (!both || !s) L.rect(x - 1, y - 1, 1, 24, q); if (!both || s) L.rect(x + 22, y - 1, 1, 24, q); text(L, 'P' + (s + 1), both ? (s ? x + 24 : x - 1) : x + 11, y + 25, q, 1, both ? s : .5); });
    });
    for (const s of [0, 1]) {
      const f = Game.f[s], S = f.S, I = CHARS[c.ch[s]], rn = this.any(s), en = rn ? GOLD : S.en, bot = c.dev[s] === 'cpu', X = (x, w) => s ? W - x - w : x, rows = this.rows(s), tw = s && Mode.tower, act = ['kbA', 'pad0', 'pad1'].some(d => this.sideOf(d) === s) && !this.ready[s];
      text(L, tw ? TOWER_LEVEL[c.lvl[1]].s : bot ? Mode.train ? 'RYWAL' : 'BOT' : c.names[s], X(8, 0), 5, bot ? LVCOL[c.lvl[s]] : WHITE, 1, s); text(L, tw ? 'KAMPANIA' : rn ? 'LOSOWY' : f.name, X(8, 0), 16, [en[0], en[1], en[1], en[2]], 2, s); text(L, tw ? FLOORS + 1 + ' PIĘTER' : rn ? 'NIESPODZIANKA' : I.title, X(8, 0), 33, GREY, 1, s); if (rn && !this.go) text(L, '?', s ? 292 : 94, 84, GOLD.slice(0, 3), 5, .5);
      if (tw) { text(L, 'PRÓBY', X(8, 0), 48, WHITE, 1, 1); Tower.hearts(L, W - 44 - TOWER_LEVEL[c.lvl[1]].lives * 10, 48, 9, TOWER_LEVEL[c.lvl[1]].lives); } else ['SIŁA', 'SZYBK.', 'MAGIA'].forEach((n, j) => { const y = 46 + j * 10; text(L, n, X(8, 0), y, WHITE, 1, s); for (let k = 0; k < 5; k++) { L.rect(X(47 + k * 7, 6), y, 6, 6, BLACK); L.rect(X(48 + k * 7, 4), y + 1, 4, 4, !rn && k < I.stat[j] ? en[2] : col('#35305a')); } });
      if (tu) { this.panelT(L, s); continue; }
      // panel ustawień
      const px = s ? 196 : 4, py = 141, pw = 184; L.rect(px, py, pw, 74, BLACK); L.rect(px + 1, py + 1, pw - 2, 72, act ? S.trim[2] : col('#3a3560')); L.rect(px + 2, py + 2, pw - 4, 70, DARK);
      const lab = { who: 'KTO GRA', name: 'NAZWA', ch: 'POSTAĆ', dev: 'STEROWANIE', lvl: Mode.tower ? 'TRUDNOŚĆ' : 'POZIOM BOTA', skin: 'ZBROJA' }, gap = rows.length > 5 ? 9 : 11;
      rows.forEach((r, i) => {
        const y = py + 5 + i * gap, on = act && this.row[s] === i; box(s, i, px, y - 2, pw, gap);
        if (r === 'go') { const rd = this.ready[s], y2 = py + 5 + 4 * 11 + 1; this.boxes.pop(); box(s, i, px, y2 - 2, pw, 11); L.rect(px + 30, y2 - 2, pw - 60, 11, rd ? S.cloth[3] : on ? col('#5a1c30') : col('#221e40')); text(L, rd ? 'GOTOWY!' : this.locked(s) ? 'ZABLOKOWANA' : Net.on && s !== Net.side ? 'WYBIERA...' : 'GOTOWY?', px + pw / 2, y2, rd ? en[0] : on ? (floor(T / 14) & 1 ? GOLD[0] : GOLD[1]) : GREY, 1, .5); return; }
        if (on) L.rect(px + 3, y - (gap > 9 ? 2 : 1), pw - 6, gap - 1, col('#2f2960')); text(L, lab[r], px + 6, y, on ? GOLD[1] : GREY);
        const E = this.edit && this.edit.i === s && r === 'name' ? this.edit : null; if (E) { L.rect(px + 100, y - 2, pw - 104, 10, BLACK); text(L, E.buf + (floor(T / 16) & 1 ? '_' : ' '), px + 104, y, GOLD[1]); return; }
        const v = r === 'who' ? (bot ? 'BOT' : 'GRACZ') : r === 'name' ? c.names[s] : r === 'ch' ? (rn ? 'LOSOWY' : I.name) : r === 'dev' ? SHORT[c.dev[s]] + (this.missing(s) ? ' (BRAK)' : '') : r === 'skin' ? SKINS[this.skin(s)] : Mode.tower ? TOWER_LEVEL[c.lvl[s]].s : LEVELS[c.lvl[s]], k = r === 'lvl' ? LVCOL[c.lvl[s]] : on ? WHITE : col('#b8b4d0'); text(L, this.ready[s] || (Net.on && s !== Net.side) ? v : r === 'name' ? v + (on ? ' •' : '') : `← ${v} →`, px + pw - 6, y, k, 1, 1);
        if (r === 'lvl') for (let q = 0; q < 3; q++) { L.rect(px + 77 + q * 6, y + 1, 5, 6, BLACK); L.rect(px + 78 + q * 6, y + 2, 3, 4, q <= c.lvl[s] ? k : col('#35305a')); }
      });
      if (tw) Tower.reward(L, px + 6, px + pw - 6, py + 18, this.any(0) || this.locked(0) ? null : c.ch[0], c.lvl[1]);
      let ov = this.ready[s] ? (this.ready[1 - s] ? '' : 'CZEKA...') : bot && c.dev[1 - s] !== 'cpu' ? (this.want[s] > 1 ? 'DRUGI GRACZ: PODŁĄCZ PADA' : tw ? 'TRUDNOŚĆ: ZEJDŹ NIŻEJ ↓' : 'USTAW: ZEJDŹ NIŻEJ ↓') : bot ? 'STERUJE KOMPUTER' : ''; if (bot && !rows.includes('go')) text(L, tw ? 'POKONAJ WSZYSTKICH PO KOLEI' : Mode.train ? 'ZACHOWANIE ZMIENISZ W PAUZIE' : this.ready[s] ? 'BOT GOTOWY!' : 'STERUJE KOMPUTER', px + pw / 2, py + 48, this.ready[s] ? en[0] : GREY, 1, .5); const nm = act && rows[this.row[s]] === 'name'; if (this.edit && this.edit.i === s) ov = 'WPISZ NAZWĘ, ENTER = OK'; else if (this.locked(s)) ov = Tower.hint(c.ch[0]); else if (nm) ov = 'OK = ZMIEŃ NAZWĘ'; if (Net.on && s !== Net.side) ov = this.net(); const ms = this.missing(s); if (ms && !this.edit) ov = 'PAD ODŁĄCZONY, ZMIEŃ ← →'; text(L, ov, px + pw / 2, py + 62, (ms || this.want[s] > 1) && floor(T / 20) & 1 ? GOLD[1] : col('#8a84b0'), 1, .5);
    }
    if (Net.on && Net.noteT > 0) { Net.noteT--; L.rect(40, 84, 304, 24, BLACK); L.rect(41, 85, 302, 22, GOLD[2]); L.rect(42, 86, 300, 20, DARK); text(L, Net.note, 192, 93, GOLD[1], 1, .5); } else
    if (this.go) { if (this.go > 8) text(L, 'VS', 194, 84, [EN.fire[0], EN.fire[1], EN.fire[1], EN.fire[2], EN.fire[3]], this.go < 14 ? 8 : 6, .5); } else if (!(tu && this.skins(0).length > 1)) text(L, 'VS', 193, 92, GREY, 2, .5);
    if (this.edit && this.edit.pad) this.drawKeys(L);
  },
  net() { return 'RYWAL ONLINE' + (Net.ping ? ', PING ' + Net.ping + ' MS' : ''); },
  // panele pod palec: bez kursora, każdy przycisk działa od razu
  panelT(L, s) {
    const c = Game.cfg, rd = this.ready[0], T = Game.time, B = this.boxes, add = (x, y, w, h, go) => B.push({ x, y, w, h, go }), bt = (n, x, y, w, h, on, v, go) => { Touch.button(L, n, x, y, w, h, on, v); add(x - 1, y - 2, w + 2, h + 4, go); }, side = k => () => { if (rd) return; this.side = k; Snd.play('move'); };
    if (Net.on) {
      const m = Net.side, f = Game.f[s], S = f.S, x = s ? 196 : 4, ok = this.ready[s], mine = s === m; this.side = m;
      if (!mine) { L.rect(x, 142, 184, 72, BLACK); L.rect(x + 1, 143, 182, 70, col('#3a3560')); L.rect(x + 2, 144, 180, 68, DARK); text(L, c.names[s], x + 92, 154, WHITE, 1, .5); text(L, ok ? 'GOTOWY!' : 'WYBIERA...', x + 92, 171, ok ? S.en.slice(0, 3) : GREY, 2, .5); text(L, this.net(), x + 92, 196, col('#8a84b0'), 1, .5); return; }
      ROSTER.forEach((k, j) => add(...tile(j), PORTRAIT, 34, () => { if (ok || (c.ch[m] === k && !this.any(m))) return; c.any[m] = false; c.ch[m] = k; this.refresh(m); Net.tell(); Snd.play('move'); }));
      add(...tile(ROSTER.length), PORTRAIT, 34, () => { if (ok || this.any(m)) return; c.any[m] = true; this.refresh(m); Net.tell(); Snd.play('move'); });
      bt('NAZWA', x, 142, 90, 32, false, c.names[m], () => { if (!ok) this.rename(m, 'touch'); }); bt('← WYJDŹ', x + 94, 142, 90, 32, false, undefined, () => this.quit());
      L.rect(x, 179, 184, 35, BLACK); L.rect(x + 1, 180, 182, 33, ok ? S.en[1] : GOLD[2]); L.rect(x + 2, 181, 180, 31, ok ? S.cloth[3] : col('#5a1c30')); text(L, ok ? 'GOTOWY!' : 'WALCZ!', x + 92, 190, ok ? S.en.slice(0, 3) : floor(T / 14) & 1 ? EN.fire.slice(0, 3) : GOLD.slice(0, 3), 2, .5);
      add(x, 176, 184, 40, () => { if (ok) return this.back(m); this.row[m] = 2; this.confirm(m, 'touch'); }); return;
    }
    if (!s) {
      ROSTER.forEach((k, j) => add(...tile(j), PORTRAIT, 34, () => { if (rd || (c.ch[this.side] === k && !this.any(this.side))) return; c.any[this.side] = false; c.ch[this.side] = k; this.refresh(this.side); Snd.play('move'); }));
      add(...tile(ROSTER.length), PORTRAIT, 34, () => { if (rd || this.any(this.side)) return; c.any[this.side] = true; this.refresh(this.side); Snd.play('move'); });
      bt('NAZWA', 4, 142, 90, 32, false, c.names[0], () => { if (!rd) this.rename(0, 'touch'); }); bt('MOJA POSTAĆ', 98, 142, 90, 32, !this.side && !rd, this.any(0) ? 'LOSOWY' : CHARS[c.ch[0]].name, side(0));
      const S = Game.f[0].S; L.rect(4, 179, 184, 35, BLACK); L.rect(5, 180, 182, 33, rd ? S.en[1] : GOLD[2]); L.rect(6, 181, 180, 31, rd ? S.cloth[3] : col('#5a1c30')); if (this.locked(0)) { text(L, 'ZABLOKOWANA', 96, 186, GREY, 1, .5); text(L, Tower.hint(c.ch[0]), 96, 199, WHITE, 1, .5); } else text(L, rd ? 'GOTOWY!' : 'WALCZ!', 96, 190, rd ? S.en.slice(0, 3) : floor(T / 14) & 1 ? EN.fire.slice(0, 3) : GOLD.slice(0, 3), 2, .5);
      add(4, 176, 184, 40, () => { if (rd) return this.back(0); this.row[0] = this.rows(0).indexOf('go'); this.confirm(0, 'touch'); }); if (!rd) bt('← MENU', 162, 116, 60, 22, false, undefined, () => this.quit()); if (!rd && this.skins(0).length > 1) bt('ZBROJA', 162, 86, 60, 26, false, SKINS[this.skin(0)], () => { this.dress(0, 1); Snd.play('move'); });
      add(0, 60, 160, 80, side(0)); if (!Mode.tower) add(224, 60, 160, 80, side(1));
    } else {
      if (!Mode.train) (Mode.tower ? TOWER_LEVEL.map(q => q.s) : LEVELS).forEach((n, q) => bt(n, 196 + q * 62, 142, 60, 32, c.lvl[1] === q, undefined, () => { if (rd) return; c.lvl[1] = q; Snd.play('move'); })); if (Mode.tower) { L.rect(196, 179, 184, 35, BLACK); L.rect(197, 180, 182, 33, DARK); Tower.reward(L, 204, 372, c.lvl[1] ? 188 : 193, this.any(0) || this.locked(0) ? null : c.ch[0], c.lvl[1]); } else bt(Mode.train ? 'RYWAL' : 'POSTAĆ BOTA', 196, Mode.train ? 160 : 179, 184, 35, !!this.side && !rd, this.any(1) ? 'LOSOWY' : CHARS[c.ch[1]].name, side(1));
    }
  },
  at(e, B = this.boxes) { const r = screen_.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; const b = B.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); return b && { ...b, left: x - b.x < b.w * .62 }; },
  hover(e) { if (Arena.on) return Arena.hover(e); let b = this.at(e); const E = this.edit; if (b && Net.on && b.s === 1 - Net.side) b = null; if (E && E.pad && b && b.r !== undefined) { E.r = b.r; E.c = b.c; } if (b && b.i !== undefined && !E && !this.ready[b.s]) this.row[b.s] = b.i; },
  click(e) { if (Arena.on) return Arena.click(e); const b = this.at(e); if (this.edit) { if (!this.edit.pad || !b) this.save(); else if (b.r !== undefined) { this.edit.r = b.r; this.edit.c = b.c; this.press(); } return; } if (!b || this.go > 40 || (Net.on && b.s === 1 - Net.side)) return; if (b.go) return b.go(); if (this.ready[b.s]) return this.back(b.s); this.row[b.s] = b.i; if (this.rows(b.s)[b.i] === 'go' || this.rows(b.s)[b.i] === 'name') this.confirm(b.s); else this.change(b.s, b.left ? -1 : 1); }
};
