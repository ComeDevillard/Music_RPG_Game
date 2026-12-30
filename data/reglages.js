// ============================================================
//  LES RÉGLAGES FAITS DANS LE MODE ÉDITION
//  Ce fichier est écrit par outils/appliquer-reglages.mjs.
//  Ils passent par-dessus data/maps/*.js et data/textes.js :
//  si un texte est ici, c'est cette version que le jeu affiche.
//   persos : { "scene.personnage": { x, y, flip, taille, nom… } }
//   textes : { "renaud.1.quiz": "…" }  (mêmes chemins que data/reperes.js)
//   images : { nom: "assets/perso/nom.webp" }  images ajoutées par Côme
// ============================================================
window.G = window.G || {};

G.REGLAGES = {
  "format": 1,
  "persos": {},
  "textes": {},
  "images": {}
};
