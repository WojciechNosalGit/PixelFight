'use strict';
// ───────── Postać: stany, fizyka, rysowanie, SI ─────────
const FREE = { move: 1, crouch: 1, block: 1 }, PINNED = { hit: 1, guard: 1, launched: 1 }; // PINNED = obrywa
const START_POWER = 30; // moc na początku każdej rundy
const COMBO_GAP = 10; // cios do tylu klatek po odzyskaniu kontroli nadal należy do tej samej serii
const COMBO_FULL = 5; // tyle ciosów serii ogłusza w pełni, każdy następny coraz krócej
const BREAK_COST = 40; // moc za wyrwanie się (blok + unik)
class Fighter {
  constructor(side, char, alt, dev) {
    this.side = side; this.char = char; this.S = STYLES[char][alt]; this.info = CHARS[char]; this.dev = dev;
    this.name = dev === 'cpu' ? this.info.name + (alt === 1 ? ' II' : '') : Game.cfg.names[side]; // bot nazywa się jak jego postać
    this.buf = new PartBuf(); this.wins = 0; this.ai = dev === 'cpu' ? { t: 0, held: {} } : null;
    this.ghosts = []; this.pool = []; this.reset();
  }
  reset() {
    this.x = SW / 2 + (this.side ? 75 : -75); this.y = 0; this.vx = this.vy = 0; this.face = this.side ? -1 : 1;
    this.hp = this.hpLag = 100; this.guard = 100; this.power = START_POWER; this.full = false; this.st = 'move'; this.t = 0; this.pose = { ...POSE.intro }; this.J = solve(this.pose);
    this.mv = null; this.mn = ''; this.inv = 0; this.combo = 0; this.comboT = 0; this.juggle = 0; this.walk = 0; this.flash = 0; this.blockT = 99;
    this.held = {}; this.prev = {}; this.press = {}; this.trail = []; this.vis = true; this.tint = null; this.tintK = 0; this.slice = null; this.airDash = 0; this.grav = 1;
    this.mc = 0; this.mcT = 0; this.gc = 0; this.gcT = 0; this.blade = 0; this.bladeT = 0; this.aura = 0; this.hot = false; this.lock = false; this.doomed = false; this.cried = this.dead = this.freeze = this.fix = this.noSword = false; this.rushT = 0; this.bounced = 0; this.lowT = 0; this.flashC = null; this.sink = false; this.ghost = 0; this.ghosts.length = 0; this.shakeX = 0; this.shoved = this.freezeCape = false; this.brk = 0; this.freeT = 99; this.lowHp = 0;
    this.frost = this.frostT = this.iced = this.icedOnce = this.pois = this.stone = this.armored = this.hsp = this.wake = this.slowT = 0; // szron i zamrożenie (Isvara), trucizna (Zhaira), kamienna skóra i pancerz (Gorvald), spowolnienie (Orryn)
    const mk = (n, p) => Array.from({ length: n }, (_, i) => ({ x: this.x - this.face * (6 + i * p), y: GROUND - 38 + i, vx: 0, vy: 0 }));
    this.cape = mk(8, 5.4); this.plume = this.char === 'vaelis' ? mk(7, 4) : null;
  }
  get opp() { return Game.f[1 - this.side]; }
  get gx() { return GROUND + this.y; } // y ujemne = w powietrzu
  wp(p) { return [this.x + p[0] * this.face, this.gx + p[1]]; }
  get grounded() { return this.y >= 0; }
  set_(st) { if (this.mv && !this.vis) this.vis = true; if (abs(this.pose.sp) > PI) this.pose.sp -= TAU * round(this.pose.sp / TAU); this.st = st; this.t = 0; if (st !== 'attack') { this.mv = null; this.hot = false; } }

  input() {
    let h = {};
    if (!this.lock) h = this.ai ? this.think() : Net.on ? Net.read(this.side) : readDevice(this.dev);
    for (const k of ACT) { if (h[k] && !this.prev[k]) this.press[k] = 9; else if (this.press[k] > 0) this.press[k]--; }
    this.prev = h; this.held = h; this.askBreak();
  }
  take(k) { if (this.press[k] > 0) { this.press[k] = 0; return true; } return false; }

  // Wyrwanie się: w swobodzie oba przyciski muszą być wciśnięte prawie naraz, przy obrywaniu wystarczy unik przy trzymanym bloku
  askBreak() {
    const p = this.press, B = p.B === 9, D = p.D === 9; if (!B && !D) return; const pin = PINNED[this.st];
    if (pin ? !(this.held.B || p.B > 0) || !(D || p.D > 0) : !(p.B > 0 && (p.D > 0 || (this.st === 'dash' && this.t < 8))) || !(FREE[this.st] || this.st === 'air' || this.st === 'dash')) return;
    if (Game.phase !== 'fight' || Game.cine || this.dead) return; if (this.power >= BREAK_COST) this.brk = 6; else if (!this.ai) { this.lowT = 30; Snd.play('deny'); }
  }
  breakOut() {
    const o = this.opp, en = this.S.en, y = this.gx - 32, d = o.x === this.x ? this.face : sign(o.x - this.x), wall = this.x > SW - 60 || this.x < 60;
    this.brk = 0; this.power -= BREAK_COST; this.press = {}; this.juggle = 0; this.grav = 1; this.bounced = 0; this.vx = 0; this.vy = min(this.vy, 0) * .3; this.start('burst'); this.face = d; this.inv = 26; o.combo = o.comboT = 0;
    if (abs(o.x - this.x) < 110 && abs(o.gx - this.gx) < 90 && o.st !== 'down' && o.st !== 'getup' && !o.dead && !(o.mv && o.mv.ult)) { // bez obrażeń, samo odrzucenie
      o.rushT = 0; o.shoved = false; if (o.grounded) { o.set_('hit'); o.dur = 30; o.hitP = POSE.hit; o.vx = d * (wall ? 15 : 13); } else { o.set_('launched'); o.vx = d * 3.3; o.vy = -3; }
      Fx.sparks(o.x, o.gx - 32, en, 16, 6);
    }
    for (const s of Game.shots) if (s.own === o && abs(s.x - this.x) < 110) { s.dead = 1; Fx.sparks(s.x, s.y, o.S.en, 16, 5); }
    Fx.ring(this.x, y, en, 90, 20); Fx.ring(this.x, y, en, 60, 14); Fx.ring(this.x, GROUND, en, 110, 22, .22); Fx.star(this.x, y, en, 40); Fx.sparks(this.x, y, en, 34, 8); if (this.grounded) { Fx.dust(this.x, GROUND, 12); Fx.crack(this.x, en, 34); }
    Fx.say(clamp(this.x, 32, SW - 32), this.gx - 78, 'WYRWANIE!', en); Snd.play('burst'); Game.stop = 5; Game.shake(8); Game.flash(this.S.flash, .35);
  }

  // Próba wykonania akcji; cancel = anulowanie poprzedniego ciosu po trafieniu
  act(cancel) {
    const h = this.held, fw = this.face > 0 ? h.r : h.l, bk = this.face > 0 ? h.l : h.r, g = this.grounded, c = this.char;
    if (Game.phase === 'finish' && !this.doomed && g && !cancel) {
      const n = 'SHLU'.split('').findIndex(k => this.press[k] > 0); // moc, ciężki, lekki, superatak
      if (n >= 0) { this.press = {}; if (Game.pt <= 60) return false; Game.finisher(this, n); return true; } // przyciski z ostatniej serii się nie liczą: wybór dopiero z napisem
    }
    if (this.stone > 0) return false; // kamienna skóra: można chodzić, skakać i blokować, ale nie atakować ani robić uniku
    const late = this.opp.charging || !!Game.cine; // rywal odpalił superatak pierwszy
    if (this.press.U > 0 && g && this.power >= 100 && (late || this.opp.rising)) { if (this.press.U <= 1 && !this.ai) { this.take('U'); Fx.say(this.x, this.gx - 78, late ? 'RYWAL PIERWSZY' : 'RYWAL LEŻY', EN.gold); Snd.play('deny'); } } // superatak czeka, aż rywal wstanie albo skończy swój; moc zostaje
    else if (this.press.U > 0 && g && this.power >= 100) { this.take('U'); this.power = 0; Game.ultStart(this); return true; }
    if (this.press.S > 0) {
      const k = !g ? 'A' : h.d ? 'D' : fw ? 'F' : bk ? 'B' : 'S', cost = this.info.cost && this.info.cost[k] || 20;
      if (this.power >= cost) { this.take('S'); this.power -= cost; this.start(c + k); return true; }
      if (this.press.S === 9 && !this.ai) { this.lowT = 30; Snd.play('deny'); }
    }
    if (this.take('H')) { this.start(!g ? 'aH' : h.d ? 'sweep' : 'H'); return true; }
    if (!cancel && this.take('L')) { this.start(!g ? 'aL' : h.d ? 'launch' : 'L1'); return true; }
    if (!cancel && this.take('D')) { if (g || !this.airDash) { if (!g) this.airDash = 1; this.dash(); return true; } }
    return false;
  }
  start(n) {
    const o = this.opp; if (this.grounded && this.st !== 'script') this.face = o.x >= this.x ? 1 : -1;
    this.set_('attack'); this.mn = n; this.mv = MOVES[this.char + n] || MOVES[n]; this.from = { ...this.pose }; this.done = []; this.fired = 0; this.pushed = 0; this.landedHit = this.blocked = false; this.armored = 0; this.hot = !!this.mv.sp;
    if (!this.mv.push) this.vx *= .4;
    if (n !== 'land') { const b = this.mv.heavy || this.mv.sp; Snd.play(b ? 'swing2' : 'swing', this.char); if (this.mv.ult) Voice.cry(this, 'ult'); else if (b || chance(.3)) Voice.cry(this, 'atk'); } if (this.mv.sp) { Snd.play(this.snd); this.gc = 0; this.gcT = this.grounded ? 1 : 0; }
  }
  get petal() { return this.char === 'kage'; }
  get sand() { return this.char === 'ankhar'; }
  get soul() { return this.char === 'nekros'; }
  get snd() { return this.info.snd || { bolt: 'zap', fire: 'fire', soul: 'soul', petal: 'slice', sand: 'sand' }[this.info.el]; }
  get rising() { return this.st === 'down' || this.st === 'getup' || (this.wake && this.inv > 0); } // leży, wstaje albo tuż po wstaniu jest jeszcze chroniony
  get charging() { const m = this.mv; return this.st === 'attack' && !!m && !!m.ult && !this.done[0] && this.t < m.hits[0].e; } // superatak w toku: nic go nie przerwie
  get elec() { return this.char === 'vaelis'; }
  dash() {
    const h = this.held, d = h.l ? -1 : h.r ? 1 : this.face; this.set_('dash'); this.dd = d; this.vx = d * 6.6; if (!this.grounded) this.vy = -1; this.inv = max(this.inv, 9);
    Snd.play('dash'); if (this.grounded) Fx.dust(this.x, GROUND, 6, -d); this.ghost = 12;
  }
  rush(v, n) { this.vx = this.face * v; this.rushT = n; this.ghost = n + 6; Snd.play('dash'); Fx.dust(this.x, GROUND, 8, -this.face * 1.5); Fx.ring(this.x, GROUND - 26, this.S.en, 30, 14); }

  tick(dt) {
    if (this.brk > 0) { this.brk--; if (this.power >= BREAK_COST && (PINNED[this.st] || FREE[this.st] || this.st === 'air' || this.st === 'dash')) this.breakOut(); }
    this.t += dt; this.inv -= dt; if (this.inv <= 0) this.wake = 0; this.flash -= dt; this.ghost -= dt; if (this.lowT > 0) this.lowT--;
    const h = this.held, o = this.opp, g = this.grounded; let tgt = null, sp = .72;
    if (this.frostT > 0 && (this.frostT -= dt) <= 0) this.frost = 0; if (this.iced > 0) { this.iced -= dt; if (this.st !== 'hit') this.iced = 0; else if (this.iced <= 0) Fx.ice(this.x, this.gx - 30, 14); }
    if (this.pois > 0 && Game.phase === 'fight' && !Game.cine) { this.pois -= dt; this.hp = max(min(this.hp, 1), this.hp - dt / 60); if (chance(.12 * dt)) Fx.add({ k: 'bub', x: this.x + rnd(-10, 10), y: this.gx - rnd(20, 56), vy: -.5, life: 30, s: rnd(1.5, 3), c: EN.venom }); }
    if (this.stone > 0 && (this.stone -= dt) <= 0) { this.stone = 0; rocks(this.x, this.gx - 32, 12, 3); }
    this.freeT = this.st === 'hit' || this.st === 'launched' ? 0 : this.freeT + dt; // ile klatek temu odzyskał kontrolę
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0;
    if (Game.phase === 'fight') this.power = min(100, this.power + .045 * MAGIC[this.info.stat[2]] * dt); const full = this.power >= 100; if (full && !this.full) Snd.play('ready', this.char); this.full = full;
    if (this.st !== 'block' && this.st !== 'stun') this.guard = min(100, this.guard + .28 * dt);
    this.blockT += dt;
    if (FREE[this.st] && g) this.face = o.x >= this.x ? 1 : -1;
    switch (this.st) {
      case 'move': case 'crouch': case 'block': {
        if (g && this.act()) break;
        if (h.B && g && Game.phase !== 'finish') { if (this.st !== 'block') { this.set_('block'); this.blockT = 0; } this.vx *= pow(.7, dt); tgt = h.d ? POSE.cblock : POSE.block; sp = .5; break; }
        if (this.st === 'block') this.set_('move');
        if (this.take('u') && g) { this.vy = -8.1; this.vx = ((h.r ? 1 : 0) - (h.l ? 1 : 0)) * 2.7; this.y = -.1; this.airDash = 0; this.set_('air'); Snd.play('jump'); Fx.dust(this.x, GROUND, 5); break; }
        if (h.d) { this.st = 'crouch'; this.vx *= pow(.75, dt); tgt = POSE.crouch; sp = .6; break; }
        this.st = 'move'; const d = (h.r ? 1 : 0) - (h.l ? 1 : 0), v = d * (d === this.face ? 2.15 : 1.75) * this.info.spd;
        this.vx = lerp(this.vx, v, 1 - pow(.72, dt));
        if (d) {
          const w0 = floor(this.walk / PI); this.walk += this.vx * this.face * dt * .155; if (floor(this.walk / PI) !== w0) Snd.play('step', this.char); const a = this.walk, s = sin(a), c = cos(a);
          tgt = P({ hx: 1, hy: -22 + abs(c) * 1.4, ln: .12 + d * this.face * .1, fx: 1 + c * 11, fy: min(0, s * 5.5), fa: s < 0 ? .25 : 0, bx: 1 - c * 11, by: min(0, -s * 5.5), ba: s > 0 ? .25 : 0, wx: 10 - c * 1.5, wy: 8, ox: 7 + c * 3 }); sp = .5;
        } else { const b = sin(Game.time * .065 + this.side * 2); tgt = P({ hy: -21.5 + b * .9, wy: 8.5 - b * .8, oy: 9 - b * .7, sw: -.5 + b * .04, hd: b * .03 }); sp = .78; }
        break;
      }
      case 'air': if (this.act()) break; this.vx = clamp(this.vx + ((h.r ? 1 : 0) - (h.l ? 1 : 0)) * .13 * dt, -3.4, 3.4); tgt = this.vy < 0 ? POSE.jump : POSE.fall; sp = .75; break;
      case 'dash': tgt = this.dd === this.face ? POSE.dash : POSE.bdash; sp = .45; this.vx *= pow(.955, dt); if (!g) this.vy = min(this.vy, .3);
        if (this.t > 7 && (this.press.L > 0 || this.press.H > 0 || this.press.S > 0) && this.act()) break; if (this.t > 15) this.set_(g ? 'move' : 'air'); break;
      case 'attack': this.tickMove(dt); break;
      case 'hit': tgt = this.iced > 0 ? null : this.hitP; sp = .4; this.vx *= pow(.88, dt); if (this.t > this.dur) { this.juggle = 0; this.set_('move'); if (this.doomed) this.set_('dizzy'); } break;
      case 'guard': tgt = POSE.block; sp = .5; this.vx *= pow(.86, dt); if (this.t > this.dur) this.set_(h.B ? 'block' : 'move'); break;
      case 'held': // w uścisku Gorvalda: pozycję ustala ruch, który trzyma
        if (o.st !== 'attack' || !o.mv.hold) { this.fix = false; this.set_('launched'); break; } o.mv.hold(o, this); this.vx = this.vy = 0; tgt = { ...POSE.air, sp: this.hsp }; sp = .55; break;
      case 'stun': tgt = POSE.dizzy; this.vx *= pow(.85, dt); if (chance(.12 * dt)) Fx.add({ k: 'star', x: this.x + rnd(-12, 12), y: this.gx - 58 + rnd(-5, 5), c: EN.gold, s: 5, life: 14, a: 0 }); if (this.t > this.dur) { this.guard = 60; this.set_('move'); } break;
      case 'launched': tgt = { ...POSE.air, sp: this.vy > 2 ? -1.35 : -.7 - this.t * .012 }; sp = .7;
        if (abs(this.vx) > 3.4 && (this.x < 30 || this.x > SW - 30)) { this.vx *= -.55; this.vy = -4.5; Game.shake(7); Snd.play('heavy'); Fx.debris(this.x, this.gx - 30, 12); Fx.ring(this.x, this.gx - 30, EN.gold, 30); Fx.dust(this.x, this.gx - 20, 9); } break;
      case 'down': tgt = POSE.down; sp = .55; this.vx *= pow(.85, dt); if (this.dead) break; if (this.t > 24) { this.set_('getup'); this.inv = 34; this.wake = 1; } break;
      case 'getup': tgt = POSE.kneel; sp = .75; if (this.t > 17) { this.juggle = 0; this.set_('move'); if (this.doomed) this.set_('dizzy'); } break;
      case 'dizzy': { this.vx *= pow(.8, dt); const s = sin(this.t * .06); tgt = P({ ln: .3 + s * .14, hx: -1 + s * 3, hd: .4 - s * .15, ox: 3 + s * 3 }, POSE.dizzy); sp = .85; if (chance(.1 * dt)) this.smolder(1); break; }
      case 'win': tgt = POSE.win; sp = .84; this.vx = 0; break;
      case 'script': this.vx *= pow(.8, dt); if (this.an) { this.an.t += dt; evalKeys(this.an.from, this.an.keys, this.an.t, this.pose); this.trailTick(this.an.tr, this.an.t, dt, x => evalKeys(this.an.from, this.an.keys, x, {})); } break;
    }
    if (tgt) { const k = 1 - pow(sp, dt); for (const q of PK) this.pose[q] += (tgt[q] - this.pose[q]) * k; }
    // fizyka
    if (!this.fix) {
      this.x += this.vx * dt;
      if (this.y < 0 || this.vy < 0) {
        const hov = this.mv && this.mv.hover > this.t; if (hov) { this.vy *= pow(.8, dt); this.vx *= pow(.9, dt); } else this.vy += .43 * this.grav * dt;
        this.y += this.vy * dt; if (this.y >= 0 && this.vy >= 0) this.land();
      }
    }
    if (this.rushT > 0 && (this.rushT -= dt) <= 0) this.vx *= .15;
    const wide = Game.phase === 'cine' || Game.phase === 'over' ? 90 : 0; if (!this.fix) {
      const x = clamp(this.x, 24 - wide, SW - 24 + wide), lost = this.x - x; this.x = x;
      // ściana zatrzymała trafionego lub blokującego: o tyle samo cofa się ten, kto uderzył z bliska
      if (lost && this.shoved && (this.st === 'hit' || this.st === 'guard') && lost * (x - o.x) > 0 && !o.fix) o.x = clamp(o.x - lost, 24, SW - 24);
    }
    this.J = solve(this.pose);
    for (const q of this.ghosts) q.a -= .035 * dt; while (this.ghosts.length && this.ghosts[0].a <= 0) this.pool.push(this.ghosts.shift().cv);
    if (this.ghost > 0) { this.gt = (this.gt || 0) + dt; if (this.gt > 2.4) { this.gt = 0; this.addGhost(); } }
    this.mc += (this.mcT - this.mc) * (1 - pow(.87, dt)); this.gc += (this.gcT - this.gc) * (1 - pow(.87, dt)); this.blade += (this.bladeT - this.blade) * (1 - pow(.85, dt));
    if (this.st !== 'attack' && this.st !== 'script') this.gcT = 0;
    if (this.hot || this.aura || this.blade > .3) this.emit(dt);
    for (const s of this.trail) s.a += dt / 11; while (this.trail.length && this.trail[0].a >= 1) this.trail.shift();
    this.capeTick(dt);
  }
  tickMove(dt) {
    const m = this.mv, t = this.t; evalKeys(this.from, m.keys, t, this.pose); this.trailTick(m.trail, t, dt, x => evalKeys(this.from, m.keys, x, {}));
    if (m.push) while (this.pushed < m.push.length && t >= m.push[this.pushed][0]) this.vx = this.face * m.push[this.pushed++][1];
    if (m.ev) while (this.fired < m.ev.length && t >= m.ev[this.fired][0]) { m.ev[this.fired++][1](this); if (this.st !== 'attack') return; }
    if (this.grounded && !(this.rushT > 0)) this.vx *= pow(.84, dt);
    if (m.again && t > m.again[0] && t < m.again[1] && this.press.S > 0) { this.take('S'); m.undo(this); return; } // drugie naciśnięcie mocy (Cofnięcie)
    if (m.stab && t > m.stab[0] && t < m.stab[1] && chance(.7)) { const p = this.wp(this.J.tip); Fx.add({ k: 'spark', x: p[0], y: p[1] + rnd(-5, 5), vx: -this.face * rnd(3, 8), vy: 0, life: 9, c: this.S.en }); }
    if (m.plunge && t > 9) { if (t < 9 + dt * 1.5) { this.vy = m.dive ? 6.5 : 8; this.vx = this.face * (m.dive ? 5.6 : 1); } this.vy = max(this.vy, m.dive ? 6.5 : 7.5); } else if (m.plunge) { this.vy = min(this.vy, 0) * .8; this.vx *= .85; }
    // łączenie ciosów
    if (this.landedHit && t > (m.hits ? m.hits[0].s + 2 : 99) && !m.ult) { if (m.chain && !this.blocked && this.press.L > 0) { this.take('L'); return this.start(m.chain); } /* pudło i blok przerywają serię lekkich */ if (!m.sp && (this.press.S > 0 || (!m.heavy && this.press.H > 0 && m !== MOVES.sweep && m !== MOVES.launch) || (this.press.U > 0 && this.power >= 100)) && this.act(true)) return; if (m === MOVES.launch && this.press.u > 0) { this.take('u'); this.vy = -8.8; this.y = -.1; this.vx = this.face * 1.7; this.airDash = 0; this.set_('air'); Snd.play('jump'); return; } }
    if (t >= m.dur) this.set_(this.grounded ? 'move' : 'air');
  }
  trailTick(tr, t, dt, f) {
    if (!tr || t < tr[0] || t > tr[1]) return;
    for (let i = 1; i <= 4; i++) { const J = solve(f(t - dt + dt * i / 4)); this.trail.push({ b: this.wp(J.base), t: this.wp(J.tip), a: (4 - i) / 4 * dt / 11, n: i === 1 && t - dt < tr[0] }); }
  }
  land() {
    this.y = 0; const v = this.vy; this.vy = 0;
    if (this.st === 'launched') {
      Snd.play('land'); Fx.dust(this.x, GROUND, 10); if (v > 5 && !this.bounced) { this.bounced = 1; this.vy = -v * .4; this.y = -.1; this.vx *= .6; Game.shake(4); Fx.debris(this.x, GROUND, 6, 3); return; }
      this.set_('down'); this.grav = 1; if (this.dead) { Game.shake(5); this.smolder(8); } return;
    }
    if (this.st === 'attack' && this.mv.plunge) {
      const e = this.mv.sp, x = this.x + this.face * 14; Fx.dust(x, GROUND, 14); Fx.debris(x, GROUND, 14, 5); Fx.ring(x, GROUND, e ? this.S.en : EN.gold, 60, 18, .25); Fx.crack(x, e ? this.S.en : EN.smoke, 34); Game.shake(7); Snd.play(e ? 'boom' : 'heavy'); if (e) Fx.boom(x, GROUND - 6, this.S.en, .9);
      if (!this.done[0]) Game.area(this, { x: x - 40, y: GROUND - 26, w: 80, h: 30 }, this.mv.hits[0]);
      this.vx = 0; this.start('land'); return;
    }
    Snd.play('land'); Snd.play('step', this.char); Fx.dust(this.x, GROUND, 5);
    if (this.st === 'attack' && this.mv.rise) { this.vx = 0; this.start('land'); return; }
    if (this.st === 'air' || this.st === 'attack' || this.st === 'dash') this.set_('move');
    if (this.st === 'hit' && this.doomed) this.set_('dizzy');
  }
  // Odtworzenie sekwencji w scenkach
  play(keys, tr) { this.st = 'script'; this.t = 0; this.an = { from: { ...this.pose }, keys, t: 0, tr }; return this; }
  smolder(n) { for (let i = 0; i < n; i++) Fx.add({ k: 'smoke', x: this.x + rnd(-10, 10), y: this.gx - rnd(10, 50), vx: rnd(-.2, .2), vy: rnd(-.7, -.3), life: rnd(25, 45), s: rnd(2, 4), c: EN.smoke }); }
  emit(dt) {
    if (!this.vis) return; if (this.info.emit) return this.info.emit(this, dt); if (this.petal && chance(.35 * dt)) Fx.petals(this.x, this.gx - 30, 1, this.S.en); if (this.soul && chance(.09 * dt)) Fx.souls(...this.wp(this.J.tip), 1, this.S.en);
    const t = this.wp(this.J.tip), b = this.wp(this.J.base), en = this.S.en, k = rnd(), x = lerp(b[0], t[0], k), y = lerp(b[1], t[1], k);
    if (this.elec) { if (chance(.7 * dt)) Fx.sparks(x, y, en, 1, 2.5); if (chance(.3 * dt)) Fx.bolt(x, y, x + rnd(-18, 18), y + rnd(-18, 18), en, 4, .5); }
    else if (this.sand) { if (chance(dt)) Fx.sand(x, y, 1, en, 1, .5); }
    else { if (chance(dt)) Fx.flame(x, y, 1, .5, en, 3.6); if (chance(.3 * dt)) Fx.add({ k: 'ember', x, y, vx: rnd(-.6, .6), vy: rnd(-1.4, -.5), life: 40, c: en }); }
    if (this.aura && chance(.8 * dt)) { const X = this.x + rnd(-26, 26); Fx.add({ k: 'spark', x: X, y: GROUND - rnd(4), vx: 0, vy: -rnd(1.5, 4), drag: .97, life: rnd(12, 26), c: en }); }
  }
  capeTick(dt) {
    if (this.freezeCape) return; // zamarznięty albo skamieniały
    const step = (c, anchor, len, up, wind) => {
      if (hypot(c[0].x - anchor[0], c[0].y - anchor[1]) > 45) { const dx = anchor[0] - c[0].x, dy = anchor[1] - c[0].y; for (const p of c) { p.x += dx; p.y += dy; } }
      c[0].x = anchor[0]; c[0].y = anchor[1];
      for (let i = 1; i < c.length; i++) {
        const p = c[i], q = c[i - 1], ox = p.x, oy = p.y, w = sin(Game.time * .085 - i * .8 + this.side * 2);
        p.vx += (-this.face * wind * (1 + w * .35)) * dt; p.vy += (.1 - up + w * .2) * dt; const d = pow(.86, dt); p.vx *= d; p.vy *= d;
        p.x += p.vx * dt; p.y += p.vy * dt; const dx = p.x - q.x, dy = p.y - q.y, l = hypot(dx, dy) || 1; p.x = q.x + dx / l * len; p.y = min(q.y + dy / l * len, GROUND + 1);
        p.vx = clamp((p.x - ox) / dt, -9, 9); p.vy = clamp((p.y - oy) / dt, -9, 9);
      }
    };
    step(this.cape, this.wp(this.J.cape), 5.4, this.aura ? .2 : 0, .52); if (this.plume) step(this.plume, this.wp(this.J.plume), 4, .06, .42);
  }
  hurt() { if (this.mv && this.mv.flat && this.t >= this.mv.flat[0] && this.t < this.mv.flat[1]) return { x: this.x - 14, y: this.gx - 21, w: 28, h: 21 }; const c = this.st === 'crouch' || (this.mv && this.mv.low) || (this.st === 'block' && this.held.d); if (this.st === 'launched' || this.st === 'down') return { x: this.x - 20, y: this.gx - 38, w: 40, h: 40 }; return { x: this.x - 11, y: this.gx - (c ? 42 : 60), w: 22, h: c ? 42 : 60 }; }
  box(h) { const k = h.grow ? clamp((this.t - h.s + 3) / h.grow, 0, 1) : 1, x0 = h.x[0] * k, x1 = h.x[1] * k, a = this.face > 0 ? x0 : -x1; return { x: this.x + a, y: this.gx + h.y[0], w: x1 - x0, /* grow: fala dochodzi do pełnego zasięgu po tylu klatkach */ h: h.y[1] - h.y[0] }; }

  // ── Rysowanie ──
  build() {
    this.J.flip = this.mv && (this.mv === MOVES.L2 || this.mv === MOVES.launch); const F = this.face, loc = c => c.map(p => [(p.x - this.x) * F, p.y - this.gx]);
    drawKnight(this.buf, this.J, this.S, { cape: loc(this.cape), plume: this.plume && loc(this.plume), t: Game.time + this.side * 40, sway: clamp(-this.vx * F * .5, -3, 3), hot: this.hot || this.blade > .4, glow: this.hot || this.aura, noSword: this.noSword });
    const px = this.buf.px;
    if (this.flash > 0) { const w = this.flashC || WHITE; for (let i = 0; i < px.length; i++) if (px[i]) px[i] = w; }
    else if (this.tint || this.iced > 0 || this.stone > 0) { const R = this.tint || (this.iced > 0 ? EN.ice : EN.rock), k = this.tint ? this.tintK * 16 : this.iced > 0 ? 14 : this.stone < 20 && floor(this.stone / 3) & 1 ? 4 : 13; for (let i = 0; i < px.length; i++) if (px[i]) { const x = i % FW, y = (i / FW) | 0; if (BAYER[(y & 3) << 2 | (x & 3)] >= k) continue; const c = px[i], l = (c & 255) * .35 + (c >> 8 & 255) * .45 + (c >> 16 & 255) * .2; px[i] = R[l > 170 ? 0 : l > 115 ? 1 : l > 65 ? 2 : l > 32 ? 3 : 4]; } }
    this.buf.flush();
  }
  addGhost() {
    const g = this.pool.pop() || mkCanvas(FW, FH), c = g.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, FW, FH); c.drawImage(this.buf.cv, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = this.S.ghost; c.fillRect(0, 0, FW, FH);
    this.ghosts.push({ cv: g, x: this.x, y: this.gx, f: this.face, a: .55 });
  }
  blit(ctx, cv, x, y, f, sy = 1) { ctx.save(); ctx.translate(floor(x - Cam.ox), floor(y)); ctx.scale(f, sy); ctx.drawImage(cv, -FX0, -FY0); ctx.restore(); }
  draw(ctx) {
    for (const g of this.ghosts) { ctx.globalAlpha = g.a; this.blit(ctx, g.cv, g.x, g.y, g.f); } ctx.globalAlpha = 1;
    if (!this.vis || this.slice) return; if (this.st === 'getup' && floor(this.t / 3) & 1) ctx.globalAlpha = .75;
    if (this.sink) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, GROUND + 3); ctx.clip(); }
    this.blit(ctx, this.buf.cv, this.x + (this.shakeX ? rnd(-this.shakeX, this.shakeX) : 0), this.gx, this.face); ctx.globalAlpha = 1; if (this.sink) ctx.restore();
  }
  reflect(ctx) {
    if (!this.vis || this.slice || this.sink) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, GROUND + 1, W, H); ctx.clip(); ctx.globalAlpha = .5; ctx.fillStyle = '#0c0a1c'; const r = clamp(19 + this.y * .08, 8, 20), X = this.x - Cam.ox;
    for (let i = -3; i <= 3; i++) { const w = r * sqrt(1 - i * i / 14); ctx.fillRect(floor(X - w), GROUND + 2 + i, floor(w * 2), 1); }
    ctx.globalAlpha = .2; this.blit(ctx, this.buf.cv, this.x, GROUND * 2 + 4 - this.gx, this.face, -1); ctx.restore();
  }
  drawTrail(L) {
    const T = this.trail, c = this.S.en, hot = this.hot || this.blade > .4;
    for (let i = 1; i < T.length; i++) {
      const p = T[i - 1], q = T[i]; if (q.n) continue; const a = q.a, inner = lerp(hot ? .1 : .3, 1, pow(a, .8)), X = (s, k) => [lerp(s.b[0], s.t[0], k), lerp(s.b[1], s.t[1], k)], d = a > .55 ? 16 - (a - .55) * 28 : 16, e = hot ? 1.16 : 1.03;
      const band = (k0, k1, cc) => { if (k1 > k0) L.poly([X(p, k0), X(p, k1), X(q, k1), X(q, k0)], cc, d); }, m = (e - inner);
      band(inner, inner + m * .45, c[3]); band(inner + m * .4, inner + m * .75, c[2]); band(inner + m * .7, e - .06, c[1]); band(e - .1, e, a < .75 ? c[0] : c[1]);
    }
  }
  drawFx(F, B) {
    if (this.mc > .04) Fx.circle(B, this.x, this.gx - 32, 52, Game.time * .02 * this.face, this.S.en, this.mc);
    if (this.gc > .04) Fx.ground(B, this.x, GROUND + 2, 44, Game.time * .025, this.S.en, this.gc);
    this.drawTrail(F); if (this.mv && this.mv.whip && this.vis) this.drawWhip(F);
    if (this.blade > .05 && this.vis && !this.info.blunt) {
      const b = this.wp(this.J.base), t = this.wp(this.J.tip), k = this.blade, c = this.S.en, dx = t[0] - b[0], dy = t[1] - b[1], T = [b[0] + dx * (1 + k * .45), b[1] + dy * (1 + k * .45)], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      if (this.elec) { L3(F, b, T, nx, ny, 5 * k, c[2]); L3(F, b, T, nx, ny, 3 * k, c[1]); L3(F, b, T, nx, ny, 1.6 * k, c[0]); drawBolt(F, jag(...b, ...T, 7), c, .4); drawBolt(F, jag(...b, T[0] + dx * .2, T[1] + dy * .2, 11), c, .9); }
      else if (this.soul) { this.fxScythe(F, atan2(dy, dx * this.face), 1 + k * .35, c); if (chance(.5)) Fx.flame(t[0] + rnd(-8, 8), t[1] + rnd(-8, 8), 1, .7, c, 5); }
      else { const w = i => sin(Game.time * .5 + i) * 1.6; L3(F, b, [T[0] + w(0), T[1] + w(1)], nx, ny, 7 * k, c[3]); L3(F, b, [T[0] + w(2), T[1]], nx, ny, 5 * k, c[2]); L3(F, b, T, nx, ny, 3 * k, c[1]); L3(F, b, T, nx, ny, 1.5 * k, c[0]); const X = lerp(b[0], T[0], rnd()), Y = lerp(b[1], T[1], rnd()); this.sand ? Fx.sand(X, Y, 2, c, 1.4) : Fx.flame(X, Y, 1, .7, c, 5); }
    }
    if (this.slice && this.vis) this.drawSlice(F);
    if (this.st === 'block' && this.vis) { const x = this.x + this.face * 21, y = this.gx - 32, c = this.blockT < 8 ? EN.gold : this.S.en; for (let i = -12; i <= 12; i++) { const a = i / 12 * 1.1; F.set(x + this.face * (cos(a) * 9 - 6), y + sin(a) * 25, c[this.blockT < 8 ? 0 : 2], this.blockT < 8 ? 16 : 6 + 4 * sin(Game.time * .2)); } }
  }
  // bicz z piasku ze złotym hakiem; po trafieniu hak trzyma się rywala
  drawWhip(L) {
    const t = this.t, o = this.opp, c = this.S.en, T = this.S.trim, d = this.face; if (t < 11 || t > 40) return; let l = 250 * (t < 22 ? clamp((t - 11) / 8, 0, 1) : 1 - clamp((t - 24) / 15, 0, 1)); if (this.landedHit) l = clamp(abs(o.x - this.x) - 24, 0, 250) * (t > 34 ? (40 - t) / 6 : 1); if (l < 6) return;
    const x0 = this.x + d * 21, y0 = this.gx - 35, y1 = this.landedHit ? o.gx - 34 : y0, amp = this.landedHit ? 2 : 3 + 13 * (1 - min(1, l / 250)), n = max(4, round(l / 5)), Q = []; for (let i = 0; i <= n; i++) { const k = i / n; Q.push([x0 + d * l * k, lerp(y0, y1, k) + sin(k * 11 - t * .9) * amp * sin(k * PI)]); }
    for (const [w, k] of [[5, 4], [3, 2], [1, 0]]) for (let i = 1; i <= n; i++) L.line(...Q[i - 1], ...Q[i], c[k], max(1, round(w * (1.15 - .45 * i / n)))); const [x, y] = Q[n]; for (const [g, k] of [[1.5, T[4]], [0, T[1]]]) { L.poly([[x - d * (4 + g), y - 3 - g], [x + d * (9 + g), y - 5 - g], [x + d * (13 + g), y + 1], [x + d * 7, y + 8 + g * 2], [x + d * 8, y + 1 + g], [x - d * (4 + g), y + 3 + g]], k); }
    if (chance(.8)) { const p = pick(Q); Fx.sand(p[0], p[1], 1, c, 1.2, .3); }
  }
  // widmowe ostrze kosy z uwzględnieniem kierunku postaci
  fxScythe(L, a, s, c) { const h = this.J.hF, W2 = (o, u, v) => this.wp(at(o, a, u * s, v * s)); for (const [k, i] of [[1.25, 3], [1.08, 2], [.9, 1], [.6, 0]]) L.poly(SCYTHE.map(([u, v]) => W2(h, 36 + (u - 36) * k, v * k)), c[i]); }
  eachPx(fn) { const px = this.buf.px; for (let i = 0; i < px.length; i++) if (px[i]) { const lx = i % FW - FX0, ly = (i / FW | 0) - FY0; fn(lx, ly, px[i]); } }
  // przecięcie: s = {a kąt, cy wysokość, dx,dy przesunięcie górnej połowy, hide}
  drawSlice(L) {
    const s = this.slice, ca = cos(s.a), sa = sin(s.a), c = this.S.en;
    this.eachPx((x, y, k) => { const d = -x * sa + (y - s.cy) * ca, up = d < 0; if (up ? s.hideU : s.hideL) return; if (abs(d) < 1.3) k = s.c[abs(d) < .7 ? 0 : 1]; L.set(this.x + x * this.face + (up ? s.dx : 0), this.gx + y + (up ? s.dy : 0), k); });
  }
  // rozpad na piksele
  scream() { if (!this.cried) { this.cried = true; Voice.cry(this, 'ko'); } }
  shatter(o = {}) {
    this.scream();
    const s = this.slice, up = o.up; let n = 0;
    this.eachPx((x, y, k) => {
      if (s) { const u = -x * sin(s.a) + (y - s.cy) * cos(s.a) < 0; if (u ? s.hideU : s.hideL) return; if (up !== undefined && u !== up) return; if (u) { x += s.dx * this.face; y += s.dy; } }
      n++; const X = this.x + x * this.face, Y = this.gx + y, a = atan2(y + (o.cy || 32), x * this.face) + rnd(-.5, .5), v = rnd(.2, 1) * (o.v || 4);
      Fx.add({ k: 'px', x: X, y: Y, s: 2, vx: cos(a) * v + (o.vx || 0), vy: sin(a) * v + (o.vy || 0), g: o.g === undefined ? .16 : o.g, drag: o.drag || .97, life: rnd(40, 110) * (o.life || 1), col: k, c: o.c || this.S.en, hot: o.hot || 0, wait: o.sweep ? (y + 90) * o.sweep + rnd(8) : 0, floor: GROUND + rnd(0, 14) });
    });
    if (s && up !== undefined) up ? s.hideU = 1 : s.hideL = 1; else this.vis = false; return n;
  }

  // ── Sztuczna inteligencja ──
  // szansa bota na moc do tyłu w tej chwili
  backIdea(d) {
    const o = this.opp, mine = k => Game.shots.some(s => s[k] && s.own === this) || Game.zones.some(z => z.k === k && z.own === this); if (!this.grounded) return 0;
    if (this.info.back) return this.info.back(this, o, d, mine);
    switch (this.char) { case 'vaelis': return d < 72 && o.y < -20 ? .4 : 0; case 'nekros': return d > 100 && !mine('hunt') ? .14 : 0; case 'ankhar': return d > 85 && d < 245 && o.grounded ? .13 : 0; case 'kage': return d < 85 && !mine('clone') ? .09 : 0; default: return d > 90 && !mine('bomb') ? .13 : 0; }
  }
  think() {
    if (Mode.train && this.side) { const r = Train.foe(this); if (r) return r; }
    const a = this.ai, o = this.opp, L = Game.demo ? 1 : Game.cfg.lvl[this.side], d = abs(o.x - this.x), fw = o.x > this.x ? 'r' : 'l', bk = fw === 'r' ? 'l' : 'r', out = {};
    if (Game.phase === 'finish') { if (!this.doomed) { a.f = (a.f || 0) + 1; if (a.f > 70) { a.f = 0; return { [Dice.pick(['S', 'H', 'L', 'U'])]: 1 }; } } return {}; }
    if (!PINNED[this.st]) a.esc = 0; else if (!a.esc && this.power >= BREAK_COST && this.power < 100 && o.combo >= 2 && (this.x < 90 || this.x > SW - 90)) { a.esc = 1; if (Dice.chance([.1, .25, .45][L])) return { B: 1, D: 1 }; } // bot w rogu
    const threat = (o.st === 'attack' && d < 88 && o.t < (o.mv.hits ? o.mv.hits[0].e : 20)) || Game.shots.some(s => s.own !== this && abs(s.x - this.x) < (s.bomb ? Game.bomb.r + 14 : 60) && (s.bomb ? s.land : (s.vx > 0) === (this.x > s.x)));
    if (threat && !a.seen) { a.seen = 1; if (Dice.chance([.22, .5, .78][L])) { if (o.mv && o.mv.hits && o.mv.hits[0].grab) { a.held = Dice.chance(.5) ? { u: 1, [bk]: 1 } : { D: 1, [bk]: 1 }; a.t = 10; a.w = [9, 4, 1][L]; return {}; } // chwytu nie da się zablokować
      a.held = Dice.chance(.85) && !(o.mv && o.mv.ult && this.guard < 100) ? { B: 1 } : { D: 1, [bk]: 1 }; a.t = Dice.irnd(12, 26); a.w = [9, 4, 1][L]; } } if (!threat) a.seen = 0;
    if (a.w > 0) { a.w--; return {}; }
    if (a.q) { if (--a.qt <= 0) { if (a.q.length) { a.cur = a.q.shift(); a.qt = a.cur.n || 7; a.hold = 4; } else a.q = null; } if (a.q) return a.hold-- > 0 ? a.cur : {}; }
    if (this.info.think) { const r = this.info.think(this, o, d, L); if (r) return r; }
    if (this.stone > 0) return d > 46 ? { [fw]: 1 } : { B: 1 }; // kamienna skóra: podchodzi pod ostrzałem
    if (--a.t > 0) return a.held;
    a.held = out; a.t = Dice.irnd([14, 8, 4][L], [34, 20, 12][L]);
    const seq = (...q) => { a.q = q; a.qt = 1; a.t = 6; };
    if (o.st === 'down' || o.st === 'getup') { if (d < 60) out[bk] = 1; return out; }
    if (this.power >= 100 && d < 130 && !o.rising && !o.charging && Dice.chance([.2, .45, .75][L])) { out.U = 1; a.t = 3; return out; }
    if (o.st === 'launched' && d < 80) { Dice.chance(.5) ? seq({ L: 1 }, { L: 1, n: 8 }, { L: 1 }) : (out.H = 1, a.t = 3); return out; }
    if (this.power >= 20 && Dice.chance([.6, 1, 1.3][L] * this.backIdea(d))) { out[bk] = 1; out.S = 1; a.t = 4; return out; }
    if (this.info.near && Dice.chance([.6, 1, 1.3][L] * this.info.near(this, o, d))) { out[fw] = 1; out.S = 1; a.t = 4; return out; }
    if (d > 135) { const r = Dice.rnd(); if (this.power >= 20 && r < .34) { out.S = 1; a.t = 3; } else if (r < .5) { out[fw] = 1; out.D = 1; a.t = 4; } else if (r < .62) { out[fw] = 1; out.u = 1; } else out[fw] = 1; }
    else if (d > 62) { const r = Dice.rnd(); if (this.power >= 20 && r < .16) { out[fw] = 1; out.S = 1; a.t = 4; } else if (this.power >= 20 && r < .24) { out.d = 1; out.S = 1; a.t = 4; } else if (r < .36) seq({ [fw]: 1, u: 1, n: 16 }, Dice.chance(.6) ? { L: 1, n: 10 } : { H: 1 }, this.power > 50 ? { S: 1 } : {}); else if (r < .46) { out[fw] = 1; out.H = 1; a.t = 4; } else if (r < .54) out[bk] = 1; else out[fw] = 1; }
    else { const r = Dice.rnd(); if (r < [.18, .34, .44][L]) seq({ L: 1, n: 8 }, { L: 1, n: 9 }, { L: 1, n: 10 }, this.info.near ? { H: 1 } : this.power >= 20 ? { [fw]: 1, S: 1 } : {}); else if (r < .55) seq({ d: 1, L: 1, n: 13 }, { u: 1, n: 9 }, { L: 1, n: 9 }, { H: 1 }); else if (r < .66) { out.d = 1; out.H = 1; a.t = 4; } else if (r < .76) { out.H = 1; a.t = 4; } else if (r < .86) { out.B = 1; a.t = 18; } else { out[bk] = 1; if (Dice.chance(.4)) out.D = 1; } }
    return out;
  }
}
// zwężający się klin (ostrza energii)
function L3(L, b, t, nx, ny, w, c) { L.poly([[b[0] - nx * w, b[1] - ny * w], [lerp(b[0], t[0], .75) - nx * w * .8, lerp(b[1], t[1], .75) - ny * w * .8], t, [lerp(b[0], t[0], .75) + nx * w * .8, lerp(b[1], t[1], .75) + ny * w * .8], [b[0] + nx * w, b[1] + ny * w]], c); }
