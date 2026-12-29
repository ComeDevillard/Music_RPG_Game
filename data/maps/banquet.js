// ============================================================
//  SCÈNE : Salle du banquet
//  Personnages encore à venir : le seigneur et sa dame, le
//  troubadour, les convives.
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.banquet = {
  nom: 'Salle du banquet',
  nomCarte: 'Banquet',
  carte: [2, 0],
  fond: 'assets/backgrounds/banquet.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 150,
  musique: { fichier: 'assets/music/trotto.mp3', style: 'banquet' }, // en attendant la musique du troubadour
  depart: [190, 560],

  marchable: [
    [
      [40, 475], [150, 478], [160, 428], [215, 428], [240, 358], [1300, 365], [1320, 500], [1375, 652],
      [185, 655], [185, 690], [165, 845], [225, 878], [1400, 878], [1445, 845], [1435, 705], [1530, 698],
      [1640, 705], [1660, 760], [1660, 941], [20, 941], [20, 830], [40, 640],
    ],
  ],
  bloque: [
    // les grands chandeliers
    [[104, 665], [168, 665], [168, 798], [104, 798]],
    [[1562, 755], [1640, 755], [1640, 808], [1562, 808]],
  ],

  sorties: [
    { x: 10, y: 475, w: 60, h: 160, vers: 'haute_cour', arrivee: [500, 238], nom: 'Haute cour' },
  ],

  pnj: [
    {
      id: 'tibo', nom: 'Tibo', role: 'Bouffon', sprite: 'bouffon',
      x: 700, y: 520,
      dialogues: [
        { texte: ['Hé hé ! Sais-tu pourquoi les musiciens n’ont jamais froid ?', '… Parce qu’ils ont toujours des notes « chaudes » ! Hi hi hi !'] },
      ],
    },
    {
      id: 'renaud', nom: 'Renaud', role: 'Ménestrel', sprite: 'tambourin_cape',
      x: 960, y: 500, musicien: true, flip: true,
      dialogues: [
        { texte: ['Bienvenue au banquet du seigneur ! Le troubadour ne va pas tarder à déclamer son poème.'] },
      ],
    },
    {
      id: 'gautier', nom: 'Gautier', role: 'Serviteur', sprite: 'aubergiste',
      x: 1230, y: 460, flip: true,
      dialogues: [
        { texte: ['Pardon, pardon ! Le vin du seigneur ne doit pas attendre.'] },
      ],
    },
  ],
};
