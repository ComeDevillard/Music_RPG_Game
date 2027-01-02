// ============================================================
//  Entrées du joueur :
//   - clavier : ZQSD (ou flèches) pour se déplacer
//   - joystick tactile sur smartphone
//   - clic / toucher sur le décor ou sur un personnage
// ============================================================
window.G = window.G || {};

G.input = {
  keys: new Set(),
  joy: { x: 0, y: 0, active: false },
  tactile: false,   // écran tactile : le joystick est affiché
  onTap: null,      // fonction appelée quand on clique/touche le décor : (screenX, screenY)
  onHover: null,    // fonction appelée quand la souris bouge : (screenX, screenY)
  onKey: null,      // fonction appelée à chaque touche pressée : (code)

  init(canvas) {
    // --- Clavier ---
    // On utilise "e.code" = la position physique de la touche.
    // KeyW/KeyA/KeyS/KeyD correspondent à Z/Q/S/D sur un clavier AZERTY
    // (et à W/A/S/D sur un clavier QWERTY) : les deux marchent !
    window.addEventListener('keydown', (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const onButton = e.target && e.target.tagName === 'BUTTON'; // Espace et Entrée activent le bouton
      this.keys.add(e.code);
      if (this.onKey) this.onKey(e.code, e);
      if (e.code.startsWith('Arrow') || (e.code === 'Space' && !onButton)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    // --- Souris / toucher sur le décor ---
    canvas.addEventListener('pointerdown', (e) => {
      if (this.onTap) this.onTap(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' && this.onHover) this.onHover(e.clientX, e.clientY);
    });

    // --- Joystick tactile ---
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    this.tactile = isTouch;
    const joyEl = document.getElementById('joystick');
    const knob = document.getElementById('joystick-knob');
    if (isTouch) joyEl.classList.remove('hidden');

    let pointerId = null;
    const update = (e) => {
      const r = joyEl.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const max = r.width / 2;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const len = Math.hypot(dx, dy);
      if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const nx = dx / max, ny = dy / max;
      const dead = Math.hypot(nx, ny) < 0.18;
      this.joy.x = dead ? 0 : nx;
      this.joy.y = dead ? 0 : ny;
    };
    const release = (e) => {
      if (e.pointerId !== pointerId) return;
      pointerId = null;
      this.joy.active = false;
      this.joy.x = this.joy.y = 0;
      knob.style.transform = '';
    };
    joyEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      pointerId = e.pointerId;
      joyEl.setPointerCapture(e.pointerId);
      this.joy.active = true;
      update(e);
    });
    joyEl.addEventListener('pointermove', (e) => { if (e.pointerId === pointerId) update(e); });
    joyEl.addEventListener('pointerup', release);
    joyEl.addEventListener('pointercancel', release);
  },

  // Direction voulue par le joueur : {x, y} entre -1 et 1
  direction() {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) y -= 1;
    if (k.has('KeyS') || k.has('ArrowDown')) y += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (x || y) {
      const len = Math.hypot(x, y);
      return { x: x / len, y: y / len };
    }
    return { x: this.joy.x, y: this.joy.y };
  },
};
