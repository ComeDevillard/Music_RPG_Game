// ============================================================
//  LE MODE ÉDITION (index.html#edition)
//  Déplacer, retourner, redimensionner, ajouter ou supprimer des
//  personnages, et changer les textes et les images des dialogues.
//  Tout ce qui change est gardé dans "this.r" (voir data/reglages.js).
// ============================================================
window.G = window.G || {};

G.edition = {
  BROUILLON: 'village-melodies-edition',
  r: null,          // les réglages en cours
  choisi: null,     // le personnage sélectionné : "scene.id"
  vue: 'scene',     // panneau affiché : scene, histoire, images, enregistrer
  historique: [],
  essai: false,     // true pendant « Essayer »
  db: null,         // base de données de la page, si le jeu est ouvert dans Claude

  // ----- Démarrage -----
  demarrer(canvas) {
    this.canvas = canvas;
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'css/edition.css';
    document.head.appendChild(css);
    const conseil = document.getElementById('paysage');
    if (conseil) conseil.remove();

    this.r = this.charger();
    G.reglages.appliquer(this.r);

    // En édition, rien n'est écrit dans la vraie partie, et la musique attend « Essayer »
    G.quests.save = () => {};
    const jouer = G.audio.playZone;
    G.audio.playZone = (map) => { if (this.essai) jouer.call(G.audio, map); };
    const charger = G.world.load;
    G.world.load = (...a) => { charger.apply(G.world, a); this.barre.querySelector('#ed-scene').value = G.world.mapId; };

    this.construire();
    this.ecouter();
    G.quests.newGame();
    this.modeEdition(G.START_MAP);
    this.chargerImages();
    this.connecter();
  },

  // Réglages publiés + brouillon gardé dans ce navigateur
  charger() {
    const publie = G.reglages.copie(G.REGLAGES);
    let b = null;
    try { b = JSON.parse(localStorage.getItem(this.BROUILLON)); } catch (e) { /* pas de brouillon */ }
    if (!b || !b.r) return publie;
    this.date = b.date;
    return this.fusionner(b.publie, b.r, publie);
  },

  // Si le jeu a été mis à jour depuis le brouillon, on garde ce que Côme a changé
  // et on prend la nouvelle version pour tout le reste.
  fusionner(avant, brouillon, publie) {
    const res = G.reglages.copie(publie), a = G.reglages.copie(avant), b = G.reglages.copie(brouillon);
    for (const s of ['persos', 'textes', 'images']) {
      for (const k of new Set([...Object.keys(a[s]), ...Object.keys(b[s])])) {
        if (JSON.stringify(a[s][k]) === JSON.stringify(b[s][k])) continue;
        if (b[s][k] === undefined) delete res[s][k]; else res[s][k] = b[s][k];
      }
    }
    return res;
  },

  garder() {
    this.date = Date.now();
    try {
      localStorage.setItem(this.BROUILLON, JSON.stringify({ date: this.date, publie: G.REGLAGES, r: this.r }));
      this.statut('Brouillon gardé');
    } catch (e) {
      this.statut('Brouillon non gardé : clique sur Enregistrer', true);
    }
  },

  async chargerImages() {
    const noms = [...new Set([...this.listeImages('sprites'), ...G.SPRITE_NAMES])];
    await Promise.all(noms.map((n) => this.chargerSprite(n)));
  },

  async chargerSprite(nom) {
    if (!G.sprites[nom]) G.sprites[nom] = await loadImage(G.src('sprites', nom));
  },

  // ----- Modifier (avec retour en arrière) -----
  // cle : les changements qui se suivent avec la même clé s'annulent d'un coup
  modifier(cle, fn) {
    if (cle !== this.derniere) {
      this.historique.push(G.reglages.copie(this.r));
      if (this.historique.length > 100) this.historique.shift();
      this.derniere = cle;
    }
    fn(this.r);
    this.touche = true;
    this.actualiser();
    this.garder();
  },

  annuler() {
    if (!this.historique.length) return;
    this.r = this.historique.pop();
    this.derniere = null;
    this.actualiser();
    this.garder();
    if (this.choisi && !this.perso()) this.choisi = null;
    if (this.vue === 'images') this.vue = 'scene';
    this.panneau();
  },

  // Remet les données et la scène en accord avec this.r
  actualiser() {
    G.reglages.appliquer(this.r);
    G.world.map = G.MAPS[G.world.mapId];
    const temps = Object.fromEntries(G.world.npcs.map((n) => [n.data.id, n.t]));
    G.world.refreshNpcs();
    for (const n of G.world.npcs) if (temps[n.data.id]) n.t = temps[n.data.id];
    this.barre.querySelector('#ed-annuler').disabled = !this.historique.length;
    this.alerte();
  },

  perso(cle = this.choisi) {
    if (!cle) return null;
    const [s, id] = cle.split('.');
    return G.MAPS[s].pnj.find((p) => p.id === id) || null;
  },

  origine(cle = this.choisi) {
    const [s, id] = cle.split('.');
    return G.reglages.base.pnj[s].find((p) => p.id === id) || null;
  },

  // Change une propriété du personnage choisi. La valeur d'origine efface le réglage.
  regler(props, groupe) {
    const cle = this.choisi, o = this.origine();
    this.modifier(`${cle}:${groupe || Object.keys(props)}`, (r) => {
      const p = r.persos[cle] || (r.persos[cle] = {});
      for (const k in props) {
        const v = props[k], defaut = o && { taille: 1, flip: false, ...o }[k];
        if (o && v === defaut) delete p[k]; else p[k] = v;
      }
      if (!Object.keys(p).length) delete r.persos[cle];
    });
  },

  ecrireTexte(chemin, v) {
    this.modifier('texte:' + chemin, (r) => {
      if (v === G.reglages.lire(G.reglages.base, chemin)) delete r.textes[chemin];
      else r.textes[chemin] = v;
    });
  },

  // ----- Personnages -----
  choisir(cle) {
    this.choisi = cle;
    this.vue = 'scene';
    this.derniere = null;
    this.panneau();
  },

  ajouter(sprite) {
    const scene = G.world.mapId, id = 'ajout-' + Date.now().toString(36), cle = scene + '.' + id;
    const modele = Object.values(G.reglages.base.pnj).flat().find((p) => p.sprite === sprite);
    const [x, y] = this.placeLibre();
    this.modifier('ajout:' + id, (r) => {
      r.persos[cle] = { ajoute: true, x, y, flip: false, taille: 1, sprite, nom: 'Nouveau personnage', role: 'Habitant', texte: 'Bonjour !' };
      if (modele && modele.musicien) r.persos[cle].musicien = true;
    });
    this.choisir(cle);
  },

  // Un endroit où l'on peut marcher, au plus près du milieu et loin des autres
  placeLibre() {
    const w = G.world, m = w.map, [dx, dy] = m.depart;
    let mieux = [dx, dy], note = Infinity;
    for (let y = 100; y < m.hauteur; y += 25) {
      for (let x = 100; x < m.largeur - 100; x += 25) {
        if (!w.isWalkableStatic(x, y) || w.npcs.some((n) => Math.hypot(n.x - x, (n.y - y) * 2) < m.taillePersonnages)) continue;
        const d = Math.hypot(x - m.largeur / 2, y - m.hauteur * 0.65);
        if (d < note) { note = d; mieux = [x, y]; }
      }
    }
    return mieux;
  },

  supprimer() {
    const cle = this.choisi;
    if (!cle) return;
    if (G.reglages.indispensables.has(cle)) return this.message("Ce personnage fait avancer l'histoire : sans lui, la partie serait bloquée.");
    const nom = this.perso().nom;
    this.modifier('suppr:' + cle, (r) => {
      if (this.origine(cle)) r.persos[cle] = { ...r.persos[cle], supprime: true };
      else delete r.persos[cle];
    });
    this.choisir(null);
    this.message(`${nom} est supprimé de la scène. « Annuler » le fait revenir.`);
  },

  // Vérifie que la joueuse peut toujours approcher les personnages et les sorties
  problemes() {
    const w = G.world, g = w.grid, m = w.map, c = g.cell;
    const zone = new Uint8Array(g.cols * g.rows);
    const debut = g.nearestOpen(Math.floor(m.depart[0] / c), Math.floor(m.depart[1] / c));
    if (!debut) return ['La joueuse ne peut plus bouger dans cette scène.'];
    const pile = [debut];
    zone[debut[1] * g.cols + debut[0]] = 1;
    while (pile.length) {
      const [x, y] = pile.pop();
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (g.ok(nx, ny) && !zone[ny * g.cols + nx]) { zone[ny * g.cols + nx] = 1; pile.push([nx, ny]); }
      }
    }
    const res = [], cote = (n, s) => {
      const p = g.nearestOpen(Math.floor((n.x + s * n.width * 0.6) / c), Math.floor((n.y + 10) / c));
      return p && zone[p[1] * g.cols + p[0]] && G.geo.dist((p[0] + 0.5) * c, (p[1] + 0.5) * c, n.x, n.y) < w.talkRange() * 2.2;
    };
    for (const n of w.npcs) {
      if (n.data.dialogues.length && !cote(n, 1) && !cote(n, -1)) res.push(`La joueuse ne peut pas s'approcher de ${n.data.nom}.`);
    }
    for (const s of m.sorties) {
      if (!s.vers) continue;
      let ok = false;
      for (let y = Math.floor(s.y / c); y <= (s.y + s.h) / c && !ok; y++) {
        for (let x = Math.floor(s.x / c); x <= (s.x + s.w) / c; x++) if (g.ok(x, y) && zone[y * g.cols + x]) { ok = true; break; }
      }
      if (!ok) res.push(`Un personnage bloque le passage « ${s.nom} ».`);
    }
    return res;
  },

  alerte() {
    const p = this.problemes();
    this.alertes.textContent = p.join(' ');
    this.alertes.classList.toggle('hidden', !p.length || this.essai);
  },

  // ----- Souris, doigt et clavier -----
  ecouter() {
    const w = G.world, cv = this.canvas;
    const taper = G.input.onTap, survoler = G.input.onHover, touche = G.input.onKey;
    G.input.onTap = (x, y) => { if (this.essai) taper(x, y); };
    G.input.onHover = (x, y) => {
      if (this.essai) return survoler(x, y);
      if (this.prise) return;
      const p = w.toWorld(x, y);
      w.hoverNpc = w.npcAt(p.x, p.y);
      cv.style.cursor = w.hoverNpc ? 'grab' : 'default';
    };
    G.input.onKey = (code, e) => {
      if (this.essai || G.ui.dialogState) return touche(code, e);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return this.annuler(); }
      if (!this.choisi || this.vue !== 'scene') return;
      const pas = e.shiftKey ? 10 : 2, p = this.perso();
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[code];
      if (dir) this.regler(this.borner(p.x + dir[0] * pas, p.y + dir[1] * pas), 'fleches');
      else if (code === 'Delete') this.supprimer();
      else if (code === 'Escape') this.choisir(null);
    };

    cv.addEventListener('pointerdown', (e) => {
      if (this.essai || e.button) return;
      if (document.activeElement) document.activeElement.blur();
      const p = w.toWorld(e.clientX, e.clientY);
      // Le personnage déjà choisi reste prioritaire s'il est sous un autre
      const b = this.npc() && this.npc().bounds();
      const n = b && G.geo.inRect(p.x, p.y, b) ? this.npc() : w.npcAt(p.x, p.y);
      if (!n) return this.choisir(null);
      const cle = w.mapId + '.' + n.data.id;
      if (cle !== this.choisi || this.vue !== 'scene') this.choisir(cle);
      this.prise = { dx: p.x - n.x, dy: p.y - n.y, sx: e.clientX, sy: e.clientY, id: e.pointerId };
      cv.setPointerCapture(e.pointerId);
      cv.style.cursor = 'grabbing';
    });
    cv.addEventListener('pointermove', (e) => {
      const d = this.prise, n = this.npc();
      if (!d || e.pointerId !== d.id || !n) return;
      if (!d.bouge && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 4) return; // simple clic
      d.bouge = true;
      const p = w.toWorld(e.clientX, e.clientY);
      Object.assign(n, this.borner(p.x - d.dx, p.y - d.dy));
    });
    const lacher = (e) => {
      const d = this.prise, n = this.npc();
      if (!d || e.pointerId !== d.id) return;
      this.prise = null;
      cv.style.cursor = 'grab';
      if (!d.bouge || !n) return;
      this.derniere = null;
      this.regler({ x: n.x, y: n.y });
      this.panneau();
    };
    cv.addEventListener('pointerup', lacher);
    cv.addEventListener('pointercancel', lacher);
  },

  borner(x, y) {
    const m = G.world.map;
    return { x: Math.round(G.geo.clamp(x, 0, m.largeur)), y: Math.round(G.geo.clamp(y, 20, m.hauteur)) };
  },

  // Le personnage choisi, tel qu'il est affiché dans la scène
  npc() {
    if (!this.choisi) return null;
    const [s, id] = this.choisi.split('.');
    return s === G.world.mapId ? G.world.npcs.find((n) => n.data.id === id) || null : null;
  },

  // ----- Vue de la scène -----
  cadre() {
    const W = window.innerWidth, H = window.innerHeight, b = this.barre.offsetHeight, p = this.boite;
    const dessous = p.offsetWidth > W * 0.9; // téléphone à la verticale : outils en bas
    return { x: 0, y: b, w: dessous ? W : W - p.offsetWidth, h: H - b - (dessous ? p.offsetHeight : 0) };
  },

  dessiner(ctx) {
    const n = this.npc();
    if (!n) return;
    const b = n.bounds(), e = 1 / G.world.cam.scale;
    ctx.save();
    ctx.lineWidth = 2.5 * e;
    ctx.setLineDash([8 * e, 5 * e]);
    ctx.strokeStyle = '#22160b';
    ctx.strokeRect(b.x - 4 * e, b.y - 4 * e, b.w + 8 * e, b.h + 8 * e);
    ctx.lineDashOffset = 6 * e;
    ctx.strokeStyle = '#ffd970';
    ctx.strokeRect(b.x - 4 * e, b.y - 4 * e, b.w + 8 * e, b.h + 8 * e);
    ctx.restore();
  },

  modeEdition(scene) {
    this.essai = false;
    document.body.className = 'edition';
    G.world.edition = this;
    if (G.audio.current) { G.audio.current.stop(); G.audio.current = null; }
    G.ui.closePanel();
    this.changerScene(scene);
  },

  changerScene(id) {
    this.choisi = null;
    G.world.load(id, ...G.MAPS[id].depart);
    this.vue = 'scene';
    this.panneau();
    this.actualiser();
  },

  essayer(debut) {
    this.essai = true;
    this.choisi = null;
    document.body.className = 'edition essai';
    G.world.edition = null;
    G.world.hoverNpc = null;
    this.alerte();
    this.son();
    G.quests.newGame();
    const scene = debut ? G.START_MAP : G.world.mapId;
    G.world.load(scene, ...G.MAPS[scene].depart);
    if (debut) G.ui.openScene('intro');
  },

  son() {
    G.audio.unlock();
    G.audio.setVolume(G.settings.volume, G.settings.muted);
  },

  apercu(cle, etape) {
    this.son();
    G.ui.openScene(cle, true, etape);
  },

  // ----- Interface -----
  construire() {
    const e = document.createElement('div');
    e.id = 'ed';
    e.innerHTML = `
      <div id="ed-barre">
        <select id="ed-scene" aria-label="Scène">${Object.keys(G.MAPS).map((id) => `<option value="${id}">${this.esc(G.MAPS[id].nom)}</option>`).join('')}</select>
        <button data-ed="ajouter" class="sauf-essai">Ajouter un personnage</button>
        <button data-ed="histoire" class="sauf-essai">Textes de l'histoire</button>
        <button data-ed="annuler" id="ed-annuler" class="sauf-essai" disabled>Annuler</button>
        <span id="ed-statut" role="status"></span>
        <button data-ed="essayer" class="sauf-essai">Essayer</button>
        <button data-ed="enregistrer" class="fort sauf-essai">Enregistrer</button>
        <button data-ed="recommencer" class="en-essai">Jouer depuis le début</button>
        <button data-ed="editer" class="fort en-essai">Revenir à l'édition</button>
      </div>
      <div id="ed-panneau" class="parchment"></div>
      <div id="ed-alertes" class="hidden" role="status"></div>`;
    document.body.appendChild(e);
    this.barre = e.querySelector('#ed-barre');
    this.boite = e.querySelector('#ed-panneau');
    this.alertes = e.querySelector('#ed-alertes');

    this.barre.querySelector('#ed-scene').onchange = (ev) => {
      const id = ev.target.value;
      ev.target.blur(); // les flèches du clavier ne doivent plus changer la scène
      if (!this.essai) return this.changerScene(id);
      if (G.ui.dialogState) G.ui.closeDialog();
      G.world.load(id, ...G.MAPS[id].depart);
    };
    e.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-ed]');
      if (b && !b.disabled) this.action(b.dataset.ed, b.dataset.val, b);
    });
    e.addEventListener('input', (ev) => this.saisie(ev.target));
    e.addEventListener('change', (ev) => {
      if (ev.target.type === 'file') this.fichier(ev.target);
    });
    e.addEventListener('focusin', () => { this.derniere = null; });
  },

  action(nom, val, b) {
    const p = this.perso();
    switch (nom) {
      case 'ajouter': return this.choisirImage('sprites', null, (n) => this.ajouter(n));
      case 'histoire': this.choisi = null; this.vue = 'histoire'; return this.panneau();
      case 'annuler': return this.annuler();
      case 'essayer': return this.essayer(false);
      case 'recommencer':
        if (G.ui.dialogState) G.ui.closeDialog();
        return this.essayer(true);
      case 'editer':
        if (G.ui.dialogState) G.ui.closeDialog();
        return this.modeEdition(G.world.mapId);
      case 'enregistrer': return this.enregistrer();
      case 'choisir': return this.choisir(val || null);
      case 'retourner': this.derniere = null; return this.regler({ flip: !p.flip });
      case 'supprimer': return this.supprimer();
      case 'remettre': // un personnage supprimé, ou un personnage modifié
        this.modifier('remettre:' + val, (r) => {
          delete r.persos[val];
          for (const d of this.origine(val).dialogues) for (const k in r.textes) if (k.startsWith(d.cle + '.')) delete r.textes[k];
        });
        return this.choisir(val);
      case 'voir': return this.apercu(val, +b.dataset.etape || 0);
      case 'image-scene':
        return this.choisirImage('sprites', p.sprite, (n) => { this.regler({ sprite: n }); this.choisir(this.choisi); });
      case 'image-portrait':
        return this.choisirImage('portraits', p.portrait || p.sprite, (n) => {
          // le même que dans la scène : pas besoin de réglage
          const cle = this.choisi;
          this.modifier('portrait:' + cle, (r) => {
            const q = r.persos[cle] || (r.persos[cle] = {});
            if (n === this.perso().sprite) delete q.portrait; else q.portrait = n;
            if (!Object.keys(q).length) delete r.persos[cle];
          });
          this.choisir(cle);
        });
      case 'image-texte': {
        const vue = this.vue, dossier = b.dataset.dossier;
        return this.choisirImage(dossier, G.reglages.lire(G, val), (n) => { this.ecrireTexte(val, n); this.vue = vue; this.panneau(); this.boite.scrollTop = this.defile; }, dossier === 'objets' && val.includes('.choix.'));
      }
      case 'prendre': return this.suite(val);
      case 'retour': this.vue = this.avant; this.panneau(); this.boite.scrollTop = this.defile; return;
      case 'copier': return this.copier();
      case 'telecharger': return this.telecharger();
      case 'effacer':
        if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Clique encore pour tout effacer'; return; }
        this.modifier('effacer', () => { this.r = G.reglages.copie(G.REGLAGES); });
        this.choisir(null);
        return this.message('Tes changements sont effacés. « Annuler » les fait revenir.');
    }
  },

  saisie(el) {
    if (el.dataset.texte) return this.ecrireTexte(el.dataset.texte, el.value);
    if (el.dataset.prop) {
      this.regler({ [el.dataset.prop]: el.value });
      this.boite.querySelector('h2').textContent = this.perso().nom;
    }
    if (el.id === 'ed-taille') {
      this.regler({ taille: el.value / 100 });
      this.boite.querySelector('#ed-taille-val').textContent = el.value + ' %';
    }
  },

  esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },

  statut(t, erreur) {
    const s = this.barre.querySelector('#ed-statut');
    s.textContent = t;
    s.classList.toggle('erreur', !!erreur);
  },

  message(t) { G.ui.toast(t, 'quest'); },

  panneau() {
    if (this.vue === 'scene') this.boite.innerHTML = this.perso() ? this.htmlPerso() : this.htmlScene();
    if (this.vue === 'histoire') this.boite.innerHTML = this.htmlHistoire();
    this.boite.querySelectorAll('textarea').forEach((t) => { t.rows = Math.max(2, Math.ceil(t.value.length / 36) + (t.value.match(/\n/g) || []).length); });
    this.boite.scrollTop = 0;
  },

  htmlScene() {
    const s = G.world.mapId;
    const partis = G.reglages.base.pnj[s].filter((p) => !this.perso(s + '.' + p.id));
    return `<h2>${this.esc(G.MAPS[s].nom)}</h2>
      <p>Fais glisser un personnage pour le déplacer, ou clique dessus pour changer le reste.</p>
      <div class="ed-liste">${G.MAPS[s].pnj.map((p) => `<button data-ed="choisir" data-val="${s}.${p.id}"><img src="${G.src('sprites', p.sprite)}" alt=""><span>${this.esc(p.nom)}<small>${this.esc(p.role)}</small></span></button>`).join('')}</div>
      ${partis.length ? `<h3>Supprimés de cette scène</h3>${partis.map((p) => `<div class="ed-ligne"><span>${this.esc(p.nom)}</span><button data-ed="remettre" data-val="${s}.${p.id}">Remettre</button></div>`).join('')}` : ''}`;
  },

  htmlPerso() {
    const cle = this.choisi, p = this.perso(), o = this.origine(), taille = Math.round((p.taille || 1) * 100);
    const reglage = this.r.persos[cle] || {}, portrait = reglage.portrait || p.sprite;
    const garde = G.reglages.indispensables.has(cle);
    const modifie = o && (this.r.persos[cle] || p.dialogues.some((d) => Object.keys(this.r.textes).some((k) => k.startsWith(d.cle + '.'))));
    return `<button class="ed-retour" data-ed="choisir">Tous les personnages</button>
      <h2>${this.esc(p.nom)}</h2>
      <div class="ed-ligne">
        <button data-ed="retourner">Retourner</button>
        <button data-ed="supprimer" class="danger" ${garde ? 'disabled' : ''}>Supprimer</button>
      </div>
      ${garde ? "<p class=\"ed-note\">Ce personnage fait avancer l'histoire : il ne peut pas être supprimé, mais tout le reste peut changer.</p>" : ''}
      <label class="ed-champ"><span>Taille <b id="ed-taille-val">${taille} %</b></span><input type="range" id="ed-taille" min="40" max="220" value="${taille}"></label>
      <div class="ed-images">
        <button data-ed="image-scene"><img src="${G.src('sprites', p.sprite)}" alt="">Image dans la scène</button>
        <button data-ed="image-portrait"><img src="${G.src('portraits', portrait)}" alt="">Image dans les dialogues</button>
      </div>
      <label class="ed-champ"><span>Nom</span><input data-prop="nom" value="${this.esc(p.nom)}"></label>
      <label class="ed-champ"><span>Rôle</span><input data-prop="role" value="${this.esc(p.role)}"></label>
      <h3>Ce qu'il ou elle dit</h3>
      <p class="ed-note">Une ligne vide crée une page de plus. Un texte vidé n'est pas affiché.</p>
      ${o ? [...p.dialogues].reverse().map((d) => this.htmlDialogue(d.cle, this.quand(d.si, p.dialogues.length), cle)).join('')
    : `<label class="ed-champ"><span>Texte</span><textarea data-prop="texte">${this.esc(reglage.texte)}</textarea></label>${this.boutonVoir(cle)}`}
      ${modifie ? `<button data-ed="remettre" data-val="${cle}">Remettre ce personnage comme avant</button>` : ''}`;
  },

  // "si" en français : à quel moment ce dialogue est utilisé
  quand(si, nb) {
    if (!si) return nb > 1 ? 'Au départ' : 'Dialogue';
    return 'Quand ' + si.map((c) => {
      const non = c[0] === '!', [type, val] = c.replace('!', '').split(':');
      if (type === 'objets') return `les ${val} éléments sont trouvés`;
      const t = G.TEXTES[val], e = t && t[3][0];
      const extrait = e ? (e.quiz || e).slice(0, 34) + '…' : val;
      return `${t ? t[0] : ''} ${non ? "n'a pas encore dit" : 'a déjà dit'} « ${extrait} »`;
    }).join(' et ');
  },

  boutonVoir(cle, i, texte = 'Voir dans le jeu') { return `<button data-ed="voir" data-val="${cle}" data-etape="${i || 0}">${texte}</button>`; },

  htmlDialogue(cle, titre, perso) {
    const autres = Object.entries(G.reglages.base.pnj).flatMap(([s, l]) => l.filter((p) => s + '.' + p.id !== perso && p.dialogues.some((d) => d.cle === cle)).map((p) => p.nom));
    return `<section class="ed-dialogue"><h4>${this.esc(titre)}</h4>
      ${autres.length && perso ? `<p class="ed-note">Ce dialogue sert aussi pour ${this.esc(autres.join(', '))}.</p>` : ''}
      ${G.TEXTES[cle][3].map((e, i) => this.htmlEtape(cle, i, e)).join('')}
      ${this.boutonVoir(cle)}</section>`;
  },

  htmlEtape(cle, i, e) {
    const c = `${cle}.${i}`;
    if (typeof e === 'string') return this.champ(c, 'Réplique');
    if (e.quiz) {
      return `<div class="ed-quiz">${this.champ(c + '.quiz', 'Question')}
        ${e.choix.map((x, j) => `<fieldset><legend>${['Mauvaise réponse', 'Bonne réponse', 'Réponse qui arrête le dialogue'][x[1]]}</legend>
          ${this.champ(`${c}.choix.${j}.0`, 'Réponse')}${this.champ(`${c}.choix.${j}.2`, 'Réaction du personnage')}
          ${this.image(`${c}.choix.${j}.3`, 'objets', x[3], x[3] ? "Changer l'image" : 'Ajouter une image')}</fieldset>`).join('')}
        ${this.boutonVoir(cle, i, 'Voir la question')}</div>`;
    }
    if (e.gain) return this.image(`OBJETS.${e.gain}.image`, 'objets', G.OBJETS[e.gain][3] || e.gain, `Élément gagné : ${this.esc(G.OBJETS[e.gain][0])}`);
    if (e.donne) return this.champ(c + '.donne', 'Objet reçu (« Tu reçois … ! »)') + (e.image ? this.image(c + '.image', 'objets', e.image, "Changer l'image") : '');
    if (e.fin) return this.champ(c + '.fin', 'Message de fin');
    if (e.aller) return this.champ(c + '.message', 'Message après le changement de scène');
    if (e.paye) return `<p class="ed-note">La joueuse donne ${e.paye} pièce${e.paye > 1 ? 's' : ''} d'or.</p>`;
    return '';
  },

  champ(chemin, nom) {
    this.repere = this.repere || Object.fromEntries(Object.entries(G.REPERES).map(([k, v]) => [v, k]));
    const rep = this.repere[chemin];
    return `<label class="ed-champ"><span>${nom}${rep ? ` <em title="Repère du document Textes du jeu">${rep}</em>` : ''}</span><textarea data-texte="${chemin}">${this.esc(G.reglages.lire(G, chemin))}</textarea></label>`;
  },

  image(chemin, dossier, nom, texte) {
    return `<button class="ed-image" data-ed="image-texte" data-val="${chemin}" data-dossier="${dossier}">${nom ? `<img src="${G.src(dossier, nom)}" alt="">` : ''}<span>${texte}</span></button>`;
  },

  // Les textes qui ne sont pas dits par un personnage de la cité
  htmlHistoire() {
    const dits = new Set(Object.values(G.reglages.base.pnj).flat().flatMap((p) => p.dialogues.map((d) => d.cle)));
    const seuls = Object.keys(G.reglages.base.TEXTES).filter((c) => !dits.has(c));
    return `<button class="ed-retour" data-ed="choisir">Tous les personnages</button><h2>Textes de l'histoire</h2>
      ${seuls.map((c) => this.image(c + '.portrait', 'portraits', G.TEXTES[c][2], "Changer l'image") + this.htmlDialogue(c, c === 'intro' ? 'Introduction' : G.TEXTES[c][0])).join('')}
      <h3>Quêtes affichées en haut de l'écran</h3>${G.BUTS.map((b, i) => this.champ('BUTS.' + i, 'Quête ' + (i + 1))).join('')}
      <h3>Les éléments du carnet</h3>${Object.keys(G.OBJETS).map((id) => `<section class="ed-dialogue">${this.champ(`OBJETS.${id}.nom`, 'Nom')}${this.champ('OBJETS.' + id, 'Fiche')}${this.image(`OBJETS.${id}.image`, 'objets', G.OBJETS[id][3] || id, "Changer l'image")}</section>`).join('')}`;
  },

  // ----- Choisir une image -----
  listeImages(dossier) {
    const b = G.reglages.base;
    const jeu = dossier === 'objets'
      ? [...Object.keys(b.OBJETS), 'robe']
      : [...Object.values(b.pnj).flat().map((p) => p.sprite), ...Object.values(b.TEXTES).map((t) => t[2])];
    const type = dossier === 'objets' ? 'objet-' : 'perso-';
    return [...new Set([...Object.keys(this.r.images).filter((n) => n.startsWith(type)), ...jeu])];
  },

  choisirImage(dossier, actuelle, suite, vide) {
    if (this.vue !== 'images') { this.avant = this.vue; this.defile = this.boite.scrollTop; }
    this.vue = 'images';
    this.suite = (n) => { this.vue = this.avant; suite(n); };
    this.dossier = dossier;
    this.boite.innerHTML = `<button class="ed-retour" data-ed="retour">Retour</button><h2>Choisis une image</h2>
      <label class="ed-fichier">Utiliser une image de mon ordinateur<input type="file" accept="image/png,image/webp,image/jpeg"></label>
      ${dossier === 'objets' ? '' : '<p class="ed-note">Pour un personnage, prends une image à fond transparent, de la tête aux pieds, tournée vers la droite.</p>'}
      <div class="ed-galerie ${dossier}">${vide && actuelle ? '<button data-ed="prendre" data-val="">Aucune image</button>' : ''}
      ${this.listeImages(dossier).map((n) => `<button data-ed="prendre" data-val="${n}" class="${n === actuelle ? 'actuelle' : ''}" aria-label="${n.replace(/[-_]/g, ' ')}"><img loading="lazy" src="${G.src(dossier === 'portraits' ? 'sprites' : dossier, n)}" alt=""></button>`).join('')}</div>`;
    this.boite.scrollTop = 0;
  },

  async fichier(input) {
    const f = input.files[0];
    if (!f) return;
    const suite = this.suite, objet = this.dossier === 'objets';
    let img;
    try { img = await createImageBitmap(f); } catch (e) { return this.message("Cette image n'a pas pu être lue. Essaie un fichier PNG, JPG ou WebP."); }
    const { src, transparent } = this.reduire(img, objet);
    const nom = (objet ? 'objet-' : 'perso-') + Date.now().toString(36);
    this.modifier('image:' + nom, (r) => { r.images[nom] = src; });
    await this.chargerSprite(nom);
    suite(nom);
    if (!objet && !transparent) this.message("Le fond de cette image n'est pas transparent : on verra un rectangle autour du personnage.");
  },

  // Enlève les bords transparents (les pieds doivent toucher le bas) et allège l'image
  reduire(img, objet) {
    const max = objet ? 420 : 700;
    const c = document.createElement('canvas'), ctx = c.getContext('2d', { willReadFrequently: true });
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const w = c.width = Math.round(img.width * k), h = c.height = Math.round(img.height * k);
    ctx.drawImage(img, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1, vides = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (px[(y * w + x) * 4 + 3] < 20) { vides++; continue; }
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    if (objet || x1 < 0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
    const lw = x1 - x0 + 1, lh = y1 - y0 + 1;
    let src;
    for (let t = Math.min(1, max / Math.max(lw, lh)); ; t *= 0.8) {
      const d = document.createElement('canvas');
      d.width = Math.max(1, Math.round(lw * t));
      d.height = Math.max(1, Math.round(lh * t));
      const dx = d.getContext('2d');
      dx.imageSmoothingQuality = 'high';
      dx.drawImage(c, x0, y0, lw, lh, 0, 0, d.width, d.height);
      src = d.toDataURL('image/webp', 0.85);
      if (src.length < 350000) break;
    }
    return { src, transparent: vides > w * h * 0.03 };
  },

  // ----- Enregistrer -----
  // Seulement les images encore utilisées
  aEnvoyer() {
    const r = G.reglages.copie(this.r), { images, ...reste } = r, texte = JSON.stringify(reste);
    for (const n in images) if (!texte.includes(`"${n}"`)) delete images[n];
    return r;
  },

  // Dans Claude, la page a sa propre base de données : Claude y lit les réglages
  async connecter() {
    if (!window.claude || !window.claude.use) return;
    try {
      this.db = await window.claude.use('db');
      if (!this.db) return;
      const s = await this.db.doc('reglages/courant').get();
      const d = s.exists && s.data();
      if (!d || this.touche || !(d.date > (this.date || 0))) return;
      // Réglages plus récents, enregistrés depuis un autre appareil
      const r = JSON.parse(d.json);
      for (const n of d.images || []) {
        const i = await this.db.doc('images/' + n).get();
        if (i.exists) r.images[n] = i.data().src;
      }
      if (this.touche) return;
      this.r = G.reglages.copie(r);
      this.actualiser();
      if (!this.essai) this.panneau();
      this.chargerImages();
      this.statut('Derniers réglages retrouvés');
    } catch (e) { console.warn('Base de données indisponible', e); }
  },

  async enregistrer() {
    this.choisi = null;
    this.vue = 'enregistrer';
    this.htmlEnregistrer(this.db ? 'Enregistrement…' : '');
    if (!this.db) return;
    try {
      const r = this.aEnvoyer(), { images, ...reste } = r;
      this.envoyees = this.envoyees || {};
      for (const n in images) {
        if (this.envoyees[n]) continue;
        await this.db.doc('images/' + n).set({ src: images[n] });
        this.envoyees[n] = true;
      }
      await this.db.doc('reglages/courant').set({ date: Date.now(), json: JSON.stringify({ ...reste, images: {} }), images: Object.keys(images) });
      this.statut('Enregistré');
      if (this.vue === 'enregistrer') this.htmlEnregistrer("C'est enregistré. Écris « applique mes réglages » à Claude, et il les mettra dans le jeu pour tout le monde.");
    } catch (e) {
      console.warn(e);
      this.statut("L'enregistrement a échoué", true);
      if (this.vue === 'enregistrer') this.htmlEnregistrer("L'enregistrement n'a pas marché. Copie tes réglages avec le bouton ci-dessous et colle-les à Claude.");
    }
  },

  htmlEnregistrer(info) {
    const r = this.aEnvoyer(), n = Object.keys(r.persos).length, t = Object.keys(r.textes).length, i = Object.keys(r.images).length;
    const pl = (x, s, p) => `${x} ${x > 1 ? p : s}`;
    this.boite.innerHTML = `<button class="ed-retour" data-ed="choisir">Tous les personnages</button><h2>Enregistrer</h2>
      <p>${[pl(n, 'personnage changé', 'personnages changés'), pl(t, 'texte changé', 'textes changés'), pl(i, 'image ajoutée', 'images ajoutées')].join(', ')}.</p>
      ${info ? `<p class="ed-info" role="status">${this.esc(info)}</p>` : '<p>Copie tes réglages, puis colle-les à Claude dans la conversation : il les mettra dans le jeu pour tout le monde.</p>'}
      ${i && !this.db ? '<p class="ed-note">Avec des images ajoutées, le texte est très long : télécharge plutôt le fichier et joins-le à ton message.</p>' : ''}
      <button data-ed="copier" class="${this.db ? '' : 'fort'}">Copier mes réglages</button>
      ${window.claude ? '' : '<button data-ed="telecharger">Télécharger le fichier</button>'}
      <textarea id="ed-export" class="hidden" readonly rows="8" aria-label="Mes réglages"></textarea>
      <h3>Repartir de zéro</h3>
      <button data-ed="effacer" class="danger">Effacer tous mes changements</button>`;
    this.boite.scrollTop = 0;
  },

  async copier() {
    const t = JSON.stringify(this.aEnvoyer());
    try {
      await navigator.clipboard.writeText(t);
      this.message('Réglages copiés. Colle-les dans la conversation avec Claude.');
    } catch (e) {
      const z = this.boite.querySelector('#ed-export');
      z.value = t;
      z.classList.remove('hidden');
      z.focus();
      z.select();
      this.message('Copie le texte sélectionné avec Ctrl + C.');
    }
  },

  telecharger() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(this.aEnvoyer())], { type: 'application/json' }));
    a.download = 'reglages-village.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
};
