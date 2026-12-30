// ============================================================
//  SCÈNE : Devant le château (départ du jeu, hors des murs)
//
//  Toutes les positions sont en pixels sur l'image de fond
//  (1672 x 941). Astuce : active "Mode créateur" dans les
//  paramètres, puis clique dans le décor pour voir les
//  coordonnées du point cliqué.
//
//  - nomCarte  : nom court affiché sur la carte (facultatif)
//  - carte     : [colonne, ligne] de la scène sur la carte, comme sur le schéma
//  - marchable : polygones où le personnage peut marcher
//  - bloque    : polygones interdits à l'intérieur (rochers, tables…)
//  - premierPlan : morceaux du décor redessinés DEVANT les personnages
//                dont les pieds sont plus haut que "base" (arches, piliers…)
//  - sorties   : rectangles qui emmènent vers une autre scène
//                (vers + arrivee) ou qui affichent un message (ferme).
//                porte: true affiche une flèche au-dessus de la porte
//                (fleche: [x, y] = position de la pointe, facultatif)
//  - pnj       : les personnages non joueurs
//                (taille: 0.7 = plus petit que les autres, pour un enfant ;
//                fixe: true = ne se tourne pas vers le héros ;
//                ombre: false = sans ombre au sol, pour un personnage assis)
//  - taillePersonnages : hauteur des personnages en pixels du décor
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.devant_chateau = {
  nom: 'Devant le château',
  carte: [2, 4],
  fond: 'assets/backgrounds/devant_chateau.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 110,
  musique: { style: 'ambiance' }, // pas de musique ici : vent et oiseaux
  depart: [840, 800],

  marchable: [
    // le pont-levis
    [[790, 200], [882, 200], [890, 222], [935, 225], [935, 520], [735, 520], [735, 225], [782, 222]],
    // le chemin et la prairie
    [
      [260, 512], [1400, 505], [1370, 580], [1470, 680], [1560, 800], [1500, 870], [1380, 941],
      [250, 941], [270, 870], [185, 745], [200, 640], [248, 560],
    ],
  ],
  bloque: [
    // les rochers
    [[245, 555], [355, 555], [360, 650], [245, 650]],
    [[1280, 605], [1360, 605], [1360, 660], [1280, 660]],
    [[190, 810], [265, 810], [265, 860], [190, 860]],
    // les piliers au bout du pont
    [[683, 420], [714, 420], [714, 505], [683, 505]],
    [[958, 420], [990, 420], [990, 505], [958, 505]],
  ],

  sorties: [
    { x: 785, y: 140, w: 100, h: 60, vers: 'rue', arrivee: [833, 885], nom: 'Entrer dans la cité' },
    { x: 700, y: 911, w: 275, h: 30, ferme: 'Ta mission commence à peine : pas question de rentrer les mains vides !', nom: 'Vers ta cité' },
  ],

  pnj: [
    {
      id: 'bertrand', nom: 'Bertrand', role: 'Garde de la porte', sprite: 'chevalier_lion',
      x: 1030, y: 580, flip: true,
      dialogues: [
        {
          texte: [
            'Halte-là, voyageur ! Oh… tu as une bonne tête, toi.',
            'Passe le pont-levis et suis la rue : le marché est sur ta gauche, la haute cour tout au bout.',
          ],
        },
      ],
    },
    {
      id: 'thibaud', nom: "Thibaud", role: "Garde de la porte", sprite: 'garde_lion',
      x: 640, y: 580,
      dialogues: [
        {
          texte: [
            "Rouge et or, le lion dressé : ce sont les couleurs de notre seigneur.",
            "Chez nous, on entend la musique jusque sur les remparts !",
          ],
        },
      ],
    },
  ],
};
