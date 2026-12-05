// ============================================================
//  ZONE : Place de la fontaine (centre du village)
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.place = {
  nom: 'Place de la fontaine',
  fond: 'assets/backgrounds/place.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 100,
  musique: {
    fichier: 'assets/music/la-rotta.mp3', // « La Rotta » pour toutes les zones extérieures
    style: 'place',
  },
  depart: [830, 640],

  marchable: [
    [
      [100, 0], [330, 125], [500, 240], [600, 212], [760, 196], [900, 192], [1000, 207],
      [1160, 255], [1300, 192], [1340, 120], [1450, 95], [1530, 180], [1500, 272],
      [1290, 330], [1370, 385], [1350, 500], [1380, 600], [1300, 625],
      [1672, 812], [1672, 941], [1590, 941], [1160, 708], [950, 815], [850, 772],
      [520, 762], [400, 692], [330, 622], [210, 545], [300, 462], [300, 382],
      [390, 300], [0, 95], [0, 0],
    ],
  ],
  bloque: [
    // la fontaine
    [[650, 450], [720, 380], [830, 350], [950, 380], [1020, 450], [950, 520], [830, 545], [710, 520]],
  ],

  sorties: [
    { x: 1560, y: 820, w: 112, h: 121, vers: 'allee', arrivee: [1500, 120], nom: 'Grande allée' },
    { x: 0, y: 0, w: 120, h: 75, vers: 'ruelle', arrivee: [1320, 840], nom: 'Ruelle des artisans' },
    { x: 1350, y: 100, w: 150, h: 110, vers: 'donjon', arrivee: [340, 690], nom: 'Allée du donjon' },
  ],

  pnj: [
    {
      id: 'aldo', nom: 'Aldo', role: 'Garde de la place', sprite: 'garde',
      x: 560, y: 560,
      dialogues: [
        {
          texte: [
            "Cette fontaine en forme de clé de sol a été offerte par le premier barde du village.",
            "On raconte que l'eau chante quand on y jette une pièce… mais personne n'a jamais essayé.",
            "En haut des escaliers, c'est l'allée du donjon. Par là-bas, au nord-ouest, la ruelle des artisans.",
          ],
        },
      ],
    },
  ],
};
