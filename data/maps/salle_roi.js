// ============================================================
//  SCÈNE : La salle de ton seigneur (le seigneur en vert)
//  Début du jeu (tuto et mission) et fin (les 5 questions).
//  Décor fourni par Côme. Porte à gauche, trône à droite.
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.salle_roi = {
  nom: 'Chez ton seigneur',
  nomCarte: 'Ton château',
  carte: [2, 5],
  fond: 'assets/backgrounds/salle_trone.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 150,
  musique: { son: 'silence', style: 'ambiance' }, // « Ici, pas une note, pas une chanson ! »
  depart: [640, 700],

  marchable: [
    // le sol, de la porte (à gauche) à l'estrade (à droite)
    [
      [200, 385], [1222, 385], [1222, 445], [1292, 785], [1540, 785], [1565, 925], [1565, 941],
      [45, 941], [45, 860], [32, 835], [32, 650], [48, 535], [150, 555],
    ],
    // le tapis qui monte jusqu'au trône
    [[1225, 545], [1325, 492], [1400, 492], [1445, 562], [1345, 574], [1305, 615], [1240, 635]],
  ],
  bloque: [
    // le grand chandelier, près du coffre
    [[205, 380], [275, 380], [275, 410], [205, 410]],
  ],

  premierPlan: [],

  sorties: [
    { x: 20, y: 530, w: 50, h: 130, vers: 'devant_chateau', arrivee: [838, 870], nom: 'Partir vers la cité voisine', si: ['flag:intro'], fleche: [112, 595, 'gauche'] },
  ],

  pnj: [
    {
      id: 'seigneur_joueur', nom: 'Ton seigneur', role: 'Seigneur de ta cité', sprite: 'seigneur_debout',
      x: 1365, y: 548, flip: true,
      dialogues: [
        { si: ['flag:fin'], cle: 'roiApres' },
        { si: ['flag:rapport'], cle: 'fin', quete: true },
        { si: ['objets:11'], cle: 'rapport', quete: true },
        { si: ['flag:intro'], cle: 'roiAttend' },
        { cle: 'intro', quete: true },
      ],
    },
  ],
};
