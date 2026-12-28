'use strict';
// ───────── Tryby dla jednego gracza: wspólna część Wieży (js/tower.js) i Treningu (js/training.js) ─────────
// kind: '' = zwykły pojedynek i online, 'tower' = Wieża, 'train' = Trening. Online zawsze gra bez trybu.
const Mode = {
  kind: '', keep: null,
  get tower() { return this.kind === 'tower'; }, get train() { return this.kind === 'train'; },
  // wejście z menu: ustawienia pojedynku wracają po wyjściu
  enter(kind, src) {
    const c = Game.cfg; if (!this.kind) this.keep = { dev: c.dev.slice(), ch: c.ch.slice(), any: c.any.slice(), lvl: c.lvl.slice(), arena: c.arena };
    this.kind = kind; const d = src || (Touch.on ? 'touch' : c.dev.find(q => q !== 'cpu') || 'kbA'); c.dev = [d.startsWith('pad') && !Pads.get(+d[3]) ? 'kbA' : d, 'cpu'];
  },
  leave() { if (!this.kind) return; const c = Game.cfg, ch = c.ch[0], any = c.any[0]; Object.assign(c, this.keep); c.ch[0] = ch; c.any[0] = any; this.kind = ''; this.keep = null; },
  select() { const c = Game.cfg; if (this.tower) { c.any[1] = true; if (!Tower.has(c.ch[0])) c.ch[0] = ROSTER.find(k => Tower.has(k)); } Sel.open(); },
  // ── zaczepy wołane przez grę ──
  need() { return this.tower ? Tower.need : this.train ? 1 : Game.cfg.need; },
  theme(t) { return this.tower ? Tower.boss ? 2 : Tower.run.f % 3 : t; },
  alt(i) { return this.tower ? Tower.alt(i) : Sel.alt(i); },
  ready() { if (this.tower) Tower.ready(); }, // zaraz po ustawieniu wojowników
  start() { if (this.train) Train.start(); }, // każdy początek rundy
  // koniec meczu; true = tryb zajął się nim sam
  over(w) { if (this.train) { Game.startRound(); return true; } if (this.tower) Tower.over(w); return false; },
  round() { return this.tower && !Tower.boss && Game.round === 1 ? 'PIĘTRO ' + (Tower.run.f + 1) : ''; },
  tick() { if (this.train) Train.tick(); else if (this.tower && Game.mode === 'fight') Tower.run.time++; },
  picked() { if (this.tower) Tower.begin(); else Arena.open(); } // po wyborze postaci
};

// ── dodatkowe zbroje: 2 = złota (za przejście Wieży), 3 = mroczna (za trudną Wieżę, nosi ją też boss) ──
EN.gloom = ramp('#fff0ea', '#ff8a7a', '#e0283c', '#861234', '#30081c');
const SKINS = ['ZWYKŁA', '', 'ZŁOTA', 'MROCZNA'];
for (const c of ROSTER) {
  const S = STYLES[c][0], dress = (arm, cloth, trim, o) => {
    const M = new Map(); for (const [a, b] of [[S.cape, cloth], [S.cloth, cloth], [S.trim, trim], [S.arm, arm]]) a.forEach((v, i) => M.set(v, b[i]));
    const pal = {}; for (const k in S.pal) pal[k] = M.get(S.pal[k]) || S.pal[k]; if (o.eye) pal.e = o.eye;
    const T = { ...S, ...o, arm, cloth, trim, cape: cloth, pal }; if (o.en) { T.ghost = css(o.en[2]); T.flash = css(o.en[1]); if (S.hand) T.hand = o.en; } return T;
  };
  STYLES[c][2] = dress(ramp('#fffbe0', '#ffdc6a', '#d89a2a', '#8c5420', '#4a2a1c'), ramp('#a8b8f4', '#5464bc', '#303c84', '#1e2658', '#121636'), ramp('#ffffff', '#e8ecf8', '#a8b0cc', '#626a8c', '#343a58'), {});
  STYLES[c][3] = dress(ramp('#a89cc0', '#5a5074', '#362e4c', '#221c32', '#120e1c'), ramp('#ff9a8a', '#d8283c', '#8c1230', '#540c28', '#2a081a'), ramp('#e0d0d8', '#9a8494', '#5e4c60', '#382c40', '#1e1828'), { en: EN.gloom, eye: col('#ff4050'), out: col('#08040c') });
}
// głowa postaci jak na ekranie wyboru; f(kolor) pozwala ją przyciemnić, k = powiększenie
function headOf(L, S, x, y, k = 1, f) { S.map.map.forEach((r, v) => { for (let u = 0; u < r.length; u++) { let p = S.pal[r[u]]; if (!p) continue; if (f) p = f(p); for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) L.put(floor(x) + u * k + a, floor(y) + v * k + b, p); } }); }
