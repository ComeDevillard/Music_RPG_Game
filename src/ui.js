// ============================================================
//  L'interface : messages, dialogues, fenêtres (carnet,
//  carte, paramètres)
// ============================================================
window.G = window.G || {};

G.settings = {
  volume: 0.7,
  muted: false,
  showZones: false, // "mode créateur" : affiche les zones et les coordonnées
};

G.ui = {
  SETTINGS_KEY: 'village-melodies-parametres',
  dialogState: null,
  panelOpen: null,

  $(id) { return document.getElementById(id); },

  init() {
    try { Object.assign(G.settings, JSON.parse(localStorage.getItem(this.SETTINGS_KEY)) || {}); } catch (e) { /* rien */ }

    this.$('btn-carnet').onclick = () => this.toggle('carnet');
    this.$('btn-map').onclick = () => this.toggle('map');
    this.$('btn-settings').onclick = () => this.toggle('settings');
    this.$('panel-close').onclick = () => this.closePanel();
    this.$('panel-backdrop').addEventListener('pointerdown', (e) => {
      if (e.target.id === 'panel-backdrop') this.closePanel();
    });
    this.$('dialog-close').onclick = () => this.closeDialog();
    this.$('dialog-body').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !this.dialogState) return;
      if (b.dataset.reponse) this.answer(+b.dataset.reponse);
      else if (b.dataset.action === 'suivant') this.nextStep();
      else if (b.dataset.action === 'encore') { this.showStep(); this.jouerSon(this.step.son); }
      else if (b.dataset.action === 'quitter') this.closeDialog();
      else if (b.dataset.action === 'son') { if (G.audio.extrait) G.audio.stopExtrait(); else G.audio.jouerExtrait(this.sonActuel); }
    });
    this.$('panel-content').addEventListener('click', (e) => {
      const b = e.target.closest('[data-objet]');
      if (b) { this.renderCarnet(b.dataset.objet); this.$('panel').scrollTop = 0; }
    });
    G.audio.surExtrait = () => this.majEcoute();
    this.$('btn-vertical').onclick = () => this.$('paysage').remove();
  },

  saveSettings() {
    localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(G.settings));
  },

  // Le jeu est-il "en pause" (fenêtre ou dialogue ouvert) ?
  get busy() { return !!(this.dialogState || this.panelOpen); },

  // ----- Raccourcis clavier -----
  onKey(code, e) {
    if (this.dialogState) {
      if (code === 'Escape') { if (this.canQuit) this.closeDialog(); return; }
      // Si un bouton est sélectionné, le navigateur s'en occupe déjà
      if ((code === 'Space' || code === 'Enter' || code === 'KeyE') && !(e.target.tagName === 'BUTTON' && code !== 'KeyE') && !e.repeat) {
        const go = this.$('dialog-body').querySelector('.go');
        if (go) { e.preventDefault(); go.click(); }
      }
      return;
    }
    if (code === 'Escape') return this.closePanel();
    if (code === 'KeyM') this.toggle('carnet');
    if (code === 'KeyC') this.toggle('map');
    if (code === 'KeyP') this.toggle('settings');
  },

  // ----- Petits messages -----
  toast(text, kind) {
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = text;
    this.$('toasts').appendChild(el);
    setTimeout(() => el.remove(), kind === 'quest' ? 4500 : 3000);
  },

  setZoneName(name, court) {
    this.$('zone-label').textContent = court || name;
    const b = this.$('zone-banner');
    b.textContent = name;
    b.classList.add('show');
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => b.classList.remove('show'), 1800);
  },

  // Quête en cours et compteur
  updateHud() {
    this.$('objectif').textContent = G.quests.but().texte;
    this.$('compteur').textContent = G.state.objets.length + ' / ' + G.quests.total;
  },

  // Charge les grands portraits et les sons de la scène avant qu'on en ait besoin
  preload(map) {
    for (const p of map.pnj) new Image().src = G.src('portraits', p.sprite);
    G.audio.precharger(map.pnj.flatMap((p) => p.dialogues.flatMap((d) => {
      const t = G.TEXTES[d.cle];
      return [t[4], ...t[3].map((e) => e.son)];
    })));
  },

  // ----- Dialogues en plein écran -----
  openDialog(npc) {
    const d = G.quests.pickDialogue(npc.data);
    if (d) this.openScene(d.cle);
  },

  // Joue un dialogue de data/textes.js
  // apercu : vu depuis le mode édition, sans effet sur la partie (commence à l'étape « debut »)
  openScene(cle, apercu, debut = 0) {
    const [nom, role, portrait, toutes, son] = G.TEXTES[cle];
    const etapes = G.reglages.pages(toutes);
    this.closePanel();
    this.dialogState = { cle, nom, role, son, etapes, i: G.reglages.pages(toutes.slice(0, debut)).length };
    if (apercu) { this.dialogState.apercu = JSON.stringify(G.state); G.state.objets = []; }
    const img = this.$('dialog-portrait').firstElementChild;
    img.src = G.src('portraits', portrait);
    img.classList.toggle('duo', portrait.startsWith('convives_')); // deux personnes sur un banc : image plus large
    this.$('dialog-fond').style.backgroundImage = `url(${G.MAPS[G.state.map].fond})`;
    // On ne peut pas esquiver l'introduction ni la colère du seigneur
    this.canQuit = !!apercu || cle !== 'intro' && cle !== 'fin' && !etapes.some((e) => e.aller);
    this.$('dialog-close').classList.toggle('hidden', !this.canQuit);
    this.$('dialog').classList.remove('hidden');
    this.jouerSon(son); // un musicien joue dès qu'on lui parle
    this.showStep();
  },

  // ----- Le son de l'instrument -----
  // Celui de la question affichée, sinon celui du personnage
  get sonActuel() { return (this.step && this.step.son) || this.dialogState.son; },

  // Sans reprendre au début s'il est déjà en train de jouer
  jouerSon(id) {
    if (id && !(G.audio.extrait && G.audio.extrait.id === id)) G.audio.jouerExtrait(id);
  },

  // Le bouton pour réécouter ou arrêter
  majEcoute() {
    const b = this.dialogState && this.$('dialog-body').querySelector('.ecouter');
    if (!b) return;
    b.innerHTML = G.audio.extrait
      ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M4 4h12v12H4z"/></svg>Arrêter le son'
      : '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M5 3l12 7-12 7z"/></svg>Réécouter';
  },

  get step() { return this.dialogState.etapes[this.dialogState.i]; },

  nextStep() { this.dialogState.i++; this.showStep(); },

  objetSrc(id) { return G.src('objets', G.OBJETS[id][3] || id); },

  bouton(texte, action) { return `<button class="go" data-action="${action}">${texte}</button>`; },

  // Écrit le contenu du parchemin. compact = plus de place pour le texte sur téléphone
  fill(html, compact) {
    const st = this.dialogState, body = this.$('dialog-body');
    // Le son continue d'une page à l'autre, tant que c'est celui de la page affichée
    const son = this.sonActuel;
    if (G.audio.extrait && G.audio.extrait.id !== son) G.audio.stopExtrait();
    this.$('dialog').classList.toggle('compact', !!compact);
    body.innerHTML = `<h2>${this.escape(st.nom)}<small>${this.escape(st.role)}</small></h2>`
      + (G.SONS[son] ? '<button class="ecouter" data-action="son"></button>' : '') + html;
    this.majEcoute();
    body.scrollTop = 0;
    const go = body.querySelector('.go');
    if (go) go.focus({ preventScroll: true });
  },

  showStep() {
    const st = this.dialogState, e = this.step, p = (t) => `<p class="dit">${this.escape(t)}</p>`;
    if (e === undefined) return this.closeDialog(true);
    if (typeof e === 'string') {
      const suite = st.etapes.slice(st.i + 1).some((x) => !x.paye && !x.aller);
      return this.fill(p(e) + this.bouton(suite ? 'Suivant' : 'Terminer', 'suivant'));
    }
    if (e.quiz) {
      if (e.son !== st.son) this.jouerSon(e.son);
      const img = e.choix.some((c) => c[3]);
      return this.fill((e.image ? `<img class="indice" src="${G.src('objets', e.image)}" alt="">` : '') + p(e.quiz)
        + `<div class="reponses ${img ? 'images' : ''}">` + this.ordre(e).map((i) => {
          const [texte, juste, , im] = e.choix[i];
          return !texte && !juste ? '' : // une mauvaise réponse vidée disparaît
            `<button data-reponse="${i}">${im ? `<img src="${G.src('objets', im)}" alt="">` : ''}<span>${this.escape(texte)}</span></button>`;
        }).join('') + '</div>', true);
    }
    if (e.gain) {
      if (G.quests.a(e.gain)) return this.nextStep(); // déjà dans le carnet
      G.quests.gagne(e.gain);
      this.updateHud();
      return this.fill(`<img class="trouvaille" src="${this.objetSrc(e.gain)}" alt=""><p class="dit"><b>${this.escape(G.OBJETS[e.gain][0])}</b> rejoint ton carnet !</p>` + this.bouton('Continuer', 'suivant'), true);
    }
    if (e.donne) {
      return this.fill((e.image ? `<img class="trouvaille" src="${G.src('objets', e.image)}" alt="">` : '') + p('Tu reçois ' + e.donne + ' !') + this.bouton('Continuer', 'suivant'), !!e.image);
    }
    if (e.fin) return this.fill(p(e.fin) + this.bilan() + this.bouton('Continuer à explorer', 'suivant'));
    if (e.paye) {
      G.state.or -= e.paye;
      this.toast(`Tu donnes ${e.paye} pièce${e.paye > 1 ? 's' : ''} d'or`);
    }
    if (e.aller || e.puis) st.apres = e;
    this.nextStep();
  },

  // L'ordre d'affichage des réponses : tiré au sort à chaque dialogue, et gardé
  // si on se trompe. data-reponse garde le numéro d'origine, celui de l'atelier.
  // Un choix qui peut arrêter le dialogue (donner une pièce…) n'est pas mélangé.
  ordre(e) {
    const ordres = this.dialogState.ordres || (this.dialogState.ordres = new Map());
    if (!ordres.has(e)) {
      const o = e.choix.map((_, i) => i);
      if (!e.choix.some((c) => c[1] === 2)) {
        for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      }
      ordres.set(e, o);
    }
    return ordres.get(e);
  },

  // « Tu as répondu juste du premier coup à 4 questions sur 5. »
  bilan() {
    const n = Object.values(G.state.notes || {}), bon = n.filter(Boolean).length;
    if (!n.length) return '';
    return `<p class="bilan">${bon === n.length ? `Tu as répondu juste du premier coup aux ${n.length} questions. Parfait !`
      : bon ? `Tu as répondu juste du premier coup à ${bon} question${bon > 1 ? 's' : ''} sur ${n.length}.`
        : 'Tu as trouvé toutes les réponses en réécoutant bien.'}</p>`;
  },

  answer(i) {
    const [, juste, reaction] = this.step.choix[i];
    if (this.step.note) { // questions finales : on retient le premier essai
      const notes = G.state.notes || (G.state.notes = {}), cle = this.dialogState.cle + '.' + this.dialogState.i;
      if (!(cle in notes)) notes[cle] = juste === 1;
    }
    const [texte, action] = juste === 1 ? ['Suivant', 'suivant'] : juste === 2 ? ['Terminer', 'quitter'] : ['Réessayer', 'encore'];
    this.fill(`<p class="dit">${this.escape(reaction)}</p>` + this.bouton(texte, action));
  },

  closeDialog(finished) {
    const st = this.dialogState;
    if (!st) return;
    G.audio.stopExtrait();
    this.dialogState = null;
    this.$('dialog').classList.add('hidden');
    if (document.activeElement) document.activeElement.blur();
    if (st.apercu) { Object.assign(G.state, JSON.parse(st.apercu)); return this.updateHud(); }
    if (finished) G.state.flags[st.cle] = true;
    G.quests.save();
    this.updateHud();
    G.world.afterDialog();
    if (st.apres && st.apres.puis) return this.openScene(st.apres.puis);
    if (st.apres) {
      G.world.goTo({ vers: st.apres.aller, arrivee: st.apres.arrivee });
      setTimeout(() => this.toast(st.apres.message, 'quest'), 2000);
    }
  },

  // ----- Fenêtres -----
  toggle(name) {
    if (this.dialogState || !G.world.map) return;
    if (this.panelOpen === name) return this.closePanel();
    this.panelOpen = name;
    this.$('panel-backdrop').classList.remove('hidden');
    this.$('panel').classList.toggle('large', name === 'carnet');
    if (name === 'carnet') this.renderCarnet();
    if (name === 'map') this.renderMap();
    if (name === 'settings') this.renderSettings();
  },

  closePanel() {
    this.panelOpen = null;
    this.$('panel-backdrop').classList.add('hidden');
  },

  setPanel(title, html) {
    this.$('panel-title').textContent = title;
    this.$('panel-content').innerHTML = html;
  },

  escape(s) {
    // espaces insécables devant ! ? : ; » et après «, pour ne pas couper la ligne là
    s = String(s).replace(/ (?=[!?:;»])/g, '\u00a0').replace(/« /g, '«\u00a0');
    return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  },

  // Le carnet : quête en cours, éléments trouvés, et où chercher les autres
  renderCarnet(detail) {
    const but = G.quests.but(), n = G.state.objets.length, f = G.state.flags;
    let html = `<div class="quest"><h3>Quête en cours</h3><p>${this.escape(but.texte)}</p>`
      + (but.lieu ? `<small>Où aller : ${this.escape(G.MAPS[but.lieu].nom)}</small>` : '') + '</div>';
    if (detail) {
      const [nom, , fiche] = G.OBJETS[detail];
      html += `<div class="fiche"><img src="${this.objetSrc(detail)}" alt=""><div><b>${this.escape(nom)}</b><p>${this.escape(fiche)}</p></div></div>`;
    }
    for (const lieu of new Set(Object.values(G.OBJETS).map((o) => o[1]))) {
      html += `<h3 class="lieu">${this.escape(G.MAPS[lieu].nom)}</h3><div class="grille">`;
      for (const [id, o] of Object.entries(G.OBJETS)) {
        if (o[1] !== lieu) continue;
        const img = `<img src="${this.objetSrc(id)}" alt="">`;
        html += G.quests.a(id)
          ? `<button class="objet" data-objet="${id}">${img}${this.escape(o[0])}</button>`
          : `<div class="objet inconnu">${img}À trouver ici</div>`;
      }
      html += '</div>';
    }
    const sac = [`${G.state.or} pièce${G.state.or > 1 ? 's' : ''} d'or`];
    if (f.bertrand2) sac.push('insigne de ménestrel');
    if (f.gaspard) sac.push('robe de soie rouge');
    html += `<h3 class="lieu">Dans ta besace</h3><p class="sac">${sac.join(', ')}</p>`;
    this.setPanel(`Carnet : ${n} / ${G.quests.total}`, html);
  },

  // Carte de la cité : chaque scène donne sa case dans "carte: [colonne, ligne]"
  renderMap() {
    const L = {};
    for (const id in G.MAPS) {
      const [col, row] = G.MAPS[id].carte;
      L[id] = [75 + col * 150, 36 + row * 62];
    }
    const links = new Set();
    for (const id in G.MAPS) {
      for (const s of G.MAPS[id].sorties) {
        if (s.vers && L[id] && L[s.vers]) links.add([id, s.vers].sort().join('|'));
      }
    }
    let svg = '<svg class="map-svg" viewBox="0 0 450 385">';
    svg += '<rect x="2" y="2" width="446" height="381" rx="6" fill="rgba(120,80,30,.08)" stroke="#8a6a3a" stroke-width="2" stroke-dasharray="2 4"/>';
    for (const l of links) {
      const [a, b] = l.split('|');
      svg += `<line class="link" x1="${L[a][0]}" y1="${L[a][1]}" x2="${L[b][0]}" y2="${L[b][1]}"/>`;
    }
    for (const id in L) {
      const known = G.state.visited[id];
      const cur = G.state.map === id;
      const name = known ? G.MAPS[id].nomCarte || G.MAPS[id].nom : '???';
      const w = Math.max(80, name.length * 6.8 + 22);
      svg += `<g class="node ${cur ? 'current' : ''} ${known ? '' : 'unknown'}">`;
      svg += `<rect x="${L[id][0] - w / 2}" y="${L[id][1] - 16}" width="${w}" height="32" rx="10"/>`;
      svg += `<text x="${L[id][0]}" y="${L[id][1] + 5}">${this.escape(name)}</text>`;
      if (cur) svg += `<circle class="you" cx="${L[id][0] + w / 2 - 2}" cy="${L[id][1] - 16}" r="8"/>`;
      svg += '</g>';
    }
    svg += '</svg>';
    this.setPanel('Carte de la cité', svg + '<p style="font-size:13px;opacity:.7;margin:8px 0 0">Le point rouge indique où tu te trouves. Les scènes « ??? » restent à découvrir.</p>');
  },

  renderSettings() {
    const s = G.settings;
    const html = `
      <div class="setting">
        <label>Musique <input type="range" id="set-volume" min="0" max="100" value="${Math.round(s.volume * 100)}"> <span id="set-volume-val">${Math.round(s.volume * 100)}%</span></label>
        <small class="music-now" id="music-now">En cours : ${this.escape(G.audio.describe())}</small>
      </div>
      <div class="setting">
        <label><input type="checkbox" id="set-muted" ${s.muted ? 'checked' : ''}> Couper le son</label>
      </div>
      <div class="setting">
        <label><input type="checkbox" id="set-zones" ${s.showZones ? 'checked' : ''}> Mode créateur : afficher les zones</label>
        <small>Vert = on peut marcher, rouge = bloqué, bleu = sortie. Clique dans le décor pour voir les coordonnées.</small>
      </div>
      <div class="setting">
        <button class="btn danger" id="set-reset">Recommencer la partie</button>
      </div>
      <details class="setting credits">
        <summary>Crédits</summary>
        <p>Décors, personnages et idée originale : Côme.<br>
        Musiques : « La Rotta », danse italienne du XIVe siècle, et musique du banquet (enregistrements fournis par Côme).<br>
        Chant grégorien : Ensemble Organum, direction Marcel Pérès (extrait).<br>
        Sons des instruments et ambiance de la cité : fournis par Côme.<br>
        Textes sur les instruments et l’abbaye : professeurs de musique et d’histoire.<br>
        Polices : Cinzel (Natanael Gama) et EB Garamond (Georg Duffner, Octavio Pardo), licence SIL Open Font License.<br>
        Programmation : Claude (Anthropic).</p>
      </details>`;
    this.setPanel('Paramètres', html);
    const vol = this.$('set-volume');
    vol.oninput = () => {
      s.volume = vol.value / 100;
      this.$('set-volume-val').textContent = vol.value + '%';
      G.audio.setVolume(s.volume, s.muted);
      this.saveSettings();
    };
    this.$('set-muted').onchange = (e) => { s.muted = e.target.checked; G.audio.setVolume(s.volume, s.muted); this.saveSettings(); };
    this.$('set-zones').onchange = (e) => { s.showZones = e.target.checked; this.saveSettings(); };
    this.$('set-reset').onclick = () => {
      if (confirm('Effacer la sauvegarde et recommencer depuis le début ?')) {
        G.quests.reset();
        location.reload();
      }
    };
  },
};
