'use strict';
// ───────── Efekty z plików assets/sounds (opis plików: assets/sounds/LISTA.md) ─────────
// zdarzenie: lista plików grających razem: [plik, głośność 0..1, opóźnienie w s, wysokość]; 'nazwa:postać' ma pierwszeństwo przed 'nazwa'
const HERO = ['vaelis', 'nekros', 'ankhar', 'kage', 'morgrath'];
const SOUNDS = {
  swing: [['bron/zamach-lekki-nekros', .3]], swing2: [['bron/zamach-ciezki-vaelis', .45]],
  hit: [['walka/trafienie-lekkie', .75]], heavy: [['walka/trafienie-ciezkie', 1]], slice: [['bron/ciecie', .7]],
  block: [['walka/blok', 1]], parry: [['walka/parada', 1]], clash: [['walka/starcie-ostrzy', 1]], break: [['walka/garda-zlamana', .8]],
  jump: [['ruch/skok', .3]], land: [['ruch/ladowanie', .4]], dash: [['ruch/unik', .35]], burst: [['magia/krag-gromow', .7], ['magia/wybuch-bas', .5]],
  thunder: [['magia/piorun', .45]], zap: [['magia/prad', .6]], fire: [['magia/ogien', .65]], soul: [['magia/dusza', .5]],
  sand: [['magia/piasek', .6]], whirl: [['magia/wir-piasku', .6]], spear: [['magia/wlocznia-z-piasku', .6]], coffin: [['magia/sarkofag', 1]], scales: [['magia/waga-dusz', .8]],
  // własne dźwięki mocy: Vaelis, Nekros, Kage, Morgrath
  wave: [['magia/fala-blyskawic', .6]], lunge: [['magia/szarza-blyskawic', .6]], nova: [['magia/wybuch-gromu', .7]], dragon: [['magia/smok-burzy', .8]], greatsword: [['magia/miecz-z-nieba', .8]],
  scythe: [['magia/rzut-kosa', .6]], teleport: [['magia/teleport', .6]], hands: [['magia/rece-z-ziemi', .7]], spin: [['magia/wirujaca-kosa', .6]],
  shuriken: [['magia/shurikeny', .5]], iaido: [['magia/iaido', .6]], stance: [['magia/kontra', .5]],
  fireball: [['magia/kula-ognia', .6]], firedash: [['magia/ognista-szarza', .6]], pillar: [['magia/slup-ognia', .5]], dive: [['magia/nurkowanie', .6]],
  // moce do tyłu: Wznoszący Grom, Głodna Dusza (wezwanie, ugryzienie), Bicz Pustyni, Klon Cienia (odskok, cięcia), Żarowa Bomba (rzut, wybuch)
  rise: [['magia/wznoszacy-grom', .6]], hunt: [['magia/glodna-dusza', .55]], bite: [['magia/ugryzienie-duszy', .6]], whip: [['magia/bicz-pustyni', .7]], clone: [['magia/klon-cienia', .5]], needles: [['magia/ciecia-klona', .6]], lob: [['magia/rzut-bomby', .5]], ember: [['magia/zarowa-bomba', .75], ['magia/wybuch-bas', .4]],
  charge: [['magia/ladowanie-mocy', .65]], boom: [['magia/wybuch', .9], ['magia/wybuch-bas', .6]], shatter: [['magia/roztrzaskanie', 1]],
  gong: [['sygnaly/gong', .8]], ready: [['sygnaly/superatak-gotowy', 1]], heart: [['sygnaly/bicie-serca', 1], ['sygnaly/bicie-serca', .7, .2, .85]], pulse: [['sygnaly/bicie-serca', .6], ['sygnaly/bicie-serca', .42, .18, .85]],
  tick: [['sygnaly/tykanie', .8]], tick2: [['sygnaly/tykanie-koniec', .9]], combo: [['sygnaly/combo', .45]], deny: [['sygnaly/brak-mocy', .9]],
  move: [['menu/przesuniecie', .9]], ok: [['menu/zatwierdzenie', .5]]
};
function heroSounds(c) {
  SOUNDS['swing:' + c] = [['bron/zamach-lekki-' + c, .4]]; SOUNDS['swing2:' + c] = [['bron/zamach-ciezki-' + c, .5]]; SOUNDS['step:' + c] = [['ruch/krok-' + c, .2]];
  SOUNDS['hit:' + c] = [...SOUNDS.hit, ['bron/ostrze-' + c, .4]]; SOUNDS['heavy:' + c] = [...SOUNDS.heavy, ['bron/ostrze-' + c, .55]];
}
HERO.forEach(heroSounds);
SOUNDS['swing2:vaelis'][0][1] = .9; // głośność ustawiona osobno

const Files = {
  buf: {}, pool: {}, raw: false, ready: false, missing: [],
  names() { const s = new Set(); for (const k in SOUNDS) for (const [f] of SOUNDS[k]) s.add(f); return [...s]; },
  url(f) { return 'assets/sounds/' + f + '.wav'; },
  get(f) { return new Promise((ok, no) => { const x = new XMLHttpRequest(); x.open('GET', this.url(f)); x.responseType = 'arraybuffer'; x.onload = () => x.response && x.response.byteLength ? ok(x.response) : no(); x.onerror = no; x.send(); }); },
  // gra z Pixel Fight.bat (lub serwera) może czytać pliki wprost do WebAudio; strona otwarta z dysku używa elementów <audio>
  async load() {
    if (this.started) return; this.started = true; const L = this.names(), lost = f => { this.missing.push(f); console.warn('Brak dźwięku: ' + this.url(f)); };
    if (location.protocol !== 'file:' || location.hash === '#okno') this.raw = await this.get(L[0]).then(() => true, () => false);
    if (this.raw) await Promise.all(L.map(f => this.get(f).then(b => Snd.ctx.decodeAudioData(b)).then(b => { this.buf[f] = b; }).catch(() => lost(f))));
    else await Promise.all(L.map(f => new Promise(r => { const a = this.el(f); a.oncanplaythrough = r; a.onerror = () => { lost(f); r(); }; this.pool[f] = [a, this.el(f)]; })));
    this.ready = true;
  },
  // pierwszy <audio> po otwarciu strony startuje z opóźnieniem, więc przy pierwszym klawiszu / kliknięciu gra bezgłośnie
  warm() { if (this.warmed || this.raw || !this.ready || !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return; this.warmed = true; const a = this.el('menu/przesuniecie'); a.volume = 0; a.play().catch(() => { }); },
  el(f) { const a = new Audio(this.url(f)); a.preload = 'auto'; a.preservesPitch = false; return a; },
  play(id, rate = 1) {
    const S = SOUNDS[id] || SOUNDS[id.split(':')[0]]; if (!S || !Snd.sv) return;
    for (const [f, vol, delay = 0, pitch = 1] of S) {
      const r = rate * pitch;
      if (this.raw) { const c = Snd.ctx, b = this.buf[f]; if (!b) continue; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = r; g.gain.value = vol; s.connect(g); g.connect(Snd.smp); s.start(c.currentTime + delay); }
      else if (delay) setTimeout(() => this.tag(f, vol, r), delay * 1000); else this.tag(f, vol, r);
    }
  },
  tag(f, vol, r) {
    const P = this.pool[f]; if (!P) return; let a = P.find(q => q.paused || q.ended); if (!a) { if (P.length < 5) P.push(a = this.el(f)); else { a = P.shift(); P.push(a); a.currentTime = 0; } }
    a.volume = clamp(vol * Snd.gain(Snd.sv, .5), 0, 1); a.playbackRate = r; const p = a.play(); if (p) p.catch(() => { });
  }
};
