// ============================================================
//  SCÈNE : La salle de ton seigneur (le seigneur en vert)
//  Début du jeu (tuto et mission) et fin (les 5 questions).
//  Décor provisoire, tiré de la salle du banquet.
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.salle_roi = {
  nom: 'Chez ton seigneur',
  nomCarte: 'Ton château',
  carte: [2, 5],
  fond: 'assets/backgrounds/salle_roi.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 150,
  musique: { son: 'silence', style: 'ambiance' }, // « Ici, pas une note, pas une chanson ! »
  depart: [850, 760],

  marchable: [
    [
      [1632, 475], [1522, 478], [1512, 428], [1457, 428], [1432, 358], [372, 365], [352, 500], [297, 652],
      [290, 700], [142, 705], [32, 705], [12, 760], [12, 941], [1652, 941], [1652, 830], [1632, 640],
    ],
  ],
  bloque: [
    // les grands chandeliers
    [[1504, 665], [1568, 665], [1568, 798], [1504, 798]],
    [[32, 755], [110, 755], [110, 808], [32, 808]],
  ],

  premierPlan: [],

  sorties: [
    { x: 1602, y: 475, w: 60, h: 160, vers: 'devant_chateau', arrivee: [838, 870], nom: 'Partir vers la cité voisine', si: ['flag:intro'], fleche: [1570, 555, 'droite'] },
  ],

  pnj: [
    {
      id: 'seigneur_joueur', nom: 'Ton seigneur', role: 'Seigneur de ta cité', sprite: 'seigneur_debout',
      x: 690, y: 590,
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
