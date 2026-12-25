'use strict';
// ───────── Głosy: okrzyki postaci (synteza formantowa) ─────────
const VOWEL = { a: [760, 1150, 2500], e: [540, 1800, 2500], i: [290, 2250, 3000], o: [560, 860, 2450], u: [320, 800, 2300], y: [400, 1650, 2500] };
// f = wysokość, k = wielkość gardła, rough = chrypa, br = oddech, det = drugi głos, vib = drżenie
const VOX = {
  vaelis: { f: 138, k: 1, rough: .15, br: .3, det: 1.006, vib: 0 }, morgrath: { g: 1.7, f: 74, k: .8, rough: .7, br: .35, det: .5, vib: 0 },
  nekros: { f: 108, k: 1.15, rough: .2, br: 1, det: 1.414, vib: 7 }, kage: { f: 205, k: 1.1, rough: .3, br: .4, det: 1.01, vib: 0 }
};
// sylaba: [samogłoska od, do, długość, wysokość od, do]
const CRY = {
  vaelis: { atk: [[['e', 'a', .2, 1.25, .95]], [['a', 'a', .17, 1.1, .85]], [['o', 'a', .22, 1, 1.2]]], hurt: [[['u', 'o', .15, 1.15, .75]], [['a', 'e', .17, 1.3, .8]]], ult: [[['a', 'a', .3, .9, 1.3], ['a', 'o', .55, 1.4, 1.1]]], ko: [[['a', 'o', .95, 1.6, .6]]], win: [[['a', 'a', .22, 1, 1.25], ['a', 'a', .4, 1.3, 1.05]]] },
  morgrath: { atk: [[['o', 'a', .3, 1.2, .8]], [['u', 'a', .26, 1, 1.25]]], hurt: [[['u', 'u', .2, 1.2, .8]], [['o', 'u', .22, 1.35, .8]]], ult: [[['o', 'a', .95, .9, 1.5]]], ko: [[['a', 'u', 1.2, 1.7, .55]]], win: [[['o', 'a', .2, 1.2, .95], ['o', 'a', .2, 1.1, .9], ['o', 'a', .4, 1, .7]]] },
  nekros: { atk: [[['y', 'a', .26, 1.3, .8]], [['i', 'e', .24, 1.5, 1]]], hurt: [[['e', 'y', .2, 1.5, .9]], [['i', 'y', .18, 1.7, 1.1]]], ult: [[['u', 'i', 1, .7, 1.8]]], ko: [[['i', 'u', 1.35, 2.2, .5]]], win: [[['e', 'e', .13, 1.5, 1.3], ['e', 'e', .13, 1.4, 1.2], ['e', 'e', .13, 1.3, 1.1], ['e', 'y', .4, 1.2, .7]]] },
  kage: { atk: [[['e', 'i', .13, 1.3, 1.15]], [['a', 'a', .11, 1.35, 1.05]], [['o', 'a', .14, 1.1, 1.3]]], hurt: [[['u', 'u', .11, 1.1, .8]], [['a', 'u', .13, 1.2, .8]]], ult: [[['i', 'i', .16, 1, 1.1], ['a', 'a', .5, 1.5, 1.2]]], ko: [[['a', 'o', .7, 1.5, .65]]], win: [[['u', 'u', .35, .75, .65]]] }
};
VOX.ankhar = { f: 92, k: .92, rough: .45, br: .5, det: 1.5, vib: 0 };
CRY.ankhar = { atk: [[['a', 'a', .2, 1.2, .9]], [['e', 'a', .18, 1.3, 1]]], hurt: [[['a', 'u', .16, 1.3, .8]], [['o', 'o', .15, 1.2, .85]]], ult: [[['a', 'o', .9, .9, 1.4]]], ko: [[['a', 'u', 1, 1.8, .6]]], win: [[['a', 'a', .5, 1, .8]]] };
const VVOL = { atk: .7, hurt: .7, ult: 1, ko: 1, win: .8 };

const Voice = {
  on: false, // głosy postaci: true = włączone, false = wyłączone
  now: [], at: [0, 0],
  // jeden głos: piła + szum -> trzy filtry samogłosek
  sing(who, syl, vol) {
    const c = Snd.ctx; if (!c) return null; const V = VOX[who], bus = c.createGain(); bus.gain.value = vol * (V.g || 1); bus.connect(Snd.sfx); let t = c.currentTime;
    for (const [v0, v1, dur, p0, p1] of syl) {
      const end = t + dur, f0 = V.f * p0, f1 = V.f * p1, mix = c.createGain(), env = c.createGain(); mix.gain.value = 1 - V.rough * .5;
      env.gain.setValueAtTime(.0001, t); env.gain.exponentialRampToValueAtTime(1, t + .014); env.gain.setValueAtTime(1, t + dur * .5); env.gain.exponentialRampToValueAtTime(.001, end); env.connect(bus);
      const osc = (type, m, g, to) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0 * m, t); o.frequency.exponentialRampToValueAtTime(f1 * m, end); a.gain.value = g; o.connect(a); a.connect(to); o.start(t); o.stop(end); return o; };
      const lfo = (hz, g, to) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = hz; a.gain.value = g; o.connect(a); a.connect(to); o.start(t); o.stop(end); };
      const o1 = osc('sawtooth', 1, .6, mix); osc('sawtooth', V.det, .35, mix); lfo(31, V.rough * .5, mix.gain); if (V.vib) lfo(V.vib, V.f * .09, o1.frequency);
      const n = c.createBufferSource(), ng = c.createGain(); n.buffer = Snd.nb; n.loop = true; ng.gain.setValueAtTime(V.br * 1.2, t); ng.gain.exponentialRampToValueAtTime(V.br * .3 + .01, t + min(.07, dur * .6)); n.connect(ng); ng.connect(mix); n.start(t, random()); n.stop(end);
      [2.6, 1.9, .8].forEach((g, i) => { const q = c.createBiquadFilter(), a = c.createGain(); q.type = 'bandpass'; q.Q.value = 5 + i * 2; q.frequency.setValueAtTime(VOWEL[v0][i] * V.k, t); q.frequency.linearRampToValueAtTime(VOWEL[v1][i] * V.k, t + dur * .7); a.gain.value = g; mix.connect(q); q.connect(a); a.connect(env); });
      t = end + .02;
    }
    return { bus, end: t };
  },
  // okrzyk postaci; każda ma jedno gardło, więc nowy urywa poprzedni
  cry(f, kind) {
    const c = Snd.ctx; if (!this.on || !c || !Snd.on || Game.demo) return; const t = c.currentTime, i = f.side, was = this.now[i];
    if ((kind === 'atk' || kind === 'hurt') && (t - this.at[i] < .22 || (was && was.big && t < was.end))) return; this.at[i] = t;
    if (was && t < was.end) { was.bus.gain.setValueAtTime(was.bus.gain.value, t); was.bus.gain.linearRampToValueAtTime(0, t + .03); }
    const r = rnd(.94, 1.06), s = pick(CRY[f.char][kind]).map(q => [q[0], q[1], q[2], q[3] * r, q[4] * r]); this.now[i] = this.sing(f.char, s, VVOL[kind]); if (this.now[i]) this.now[i].big = kind !== 'atk' && kind !== 'hurt';
  }
};
