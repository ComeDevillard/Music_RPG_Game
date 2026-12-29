// ============================================================
//  L'interface : messages, dialogues, fenêtres (missions,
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

    this.$('btn-missions').onclick = () => this.toggle('missions');
    this.$('btn-map').onclick = () => this.toggle('map');
    this.$('btn-settings').onclick = () => this.toggle('settings');
    this.$('panel-close').onclick = () => this.closePanel();
    this.$('panel-backdrop').addEventListener('pointerdown', (e) => {
      if (e.target.id === 'panel-backdrop') this.closePanel();
    });
    this.$('dialog').addEventListener('pointerdown', (e) => { e.stopPropagation(); this.advanceDialog(); });
  },

  saveSettings() {
    localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(G.settings));
  },

  // Le jeu est-il "en pause" (fenêtre ou dialogue ouvert) ?
  get busy() { return !!(this.dialogState || this.panelOpen); },

  // ----- Raccourcis clavier -----
  onKey(code) {
    if (this.dialogState && (code === 'Space' || code === 'Enter' || code === 'KeyE')) return this.advanceDialog();
    if (code === 'Escape') { if (this.dialogState) this.closeDialog(); else this.closePanel(); return; }
    if (this.dialogState) return;
    if (code === 'KeyM') this.toggle('missions');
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

  setZoneName(name) {
    this.$('zone-label').textContent = name;
    const b = this.$('zone-banner');
    b.textContent = name;
    b.classList.add('show');
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => b.classList.remove('show'), 1800);
  },

  setMissionBadge(on) {
    this.$('missions-badge').classList.toggle('hidden', !on);
  },

  // ----- Dialogues -----
  openDialog(npc) {
    const d = G.quests.pickDialogue(npc.data);
    if (!d) return;
    this.dialogState = { npc, d, line: 0 };
    this.$('dialog-name').textContent = npc.data.nom + (npc.data.role ? ' — ' + npc.data.role : '');
    this.$('dialog-portrait').querySelector('img').src = 'assets/sprites/' + npc.data.sprite + '.png';
    this.$('dialog').classList.remove('hidden');
    this.showLine();
  },

  showLine() {
    const st = this.dialogState;
    const full = st.d.texte[st.line];
    const el = this.$('dialog-text');
    // Effet "machine à écrire"
    clearInterval(this.typeTimer);
    st.typing = true;
    let n = 0;
    el.textContent = '';
    this.typeTimer = setInterval(() => {
      n += 2;
      el.textContent = full.slice(0, n);
      if (n >= full.length) { clearInterval(this.typeTimer); st.typing = false; }
    }, 20);
    this.$('dialog-next').textContent = st.line < st.d.texte.length - 1 ? 'Continuer ▸' : 'Fermer ✕';
  },

  advanceDialog() {
    const st = this.dialogState;
    if (!st) return;
    if (st.typing) {
      clearInterval(this.typeTimer);
      st.typing = false;
      this.$('dialog-text').textContent = st.d.texte[st.line];
      return;
    }
    st.line++;
    if (st.line >= st.d.texte.length) this.closeDialog(true);
    else this.showLine();
  },

  closeDialog(finished) {
    const st = this.dialogState;
    clearInterval(this.typeTimer);
    this.dialogState = null;
    this.$('dialog').classList.add('hidden');
    if (finished && st) {
      G.quests.apply(st.d.effets);
      G.world.refreshNpcs();
    }
  },

  // ----- Fenêtres -----
  toggle(name) {
    if (this.dialogState) return;
    if (this.panelOpen === name) return this.closePanel();
    this.panelOpen = name;
    this.$('panel-backdrop').classList.remove('hidden');
    if (name === 'missions') { this.renderMissions(); this.setMissionBadge(false); }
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
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  },

  renderMissions() {
    const ids = Object.keys(G.state.quests);
    // Missions en cours d'abord
    ids.sort((a, b) => (G.quests.isFinished(a) ? 1 : 0) - (G.quests.isFinished(b) ? 1 : 0));
    let html = '';
    for (const id of ids) {
      const q = G.QUESTS[id], st = G.state.quests[id];
      const done = st.statut === 'finie';
      html += `<div class="quest ${done ? 'finished' : ''}"><h3>${this.escape(q.titre)}${done ? ' <span class="seal">Accomplie</span>' : ''}</h3>`;
      html += `<p>${this.escape(done ? q.fin : q.description)}</p><ul>`;
      for (const o of q.objectifs) {
        const ok = st.faits[o.id];
        html += `<li class="${ok ? 'done' : ''}"><span class="check">${ok ? '✔' : ''}</span>${this.escape(o.texte)}</li>`;
      }
      html += '</ul></div>';
    }
    this.setPanel('Missions', html || '<p class="empty">Aucune mission pour le moment.</p>');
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
    let svg = '<svg class="map-svg" viewBox="0 0 450 320">';
    svg += '<rect x="2" y="2" width="446" height="316" rx="6" fill="rgba(120,80,30,.08)" stroke="#8a6a3a" stroke-width="2" stroke-dasharray="2 4"/>';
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
        Musiques : « La Rotta » et « Trotto », danses italiennes du XIVe siècle (enregistrements fournis par Côme).<br>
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
