// ============================================================
//  ZONE : Grande allée (zone de départ, derrière la porte de la ville)
//
//  Toutes les positions sont en pixels sur l'image de fond
//  (1672 x 941). Astuce : active "Mode créateur" dans les
//  paramètres, puis clique dans le décor pour voir les
//  coordonnées du point cliqué.
//
//  - marchable : polygones où le personnage peut marcher
//  - bloque    : polygones interdits à l'intérieur (puits, tables…)
//  - sorties   : rectangles qui emmènent vers une autre zone
//                (vers + arrivee) ou qui affichent un message (ferme).
//                porte: true affiche une flèche au-dessus de la porte
//                (fleche: [x, y] = position de la pointe, facultatif)
//  - pnj       : les personnages non joueurs
//  - taillePersonnages : hauteur des personnages en pixels du décor
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.allee = {
  nom: 'Grande allée',
  fond: 'assets/backgrounds/allee.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 135,
  musique: {
    fichier: 'assets/music/la-rotta.mp3', // « La Rotta » pour toutes les zones extérieures
    style: 'allee', // musique de remplacement si le fichier manque
  },
  depart: [830, 600],

  marchable: [
    [
      [500, 0], [1150, 0], [1185, 120], [1170, 300], [1150, 420], [1260, 470], [1420, 470],
      [1480, 525], [1600, 525], [1640, 560], [1500, 600], [1450, 625], [1340, 700],
      [1115, 700], [1110, 770], [575, 770], [570, 700], [320, 695], [230, 640],
      [270, 600], [260, 470], [300, 395], [400, 390], [460, 300], [430, 160], [450, 0],
    ],
  ],
  bloque: [],

  sorties: [
    { x: 1505, y: 455, w: 90, h: 70, vers: 'taverne', arrivee: [270, 540], nom: 'Taverne', porte: true, fleche: [1550, 305] },
    { x: 500, y: 0, w: 650, h: 40, vers: 'place', arrivee: [842, 870], nom: 'Place du puits' },
    { x: 620, y: 730, w: 440, h: 40, ferme: 'Les portes de la ville sont fermées pour le moment.', nom: 'Porte de la ville' },
  ],

  pnj: [
    {
      id: 'bertrand', nom: 'Bertrand', role: 'Garde de la porte', sprite: 'chevalier_lion',
      x: 1000, y: 700,
      dialogues: [
        {
          si: ['!objectif:bienvenue.parler_bertrand'],
          texte: [
            'Halte-là, voyageur ! Oh… tu as une bonne tête, toi.',
            "Bienvenue au Village des Mélodies ! Ici, chaque rue a sa propre musique.",
            "La taverne est juste là, sur la droite. Et si tu remontes l'allée, tu arriveras à la place du puits.",
            "Ouvre ta carte si tu te perds. Bonne promenade !",
          ],
          effets: ['objectif:bienvenue.parler_bertrand'],
        },
        {
          texte: [
            'Les portes restent fermées tant que le capitaine ne donne pas son accord.',
            "Va donc te réchauffer à la taverne, les musiciens y jouent tous les soirs.",
          ],
        },
      ],
    },
    {
      id: 'gaspard', nom: 'Gaspard', role: 'Marchand de tissus', sprite: 'marchand_tissus',
      x: 520, y: 430,
      dialogues: [
        {
          texte: [
            "Du drap de laine, du lin, des velours… Le plus beau tissu du royaume !",
            "Hélas, je n'ai encore rien à te vendre. Repasse plus tard, mon étal sera bientôt prêt.",
          ],
        },
      ],
    },
    {
      id: 'jeanne', nom: 'Jeanne', role: 'Habitante', sprite: 'habitante_panier',
      x: 340, y: 560,
      dialogues: [
        { texte: ["Je viens d'acheter du pain chez le boulanger. Il paraît que les musiciens de la taverne préparent un grand concert !"] },
      ],
    },
  ],
};
