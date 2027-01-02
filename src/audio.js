// ============================================================
//  MUSIQUE PAR ZONE
//
//  Chaque zone indique dans data/maps/*.js :
//     musique: { son: 'la-rotta', style: 'marche' }
//  Le son est décrit dans data/sons.js ('silence' = aucun son).
//
//  1) Si le fichier MP3 existe, il est joué en boucle.
//  2) Sinon, une petite musique "de remplacement" est jouée,
//     fabriquée directement par le navigateur (Web Audio),
//     avec une ambiance différente selon le "style" de la zone.
//
//  Quand on change de zone, l'ancienne musique s'efface
//  doucement pendant que la nouvelle arrive (fondu enchaîné).
// ============================================================
window.G = window.G || {};

G.audio = {
  ctx: null,
  master: null,
  current: null,     // musique en cours
  volume: 0.7,
  muted: false,
  missing: new Set(), // fichiers MP3 introuvables (pour ne pas réessayer)
  locaux: new Map(),  // sons ajoutés dans l'atelier : clé -> { blob }
  tampons: new Map(), // sons décodés, prêts à jouer
  extrait: null,      // son en cours par-dessus la musique
  FADE: 1.5,          // durée du fondu en secondes

  // Doit être appelé après un clic/toucher (obligatoire sur smartphone)
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.effets = this.ctx.createGain(); // sons des instruments : pas baissés avec la musique
      this.effets.connect(this.ctx.destination);
      this.applyVolume();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { this.ctx.suspend(); if (this.current) this.current.pause(); if (this.extrait) this.extrait.pause(); }
        else { this.ctx.resume(); if (this.current) this.current.resume(); if (this.extrait) this.extrait.resume(); }
      });
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },

  setVolume(volume, muted) {
    this.volume = volume;
    this.muted = muted;
    this.applyVolume();
  },

  get level() { return this.muted ? 0 : this.volume * (this.duck ? 0.12 : 1); },

  applyVolume() {
    if (this.master) this.master.gain.setTargetAtTime(this.level, this.ctx.currentTime, 0.05);
    if (this.effets) this.effets.gain.value = this.muted ? 0 : this.volume;
    if (this.current && this.current.onVolume) this.current.onVolume();
  },

  // Adresse d'un fichier. "local:…" = un son ajouté dans l'atelier, pas encore publié
  adresse(fichier) {
    if (!fichier.startsWith('local:')) return fichier;
    const s = this.locaux.get(fichier.slice(6));
    return s ? s.url || (s.url = URL.createObjectURL(s.blob)) : '';
  },

  // Lecteur pour un fichier. Les sons ajoutés dans l'atelier viennent d'un autre site
  // (Supabase) : sans crossOrigin, écrit avant l'adresse, le navigateur les joue en silence.
  lecteur(fichier) {
    const el = new Audio(), adresse = this.adresse(fichier);
    if (/^https?:/.test(adresse)) el.crossOrigin = 'anonymous';
    el.src = adresse;
    return el;
  },

  // Fichier décodé, gardé en mémoire (pas les longues musiques : trop lourdes).
  // Contrairement à <audio>, il peut démarrer sans toucher l'écran sur iPhone.
  tampon(fichier) {
    if (!this.tampons.has(fichier)) {
      const local = fichier.startsWith('local:') && this.locaux.get(fichier.slice(6));
      const octets = local ? local.blob.arrayBuffer() : fetch(fichier).then((r) => {
        if (!r.ok) throw new Error('Son introuvable : ' + fichier);
        return r.arrayBuffer();
      });
      this.tampons.set(fichier, octets.then((o) => {
        if (o.byteLength > 2.5e6) throw new Error('Trop long pour être décodé');
        return this.ctx.decodeAudioData(o);
      }));
      this.tampons.get(fichier).catch(() => {});
    }
    return this.tampons.get(fichier);
  },

  // Prépare les sons des personnages d'une scène et oublie les autres
  precharger(ids) {
    if (!this.ctx || location.protocol === 'file:') return;
    const f = new Set(ids.filter((id) => G.SONS[id]).map((id) => G.SONS[id].fichier));
    for (const k of this.tampons.keys()) if (!f.has(k)) this.tampons.delete(k);
    f.forEach((x) => this.tampon(x));
  },

  // Fait entendre un son de data/sons.js en baissant la musique de la scène.
  // long : lu au fur et à mesure (écoute d'une musique dans l'atelier)
  jouerExtrait(id, long) {
    const s = G.SONS[id];
    if (!this.ctx || !s) return;
    this.stopExtrait();
    this.duck = true;
    this.applyVolume();
    const sortie = this.ctx.createGain();
    sortie.gain.value = s.volume ?? 1;
    sortie.connect(this.effets);
    const e = this.extrait = { id, sortie, arreter() {}, pause() {}, resume() {} };
    const fini = () => { if (this.extrait === e) this.stopExtrait(); };
    const lire = () => {
      const el = this.lecteur(s.fichier);
      if (location.protocol !== 'file:') this.ctx.createMediaElementSource(el).connect(sortie);
      else el.volume = this.muted ? 0 : G.geo.clamp(this.volume * (s.volume ?? 1), 0, 1);
      el.onended = el.onerror = fini;
      e.arreter = e.pause = () => el.pause();
      e.resume = () => el.play().catch(fini);
      e.resume();
    };
    if (long || location.protocol === 'file:') lire();
    else {
      this.tampon(s.fichier).then((b) => {
        if (this.extrait !== e) return;
        const src = this.ctx.createBufferSource();
        src.buffer = b;
        src.onended = fini;
        src.connect(sortie);
        src.start();
        e.arreter = () => src.stop();
      }, () => { if (this.extrait === e) lire(); });
    }
    this.surExtrait();
  },

  stopExtrait() {
    const e = this.extrait;
    this.extrait = null;
    if (e) { e.arreter(); e.sortie.disconnect(); }
    if (this.duck) { this.duck = false; this.applyVolume(); }
    if (e) this.surExtrait();
  },

  surExtrait() {}, // appelé quand un son démarre ou s'arrête (remplacé par src/ui.js)

  // Joue la musique d'une zone
  playZone(map) {
    if (!this.ctx || !map.musique) return;
    const m = map.musique, son = G.SONS[m.son];
    const fichier = son && son.fichier;
    const key = m.son === 'silence' ? 'silence' : fichier || m.style;
    if (this.current && this.current.key === key) return; // déjà en cours
    if (this.current) this.current.stop();
    this.current = null;
    if (key === 'silence') return;

    const startSynth = () => {
      const t = m.style === 'ambiance' ? new G.AmbientTrack(this) : new G.SynthTrack(this, m.style);
      t.key = key;
      this.current = t;
      t.start();
    };

    if (fichier && !this.missing.has(fichier)) {
      const t = new G.FileTrack(this, son, () => {
        // fichier introuvable -> musique de remplacement
        this.missing.add(fichier);
        if (this.current === t) startSynth();
      });
      t.key = key;
      this.current = t;
      t.start();
    } else {
      startSynth();
    }
  },

  // Nom de la musique en cours (pour les paramètres)
  describe() {
    if (!this.current) return 'Aucune';
    if (this.current instanceof G.FileTrack) return this.current.son.nom;
    if (this.current instanceof G.AmbientTrack) return 'Ambiance : vent et oiseaux';
    return 'Musique de remplacement (« ' + this.current.styleName + ' »)';
  },
};

// ------------------------------------------------------------
//  Lecture d'un fichier audio (MP3, OGG…)
// ------------------------------------------------------------
G.FileTrack = class {
  constructor(audio, son, onMissing) {
    this.audio = audio;
    this.son = son;
    this.volume = son.volume ?? 1;
    this.onMissing = onMissing;
    this.fade = 0;
    this.el = audio.lecteur(son.fichier);
    this.el.loop = true;
    this.el.preload = 'auto';
    // Hors "file://", on passe par Web Audio pour que le volume marche aussi sur iPhone
    this.useGraph = location.protocol !== 'file:';
    let failed = false;
    const fail = () => { if (!failed) { failed = true; this.stopped = true; onMissing(); } };
    this.el.addEventListener('error', fail);
    this.fail = fail;
  }

  start() {
    const a = this.audio;
    if (this.useGraph) {
      this.gain = a.ctx.createGain();
      this.gain.gain.value = 0;
      a.ctx.createMediaElementSource(this.el).connect(this.gain);
      this.gain.connect(a.master);
      this.gain.gain.linearRampToValueAtTime(this.volume, a.ctx.currentTime + a.FADE);
    } else {
      this.el.volume = 0;
      this.fadeTo(1);
    }
    this.el.play().catch((e) => { if (e.name === 'NotSupportedError') this.fail(); });
  }

  // Fondu "à la main" (utilisé seulement en file://)
  fadeTo(target, done) {
    clearInterval(this.timer);
    const step = 0.05 / this.audio.FADE;
    this.timer = setInterval(() => {
      this.fade += Math.sign(target - this.fade) * step;
      if (Math.abs(target - this.fade) <= step) { this.fade = target; clearInterval(this.timer); if (done) done(); }
      this.onVolume();
    }, 50);
  }

  onVolume() {
    if (!this.useGraph) this.el.volume = G.geo.clamp(this.fade * this.volume * this.audio.level, 0, 1);
  }

  pause() { this.el.pause(); }
  resume() { if (!this.stopped) this.el.play().catch(() => {}); }

  stop() {
    this.stopped = true;
    const a = this.audio;
    if (this.useGraph && this.gain) {
      const now = a.ctx.currentTime;
      this.gain.gain.cancelScheduledValues(now);
      this.gain.gain.setValueAtTime(this.gain.gain.value, now);
      this.gain.gain.linearRampToValueAtTime(0, now + a.FADE);
      setTimeout(() => { this.el.pause(); this.gain.disconnect(); }, a.FADE * 1000 + 100);
    } else {
      this.fadeTo(0, () => this.el.pause());
    }
  }
};

// ------------------------------------------------------------
//  Musique de remplacement générée par le navigateur.
//  Chaque style a sa gamme, son tempo et ses instruments.
// ------------------------------------------------------------
G.MUSIC_STYLES = {
  // Marché : joyeux, majeur, flûte + bourdon
  marche:  { tempo: 104, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], lead: 'triangle', drone: true,  drums: 'none', seed: 3 },
  // Banquet : gigue rapide, mode dorien, tambourin
  banquet: { tempo: 150, root: 62, scale: [0, 2, 3, 5, 7, 9, 10], lead: 'square',   drone: true,  drums: 'jig',  seed: 11 },
  // Église : une seule voix, lente, sans basse ni percussion (en attendant le chant grégorien)
  eglise:  { tempo: 34,  root: 50, scale: [0, 2, 3, 5, 7, 9, 10], lead: 'triangle', drone: false, drums: 'none', seed: 8, bass: false, hold: 1.7 },
};

// ------------------------------------------------------------
//  Bande-son discrète des lieux sans musique : vent et oiseaux,
//  fabriquée par le navigateur.   musique: { style: 'ambiance' }
// ------------------------------------------------------------
G.AmbientTrack = class {
  constructor(audio) {
    this.audio = audio;
    this.styleName = 'ambiance';
  }

  start() {
    const ctx = this.audio.ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.gain.linearRampToValueAtTime(0.5, ctx.currentTime + this.audio.FADE);
    this.out.connect(this.audio.master);

    // Vent : bruit très adouci, qui enfle et retombe lentement
    const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.wind = ctx.createBufferSource();
    this.wind.buffer = buf;
    this.wind.loop = true;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 320;
    const g = ctx.createGain();
    g.gain.value = 0.12;
    this.swell = ctx.createOscillator();
    this.swell.frequency.value = 0.09;
    const depth = ctx.createGain();
    depth.gain.value = 0.06;
    this.swell.connect(depth); depth.connect(g.gain);
    this.wind.connect(low); low.connect(g); g.connect(this.out);
    this.wind.start();
    this.swell.start();
    this.nextBird();
  }

  // Un petit chant d'oiseau de temps en temps
  nextBird() {
    this.timer = setTimeout(() => {
      const ctx = this.audio.ctx;
      if (ctx.state === 'running') {
        const base = 2400 + Math.random() * 1600;
        const n = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < n; i++) {
          const t = ctx.currentTime + i * 0.14;
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.frequency.setValueAtTime(base * (1 + Math.random() * 0.15), t);
          o.frequency.exponentialRampToValueAtTime(base * 0.8, t + 0.09);
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(0.05, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0005, t + 0.1);
          o.connect(g); g.connect(this.out);
          o.start(t); o.stop(t + 0.12);
        }
      }
      this.nextBird();
    }, 1500 + Math.random() * 4500);
  }

  pause() {}
  resume() {}

  stop() {
    const ctx = this.audio.ctx, now = ctx.currentTime;
    clearTimeout(this.timer);
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(this.out.gain.value, now);
    this.out.gain.linearRampToValueAtTime(0, now + this.audio.FADE);
    setTimeout(() => { this.wind.stop(); this.swell.stop(); this.out.disconnect(); }, this.audio.FADE * 1000 + 100);
  }
};

G.SynthTrack = class {
  constructor(audio, styleName) {
    this.audio = audio;
    this.styleName = styleName;
    this.style = G.MUSIC_STYLES[styleName] || G.MUSIC_STYLES.marche;
    this.melody = this.makeMelody(this.style.seed, 32);
  }

  // Petite mélodie pseudo-aléatoire mais toujours la même pour un style
  makeMelody(seed, len) {
    let s = seed;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const notes = [];
    let deg = 0;
    const n = this.style.scale.length;
    for (let i = 0; i < len; i++) {
      if (i % 16 === 15) { notes.push(0); deg = 0; continue; }          // fin de phrase : on revient à la tonique
      if (rnd() < 0.12 && i % 2 === 1) { notes.push(null); continue; }   // silence
      const moves = [-2, -1, -1, 1, 1, 2, 0, 3, -3];
      deg = G.geo.clamp(deg + moves[Math.floor(rnd() * moves.length)], -2, n + 3);
      notes.push(deg);
    }
    return notes;
  }

  freq(deg, octave = 0) {
    const sc = this.style.scale, n = sc.length;
    const o = Math.floor(deg / n);
    const semis = sc[((deg % n) + n) % n] + 12 * (o + octave);
    return 440 * Math.pow(2, (this.style.root + semis - 69) / 12);
  }

  start() {
    const ctx = this.audio.ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 2200;
    this.filter.connect(this.out);
    this.out.connect(this.audio.master);
    this.out.gain.linearRampToValueAtTime(0.5, ctx.currentTime + this.audio.FADE);

    if (this.style.drone) {
      this.drones = [0, 4].map((d) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.value = this.freq(d, -2);
        g.gain.value = 0.025;
        o.connect(g); g.connect(this.filter);
        o.start();
        return o;
      });
    }

    this.step = 0;
    this.stepDur = 60 / this.style.tempo / 2; // croches
    this.nextTime = ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 40);
  }

  schedule() {
    const ctx = this.audio.ctx;
    while (this.nextTime < ctx.currentTime + 0.2) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += this.stepDur;
      this.step++;
    }
  }

  playStep(i, t) {
    const st = this.style;
    const deg = this.melody[i % this.melody.length];
    if (deg !== null) this.note(this.freq(deg, 1), t, this.stepDur * (st.hold || 0.95), st.lead, st.lead === 'sine' ? 0.22 : 0.1);
    // Basse : tonique et quinte
    if (st.bass !== false && i % 4 === 0) {
      const bar = Math.floor(i / 8) % 4;
      const bassDeg = [0, 3, 4, 0][bar];
      this.note(this.freq(bassDeg, -1), t, this.stepDur * 3.5, 'triangle', 0.16);
    }
    // Percussions
    if (st.drums === 'jig') {
      if (i % 3 === 0) this.drum(t, 'boum');
      if (i % 3 === 2) this.drum(t, 'tsi');
    }
  }

  note(freq, t, dur, type, vol) {
    const ctx = this.audio.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    o.connect(g); g.connect(this.filter);
    o.start(t); o.stop(t + dur + 0.05);
  }

  drum(t, kind) {
    const ctx = this.audio.ctx;
    if (kind === 'boum') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g); g.connect(this.out);
      o.start(t); o.stop(t + 0.25);
      return;
    }
    // bruit filtré (tambourin / caisse claire)
    if (!G.SynthTrack.noise) {
      const b = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
      const d = b.getChannelData(0);
      for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
      G.SynthTrack.noise = b;
    }
    const src = ctx.createBufferSource();
    src.buffer = G.SynthTrack.noise;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = kind === 'tsi' ? 6000 : 1800;
    const g = ctx.createGain();
    const dur = kind === 'tsi' ? 0.08 : 0.12;
    g.gain.setValueAtTime(kind === 'tsi' ? 0.12 : 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.out);
    src.start(t); src.stop(t + dur + 0.02);
  }

  pause() {}
  resume() {}

  stop() {
    const ctx = this.audio.ctx;
    const now = ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(this.out.gain.value, now);
    this.out.gain.linearRampToValueAtTime(0, now + this.audio.FADE);
    setTimeout(() => {
      clearInterval(this.timer);
      if (this.drones) this.drones.forEach((o) => o.stop());
      this.out.disconnect();
    }, this.audio.FADE * 1000 + 100);
  }
};
