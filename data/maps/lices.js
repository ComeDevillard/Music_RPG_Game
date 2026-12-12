// ============================================================
//  ZONE : Les lices (terrain d'entraînement devant le château)
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.lices = {
  nom: 'Les lices',
  fond: 'assets/backgrounds/lices.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 90,
  musique: {
    fichier: 'assets/music/la-rotta.mp3', // « La Rotta » pour toutes les zones extérieures
    style: 'donjon',
  },
  depart: [840, 700],

  marchable: [
    [[440, 380], [690, 380], [700, 230], [980, 230], [990, 380], [1220, 390], [1320, 941], [360, 941]],
  ],
  bloque: [],

  sorties: [
    { x: 420, y: 900, w: 880, h: 41, vers: 'place', arrivee: [842, 70], nom: 'Place du puits' },
    { x: 700, y: 200, w: 280, h: 60, vers: 'donjon', arrivee: [835, 870], nom: 'Pont-levis' },
  ],

  pnj: [
    {
      id: 'aldric', nom: 'Sire Aldric', role: 'Chevalier', sprite: 'chevalier_bleu',
      x: 1150, y: 560,
      dialogues: [
        {
          texte: [
            "Salutations ! Ici, les écuyers s'entraînent à l'épée et à l'arc.",
            "Au combat, ce sont les trompettes et les tambours qui donnent les ordres : il faut avoir l'oreille !",
          ],
        },
      ],
    },
  ],
};
