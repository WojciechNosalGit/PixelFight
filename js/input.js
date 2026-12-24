'use strict';
// ───────── Wejście: 2 zestawy klawiszy + pady ─────────
const Keys = { down: new Set(), hit: new Set() };
const KB = {
  kbA: { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], L: ['KeyF'], H: ['KeyG'], S: ['KeyH'], B: ['KeyR'], D: ['KeyT'], U: ['KeyY'] },
  kbB: { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], L: ['Numpad1', 'KeyJ'], H: ['Numpad2', 'KeyK'], S: ['Numpad3', 'KeyL'], B: ['Numpad4', 'KeyU'], D: ['Numpad5', 'KeyI'], U: ['Numpad6', 'KeyO'] }
};
const DEVICES = ['kbA', 'kbB', 'pad0', 'pad1', 'cpu'];
const DEVNAME = { kbA: 'KLAWIATURA WSAD', kbB: 'KLAWIATURA STRZAŁKI', pad0: 'PAD 1', pad1: 'PAD 2', cpu: 'KOMPUTER' };
const ACT = ['l', 'r', 'u', 'd', 'L', 'H', 'S', 'B', 'D', 'U'];

addEventListener('keydown', e => {
  Snd.init();
  if (Game.mode === 'select' && Sel.edit && !/^F\d+$/.test(e.code) && !e.metaKey) { e.preventDefault(); Sel.typed(e); return; }
  if (/^F\d+$/.test(e.code) || e.ctrlKey || e.altKey || e.metaKey) return;
  e.preventDefault();
  if (!e.repeat) { Keys.down.add(e.code); Keys.hit.add(e.code); }
});
addEventListener('pointerdown', () => Snd.init());
addEventListener('keyup', e => Keys.down.delete(e.code));
addEventListener('blur', () => { Keys.down.clear(); if (Game.mode === 'fight') Game.pause(); });

// Przeglądarka ujawnia pada dopiero po naciśnięciu przycisku. "PAD 1/2" to kolejne pady,
// na których ktoś coś nacisnął - urządzenia-widma nie zajmują więc miejsc.
const PADMAP = { // numery przycisków: A B X Y LB RB LT RT start góra dół lewo prawo
  standard: [0, 1, 2, 3, 4, 5, 6, 7, 9, 12, 13, 14, 15], xbox: [0, 1, 3, 4, 6, 7, 8, 9, 11, -1, -1, -1, -1], sony: [1, 2, 0, 3, 4, 5, 6, 7, 9, -1, -1, -1, -1]
};
const Pads = {
  slots: [],
  raw() { try { return navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected) : []; } catch (e) { return []; } },
  get(n) { const s = this.slots[n]; return s === undefined ? undefined : this.raw().find(p => p.index === s); },
  count() { return [0, 1].filter(n => this.get(n)).length; },
  on(b) { return !!b && (b.pressed || b.value > .4); },
  any() { return this.raw().some(p => p.buttons.some(b => this.on(b))); },
  hat(p) { // krzyżak zgłaszany jako oś (układ niestandardowy): 8 kierunków od -1 co 2/7
    const v = p.axes[9]; if (p.mapping === 'standard' || v === undefined || v < -1.05 || v > 1.05 || (v === 0 && !p.timestamp)) return -1; return round((v + 1) * 3.5);
  },
  scan() {
    for (const p of this.raw()) {
      if (this.slots.includes(p.index) || !p.buttons.some(b => this.on(b))) continue;
      const free = [0, 1].find(n => !this.get(n)); if (free === undefined) continue; this.slots[free] = p.index; Game.padJoined(free);
    }
  },
  read(n) {
    const p = this.get(n), o = {}; if (!p) return o;
    const M = PADMAP[p.mapping === 'standard' ? 'standard' : /054c|sony|dualshock|dualsense/i.test(p.id) ? 'sony' : /045e|xbox/i.test(p.id) && p.buttons.length > 11 ? 'xbox' : 'standard'];
    const b = i => this.on(p.buttons[M[i]]), x = p.axes[0] || 0, y = p.axes[1] || 0, h = this.hat(p), H = (...a) => a.includes(h);
    o.l = b(11) || H(5, 6, 7) || x < -.4; o.r = b(12) || H(1, 2, 3) || x > .4; o.d = b(10) || H(3, 4, 5) || y > .55; o.nu = b(9) || H(7, 0, 1) || y < -.7; o.u = o.nu || b(0);
    o.L = b(2); o.H = b(3); o.S = b(1); o.B = b(4) || b(6); o.D = b(5); o.U = b(7);
    o.start = b(8); o.ok = b(0); o.back = b(1); o.any = p.buttons.some(q => this.on(q)); return o;
  },
  rumble(dev, s, ms) {
    if (!dev.startsWith('pad')) return; const p = this.get(+dev[3]);
    try { p && p.vibrationActuator && p.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s }); } catch (e) { }
  }
};
function readDevice(dev) {
  if (KB[dev]) { const o = {}, m = KB[dev]; for (const a of ACT) o[a] = m[a].some(k => Keys.down.has(k) || Keys.hit.has(k)); return o; }
  if (dev.startsWith('pad')) return Pads.read(+dev[3]);
  return {};
}
// Nawigacja w menu z dowolnego urządzenia (zbocza narastające + autopowtarzanie)
const MenuIn = {
  prev: {}, rep: 0,
  read() {
    const K = Keys.hit, o = {
      u: K.has('ArrowUp') || K.has('KeyW'), d: K.has('ArrowDown') || K.has('KeyS'), l: K.has('ArrowLeft') || K.has('KeyA'), r: K.has('ArrowRight') || K.has('KeyD'),
      ok: K.has('Enter') || K.has('Space') || K.has('NumpadEnter'), back: K.has('Escape') || K.has('Backspace'), start: K.has('Escape')
    };
    const now = {};
    for (let n = 0; n < 2; n++) { const p = Pads.read(n); p.u = p.nu; for (const k of ['u', 'd', 'l', 'r', 'ok', 'back', 'start']) if (p[k]) now[k] = true; if (p.ok) o.src = 'pad' + n; }
    for (const k in now) if (!this.prev[k]) o[k] = true;
    this.prev = now; return o;
  }
};
