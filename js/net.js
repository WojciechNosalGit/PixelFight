'use strict';
// ───────── Online: pokoje z kodem, połączenie bezpośrednie między przeglądarkami (PeerJS / WebRTC) ─────────
// Serwer PeerJS tylko pomaga graczom się odnaleźć. Gospodarz (strona 0) zakłada pokój, gość (strona 1) dołącza kodem.
const CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CODE_LEN = 5, ROOM = 'pixelfight-'; // bez I, O, 0 i 1, bo łatwo je pomylić
const Net = {
  on: false, stage: 'menu', side: 0, code: '', err: '', note: '', noteT: 0, ping: 0, pings: [], seen: 0, room: 0, m: 0, n: 0, asking: false, peer: null, conn: null, keep: null, beat: 0, limit: 0, try: 0,

  // ── ekran online ──
  open(err = '') { this.stage = 'menu'; this.err = err; Game.mode = 'online'; Game.sel = 0; this.lib().catch(() => { }); },
  go(stage) { this.stage = stage; Game.sel = 0; this.err = ''; },
  items() {
    const back = { s: 'WRÓĆ', go: () => this.back() };
    if (this.stage === 'menu') return [{ s: 'STWÓRZ POKÓJ', go: () => this.host() }, { s: 'DOŁĄCZ DO POKOJU', go: () => { this.code = ''; this.go('join'); } }, back];
    if (this.stage === 'host') return [...(this.link() ? [{ s: 'SKOPIUJ LINK', go: () => this.copy() }] : []), { s: 'ANULUJ', go: () => this.back() }];
    if (this.stage === 'join') return [...[...CODE].map(s => ({ s, go: () => this.put(s) })), { s: 'USUŃ', go: () => this.erase() }, { s: 'POŁĄCZ', go: () => this.join() }, back];
    return [{ s: 'ANULUJ', go: () => this.back() }];
  },
  back() { if (this.stage === 'menu') { Game.mode = 'menu'; Game.sel = 1; } else { const s = this.stage; this.drop(); this.go(s === 'busy' ? 'join' : 'menu'); } },
  put(s) { if (this.code.length < CODE_LEN) this.code += s; this.err = ''; if (this.code.length === CODE_LEN) Game.sel = CODE.length + 1; },
  erase() { this.code = this.code.slice(0, -1); this.err = ''; },
  // pisanie kodu na klawiaturze; true = klawisz zużyty
  typed(e) {
    if (this.stage !== 'join' || e.ctrlKey || e.altKey || e.metaKey) return false; if (e.key === 'Backspace') { this.erase(); return true; } if (e.key.length !== 1 || e.key === ' ') return false;
    const s = e.key.toUpperCase(); if (!e.repeat) { if (CODE.includes(s) && this.code.length < CODE_LEN) { this.put(s); Game.sel = CODE.length + 1; Snd.play('move'); } else Snd.play('deny'); } return true;
  },
  paste(s) { const q = this.read(s); if (this.stage === 'join' && q) { this.code = ''; for (const c of q) this.put(c); } },
  read(s) { const q = String(s).toUpperCase().replace(/^.*POKOJ=/, '').trim(); return q.length === CODE_LEN && [...q].every(c => CODE.includes(c)) ? q : ''; }, // kod albo cały link
  link() { return location.protocol.startsWith('http') && self === top ? location.href.split('#')[0] + '#pokoj=' + this.code : ''; }, // w ramce (itch.io) i z pliku link by nie zadziałał
  copy() { const say = s => { this.note = s; this.noteT = 150; }; try { navigator.clipboard.writeText(this.link()).then(() => say('LINK SKOPIOWANY'), () => say('NIE UDAŁO SIĘ SKOPIOWAĆ')); } catch (e) { say('NIE UDAŁO SIĘ SKOPIOWAĆ'); } },
  tick(I) {
    if (this.noteT > 0) this.noteT--; if (I.back) { this.back(); Snd.play('ok', '', 1); return; }
    if (this.stage === 'join' && (I.u || I.d || I.l || I.r)) { // siatka 8 x 4, pod nią trzy przyciski
      const n = CODE.length; let r = min(4, Game.sel >> 3), c = r < 4 ? Game.sel & 7 : Game.sel - n; if (I.l || I.r) c = (c + (I.r ? 1 : -1) + (r < 4 ? 8 : 3)) % (r < 4 ? 8 : 3);
      if (I.u || I.d) { const q = (r + (I.d ? 1 : 4)) % 5; if (q === 4) c = min(2, floor(c / 2.7)); else if (r === 4) c = [1, 4, 6][c]; r = q; } Game.sel = r < 4 ? r * 8 + c : n + c; Snd.play('move'); return;
    }
    if (this.stage === 'host' && Touch.on && (I.l || I.r)) I = { d: 1 }; Game.menuTick(I);
  },
  draw(L) {
    const it = this.items(), T = Game.time, dots = '.'.repeat(1 + floor(T / 25) % 3), R = Game.rows = [], bt = (i, x, y, w, h) => { const on = i === Game.sel; R[i] = [y, y + h, x, x + w]; if (Touch.on) return Touch.button(L, it[i].s, x, y, w, h, on); if (on) L.rect(x, y, w, h, col('#2c2658')); text(L, it[i].s, x + w / 2, y + ((h - 7) >> 1), on ? GOLD[1] : this.stage === 'join' ? WHITE : GREY, 1, .5); /* na komputerze sam napis, jak w menu głównym */ }, bad = y => { if (this.err) text(L, this.err, 192, y, RED, 1, .5); };
    text(L, 'GRA ONLINE', 192, 10, GOLD.slice(0, 4), 3, .5);
    if (this.stage === 'menu') { bad(46); it.forEach((_, i) => Touch.on ? bt(i, 92, 62 + i * 38, 200, 30) : bt(i, 100, 84 + i * 18, 184, 13)); text(L, 'POŁĄCZENIE BEZPOŚREDNIE: RYWAL MOŻE POZNAĆ TWÓJ ADRES IP', 192, 186, col('#8a84b0'), 1, .5); }
    else if (this.stage === 'host') {
      text(L, 'KOD POKOJU', 192, 46, GREY, 1, .5); L.rect(98, 58, 188, 46, BLACK); L.rect(99, 59, 186, 44, GOLD[2]); L.rect(100, 60, 184, 42, DARK); text(L, this.ready ? this.code : dots, 195, 64, GOLD.slice(0, 3), 5, .5);
      text(L, this.ready ? 'PODAJ GO DRUGIEMU GRACZOWI' : 'TWORZĘ POKÓJ', 192, 112, WHITE, 1, .5); if (this.ready) text(L, this.noteT > 0 ? this.note : 'CZEKAM NA RYWALA' + dots, 192, 125, this.noteT > 0 ? LVCOL[0] : GREY, 1, .5);
      it.forEach((_, i) => Touch.on ? bt(i, it.length > 1 ? 66 + i * 130 : 131, 146, 122, 32) : bt(i, 100, 150 + i * 18, 184, 13));
    } else if (this.stage === 'join') {
      text(L, 'WPISZ KOD', 74, 43, GREY); for (let i = 0; i < CODE_LEN; i++) { const x = 140 + i * 25; L.rect(x, 36, 22, 22, BLACK); L.rect(x + 1, 37, 20, 20, i === this.code.length ? GOLD[2] : col('#3a3560')); L.rect(x + 2, 38, 18, 18, DARK); if (this.code[i]) text(L, this.code[i], x + 12, 40, GOLD[1], 2, .5); } bad(62);
      for (let i = 0; i < CODE.length; i++) bt(i, 64 + (i & 7) * 32, 73 + (i >> 3) * 24, 31, 23); for (let i = 0; i < 3; i++) bt(CODE.length + i, 64 + i * 86, 173, 83, 27);
    } else { text(L, 'ŁĄCZĘ Z POKOJEM ' + this.code + dots, 192, 80, WHITE, 1, .5); Touch.on ? bt(0, 131, 120, 122, 32) : bt(0, 100, 112, 184, 13); }
    if (!Touch.on) text(L, 'STRZAŁKI = WYBÓR  ENTER / A = OK  ESC / B = WRÓĆ', 192, 206, col('#6f6a90'), 1, .5);
  },

  // ── połączenie ──
  lib() { return this.libP = this.libP || new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = 'js/lib/peerjs.min.js'; s.onload = ok; s.onerror = () => { this.libP = null; no(new Error('lib')); }; document.head.append(s); }); },
  host() { this.go('host'); this.ready = false; this.side = 0; this.tries = 0; this.make(); },
  make() {
    this.code = Array.from({ length: CODE_LEN }, () => pick(CODE)).join(''); this.start(ROOM + this.code, p => {
      p.on('open', () => { this.ready = true; clearTimeout(this.limit); });
      p.on('connection', c => { if (this.conn) { c.on('open', () => { c.send({ t: 'full' }); setTimeout(() => c.close(), 500); }); return; } this.wire(c); }); // pokój jest dla dwóch osób
    });
  },
  join() { if (this.code.length < CODE_LEN) { this.err = 'KOD MA 5 ZNAKÓW'; Snd.play('deny'); return; } this.go('busy'); this.side = 1; this.start(undefined, p => p.on('open', () => this.wire(p.connect(ROOM + this.code, { reliable: false, serialization: 'json' })))); },
  // każda próba ma swój numer: spóźnione zdarzenia porzuconych połączeń są pomijane
  start(id, set) {
    this.drop(); const n = this.try, live = f => (...a) => { if (n === this.try) f(...a); }; this.limit = setTimeout(live(() => this.fail('NIE UDAŁO SIĘ POŁĄCZYĆ, SPRÓBUJ PONOWNIE')), 20000);
    this.lib().then(live(() => {
      const p = this.peer = id ? new Peer(id, { debug: 0 }) : new Peer({ debug: 0 }), on = p.on.bind(p); p.on = (e, f) => on(e, live(f)); set(p);
      p.on('disconnected', () => { if (!this.on) setTimeout(live(() => { try { if (!p.destroyed && p.disconnected) p.reconnect(); } catch (e) { } }), 1500); });
      p.on('error', e => {
        if (e.type === 'unavailable-id' && ++this.tries < 5) return this.make(); if (this.on && e.type !== 'webrtc') return; // w trakcie gry serwer nie jest już potrzebny
        this.fail({ 'peer-unavailable': 'NIE MA TAKIEGO POKOJU', 'browser-incompatible': 'TA PRZEGLĄDARKA NIE OBSŁUGUJE GRY ONLINE' }[e.type] || 'BRAK POŁĄCZENIA Z SERWEREM POKOJÓW');
      });
    }), live(() => this.fail('NIE UDAŁO SIĘ WCZYTAĆ GRY ONLINE')));
  },
  wire(c) {
    const n = this.try; this.conn = c; const live = f => (...a) => { if (n === this.try && this.conn === c) f(...a); };
    c.on('open', live(() => { this.seen = performance.now(); this.send({ t: 'hi', v: this.print(), name: this.myName() }); clearInterval(this.beat); this.beat = setInterval(live(() => { this.send({ t: 'ping', n: performance.now() }); if (performance.now() - this.seen > 10000) this.lost(); if (this.on && Game.mode === 'select' && ++this.told % 4 === 0) this.tell(); }), 250); }));
    c.on('data', live(m => { this.seen = performance.now(); if (m && typeof m === 'object') this.got(m); })); c.on('close', live(() => this.lost())); c.on('error', live(() => this.lost()));
  },
  send(m) { try { if (this.conn && this.conn.open) this.conn.send(m); } catch (e) { } },
  lost() { if (this.on) this.fail('RYWAL SIĘ ROZŁĄCZYŁ'); else if (this.side) this.fail('NIE UDAŁO SIĘ POŁĄCZYĆ'); else { clearInterval(this.beat); this.conn = null; } }, // gospodarz czeka dalej
  fail(s) { const st = this.stage; this.leave(); this.stage = st === 'busy' && !this.wasOn ? 'join' : 'menu'; Game.sel = this.stage === 'join' ? CODE.length + 1 : 0; this.err = s; Snd.play('deny'); },
  drop() { this.try++; clearTimeout(this.limit); clearInterval(this.beat); const p = this.peer; this.peer = this.conn = null; if (p) try { p.destroy(); } catch (e) { } },
  // koniec gry online: wracają ustawienia sprzed połączenia
  leave() { this.wasOn = this.on; this.asking = false; this.pings = []; this.ping = 0; this.drop(); if (!this.on) return; this.on = false; Object.assign(Game.cfg, this.keep); Sel.edit = null; Game.newMatch(true); this.open(); },

  // odcisk kodu walki: gracze z różnymi wersjami gry policzyliby różne walki. \r zależy od tego, skąd wzięto pliki
  print() {
    if (this.fp) return this.fp; const seen = new Set(), out = [], add = v => { if (typeof v === 'function') out.push(String(v)); else if (v && typeof v === 'object') { if (!seen.has(v)) { seen.add(v); for (const k of Object.keys(v)) { out.push(k); add(v[k]); } } } else out.push(String(v)); };
    for (const v of [MOVES, POSE, CHARS, MAGIC, EASE, Cine, Dice.next, Dice.rnd, Dice.irnd, Dice.pick, Fighter, sin, cos, atan2, pow, solve, jolt, joltAir, SHOT, ZONE, bigUlts, icicle, lungeTo, hurl, STONE_TIME, SLOW, SLOWED, Game.bomb, this.got, this.step, this.take, this.post, this.fight, this.sum, this.read]) add(v); for (const k in Game) if (typeof Game[k] === 'function') add(Game[k]);
    let h = 5381; for (const c of out.join('|').replace(/\r/g, '')) h = Math.imul(h, 33) ^ c.charCodeAt(0); return this.fp = (h >>> 0).toString(36);
  },

  // ── wspólny wybór postaci ──
  myName() { const k = (this.keep || Game.cfg).names[0]; return k === 'GRACZ 1' ? 'GRACZ ' + (this.side + 1) : k; },
  clean(s, i) { return [...String(s).toUpperCase()].filter(c => FONT[c] || c === ' ').join('').trim().slice(0, 10) || 'GRACZ ' + (i + 1); }, // dane od rywala: nigdy nie ufamy im w ciemno
  got(m) {
    const r = 1 - this.side, c = Game.cfg;
    if (m.t === 'ping') return this.send({ t: 'pong', n: m.n }); if (m.t === 'pong') { if (typeof m.n === 'number') { this.pings.push(clamp(performance.now() - m.n, 0, 9999)); if (this.pings.length > 12) this.pings.shift(); this.ping = round(this.pings.slice().sort((a, b) => a - b)[this.pings.length >> 1]); } return; }
    if (m.t === 'full') return this.fail('POKÓJ JEST PEŁNY');
    if (m.t === 'hi' && !this.on) { if (m.v !== this.print()) { this.send({ t: 'old' }); return setTimeout(() => this.fail('RYWAL MA INNĄ WERSJĘ GRY, ODŚWIEŻCIE STRONĘ'), 300); } return this.begin(this.clean(m.name, r)); }
    if (m.t === 'old') return this.fail('RYWAL MA INNĄ WERSJĘ GRY, ODŚWIEŻCIE STRONĘ'); if (!this.on) return;
    if (m.t === 'i') return this.take(m); if (m.t === 'room') { if (m.k > this.room) this.toRoom(m.k); return; }
    if (m.t === 'again') { if (m.m === this.m) { this.their = true; this.rematch(); } return; }
    if (m.t === 'sel' && Game.mode === 'select' && m.q > this.heard) { // wiadomości mogą przyjść w innej kolejności, liczy się najnowsza
      this.heard = m.q;      c.names[r] = this.clean(m.name, r); const any = !!m.any; // losowa postać rywala: ch to wtedy tylko migająca sylwetka
      if (any !== c.any[r] || (!any && ROSTER.includes(m.ch) && m.ch !== c.ch[r])) { if (Sel.ready[r]) Sel.unready(r); c.any[r] = any; if (!any && ROSTER.includes(m.ch)) c.ch[r] = m.ch; Sel.refresh(r); }
      if (!!m.ready !== Sel.ready[r]) { if (m.ready) Sel.accept(r); else Sel.unready(r); Snd.play(m.ready ? 'ok' : 'move'); }
    }
    if (m.t === 'arena' && Game.mode === 'select' && m.k === this.room && m.q > this.heard) { this.heard = m.q; if (!Arena.on && this.side) Arena.open(); if (Arena.on) { Arena.their = !!m.ok; Arena.go(); } return; }
    if (m.t === 'start' && this.side && m.m > this.m && Array.isArray(m.ch) && m.ch.every(k => ROSTER.includes(k))) this.fight(m);
  },
  begin(name) {
    clearTimeout(this.limit); const c = Game.cfg, me = this.side; this.on = true; this.m = this.room = this.told = this.q = 0; this.heard = 0; this.buf = {}; this.keep = { dev: c.dev, ch: c.ch, any: c.any, names: c.names, need: c.need };
    c.dev = ['net', 'net']; c.dev[me] = Touch.on ? 'touch' : 'kbA'; c.ch = ['vaelis', 'morgrath']; c.any = [false, false]; c.names = [name, name]; c.names[me] = this.myName(); Sel.open(); Snd.play('ok'); this.tell();
  },
  tell() { if (Arena.on) this.send({ t: 'arena', q: ++this.q, k: this.room, ok: Arena.done }); else this.send({ t: 'sel', q: ++this.q, name: Game.cfg.names[this.side], ch: Game.cfg.ch[this.side], any: Game.cfg.any[this.side], ready: Sel.ready[this.side] }); },
  // obaj gotowi: gospodarz otwiera wybór areny u obu, każdy wybiera swoją
  both() { if (!this.side) { Arena.open(); this.tell(); } },
  launch() { // opóźnienie dobrane do połączenia: przycisk musi zdążyć dolecieć, zanim nadejdzie jego klatka
    const d = clamp(Math.ceil((max(...this.pings, 0) / 2 + 6) / 16.7) + 1, 2, 9), c = Game.cfg, s = { t: 'start', m: this.m + 1, seed: irnd(1, 4294967295), d, ch: c.ch, need: c.need }; this.send(s); this.fight(s);
  },
  fight(s) {
    const c = Game.cfg; this.m = s.m; this.d = clamp(s.d | 0, 1, 12); c.ch = s.ch.slice(0, 2); c.need = clamp(s.need | 0, 1, 3); for (const k in this.buf) if (k < s.m) delete this.buf[k];
    this.n = this.wait = this.skip = this.adv = this.radv = this.acc = 0; this.asking = this.mine = this.their = false; this.loc = {}; this.rem = this.buf[s.m] = this.buf[s.m] || {}; this.sums = {}; this.rsums = this.buf['s' + s.m] = this.buf['s' + s.m] || {}; this.sent = this.last = this.d - 1; this.inp = [0, 0]; this.moved = performance.now();
    for (let i = 0; i < this.d; i++) this.loc[i] = this.rem[i] = 0; Game.sync(s.seed); Game.newMatch(false); Snd.play('gong');
  },

  // ── walka: obie strony liczą ją same, a przez sieć idą tylko przyciski ──
  // przyciski z klatki n działają w klatce n + d; bez przycisków rywala gra czeka
  local() { let k = 0; if (this.asking) return 0; const all = [readDevice('kbA'), Pads.read(0), Pads.read(1), Touch.on ? Touch.read() : {}]; ACT.forEach((a, i) => { if (all.some(o => o[a])) k |= 1 << i; }); return k; },
  read(side) { const o = {}; ACT.forEach((a, i) => { o[a] = !!(this.inp[side] >> i & 1); }); return o; },
  step() {
    const now = performance.now(); this.acc |= this.local();
    if (this.skip > 0) this.skip--; else if ((this.adv - this.radv) / 2 > .8) { this.skip = 25; return; } // ten, kto wyprzedza, co jakiś czas oddaje klatkę
    if (this.sent < this.n + this.d) { this.loc[++this.sent] = this.acc; this.acc = 0; this.post(); } else if (this.wait % 15 === 14) this.post();
    if (this.rem[this.n] === undefined) { this.wait++; if (now - this.moved > 20000 && Game.mode === 'fight') this.fail('RYWAL NIE ODPOWIADA'); return; }
    this.wait = 0; this.moved = now; const me = this.loc[this.n], he = this.rem[this.n]; this.inp = this.side ? [he, me] : [me, he]; Game.fightTick(); if (Game.mode === 'over') this.asking = false;
    delete this.loc[this.n - 20]; delete this.rem[this.n - 20]; if (this.n % 30 === 0) { this.sums[this.n] = this.sum(); this.check(this.n); } this.n++;
  },
  post() { const a = []; for (let i = max(0, this.sent - 9); i <= this.sent; i++) a.push(this.loc[i] || 0); const h = this.n - this.n % 30 - (this.n % 30 ? 0 : 30); this.send({ t: 'i', m: this.m, n: this.sent, a, v: round(this.adv * 100) / 100, h, s: this.sums[h] }); }, // z zapasem poprzednich klatek, gdyby coś zginęło
  take(m) {
    if (!Number.isInteger(m.m) || m.m < this.m || m.m > this.m + 1 || !Number.isInteger(m.n) || !Array.isArray(m.a) || m.a.length > 10) return; const cur = m.m === this.m, now = cur ? this.n : 0; if (m.n > now + 200) return;
    const B = this.buf[m.m] = this.buf[m.m] || {}; m.a.forEach((v, i) => { const k = m.n - m.a.length + 1 + i; if (k >= now && B[k] === undefined) B[k] = v & 1023; });
    const R = this.buf['s' + m.m] = this.buf['s' + m.m] || {}; if (m.s && Number.isInteger(m.h)) { R[m.h] = m.s; if (cur) this.check(m.h); }
    if (cur && m.n > this.last) { this.last = m.n; this.adv = this.adv * .9 + (this.sent - m.n - this.ping / 33.4) * .1; this.radv = +m.v || 0; }
  },
  // kontrola zgodności: co pół sekundy skrót stanu walki
  sum() { const r = [Dice.s, Game.phase, Game.clock, Game.shots.length]; for (const f of Game.f) r.push(f.x, f.y, f.vx, f.vy, f.hp, f.power, f.guard, f.st, f.t, f.mn, f.wins); let h = 5381; for (const c of r.join()) h = Math.imul(h, 33) ^ c.charCodeAt(0); return (h >>> 0) || 1; },
  check(k) { const a = this.sums[k], b = this.rsums[k]; if (!a || !b) return; for (const q in this.sums) if (+q < k) delete this.sums[q]; for (const q in this.rsums) if (+q < k) delete this.rsums[q]; if (a !== b) { this.bad = k; this.back2('WALKI SIĘ ROZJECHAŁY, ZAGRAJCIE JESZCZE RAZ'); } },
  // powrót obu graczy do wyboru postaci
  back2(note = '') { const k = this.room + 1; this.send({ t: 'room', k }); this.toRoom(k); if (note) { this.note = note; this.noteT = 300; } },
  toRoom(k) { this.room = k; this.asking = false; this.m++; Sel.open(); this.tell(); }, // nowy numer: spóźnione przyciski starej walki przepadają
  again() { if (this.mine) return; this.mine = true; this.send({ t: 'again', m: this.m }); this.rematch(); },
  rematch() { if (this.mine && this.their && !this.side && Game.mode === 'over') this.launch(); },
  overItems() { return [{ s: this.mine ? 'CZEKAM NA RYWALA' : this.their ? 'REWANŻ (RYWAL CHCE)' : 'REWANŻ', go: () => this.again() }, { s: 'WYBÓR POSTACI', go: () => this.back2() }, { s: 'WYJDŹ', go: () => this.leave() }]; },
  // pytanie o wyjście; walka online w tym czasie trwa dalej
  ask() { this.asking = true; Game.sel = 1; Game.askInfo = 'WALKA W TYM CZASIE TRWA DALEJ'; Snd.play('ok', '', 1); },
  askItems() { return [{ s: 'TAK', go: () => this.leave() }, { s: 'NIE', go: () => { this.asking = false; } }]; },
  hud(L) { if (this.wait > 30) { L.rect(92, 84, 200, 24, BLACK); L.rect(93, 85, 198, 22, GOLD[2]); L.rect(94, 86, 196, 20, DARK); text(L, 'CZEKAM NA RYWALA' + '.'.repeat(1 + floor(this.wait / 25) % 3), 192, 93, GOLD[1], 1, .5); } else if (Game.hudK > .9 && Game.phase !== 'finish') text(L, this.ping + ' MS', 192, Touch.ui ? 54 : 37, this.ping < 90 ? GREY : RED, 1, .5); },
  init() {
    this.print(); // zanim w tle ruszy jakaś scena, bo sceny podmieniają Game.hook i Game.paint
    addEventListener('pagehide', () => this.drop()); addEventListener('paste', e => { if (Game.mode === 'online') this.paste(e.clipboardData.getData('text')); });
    const q = /pokoj=/.test(location.hash) && this.read(location.hash); if (q) { history.replaceState(null, '', location.href.split('#')[0]); this.open(); this.go('join'); this.code = q; this.join(); }
  }
};
