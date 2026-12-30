// ============================================================
//  LES RÉGLAGES FAITS DANS L'ATELIER
//  Ce fichier est écrit par outils/appliquer-reglages.mjs.
//  Ils passent par-dessus data/maps/*.js et data/textes.js :
//  si un texte est ici, c'est cette version que le jeu affiche.
//   persos : { "scene.personnage": { x, y, flip, taille, nom… } }
//   textes : { "renaud.1.quiz": "…" }  (voir src/reglages.js)
//   images : { nom: "assets/perso/nom.webp" }  images ajoutées par Côme
//   sons   : { nom: { nom, fichier, volume } }  sons ajoutés ou remplacés (voir data/sons.js)
// ============================================================
window.G = window.G || {};

G.REGLAGES = {
  "format": 1,
  "persos": {
    "devant_chateau.renaud": {
      "x": 173,
      "y": 767
    },
    "devant_chateau.bertrand": {
      "x": 931,
      "y": 555
    },
    "devant_chateau.thibaud": {
      "x": 743,
      "y": 557
    },
    "devant_chateau.ajout-mya7tycg": {
      "ajoute": true,
      "x": 1268,
      "y": 669,
      "flip": true,
      "taille": 1,
      "sprite": "vieil_homme",
      "nom": "Le vieux Gaubert",
      "role": "Ancien ménestrel",
      "texte": "Ah, la jeunesse ! Moi aussi, j'ai joué dans cette cité, du temps où j'avais encore des dents pour souffler dans une flûte.\n\nLe garde a l'air sévère, mais il aime la musique. Ici, un ami musicien ouvre plus de portes qu'une bourse pleine."
    },
    "rue.margot": {
      "x": 953,
      "y": 340
    },
    "rue.colin": {
      "x": 1234,
      "y": 653
    },
    "rue.lison": {
      "x": 1153,
      "y": 633,
      "flip": false
    },
    "rue.perrin": {
      "x": 562,
      "y": 630
    },
    "rue.jeanne": {
      "x": 397,
      "y": 380
    },
    "marche.robin": {
      "x": 785,
      "y": 378,
      "flip": true
    },
    "marche.aelis": {
      "y": 561,
      "x": 1166
    },
    "marche.jehan": {
      "x": 583,
      "y": 742
    },
    "marche.mathis": {
      "x": 656,
      "y": 678
    },
    "marche.anselme": {
      "x": 758,
      "y": 622
    },
    "marche.lucas": {
      "x": 956,
      "y": 623
    },
    "marche.fergus": {
      "x": 1022,
      "y": 682
    },
    "abbaye.mathurin": {
      "x": 384,
      "y": 640
    },
    "abbaye.aldo": {
      "x": 749,
      "y": 639,
      "supprime": true
    },
    "abbaye.ancelin": {
      "x": 1124,
      "y": 535
    },
    "eglise.frere_odon": {
      "x": 105,
      "y": 537,
      "flip": true
    },
    "eglise.frere_colomban": {
      "x": 179,
      "y": 321,
      "flip": true
    },
    "eglise.frere_benoit": {
      "x": 217,
      "y": 831
    },
    "eglise.agnes": {
      "x": 838,
      "y": 602,
      "flip": true
    },
    "eglise.ajout-mya80or4": {
      "ajoute": true,
      "x": 768,
      "y": 488,
      "flip": true,
      "taille": 1,
      "sprite": "artisan_bordeaux",
      "nom": "Alban",
      "role": "Habitant",
      "texte": "Je viens ici tous les jours. Que ces chants portent ma prière jusqu'à Dieu !"
    },
    "haute_cour.yvain": {
      "x": 806,
      "y": 493
    },
    "haute_cour.ewen": {
      "x": 1177,
      "y": 657
    }
  },
  "textes": {},
  "images": {},
  "sons": {}
};
