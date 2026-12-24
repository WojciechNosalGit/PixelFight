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
addEventListener('keyup', e => Keys.down.delete(e.code));
addEventListener('blur', () => { Keys.down.clear(); if (Game.mode === 'fight') Game.pause(); });

const Pads = {
  // zwraca n-ty podłączony pad
  get(n) { const l = navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected) : []; return l[n]; },
  count() { return navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected).length : 0; },
  read(n) {
    const p = this.get(n), o = {}; if (!p) return o;
    const b = i => p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .4), x = p.axes[0] || 0, y = p.axes[1] || 0;
    o.l = b(14) || x < -.4; o.r = b(15) || x > .4; o.d = b(13) || y > .55; o.u = b(12) || b(0) || y < -.7;
    o.L = b(2); o.H = b(3); o.S = b(1); o.B = b(4) || b(6); o.D = b(5); o.U = b(7);
    o.start = b(9); o.ok = b(0); o.back = b(1); return o;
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
    for (let n = 0; n < Pads.count(); n++) { const p = Pads.read(n), g = Pads.get(n); p.u = p.u && !(g.buttons[0] && g.buttons[0].pressed); for (const k of ['u', 'd', 'l', 'r', 'ok', 'back', 'start']) if (p[k]) now[k] = true; if (p.ok) o.src = 'pad' + n; }
    for (const k in now) if (!this.prev[k]) o[k] = true;
    this.prev = now; return o;
  }
};
