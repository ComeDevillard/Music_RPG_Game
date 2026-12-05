// ============================================================
//  ZONE : Ruelle des artisans (maisons modestes)
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.ruelle = {
  nom: 'Ruelle des artisans',
  fond: 'assets/backgrounds/ruelle.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 115,
  musique: {
    fichier: 'assets/music/la-rotta.mp3', // « La Rotta » pour toutes les zones extérieures
    style: 'ruelle',
  },
  depart: [800, 520],

  marchable: [
    [
      [110, 0], [300, 0], [390, 90], [560, 175], [760, 252], [800, 322], [990, 352],
      [1110, 352], [1240, 392], [1440, 418], [1440, 500], [1660, 596], [1672, 600],
      [1672, 760], [1580, 830], [1560, 941], [1150, 941], [1150, 900], [700, 762],
      [560, 782], [380, 662], [200, 602], [0, 547], [0, 472], [150, 402], [170, 252],
      [100, 122],
    ],
  ],
  bloque: [],

  sorties: [
    { x: 1170, y: 890, w: 380, h: 51, vers: 'place', arrivee: [170, 110], nom: 'Place de la fontaine' },
    { x: 110, y: 0, w: 190, h: 30, ferme: 'Ce chemin mène aux champs… il sera bientôt accessible !', nom: 'Vers les champs' },
    { x: 1020, y: 325, w: 70, h: 40, ferme: 'La porte est fermée à clé.', nom: 'Maison' },
    { x: 1460, y: 505, w: 60, h: 50, ferme: 'Personne ne répond… La porte est fermée.', nom: 'Maison' },
  ],

  pnj: [
    {
      id: 'marthe', nom: 'Marthe', role: 'Paysanne', sprite: 'paysanne',
      x: 560, y: 430,
      dialogues: [
        {
          si: ['active:troupe', '!objectif:troupe.trouver_fergus'],
          texte: ['Fergus ? Il est juste là, il goûte toutes mes pommes une par une !', 'Dis-lui que ses amis l’attendent.'],
        },
        {
          texte: [
            'Bonjour ! Tu veux une pomme ? Elles viennent de mon verger, au bout du chemin.',
            "La ruelle n'est pas bien riche, mais on y vit heureux.",
          ],
        },
      ],
    },
    {
      id: 'fergus', nom: 'Fergus', role: 'Joueur de cornemuse', sprite: 'cornemuse',
      x: 1000, y: 640, flip: true,
      visibleSi: ['!flag:fergus_sur_scene'],
      dialogues: [
        {
          si: ['active:troupe'],
          texte: [
            'Hein ? Lise me cherche ? Par ma cornemuse… j’ai complètement oublié l’heure !',
            "J'y cours tout de suite ! Préviens-la que j'arrive !",
          ],
          effets: ['objectif:troupe.trouver_fergus', 'flag:fergus_sur_scene'],
        },
        { texte: ['Mmmh… ces pommes sont délicieuses. Je reste encore un peu.'] },
      ],
    },
  ],
};
