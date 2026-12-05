// ============================================================
//  Les personnages (le héros et les PNJ)
// ============================================================
window.G = window.G || {};

G.sprites = {}; // images chargées : G.sprites.garde, G.sprites.heros…

G.Character = class {
  constructor(opts) {
    this.x = opts.x;
    this.y = opts.y;             // position des PIEDS dans le décor
    this.sprite = opts.sprite;
    this.flip = !!opts.flip;     // true = regarde vers la gauche
    this.height = opts.height || 110;
    this.t = Math.random() * 10; // temps pour les animations
    this.moving = false;
    this.musician = !!opts.musicien;
  }

  get img() { return G.sprites[this.sprite]; }

  get width() {
    const img = this.img;
    return img ? (img.width * this.height) / img.height : this.height * 0.5;
  }

  // Rectangle de l'image (pour savoir si on a cliqué dessus)
  bounds() {
    const w = this.width;
    return { x: this.x - w / 2, y: this.y - this.height, w, h: this.height };
  }

  update(dt) {
    this.t += dt;
  }

  draw(ctx) {
    const img = this.img;
    const w = this.width, h = this.height;
    // Ombre au sol
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y - 2, w * 0.38, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Petite animation : rebond quand on marche, respiration à l'arrêt,
    // et les musiciens dansent en rythme
    let bob = 0, sx = 1, sy = 1;
    if (this.moving) {
      bob = Math.abs(Math.sin(this.t * 11)) * h * 0.05;
      sy = 1 + Math.sin(this.t * 22) * 0.02;
    } else if (this.musician) {
      bob = Math.abs(Math.sin(this.t * 4.2)) * h * 0.03;
      sy = 1 + Math.sin(this.t * 8.4) * 0.015;
    } else {
      sy = 1 + Math.sin(this.t * 2) * 0.012;
    }
    sx = 2 - sy;

    ctx.save();
    ctx.translate(this.x, this.y - bob);
    ctx.scale(this.flip ? -sx : sx, sy);
    if (img) ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  }
};

// ----- Le héros -----
G.Player = class extends G.Character {
  constructor(x, y, height) {
    super({ x, y, sprite: 'heros', height });
    this.speed = 3.0;   // vitesse en "tailles de personnage" par seconde
    this.path = null;   // chemin à suivre quand on a cliqué quelque part
    this.target = null; // PNJ vers lequel on marche pour lui parler
    this.stuck = 0;
  }

  // Essaie d'avancer de (dx, dy) en glissant le long des murs
  tryMove(dx, dy, canWalk) {
    const nx = this.x + dx, ny = this.y + dy;
    if (canWalk(nx, ny)) { this.x = nx; this.y = ny; return true; }
    if (dx && canWalk(nx, this.y)) { this.x = nx; return true; }
    if (dy && canWalk(this.x, ny)) { this.y = ny; return true; }
    return false;
  }

  update(dt, dir, canWalk) {
    super.update(dt);
    const step = this.speed * this.height * dt;
    this.moving = false;

    if (dir.x || dir.y) {
      // Contrôle direct (clavier / joystick) : annule le chemin
      this.path = null;
      this.target = null;
      this.moving = this.tryMove(dir.x * step, dir.y * step, canWalk);
      if (dir.x) this.flip = dir.x < 0;
      return;
    }

    if (this.path && this.path.length) {
      const [tx, ty] = this.path[0];
      const d = G.geo.dist(this.x, this.y, tx, ty);
      if (d <= step) {
        if (canWalk(tx, ty)) { this.x = tx; this.y = ty; }
        this.path.shift();
        this.moving = true;
      } else {
        const dx = ((tx - this.x) / d) * step, dy = ((ty - this.y) / d) * step;
        if (Math.abs(dx) > 0.3) this.flip = dx < 0;
        const ox = this.x, oy = this.y;
        this.moving = this.tryMove(dx, dy, canWalk);
        // bloqué (par un PNJ par exemple) : on abandonne le chemin
        if (G.geo.dist(ox, oy, this.x, this.y) < step * 0.2) {
          this.stuck += dt;
          if (this.stuck > 0.25) { this.path = null; this.stuck = 0; }
        } else this.stuck = 0;
      }
      if (this.path && !this.path.length) this.path = null;
    }
  }
};
