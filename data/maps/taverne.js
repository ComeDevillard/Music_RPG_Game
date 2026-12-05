// ============================================================
//  ZONE : Intérieur de la taverne
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.taverne = {
  nom: 'Taverne du Luth Joyeux',
  interieur: true,
  fond: 'assets/backgrounds/taverne.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 150,
  musique: {
    fichier: 'assets/music/taverne.mp3',
    youtube: 'https://www.youtube.com/watch?v=vaN0Hy7YhG8',
    style: 'taverne',
  },
  depart: [300, 660],

  marchable: [
    [
      [60, 600], [210, 565], [470, 455], [740, 375], [780, 340], [970, 290],
      [1060, 325], [1060, 385], [1120, 430], [1290, 525], [1500, 540], [1672, 612],
      [1672, 650], [1120, 941], [560, 941], [40, 645],
    ],
  ],
  bloque: [],

  sorties: [
    { x: 40, y: 515, w: 140, h: 80, vers: 'allee', arrivee: [455, 490], nom: 'Sortie' },
  ],

  pnj: [
    {
      id: 'jehan', nom: 'Jehan', role: 'Flûtiste', sprite: 'flutiste',
      x: 1140, y: 380, musicien: true,
      dialogues: [
        { texte: ["Tu entends ce morceau ? C'est moi qui l'ai composé !", 'Enfin… avec un peu d’aide.'] },
      ],
    },
    {
      id: 'mathis', nom: 'Mathis', role: 'Tambour', sprite: 'tambour',
      x: 1250, y: 345, musicien: true,
      dialogues: [
        { texte: ['Boum, boum, ba-da-boum ! Le rythme, c’est le cœur de la fête !'] },
      ],
    },
    {
      id: 'lise', nom: 'Lise', role: 'Joueuse de tambourin', sprite: 'tambourin',
      x: 1380, y: 400, flip: true, musicien: true,
      dialogues: [
        {
          si: ['!active:troupe', '!finie:troupe'],
          texte: [
            "Ah, enfin un visage nouveau ! Dis-moi, tu n'aurais pas croisé Fergus ?",
            "C'est notre joueur de cornemuse. Il est parti acheter des pommes il y a des heures…",
            "Sans lui, impossible de jouer le grand air du soir ! Tu veux bien le chercher pour nous ?",
          ],
          effets: ['commencer:troupe'],
        },
        {
          si: ['active:troupe', '!objectif:troupe.trouver_fergus'],
          texte: ["Toujours pas de Fergus ? Il adore les pommes de Marthe… Elle habite dans la ruelle des artisans, en passant par la place."],
        },
        {
          si: ['objectif:troupe.trouver_fergus', '!objectif:troupe.prevenir_lise'],
          texte: [
            'Tu l’as retrouvé ! Le voilà qui arrive en courant, une pomme à la main…',
            'Merci mille fois ! Écoute bien, la troupe va jouer au complet !',
          ],
          effets: ['objectif:troupe.prevenir_lise'],
        },
        { texte: ['Reviens nous écouter quand tu veux, ami !'] },
      ],
    },
    {
      id: 'fergus_scene', nom: 'Fergus', role: 'Joueur de cornemuse', sprite: 'cornemuse',
      x: 1310, y: 460, musicien: true,
      visibleSi: ['flag:fergus_sur_scene'],
      dialogues: [
        { texte: ['Merci de m’avoir rappelé l’heure ! Les pommes de Marthe sont vraiment trop bonnes…'] },
      ],
    },
  ],
};
