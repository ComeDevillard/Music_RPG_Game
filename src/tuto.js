// ============================================================
//  LE TUTO : trois consignes courtes, dans la salle du seigneur.
//  Elles restent visibles pendant qu'on joue, et chacune se valide
//  toute seule quand le joueur a fait le geste demandé.
//  Le texte change selon l'appareil : clavier et souris, ou doigt.
// ============================================================
window.G = window.G || {};

G.tuto = {
  SCENE: 'salle_roi',
  etape: 0,      // 0 = pas de tuto, sinon 1, 2 ou 3
  valide: false, // la consigne affichée vient d'être réussie
  marche: 0,

  CONSIGNES: [
    { souris: 'Marche avec les flèches ou les touches Z Q S D, ou clique sur le sol.', doigt: 'Marche avec le rond en bas à gauche, ou touche le sol.' },
    { souris: 'Une bulle dorée ? Ce personnage veut te parler : clique sur lui.', doigt: 'Une bulle dorée ? Ce personnage veut te parler : touche-le.' },
    { souris: "La flèche mène à une autre scène : suis-la !", doigt: "La flèche mène à une autre scène : suis-la !" },
  ],

  // La bulle du seigneur apparaît avec la consigne qui en parle
  get cacheBulle() { return this.etape === 1; },

  // Appelé à l'arrivée dans une scène
  entrer() {
    if (this.etape && G.world.mapId !== this.SCENE) { // on a suivi la flèche
      G.state.flags.tuto = true;
      return this.reussir();
    }
    if (G.world.edition || this.etape || G.world.mapId !== this.SCENE || G.state.flags.tuto || G.state.visited.devant_chateau) return;
    this.marche = 0;
    this.afficher(G.state.flags.intro ? 3 : 1);
  },

  update() {
    if (!this.etape) return;
    const p = G.world.player;
    if (this.etape === 1 && p.moving) this.marche += G.geo.dist(p.x, p.y, this.px, this.py);
    this.px = p.x; this.py = p.y;
    if (this.valide) return;
    const fait = this.etape === 1 ? this.marche > 90 || G.state.flags.intro : this.etape === 2 && G.state.flags.intro;
    if (fait) this.reussir();
  },

  reussir() {
    this.valide = true;
    this.el.classList.add('valide');
    clearTimeout(this.attente);
    this.attente = setTimeout(() => {
      const suivante = G.state.flags.tuto ? 0 : G.state.flags.intro ? 3 : this.etape + 1;
      this.afficher(suivante);
    }, 900);
  },

  get el() { return document.getElementById('tuto'); },

  afficher(n) {
    this.etape = n;
    this.valide = false;
    const el = this.el;
    el.classList.remove('valide');
    el.classList.toggle('hidden', !n);
    if (!n) return;
    const doigt = window.matchMedia('(pointer: coarse)').matches;
    el.querySelector('p').textContent = this.CONSIGNES[n - 1][doigt ? 'doigt' : 'souris'];
    el.querySelector('span').textContent = n + ' / ' + this.CONSIGNES.length;
  },
};
