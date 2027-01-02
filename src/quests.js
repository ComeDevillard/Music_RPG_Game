// ============================================================
//  L'avancée dans l'histoire et la sauvegarde
// ============================================================
window.G = window.G || {};

G.state = {
  flags: {},    // { cleDuDialogue: true } : les dialogues terminés
  objets: [],   // éléments récoltés (voir G.OBJETS dans data/textes.js)
  or: 0,
  visited: {},  // scènes déjà visitées
  notes: {},    // questions finales : { "rapport.1": true si juste du premier coup }
  map: null,
  x: 0,
  y: 0,
};

G.quests = {
  SAVE_KEY: 'village-melodies-sauvegarde-2',

  newGame() {
    const [x, y] = G.MAPS[G.START_MAP].depart;
    Object.assign(G.state, { flags: {}, objets: [], or: G.OR_DEPART, visited: {}, notes: {}, map: G.START_MAP, x, y });
  },

  load() {
    try {
      const data = JSON.parse(localStorage.getItem(this.SAVE_KEY));
      if (data && G.MAPS[data.map]) {
        Object.assign(G.state, data);
        return true;
      }
    } catch (e) { /* sauvegarde illisible : on recommence */ }
    return false;
  },

  save() {
    try { localStorage.setItem(this.SAVE_KEY, JSON.stringify(G.state)); } catch (e) { /* stockage plein ou interdit */ }
  },

  reset() {
    localStorage.removeItem(this.SAVE_KEY);
  },

  visit(mapId) { G.state.visited[mapId] = true; },

  get total() { return Object.keys(G.OBJETS).length; },
  a(id) { return G.state.objets.includes(id); },
  gagne(id) { if (!this.a(id)) G.state.objets.push(id); this.save(); },

  // Éléments d'une scène encore à trouver (sans le poème, qui vient en dernier)
  reste(scene) {
    return Object.keys(G.OBJETS).filter((id) => G.OBJETS[id][1] === scene && id !== 'poeme' && !this.a(id)).length;
  },

  // Vérifie une liste de conditions (toutes doivent être vraies)
  //   "flag:nom"      -> le dialogue "nom" est terminé
  //   "objets:11"     -> au moins 11 éléments récoltés
  //   "scene:marche"  -> plus rien à récolter dans cette scène
  //   "visite:scene"  -> la scène a déjà été visitée
  //   "lieu:scene"    -> on est dans cette scène
  //   un "!" devant inverse la condition
  check(conds) {
    if (!conds) return true;
    return conds.every((c) => {
      const neg = c[0] === '!';
      const [type, val] = (neg ? c.slice(1) : c).split(':');
      let ok = false;
      if (type === 'flag') ok = !!G.state.flags[val];
      else if (type === 'objets') ok = G.state.objets.length >= +val;
      else if (type === 'scene') ok = this.reste(val) === 0;
      else if (type === 'visite') ok = !!G.state.visited[val];
      else if (type === 'lieu') ok = G.state.map === val;
      else console.warn('Condition inconnue :', c);
      return neg ? !ok : ok;
    });
  },

  // La quête en cours : { texte, lieu }
  but() {
    const b = [...G.BUTS.filter((x) => x.avant), ...G.BUTS.filter((x) => !x.avant)].find((x) => this.check(x.si));
    const n = b.reste ? this.reste(b.reste) : 0;
    return { texte: b.texte + (n ? ` (encore ${n})` : ''), lieu: b.lieu };
  },

  // Le dialogue à utiliser : le premier dont les conditions sont vraies
  pickDialogue(npc) {
    return npc.dialogues.find((d) => this.check(d.si)) || null;
  },

  // Ce personnage a-t-il encore quelque chose d'important à dire ?
  hasNews(npc) {
    const d = this.pickDialogue(npc);
    return !!(d && d.quete && !G.state.flags[d.cle]);
  },
};
