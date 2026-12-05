// ============================================================
//  ZONE : Grande allée (zone de départ)
//
//  Toutes les positions sont en pixels sur l'image de fond
//  (1672 x 941). Astuce : active "Afficher les zones" dans les
//  paramètres, puis clique dans le décor pour voir les
//  coordonnées du point cliqué.
//
//  - marchable : polygones où le personnage peut marcher
//  - bloque    : polygones interdits à l'intérieur (fontaine, puits…)
//  - sorties   : rectangles qui emmènent vers une autre zone
//                (vers + arrivee) ou qui affichent un message (ferme).
//                porte: true affiche une flèche au-dessus de la porte
//                (fleche: [x, y] = position de la pointe, facultatif)
//  - pnj       : les personnages non joueurs
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.allee = {
  nom: 'Grande allée',
  fond: 'assets/backgrounds/allee.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 105,
  musique: {
    fichier: 'assets/music/la-rotta.mp3', // « La Rotta » pour toutes les zones extérieures
    style: 'allee', // musique de remplacement tant que le fichier MP3 n'existe pas
  },
  depart: [700, 470],

  marchable: [
    [
      [20, 470], [290, 495], [380, 462], [420, 440], [500, 436], [560, 390], [700, 342],
      [820, 302], [880, 278], [980, 242], [1100, 198], [1200, 162], [1320, 126],
      [1440, 84], [1540, 44], [1672, 14],
      [1672, 600], [1560, 650], [1490, 700], [1500, 770], [1620, 830], [1672, 840],
      [1672, 941], [1180, 941], [1020, 880], [1000, 770], [920, 730], [850, 760],
      [830, 800], [560, 740], [480, 680], [470, 640], [400, 610], [330, 600],
      [220, 560], [60, 505],
    ],
  ],
  bloque: [],

  sorties: [
    { x: 405, y: 395, w: 80, h: 50, vers: 'taverne', arrivee: [250, 650], nom: 'Taverne', porte: true, fleche: [445, 318] },
    { x: 1590, y: 0, w: 82, h: 190, vers: 'place', arrivee: [1470, 850], nom: 'Place de la fontaine' },
    { x: 380, y: 560, w: 90, h: 70, ferme: 'Les portes de la ville sont fermées pour le moment.', nom: 'Porte de la ville' },
  ],

  pnj: [
    {
      id: 'bertrand', nom: 'Bertrand', role: 'Garde de la porte', sprite: 'garde',
      x: 560, y: 640,
      dialogues: [
        {
          si: ['!objectif:bienvenue.parler_bertrand'],
          texte: [
            'Halte-là, voyageur ! Oh… tu as une bonne tête, toi.',
            "Bienvenue au Village des Mélodies ! Ici, chaque rue a sa propre musique.",
            "La taverne est juste là, derrière moi. Et si tu suis la grande allée, tu arriveras à la place de la fontaine.",
            "Ouvre ta carte avec le picto 🗺️ si tu te perds. Bonne promenade !",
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
      id: 'gaspard', nom: 'Gaspard', role: 'Marchand de tissus', sprite: 'marchand',
      x: 840, y: 330, flip: true,
      dialogues: [
        {
          texte: [
            "Du velours, de la soie, des broderies de harpes dorées… Le plus beau tissu du royaume !",
            "Hélas, je n'ai encore rien à te vendre. Repasse plus tard, mon étal sera bientôt prêt.",
          ],
        },
      ],
    },
  ],
};
