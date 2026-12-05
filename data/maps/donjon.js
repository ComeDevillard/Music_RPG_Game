// ============================================================
//  ZONE : Allée du donjon (écuries et cour pavée)
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.donjon = {
  nom: 'Allée du donjon',
  fond: 'assets/backgrounds/donjon.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 115,
  musique: {
    fichier: 'assets/music/la-rotta.mp3', // « La Rotta » pour toutes les zones extérieures
    style: 'donjon',
  },
  depart: [700, 600],

  marchable: [
    [
      [0, 382], [160, 367], [580, 217], [620, 202], [1070, 332], [1360, 332],
      [1390, 402], [1672, 472], [1672, 612], [1500, 772], [1500, 941], [1000, 941],
      [620, 732], [300, 802], [170, 742], [160, 642], [0, 572],
    ],
  ],
  bloque: [],

  sorties: [
    { x: 165, y: 690, w: 150, h: 100, vers: 'place', arrivee: [1330, 290], nom: 'Place de la fontaine' },
    { x: 1215, y: 300, w: 145, h: 45, ferme: 'Les portes du donjon sont closes. Le capitaine ne reçoit personne aujourd’hui.', nom: 'Donjon' },
  ],

  pnj: [
    {
      id: 'aldric', nom: 'Sire Aldric', role: 'Chevalier', sprite: 'chevalier',
      x: 430, y: 410,
      dialogues: [
        {
          texte: [
            "Salutations ! Je veille sur les chevaux du château.",
            "Un jour, peut-être, tu monteras toi aussi un destrier de nos écuries…",
          ],
        },
      ],
    },
    {
      id: 'hugues', nom: 'Hugues', role: 'Garde du donjon', sprite: 'garde',
      x: 1160, y: 380, flip: true,
      dialogues: [
        { texte: ['On ne passe pas ! Le capitaine est en pleine réunion.', 'Reviens une autre fois, voyageur.'] },
      ],
    },
  ],
};
