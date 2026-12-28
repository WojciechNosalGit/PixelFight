'use strict';
// ───────── Rozmowy w kampanii: portret i dymek na dole, pod spodem widać arenę ─────────
// kwestia: { n: imię, S: styl postaci, side: 0 bohater / 1 rywal, s: tekst, solo: 1 = na scenie tylko bohater }
const Talk = {
  lines: [], i: 0, t: 0, done: null, boxes: [],
  play(lines, done) { if (!lines.length) return done(); Object.assign(this, { lines, done, i: 0 }); Game.mode = 'talk'; this.turn(); },
  turn() { const q = this.lines[this.i], [, b] = Game.f; this.t = 0; if (Game.phase === 'talk') { if (q.solo && b.vis && this.i) Game.flash('#000000', 1); b.vis = !q.solo; Cam.tgt = { x: SW / 2 + (q.solo ? -20 : q.side ? 12 : -12), y: 167, z: 1.5, roll: 0, spd: .08 }; } else Cam.tgt = { x: Game.winner.x, y: 167, z: 1.5, roll: 0, spd: .08 }; }, // kadr nisko, żeby okienko nie zasłaniało nóg
  get full() { return this.t * .9 >= this.lines[this.i].s.length; },
  next() { if (!this.full) { this.t = 999; return; } Snd.play('move'); if (++this.i < this.lines.length) this.turn(); else this.end(); },
  end() { const d = this.done; this.done = null; if (d) d(); }, // koniec albo pominięcie całej rozmowy
  tick(I) { this.t++; if (I.back || I.start) { Snd.play('ok', '', 1); this.end(); } else if (I.ok) this.next(); },
  click(e) { const b = Sel.at(e, this.boxes); if (b) { Snd.play('ok', '', 1); this.end(); } else this.next(); },
  wrap(s, n) { const out = ['']; for (const w of s.split(' ')) { const l = out[out.length - 1]; if (l && l.length + w.length + 1 > n) out.push(w); else out[out.length - 1] = l ? l + ' ' + w : w; } return out; },
  draw(L) {
    const q = this.lines[this.i], S = q.S, y = 148, R = q.side, px = R ? 322 : 8, tx = R ? 14 : 72, T = Game.time; this.boxes = [];
    L.rect(2, y, 380, 66, BLACK); L.rect(3, y + 1, 378, 64, S.trim[2]); L.rect(4, y + 2, 376, 62, DARK);
    L.rect(px, y + 6, 54, 54, BLACK); L.rect(px + 1, y + 7, 52, 52, S.trim[2]); L.rect(px + 2, y + 8, 50, 50, S.cloth[4]); L.disc(px + 27, y + 34, 22, S.en[3], 4); headOf(L, S, px + 5, y + 57 - S.map.map.length * 2, 2);
    text(L, q.n, R ? 314 : 72, y + 8, S.en.slice(0, 3), 2, R); let k = floor(this.t * .9); this.wrap(q.s.toUpperCase(), 48).forEach((l, i) => { text(L, l.slice(0, max(0, k)), tx, y + 28 + i * 11, WHITE); k -= l.length; });
    if (Touch.on) { Touch.button(L, 'POMIŃ', 304, 4, 76, 26, false); this.boxes.push({ x: 298, y: 0, w: 86, h: 36 }); } else text(L, 'ENTER / A = DALEJ  ESC / B = POMIŃ', R ? 314 : 374, y + 53, col('#6f6a90'), 1, 1);
    if (this.full && floor(T / 20) & 1) L.poly(R ? [[310, y + 42], [316, y + 42], [313, y + 46]] : [[368, y + 42], [374, y + 42], [371, y + 46]], GOLD[1]);
  }
};
