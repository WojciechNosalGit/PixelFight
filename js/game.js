'use strict';
// ───────── Gra: pętla, walka, kamera, HUD, menu ─────────
const Cam = { x: SW / 2, y: H / 2, z: 1.1, roll: 0, ox: 128, ext: 0, tgt: null };
const screen_ = document.getElementById('screen'), sctx = screen_.getContext('2d');
const view = mkCanvas(W, H), vctx = view.getContext('2d'), hud = new Layer(W, H), glow = mkCanvas(96, 54), gctx = glow.getContext('2d');
vctx.imageSmoothingEnabled = false;
const GOLD = EN.gold, GREY = col('#8a86a8'), DARK = col('#14122a'), RED = col('#ff5040');

const ICE_TIME = 30; // zamrożenie: pół sekundy
const SLOW = .5, SLOWED = { move: 1, crouch: 1, air: 1, dash: 1, attack: 1 }; // krąg Orryna: tempo spowolnionego; oberwanie i wstawanie trwają normalnie, więc krąg nie wydłuża serii
const Game = {
  mode: 'menu', demo: true, cfg: { dev: [Touch.on ? 'touch' : 'kbA', 'cpu'], ch: ['vaelis', 'morgrath'], any: [false, false], need: 2, arena: 0, lvl: [1, 1], names: ['GRACZ 1', 'GRACZ 2'] }, f: [], shots: [], zones: [], tweens: [], time: 0, ts: 1, tsT: 0, stop: 0,
  phase: 'intro', pt: 0, round: 1, clock: 90, cine: null, wait: 0, hook: null, paint: null, ink: null, dim: 0, dimT: 0, bars: 0, barK: 0, hudK: 1, hudT: 1, fl: 0, flc: '#fff', shk: 0, msg: null, sub: '', sel: 0,

  // ── pomocnicze ──
  shake(n) { this.shk = max(this.shk, n); }, flash(c, a) { this.flc = c; this.fl = max(this.fl, a); },
  slow(ts, n) { this.ts = ts; this.tsT = n; }, tween(o, to, d, e = 'out') { const a = {}; for (const k in to) a[k] = o[k]; this.tweens.push({ o, a, to, d, e, t: 0 }); },
  banner(s, life, c = GOLD, sc = 3, y = 70) { this.msg = s ? { s, life, t: 0, c, sc, y } : null; this.sub = ''; },
  run(g) { this.cine = g; this.wait = 0; },

  // ── przebieg meczu ──
  newMatch(demo) {
    if (demo) Mode.leave(); JOBS.length = 0; const c = this.cfg, ch = demo ? ROSTER.slice().sort(() => random() - .5).slice(0, 2) : c.ch, dv = demo ? ['cpu', 'cpu'] : c.dev;
    this.demo = demo; this.f = [new Fighter(0, ch[0], demo || Net.on ? 0 : Mode.alt(0), dv[0]), new Fighter(1, ch[1], demo || Net.on ? (ch[0] === ch[1] ? 1 : 0) : Mode.alt(1), dv[1])]; this.round = 1; this.need = demo ? 1 : Mode.need(); Stage.theme = demo ? irnd(0, 2) : Mode.theme(0); Mode.ready(); Arena.on = false; if (demo) Stage.arena = Stage.random(); Stage.keep(); this.startRound(); this.mode = !demo ? 'fight' : this.mode === 'help' || this.mode === 'settings' || this.mode === 'online' || (this.mode === 'confirm' && this.askFrom === 'menu') ? this.mode : 'menu'; /* nowa walka w tle nie zamyka otwartego okna */ Snd.intensity = demo ? 0 : 1;
  },
  startRound() {
    for (const f of this.f) { f.reset(); f.lock = true; f.build(); } Object.assign(this, { beats: 0, shots: [], zones: [], tweens: [], cine: null, hook: null, paint: null, ink: null, warp: null, phase: 'intro', pt: 0, clock: 90, ts: 1, tsT: 0, stop: 0, dimT: 0, dim: 0, bars: 0, hudT: 1, msg: null, sub: '', phaseBack: null });
    Fx.clear(); Cam.tgt = null; Cam.ext = 0; Cam.x = SW / 2; this.flash('#000000', 1);
    if (this.demo) { this.phase = 'fight'; for (const f of this.f) { f.lock = false; f.power = 90; } } else Mode.start();
  },
  endMatch(w) { if (Mode.over(w)) return; this.phase = 'over'; this.pt = 0; if (!this.demo) this.hudT = 0; this.winner = w; if (!this.demo) this.sel = 0; w.lock = true; if (w.st !== 'win') w.set_('win'); if (!this.demo) this.mode = 'over'; Snd.intensity = 0; this.msg = null; Snd.fanfare(); Voice.cry(w, 'win'); Cam.tgt = { x: w.x, y: GROUND - 56, z: 1.3, roll: 0, spd: .07 }; },
  pause() { if (Net.on) return; /* online nie ma pauzy */ if (this.mode === 'fight') { this.mode = 'pause'; this.sel = 0; Snd.play('ok'); } },

  // przycisk, który zamknął pauzę, nie może od razu wykonać ciosu
  resume() { this.mode = 'fight'; for (const f of this.f) if (!f.ai) f.prev = readDevice(f.dev); },

  phaseTick() {
    this.pt++; const [a, b] = this.f, p = this.pt;
    if (this.phase === 'intro') {
      const long = this.round === 1, s = long ? 118 : 30;
      if (long && p === 1) Cam.tgt = { x: a.x, y: GROUND - 46, z: 1.8, roll: 0, spd: .5 };
      if (long && (p === 16 || p === 66)) { const f = p === 16 ? a : b; f.play([[12, POSE.win, 'back']]); f.gcT = 1; f.elec ? Cine.tipBolt(f) : Cine.jets(f, 12); this.banner(f.name, 44, f.S.en, 3, 150); this.sub = f.ai ? f.info.title : f.info.name + ' - ' + f.info.title; }
      if (long && p === 58) Cam.tgt = { x: b.x, y: GROUND - 46, z: 1.8, roll: 0, spd: .16 };
      if (p === s) { Cam.tgt = null; for (const f of this.f) f.set_('move'); this.banner(Mode.round() || (this.round === this.need * 2 - 1 && this.round > 1) ? Mode.round() || 'RUNDA FINAŁOWA' : 'RUNDA ' + this.round, 60, GOLD, 3); Snd.play('gong'); }
      if (p === s + 64) { this.banner('WALCZ!', 40, EN.fire, 5, 64); Snd.play('clash'); this.flash('#ffd080', .4); this.phase = 'fight'; this.pt = 0; for (const f of this.f) f.lock = false; }
    } else if (this.phase === 'fight') {
      const c0 = Math.ceil(this.clock), low = this.f.filter(f => f.hp > 0 && f.hp < 25 && (!f.ai || f.opp.ai)); // bicie serca: po trzy uderzenia przy spadku poniżej 25 i poniżej 12 życia, potem cisza
      for (const f of low) { const n = f.hp < 12 ? 2 : 1; if (n > f.lowHp) { f.lowHp = n; this.beats = 3; } } if (this.beats > 0 && !this.cine && p % 44 === 0) { this.beats--; Snd.play('pulse'); }
      if (!this.cine && !this.demo && !Mode.train && (this.clock -= 1 / 60) <= 0) { this.clock = 0; const w = a.hp === b.hp ? null : a.hp > b.hp ? a : b; this.phase = 'ko'; this.pt = 0; this.w = w; if (w) { w.wins++; } this.banner(w ? 'KONIEC CZASU' : 'REMIS', 110); for (const f of this.f) f.lock = true; Snd.play('gong'); }
      const c1 = Math.ceil(this.clock); if (c1 !== c0 && c1 > 0 && c1 <= 10) Snd.play(c1 <= 3 ? 'tick2' : 'tick');
      if (this.demo && p > 60 * 75) this.newMatch(true);
    } else if (this.phase === 'finish') {
      const w = a.doomed ? b : a, v = w.opp; if (p % 50 === 1 && p < 150) Snd.play('heart');
      if (p > 540) { v.scream(); v.dead = true; v.set_('launched'); v.vy = -2; v.y = -.1; w.wins++; this.w = w; this.phase = 'ko'; this.pt = 40; this.dimT = 0; }
    } else if (this.phase === 'ko') {
      if (p === 70 && this.w) { this.w.lock = true; if (this.w.grounded) this.w.set_('win'); }
      if (p === 80 && this.w) { this.w.set_('win'); this.w.elec ? Cine.tipBolt(this.w) : Cine.jets(this.w); this.banner(this.w.name + ' WYGRYWA', 90, this.w.S.en, 2); if (this.w.wins < this.need) Voice.cry(this.w, 'win'); }
      if (p > 180) { if (Mode.train) return this.startRound(); if (this.w && this.w.wins >= this.need) this.endMatch(this.w); else { if (this.w) this.round++; Stage.theme = Mode.theme((this.round - 1) % 3); this.startRound(); } }
    } else if (this.phase === 'over') { if (this.demo && p > 90) this.newMatch(true); if (p % 34 === 0 && this.winner.vis) { const w = this.winner; w.elec ? Fx.sparks(...w.wp(w.J.tip), w.S.en, 12, 4) : w.info.burst ? w.info.burst(...w.wp(w.J.tip), 8, 2) : w.sand ? Fx.sand(...w.wp(w.J.tip), 14, w.S.en, 2) : Fx.flame(...w.wp(w.J.tip), 8, 1, w.S.en, 5); } }
  },

  // ── walka ──
  // losowanie superataku z puli: wylosowany odpada, a pusta pula napełnia się od nowa (osobna dla każdej strony i postaci, przechodzi do kolejnych meczów)
  ultPool: {},
  // początek gry online: to samo ziarno i czysta pula u obu graczy dają tę samą walkę
  sync(seed) { Dice.seed(seed); this.ultPool = {}; JOBS.length = 0; this.time = this.wait = 0; Object.assign(Cam, { y: 125, z: 1.4, roll: 0, ext: 0, tgt: null }); },
  ultDraw(f) { if (Mode.train && !f.side && Train.o.ult) return Train.o.ult - 1; const k = (this.demo ? 'demo' : '') + f.side + f.char, p = this.ultPool[k] && this.ultPool[k].length ? this.ultPool[k] : this.ultPool[k] = f.info.ult.map((_, i) => i); return p.splice(Dice.irnd(0, p.length - 1), 1)[0]; },
  ultStart(f, n = this.ultDraw(f)) { f.set_('move'); this.run(Cine.ultIn(f, n)); },
  finisher(a, n) { this.run(Cine.finisher(a, a.opp, n)); this.phase = 'cine'; for (const f of this.f) f.lock = true; },
  area(a, r, h) { const v = a.opp, b = v.hurt(); if (hit(r, b)) this.strike(a, v, h, [v.x, v.gx - 20], v.x >= a.x ? 1 : -1); },
  shoot(f) {
    if (f.soul) { this.shots.push({ own: f, x: f.x + f.face * 30, y: f.gx - 34, vx: f.face * 6.2, dir: f.face, t: 0, boom: 1, r: 17, cool: 0, hit: { dmg: 7, st: 26, kb: 2.6, big: 1, el: 1, gd: 15 } }); Fx.ring(f.x + f.face * 30, f.gx - 34, f.S.en, 28, 12); Snd.play('scythe'); return; }
    const p = [f.x + f.face * 30, f.gx - 35], b = f.elec; this.shots.push({ own: f, x: p[0], y: p[1], vx: f.face * (b ? 6 : 4.4), t: 0, b, r: b ? 13 : 11, hit: { dmg: b ? 9 : 11, st: 28, kb: 5, big: 1, el: 1, gd: 20, vy: b ? 0 : -3.6, kd: !b } });
    Fx.star(...p, f.S.en, 20); Fx.ring(...p, f.S.en, 26, 12); Snd.play(b ? 'wave' : 'fireball'); this.shake(3);
  },
  nova(f) { const x = f.x, en = f.S.en; for (let i = 0; i < 7; i++) { const a = PI + i / 6 * PI; Fx.bolt(x, GROUND - 6, x + cos(a) * 74, GROUND - 6 + sin(a) * 66, en, 13, 1); } Fx.bolt(x, Cine ? SKY : 0, x, GROUND, en, 14, 2); Fx.ring(x, GROUND - 20, en, 78, 18); Fx.ring(x, GROUND, en, 100, 22, .25); Fx.crack(x, en, 50); Fx.debris(x, GROUND, 14, 5); this.shake(8); this.flash('#9fe8ff', .35); Snd.play('nova'); },
  // wachlarz shurikenów; w powietrzu lecą skośnie w dół
  stars(f, air) { Snd.play('shuriken'); for (let i = -1; i <= 1; i++) this.shots.push({ own: f, x: f.x + f.face * 22, y: f.gx - 36 + i * 4, vx: f.face * (air ? 5.4 + i * 1.3 : 7), vy: air ? 4.6 : i * .85, t: 0, star: 1, r: 7, hit: { dmg: 4, st: 22, kb: 2.2, el: 1, gd: 8 } }); Fx.petals(f.x + f.face * 22, f.gx - 36, 8, f.S.en); },
  whirl(f) { const x = f.x + f.face * 34; this.shots.push({ own: f, x, y: GROUND - 28, vx: f.face * 3.7, t: 0, whirl: 1, r: 17, hit: { dmg: 9, st: 32, kb: 1.6, vy: -7.4, kd: 1, big: 1, el: 1, gd: 20 } }); Fx.sand(x, GROUND - 8, 30, f.S.en, 3, 3); Fx.ring(x, GROUND, f.S.en, 34, 14, .25); Snd.play('whirl'); this.shake(3); },
  // ruchome piaski: słabo ranią, ale unieruchamiają na tyle długo, że da się doskoczyć
  quicksand(f) { const x = clamp(f.opp.x + f.opp.vx * 6, 30, SW - 30); this.shake(4); Fx.crack(f.x + f.face * 14, f.S.en, 26); Fx.sand(f.x + f.face * 16, GROUND - 4, 16, f.S.en, 2, 2); this.zones.push({ k: 'sand', own: f, x, w: 54, hh: 30, t: 0, delay: 22, dur: 44, act: 14, hit: { dmg: 6, st: 56, kb: 0, el: 1, gd: 26 } }); },
  spears(f) { const x = clamp(f.opp.x + f.opp.vx * 5, 30, SW - 30); for (let i = 0; i < 3; i++) this.zones.push({ k: 'spear', own: f, x: x + (i - 1) * 30 * f.face, w: 26, t: 0, delay: 13 + i * 6, dur: 26, act: 5, hit: { dmg: 10, st: 32, kb: 2, vy: -4.6, kd: 1, big: 1, el: 1, gd: 18 } }); },
  dune(f) { const x = f.x + f.face * 34; Fx.sand(x, GROUND - 10, 90, f.S.en, 6, 5); Fx.crack(x, f.S.en, 70); Fx.ring(x, GROUND, f.S.en, 130, 26, .22); Fx.debris(x, GROUND, 24, 7); Snd.play('sand'); Snd.play('whirl'); Snd.play('boom'); this.shake(14); this.flash('#ffe08a', .4); for (let i = 0; i < 5; i++) this.zones.push({ k: 'dune', own: f, x: x + f.face * i * 32, w: 28, t: 0, delay: i * 3, dur: 24, hit: null }); },
  hands(f) { const x = clamp(f.opp.x + f.opp.vx * 6, 30, SW - 30); Snd.play('hands'); this.shake(4); Fx.crack(f.x + f.face * 14, f.S.en, 26); this.zones.push({ k: 'hands', own: f, x, w: 46, hh: 46, t: 0, delay: 20, dur: 18, hit: { dmg: 10, st: 34, kb: 1.4, vy: -6, kd: 1, big: 1, el: 1, gd: 20, drain: 1 } }); },
  skyBolt(f) { const x = clamp(f.opp.x + f.opp.vx * 6, 30, SW - 30); this.zones.push({ k: 'bolt', own: f, x, w: 30, t: 0, delay: 15, dur: 8, hit: { dmg: 11, st: 32, kb: 2, vy: -5, kd: 1, big: 1, el: 1, gd: 20 } }); },
  pillars(f) { const x = f.x + f.face * 24; Fx.crack(x, f.S.en, 30); Fx.debris(x, GROUND, 8); this.shake(5); Snd.play('boom'); for (let i = 0; i < 4; i++) this.zones.push({ k: 'pillar', own: f, x: x + f.face * (22 + i * 36), w: 28, t: 0, delay: 3 + i * 7, dur: 16, hit: { dmg: 11, st: 32, kb: 2.4, vy: -6.6, kd: 1, big: 1, el: 1, gd: 18 } }); },
  inferno(f) { const x = f.x + f.face * 34; Fx.boom(x, GROUND - 6, f.S.en, 1.8); Fx.crack(x, f.S.en, 70); Fx.debris(x, GROUND, 24, 7); Snd.play('boom'); this.shake(14); this.flash('#ffa040', .5); for (let i = -2; i < 6; i++) this.zones.push({ k: 'pillar', own: f, x: x + f.face * i * 32, w: 28, t: 0, delay: abs(i) * 3, dur: 18, hit: null }); },

  // ── moce do tyłu ──
  // Głodna Dusza: jeden duch naraz, nowy zastępuje starego
  hunter(f) { for (const s of this.shots) if (s.hunt && s.own === f) s.dead = 1; const x = f.x + f.face * 24, y = f.gx - 52; this.shots.push({ own: f, x, y, vx: f.face * 1.2, vy: -1, t: 0, hunt: 1, r: 9, hit: { dmg: 7, st: 28, kb: 3, big: 1, el: 1, gd: 14 } }); Fx.ring(x, y, f.S.en, 34, 16); Fx.souls(x, y, 8, f.S.en); Snd.play('hunt'); },
  // Klon Cienia: zapamiętany obraz Kage; uderzony lub dotknięty zmienia się w serię cięć
  clone(f) { f.build(); this.zones = this.zones.filter(z => !(z.k === 'clone' && z.own === f)); this.zones.push({ k: 'clone', own: f, x: f.x, face: f.face, px: f.buf.px.slice(), t: 0, delay: 8, dur: 120, hit: null }); Fx.petals(f.x, GROUND - 30, 22, f.S.en); Fx.ring(f.x, GROUND - 30, f.S.en, 40, 14); Snd.play('clone'); },
  cloneBurst(z) {
    const f = z.own, o = f.opp, y = GROUND - 32; z.done = 1; z.t = z.delay + z.dur - 9; for (let i = 0; i < 9; i++) Fx.add({ k: 'slash', x: lerp(z.x, o.x, .5) + rnd(-16, 16), y: y + rnd(-22, 18), a: rnd(PI), s: rnd(40, 82), w: 3, life: 10 + i * 1.5, c: f.S.en }); Fx.petals(z.x, y, 60, f.S.en); Fx.ring(z.x, y, f.S.en, 62, 18); Snd.play('needles'); this.shake(6);
    if (abs(o.x - z.x) < 95 && o.gx > GROUND - 90) this.strike(f, o, { dmg: 8, st: 34, kb: 4, vy: -4.8, kd: 1, big: 1, el: 1, gd: 22 }, [o.x, o.gx - 32], o.x >= z.x ? 1 : -1, true);
  },
  // Żarowa Bomba: leci łukiem w miejsce, w którym stoi rywal (90-220 pikseli), i wybucha po chwili; fuse = klatki od upadku do wybuchu, r = zasięg wybuchu w pikselach w każdą stronę
  bomb: { fuse: 12, r: 64 },
  lob(f) { const x = f.x + f.face * 18, y = f.gx - 46, to = clamp(f.x + f.face * clamp(abs(f.opp.x - f.x), 90, 220), 26, SW - 26); this.shots.push({ own: f, x, y, vx: (to - x) / 37, vy: -5.2, t: 0, bomb: 1, r: 7 }); Fx.flame(x, y, 10, 1.6, f.S.en, 6); Snd.play('lob'); },
  bombBurst(s) {
    const f = s.own, o = f.opp, en = f.S.en, y = GROUND - 8, R = this.bomb.r; s.dead = 1; Fx.boom(s.x, y, en, 1.7); Fx.crack(s.x, en, R); Fx.debris(s.x, GROUND, 20, 7); Fx.ring(s.x, GROUND, en, R * 1.5, 18, .25); for (let i = 0; i < 26; i++) Fx.add({ k: 'fire', x: s.x + rnd(-R, R) * .75, y: GROUND - rnd(8), vx: rnd(-1.6, 1.6), vy: -rnd(3, 8), drag: .94, life: rnd(14, 28), s: rnd(4, 9), c: en }); Snd.play('ember'); this.shake(8); this.flash('#ffb050', .2);
    if (hit({ x: s.x - R, y: GROUND - 74, w: R * 2, h: 78 }, o.hurt())) this.strike(f, o, { dmg: 7, st: 32, kb: 3, vy: -5.6, kd: 1, big: 1, el: 1, gd: 22 }, [o.x, o.gx - 26], o.x >= f.x ? 1 : -1, true); // kierunek od rzucającego, żeby blok zawsze działał
  },

  counter(a, v, pt) { // a atakował, v (Kage) znika i tnie zza pleców
    for (const s of this.shots) if (s.ring && s.own === v) s.ring.used = 1; // shurikeny już tylko wracają
    Fx.petals(v.x, v.gx - 30, 34, v.S.en); Fx.ring(v.x, v.gx - 30, v.S.en, 50); Fx.star(...pt, v.S.en, 30); Fx.say(v.x, v.gx - 78, 'KONTRA!', v.S.en); Snd.play('parry'); this.stop = 9; this.slow(.4, 22); this.flash(v.S.flash, .35); v.addGhost();
    let x = a.x - a.face * 38; if (x < 26 || x > SW - 26) x = a.x + a.face * 38; v.x = x; v.vx = 0; if (a.grounded) { a.set_('stun'); a.dur = 32; a.vx = 0; } v.start('C'); Fx.petals(x, GROUND - 30, 20, v.S.en);
  },
  strike(a, v, h, pt, dir, shot) {
    if (a.doomed || a.dead || this.phase === 'ko' || this.phase === 'over') return false; // pokonany już nie rani
    if (h.grab) return this.grab(a, v);
    if (v.charging && !h.ult) { Fx.star(...pt, v.S.en, 20); Fx.sparks(...pt, v.S.en, 10, 5); return shot ? 'ult' : false; } // rozpędzonego superataku nic nie zatrzyma
    if (h.ult && v.inv > 0 && v.vis && !v.dead) Fx.say(v.x, v.gx - 78, 'UNIK!', v.S.en);
    if (v.inv > 0 || (v.st === 'down' && !h.ult) /* leżącego superatak trafia tylko wtedy, gdy upadł już po jego starcie */ || v.st === 'getup' || v.st === 'held' || v.dead || !v.vis || v.lock) return false;
    const ct = v.mv && v.mv.counter; if (ct && v.t >= ct[0] && v.t < ct[1] && !h.ult) { // kontra: zniknięcie i cięcie zza pleców
      this.counter(a, v, pt); return 'parry';
    }
    v.shoved = !shot; // pocisk nie odpycha strzelającego od ściany
    const front = v.face === -dir || a.x === v.x;
    const weak = h.ult && v.guard < 100; // superatak zatrzyma tylko pełna garda
    if ((v.st === 'block' || v.st === 'guard') && front && weak) Fx.say(v.x, v.gx - 78, 'ZA SŁABA GARDA!', EN.fire);
    else if ((v.st === 'block' || v.st === 'guard') && front) {
      if (v.st === 'block' && v.blockT < 8 && !h.ult) { // parada
        Fx.star(...pt, GOLD, 34); Fx.ring(...pt, GOLD, 50, 20); Fx.sparks(...pt, GOLD, 26, 6); Fx.say(v.x, v.gx - 78, 'PARADA!'); Snd.play('parry'); this.stop = 9; this.slow(.35, 26); this.flash('#ffe8a0', .35); v.power = min(100, v.power + 15); v.blockT = 0;
        if (!shot) { a.set_('stun'); a.dur = 34; a.vx = -dir * 3; } return 'parry';
      }
      v.guard -= h.gd || 13; v.set_('guard'); v.dur = h.bs || (h.big ? 19 : 13); v.vx = dir * (h.big ? 4.4 : 2.6); v.hp = max(1, v.hp - (h.el ? 1.6 : 0)); a.power = min(100, a.power + 2); if (!shot) a.landedHit = a.blocked = true;
      Fx.sparks(...pt, GOLD, h.big ? 18 : 10, 5, dir > 0 ? PI : 0, 2); Fx.star(...pt, GOLD, 14); Snd.play('block'); this.stop = h.big ? 6 : 4; this.shake(h.big ? 4 : 2);
      if (v.guard <= 0) { v.guard = 0; v.set_('stun'); v.dur = 78; Fx.say(v.x, v.gx - 78, 'GARDA ZŁAMANA!', EN.fire); Snd.play('break'); Fx.boom(...pt, GOLD, .8); this.shake(8); this.slow(.4, 20); this.flash('#ffffff', .4); }
      return 'block';
    }
    if (h.ult) { this.phaseBack = this.phase === 'finish' ? 'finish' : 'fight'; this.run(Cine.ultHit(a, v, h)); return true; }
    if (this.absorb(a, v, h, dir, pt, shot)) return true;
    this.hurt(a, v, h, dir, pt); if (!shot) a.landedHit = true; return true;
  },
  // ── Gorvald: chwyt, pancerz i kamienna skóra ──
  // złapać można tylko kogoś, kto stoi na ziemi i od co najmniej 12 klatek nie obrywa, więc rzutów nie da się zapętlić
  canGrab(v) { return this.phase === 'fight' && v.grounded && v.freeT >= 12 && !(v.inv > 0) && !v.dead && !v.lock && v.vis && (FREE[v.st] || v.st === 'dash' || v.st === 'stun' || (v.st === 'attack' && !v.mv.ult)); },
  grab(a, v) {
    if (!this.canGrab(v)) return false; v.set_('held'); v.fix = true; v.vx = v.vy = v.rushT = v.stone = 0; v.press = {}; v.hsp = 0; a.vx = a.rushT = 0; a.start('T'); a.inv = 60;
    Fx.star(v.x, v.gx - 36, a.S.en, 34); Fx.ring(v.x, v.gx - 36, a.S.en, 44, 14); Fx.say(v.x, v.gx - 80, 'CHWYT!', a.S.en); Snd.play('grab'); this.stop = 7; this.shake(5); return true;
  },
  // cios wchodzi, ale nie przerywa: pancerz znosi jeden lekki cios w trakcie ciężkiego, kamienna skóra wszystkie pociski i lekkie ciosy. Ostatni punkt życia zawsze zabiera zwykłe trafienie
  absorb(a, v, h, dir, pt, shot) {
    const st = v.stone > 0, m = v.mv; if (h.ult || !(st ? shot || !h.big : m && m.armor && !v.armored && v.t < m.hits[0].e && !shot && !h.big && !h.kd && !h.el)) return false;
    const dmg = h.dmg * .92 * a.info.pw * (v.info.tough || 1) * (st ? .5 : 1); if (v.hp - dmg <= 0) return false;
    v.hp -= dmg; v.power = min(100, v.power + dmg * .7); a.power = min(100, a.power + dmg * .4); if (!st) { v.armored = 1; Fx.say(v.x, v.gx - 78, 'PANCERZ!', v.S.en); }
    v.flash = 3; v.flashC = v.S.en[1]; Fx.star(...pt, v.S.en, 20); Fx.sparks(...pt, v.S.en, 12, 5, dir > 0 ? PI : 0, 2); Fx.debris(pt[0], pt[1], 4, 3); Snd.play('hit', a.char); Snd.play('stone'); this.stop = 4; this.shake(3); return true;
  },
  hurt(a, v, h, dir, pt = [v.x, v.gx - 34]) {
    const chain = v.st === 'hit' || v.st === 'launched' || (FREE[v.st] && v.freeT <= COMBO_GAP); a.combo = chain && a.comboT > 0 ? a.combo + 1 : 1; Snd.combo(a.combo); a.comboT = 95; a.comboDmg = a.combo === 1 ? 0 : a.comboDmg;
    const dmg = h.dmg * .92 * a.info.pw * (v.info.tough || 1) * (v.stone > 0 ? .5 : 1) * pow(.9, a.combo - 1), en = h.el ? a.S.en : GOLD; v.hp -= dmg; a.comboDmg += dmg; if (Mode.train) { Train.hit(a, dmg); if (this.phase === 'fight') v.hp = max(1, v.hp); }  a.power = min(100, a.power + dmg * (h.el ? .4 : 1.15)); v.power = min(100, v.power + dmg * .7);
    const keep = h.ice && v.iced > 0 && !v.doomed ? v.iced : 0; // następny sopel nie rozbija lodu
    if (v.iced > 0 && !keep) { v.iced = 0; Fx.ice(v.x, v.gx - 30, 24, EN.frost, 5); Snd.play('ice'); } // cios rozbija lód
    const fin = this.phase === 'finish', lethal = v.hp <= 0 || fin; v.hp = max(0, v.hp);
    v.flash = h.big ? 5 : 3; v.flashC = null; v.vx = dir * abs(h.kb); if (h.kb < 0) v.vx = dir * .8; v.mv = null; v.rushT = 0; v.hot = false; if (v.stone > 0) { v.stone = 0; rocks(v.x, v.gx - 32, 24, 5); Snd.play('rubble'); } // kamienna skóra pęka
    const air = !v.grounded, vy = h.vy || (air ? h.avy || -3.6 : 0);
    if (h.kd || air) { v.juggle++; v.grav = 1 + v.juggle * .1; v.bounced = 0; v.set_('launched'); v.vy = vy; v.y = min(v.y, -.1); }
    else { v.set_('hit'); v.dur = h.st * clamp(1 - .12 * (a.combo - COMBO_FULL), .3, 1); v.hitP = Dice.chance(.5) ? POSE.hit : POSE.hit2; }
    if (keep && v.hp > 0 && !fin) { v.set_('hit'); v.dur = v.iced = keep; v.vx = v.vy = v.juggle = 0; v.grav = 1; } else if ((h.frost || h.ice) && v.hp > 0 && !fin) this.frost(a, v, air, h.ice); if (h.ven && !fin) { if (!(v.pois > 0)) Fx.say(v.x, v.gx - 76, 'TRUCIZNA', EN.venom); v.pois = 240; }
    if (h.pull) { const D = max(0, abs(v.x - a.x) - 44), q = a.x >= v.x ? 1 : -1; v.vx = q * (v.st === 'hit' ? D * .136 : min(3.3, D / 20)); Fx.dust(v.x, GROUND, 10, q); } // tarcie w stanie „hit” zatrzyma go tuż przed atakującym
    // jatka wizualna
    const [x, y] = pt; Fx.star(x, y, en, h.big ? 30 : 18); Fx.sparks(x, y, en, h.big ? 26 : 12, h.big ? 7 : 5, dir > 0 ? -.3 : PI + .3, 2.2); Fx.add({ k: 'slash', x, y, a: rnd(-.9, .9), s: h.big ? 46 : 28, w: 3, life: 10, c: a.S.en });
    if (h.big) { Fx.ring(x, y, en, 40, 15); Fx.debris(x, GROUND, 5, 3); this.flash(a.S.flash, .16); }
    if (h.el) { if (a.elec) for (let i = 0; i < 3; i++) Fx.bolt(x, y, x + rnd(-45, 45), y + rnd(-45, 40), a.S.en, 10, .8); else if (a.info.burst) a.info.burst(x, y, h.big ? 18 : 9, 4); else if (a.sand) Fx.sand(x, y, h.big ? 30 : 14, a.S.en, 3.4); else Fx.flame(x, y, 14, 2.4, a.S.en, 7); Snd.play(a.snd); if (a.soul) Fx.souls(x, y, 5, a.S.en); if (a.petal) Fx.petals(x, y, 10, a.S.en); if (h.drain) { a.hp = min(100, a.hp + dmg * .6); Fx.souls(x, y, 8, a.S.en, a); Fx.say(a.x, a.gx - 76, 'WYSSANIE', a.S.en); } }
    Snd.play(h.big ? 'heavy' : 'hit', a.char); if (!lethal && (h.big || chance(.45))) Voice.cry(v, 'hurt'); this.stop = h.big ? 9 : 5; this.shake(h.big ? 7 : 3); Pads.rumble(v.dev, h.big ? .9 : .4, h.big ? 220 : 90);
    if (lethal) {
      if (!fin && a.wins + 1 >= this.need) { v.doomed = true; v.lock = true; v.press = {}; this.phase = 'finish'; this.pt = 0; this.dimT = .42; this.slow(.3, 40); this.banner('DOBIJ GO!', 90, EN.fire, 4, 58); Voice.cry(v, 'hurt'); Snd.play('gong'); if (v.st === 'hit') v.dur = 22; }
      else { v.dead = true; if (v.st !== 'launched') v.set_('launched'); v.vy = min(v.vy, -5.5); v.vx = dir * 5; v.y = min(v.y, -.1); v.bounced = 0; a.wins++; this.w = a; this.phase = 'ko'; this.pt = 0; this.dimT = .3; this.slow(.22, 80); this.stop = 16; this.banner('K.O.', 80, EN.fire, 7, 58); v.scream(); this.flash('#ffffff', .8); Fx.boom(x, y, a.S.en, 1.3); Snd.play('boom'); this.shake(14); Cam.tgt = { x: v.x, y: GROUND - 50, z: 1.65, roll: dir * .03, spd: .16 }; setTick(85, () => { if (this.phase === 'ko') Cam.tgt = null; this.dimT = 0; }); }
    }
  },
  // Sopel (ice) zamraża od razu, także w powietrzu: bryła spada na ziemię. Inne moce dokładają szron, a trzeci zamraża stojącego. W jednym combo tylko raz
  frost(a, v, air, ice) {
    if (a.combo === 1) v.icedOnce = 0; if (v.icedOnce) return; if (!ice) { v.frost = min(3, v.frost + 1); v.frostT = 420; Fx.snow(v.x, v.gx - 34, 6); if (air) v.frost = min(v.frost, 2); if (v.frost < 3) return; v.frost = v.frostT = 0; }
    v.icedOnce = 1; v.set_('hit'); v.vy = v.vx = v.juggle = 0; v.grav = 1; v.dur = v.iced = ICE_TIME; Fx.say(v.x, v.gx - 78, 'ZAMROŻENIE!', EN.frost); Fx.ring(v.x, v.gx - 30, EN.frost, 54, 20); Fx.ice(v.x, v.gx - 30, 16); Snd.play('freeze');
  },
  melee(f) {
    const m = f.mv, o = f.opp; if (!m || !m.hits || f.st !== 'attack' || !f.vis || !o.vis) return;
    m.hits.forEach((h, i) => {
      if (h.ult && !f.done[i] && f.t >= h.e && this.phase === 'fight') { f.done[i] = 1; Fx.say(f.x, f.gx - 78, 'PUDŁO!', EN.gold); }
      if (f.done[i] || f.t < h.s || f.t >= h.e) return; const r = f.box(h), b = o.hurt(); if (!hit(r, b) || (h.grab && !this.canGrab(o))) return;
      // starcie ostrzy
      const m2 = o.mv, h2 = m2 && m2.hits && m2.hits[0]; if (o.st === 'attack' && h2 && !o.done[0] && !h.ult && !h2.ult && !h.grab && !h2.grab && o.t > h2.s - 4 && o.t < h2.e && o.face !== f.face && hit(o.box(h2), f.hurt())) return this.clash(f, o, i);
      f.done[i] = 1; const dir = m === MOVES.vaelisD ? (o.x >= f.x ? 1 : -1) : f.face; const t = f.wp(f.J.tip); if (this.strike(f, o, h, [lerp(o.x, clamp(t[0], o.x - 12, o.x + 12), .6), clamp(t[1], b.y + 8, b.y + b.h - 6)], dir) && h.bounce && f.st === 'attack' && !this.cine) { f.vy = -6.4; f.y = min(f.y, -.1); f.vx = -f.face * 3; f.airDash = 0; f.set_('air'); } // Spadający Kieł odbija się od rywala
    });
  },
  clash(a, b, i) {
    a.done[i] = b.done[0] = 1; const x = (a.x + b.x) / 2, y = min(a.gx, b.gx) - 38; for (const f of [a, b]) { f.vx = -f.face * 5; f.set_('guard'); f.dur = 14; f.power = min(100, f.power + 6); }
    Fx.star(x, y, GOLD, 44); Fx.ring(x, y, GOLD, 60, 20); Fx.ring(x, GROUND, GOLD, 70, 20, .25); Fx.sparks(x, y, a.S.en, 26, 8); Fx.sparks(x, y, b.S.en, 26, 8); Fx.say(x, y - 34, 'STARCIE!'); Snd.play('clash'); this.stop = 12; this.slow(.35, 22); this.shake(9); this.flash('#ffffff', .4);
  },
  starRing(f) { // kontra Kage: shurikeny wylatują na boki, zawisają i wracają; cała obręcz trafia najwyżej raz
    const ring = { x: f.x, y: f.gx - 34, far: 111 }; Snd.play('shuriken'); // 111 + promień pocisku 7 = 118, czyli 1,5 zasięgu cięcia z kontry (79)
    for (let i = 0; i < 10; i++) this.shots.push({ own: f, x: f.x, y: ring.y, vx: 0, vy: 0, t: 0, star: 1, r: 7, ring, a: i * PI / 5, hit: { dmg: 4, st: 22, kb: 3, el: 1, gd: 8 } });
  },
  ringHit(s, o) { // rywal w trakcie ciosu wręcz: shuriken uruchamia kontrę; w innym wypadku lekko rani
    const f = s.own, c = f.mv && f.mv.counter, h = o.st === 'attack' && o.mv.hits;
    if (c && f.t < c[1] && h && !h[0].ult && o.t < h[h.length - 1].e && !(o.inv > 0) && this.phase === 'fight') { this.counter(o, f, [s.x, s.y]); return true; }
    return this.strike(f, o, s.hit, [s.x, s.y], o.x >= s.ring.x ? 1 : -1, true);
  },
  worldTick(dt) {
    const S = this.shots;
    for (const s of S) {
      if (s.hold > 0) { s.hold -= dt; continue; } // zatrzymany w kręgu Orryna
      s.t += dt; s.x += s.vx * dt; s.y += (s.vy || 0) * dt; const en = s.own.S.en, o = s.own.opp;
      if (s.k) SHOT[s.k].tick(s, dt, en);
      else if (s.hunt) {
        const dx = o.x - s.x, dy = o.gx - 34 - s.y, l = hypot(dx, dy) || 1; s.vx += dx / l * .11 * dt; s.vy += (dy / l * .11 + sin(s.t * .12) * .03) * dt; const v = hypot(s.vx, s.vy), m = 2.3; if (v > m) { s.vx *= m / v; s.vy *= m / v; } if (chance(.5 * dt)) Fx.flame(s.x - s.vx * 3, s.y + rnd(-5, 5), 1, .5, en, 4); if (chance(.08 * dt)) Fx.souls(s.x, s.y, 1, en);
        const m2 = o.st === 'attack' && o.mv.hits, cut = m2 && m2.some(h => o.t >= h.s && o.t < h.e && hit(o.box(h), { x: s.x - 9, y: s.y - 9, w: 18, h: 18 })); if (cut || s.t > 180) { s.dead = 1; Fx.souls(s.x, s.y, 9, en); Fx.ring(s.x, s.y, en, 26, 12); if (cut) { Fx.sparks(s.x, s.y, en, 16, 5); Snd.play('slice'); } }
      }
      else if (s.bomb) {
        if (!s.land) { s.vy += .34 * dt; Fx.flame(s.x, s.y, chance(dt) ? 1 : 0, .7, en, 5); if (s.y >= GROUND - 7 && s.vy > 0) { s.y = GROUND - 7; s.vx = s.vy = 0; s.land = s.t; Fx.dust(s.x, GROUND, 6); Fx.debris(s.x, GROUND, 5, 3); Snd.play('land'); this.shake(3); } }
        else { if (chance(.6 * dt)) Fx.add({ k: 'ember', x: s.x + rnd(-6, 6), y: s.y - 5, vx: rnd(-.8, .8), vy: -rnd(1, 2.4), life: 30, c: en }); if (this.cine) s.land += dt; else if (s.t > s.land + this.bomb.fuse) this.bombBurst(s); }
      }
      else if (s.ring) {
        const k = s.ring.far * sin(PI * min(1, s.t / 34)), sy = sin(s.a), x = clamp(s.ring.x + cos(s.a) * k, 6, SW - 6), y = min(GROUND - 5, s.ring.y + sy * k * (sy < 0 ? .75 : .3));
        s.vx = x - (s.px === undefined ? x : s.px); s.vy = y - (s.py === undefined ? y : s.py); s.px = s.x = x; s.py = s.y = y; if (chance(.12 * dt)) Fx.petals(x, y, 1, en); if (s.t >= 34) s.dead = 1;
      }
      else if (s.star) { if (chance(.3 * dt)) Fx.petals(s.x, s.y, 1, en); if (s.y > GROUND) { s.dead = 1; Fx.sparks(s.x, GROUND, en, 7, 3); } }
      else if (s.whirl) { if (chance(.9 * dt)) Fx.sand(s.x + rnd(-10, 10), GROUND - rnd(6), 2, en, 1.6, 2.2); if (s.t > 85) { s.dead = 1; Fx.sand(s.x, s.y, 24, en, 2); } }
      else if (s.boom) { s.vx -= s.dir * .13 * dt; s.cool -= dt; if (!s.back && s.vx * s.dir < 0) { s.back = 1; s.used = 0; } if (chance(.5 * dt)) Fx.flame(s.x + rnd(-14, 14), s.y + rnd(-14, 14), 1, .6, en, 4); if (chance(.1 * dt)) Fx.souls(s.x, s.y, 1, en); if (s.back && (abs(s.x - s.own.x) < 14 || (s.x - s.own.x) * s.dir < 0)) { s.dead = 1; Fx.ring(s.x, s.y, en, 20, 10); } if (s.t % 14 < dt) Snd.play('swing', 'nekros'); }
      else if (s.b) { if (chance(.8 * dt)) Fx.sparks(s.x, s.y + rnd(-14, 14), en, 1, 2, s.vx > 0 ? PI : 0, 1); if (chance(.35 * dt)) Fx.bolt(s.x, s.y + rnd(-12, 12), s.x - s.vx * rnd(4, 8), s.y + rnd(-22, GROUND - s.y), en, 5, .5); }
      else { Fx.flame(s.x - s.vx, s.y, chance(dt) ? 2 : 1, .8, en, 6.5); if (chance(.3 * dt)) Fx.add({ k: 'smoke', x: s.x - s.vx * 3, y: s.y, vy: -.3, life: 26, s: 4, c: EN.smoke }); }
      if (s.x < 0 || s.x > SW) s.dead = 1; if (s.dead) continue;
      if (s.dead || s.bomb || (s.ring && (s.ring.used || s.t < 2))) continue; const z = !s.ring && S.find(q => q.own !== s.own && !q.dead && !q.bomb && !q.ring && abs(q.x - s.x) < 20 && abs(q.y - s.y) < 30); if (z) { z.dead = s.dead = 1; Fx.boom((s.x + z.x) / 2, s.y, en, 1.3); Fx.sparks(s.x, s.y, z.own.S.en, 30, 7); Snd.play('boom'); this.shake(9); this.flash('#ffffff', .35); continue; }
      if (s.boom && (s.used || s.cool > 0)) continue;
      const b = o.hurt(); if (hit({ x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }, b)) { if (s.ring) { if (this.ringHit(s, o)) s.ring.used = 1; continue; } const r = this.strike(s.own, o, s.hit, [s.x, s.y], s.k && SHOT[s.k].side ? (o.x >= s.own.x ? 1 : -1) : s.boom ? s.dir : s.hunt ? (o.x >= s.x ? 1 : -1) : sign(s.vx), true); if (r === 'parry') { s.own = o; s.vx *= -1.35; if (s.boom) { s.vx = sign(s.vx) * 6.2; s.dir = sign(s.vx); s.back = s.used = 0; s.cool = 6; } s.t = 0; } else if (r && s.boom) { s.used = 1; s.cool = 12; } else if (r) { s.dead = 1; if (s.k) SHOT[s.k].hit(s, en); else if (s.star) Fx.sparks(s.x, s.y, en, 10, 4); else if (s.whirl) Fx.sand(s.x, s.y, 46, en, 4, 2); else if (s.hunt) { Fx.souls(s.x, s.y, 14, en); Fx.ring(s.x, s.y, en, 36, 14); Snd.play('bite'); } else { Fx.boom(s.x, s.y, en, .9); Snd.play('boom'); } } }
    }
    this.shots = this.shots.filter(s => !s.dead);
    for (const z of this.zones) {
      const was = z.t; z.t += dt; const en = z.own.S.en; if (z.t < z.delay) continue;
      if (was < z.delay || !z.go) {
        z.go = 1; if (ZONE[z.k]) ZONE[z.k].go(z, en); else if (z.k === 'bolt') { for (let i = 0; i < 2; i++) Fx.bolt(z.x + rnd(-40, 40), SKY, z.x, GROUND, en, 15, 2); Fx.boom(z.x, GROUND - 4, en, 1); Fx.crack(z.x, en, 36); Fx.debris(z.x, GROUND, 10, 5); this.flash('#a0e8ff', .3); Snd.play('thunder'); this.shake(7); }
        else if (z.k === 'sand') { Fx.ring(z.x, GROUND, en, 44, 16, .25); Fx.sand(z.x, GROUND - 4, 40, en, 2.6, 3); Snd.play('sand'); this.shake(4); }
        else if (z.k === 'spear') { Fx.sand(z.x, GROUND - 4, 22, en, 3, 2.5); Fx.crack(z.x, en, 22); Snd.play('spear'); this.shake(4); }
        else if (z.k === 'clone') { }
        else if (z.k === 'dune') { Fx.sand(z.x, GROUND - 14, 34, en, 4, 5); }
        else if (z.k === 'hands') { Fx.ring(z.x, GROUND, en, 44, 16, .25); Fx.debris(z.x, GROUND, 9, 4); Fx.souls(z.x, GROUND - 10, 8, en); Snd.play('soul'); Snd.play('boom'); this.shake(5); }
        else { Fx.ring(z.x, GROUND, en, 32, 14, .25); Fx.debris(z.x, GROUND, 5, 5); Snd.play('pillar'); this.shake(4); }
      }
      if (ZONE[z.k] && ZONE[z.k].tick) ZONE[z.k].tick(z, dt, en);
      if (z.k === 'pillar') { const p = (z.t - z.delay) / z.dur; for (let i = 0; i < 4; i++) if (chance(dt)) Fx.add({ k: 'fire', x: z.x + rnd(-9, 9), y: GROUND - rnd(16), vx: rnd(-.4, .4), vy: -rnd(3, 8) * (1 - p * .6), drag: .95, life: rnd(12, 24), s: rnd(4, 9) * (1 - p * .4), c: en }); }
      if (z.k === 'clone' && !z.done && !this.cine) {
        const o = z.own.opp, b = { x: z.x - 13, y: GROUND - 58, w: 26, h: 58 }, at_ = o.st === 'attack' && o.mv.hits && o.mv.hits.some(h => o.t >= h.s && o.t < h.e && hit(o.box(h), b)); if (z.t > z.delay + z.dur - 10 || (at_ && o.mv.ult)) { // superatak zdmuchuje klona bez kary
          z.done = 1; Fx.petals(z.x, GROUND - 30, 24, en); }
        else if (!o.dead && o.vis && !(o.inv > 0) && (at_ || (['move', 'crouch', 'air', 'dash', 'attack', 'block'].includes(o.st) && hit(o.hurt(), b)))) this.cloneBurst(z);
      }
      if (z.hit && !z.done && z.t < z.delay + (z.act || 1e9)) { const b = z.own.opp.hurt(); if (hit({ x: z.x - z.w / 2, y: GROUND - (z.hh || 96), w: z.w, h: (z.hh || 96) + 2 }, b)) { z.done = 1; const o = z.own.opp; const r = this.strike(z.own, o, z.hit, [o.x, o.gx - 26], o.x >= z.own.x ? 1 : -1, true); if (r) for (const q of this.zones) if (q.own === z.own && q.k === z.k) q.done = 1; } }
    }
    this.zones = this.zones.filter(z => z.t < z.delay + z.dur);
  },
  collide() {
    const [a, b] = this.f; if (this.phase === 'cine' || this.cine || a.fix || b.fix || a.dead || b.dead || a.st === 'down' || b.st === 'down' || a.rushT > 0 || b.rushT > 0 || !a.vis || !b.vis) return;
    if (abs(a.y - b.y) < 44) { const d = b.x - a.x, m = 25; if (abs(d) < m) { const s = d === 0 ? (a.side ? -1 : 1) : sign(d), p = (m - abs(d)) / 2 * .6; a.x = clamp(a.x - s * p, 24, SW - 24); b.x = clamp(b.x + s * p, 24, SW - 24); } }
    const D = 330, d = b.x - a.x; if (abs(d) > D) { const e = (abs(d) - D) / 2 * sign(d); a.x += e; b.x -= e; }
  },
  fightTick() {
    if (!this.demo) Mode.tick(); this.time += 1; for (const j of JOBS) j.n--; for (const j of JOBS.filter(j => j.n <= 0)) { JOBS.splice(JOBS.indexOf(j), 1); j.f(); }
    if (this.tsT > 0 && --this.tsT <= 0) this.ts = 1;
    for (const f of this.f) f.input();
    this.fl *= .86; this.shk *= .87; this.dim += (this.dimT - this.dim) * .12; this.barK += (this.bars - this.barK) * .13; this.hudK += (this.hudT - this.hudK) * .15;
    if (this.msg && ++this.msg.t > this.msg.life) { this.msg = null; this.sub = ''; }
    if (this.stop > 0) { this.stop--; for (const f of this.f) f.flash -= .6, f.shakeX = f.st === 'hit' || f.st === 'launched' || f.st === 'guard' ? 1.6 : 0; Fx.tick(.3); this.camTick(); return; }
    let dt = this.ts; for (const f of this.f) f.shakeX = 0;
    if (!this.cine) this.phaseTick();
    if (this.ink) { this.ink.t++; dt = 1; }
    if (this.cine) { const g = this.cine; this.wait -= dt; while (this.cine === g && this.wait <= 0) { const r = g.next(); if (r.done) { if (this.cine === g) this.cine = null; break; } this.wait += r.value; } }
    for (const t of this.tweens) { t.t += dt; const k = EASE[t.e](min(1, t.t / t.d)); for (const q in t.to) t.o[q] = lerp(t.a[q], t.to[q], k); } this.tweens = this.tweens.filter(t => t.t < t.d);
    const frozen = this.f.some(f => f.freeze);
    for (const f of this.f) if (!f.freeze) f.tick(f.slowT > 0 && !this.cine && SLOWED[f.st] && !f.charging ? dt * SLOW : dt); for (const f of this.f) if (f.slowT > 0) f.slowT--;
    if (this.hook) this.hook();
    if (!this.cine) { for (const f of this.f) this.melee(f); }
    if (!frozen && !this.ink) this.worldTick(dt); this.collide();
    for (const f of this.f) f.hpLag += (f.hp - f.hpLag) * (f.opp.comboT > 60 ? .01 : .07);
    Stage.tick(dt); Fx.tick(dt); this.camTick();
  },
  camTick() {
    const [a, b] = this.f, g = Cam.tgt; let x, y, z, r = 0, s = .11;
    if (g) ({ x, y, z, roll: r, spd: s } = g);
    else { x = (a.x + b.x) / 2; z = clamp(W / (abs(a.x - b.x) + 165), 1.02, 1.38); if (this.phase === 'finish') z = min(1.5, z * 1.12); y = GROUND + 27 - H / z / 2 + min(0, min(a.y, b.y) + 30) * .35; }
    Cam.x += (x - Cam.x) * s; Cam.y += (y - Cam.y) * s; Cam.z += (z - Cam.z) * s * .9; Cam.roll += (r - Cam.roll) * s; Cam.ext += ((g ? 1 : 0) - Cam.ext) * s; const e = EDGE * Cam.ext; Cam.ox = clamp(round(Cam.x - W / 2), round(-e), round(SW - W + e)); // w scenkach kamera może wyjść za krawędź areny
  },

  // ── rysowanie ──
  render() {
    const c = vctx, F = Fx.front, B = Fx.back; if (this.f.length) for (const f of this.f) if (f.vis) f.build();
    F.clear(); B.clear(); F.ox = B.ox = Cam.ox; c.globalAlpha = 1;
    if (this.ink) this.drawInk(F);
    else {
      Stage.draw(c, Cam.ox); if (this.dim > .01) { c.globalAlpha = this.dim; c.fillStyle = '#070614'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
      Fx.draw(); for (const f of this.f) f.drawFx(F, B); if (this.paint) this.paint(F, B); this.drawWorld(F, B); B.flush(); F.flush();
      for (const f of this.f) f.reflect(c); c.drawImage(B.cv, 0, 0);
      const o = this.f[0].st === 'attack' || this.f[0].st === 'win' ? [1, 0] : [0, 1]; for (const i of o) this.f[i].draw(c);
      c.drawImage(F.cv, 0, 0); Stage.drawFg(c, Cam.ox);
      if (this.warp) for (let y = 0; y < H; y++) { const o = round(sin(y * .07 + this.time * .09) * this.warp.a); if (o) c.drawImage(view, 0, y, W, 1, o, y, W, 1); } // obraz faluje (Pocałunek Żmii)
    }
    // na ekran: kadr kamery w dużych pikselach + poświata
    const low = this.mode === 'select' || this.mode === 'talk', s = sctx, k = this.shk, z = max(1, Cam.z) * (1 + k * .004), vw = W / z, vh = H / z, sx = clamp(Cam.x - Cam.ox - vw / 2 + rnd(-k, k), 0, W - vw), sy = clamp(Cam.y - vh / 2 + rnd(-k, k), 0, low ? H : H - vh); if (low) { s.fillStyle = '#0b0918'; s.fillRect(0, 0, 1920, 1080); }
    s.save(); s.imageSmoothingEnabled = false; if (abs(Cam.roll) > .002) { s.translate(960, 540); s.rotate(Cam.roll); const q = 1 + abs(Cam.roll) * 1.85; s.scale(q, q); s.translate(-960, -540); }
    s.drawImage(view, sx, sy, vw, vh, 0, 0, 1920, 1080);
    gctx.globalCompositeOperation = 'copy'; gctx.imageSmoothingEnabled = true; if (!this.ink) { gctx.drawImage(B.cv, 0, 0, 96, 54); gctx.globalCompositeOperation = 'lighter'; } gctx.drawImage(F.cv, 0, 0, 96, 54);
    s.imageSmoothingEnabled = true; s.globalCompositeOperation = 'lighter'; s.globalAlpha = this.ink ? .3 : .62; s.drawImage(glow, sx / 4, sy / 4, vw / 4, vh / 4, 0, 0, 1920, 1080); s.restore();
    if (this.fl > .02 && !this.ink) { s.globalAlpha = min(1, this.fl) * (this.mode === 'menu' ? .4 : .85); s.fillStyle = this.flc; s.fillRect(0, 0, 1920, 1080); s.globalAlpha = 1; }
    if (this.barK > .01) { s.fillStyle = '#000'; const h = floor(this.barK * 16) * SCALE; s.fillRect(0, 0, 1920, h); s.fillRect(0, 1080 - h, 1920, h); }
    if (this.mode === 'menu' || this.mode === 'help' || this.mode === 'settings' || this.mode === 'online' || this.mode === 'pause' || this.mode === 'confirm') { s.fillStyle = this.mode === 'menu' || ((this.mode === 'online' || this.mode === 'settings') && !Touch.on) ? 'rgba(6,5,20,.58)' : 'rgba(6,5,20,.84)'; s.fillRect(0, 0, 1920, 1080); }
    hud.clear(); this.drawHud(hud); hud.flush(); s.imageSmoothingEnabled = false; s.drawImage(hud.cv, 0, 0, 1920, 1080); Touch.draw();
  },
  drawWorld(F, B) {
    if (Mode.train) Train.world(F);
    for (const f of this.f) if (f.slowT > 0 && f.vis && !this.cine) { const x = f.x, y = f.gx - 84, a = this.time * .05; F.disc(x, y, 6.4, EN.clock[4]); F.disc(x, y, 5.2, EN.clock[1]); F.line(x, y, x + sin(a) * 4, y - cos(a) * 4, EN.clock[4]); F.line(x, y, x + sin(a * .2) * 3, y - cos(a * .2) * 3, EN.clock[4]); }
    for (const f of this.f) if (f.vis && !this.cine) { // znaki nad głową: kryształki szronu i kropla trucizny
      const y = f.gx - 72; for (let i = 0; i < f.frost; i++) { const x = f.x + (i - (f.frost - 1) / 2) * 9; F.poly([[x, y - 5], [x + 3, y], [x, y + 5], [x - 3, y]], EN.frost[3]); F.poly([[x, y - 3], [x + 2, y], [x, y + 3], [x - 2, y]], EN.frost[1]); }
      if (f.iced > 0) for (let i = 0; i < 6; i++) { const x = f.x - 15 + i * 6, h = 14 + (i * 7) % 11; F.poly([[x - 4, f.gx + 3], [x + (i - 2.5), f.gx - h], [x + 4, f.gx + 3]], EN.frost[i & 1 ? 1 : 2]); F.line(x, f.gx + 2, x + (i - 2.5), f.gx - h, EN.frost[0]); }
      if (f.pois > 0) { const x = f.x, Y = y - (f.frost ? 12 : 0) + sin(this.time * .15); F.poly([[x, Y - 6], [x + 4, Y + 1], [x - 4, Y + 1]], EN.venom[3]); F.disc(x, Y + 1.5, 4, EN.venom[3]); F.disc(x, Y + 1.5, 2.8, EN.venom[1]); F.line(x, Y - 4, x, Y, EN.venom[1]); }
    }
    for (const s of this.shots) {
      const c = s.own.S.en, d = sign(s.vx), t = s.t;
      if (s.k) SHOT[s.k].draw(F, B, s, c, d);
      else if (s.hunt) {
        const f = s.vx < 0 ? -1 : 1, k = min(1, t / 10, (190 - t) / 14), j = 1.5 + 1.5 * sin(t * .35); B.disc(s.x, s.y, 19 * k, c[3], 5); for (let i = 9; i > 0; i--) { const X = s.x - s.vx * i * 2.6 - f * i, Y = s.y - s.vy * i * 2 + sin(t * .25 - i * .7) * (i * .55); F.disc(X, Y, (8.5 - i * .75) * k, c[i > 5 ? 3 : 2]); } F.disc(s.x, s.y, 9.5 * k, c[3]); F.disc(s.x, s.y - 1, 8 * k, c[1]); F.disc(s.x - f, s.y - 2.5, 5 * k, c[0]);
        for (const u of [-.5, 5]) F.disc(s.x + f * u, s.y - 1.5, 2.2, c[4]); F.poly([[s.x - f * 3, s.y + 3], [s.x + f * 8, s.y + 2], [s.x + f * 6, s.y + 5 + j], [s.x - f, s.y + 5 + j]], c[4]); for (const u of [0, 3, 6]) F.rect(s.x + f * u, s.y + 3, 1, 2, c[0]); for (const e of [-1, 1]) F.line(s.x - f * 2, s.y + 5, s.x + f * (9 + sin(t * .2 + e)), s.y + 8 + e * 3, c[2], 2);
      }
      else if (s.bomb) { const p = s.land ? 1 + sin((t - s.land) * (.5 + (t - s.land) * .03)) * .22 : 1, r = 7.5 * p, h = s.land && (t - s.land) % 6 < 3; B.disc(s.x, s.y, 17 * p, c[3], 5); if (s.land) B.ring(s.x, GROUND + 2, this.bomb.r, c[h ? 1 : 2], 9, 4, t * .06); const q = s.land ? .4 : t * .2 * (d || 1), R = (k, j) => Array.from({ length: 8 }, (_, i) => at([s.x, s.y], q + i * TAU / 8, r * k * (1 + ((i * 5 + j) % 3 - 1) * .13), 0)), m = (u, v) => at([s.x, s.y], q, u * r, v * r); F.poly(R(1.4, 0), c[h ? 0 : 3]); F.poly(R(1.22, 0), c[h ? 0 : 1]); F.poly(R(1.02, 0), h ? c[1] : col('#3a2030')); if (!h) F.poly([m(-.7, -.5), m(-.1, -.8), m(.2, -.2), m(-.4, .1)], col('#6a3a40')); /* skała z pęknięciami */ for (const [u, v, x, y] of [[-.9, .3, -.1, .1], [-.1, .1, .3, -.8], [-.1, .1, .5, .4], [.5, .4, .9, .1], [.5, .4, .2, .9]]) F.line(...m(u, v), ...m(x, y), c[h ? 0 : 1], s.land ? 2 : 1); }
      else if (s.star) { const P4 = []; for (let i = 0; i < 8; i++) { const a = t * .5 * d + i * PI / 4, r = i & 1 ? 2.6 : 8; P4.push([s.x + cos(a) * r, s.y + sin(a) * r]); } F.line(s.x - s.vx * 3, s.y - (s.vy || 0) * 3, s.x, s.y, c[3], 3, 0, 9); F.poly(P4, c[1]); F.disc(s.x, s.y, 2.6, c[0]); F.set(s.x, s.y, c[4]); }
      else if (s.whirl) { const k = min(1, t / 10, (92 - t) / 8); Fx.twister(F, s.x, GROUND + 2, 62 * k, 19 * k, c, t * 1.6); }
      else if (s.boom) { const a = t * .42 * s.dir; for (let i = 2; i >= 0; i--) { const q = a - i * .45 * s.dir, o = at([s.x, s.y], q, -14, 0); if (i) F.line(...at([s.x, s.y], q, 12, 0), ...at([s.x, s.y], q, 20, 14 * s.dir), c[3], 3, 0, 10); else scytheFx(F, o, q, .78, c, s.dir); } }
      else if (s.b) { for (let i = 0; i < 4; i++) { const r = 19 - i * 2; for (let q = -1.25; q <= 1.25; q += .045) { const w = cos(q * 1.2) * (5 - i); F.line(s.x + d * (cos(q) * r - 12), s.y + sin(q) * r * 1.25, s.x + d * (cos(q) * r - 12 - w), s.y + sin(q) * r * 1.25, c[3 - i]); } } drawBolt(F, jag(s.x - d * 8, s.y - 24, s.x - d * 8, s.y + 24, 9), c, .5); }
      else { const p = sin(t * .8); B.disc(s.x, s.y, 21 + p, c[3], 4); F.disc(s.x, s.y, 12 + p, c[3]); F.disc(s.x + d, s.y, 10 + p, c[2]); F.disc(s.x + d * 2, s.y, 7.5, c[1]); F.disc(s.x + d * 2.5, s.y, 5, c[0]); }
    }
    for (const z of this.zones) {
      const c = z.own.S.en; if (ZONE[z.k]) { ZONE[z.k].draw(F, B, z, c, (z.t - z.delay) / z.dur); continue; }
      if (z.k === 'clone') { // obraz Kage, lekko migoczący i różowy na brzegach
        const T = this.time, end = z.delay + z.dur - z.t, D = z.done ? 6 : end < 20 ? 6 + end / 2 : 15 - (floor(T / 5) % 7 === 0 ? 5 : 0), px = z.px; Fx.ground(B, z.x, GROUND + 2, 20, T * .04, c, 1);
        for (let i = FW; i < px.length - FW; i++) { const p = px[i]; if (!p) continue; const ed = !px[i - 1] || !px[i + 1] || !px[i - FW] || !px[i + FW], y = i / FW | 0; B.set(z.x + (i % FW - FX0) * z.face + ((y + (T >> 2)) % 23 === 0 ? 2 : 0), GROUND + y - FY0, ed ? c[2] : (y + (T >> 1)) % 9 === 0 ? c[1] : p, D); } continue;
      }
      if (z.t < z.delay) { if (z.k === 'spear') { const k = z.delay - z.t; B.ring(z.x, GROUND + 2, 12, c[2], 3); if (k < 7) Fx.spear(F, z.x, GROUND + 4 - k * 26, PI / 2, 46, c); } else if (z.k === 'dune') { } else if (z.k !== 'pillar') { Fx.ground(B, z.x, GROUND + 2, 26, this.time * .1, c, z.t / z.delay * 2); if (z.k === 'bolt') F.line(z.x, 0, z.x, GROUND, c[2], 1, 4, 8); } else B.ring(z.x, GROUND + 1, 12, c[2], 3); }
      else if (z.k === 'sand') { const p = (z.t - z.delay) / z.dur, r = 27 * min(1, p * 8) * (p > .8 ? (1 - p) / .2 : 1), T = this.time; if (r > 2) { B.disc(z.x, GROUND + 3, r, c[3], 16, r * .24); B.disc(z.x, GROUND + 3, r * .6, c[4], 16, r * .14); for (const [q, i] of [[1, 1], [.74, 2], [.45, 1]]) B.ring(z.x, GROUND + 3, r * q, c[i], r * q * .24, 5, -T * .12 / q); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + T * .16, h = (T * 1.3 + i * 11) % 24; F.set(z.x + cos(a) * r * .7, GROUND + 2 - h, c[1 + (i & 1)]); F.set(z.x + cos(a) * r * .7, GROUND + 3 - h, c[2]); } } }
      else if (z.k === 'spear') { const p = (z.t - z.delay) / z.dur; Fx.spear(F, z.x, GROUND + 6, PI / 2, 46, c, p > .5 ? 32 * (1 - p) : 16); }
      else if (z.k === 'dune') { const p = (z.t - z.delay) / z.dur, h = 74 * sin(min(1, p * 1.7) * PI * .5) * (p > .55 ? (1 - p) / .45 : 1), w = i => sin(this.time * .4 + i + z.x) * 3; for (const [r, k, q] of [[24, 3, 1], [18, 2, .84], [11, 1, .64]]) F.poly([[z.x - r, GROUND + 2], [z.x - r * .5 + w(k), GROUND - h * q * .7], [z.x + z.own.face * 8 + w(1), GROUND - h * q], [z.x + r * .6 + w(k + 2), GROUND - h * q * .6], [z.x + r, GROUND + 2]], c[k]); }
      else if (z.k === 'hands') { const p = (z.t - z.delay) / z.dur, h = min(1, p * 5) * (p > .7 ? (1 - p) / .3 : 1); B.disc(z.x, GROUND + 2, 26, c[4], 16, 6); B.ring(z.x, GROUND + 2, 26, c[1], 6); for (let i = 0; i < 5; i++) Fx.hand(F, z.x + (i - 2) * 10, GROUND + 3, (30 + (i * 11) % 19) * h, c, this.time + i * 17, (2 - i) * .2); }
      else if (z.k === 'pillar') { const p = (z.t - z.delay) / z.dur, h = 100 * sin(min(1, p * 1.5) * PI * .5) * (p > .7 ? (1 - p) / .3 : 1), w = i => 1 + .3 * sin(this.time * .7 + i); for (const [r, k, q] of [[13, 3, 1], [10, 2, .92], [6, 1, .8], [3, 0, .66]]) F.poly([[z.x - r * w(k), GROUND + 1], [z.x - r * .7 * w(k + 2), GROUND - h * q * .6], [z.x + sin(this.time * .5) * 4, GROUND - h * q], [z.x + r * .7 * w(k + 4), GROUND - h * q * .55], [z.x + r * w(k + 1), GROUND + 1]], c[k]); }
    }
  },
  // Klatka uderzeniowa: kontury + wielkie cięcie
  drawInk(L) {
    const { a, v, ang, x, y, t, seed } = this.ink, c = a.S.en, vc = v.S.en; L.px.fill(col('#050714')); let sd = seed; const R = (p, q) => { sd = (sd * 16807) % 2147483647; return p + (q - p) * sd / 2147483647; };
    for (let i = 5; i > 0; i--) L.disc(x, y, 14 * i + sin(t * .8) * 2, i & 1 ? col('#1a1838') : col('#231f48'), i > 3 ? 7 : 12); L.disc(x, y, 13, col('#5a4a80'), 11);
    for (let i = 0; i < 30; i++) { const q = R(0, TAU), r0 = R(75, 150) + t * 2, r1 = r0 + R(14, 60); L.line(x + cos(q) * r0, y + sin(q) * r0, x + cos(q) * r1, y + sin(q) * r1, i % 3 ? c[3] : c[1], 1, i % 4 ? 0 : 3); }
    for (const f of [v, a]) if (f.vis) {
      const px = f.buf.px, e = f.S.en, out = [f.S.out, e[3]]; for (let i = FW; i < px.length - FW; i++) { const p = px[i]; if (!p) continue; const ed = !px[i - 1] || !px[i + 1] || !px[i - FW] || !px[i + FW]; const X = f.x + (i % FW - FX0) * f.face, Y = f.gx + (i / FW | 0) - FY0; if (ed) L.set(X, Y, e[1]); else if (out.includes(p)) L.set(X, Y, e[3]); else L.set(X, Y, BLACK, 13); }
      f.drawTrail(L);
    }
    const k = EASE.out(min(1, t / 4 + .35)), u = cos(ang), w = sin(ang), l = 420 * k, th = max(1, 6 - t * .22);
    const off = (o, cc, h, dash = 0) => L.line(x - u * l - w * o, y - w * l + u * o, x + u * l - w * o, y + w * l + u * o, cc, h, dash);
    off(0, c[3], round(th + 5)); off(0, c[2], round(th + 3)); off(0, c[1], round(th + 1)); off(0, c[0], round(th - 1)); off(-16, c[1], 1, 2); off(13, c[2], 1, 2); off(24, vc[2], 1, 3);
    drawBolt(L, jag(x - u * l, y - w * l - 8, x + u * l, y + w * l + 14, 40), c, .4);
    L.poly([[x - 46, y], [x, y - 2], [x + 46, y], [x, y + 2]], c[0]); L.poly([[x, y - 46], [x + 2, y], [x, y + 46], [x - 2, y]], c[1]); L.flush(); vctx.drawImage(L.cv, 0, 0);
  },

  drawHud(L) {
    const m = this.mode, T = this.time; if (m === 'menu') return this.drawMenu(L); if (m === 'help') return Help.draw(L); if (m === 'settings') return this.drawSettings(L); if (m === 'online') return Net.draw(L); if (m === 'confirm') return this.drawConfirm(L); if (m === 'select') return Sel.draw(L); if (m === 'tower') return Tower.draw(L); if (m === 'talk') return Talk.draw(L); if (m === 'pause' && Mode.train) return Train.pause(L);
    if (this.hudK > .05 && !this.ink) {
      const oy = floor((1 - this.hudK) * -40), low = floor((1 - this.hudK) * 34);
      for (const f of this.f) {
        const R = f.side, X = (x, w) => R ? W - x - w : x, bx = 30, bw = 132, y = 11 + oy, c = f.S.en;
        L.rect(X(bx - 2, bw + 4), y - 2, bw + 4, 13, BLACK); L.rect(X(bx - 1, bw + 2), y - 1, bw + 2, 11, f.S.trim[2]); L.rect(X(bx, bw), y, bw, 9, DARK);
        const bar = (v, cc, yy, h) => { const w = round(bw * v / 100); if (w > 0) L.rect(R ? W - bx - bw : bx + bw - w, yy, w, h, cc); }; // pasek kurczy się ku portretowi przeciwnika
        const danger = f.hp < 25 && floor(T / 8) & 1; bar(f.hpLag, col('#fff2d0'), y, 9); bar(f.hp, danger ? RED : f.S.cloth[2], y, 9); bar(f.hp, danger ? RED : f.S.cloth[1], y, 5); bar(f.hp, f.S.cloth[0], y + 1, 1);
        for (let i = 1; i < 4; i++) L.rect(X(bx + bw * i / 4, 1), y + 7, 1, 2, BLACK);
        L.rect(X(bx + 62, 70), y + 13, 70, 4, BLACK); const gw = round(68 * f.guard / 100); L.rect(R ? W - bx - 131 : bx + 131 - gw, y + 14, gw, 2, f.guard < 30 ? RED : f.guard >= 100 ? GOLD[1] : col('#8f98b8')); /* złoty = pełna garda, zatrzyma superatak */
        L.disc(X(14, 0), y + 8, 14, BLACK); L.disc(X(14, 0), y + 8, 13, f.S.trim[2]); L.disc(X(14, 0), y + 8, 12, DARK);
        const hm = f.S.map.map; for (let v = 0; v < hm.length; v++) for (let u = 0; u < hm[0].length; u++) { const p = f.S.pal[hm[v][u]]; if (p) L.put(R ? W - 14 - (u - 11) - 1 : 14 + u - 11, y - 2 + v, p); }
        text(L, f.name, X(bx, 0), y + 14, WHITE, 1, R); if (!Mode.train) for (let i = 0; i < this.need; i++) { const gx = X(bx + bw - 8 - i * 9, 7) + 3, gy = y + 22; L.poly([[gx - 4, gy], [gx, gy - 4], [gx + 4, gy], [gx, gy + 4]], BLACK); L.poly([[gx - 3, gy], [gx, gy - 3], [gx + 3, gy], [gx, gy + 3]], i < f.wins ? GOLD[1] : col('#3a3658')); }
        // moc
        const tc = Touch.ui, py = tc ? 38 + oy : 203 + low, my = tc ? py + 10 : py - 11, full = f.power >= 100; /* przy dotyku na dole są kciuki, więc moc jest pod życiem */ for (let i = 0; i < 5; i++) { const x = X(10 + i * 23, 21), v = clamp((f.power - i * 20) / 20, 0, 1); L.rect(x - 1, py - 1, 23, 8, BLACK); L.rect(x, py, 21, 6, DARK); const w = round(21 * v); const cc = full ? c[floor(T / 5 + i) % 3] : v >= 1 ? c[2] : c[3]; if (w) { L.rect(R ? x + 21 - w : x, py, w, 6, cc); L.rect(R ? x + 21 - w : x, py + 1, w, 1, c[v >= 1 ? 0 : 2]); } }
        if (full && !Mode.train && floor(T / 12) & 1 && !(tc && f.combo > 1)) text(L, 'SUPERATAK GOTOWY!', X(10, 0), my, [c[0], c[1], c[2]], 1, R); else if (f.lowT > 0) text(L, 'BRAK MOCY', X(10, 0), my, RED, 1, R);
        if (f.combo > 1 && f.comboT > 0) { const p = f.comboT > 88 ? 3 : 2; text(L, f.combo, X(14, 0), 50, [c[0], c[1], c[2]], p + 1, R); text(L, f.combo < 5 ? 'CIOSY' : 'CIOSÓW', X(16 + String(f.combo).length * 6 * (p + 1), 0), 62, WHITE, 1, R); text(L, 'OBRAŻENIA ' + round(f.comboDmg), X(14, 0), 78, GREY, 1, R); }
      }
      L.disc(192, 18 + oy, 16, BLACK); L.disc(192, 18 + oy, 15, GOLD[2]); L.disc(192, 18 + oy, 13, DARK); const s = String(Math.ceil(this.clock)).padStart(2, '0'); if (Mode.train) Train.infinity(L, 191.5, 18 + oy); else text(L, s, 193, 11 + oy, this.clock < 11 ? RED : WHITE, 2, .5);
    }
    if (Mode.train && m === 'fight' && !this.ink) Train.hud(L);
    if (this.phase === 'finish' && !this.ink && this.pt > 60 && !this.cine) {
      const w = this.f.find(f => !f.doomed), n = w.dev === 'kbA' ? 'HGFY' : 'BYXA'; // moc, ciężki, lekki, superatak
      if (floor(T / 20) % 3) text(L, 'DOBIJ GO!', 192, 46, EN.fire.slice(0, 4), 3, .5);
      if (w.dev !== 'cpu' && w.dev !== 'net') w.info.fin.forEach((s, i) => { const x = i & 1 ? 200 : 60, y = i > 1 ? 88 : 76; text(L, n[i], x, y, Help.COL['SHLU'[i]]); text(L, '= ' + s, x + 10, y); }); L.rect(142, 101, 100, 3, BLACK); L.rect(143, 102, 98 * (1 - this.pt / 540), 1, GOLD[1]);
    } else if (this.msg && !this.ink && m !== 'pause') {
      const g = this.msg, p = g.t < 7 ? 1 : 0, sc = g.sc + p; if (!(g.t > g.life - 10 && g.t & 2)) { text(L, g.s, 192, g.y - p * 3, [g.c[0], g.c[1], g.c[1], g.c[2], g.c[2], g.c[3]], sc, .5); if (this.sub) text(L, this.sub, 192, g.y + sc * 7 + 6, WHITE, 1, .5); }
    }
    if (Net.on && m === 'fight') { Net.hud(L); if (Net.asking) return this.drawConfirm(L); }
    if (m === 'pause') { text(L, 'PAUZA', 192, 46, GOLD.slice(0, 4), 5, .5); if (this.f.some(f => f.dev.startsWith('pad') && !Pads.get(+f.dev[3]))) text(L, 'PAD ODŁĄCZONY - WŁĄCZ GO I NACIŚNIJ PRZYCISK', 192, 32, RED, 1, .5); this.drawItems(L, 104); }
    if (m === 'over' && this.pt > 20) { const w = this.winner; text(L, w.name, 192, 10, w.S.en.slice(0, 4), 4, .5); text(L, Mode.tower ? Tower.overText() : 'ZWYCIĘZCA MECZU', 192, 44, WHITE, 2, .5); if (this.pt > 50) this.drawItems(L, Touch.on ? 176 : 168); }
  },

  // ── menu ──
  settings(from) { this.back = from; this.backSel = this.sel; this.mode = 'settings'; this.sel = 0; },
  // pytanie przed opuszczeniem walki; zaznaczone jest NIE, żeby przypadkowe wciśnięcie niczego nie skasowało
  ask(info, yes, head = 'OPUŚCIĆ WALKĘ?', line = 'WYNIK MECZU PRZEPADNIE') { this.askFrom = this.mode; this.askHead = head; this.askLine = line; this.askInfo = info; this.askYes = yes; this.askSel = this.sel; this.mode = 'confirm'; this.sel = 1; },
  unask() { this.mode = this.askFrom; this.sel = this.askSel; },
  leave() { this.mode = this.back; this.sel = this.backSel; Snd.play('ok', '', 1); },
  sound() { const p = v => v ? v * 10 + '%' : 'WYŁ.'; return [{ s: 'MUZYKA', v: p(Snd.mv), n: Snd.mv, ch: d => Snd.volume('mv', d) }, { s: Voice.on ? 'EFEKTY I GŁOSY' : 'EFEKTY', v: p(Snd.sv), n: Snd.sv, ch: d => Snd.volume('sv', d) }]; },
  items() {
    const c = this.cfg;
    if (this.mode === 'menu') return [
      { s: 'ROZPOCZNIJ WALKĘ', go: src => Sel.open(src) },
      ...(Tower.data.saves.length ? [{ s: 'WCZYTAJ KAMPANIĘ', go: src => Tower.open(src) }, { s: 'NOWA KAMPANIA', go: src => Tower.anew(src) }] : [{ s: 'KAMPANIA', go: src => Tower.open(src) }]),
      { s: 'GRAJ ONLINE', go: () => Net.open() }, { s: 'TRENING', go: src => Train.open(src) },
      { s: 'USTAWIENIA', go: () => this.settings('menu') }, { s: 'PEŁNY EKRAN', go: () => fullscreen() }];
    if (this.mode === 'online') return Net.items(); if (Net.asking) return Net.askItems();
    if (this.mode === 'settings') return [...this.sound(), ...(this.back === 'menu' ? [{ s: 'WYGRANE RUNDY', v: String(c.need), ch: d => { c.need = (c.need - 1 + d + 3) % 3 + 1; Snd.save(); } }] : []), { s: 'STEROWANIE', go: src => Help.open('settings', src) }, { s: 'WRÓĆ', go: () => this.leave() }];
    if (this.mode === 'pause' && Mode.kind) return Mode.tower ? Tower.items() : Train.items();
    if (this.mode === 'pause') return [{ s: 'WRÓĆ DO WALKI', go: () => this.resume() }, { s: 'STEROWANIE', go: src => Help.open('pause', src) }, { s: 'USTAWIENIA', go: () => this.settings('pause') }, { s: 'PEŁNY EKRAN', go: () => fullscreen() }, { s: 'WYBÓR POSTACI', go: () => this.ask('WRÓCISZ DO WYBORU POSTACI', () => Sel.open()) }, { s: 'ZAKOŃCZ MECZ', go: () => this.ask('WRÓCISZ DO MENU GŁÓWNEGO', () => { this.sel = 0; this.newMatch(true); }) }];
    if (this.mode === 'tower') return Tower.items();
    if (this.mode === 'confirm') return [{ s: 'TAK', go: () => this.askYes() }, { s: 'NIE', go: () => this.unask() }];
    if (this.mode === 'over') return this.pt < 50 ? [] : Mode.tower ? Tower.items() : Net.on ? Net.overItems() : [{ s: 'REWANŻ', go: () => this.newMatch(false) }, { s: 'WYBÓR POSTACI', go: () => Sel.open() }, { s: 'MENU', go: () => { this.sel = 0; this.newMatch(true); } }]; return [];
  },
  // na telefonie: siatka dużych przycisków (pauza 2 kolumny, koniec meczu 3)
  tiles(L, y0, n, w, h, from = 0) { const it = this.items(); for (let i = from; i < it.length; i++) { const k = i - from, last = it.length - from - floor(k / n) * n, c = from ? min(n, last) : n, x = 192 - (c * (w + 6) - 6) / 2 + (k % n) * (w + 6), y = y0 + floor(k / n) * (h + 6); this.rows.push([y, y + h, x, x + w]); const long = textW(it[i].s) > w - 4, q = it[i].s.split(' '); Touch.button(L, long ? q[0] : it[i].s, x, y, w, h, i === this.sel, long ? q.slice(1).join(' ') : undefined); } },
  drawItems(L, y0, dy = 13) { this.rows = []; if (Touch.on) return this.mode === 'pause' ? this.tiles(L, 92, 2, 150, 30) : this.tiles(L, y0, min(3, this.items().length), 112, 30); this.items().forEach((it, i) => { const y = y0 + i * dy, on = i === this.sel, str = it.v === undefined ? it.s : it.s + '  ← ' + it.v + ' →'; this.rows.push([y - 3, y + dy - 3]); if (on) { const w = textW(str) / 2 + 12 + sin(this.time * .15) * 2; text(L, '>', 192 - w, y, GOLD[2], 1, .5); text(L, '<', 192 + w, y, GOLD[2], 1, .5); } text(L, str, 192, y, on ? [GOLD[0], GOLD[1], GOLD[2]] : GREY, 1, .5); }); },
  drawMenu(L) {
    const T = this.time, c1 = EN.blue, c2 = EN.fire; text(L, 'PIXEL', 184, 16, [c1[0], c1[1], c1[1], c1[2], c1[2], c1[3]], 6, 1); text(L, 'FIGHT', 200, 16, [c2[0], c2[1], c2[1], c2[2], c2[2], c2[3]], 6, 0);
    L.poly([[191, 8], [194, 14], [194, 52], [192, 62], [190, 52], [190, 14]], c1[0]); L.rect(185, 16, 14, 2, GOLD[1]); this.rows = [];
    if (Touch.on) { const on = !this.sel; L.rect(76, 82, 232, 38, BLACK); L.rect(77, 83, 230, 36, on ? GOLD[2] : col('#3a3560')); L.rect(78, 84, 228, 34, on ? col('#5a1c30') : DARK); text(L, this.items()[0].s, 193, 94, on ? (floor(T / 14) & 1 ? EN.fire.slice(0, 3) : GOLD.slice(0, 3)) : GREY, 2, .5); this.rows.push([82, 120, 76, 308]); this.tiles(L, 126, 3, 104, 28, 1); }
    else this.items().forEach((it, i) => {
      const big = i < 1, y = big ? 86 : 113 + (i - 1) * 12, on = i === this.sel; this.rows.push(big ? [y - 5, y + 19] : [y - 3, y + 9]);
      if (big) { L.rect(86, y - 5, 212, 23, BLACK); L.rect(87, y - 4, 210, 21, on ? GOLD[2] : col('#3a3560')); L.rect(88, y - 3, 208, 19, on ? col('#5a1c30') : DARK); text(L, it.s, 193, y, on ? (floor(T / 14) & 1 ? EN.fire.slice(0, 3) : GOLD.slice(0, 3)) : GREY, 2, .5); return; }
      if (on) L.rect(100, y - 2, 184, 11, col('#2c2658')); if (it.v !== undefined) { text(L, it.s, 108, y, on ? GOLD[1] : GREY); text(L, '← ' + it.v + ' →', 276, y, on ? WHITE : col('#b8b4d0'), 1, 1); } else text(L, it.s, 192, y, on ? GOLD[1] : GREY, 1, .5);
    });
    if (Snd.blocked && Snd.music) text(L, Touch.on ? 'DOTKNIJ EKRANU, ABY WŁĄCZYĆ DŹWIĘK' : 'NACIŚNIJ COKOLWIEK, ABY WŁĄCZYĆ DŹWIĘK', 192, Touch.on ? 70 : 184, floor(T / 30) & 1 ? WHITE : GREY, 1, .5);
    const pc = Pads.count(); text(L, pc ? (pc > 1 ? 'WYKRYTO 2 PADY' : 'PAD WYKRYTY') : 'MASZ PADA? NACIŚNIJ NA NIM DOWOLNY PRZYCISK', 192, Touch.on ? 196 : 194, pc ? LVCOL[0] : floor(T / 30) & 1 ? GOLD[1] : GOLD[2], 1, .5);
    if (!Touch.on) text(L, '↑↓ WYBÓR  ←→ ZMIANA  ENTER / A = OK', 192, 205, col('#6f6a90'), 1, .5);
  },
  drawConfirm(L) {
    if (!Net.asking && this.askFrom === 'tower') Tower.draw(L);
    L.rect(66, 46, 252, 118, BLACK); L.rect(67, 47, 250, 116, GOLD[2]); L.rect(68, 48, 248, 114, DARK); text(L, Net.asking ? 'OPUŚCIĆ WALKĘ?' : this.askHead, 192, 60, GOLD.slice(0, 3), 2, .5); text(L, Net.asking ? 'WYNIK MECZU PRZEPADNIE' : this.askLine, 192, 83, WHITE, 1, .5); text(L, this.askInfo, 192, 95, GREY, 1, .5); this.rows = [];
    this.items().forEach((it, i) => { const w = 100, h = 36, x = i ? 204 : 80, y = 115, on = i === this.sel; this.rows.push([y, y + h, x, x + w]); L.rect(x, y, w, h, BLACK); L.rect(x + 1, y + 1, w - 2, h - 2, on ? GOLD[2] : col('#3a3560')); L.rect(x + 2, y + 2, w - 4, h - 4, on ? col('#5a1c30') : col('#221e40')); text(L, it.s, x + w / 2, y + 11, on ? GOLD.slice(0, 3) : GREY, 2, .5); }); // duże przyciski obok siebie, żeby dało się trafić palcem
    if (!Touch.on) if (!Net.asking) text(L, '← → WYBÓR  ENTER / A = OK  ESC / B = WRÓĆ', 192, 205, col('#6f6a90'), 1, .5);
  },
  drawSettings(L) {
    const it = this.items(), many = Touch.on && it.length > 4, dy = many ? 28 : Touch.on ? 32 : 17, h = it.length * dy + 14, y0 = many ? 44 : 52; text(L, 'USTAWIENIA', 192, 20, GOLD.slice(0, 4), 3, .5); if (Touch.on) { L.rect(60, y0, 264, h, BLACK); L.rect(61, y0 + 1, 262, h - 2, GOLD[2]); L.rect(62, y0 + 2, 260, h - 4, DARK); } /* na komputerze bez okna, widać walkę w tle */ this.rows = [];
    it.forEach((q, i) => {
      const y = y0 + (Touch.on ? 18 : 11) + i * dy, on = i === this.sel, c = on ? GOLD[1] : Touch.on ? GREY : col('#b8b4d0'), e = many ? 5 : Touch.on ? 7 : 0; this.rows.push([y - 5 - e, y + 12 + e]); if (on) L.rect(64, y - 4 - e, 256, 15 + e * 2, col('#2f2960')); if (q.v === undefined) { text(L, q.s, 192, y, c, 1, .5); return; }
      text(L, q.s, 72, y, c); if (Touch.on) { for (const [s, x] of [['-', 236], ['+', 290]]) Touch.button(L, s, x, y - 9, 26, 25, false); text(L, q.v, 276, y, on ? WHITE : col('#b8b4d0'), 1, .5); if (q.n !== undefined) for (let k = 0; k < 10; k++) L.rect(166 + k * 6, y, 5, 7, k < q.n ? GOLD[2] : col('#35305a')); return; } text(L, '← ' + q.v + ' →', 312, y, on ? WHITE : col('#b8b4d0'), 1, 1); if (q.n !== undefined) L.rect(189, y - 1, 61, 9, BLACK); if (q.n !== undefined) for (let k = 0; k < 10; k++) L.rect(190 + k * 6, y, 5, 7, k < q.n ? (on ? GOLD[1] : GOLD[2]) : col('#35305a'));
    });
    text(L, 'DŹWIĘKI: HELTON YAN, BETO BEZERRA (CC BY 4.0)', 192, Touch.on ? 203 : 188, col('#8a84b0'), 1, .5); // wymaga tego licencja, szczegóły w LICENCJE.md
    if (!Touch.on) text(L, '↑↓ WYBÓR  ←→ ZMIANA  ESC / B = WRÓĆ', 192, 205, col('#6f6a90'), 1, .5);
  },
  menuTick(I) {
    const it = this.items(), n = it.length; if (this.mode === 'help') return Help.tick(I); if (!n) return; this.sel = min(this.sel, n - 1);
    const mute = this.demo; this.demo = false; if ((this.mode === 'confirm' || Net.asking) && (I.l || I.r)) I.d = 1; if (this.mode === 'tower' && Tower.stage === 'load') Tower.nav(I); else if (this.mode === 'tower' && (I.l || I.r)) I[I.l ? 'u' : 'd'] = 1; if (I.u || I.d) { this.sel = (this.sel + (I.d ? 1 : -1) + n) % n; Snd.play('move'); } this.demo = mute;
    const q = it[this.sel]; if (q.ch && (I.l || I.r || I.ok)) { q.ch(I.l ? -1 : 1); } else if (q.go && I.ok) { q.go(I.src); Snd.play('ok', '', 1); } else if (I.back && Net.asking) { Net.asking = false; Snd.play('ok', '', 1); } else if (I.back && this.mode === 'settings') this.leave(); else if (I.back && this.mode === 'confirm') { this.unask(); Snd.play('ok', '', 1); } else if (I.back && this.mode === 'pause') this.resume(); else if (I.back && this.mode === 'tower') { Tower.back(); Snd.play('ok', '', 1); }
  },
  // pierwszy przycisk naciśnięty na nowym padzie
  padJoined(n) { const c = this.cfg; Snd.play('ok'); if (Touch.on) return; /* pada przejmuje Touch.tick */ if (this.mode === 'menu' && !c.touched) c.dev = Pads.count() > 1 ? ['pad0', 'pad1'] : ['pad' + n, 'kbA']; },
  tick() {
    Pads.scan(); Touch.tick(); if (Snd.blocked && Pads.any()) Snd.init(); const I = MenuIn.read();
    if (Touch.upright && this.mode !== 'fight' && !Net.on) { Keys.hit.clear(); return; } // telefon w pionie: czekamy na obrót
    if (this.mode === 'fight' && Net.on) { if (Net.asking) this.menuTick(I); else if (I.start) Net.ask(); }
    else if (this.mode === 'fight') { if (I.start) this.pause(); else { for (const f of this.f) if (f.dev.startsWith('pad') && !Pads.get(+f.dev[3])) this.pause(); } }
    else if (this.mode === 'talk') Talk.tick(I); else if (this.mode === 'select') Sel.tick(); else if (this.mode === 'online') Net.tick(I); else this.menuTick(I);
    const act = this.mode === 'fight' || this.mode === 'talk' || this.mode === 'over' || this.mode === 'select' || (this.demo && (this.mode === 'menu' || this.mode === 'help' || this.mode === 'settings' || this.mode === 'online' || this.mode === 'confirm')); if (act) { if (Net.on && (this.mode === 'fight' || this.mode === 'over')) Net.step(); else this.fightTick(); } else this.time++;
    Keys.hit.clear(); Touch.hit.clear();
  }
};
const JOBS = [], setTick = (n, f) => JOBS.push({ n, f }), sign = Math.sign;
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function fullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); }

// Mysz w menu
const mrow = e => { const r = screen_.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * H, x = (e.clientX - r.left) / r.width * W; return (Game.rows || []).findIndex(q => y >= q[0] && y < q[1] && (q.length < 3 || x >= q[2] && x < q[3])); };
screen_.addEventListener('mousemove', e => { if (Game.mode === 'select') return Sel.hover(e); if ((Game.mode !== 'fight' || Net.asking) && Game.mode !== 'help') { const i = mrow(e); if (i >= 0) Game.sel = i; } });
screen_.addEventListener('click', e => { Snd.init(); if ((Game.mode === 'fight' && !Net.asking) || (Touch.on && (!Touch.tap || Touch.upright))) return; if (Game.mode === 'talk') return Talk.click(e); if (Game.mode === 'select') return Sel.click(e); const r = screen_.getBoundingClientRect(), left = (e.clientX - r.left) / r.width < (Touch.on ? .74 : .5); if (Game.mode === 'help') return Help.click(e); const i = mrow(e); if (i >= 0) { Game.sel = i; const q = Game.items()[i]; Game.menuTick(q && q.ch && left && !(Touch.on && Game.mode === 'pause') ? { l: 1 } : { ok: 1 }); } });

try { const n = JSON.parse(localStorage.getItem('pixelfight-nazwy')); if (Array.isArray(n)) n.slice(0, 2).forEach((s, i) => { if (typeof s === 'string' && s.trim()) Game.cfg.names[i] = s.slice(0, 10); }); } catch (e) { }
Snd.load(); Game.newMatch(true); Snd.init(); // zagra od razu, jeśli przeglądarka pozwala
Touch.init(); Net.init();
let last = 0, acc = 0;
function frame(t) {
  requestAnimationFrame(frame); const d = min(100, t - last); last = t; acc += d; let n = 0;
  while (acc >= 16.2 && n < 4) { Game.tick(); acc = max(0, acc - 16.667); n++; } if (n === 4) acc = 0; if (n) Game.render();
}
if (!location.hash.includes('test')) requestAnimationFrame(frame);
