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
  taillePersonnages: 165,
  musique: {
    fichier: 'assets/music/trotto.mp3', // « Trotto »
    style: 'taverne',
  },
  depart: [300, 560],

  marchable: [
    [
      [100, 420], [380, 410], [390, 345], [880, 340], [1440, 350], [1505, 330], [1550, 620],
      [1530, 720], [1640, 885], [150, 885], [150, 640], [100, 620],
    ],
  ],
  bloque: [
    // les tables et leurs bancs
    [[1190, 385], [1500, 385], [1500, 500], [1190, 500]],
    [[1200, 545], [1530, 545], [1530, 690], [1200, 690]],
    [[230, 715], [530, 715], [530, 860], [230, 860]],
    [[690, 705], [910, 705], [910, 860], [690, 860]],
    [[1100, 715], [1420, 715], [1420, 860], [1100, 860]],
  ],

  sorties: [
    { x: 40, y: 455, w: 160, h: 140, vers: 'allee', arrivee: [1545, 560], nom: 'Sortie' },
  ],

  pnj: [
    {
      id: 'jehan', nom: 'Jehan', role: 'Joueur de chalemie', sprite: 'chalemie',
      x: 480, y: 255, musicien: true,
      dialogues: [
        { texte: ["Tu entends ce morceau ? C'est un trotto, une danse venue d'Italie !", 'Ma chalemie est l’ancêtre du hautbois.'] },
      ],
    },
    {
      id: 'mathis', nom: 'Mathis', role: 'Tambour', sprite: 'tambour',
      x: 600, y: 245, musicien: true,
      dialogues: [
        { texte: ['Boum, boum, ba-da-boum ! Le rythme, c’est le cœur de la fête !'] },
      ],
    },
    {
      id: 'lucas', nom: 'Lucas', role: 'Joueur de tambourin', sprite: 'tambourin',
      x: 725, y: 255, musicien: true,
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
          texte: ["Toujours pas de Fergus ? Il adore les pommes de Marthe… Elle vend ses fruits dans la ruelle des artisans, à l'ouest de la place du puits."],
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
      x: 840, y: 250, musicien: true,
      visibleSi: ['flag:fergus_sur_scene'],
      dialogues: [
        { texte: ['Merci de m’avoir rappelé l’heure ! Les pommes de Marthe sont vraiment trop bonnes…'] },
      ],
    },
    {
      id: 'aubergiste', nom: 'Maître Gautier', role: 'Aubergiste', sprite: 'aubergiste',
      x: 1000, y: 370,
      dialogues: [
        { texte: ['Bienvenue au Luth Joyeux ! Installe-toi, le concert va bientôt commencer.', 'Ici, on paie en pièces… ou en chansons !'] },
      ],
    },
  ],
};
