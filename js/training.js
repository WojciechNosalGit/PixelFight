'use strict';
// ───────── Trening: rywal robi to, co wybierzesz, życie samo wraca, a na ekranie widać obrażenia ─────────
const TRAIN_FOE = ['STOI', 'KUCA', 'SKACZE', 'BLOKUJE', 'PARUJE', 'BIJE', 'UŻYWA MOCY', 'SUPERATAK', 'BOT ŁATWY', 'BOT NORMALNY', 'BOT TRUDNY'];
const Train = {
  o: { foe: 0, pow: 1, ult: 0, box: 0, keys: 1 }, last: 0, best: 0, log: [], was: {}, hold: 0, n: 0,
  open(src) { Mode.enter('train', src); this.o.foe = this.o.ult = 0; Mode.select(); },
  // początek: od razu walka, bez zapowiedzi
  start() { Game.phase = 'fight'; this.last = this.best = 0; this.log = []; this.was = {}; this.n = 30; /* rywal zaczyna po chwili */ for (const f of Game.f) { if (!f.ai) f.prev = readDevice(f.dev); /* przycisk, który zatwierdził arenę, nie odpala ciosu ani superataku */ f.press = {}; f.lock = false; f.wins = 0; if (this.o.pow) f.power = 100; } },
  hit(a, dmg) { if (a.side) return; this.last = dmg; this.best = max(this.best, a.comboDmg); },
  tick() {
    const o = this.o, [a, b] = Game.f; this.n++;
    if (Game.phase === 'fight' && !Game.cine) for (const f of Game.f) {
      if (f.hp < 100 && f.freeT > 45 && FREE[f.st]) f.hp = min(100, f.hp + 1.5); // po serii życie wraca
      if ((!f.side && o.pow) || (f.side && (o.foe === 6 || o.foe === 7))) f.power = 100;
    }
    if (Game.mode === 'fight' && Keys.hit.has('Backspace')) return this.reset();
    const h = a.held, dir = (h.u ? 'u' : h.d ? 'd' : '') + (h.l ? 'l' : h.r ? 'r' : ''), P = ACT.filter(k => 'LHSBDU'.includes(k) && h[k] && !this.was[k]).join('');
    if (P || (dir && dir !== this.dir)) { this.log.unshift({ d: dir, k: P }); this.log.length = min(this.log.length, 9); } this.dir = dir; this.was = { ...h };
  },
  reset() { Fx.clear(); Game.startRound(); Snd.play('ok'); },
  finish() { // chwila „DOBIJ GO!” do ćwiczenia finisherów
    Game.startRound(); Game.resume(); const v = Game.f[1]; v.x = SW / 2 + 45; v.hp = 1; v.doomed = true; v.lock = true; v.press = {}; v.set_('dizzy'); Game.phase = 'finish'; Game.pt = 0; Game.dimT = .42; Game.banner('DOBIJ GO!', 60, EN.fire, 4, 58); Snd.play('gong');
  },
  // sterowanie rywalem; null = zwykły bot
  foe(f) {
    const m = this.o.foe, o = f.opp, d = abs(o.x - f.x), fw = o.x > f.x ? 'r' : 'l', bk = fw === 'r' ? 'l' : 'r', n = this.n; if (m > 7) return null; if (Game.phase !== 'fight') return {};
    if (m === 1) return { d: 1 }; if (m === 2) return n % 56 < 3 ? { u: 1 } : {}; if (m === 3) return { B: 1 };
    if (m === 4) { const t = o.st === 'attack' && o.mv.hits && o.mv.hits.some(h => o.t >= h.s - 5 && o.t < h.e); return t || Game.shots.some(s => s.own === o && abs(s.x - f.x) < 50) ? { B: 1 } : {}; }
    if (m === 5) return d > 62 ? { [fw]: 1 } : n % 70 < 24 ? (n % 70) % 9 < 3 ? { L: 1 } : {} : n % 210 > 180 && n % 210 < 184 ? { H: 1 } : {};
    if (m === 6) { const q = floor(n / 110) % 5, t = n % 110; return q === 4 ? t < 3 ? { u: 1 } : t > 12 && t < 16 ? { S: 1 } : {} : t < 4 ? { ...(q ? { [[fw, 'd', bk][q - 1]]: 1 } : {}), S: 1 } : {}; }
    if (m === 7) return n % 170 < 3 ? { U: 1 } : {}; return {};
  },
  items() {
    const o = this.o, f = Game.f[0], sw = (s, k, L) => ({ s, v: L[o[k]], ch: d => { o[k] = (o[k] + d + L.length) % L.length; if (k === 'foe') { Game.cfg.lvl[1] = max(0, o.foe - 8); this.n = 5; } Snd.play('move'); } });
    return [{ s: 'WRÓĆ DO TRENINGU', go: () => Game.resume() }, sw('RYWAL', 'foe', TRAIN_FOE), sw('MOC', 'pow', ['ZWYKŁA', 'BEZ KOŃCA']), sw('SUPERATAK', 'ult', ['LOSOWY', ...f.info.ult]), sw('ZASIĘG CIOSÓW', 'box', ['UKRYTY', 'WIDOCZNY']), sw('PRZYCISKI', 'keys', ['UKRYTE', 'WIDOCZNE']),
    { s: 'USTAW OD NOWA', go: () => { this.reset(); Game.resume(); } }, { s: 'FINISHERY', go: () => this.finish() }, { s: 'STEROWANIE', go: src => Help.open('pause', src) }, { s: 'USTAWIENIA', go: () => Game.settings('pause') }, { s: 'WYBÓR POSTACI', go: () => Sel.open() }, { s: 'WYJDŹ', go: () => { Game.newMatch(true); Game.sel = Game.items().findIndex(q => q.s === 'TRENING'); } }];
  },
  // ── rysowanie ──
  world(F) { // zasięgi: niebieski = tu można trafić, czerwony = cios trafia
    if (!this.o.box || Game.cine) return; const fr = (b, c, d) => { F.rect(b.x, b.y, b.w, b.h, c, d); F.rect(b.x, b.y, b.w, 1, c); F.rect(b.x, b.y + b.h - 1, b.w, 1, c); F.rect(b.x, b.y, 1, b.h, c); F.rect(b.x + b.w - 1, b.y, 1, b.h, c); };
    for (const f of Game.f) { if (f.vis && !(f.inv > 0) && f.st !== 'down' && f.st !== 'getup') fr(f.hurt(), EN.blue[1], 3); if (f.st === 'attack' && f.mv.hits) f.mv.hits.forEach((h, i) => { if (f.t >= h.s && f.t < h.e && !f.done[i]) fr(f.box(h), RED, 5); }); }
    for (const s of Game.shots) if (s.r && !s.dead) fr({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, RED, 4); for (const z of Game.zones) if (z.hit && z.w && z.t >= z.delay && z.t < z.delay + (z.act || z.dur)) fr({ x: z.x - z.w / 2, y: GROUND - (z.hh || 40), w: z.w, h: z.hh || 40 }, RED, 4);
  },
  hud(L) {
    const [a] = Game.f, f1 = v => v.toFixed(1).replace('.', ','), y = Touch.ui ? 64 : 40, cell = (s, v, x) => { text(L, s, x, y, GREY, 1, .5); text(L, v, x, y + 9, GOLD[1], 1, .5); };
    if (Game.phase !== 'fight' || Game.cine) return; L.rect(118, y - 4, 148, 24, BLACK, 11); cell('CIOS', f1(this.last), 142); cell('SERIA', f1(a.comboT > 0 ? a.comboDmg : 0), 192); cell('REKORD', f1(this.best), 242);
    if (!Touch.ui) text(L, 'ESC = OPCJE  BACKSPACE = OD NOWA', 192, 191, col('#8a84b0'), 1, .5);
    if (this.o.keys && !Touch.ui) { const tab = Help.tab; Help.tab = a.dev.startsWith('pad') ? 1 : 0; this.log.forEach((q, i) => { let x = 8; const Y = 92 + i * 11; for (const c of q.d) { text(L, { l: '←', r: '→', u: '↑', d: '↓' }[c], x, Y + 1, i ? GREY : WHITE); x += 7; } if (q.d && q.k) x += 2; for (const c of q.k) { Help.icon(L, c, x, Y); x += Help.iconW(c) + 2; } }); Help.tab = tab; }
  },
  infinity(L, x, y) { for (const s of [-1, 1]) L.ring(x + s * 4, y, 4, WHITE, 4, 0, 0, 1); },
  pause(L) {
    const it = this.items(), n = it.length; Game.rows = []; text(L, 'TRENING', 192, 8, GOLD.slice(0, 4), 3, .5);
    if (Touch.on) return it.forEach((q, i) => { const x = i & 1 ? 196 : 34, y = 36 + (i >> 1) * 29; Touch.button(L, q.s, x, y, 154, 26, i === Game.sel, q.v); Game.rows.push([y, y + 28, x, x + 154]); });
    it.forEach((q, i) => { const y = 38 + i * 13 + (i > 5 ? 3 : 0) + (i > 0 ? 3 : 0), on = i === Game.sel, c = on ? GOLD[1] : col('#b8b4d0'); Game.rows.push([y - 3, y + 10]); if (on) L.rect(78, y - 3, 228, 13, col('#2f2960')); if (q.v === undefined) text(L, q.s, 192, y, c, 1, .5); else { text(L, q.s, 86, y, c); text(L, `← ${q.v} →`, 298, y, on ? WHITE : col('#b8b4d0'), 1, 1); } });
    text(L, '↑↓ WYBÓR  ←→ ZMIANA  ENTER / A = OK', 192, 206, col('#6f6a90'), 1, .5);
  }
};
