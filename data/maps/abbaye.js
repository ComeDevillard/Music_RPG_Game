// ============================================================
//  SCÈNE : Place devant l'abbaye et l'église
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.abbaye = {
  nom: "Place devant l'abbaye et l'église",
  nomCarte: "Place de l'abbaye",
  carte: [1, 2],
  fond: 'assets/backgrounds/abbaye.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 105,
  musique: { son: 'ambiance-cite', style: 'ambiance' },
  depart: [800, 700],

  marchable: [
    [
      [425, 350], [530, 345], [890, 348], [915, 402], [1095, 402], [1100, 414], [1215, 414], [1220, 402],
      [1400, 402], [1430, 365], [1672, 360], [1672, 565], [1430, 570], [1385, 610], [1385, 803], [1120, 803],
      [1115, 770], [1050, 770], [1045, 820], [965, 842], [900, 868], [885, 941], [705, 941], [690, 860],
      [650, 840], [300, 836], [262, 806], [238, 785], [238, 690], [275, 645], [345, 655], [400, 612], [435, 605],
      [458, 520], [415, 450],
    ],
  ],
  bloque: [],

  premierPlan: [
    // le battant gauche de la porte de l'église
    { base: 800, forme: [[190, 632], [228, 650], [234, 790], [195, 770]] },
  ],

  sorties: [
    { x: 225, y: 625, w: 50, h: 95, vers: 'eglise', arrivee: [1500, 660], nom: 'Église', fleche: [262, 480, 'bas'] },
    { x: 705, y: 901, w: 180, h: 40, vers: 'marche', arrivee: [885, 110], nom: 'Place du marché', fleche: [795, 885, 'bas'] },
    { x: 1632, y: 362, w: 40, h: 203, vers: 'entree_haute_cour', arrivee: [270, 480], nom: 'Entrée de la haute cour', fleche: [1625, 465, 'droite'] },
    { x: 1100, y: 385, w: 115, h: 32, ferme: 'Les moines ne laissent entrer personne dans le monastère.', nom: 'Monastère' },
  ],

  pnj: [
    {
      id: 'aldo', nom: 'Aldo', role: 'Habitant', sprite: 'artisan_bordeaux',
      x: 980, y: 540, flip: true,
      dialogues: [
        { cle: 'aldo' },
      ],
    },
    {
      id: 'mathurin', nom: 'Le vieux Mathurin', role: 'Mendiant', sprite: 'vieil_homme',
      x: 470, y: 690,
      dialogues: [
        { si: ['flag:mathurin'], cle: 'mathurinApres' },
        { cle: 'mathurin', quete: true },
      ],
    },
    {
      id: 'ancelin', nom: "Ancelin", role: "Pèlerin", sprite: 'vieil_homme_baton',
      x: 1130, y: 640, flip: true,
      dialogues: [
        { cle: 'ancelin' },
      ],
    },
  ],
};
