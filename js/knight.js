'use strict';
// ───────── Postać: szkielet + cieniowany rasteryzator części ─────────
const FW = 230, FH = 190, FX0 = 115, FY0 = 140; // bufor postaci i jego punkt zerowy (stopy)

class PartBuf extends Layer {
  constructor() { super(FW, FH); this.ox = -FX0; this.oy = -FY0; this.tmp = new Uint32Array(FW * FH); this.out = BLACK; this.reset(); }
  reset() { this.x0 = this.y0 = 1e9; this.x1 = this.y1 = -1; }
  put(x, y, c) {
    if (x < 1 || y < 1 || x >= FW - 1 || y >= FH - 1) return;
    this.tmp[y * FW + x] = c; if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y;
  }
  // domyka część: ciemny obrys 1px dookoła, potem piksele części
  end(out = this.out) {
    if (this.x1 < 0) return; const { tmp, px } = this;
    for (let y = this.y0 - 1; y <= this.y1 + 1; y++) for (let x = this.x0 - 1; x <= this.x1 + 1; x++) {
      const i = y * FW + x; if (tmp[i]) px[i] = tmp[i]; else if ((x && tmp[i - 1]) || tmp[i + 1] || (y && tmp[i - FW]) || tmp[i + FW]) px[i] = out;
    }
    for (let y = this.y0; y <= this.y1; y++) tmp.fill(0, y * FW + this.x0, y * FW + this.x1 + 1);
    this.reset();
  }
  // walec o zmiennym promieniu, cieniowany światłem z góry-przodu
  limb(ax, ay, bx, by, ra, rb, rm, sh = 0) {
    const r = max(ra, rb) + 1, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    for (let y = floor(min(ay, by) - r); y <= max(ay, by) + r; y++) for (let x = floor(min(ax, bx) - r); x <= max(ax, bx) + r; x++) {
      const px = x + .5, py = y + .5, t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1), R = ra + (rb - ra) * t;
      const u = (px - ax - dx * t) / R, v = (py - ay - dy * t) / R, d = u * u + v * v; if (d > 1) continue;
      const s = u * .5 - v * .72 + sqrt(1 - d) * .42 - sh * .3;
      this.set(x, y, rm[s > .84 ? 0 : s > .5 ? 1 : s > .08 ? 2 : s > -.35 ? 3 : 4]);
    }
  }
  ball(x, y, r, rm, sh) { this.limb(x, y, x, y, r, r, rm, sh); }
}
const at = (o, a, u, v) => { const c = cos(a), s = sin(a); return [o[0] + u * c - v * s, o[1] + u * s + v * c]; };
function ik(a, t, l1, l2, bend) {
  const dx = t[0] - a[0], dy = t[1] - a[1], d = clamp(hypot(dx, dy), abs(l1 - l2) + .5, l1 + l2 - .3), g = atan2(dy, dx);
  const q = g + bend * acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), m = [a[0] + cos(q) * l1, a[1] + sin(q) * l1];
  return [m, [a[0] + cos(g) * d, a[1] + sin(g) * d]];
}

/* Poza: hx,hy biodra | ln pochylenie | hd głowa | f*,b* stopy (x,y,kąt) | wx,wy dłoń z mieczem (wzgl. klatki)
   sw kąt miecza | sl skrót perspektywiczny | ox,oy wolna dłoń | sp obrót całego ciała */
const STANCE = { hx: -1, hy: -22, ln: .17, hd: 0, fx: 10, fy: 0, fa: 0, bx: -11, by: 0, ba: 0, wx: 11, wy: 8, sw: -.5, sl: 1, ox: 9, oy: 9, sp: 0 };
const PK = Object.keys(STANCE);
const P = (o = {}, base = STANCE) => ({ ...base, ...o });
function mixPose(a, b, t, out = {}) { for (const k of PK) out[k] = a[k] + (b[k] - a[k]) * t; return out; }

function solve(p) {
  const hip = [p.hx, p.hy], J = { hip, ln: p.ln + p.sp, sp: p.sp, sl: p.sl };
  J.chest = at(hip, p.ln, 0, -15); J.shF = at(hip, p.ln, -4, -15); J.shB = at(hip, p.ln, 6, -15); J.neck = at(hip, p.ln, 1, -18.5);
  J.cape = at(hip, p.ln, -5, -16); J.ha = p.ln * .35 + p.hd + p.sp;
  [J.elF, J.hF] = ik(J.shF, [J.chest[0] + p.wx, J.chest[1] + p.wy], 10, 11, 1);
  [J.elB, J.hB] = ik(J.shB, [J.chest[0] + p.ox, J.chest[1] + p.oy], 10, 10, 1);
  [J.knF, J.anF] = ik([hip[0] + 2, hip[1] + 1], [p.fx - 1, p.fy - 4], 11, 11.5, -1);
  [J.knB, J.anB] = ik([hip[0] - 2, hip[1] + 1], [p.bx - 1, p.by - 4], 11, 11.5, -1);
  if (p.sp) { const c = cos(p.sp), s = sin(p.sp); for (const k of ['chest', 'shF', 'shB', 'neck', 'cape', 'elF', 'hF', 'elB', 'hB', 'knF', 'anF', 'knB', 'anB']) { const x = J[k][0] - hip[0], y = J[k][1] - hip[1]; J[k] = [hip[0] + x * c - y * s, hip[1] + x * s + y * c]; } }
  J.fa = p.fa + p.sp; J.ba = p.ba + p.sp; J.sw = p.sw + p.sp;
  J.tip = at(J.hF, J.sw, 6 + 37 * p.sl, 0); J.base = at(J.hF, J.sw, 7, 0); J.plume = at(J.neck, J.ha, -2, -17); J.head = at(J.neck, J.ha, 0, -9);
  return J;
}

// ───────── Hełmy (mapy pikseli) ─────────
const HELM = {
  vaelis: { ox: 12, oy: 18, map: [
    '............cCC.........',
    '...........ccCW.........',
    '......MLLLLLcCCLL.......',
    '....MLLWWWWLLcCcLLL.....',
    '...MLLWWWWWLLLcCcLWL....',
    '..DMLLWWWWLLLLLcCcLWL...',
    '..DMLLLLLLLLLLLLcCcLLL..',
    '..DMMLLLLLLLLLCCCCCCCCCC',
    'W.DMMMLLLLLCCCcccccccccc',
    'WWDMMcCCcLMMKKKKKKKKKKKK',
    '.WLWcCWWCcMKKeeeKKeeeeK.',
    'LLWWcCWWCcMKKKKKKKKKKK..',
    '..LWMcCCcMMMLLLWWWWWWLL.',
    '.LL.DMccMMMDLKLKLKLKLL..',
    '...KDDMMMMMDMKLKLKLKM...',
    '....KDDMMMMDMKMKMKMM....',
    '.....KDDDMMMDMMMMMM.....',
    '......KKDDDDDDDDD.......'] },
  morgrath: { ox: 11, oy: 19, map: [
    'g..........G..........', 'Gg.........GG.......G.', 'GGg...g...gHG......gG.', '.GGg..gG..gHGg....gGG.', '.gHGg.gHG.GWHG...gGHg.', '..GHHgGGHGGHWHGggGHGg.', '..gGHHGgGHGGRHGGGHHg..', '...gGGHHGGGRWRGHHGgg..',
    '...DgGGGGGGRRRGGGgg...', '..KDMMggGGGHRHGgMML...', '..KDMMMMgggGGGgMLLWL..', '..KDMMMMMMMgGgKKKKKKK.', '..KDDMMMMMMMMKeeeKeeK.', '...KDMMMMMMMMMKKKKKKK.', '...KDDMMGGMMMMLLLLLL..', '...KKDDMMGGMMDKMKMKM..', '....KKDDMMGGGMKMKMKM..', '.....KKDDDDMGGGGGGG...', '.......KKKDDDDDDD.....'] }
};
function drawMap(L, m, pal, o, a) {
  if (abs(a) < .1) a = 0; const M = m.map, h = M.length, w = M[0].length, c = cos(a), s = sin(a), R = 25;
  for (let y = floor(o[1] - R); y < o[1] + R; y++) for (let x = floor(o[0] - R); x < o[0] + R; x++) {
    const dx = x - floor(o[0]), dy = y - floor(o[1]), u = floor(dx * c + dy * s + m.ox + .5), v = floor(-dx * s + dy * c + m.oy + .5);
    if (u < 0 || v < 0 || v >= h || u >= w) continue; const q = pal[M[v][u]]; if (q) L.set(x, y, q);
  }
}

HELM.nekros = { ox: 10, oy: 17, map: [
    '.......cCCCCc.........', '.....cCcccccCCc.......', '....CcccdddddccCc.....', '...CccddddddddddcC....', '..CccddddKKKKKKKddC...', '..CcdddKKKWWWWWWKdC...', '..CcddKKWWWWWWWWWKc...', '.CccddKWWWWWWWWWWKC...', '.CcdddKWWKKKWWKKKK....',
    '.CcdddKWWKeKLWKeKK....', '.CcdddKLWKKKWWKKKK....', '.CcddddKLLWWWKWWLK....', '.CcdddddKKLLWKWWK.....', '..CcddddKKKWWWWWK.....', '..CcdddddKKKWKWKK.....', '...CccddddKMLMLMK.....', '....CcccdddKKKKK......', '......cccccc..........'] };
HELM.kage = { ox: 11, oy: 17, map: [
    '..G................G..', '..GG..............GG..', '..gGG............GGg..', '...gGGG...GG...GGGg...', '....ggGGGGHHGGGGgg....', '......MMgGRRGgLM......', '....MMLLLgGGgLLLM.....', '...MMLLWWLLLLLWWLM....', '..DMMLLWWLLLLLLWLLM...',
    '..DMMLLLLLLLLLLLLLMM..', '..KCCCCCCCCCCCCCCCCCC.', '.KDMMcKKKKKKKKKKKKKKK.', 'KDMMMcKKKeeeKKKKeeeK..', 'DMMDDcKKKKKKKKKKKKKK..', 'KDDKDcMMLLMMMLLMMLM...', '.KK.KcDMKLKLKLKLKMD...', '.....KDDMMMMMMMMMD....', '......KKDDDDDDDD......'] };
HELM.ankhar = { ox: 9, oy: 18, map: [
    '.....L.....L..........', '....LM....LM..........', '....LMD...LMD.........', '...LGMD..LGMD.........', '...LGMD..LGMD.........', '...LGMDD.LGMDD........', '...MGGMDMMGGMD........', '...MMGMMLLMGMM........', '..GMMMMLWWLLLMM.......', '.GCGMMLWWLLLLLMM......', '.CcGMMLLLKeeKLLMM.....', 'GCcGMMLLLKKeKLLLLLMM..', 'CcCGMMMLLLLLLLLLLLLWK.', 'CcCGMMMMLLLLLLLLLLLKK.', 'CcCGDMMMMMLLLKKKKKKK..', 'CcCGGDMMMMMMMMMMMM....', 'CcCCGGDDDDDMMMD.......', '.cCcGHGGGGGGD.........', '.cccCGHHHHGG..........'] };
// ───────── Style (paleta podstawowa i alternatywna na pojedynki lustrzane) ─────────
const css = c => `rgb(${c & 255},${c >> 8 & 255},${c >> 16 & 255})`;
function mkStyle(kind, arm, cloth, trim, eye, en, out, cape = cloth) {
  const g = kind === 'morgrath', n = kind === 'nekros';
  return { kind, cape, ghost: css(en[2]), flash: css(en[1]), arm, cloth, trim, en, out, map: HELM[kind], pal: { W: arm[0], L: arm[1], M: arm[2], D: arm[3], K: n ? out : arm[4], C: n ? cape[0] : cloth[0], c: n ? cape[1] : cloth[2], d: cape[3], G: trim[1], g: trim[2], H: trim[0], R: g ? cloth[1] : cloth[0], e: eye } };
}
const STYLES = {
  vaelis: [
    mkStyle('vaelis', ramp('#eef8ff', '#b4c8de', '#7990b4', '#46587f', '#28325a'), ramp('#6ff2ff', '#28b8f0', '#1670c4', '#15489a', '#142c66'), ramp('#ffe9a0', '#ffc04a', '#d8822a', '#8a4a28', '#4a2830'), col('#8ffaff'), EN.blue, col('#0c0f26')),
    mkStyle('vaelis', ramp('#fbfff0', '#ccd4c0', '#8f9e90', '#556a66', '#2c3f46'), ramp('#d4ff9a', '#5fe070', '#1f9e58', '#14684c', '#103c3c'), ramp('#ffe9a0', '#ffc04a', '#d8822a', '#8a4a28', '#4a2830'), col('#d8ffb0'), EN.green, col('#0a1a1c'))],
  morgrath: [
    mkStyle('morgrath', ramp('#ffb27a', '#c07050', '#81463f', '#552e36', '#321c2a'), ramp('#ff9a30', '#f04a28', '#c8202c', '#8a1630', '#4c102a'), ramp('#fff0a0', '#ffc83a', '#e08a20', '#96481e', '#5a2420'), col('#ffe070'), EN.fire, col('#170a18')),
    mkStyle('morgrath', ramp('#e8d0ff', '#9a80c0', '#5e4a8a', '#3c2e60', '#241c40'), ramp('#ff9cff', '#d048e8', '#8a28c0', '#58188a', '#30105a'), ramp('#ffffff', '#d8d8f0', '#9a98c0', '#5c5888', '#383460'), col('#ffb0ff'), EN.violet, col('#100a20'))],
  ankhar: [
    mkStyle('ankhar', ramp('#b4c0e4', '#6c76a6', '#474e78', '#2e3354', '#1c1f38'), ramp('#9cf8e4', '#2ec8b4', '#158c8c', '#0f5e6c', '#0c384a'), ramp('#fff4b8', '#ffd24a', '#d0922a', '#84541e', '#4a2e1c'), col('#fff07a'), EN.sand, col('#0a0a18')),
    mkStyle('ankhar', ramp('#ffffff', '#e2dace', '#aea496', '#766c66', '#4a4246'), ramp('#ffa8a0', '#e44c4c', '#a42642', '#6a183a', '#3c102a'), ramp('#fff4b8', '#ffd24a', '#d0922a', '#84541e', '#4a2e1c'), col('#7afff0'), EN.nile, col('#160c16'))],
  kage: [
    mkStyle('kage', ramp('#d8ccff', '#8676c4', '#574a92', '#393066', '#221c42'), ramp('#ffc0f0', '#f25cc4', '#b42a98', '#701c7c', '#3e1254'), ramp('#fff2c4', '#f4c860', '#bc843a', '#744828', '#40282c'), col('#ff7ae0'), EN.sakura, col('#0c0820')),
    mkStyle('kage', ramp('#ffffff', '#dcdce8', '#a4a4ba', '#6a6a86', '#3e3e58'), ramp('#ffe89a', '#ffb42e', '#c87a1c', '#844416', '#4a2414'), ramp('#e0f0ff', '#90b0d8', '#5878a8', '#384c78', '#242e50'), col('#ffd050'), EN.gold, col('#141220'))],
  nekros: [
    mkStyle('nekros', ramp('#fbf6e0', '#d6ccaa', '#988f80', '#5c5762', '#343246'), ramp('#b4ff9a', '#4fe07a', '#1d9a5c', '#14564a', '#10303a'), ramp('#eaffd8', '#a4dca0', '#5a9a7c', '#305a56', '#1a3440'), col('#8aff8a'), EN.soul, col('#080d18'), ramp('#62f090', '#2f6260', '#22444e', '#18303e', '#101c2c')),
    mkStyle('nekros', ramp('#d8d4f0', '#a49cc8', '#6c6494', '#443e68', '#282444'), ramp('#ffb8ff', '#d058e8', '#8a2ab8', '#561a80', '#301050'), ramp('#ffffff', '#d8c8f0', '#9080b8', '#54487c', '#302a50'), col('#ff9cff'), EN.violet, col('#0c0818'), ramp('#e070ff', '#5a3478', '#40265c', '#2c1a44', '#1a1030'))]
};

const SCYTHE = [[32, -5], [39, -4], [44, 3], [43, 12], [38, 20], [28, 27], [34, 17], [36, 9], [33, 3]];
// kosa z czystej energii (pociski, ostrza widmowe)
function scytheFx(L, o, a, s, c, f = 1) { const m = k => SCYTHE.map(([u, v]) => at(o, a, (36 + (u - 36) * k) * s, v * k * s * f)); L.line(...at(o, a, -10 * s, 0), ...at(o, a, 36 * s, 0), c[2], 2); L.poly(m(1.22), c[3]); L.poly(m(1.08), c[2]); L.poly(m(.92), c[1]); L.poly(m(.66), c[0]); }
// postacie z osobnych plików (js/postacie): WEAPON = rysunek broni, LOOK = szczegóły zbroi
const WEAPON = {}, LOOK = {};
function drawSword(L, S, J, hot, en) {
  if (WEAPON[S.kind]) return WEAPON[S.kind](L, S, J, hot, en);
  const a = J.sw, h = J.hF, k = J.sl, q = (u, v) => at(h, a, u > 6 ? 6 + (u - 6) * k : u, v), T = S.trim, A = S.arm, C = hot ? en : null;
  if (S.kind === 'vaelis') {
    L.poly([q(6, -3), q(35, -2.6), q(43, 0), q(35, 2.6), q(6, 3)], C ? C[1] : col('#8fb4d8'));
    L.poly([q(6, -3), q(35, -2.6), q(43, 0), q(6, 0)], C ? C[0] : col('#f4fcff'));
    const e = C ? C[1] : S.cloth[1]; L.line(...q(7, 0), ...q(33, 0), e); L.line(...q(8, 2.4), ...q(35, 2), C ? C[2] : col('#4a78b8')); L.end(hot ? en[3] : L.out);
    L.line(...q(-7, 0), ...q(4, 0), T[3], 2); L.ball(...q(-8, 0), 2, T);
    L.poly([q(3, -2), q(5, -6), q(10, -9), q(8, -3), q(8, 3), q(10, 9), q(5, 6), q(3, 2)], T[1]); L.line(...q(5, -5), ...q(5, 5), T[0]); L.line(...q(8, -7), ...q(7, -3), T[2]); L.ball(...q(6, 0), 1.6, S.cloth); L.end();
  } else if (S.kind === 'kage') { // katana: smukła, lekko wygięta
    const w = u => (u - 6) * (u - 6) * .0042; L.poly([q(6, -1.8), q(20, -1.8 - w(20)), q(36, -1.6 - w(36)), q(47, -w(47) - .5), q(40, 1.6 - w(40)), q(24, 1.7 - w(24)), q(6, 1.8)], C ? C[1] : A[1]);
    L.poly([q(6, .2), q(22, .2 - w(22)), q(38, .2 - w(38)), q(47, -w(47) - .5), q(40, 1.6 - w(40)), q(24, 1.7 - w(24)), q(6, 1.8)], C ? C[0] : WHITE); L.end(hot ? en[3] : L.out);
    L.line(...q(-10, 0), ...q(3, 0), S.cloth[3], 3); for (const u of [-8, -5, -2, 1]) L.set(...q(u, 0), T[0]); L.line(...q(5, -4), ...q(5, 4), T[1], 2); L.end();
  } else if (S.kind === 'ankhar') { // włócznia: liściaste ostrze i dwa haki
    L.line(...q(-18, 0), ...q(34, 0), col('#5a3426'), 3); L.line(...q(-18, -1), ...q(33, -1), T[2]); for (const u of [-16, -6, 14, 27]) L.line(...q(u, -2), ...q(u, 2), T[1], 2); L.end();
    for (const s of [-1, 1]) L.poly([q(31, s * 1.5), q(29, s * 8), q(36, s * 9.5), q(33.5, s * 6), q(36, s * 2)], C ? C[2] : T[s < 0 ? 1 : 2]); L.end(hot ? en[3] : L.out);
    L.poly([q(33, -2.6), q(40, -4.6), q(51, 0), q(40, 4.6), q(33, 2.6)], C ? C[1] : col('#a8c4d0')); L.poly([q(34, -1.8), q(40, -4), q(50, 0), q(34, 0)], C ? C[0] : WHITE); L.end(hot ? en[3] : L.out); L.ball(...q(32, 0), 2.4, S.cloth); L.end();
  } else if (S.kind === 'nekros') {
    const f = J.flip ? -1 : 1, Q = SCYTHE.map(([u, v]) => q(u, v * f)); L.poly(Q, C ? C[2] : A[2]); L.poly([1, 2, 3, 4, 5, 6].map(i => Q[i]).concat([q(37, 10 * f)]), C ? C[0] : A[0]); L.line(...Q[0], ...Q[8], C ? C[1] : T[1]); L.end(hot ? en[3] : L.out);
    L.line(...q(-17, 0), ...q(37, 0), col('#4a3440'), 2); L.line(...q(-17, -.6), ...q(36, -.6), col('#7a5a58')); for (const u of [-14, 12, 30]) L.line(...q(u, -1), ...q(u + 2, 1), T[1], 2); L.end();
    L.ball(...q(36, 0), 2.6, S.cloth); L.end();
  } else {
    L.poly([q(6, -3.5), q(13, -5), q(19, -3.6), q(30, -4.6), q(44, 0), q(30, 4.6), q(19, 3.6), q(13, 5), q(6, 3.5)], C ? C[1] : T[1]);
    L.poly([q(7, -2.2), q(13, -3.4), q(19, -2.2), q(30, -3), q(41, 0), q(30, 3), q(19, 2.2), q(13, 3.4), q(7, 2.2)], C ? C[2] : S.cloth[1]);
    L.poly([q(7, 0), q(13, -3.4), q(19, -2), q(30, -2.6), q(40, 0)], C ? C[0] : S.cloth[0]);
    L.line(...q(8, 0), ...q(36, 0), C ? C[0] : T[0]); L.end(hot ? en[3] : L.out);
    L.line(...q(-8, 0), ...q(4, 0), A[4], 2); L.ball(...q(-9, 0), 2.4, T);
    L.poly([q(2, -2), q(4, -8), q(12, -10), q(9, -5), q(9, 5), q(12, 10), q(4, 8), q(2, 2)], T[2]); L.line(...q(5, -7), ...q(5, 7), T[1]); L.line(...q(5, -7), ...q(10, -9), T[0]); L.ball(...q(6, 0), 2, S.cloth); L.end();
  }
}
// Wstęga (peleryna, pióropusz): łańcuch punktów z falującymi fałdami
function drawRibbon(L, c, w0, w1, C, t, rag, trim) {
  const n = c.length, U = [], N = 5;
  for (let i = 0; i < n; i++) {
    const a = c[max(0, i - 1)], b = c[min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, k = i / (n - 1);
    const w = lerp(w0, w1, pow(k, .7)) * (1 + .14 * sin(t * .09 - i * .9)); let nx = -dy / l, ny = dx / l; if (nx * .2 + ny < 0 && w1 > 5) { nx = -nx; ny = -ny; }
    U.push([c[i][0], c[i][1], nx * w, ny * w]);
  }
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j < N; j++) {
    const a = U[i], b = U[i + 1], p = j / N * 2 - 1, q = (j + 1) / N * 2 - 1, f = sin(j * 1.7 + i * .55 - t * .07);
    const last = i === n - 2 ? 1 + rag * (j & 1 ? 1 : -.4) + rag * .4 * sin(t * .1 + j) : 1, X = (s, v, k) => [lerp(a[0], b[0], k) + lerp(a[2], b[2], k) * v, lerp(a[1], b[1], k) + lerp(a[3], b[3], k) * v];
    const g = j === 0 ? 0 : clamp(floor(2.4 - f * 1.5), 1, 4);
    L.poly([X(0, p, 0), X(0, p, 1 + (last - 1)), X(0, q, 1 + (last - 1) * .7), X(0, q, 0)], C[g]);
  }
  if (trim) for (let i = 1; i + 1 < n; i++) { const a = U[i], b = U[i + 1]; L.line(a[0] + a[2], a[1] + a[3], b[0] + b[2], b[1] + b[3], trim); L.line(a[0] - a[2], a[1] - a[3], b[0] - b[2], b[1] - b[3], C[0]); }
  L.end();
}

function drawKnight(L, J, S, o) {
  const A = S.arm, C = S.cloth, T = S.trim, red = S.kind === 'morgrath', bone = S.kind === 'nekros', sam = S.kind === 'kage', sun = S.kind === 'ankhar', own = LOOK[S.kind], sl = own ? own.sl : bone ? .8 : sam || sun ? .9 : 1, D = [A[1], A[2], A[3], A[4], A[4]], hip = J.hip, a = J.ln;
  L.clear(); L.out = o.glow ? S.en[3] : S.out;
  if (own) own.cape(L, J, S, o);
  else if (sam) { drawRibbon(L, o.cape.map((p, i) => [p[0], p[1] + 5 + sin(o.t * .1 - i) * 2]), 1.6, 3, D[2] ? C : C, o.t + 30, .8); drawRibbon(L, o.cape, 2, 3.6, C, o.t, .9); }
  else drawRibbon(L, o.cape, bone ? 6 : 4, red ? 11 : bone ? 12 : sun ? 7.5 : 10, S.cape, o.t, bone ? 1.5 : .8, red ? T[1] : S.cape[0]);
  // tylna ręka
  L.limb(...J.shB, ...J.elB, 3.6 * sl, 3 * sl, D); L.end(); L.limb(...J.elB, ...J.hB, 3.3 * sl, 3.6 * sl, D); L.end(); L.ball(...J.hB, 3.4, D); L.end(); if (own && own.off) own.off(L, S, J, o);
  const boot = (an, r, R) => { const q = (u, v) => at(an, r, u, v); L.poly([q(-4, -3), q(2.5, -4), q(6, -.5), q(11, 1.5), q(11.5, 4), q(-4.5, 4)], R[2]); L.poly([q(1, -3.5), q(3, -3), q(10.5, 1.6), q(9, 2.4), q(4, 0)], R[1]); L.line(...q(-4, 3.4), ...q(11, 3.4), R[4]); if (red) L.line(...q(7, 1), ...q(10, 2), T[1]); L.end(); };
  const leg = (h, k, an, r, R) => { L.limb(...h, ...k, 5.4 * sl, 4.3 * sl, R); L.end(); boot(an, r, R); L.limb(...k, an[0], an[1], 4.2 * sl, 3.6 * sl, R); L.end(); L.ball(k[0] + .8, k[1], 3.7, red ? [T[0], T[1], R[2], R[3], R[4]] : [A[0], R[0], R[1], R[2], R[3]]); L.end(); };
  leg(at(hip, a, -2, 1), J.knB, J.anB, J.ba, D);
  // tułów
  const h = (u, v) => at(hip, a, u, v);
  L.limb(...h(0, 0), ...h(0, -6), 6.6, 6, D); L.end();
  L.limb(...h(0, -7), ...h(1, -13), bone ? 5.6 : sun ? 5.8 : 7, bone ? 8.2 : sun ? 8.8 : 9.4, bone ? S.cape : A);
  if (own) own.chest(L, S, h);
  else if (bone) { for (let i = 0; i < 4; i++) { L.line(...h(-4 + i * .4, -15 + i * 3), ...h(3, -14 + i * 3), A[i < 2 ? 1 : 2]); L.line(...h(3, -14 + i * 3), ...h(8 - i * .8, -15.5 + i * 3), A[i < 2 ? 0 : 1]); } L.line(...h(3, -16), ...h(3, -4), A[0]); L.ball(...h(3, -10), 1.6, S.cloth); }
  else
  if (red) { L.line(...h(-5, -14), ...h(3, -7), T[2]); L.line(...h(8, -14), ...h(3, -7), T[1]); L.line(...h(-4, -10), ...h(2, -5), T[3]); L.ball(...h(3.5, -9), 1.7, T); }
  else if (sun) { L.line(...h(-4, -5), ...h(4, -5), A[3]); L.line(...h(1, -9), ...h(2, -4), A[3]); L.line(...h(-7, -11), ...h(9, -11), T[2], 2); L.line(...h(-7, -13), ...h(9, -13), C[1], 2); L.line(...h(-7, -15), ...h(9, -15), T[1], 2); for (const u of [-4, 0, 4, 7]) L.set(...h(u, -10), T[0]); }
  else if (!bone) { L.line(...h(-4, -7), ...h(5, -6), A[3]); L.line(...h(3, -15), ...h(4, -7), A[3]); L.line(...h(-6, -11), ...h(-1, -9), A[3]); }
  L.end();
  leg(at(hip, a, 2, 1), J.knF, J.anF, J.fa, A);
  // tasety i tabard
  const ka = atan2(J.knF[1] - hip[1], J.knF[0] - hip[0]), kb = atan2(J.knB[1] - hip[1], J.knB[0] - hip[0]);
  if (sam) { // hakama i pochwa
    L.line(...h(-2, -2), ...h(-24, 9), C[3], 3); L.line(...h(-22, 8), ...h(-24, 9), T[1], 3); L.end();
    for (const [a0, k, R] of [[-3, J.knB, D], [3, J.knF, C]]) { const p = h(a0, 0), m = [lerp(p[0], k[0], .95), lerp(p[1], k[1], .95)]; L.limb(...p, ...m, 5.6, 6.8, R === D ? [C[2], C[3], C[3], C[4], C[4]] : [C[1], C[2], C[2], C[3], C[4]]); L.line(...p, ...m, C[4]); L.end(); }
  }
  if (sun) { // lniana przepaska
    const [p, k] = J.knF[0] > J.knB[0] ? [J.knF, J.knB] : [J.knB, J.knF], w = sin(o.t * .07), m = [(p[0] + k[0]) / 2 + w, (p[1] + k[1]) / 2 - 1], X = (q, r, u) => [lerp(q[0], r[0], u), lerp(q[1], r[1], u)], E = [k[0] - 5, k[1] - 2], G = [p[0] + 4, p[1] - 2], N = ramp('#fff8e4', '#dccfae', '#a0927c');
    L.poly([h(-7, -2), h(8, -2), G, m, E], N[1]); for (const u of [.2, .5, .8]) L.line(...X(h(-7, -2), h(8, -2), u), ...(u < .5 ? X(E, m, u * 2) : X(m, G, u * 2 - 1)), N[2]); L.line(...h(5, -1), ...X(m, G, .8), N[0]); L.line(...E, ...m, T[1], 2); L.line(...m, ...G, T[1], 2); L.end();
  }
  if (bone) { const w = sin(o.t * .07) * 1.5; L.poly([h(-7, -2), h(7, -2), [hip[0] + 10 + w, hip[1] + 12], [hip[0] + 6 + w, hip[1] + 17], [hip[0] + 3 + w, hip[1] + 12], [hip[0] - 1 + w, hip[1] + 19], [hip[0] - 5 + w, hip[1] + 13], [hip[0] - 9 + w, hip[1] + 17]].map(p => J.sp ? at(hip, J.sp, p[0] - hip[0], p[1] - hip[1]) : p), S.cape[2]); L.line(...h(-2, 0), ...at(hip, J.sp, -1 + w, 16), S.cape[1]); L.line(...h(4, 0), ...at(hip, J.sp, 6 + w, 14), S.cape[1]); L.end(); }
  if (own) own.skirt(L, J, S, o, h);
  if (!own && !bone && !sam && !sun) { L.limb(...h(-3, 0), hip[0] - 2 + cos(kb) * 7, hip[1] + sin(kb) * 7, 5, 5.4, A, .5); L.end(); L.limb(...h(3, 0), hip[0] + 3 + cos(ka) * 6, hip[1] + sin(ka) * 6, 4.6, 5, A); if (red) L.line(hip[0] + cos(ka) * 9 - 1, hip[1] + sin(ka) * 9 + 3, hip[0] + cos(ka) * 9 + 7, hip[1] + sin(ka) * 9, T[1]); L.end(); }
  const sw = sin(o.t * .06) * 1.2 + o.sway, da = J.sp, tb = (u, v) => at(h(2, 0), da, u, v);
  if (!own || !own.bare) { L.poly([tb(-4, -1), tb(5, -1), tb(6 + sw, 10), tb(1.5 + sw, 15), tb(-3.5 + sw, 10)], red ? T[2] : C[2]); L.poly([tb(-2.5, 0), tb(1.5, 0), tb(1.2 + sw, 13), tb(-2 + sw, 10)], red ? T[1] : C[1]); L.line(...tb(5, 0), ...tb(5.5 + sw, 10), red ? T[3] : C[3]); if (red) L.line(...tb(1, 3), ...tb(1 + sw, 11), C[1]); L.end(); }
  L.limb(...h(-6, -1.5), ...h(7, -1.5), 1.8, 1.8, red ? T : [T[1], T[2], T[2], T[3], T[4]]); L.ball(...h(4, -1.5), 2, red ? T : C); L.end();
  // szal i głowa
  L.limb(...h(-6, -17), ...h(7, -16), 3.8, 3.2, S.cape); L.end();
  if (o.plume) drawRibbon(L, o.plume, 1.3, 2.6, C, o.t + 20, .6);
  drawMap(L, S.map, S.pal, J.neck, J.ha); L.end();
  if (o.hot) { const e = at(J.neck, J.ha, 6, red ? -7 : bone ? -8 : -9); L.line(...e, ...at(e, J.ha, -9, -1), S.en[1]); }
  // miecz i przednia ręka
  if (!o.noSword) drawSword(L, S, J, o.hot, S.en);
  L.limb(...J.shF, ...J.elF, 3.9 * sl, 3.4 * sl, A); L.end(); L.limb(...J.elF, ...J.hF, 3.4 * sl, 4 * sl, A); if (sun) L.line(lerp(J.elF[0], J.hF[0], .45), lerp(J.elF[1], J.hF[1], .45) - 2, lerp(J.elF[0], J.hF[0], .45), lerp(J.elF[1], J.hF[1], .45) + 3, T[1], 3); if (red) { const m = [(J.elF[0] + J.hF[0]) / 2, (J.elF[1] + J.hF[1]) / 2]; L.ball(...m, 1.5, T); } L.end(); L.ball(...J.hF, 3.6, A); L.end();
  const s = J.shF; L.ball(s[0] - .5, s[1] - .5, own ? own.sr : bone ? 5.4 : sam ? 4 : sun ? 5 : 6.2, sun ? T : A);
  if (own) own.shoulder(L, S, s, a);
  else if (sam) { for (let i = 0; i < 4; i++) { const w = 5 + i * .8, y = -5 + i * 3.4; L.poly([at(s, a * .5, -w, y), at(s, a * .5, w, y), at(s, a * .5, w + .6, y + 2.6), at(s, a * .5, -w - .6, y + 2.6)], A[i ? 2 : 1]); L.line(...at(s, a * .5, -w, y + 2.7), ...at(s, a * .5, w, y + 2.7), i === 3 ? T[1] : C[1]); } }
  else if (sun) { L.line(...at(s, a, -4, 2), ...at(s, a, 3, 3), C[1], 2); L.set(s[0], s[1] - 1, C[0]); }
  else if (red) { L.poly([at(s, a, -7, -2), at(s, a, -10, -11), at(s, a, -2, -6)], T[1]); L.poly([at(s, a, -3, -5), at(s, a, -2, -12), at(s, a, 3, -4)], T[2]); L.line(...at(s, a, -5, 3), ...at(s, a, 4, 3), T[1]); }
  else if (bone) { for (const [x, y] of [[-6, -10], [-1, -12], [4, -9]]) L.poly([at(s, a, x * .5 - 2, -3), at(s, a, x, y), at(s, a, x * .5 + 2, -3)], A[1]); L.set(s[0] - 2, s[1] + 1, S.out); L.set(s[0] + 2, s[1] + 1, S.out); L.set(s[0] - 1, s[1] + 1, S.en[2]); L.set(s[0] + 1, s[1] + 1, S.en[2]); }
  else { L.line(...at(s, a, -5, 2.5), ...at(s, a, 4, 3.5), A[3]); L.set(s[0], s[1] - 1, C[0]); }
  L.end();
}
