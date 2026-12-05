// ============================================================
//  Gestion des missions, des "drapeaux" (flags) et de la sauvegarde
// ============================================================
window.G = window.G || {};

G.state = {
  quests: {},   // { idMission: { statut: 'active' | 'finie', faits: { idObjectif: true } } }
  flags: {},    // { nomDuFlag: true }
  visited: {},  // zones déjà visitées
  map: null,
  x: 0,
  y: 0,
};

G.quests = {
  SAVE_KEY: 'village-melodies-sauvegarde',

  newGame() {
    G.state.quests = {};
    G.state.flags = {};
    G.state.visited = {};
    G.state.map = 'allee';
    G.state.x = G.MAPS.allee.depart[0];
    G.state.y = G.MAPS.allee.depart[1];
    for (const id of G.START_QUESTS) this.start(id, true);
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

  isActive(id) { return G.state.quests[id] && G.state.quests[id].statut === 'active'; },
  isFinished(id) { return G.state.quests[id] && G.state.quests[id].statut === 'finie'; },
  isObjectiveDone(q, o) { return !!(G.state.quests[q] && G.state.quests[q].faits[o]); },

  start(id, silent) {
    if (!G.QUESTS[id] || G.state.quests[id]) return;
    G.state.quests[id] = { statut: 'active', faits: {} };
    if (!silent) {
      G.ui.toast('📜 Nouvelle mission : ' + G.QUESTS[id].titre, 'quest');
      G.ui.setMissionBadge(true);
    }
    // les zones déjà visitées comptent tout de suite
    for (const o of G.QUESTS[id].objectifs) {
      if (o.visite && G.state.visited[o.visite]) G.state.quests[id].faits[o.id] = true;
    }
    this.checkFinished(id);
  },

  completeObjective(q, o) {
    const st = G.state.quests[q];
    if (!st || st.statut !== 'active' || st.faits[o]) return;
    st.faits[o] = true;
    const obj = G.QUESTS[q].objectifs.find((x) => x.id === o);
    if (obj) G.ui.toast('✔ ' + obj.texte);
    this.checkFinished(q);
  },

  checkFinished(q) {
    const st = G.state.quests[q];
    if (!st || st.statut !== 'active') return;
    if (G.QUESTS[q].objectifs.every((o) => st.faits[o.id])) {
      st.statut = 'finie';
      G.ui.toast('🏆 Mission terminée : ' + G.QUESTS[q].titre + ' — ' + G.QUESTS[q].fin, 'quest');
    }
  },

  // Appelé à chaque entrée dans une zone
  visit(mapId) {
    G.state.visited[mapId] = true;
    for (const q in G.state.quests) {
      if (!this.isActive(q)) continue;
      for (const o of G.QUESTS[q].objectifs) {
        if (o.visite === mapId) this.completeObjective(q, o.id);
      }
    }
  },

  // Vérifie une liste de conditions (toutes doivent être vraies)
  //   "flag:nom"            -> le drapeau est posé
  //   "active:mission"      -> la mission est en cours
  //   "finie:mission"       -> la mission est terminée
  //   "objectif:mission.id" -> l'objectif est validé
  //   un "!" devant inverse la condition
  check(conds) {
    if (!conds) return true;
    return conds.every((c) => {
      let neg = false;
      if (c[0] === '!') { neg = true; c = c.slice(1); }
      const [type, val] = c.split(':');
      let ok = false;
      if (type === 'flag') ok = !!G.state.flags[val];
      else if (type === 'active') ok = this.isActive(val);
      else if (type === 'finie') ok = this.isFinished(val);
      else if (type === 'objectif') { const [q, o] = val.split('.'); ok = this.isObjectiveDone(q, o); }
      else console.warn('Condition inconnue :', c);
      return neg ? !ok : ok;
    });
  },

  // Applique les effets d'un dialogue
  //   "flag:nom"            -> pose un drapeau
  //   "commencer:mission"   -> démarre une mission
  //   "objectif:mission.id" -> valide un objectif
  apply(effects) {
    if (!effects) return;
    for (const e of effects) {
      const [type, val] = e.split(':');
      if (type === 'flag') G.state.flags[val] = true;
      else if (type === 'commencer') this.start(val);
      else if (type === 'objectif') { const [q, o] = val.split('.'); this.completeObjective(q, o); }
      else console.warn('Effet inconnu :', e);
    }
    this.save();
  },

  // Le dialogue à utiliser : le premier dont les conditions sont vraies
  pickDialogue(npc) {
    return npc.dialogues.find((d) => this.check(d.si)) || null;
  },

  // Un PNJ a-t-il quelque chose d'important à dire ? (affiche un "!")
  hasNews(npc) {
    const d = this.pickDialogue(npc);
    return !!(d && d.effets && d.effets.some((e) => e.startsWith('commencer') || e.startsWith('objectif')));
  },
};
