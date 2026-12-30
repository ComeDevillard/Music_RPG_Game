// ============================================================
//  SCÈNE : Rue étroite dans la basse cour (la rue centrale)
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.rue = {
  nom: 'Rue étroite dans la basse cour',
  nomCarte: 'Rue étroite',
  carte: [2, 3],
  fond: 'assets/backgrounds/rue.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 105,
  musique: { style: 'ambiance' },
  depart: [833, 885],

  marchable: [
    // la rue
    [
      [815, 0], [985, 0], [995, 120], [985, 215], [975, 250], [980, 440], [1032, 485], [1035, 560],
      [1130, 582], [1268, 600], [1290, 665], [1185, 680], [575, 680], [560, 635], [517, 600], [492, 510],
      [120, 495], [60, 480], [60, 300], [240, 308], [370, 330], [520, 366], [702, 372], [722, 292],
      [768, 285], [790, 140],
    ],
    // le passage sous la porte
    [[778, 660], [888, 660], [888, 941], [778, 941]],
  ],
  bloque: [
    // la cheminée
    [[110, 465], [172, 465], [172, 515], [110, 515]],
  ],

  premierPlan: [
    // l'arche de la porte et ses deux tours
    {
      base: 1000,
      forme: [
        [575, 681], [672, 681], [675, 697], [805, 665], [806, 653], [867, 653], [869, 665], [998, 697],
        [1000, 681], [1099, 681], [1102, 941], [985, 941], [896, 903], [896, 757], [833, 746], [770, 757],
        [770, 903], [690, 941], [575, 941],
      ],
    },
    // l'arbre à gauche
    {
      base: 1000,
      forme: [[0, 105], [50, 110], [95, 165], [112, 215], [95, 285], [100, 345], [92, 400], [125, 440], [115, 488], [0, 492]],
    },
  ],

  sorties: [
    { x: 770, y: 905, w: 126, h: 36, vers: 'devant_chateau', arrivee: [835, 300], nom: 'Sortir de la cité' },
    { x: 60, y: 300, w: 45, h: 190, vers: 'marche', arrivee: [1490, 385], nom: 'Place du marché' },
    { x: 815, y: 0, w: 170, h: 40, vers: 'entree_haute_cour', arrivee: [826, 865], nom: 'Entrée de la haute cour' },
    { x: 530, y: 335, w: 80, h: 38, ferme: 'La porte est fermée à clé.', nom: 'Maison' },
  ],

  pnj: [
    {
      id: 'colin', nom: 'Colin', role: 'Apprenti charpentier', sprite: 'apprenti',
      x: 1190, y: 640, flip: true,
      dialogues: [
        { texte: ["Mon maître dit qu'un bon charpentier doit avoir le rythme, comme un musicien : toc, toc, toc !"] },
      ],
    },
    {
      id: 'jeanne', nom: 'Jeanne', role: 'Habitante', sprite: 'habitante_panier',
      x: 420, y: 430,
      dialogues: [
        { texte: ['Je reviens du marché, juste à gauche. Les ménestrels y jouent si bien que tout le monde danse la farandole !'] },
      ],
    },
    {
      id: 'perrin', nom: "Perrin", role: "Apprenti", sprite: 'apprenti_buches',
      x: 640, y: 540,
      dialogues: [
        {
          texte: [
            "Attention, chaud devant ! Enfin… pas encore : je porte les bûches pour les cheminées du château.",
          ],
        },
      ],
    },
    {
      id: 'margot', nom: "Margot", role: "Paysanne", sprite: 'paysanne_cruche',
      x: 915, y: 300, flip: true,
      dialogues: [
        {
          texte: [
            "De l'eau bien fraîche pour les musiciens ! Souffler dans une cornemuse, ça donne soif.",
          ],
        },
      ],
    },
    {
      id: 'lison', nom: "Lison", role: "Fillette", sprite: 'fillette',
      x: 1090, y: 620, taille: 0.72, flip: true,
      dialogues: [
        {
          texte: [
            "Ma poupée s'appelle Rotta, comme la danse du marché !",
          ],
        },
      ],
    },
  ],
};
