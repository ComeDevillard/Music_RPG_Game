// ============================================================
//  LE MONDE : affiche la zone, le héros, les PNJ,
//  gère la caméra, les collisions et les changements de zone.
// ============================================================
window.G = window.G || {};

G.world = {
  map: null,       // données de la zone (data/maps/xxx.js)
  mapId: null,
  bg: null,        // image de fond
  player: null,
  npcs: [],
  cam: { x: 0, y: 0, scale: 1 },
  transitioning: false,
  insideExit: null, // sortie dans laquelle se trouve le héros
  hoverNpc: null,
  clickMark: null,  // petit cercle là où on a cliqué
  debugPoint: null,
  edition: null,    // l'atelier, quand il est ouvert (voir atelier.html)

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
    G.input.onTap = (sx, sy) => this.onTap(sx, sy);
    G.input.onHover = (sx, sy) => this.onHover(sx, sy);
  },

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
    this.ctx.imageSmoothingQuality = 'high';
  },

  // ----- Est-ce qu'on peut marcher à cet endroit ? -----
  isWalkableStatic(x, y) {
    const m = this.map;
    if (x < 0 || y < 0 || x > m.largeur || y > m.hauteur) return false;
    if (m.bloque.some((p) => G.geo.pointInPoly(x, y, p))) return false;
    if (m.marchable.some((p) => G.geo.pointInPoly(x, y, p))) return true;
    return m.sorties.some((s) => G.geo.inRect(x, y, s));
  },

  canWalk(x, y) {
    if (!this.isWalkableStatic(x, y)) return false;
    // On ne traverse pas les PNJ
    const r = this.map.taillePersonnages * 0.28;
    for (const n of this.npcs) {
      const dx = x - n.x, dy = (y - n.y) * 2;
      if (dx * dx + dy * dy < r * r) {
        // ... sauf si on est déjà collé à lui (pour pouvoir s'éloigner)
        const pdx = this.player.x - n.x, pdy = (this.player.y - n.y) * 2;
        if (pdx * pdx + pdy * pdy >= dx * dx + dy * dy) return false;
      }
    }
    return true;
  },

  // ----- Chargement d'une zone -----
  load(mapId, x, y) {
    const map = G.MAPS[mapId];
    this.map = map;
    this.mapId = mapId;
    this.bg = G.backgrounds[mapId];
    this.cutForegrounds();
    const size = map.taillePersonnages;
    if (!this.player) this.player = new G.Player(x, y, size);
    this.player.x = x;
    this.player.y = y;
    this.player.height = size;
    this.dress();
    this.player.path = null;
    this.player.target = null;
    this.refreshNpcs();
    // Jamais dans un mur : le décor a pu changer depuis la dernière partie
    const c = this.grid.cell, pres = (px, py) => this.grid.nearestOpen(Math.floor(px / c), Math.floor(py / c));
    const libre = !this.isWalkableStatic(x, y) && (pres(x, y) || pres(...map.depart));
    if (libre) {
      x = this.player.x = (libre[0] + 0.5) * c;
      y = this.player.y = (libre[1] + 0.5) * c;
    }
    // Si on apparaît dans une sortie, on ne la déclenche pas tout de suite
    this.insideExit = map.sorties.find((s) => G.geo.inRect(x, y, s)) || null;

    G.state.map = mapId;
    G.state.x = x;
    G.state.y = y;
    G.ui.setZoneName(map.nom, map.nomCarte);
    G.quests.visit(mapId);
    G.ui.updateHud();
    G.tuto.entrer();
    G.ui.preload(map);
    G.audio.playZone(map);
    G.quests.save();
    this.updateCamera(true);
  },

  cutForegrounds() { this.foreground = (this.map.premierPlan || []).map((p) => this.cutForeground(p)); },

  // Découpe un morceau du décor pour le redessiner devant les personnages.
  // Il est trié avec eux grâce à "y" (= base), comme s'il en était un.
  cutForeground({ forme, base }) {
    const xs = forme.map((p) => p[0]), ys = forme.map((p) => p[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    const c = document.createElement('canvas');
    c.width = Math.max(...xs) - x;
    c.height = Math.max(...ys) - y;
    const ctx = c.getContext('2d');
    ctx.translate(-x, -y);
    ctx.beginPath();
    forme.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.clip();
    if (this.bg) ctx.drawImage(this.bg, 0, 0, this.map.largeur, this.map.hauteur);
    return { y: base, forme, draw: (out) => out.drawImage(c, x, y) };
  },

  // Recrée les PNJ visibles (certains apparaissent selon les missions)
  refreshNpcs() {
    const size = this.map.taillePersonnages;
    this.hoverNpc = null;
    this.npcs = this.map.pnj
      .filter((p) => G.quests.check(p.visibleSi))
      .map((p) => {
        const c = new G.Character({ ...p, height: size * (p.taille || 1) });
        c.data = p;
        return c;
      });
    // La recherche de chemin contourne les murs et les PNJ (avec un peu de marge)
    const r = size * 0.34;
    const nearNpc = (x, y) => this.npcs.some((n) => Math.hypot(x - n.x, (y - n.y) * 2) < r);
    this.grid = new G.PathGrid(this.map.largeur, this.map.hauteur, 12, (x, y) => this.isWalkableStatic(x, y) && !nearNpc(x, y));
  },

  // ----- Changement de zone avec fondu -----
  goTo(exit) {
    if (this.transitioning) return;
    this.transitioning = true;
    const fade = document.getElementById('fade');
    fade.classList.add('on');
    setTimeout(() => {
      this.load(exit.vers, exit.arrivee[0], exit.arrivee[1]);
      fade.classList.remove('on');
      setTimeout(() => (this.transitioning = false), 250);
    }, 320);
  },

  checkExits() {
    const p = this.player;
    const exit = this.map.sorties.find((s) => G.geo.inRect(p.x, p.y, s)) || null;
    if (exit && exit !== this.insideExit) {
      if (exit.vers && G.quests.check(exit.si)) this.goTo(exit);
      else if (exit.gardien) this.talkTo(this.npcs.find((n) => n.data.id === exit.gardien));
      else if (exit.ferme) G.ui.toast(exit.ferme);
    }
    this.insideExit = exit;
  },

  // Appelé à la fin d'un dialogue : les personnages et la tenue peuvent changer
  afterDialog() {
    this.refreshNpcs();
    this.dress();
    // On attendait devant une porte que le garde vient d'ouvrir
    const e = this.insideExit;
    if (e && e.gardien && G.quests.check(e.si)) this.goTo(e);
  },

  dress() { this.player.sprite = G.state.flags.gaspard ? 'heros_rouge' : 'heros'; },

  // ----- Écran <-> décor -----
  toWorld(sx, sy) {
    return { x: sx / this.cam.scale + this.cam.x, y: sy / this.cam.scale + this.cam.y };
  },

  npcAt(wx, wy) {
    // le PNJ le plus "devant" en premier
    const sorted = [...this.npcs].sort((a, b) => b.y - a.y);
    return sorted.find((n) => {
      const b = n.bounds();
      return wx >= b.x + b.w * 0.12 && wx <= b.x + b.w * 0.88 && wy >= b.y && wy <= b.y + b.h;
    }) || null;
  },

  onHover(sx, sy) {
    if (!this.map) return;
    const w = this.toWorld(sx, sy);
    this.hoverNpc = this.npcAt(w.x, w.y);
    this.hoverExit = this.hoverNpc ? null : this.exitAt(w.x, w.y);
    this.canvas.style.cursor = this.hoverNpc || this.hoverExit ? 'pointer' : 'default';
  },

  onTap(sx, sy) {
    if (!this.map || G.ui.busy || this.transitioning) return;
    const w = this.toWorld(sx, sy);
    if (G.settings.showZones) {
      this.debugPoint = { x: Math.round(w.x), y: Math.round(w.y) };
      console.log('Coordonnées :', `[${this.debugPoint.x}, ${this.debugPoint.y}]`);
    }
    const sousBulle = (n) => { const b = this.bulle(n); return G.quests.hasNews(n.data) && !G.tuto.cacheBulle && G.geo.dist(w.x, w.y, b.x, b.y) < b.r * 1.8; };
    const npc = this.npcAt(w.x, w.y) || this.npcs.find(sousBulle);
    const p = this.player;
    if (npc) {
      // On marche vers le PNJ puis on lui parle
      p.target = npc;
      if (G.geo.dist(p.x, p.y, npc.x, npc.y) < this.talkRange()) { this.talkTo(npc); return; }
      const side = p.x < npc.x ? -1 : 1;
      p.path = this.grid.find(p.x, p.y, npc.x + side * npc.width * 0.6, npc.y + 10);
      return;
    }
    p.target = null;
    const sortie = this.exitAt(w.x, w.y); // toucher une flèche emmène jusqu'au passage
    if (sortie) { w.x = sortie.x + sortie.w / 2; w.y = sortie.y + sortie.h / 2; }
    p.path = this.grid.find(p.x, p.y, w.x, w.y);
    if (p.path) this.clickMark = { x: p.path[p.path.length - 1][0], y: p.path[p.path.length - 1][1], t: 0 };
  },

  talkRange() { return this.map.taillePersonnages * 1.1; },

  talkTo(npc) {
    const p = this.player;
    p.path = null;
    p.target = null;
    p.face(npc.x - p.x, npc.y - p.y);
    if (!npc.data.fixe) npc.flip = p.x < npc.x; // le PNJ se tourne vers le héros
    G.ui.openDialog(npc);
  },

  // ----- Boucle de jeu -----
  update(dt) {
    if (!this.map) return;
    if (this.edition) { // la scène est figée, sans le héros
      for (const n of this.npcs) n.update(dt);
      return this.updateCamera();
    }
    const p = this.player;
    const dir = G.ui.busy || this.transitioning ? { x: 0, y: 0 } : G.input.direction();
    if (!G.ui.busy) p.update(dt, dir, (x, y) => this.canWalk(x, y));
    else { p.moving = false; p.t += dt; }
    for (const n of this.npcs) n.update(dt);

    // Arrivé près du PNJ visé ?
    if (p.target && !G.ui.busy) {
      const d = G.geo.dist(p.x, p.y, p.target.x, p.target.y);
      if (d < this.talkRange()) this.talkTo(p.target);
      // fin du chemin : si le PNJ est sur une estrade (inaccessible), on lui parle quand même de près
      else if (!p.path) { if (d < this.talkRange() * 2.2) this.talkTo(p.target); else p.target = null; }
    }
    if (this.clickMark) { this.clickMark.t += dt; if (this.clickMark.t > 0.6 || !p.path) this.clickMark = null; }

    G.tuto.update();
    if (!this.transitioning) this.checkExits();
    G.state.x = p.x;
    G.state.y = p.y;
    this.updateCamera(false, dt);
  },

  updateCamera(snap, dt) {
    const W = window.innerWidth, H = window.innerHeight;
    if (this.edition) { // toute la scène visible, dans la place laissée par les outils
      const c = this.edition.cadre();
      const s = Math.min(c.w / this.map.largeur, c.h / this.map.hauteur);
      this.cam.scale = s;
      this.cam.x = this.map.largeur / 2 - (c.x + c.w / 2) / s;
      this.cam.y = this.map.hauteur / 2 - (c.y + c.h / 2) / s;
      return;
    }
    // Le décor remplit tout l'écran ("cover")
    const scale = Math.max(W / this.map.largeur, H / this.map.hauteur);
    const vw = W / scale, vh = H / scale;
    const tx = G.geo.clamp(this.player.x - vw / 2, 0, this.map.largeur - vw);
    const ty = G.geo.clamp(this.player.y - this.player.height / 2 - vh / 2, 0, this.map.hauteur - vh);
    this.cam.scale = scale;
    if (snap) { this.cam.x = tx; this.cam.y = ty; return; }
    const k = 1 - Math.exp(-dt * 6);
    this.cam.x += (tx - this.cam.x) * k;
    this.cam.y += (ty - this.cam.y) * k;
  },

  draw() {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    if (!this.map) return;
    const s = this.cam.scale * this.dpr;
    ctx.setTransform(s, 0, 0, s, -this.cam.x * s, -this.cam.y * s);

    if (this.bg) ctx.drawImage(this.bg, 0, 0, this.map.largeur, this.map.hauteur);
    if (G.settings.showZones) this.drawZones(ctx);

    // Marque de clic
    if (this.clickMark) {
      const m = this.clickMark, r = 10 + m.t * 25;
      ctx.strokeStyle = `rgba(255,240,180,${1 - m.t / 0.6})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, r, r / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Personnages et premiers plans triés du fond vers l'avant (les plus bas devant)
    const all = [...this.npcs, ...(this.edition ? [] : [this.player]), ...this.foreground].sort((a, b) => a.y - b.y);
    for (const c of all) c.draw(ctx);

    // Flèches vers les autres scènes
    for (const f of this.fleches()) this.drawArrow(ctx, f);

    // Petit médaillon au-dessus des personnages importants pour l'histoire
    for (const n of this.npcs) if (G.quests.hasNews(n.data) && !G.tuto.cacheBulle) this.drawMarker(ctx, n);
    if (this.edition) this.edition.dessiner(ctx);
    if (this.hoverNpc) this.drawName(ctx, this.hoverNpc);
  },

  // Les passages ouverts (ou gardés) et la place de leur flèche.
  // Si le passage est hors de l'écran (téléphone), la flèche reste au bord et montre la direction.
  fleches() {
    const c = this.cam, L = window.innerWidth / c.scale, H = window.innerHeight / c.scale, px = 1 / c.scale;
    const t = Math.max(70, 40 * px); // assez grande pour le doigt sur un petit écran
    const ANGLES = { droite: 0, bas: Math.PI / 2, gauche: Math.PI, haut: -Math.PI / 2 };
    return this.map.sorties.filter((s) => s.vers && s.fleche && (this.edition || s.gardien || G.quests.check(s.si))).map((s) => {
      const [fx, fy, sens] = s.fleche;
      if (this.edition) return { s, x: fx, y: fy, t, angle: ANGLES[sens] };
      const m = t * 0.75, tactile = G.input.tactile, bas = c.y + H - m;
      let x = G.geo.clamp(fx, c.x + m, c.x + L - m), y = G.geo.clamp(fy, c.y + m, bas);
      const bord = Math.hypot(x - fx, y - fy) > t; // le passage n'est pas visible
      // ne pas passer sous les boutons du haut ni sous le joystick
      if (bord) y = G.geo.clamp(y, c.y + 150 * px, c.y + H - 60 * px);
      if (tactile && x < c.x + 150 * px + m && y > c.y + H - 150 * px - m) { if (bord) y = c.y + H - 150 * px - m; else x = c.x + 150 * px + m; }
      // un passage visible peut aussi tomber sous les boutons du haut
      const haut = window.innerWidth < 760 && window.innerHeight > window.innerWidth ? 125 : x > c.x + L - 240 * px - m ? 64 : 0;
      if (haut) y = Math.max(y, c.y + haut * px + t / 2);
      return { s, x, y, t, bord, angle: bord ? Math.atan2(fy - y, fx - x) : ANGLES[sens] };
    });
  },

  drawArrow(ctx, { s, x, y, t, angle, bord }) {
    const img = G.sprites.fleche;
    if (!img) return;
    const survol = this.hoverExit === s, va = Math.sin(performance.now() / 260) * t * 0.1;
    ctx.save();
    ctx.translate(x + Math.cos(angle) * va, y + Math.sin(angle) * va);
    ctx.rotate(angle);
    const h = t * (bord ? 0.8 : survol ? 1.15 : 1), w = (h * img.width) / img.height;
    ctx.globalAlpha = bord ? 0.85 : 1;
    ctx.shadowColor = 'rgba(20, 10, 0, .9)';
    ctx.shadowBlur = 12 * this.dpr;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  },

  exitAt(wx, wy) {
    const f = this.fleches().find((a) => G.geo.dist(wx, wy, a.x, a.y) < a.t * 0.75);
    return f ? f.s : null;
  },

  // Place du médaillon. Pendant le tuto, il reste au bord de l'écran si le personnage est plus loin.
  bulle(n) {
    const c = this.cam, r = 11 / c.scale; // rayon : 11 pixels à l'écran
    const x = G.tuto.etape === 2 ? G.geo.clamp(n.x, c.x + r * 2, c.x + window.innerWidth / c.scale - r * 2) : n.x;
    return { x, y: n.y - n.height - r * 1.7, r };
  },

  // Médaillon doré avec une note : même petite taille sur tous les écrans
  drawMarker(ctx, n) {
    const { x, y, r } = this.bulle(n);
    ctx.save();
    ctx.translate(x, y + Math.sin(n.t * 4) * r * 0.25);
    ctx.scale(r, r);
    ctx.shadowColor = 'rgba(255, 215, 110, .9)';
    ctx.shadowBlur = 10 * this.dpr;
    const g = ctx.createRadialGradient(-0.3, -0.35, 0.1, 0, 0, 1);
    g.addColorStop(0, '#fff0bd');
    g.addColorStop(0.55, '#e0b453');
    g.addColorStop(1, '#8d6420');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#22160b';
    ctx.lineWidth = 0.16;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.scale(0.055, 0.055);
    ctx.translate(-12, -12);
    ctx.fillStyle = '#3a1408';
    ctx.fill(this.notePath);
    ctx.restore();
  },
  notePath: new Path2D('M9 3l11-2v14.5a3.5 3.5 0 1 1-2.5-3.3V6L11.5 7.200V18.500A3.500 3.500 0 1 1 9 15.200z'),

  drawName(ctx, n) {
    const text = n.data.nom;
    ctx.save();
    ctx.font = '600 20px "EB Garamond", Georgia, serif';
    const w = ctx.measureText(text).width + 20;
    const y = n.y - n.height - 8;
    ctx.fillStyle = 'rgba(40,26,14,0.88)';
    ctx.strokeStyle = '#b8914a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(n.x - w / 2, y - 26, w, 26, 8) : ctx.rect(n.x - w / 2, y - 26, w, 26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f1e4c4';
    ctx.textAlign = 'center';
    ctx.fillText(text, n.x, y - 7);
    ctx.restore();
  },

  // Mode créateur : dessine les zones par-dessus le décor
  drawZones(ctx) {
    const m = this.map;
    const poly = (pts, fill, stroke) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = stroke;
      pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); });
    };
    ctx.save();
    m.marchable.forEach((p) => poly(p, 'rgba(60,220,90,0.18)', '#2ecc71'));
    m.bloque.forEach((p) => poly(p, 'rgba(230,50,50,0.3)', '#e74c3c'));
    this.foreground.forEach((f) => poly(f.forme, 'rgba(180,80,255,0.15)', '#b450ff'));
    ctx.font = 'bold 16px sans-serif';
    for (const s of m.sorties) {
      ctx.fillStyle = s.vers ? 'rgba(60,140,255,0.35)' : 'rgba(255,160,40,0.35)';
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.strokeStyle = s.vers ? '#3c8cff' : '#ff9f28';
      ctx.strokeRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = '#fff';
      ctx.fillText((s.vers ? '→ ' : '🔒 ') + (s.nom || s.vers), s.x + 4, s.y + 18);
    }
    if (this.debugPoint) {
      const d = this.debugPoint;
      ctx.fillStyle = '#ff0';
      ctx.beginPath(); ctx.arc(d.x, d.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 20px monospace';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.strokeText(`[${d.x}, ${d.y}]`, d.x + 8, d.y - 8);
      ctx.fillText(`[${d.x}, ${d.y}]`, d.x + 8, d.y - 8);
    }
    ctx.restore();
  },
};
