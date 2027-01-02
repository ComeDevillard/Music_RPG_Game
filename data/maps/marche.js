// ============================================================
//  SCÈNE : Place du marché
//  Les ménestrels jouent « La Rotta ». Chacun présente son
//  instrument (textes du professeur de musique).
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.marche = {
  nom: 'Place du marché',
  carte: [1, 3],
  fond: 'assets/backgrounds/marche.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 120,
  musique: { son: 'la-rotta', style: 'marche' }, // style = remplacement si le fichier manque
  depart: [865, 640],

  marchable: [
    [
      [825, 0], [955, 0], [990, 130], [1000, 240], [1040, 342], [1085, 365], [1180, 398], [1230, 408],
      [1312, 408], [1400, 378], [1430, 345], [1515, 332], [1545, 270], [1560, 240], [1620, 240], [1615, 350],
      [1598, 410], [1585, 500], [1560, 720], [1545, 818], [1440, 795], [1000, 850], [995, 941], [735, 941],
      [650, 880], [600, 848], [380, 792], [180, 742], [75, 722], [190, 705], [225, 668], [295, 575], [295, 472],
      [390, 500], [455, 494], [560, 450], [620, 437], [730, 399], [760, 365], [762, 280], [778, 190],
    ],
  ],
  bloque: [
    // l'étal de pain et fromage
    [[1155, 580], [1255, 498], [1480, 540], [1485, 640], [1460, 720], [1410, 800], [1320, 800], [1160, 740]],
    // la charrette de paille
    [[1080, 745], [1235, 745], [1235, 842], [1080, 842]],
  ],

  sorties: [
    { x: 825, y: 0, w: 135, h: 40, vers: 'abbaye', arrivee: [795, 865], nom: "Place de l'abbaye", fleche: [892, 60, 'haut'] },
    { x: 1562, y: 240, w: 55, h: 120, vers: 'rue', arrivee: [170, 400], nom: 'Rue étroite', fleche: [1590, 300, 'droite'] },
    { x: 735, y: 911, w: 260, h: 30, ferme: 'Cette ruelle est une impasse.', nom: 'Impasse' },
  ],

  pnj: [
    {
      id: 'jehan', nom: 'Jehan', role: 'Joueur de chalémie', sprite: 'chalemie',
      x: 640, y: 600, musicien: true,
      dialogues: [
        { cle: 'jehan', quete: true },
      ],
    },
    {
      id: 'mathis', nom: 'Mathis', role: 'Joueur de tambour', sprite: 'tambour',
      x: 750, y: 545, musicien: true,
      dialogues: [
        { cle: 'mathis', quete: true },
      ],
    },
    {
      id: 'lucas', nom: 'Lucas', role: 'Joueur de tambourin', sprite: 'tambourin',
      x: 980, y: 545, musicien: true, flip: true,
      dialogues: [
        { cle: 'lucas', quete: true },
      ],
    },
    {
      id: 'fergus', nom: 'Fergus', role: 'Joueur de cornemuse', sprite: 'cornemuse',
      x: 1090, y: 600, musicien: true, flip: true,
      dialogues: [
        { cle: 'fergus', quete: true },
      ],
    },
    {
      id: 'gaspard', nom: 'Gaspard', role: "Marchand d'étoffes", sprite: 'marchand_tissus',
      x: 345, y: 620,
      dialogues: [
        { si: ['flag:gaspard'], cle: 'gaspardApres' },
        { cle: 'gaspard', quete: true },
      ],
    },
    {
      id: 'marthe', nom: 'Marthe', role: 'Marchande de fruits', sprite: 'marchande_fruits',
      x: 560, y: 505,
      dialogues: [
        { cle: 'marthe' },
      ],
    },
    {
      id: 'anselme', nom: "Anselme", role: "Joueur de vielle à roue", sprite: 'vielle',
      x: 865, y: 525, musicien: true,
      dialogues: [
        { cle: 'anselme', quete: true },
      ],
    },
    {
      id: 'isabeau', nom: "Isabeau", role: "Danseuse", sprite: 'danseuse',
      x: 800, y: 760, musicien: true,
      dialogues: [
        { cle: 'isabeau' },
      ],
    },
    {
      id: 'guillot', nom: "Guillot", role: "Danseur", sprite: 'danseur',
      x: 885, y: 760, musicien: true,
      dialogues: [
        { cle: 'guillot' },
      ],
    },
    {
      id: 'robin', nom: "Robin", role: "Petit curieux", sprite: 'garcon',
      x: 560, y: 720, taille: 0.78,
      dialogues: [
        { cle: 'robin' },
      ],
    },
    {
      id: 'aelis', nom: "Aélis", role: "Marchande de pain", sprite: 'villageoise_pains',
      x: 1105, y: 700, flip: true,
      dialogues: [
        { cle: 'aelis' },
      ],
    },
    {
      id: 'aristocrate', nom: "Damoiselle Blanche", role: "Noble", sprite: 'aristocrate_rose',
      x: 420, y: 600,
      dialogues: [
        { cle: 'aristocrate' },
      ],
    },
  ],
};
