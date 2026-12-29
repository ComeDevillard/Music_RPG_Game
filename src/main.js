// ============================================================
//  POINT DE DÉPART DU JEU
//  1. charge les images
//  2. attend que le joueur appuie sur "Jouer" (débloque le son)
//  3. lance la boucle de jeu
// ============================================================
window.G = window.G || {};

G.backgrounds = {};

G.SPRITE_NAMES = ['heros', 'artisan_bordeaux', 'bouffon', 'chalemie', 'chevalier_bleu', 'chevalier_lion', 'cornemuse_plume',
  'cornemuse', 'marchande_fruits', 'marchand_tissus', 'habitante_olive', 'habitante_panier', 'apprenti', 'tambour',
  'tambourin', 'tambourin_cape', 'aubergiste', 'vieil_homme'];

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
    jobs.push(loadImage('assets/sprites/' + name + '.png').then((img) => { G.sprites[name] = img; tick(); }));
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
  G.input.onKey = (code) => G.ui.onKey(code);
  G.world.init(canvas);

  await loadAssets((n, total) => (hint.textContent = `Chargement… ${n}/${total}`));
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
    if (!hasSave) {
      setTimeout(() => G.ui.toast('Nouvelle mission : ' + G.QUESTS[G.START_QUESTS[0]].titre, 'quest'), 1200);
      G.ui.setMissionBadge(true);
    }
  }, { once: true });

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
