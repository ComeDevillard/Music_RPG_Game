// ============================================================
//  Les personnages (le héros et les PNJ)
// ============================================================
window.G = window.G || {};

G.sprites = {}; // images chargées : G.sprites.aubergiste, G.sprites.heros…

// Planches animées : taille d'une image (fw x fh) dans la planche.
// Lignes du héros : 0 = face (bas), 1 = profil gauche, 2 = 3/4 bas-gauche,
// 3 = 3/4 haut-gauche, 4 = dos (haut). Vers la droite, on retourne l'image.
// Les images des PNJ regardent vers la droite (sauf ceux qui sont assis : fixe: true).
G.SHEETS = {
  heros: { fw: 180, fh: 300 },       // robe verte, au départ
  heros_rouge: { fw: 180, fh: 300 }, // robe de soie rouge, achetée au marché
};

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
    this.shadow = opts.ombre !== false;
  }

  get img() { return G.sprites[this.sprite]; }

  // Planche animée ? (le héros : 3 colonnes x 5 lignes)
  get sheet() { return G.SHEETS[this.sprite] || null; }

  get width() {
    const sh = this.sheet;
    if (sh) return (sh.fw * this.height) / sh.fh;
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
    // Ombre au sol (sauf ombre: false, pour les personnages assis)
    if (this.shadow) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(this.x, this.y - 2, w * 0.38, h * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Petite animation : rebond quand on marche, respiration à l'arrêt,
    // et les musiciens dansent en rythme
    // Petite animation discrète : respiration, et les musiciens battent la mesure
    let bob = 0, sy = 1;
    const sh = this.sheet;
    if (sh) {
      // Héros : vraie animation de marche (immobile, pied droit, immobile, pied gauche)
      const col = this.moving ? [1, 0, 2, 0][Math.floor(this.walkT * 7) % 4] : 0;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.scale(this.flip ? -1 : 1, 1);
      if (img) ctx.drawImage(img, col * sh.fw, this.row * sh.fh, sh.fw, sh.fh, -w / 2, -h, w, h);
      ctx.restore();
      return;
    }
    if (this.musician) {
      bob = Math.abs(Math.sin(this.t * 4.2)) * h * 0.012;
      sy = 1 + Math.sin(this.t * 8.4) * 0.006;
    } else {
      sy = 1 + Math.sin(this.t * 1.6) * 0.005;
    }
    const sx = 2 - sy;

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
    this.speed = 2.2;   // vitesse en "tailles de personnage" par seconde
    this.path = null;   // chemin à suivre quand on a cliqué quelque part
    this.target = null; // PNJ vers lequel on marche pour lui parler
    this.stuck = 0;
    this.row = 0;       // orientation (ligne de la planche)
    this.walkT = 0;     // temps de marche (pour l'animation)
  }

  // Choisit l'orientation selon la direction (dx, dy)
  face(dx, dy) {
    if (!dx && !dy) return;
    const a = Math.atan2(dy, Math.abs(dx)); // de -90° (haut) à +90° (bas)
    const deg = (a * 180) / Math.PI;
    if (deg > 67.5) this.row = 0;        // bas
    else if (deg > 22.5) this.row = 2;   // diagonale bas
    else if (deg > -22.5) this.row = 1;  // côté
    else if (deg > -67.5) this.row = 3;  // diagonale haut
    else this.row = 4;                   // haut
    if (Math.abs(dx) > 0.01) this.flip = dx > 0; // les images regardent vers la gauche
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
      this.face(dir.x, dir.y);
      if (this.moving) this.walkT += dt;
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
        this.face(dx, dy);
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
    if (this.moving) this.walkT += dt; else this.walkT = 0;
  }
};
