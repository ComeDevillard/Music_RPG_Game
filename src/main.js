// ============================================================
//  POINT DE DÉPART DU JEU
//  1. charge les images
//  2. attend que le joueur appuie sur "Jouer" (débloque le son)
//  3. lance la boucle de jeu
// ============================================================
window.G = window.G || {};

G.backgrounds = {};

// Le héros + toutes les images utilisées par les personnages des scènes
G.SPRITE_NAMES = [...new Set(['heros', 'heros_rouge', ...Object.values(G.MAPS).flatMap((m) => m.pnj.map((p) => p.sprite))])];

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => { console.warn('Image introuvable :', src); resolve(null); };
    img.src = src;
  });
}

async function loadAssets(onProgress) {
  const jobs = [];
  let done = 0;
  const total = G.SPRITE_NAMES.length + Object.keys(G.MAPS).length;
  const tick = () => onProgress(++done, total);
  for (const name of G.SPRITE_NAMES) {
    jobs.push(loadImage(G.src('sprites', name)).then((img) => { G.sprites[name] = img; tick(); }));
  }
  for (const id in G.MAPS) {
    jobs.push(loadImage(G.MAPS[id].fond).then((img) => { G.backgrounds[id] = img; tick(); }));
  }
  await Promise.all(jobs);
}

async function boot() {
  const canvas = document.getElementById('game');
  const hint = document.getElementById('title-hint');
  const btn = document.getElementById('btn-play');
  btn.disabled = true;

  G.ui.init();
  G.input.init(canvas);
  G.input.onKey = (code, e) => G.ui.onKey(code, e);
  G.world.init(canvas);

  // Mode édition : index.html#edition (réservé à l'auteur, aucun bouton ne l'indique)
  const edition = window.EDITION || location.hash === '#edition';
  if (edition) await loadScripts('data/reperes.js', 'src/edition.js');

  await loadAssets((n, total) => (hint.textContent = `Chargement… ${n}/${total}`));
  if (edition) {
    document.getElementById('title-screen').remove();
    G.edition.demarrer(canvas);
    return startLoop();
  }
  const hasSave = G.quests.load();
  btn.disabled = false;
  btn.textContent = hasSave ? 'Continuer' : 'Jouer';
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  hint.textContent = isTouch
    ? 'Joystick pour marcher · touche un personnage pour lui parler'
    : 'ZQSD ou flèches pour marcher · clic sur un personnage pour lui parler';

  btn.addEventListener('click', () => {
    // Le son ne peut démarrer qu'après une action du joueur (règle des navigateurs)
    G.audio.unlock();
    G.audio.setVolume(G.settings.volume, G.settings.muted);
    document.getElementById('title-screen').remove();
    if (!hasSave) G.quests.newGame();
    G.world.load(G.state.map, G.state.x, G.state.y);
    if (!G.state.flags.intro) G.ui.openScene('intro');
  }, { once: true });
  startLoop();
}

async function loadScripts(...srcs) {
  for (const src of srcs) {
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
}

function startLoop() {
  // Boucle de jeu (~60 images par seconde)
  let last = performance.now();
  let saveTimer = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    G.world.update(dt);
    G.world.draw();
    saveTimer += dt;
    if (saveTimer > 3 && G.world.map) { saveTimer = 0; G.quests.save(); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

boot();
