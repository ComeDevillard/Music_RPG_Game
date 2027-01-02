// ============================================================
//  SCÈNE : Haute cour, devant le logis seigneurial
//  L'escalier monte jusqu'à la salle du banquet.
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.haute_cour = {
  nom: 'Haute cour, devant le logis seigneurial',
  nomCarte: 'Haute cour',
  carte: [2, 1],
  fond: 'assets/backgrounds/haute_cour.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 95,
  musique: { son: 'ambiance-cite', style: 'ambiance' },
  depart: [830, 620],

  marchable: [
    // la cour
    [
      [836, 428], [890, 432], [1085, 438], [1250, 438], [1400, 442], [1450, 445], [1475, 505], [1560, 558],
      [1625, 580], [1600, 680], [1430, 720], [1400, 780], [1170, 785], [1110, 742], [1025, 742], [1025, 680],
      [645, 680], [645, 742], [550, 742], [500, 785], [210, 780], [100, 690], [50, 615], [130, 588], [215, 515],
      [322, 488], [322, 465], [842, 465],
    ],
    // l'escalier et le palier
    [[870, 465], [838, 405], [500, 218], [395, 215], [395, 246], [490, 248], [810, 436], [842, 465]],
    // le passage sous la porte
    [[776, 660], [884, 660], [884, 941], [776, 941]],
  ],
  bloque: [],

  premierPlan: [
    // le mur de l'escalier (cache les pieds quand on monte)
    { base: 459, forme: [[314, 238], [491, 237], [815, 428], [838, 428], [838, 460], [314, 460]] },
    // l'arche de la porte
    {
      base: 1000,
      forme: [
        [647, 668], [712, 668], [712, 702], [833, 667], [956, 702], [956, 668], [1022, 668], [1022, 941],
        [940, 941], [888, 905], [888, 769], [830, 757], [772, 769], [772, 905], [724, 941], [647, 941],
      ],
    },
  ],

  sorties: [
    { x: 772, y: 905, w: 116, h: 36, vers: 'entree_haute_cour', arrivee: [834, 420], nom: 'Sortir de la haute cour', fleche: [830, 890, 'bas'] },
    { x: 393, y: 200, w: 66, h: 46, vers: 'banquet', arrivee: [190, 560], nom: 'Salle du banquet', fleche: [425, 108, 'bas'] },
    { x: 390, y: 455, w: 90, h: 22, ferme: 'La cave est verrouillée.', nom: 'Cave' },
    { x: 150, y: 500, w: 70, h: 45, ferme: 'Le jardin du seigneur est privé.', nom: 'Jardin' },
    { x: 1288, y: 415, w: 58, h: 32, ferme: 'La porte des cuisines est fermée.', nom: 'Cuisines' },
  ],

  pnj: [
    {
      id: 'ewen', nom: 'Ewen', role: 'Sonneur du château', sprite: 'cornemuse_plume',
      x: 1080, y: 560, musicien: true, flip: true,
      dialogues: [
        { cle: 'ewen' },
      ],
    },
    {
      id: 'yvain', nom: 'Messire Yvain', role: 'Chevalier de cour', sprite: 'chevalier_parchemin',
      x: 640, y: 560,
      dialogues: [
        { si: ['flag:seigneurFache', '!flag:troubadour'], cle: 'yvainRetour' },
        { cle: 'yvain', quete: true },
      ],
    },
    {
      id: 'baron', nom: "Le baron", role: "Noble", sprite: 'baron',
      x: 1330, y: 560, flip: true,
      dialogues: [
        { cle: 'baron' },
      ],
    },
  ],
};
