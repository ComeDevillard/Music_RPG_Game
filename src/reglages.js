// ============================================================
//  Applique les réglages du mode édition (data/reglages.js)
//  par-dessus les scènes et les textes d'origine.
// ============================================================
window.G = window.G || {};

G.reglages = {
  origine: null, // copie des données avant tout réglage (texte JSON)
  base: null,    // la même, lisible
  images: {},
  depot: G.REGLAGES, // les réglages écrits dans data/reglages.js
  version: null,     // numéro de la publication chargée

  // ----- Ce que les professeurs publient depuis l'atelier (voir supabase/) -----
  // Cette clé est publique : elle permet seulement de lire la dernière publication.
  SERVICE: 'https://zzqzyvenvjnnxydtizim.supabase.co',
  CLE: 'sb_publishable_Oa8sVBC6mahcckAMdFMXRw_MJTb-yKc',
  COPIE: 'village-melodies-reglages',
  media: /^https:\/\/zzqzyvenvjnnxydtizim\.supabase\.co\/storage\/v1\/object\/public\/medias\/[0-9a-f]{40}\.(webp|png|jpg|mp3|wav)$/,

  // Avant de commencer : la dernière publication, ou à défaut la copie gardée
  // dans ce navigateur, ou à défaut data/reglages.js. Le jeu démarre toujours.
  async charger() {
    if (window.claude) return; // l'atelier privé n'a pas accès au service
    let p = null;
    try {
      p = await this.derniere();
      try { localStorage.setItem(this.COPIE, JSON.stringify(p)); } catch (e) { /* pas de copie */ }
    } catch (e) {
      console.warn('Réglages publiés indisponibles', e);
      try { p = JSON.parse(localStorage.getItem(this.COPIE)); } catch (e2) { /* pas de copie */ }
    }
    try {
      this.recevoir(p);
      this.appliquer(G.REGLAGES);
    } catch (e) {
      console.error('Réglages publiés illisibles', e);
      this.recevoir(null);
      this.appliquer(G.REGLAGES);
    }
  },

  // { id, reglages }, ou null si rien n'a encore été publié
  async derniere() {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 5000);
    try {
      const x = await fetch(this.SERVICE + '/rest/v1/rpc/derniere_publication', { headers: { apikey: this.CLE }, cache: 'no-store', signal: stop.signal });
      if (!x.ok) throw new Error('Réponse ' + x.status);
      return await x.json();
    } finally { clearTimeout(t); }
  },

  // Une publication garde les réglages du dépôt de ce moment-là : ce qui a été
  // corrigé depuis dans data/reglages.js s'ajoute donc à elle.
  recevoir(p) {
    G.REGLAGES = p ? this.fusionner(p.reglages.depot, p.reglages, this.depot).r : this.copie(this.depot);
    this.version = p ? p.id : null;
  },

  vide() { return { format: 1, persos: {}, textes: {}, images: {}, sons: {} }; },

  // Copie d'un réglage (les images, très longues, ne sont pas recopiées)
  copie(r) {
    const c = this.vide();
    for (const k in (r && r.persos) || {}) c.persos[k] = { ...r.persos[k] };
    for (const k in (r && r.sons) || {}) c.sons[k] = { ...r.sons[k] };
    Object.assign(c.textes, r && r.textes);
    Object.assign(c.images, r && r.images);
    return c;
  },

  // Réunit des changements faits à partir de « avant » avec le jeu actuel :
  // ce qui a été changé gagne, tout le reste suit le jeu actuel.
  // conflits : ce qui a aussi changé dans le jeu entre-temps.
  fusionner(avant, changes, actuel) {
    const r = this.copie(actuel), a = this.copie(avant), b = this.copie(changes), conflits = [];
    const pareil = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    const reunir = (res, x, y, chemin) => {
      for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
        if (pareil(x[k], y[k]) || pareil(res[k], y[k])) continue;
        if (!pareil(res[k], x[k])) conflits.push(chemin + k);
        if (y[k] === undefined) delete res[k]; else res[k] = y[k];
      }
    };
    for (const t of ['persos', 'sons']) {
      for (const k of new Set([...Object.keys(a[t]), ...Object.keys(b[t])])) {
        // un personnage (ou un son) ajouté puis supprimé disparaît en entier, les autres se comparent réglage par réglage
        if (!b[t][k] && a[t][k] && a[t][k].ajoute) { delete r[t][k]; continue; }
        const p = r[t][k] || (r[t][k] = {});
        reunir(p, a[t][k] || {}, b[t][k] || {}, (t === 'sons' ? 'son ' : '') + k + '.');
        if (!Object.keys(p).length) delete r[t][k];
      }
    }
    reunir(r.textes, a.textes, b.textes, '');
    reunir(r.images, a.images, b.images, 'image ');
    return { r, conflits };
  },

  appliquer(r) {
    if (!this.origine) {
      const pnj = {}, MUSIQUES = {};
      for (const id in G.MAPS) { pnj[id] = G.MAPS[id].pnj; MUSIQUES[id] = G.MAPS[id].musique.son || ''; }
      this.origine = JSON.stringify({ pnj, TEXTES: G.TEXTES, OBJETS: G.OBJETS, BUTS: G.BUTS, SONS: G.SONS, MUSIQUES });
      this.base = JSON.parse(this.origine);
      this.indispensables = this.trouverIndispensables();
    }
    const d = JSON.parse(this.origine);
    this.images = r.images || {};

    for (const cle in r.persos || {}) {
      const p = r.persos[cle], [scene, id] = cle.split('.');
      const liste = d.pnj[scene];
      if (!liste) { console.warn('Réglage ignoré, scène inconnue :', cle); continue; }
      if (p.ajoute) {
        liste.push({ ...p, id, dialogues: p.texte && p.texte.trim() ? [{ cle }] : [] });
        d.TEXTES[cle] = [p.nom, p.role, p.portrait || p.sprite, [p.texte || ''], p.son || ''];
        continue;
      }
      const i = liste.findIndex((x) => x.id === id);
      if (i < 0) { console.warn('Réglage ignoré, personnage inconnu :', cle); continue; }
      if (p.supprime && !this.indispensables.has(cle)) { liste.splice(i, 1); continue; }
      const n = liste[i], avant = { ...n };
      for (const k of ['x', 'y', 'flip', 'taille', 'sprite', 'nom', 'role']) if (p[k] !== undefined) n[k] = p[k];
      // Le nom, le rôle et le portrait suivent dans ses dialogues
      for (const { cle: c } of n.dialogues) {
        const t = d.TEXTES[c], o = this.base.TEXTES[c];
        if (o[0] === avant.nom) {
          if (p.nom !== undefined) t[0] = p.nom;
          if (p.role !== undefined) t[1] = p.role;
        }
        if (o[2] === avant.sprite) t[2] = p.portrait || n.sprite;
      }
    }

    // Un son ajouté, ou un son du jeu dont on change le fichier ou le volume
    for (const id in r.sons || {}) {
      const s = { ...d.SONS[id], ...r.sons[id] };
      if (/^(assets\/(sounds|music)\/[\w./-]+|local:\w+)$/.test(s.fichier || '') || this.media.test(s.fichier)) d.SONS[id] = s;
      else console.warn('Réglage ignoré, son inconnu :', id);
    }

    for (const chemin in r.textes || {}) {
      const choix = this.choixDe(d, chemin);
      if (choix) { // la bonne réponse change de place (2 = réponse qui arrête le dialogue)
        const j = +r.textes[chemin];
        if (choix[j] && choix[j][1] !== 2) choix.forEach((c, i) => { if (c[1] !== 2) c[1] = i === j ? 1 : 0; });
        continue;
      }
      const [o, k] = this.trouver(d, chemin);
      if (o) o[k] = r.textes[chemin];
      else console.warn('Réglage ignoré, texte inconnu :', chemin);
    }

    for (const id in d.pnj) { G.MAPS[id].pnj = d.pnj[id]; G.MAPS[id].musique.son = d.MUSIQUES[id]; }
    G.TEXTES = d.TEXTES;
    G.OBJETS = d.OBJETS;
    G.BUTS = d.BUTS;
    G.SONS = d.SONS;
    G.MUSIQUES = d.MUSIQUES;
  },

  // "renaud.1.choix.0.2" -> [objet, clé] à lire ou à changer dans les données d
  trouver(d, chemin) {
    const [a, b, ...suite] = chemin.split('.');
    if (a === 'OBJETS') {
      const k = suite.length ? { nom: 0, image: 3 }[suite[0]] : 2;
      return d.OBJETS[b] && k !== undefined ? [d.OBJETS[b], k] : [];
    }
    if (a === 'BUTS') return d.BUTS[b] ? [d.BUTS[b], 'texte'] : [];
    if (a === 'MUSIQUES') return b in d.MUSIQUES ? [d.MUSIQUES, b] : []; // musique d'une scène
    const t = d.TEXTES[a];
    if (!t) return [];
    if (b === 'portrait') return [t, 2];
    if (b === 'son') return [t, 4]; // joué à l'ouverture du dialogue
    let o = t[3], k = b;
    for (const s of suite) {
      o = o[k];
      k = s;
      if (!o || typeof o !== 'object') return [];
    }
    return k in o || k === 'image' || k === '3' || (k === 'son' && o.quiz) ? [o, k] : [];
  },

  // "renaud.1.juste" : le numéro de la bonne réponse, en texte ("0", "1"…)
  choixDe(d, chemin) {
    const m = chemin.match(/^([\w-]+)\.(\d+)\.juste$/), t = m && d.TEXTES[m[1]], e = t && t[3][m[2]];
    return (e && e.choix) || null;
  },

  lire(d, chemin) {
    const choix = this.choixDe(d, chemin);
    if (choix) return String(choix.findIndex((c) => c[1] === 1));
    const [o, k] = this.trouver(d, chemin);
    return (o && o[k]) || '';
  },

  // Les personnages dont l'histoire a besoin : ils donnent un élément,
  // ouvrent une porte ou font avancer une quête. On ne peut pas les supprimer.
  trouverIndispensables() {
    const drapeaux = new Set(), ids = new Set();
    const note = (si) => (si || []).forEach((c) => { const m = c.match(/^!?flag:(.+)/); if (m) drapeaux.add(m[1]); });
    G.BUTS.forEach((b) => note(b.si));
    for (const s in G.MAPS) {
      for (const e of G.MAPS[s].sorties) {
        note(e.si);
        if (e.scene) note(e.scene.si);
        if (e.gardien) ids.add(s + '.' + e.gardien);
      }
    }
    for (let avant = -1; avant !== ids.size + drapeaux.size;) {
      avant = ids.size + drapeaux.size;
      for (const s in G.MAPS) {
        for (const p of G.MAPS[s].pnj) {
          const utile = ids.has(s + '.' + p.id)
            || p.dialogues.some((x) => drapeaux.has(x.cle) || G.TEXTES[x.cle][3].some((e) => e.gain));
          if (!utile) continue;
          ids.add(s + '.' + p.id);
          p.dialogues.forEach((x) => note(x.si));
        }
      }
    }
    return ids;
  },

  // Une ligne vide dans une réplique = une page de plus dans le dialogue.
  // Une réplique vidée disparaît.
  pages(etapes) {
    return etapes.flatMap((e) => (typeof e === 'string' ? e.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean) : [e]));
  },
};

// Adresse d'une image : une image ajoutée dans le mode édition, ou un fichier du jeu
G.src = (dossier, nom) => {
  const perso = G.reglages.images[nom];
  return /^(data:image\/(webp|png|jpeg);base64,[\w+/=]+|assets\/[\w./-]+)$/.test(perso || '') || G.reglages.media.test(perso)
    ? perso
    : `assets/${dossier}/${encodeURIComponent(nom)}.${dossier === 'sprites' ? 'png' : 'webp'}`;
};

G.reglages.appliquer(G.REGLAGES);
