// ============================================================
//  SCÈNE : Dans l'église
//  La clôture en bois sépare la nef (où l'on marche) du chœur,
//  réservé aux moines.
//  Pour le chant grégorien : déposer assets/music/gregorien.mp3
//  et ajouter  fichier: 'assets/music/gregorien.mp3'  à "musique".
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.eglise = {
  nom: "Dans l'église",
  carte: [0, 2],
  fond: 'assets/backgrounds/eglise.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 145,
  musique: { style: 'eglise' },
  depart: [1500, 660],

  marchable: [
    [
      [315, 250], [1580, 250], [1580, 385], [1535, 400], [1535, 572], [1622, 580], [1625, 750], [1672, 780],
      [1672, 941], [118, 941], [255, 400], [315, 388],
    ],
  ],
  bloque: [
    // le pied des piliers
    [[580, 325], [675, 325], [675, 388], [580, 388]],
    [[933, 325], [1028, 325], [1028, 388], [933, 388]],
    [[1277, 325], [1372, 325], [1372, 388], [1277, 388]],
  ],

  premierPlan: [
    { base: 386, forme: [[583, 82], [670, 82], [668, 112], [656, 145], [658, 308], [668, 330], [668, 365], [650, 382], [606, 382], [588, 365], [588, 330], [596, 308], [598, 145], [585, 112]] },
    { base: 386, forme: [[936, 82], [1023, 82], [1021, 112], [1009, 145], [1011, 308], [1021, 330], [1021, 365], [1003, 382], [959, 382], [941, 365], [941, 330], [949, 308], [951, 145], [938, 112]] },
    { base: 386, forme: [[1284, 82], [1371, 82], [1369, 112], [1356, 145], [1358, 308], [1366, 330], [1366, 365], [1348, 382], [1304, 382], [1286, 365], [1286, 330], [1294, 308], [1298, 145], [1286, 112]] },
    // le battant de la porte
    { base: 760, forme: [[1631, 535], [1665, 520], [1665, 735], [1631, 744]] },
  ],

  sorties: [
    { x: 1595, y: 580, w: 77, h: 145, vers: 'abbaye', arrivee: [390, 730], nom: "Place de l'abbaye" },
  ],

  pnj: [
    {
      id: 'agnes', nom: 'Agnès', role: 'Habitante', sprite: 'habitante_olive',
      x: 900, y: 600,
      dialogues: [
        {
          texte: [
            'CHUT ! Les moines chantent les psaumes, des prières issues de la Bible.',
            'Je ne comprends rien aux paroles des prières car elles sont en latin, mais ne les dérangez pas !',
          ],
        },
      ],
    },
    {
      id: 'frere_benoit', nom: "Frère Benoît", role: "Moine", sprite: 'moine_vieux',
      x: 1240, y: 560,
      dialogues: [
        {
          texte: [
            "Bonjour cher pèlerin. Soyez le bienvenu dans la maison de Dieu.",
            "Nous sommes des moines, nous passons notre vie à prier 6h par jour pour le monde et votre âme.",
            "Nous travaillons aussi la terre et nous aimons composer une musique pour Dieu : le chant grégorien.",
          ],
        },
      ],
    },
    {
      id: 'frere_colomban', nom: "Frère Colomban", role: "Jeune moine", sprite: 'moine_jeune',
      x: 420, y: 720,
      dialogues: [
        {
          texte: [
            "Je serre mon bréviaire contre moi : ce livre contient les prières et les chants de toute l'année.",
          ],
        },
      ],
    },
    // dans le chœur, derrière la clôture
    {
      id: 'frere_odon', nom: "Frère Odon", role: "Chantre", sprite: 'moine_chantre',
      x: 75, y: 640, fixe: true,
      dialogues: [
        {
          texte: [
            "(Il chante un psaume en latin, les yeux sur son livre. Il ne t'entend pas.)",
          ],
        },
      ],
    },
  ],
};
