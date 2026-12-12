// ============================================================
//  ZONE : Pont-levis et porte du château
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.donjon = {
  nom: 'Le pont-levis',
  fond: 'assets/backgrounds/donjon.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 120,
  musique: {
    fichier: 'assets/music/la-rotta.mp3', // « La Rotta » pour toutes les zones extérieures
    style: 'donjon',
  },
  depart: [835, 760],

  marchable: [
    [
      [300, 600], [600, 590], [620, 410], [560, 330], [600, 275], [730, 262], [960, 262],
      [1040, 300], [1020, 410], [1050, 590], [1380, 600], [1450, 700], [1450, 941],
      [220, 941], [230, 700],
    ],
  ],
  bloque: [],

  sorties: [
    { x: 300, y: 900, w: 1100, h: 41, vers: 'lices', arrivee: [840, 330], nom: 'Les lices' },
    { x: 720, y: 240, w: 240, h: 40, ferme: 'La herse est baissée. Le capitaine ne reçoit personne aujourd’hui.', nom: 'Château' },
  ],

  pnj: [
    {
      id: 'hugues', nom: 'Hugues', role: 'Garde du château', sprite: 'chevalier_lion',
      x: 640, y: 320,
      dialogues: [
        { texte: ['On ne passe pas ! Le capitaine est en pleine réunion.', 'Reviens une autre fois, voyageur.'] },
      ],
    },
    {
      id: 'ewen', nom: 'Ewen', role: 'Sonneur du château', sprite: 'cornemuse_plume',
      x: 1180, y: 680, musicien: true,
      dialogues: [
        { texte: ["Quand le seigneur rentre de voyage, c'est moi qui l'annonce à la cornemuse !", "On l'entend jusqu'au bout de la vallée."] },
      ],
    },
  ],
};
