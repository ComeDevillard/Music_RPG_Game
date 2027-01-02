// ============================================================
//  SCÈNE : Devant le château (hors des murs)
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
//                fleche: [x, y, 'haut'|'bas'|'gauche'|'droite'] = la flèche qui
//                montre le passage (elle se cache si "si" est faux, sauf avec un gardien)
//                si + ferme : message affiché tant que les conditions sont fausses
//                si + gardien : la sortie ne s'ouvre que si les conditions
//                sont vraies, sinon ce personnage nous parle
//  - pnj       : les personnages non joueurs
//                (taille: 0.7 = plus petit que les autres, pour un enfant ;
//                fixe: true = ne se tourne pas vers le héros ;
//                ombre: false = sans ombre au sol, pour un personnage assis)
//                dialogues : le premier dont les conditions "si" sont vraies.
//                cle = le texte, dans data/textes.js. quete: true = médaillon doré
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
    { x: 785, y: 140, w: 100, h: 60, vers: 'rue', arrivee: [833, 885], nom: 'Entrer dans la cité', si: ['flag:bertrand2'], gardien: 'bertrand', fleche: [835, 205, 'haut'] },
    { x: 700, y: 911, w: 275, h: 30, vers: 'salle_roi', arrivee: [1540, 560], si: ['objets:11'], fleche: [838, 890, 'bas'], ferme: 'Ta mission commence à peine : pas question de rentrer les mains vides !', nom: 'Vers ta cité' },
  ],

  pnj: [
    {
      id: 'bertrand', nom: 'Bertrand', role: 'Garde de la porte', sprite: 'chevalier_lion',
      x: 1030, y: 580, flip: true,
      dialogues: [
        { si: ['objets:11'], cle: 'bertrandFin' },
        { si: ['flag:bertrand2'], cle: 'bertrandManque' },
        { si: ['flag:renaud'], cle: 'bertrand2', quete: true },
        { si: ['flag:bertrand1'], cle: 'bertrandAttend' },
        { cle: 'bertrand1', quete: true },
      ],
    },
    {
      id: 'thibaud', nom: "Thibaud", role: "Garde de la porte", sprite: 'garde_lion',
      x: 640, y: 580,
      dialogues: [
        { cle: 'thibaud' },
      ],
    },
    {
      id: 'renaud', nom: 'Renaud', role: 'Joueur de tambourin', sprite: 'tambourin_cape',
      x: 450, y: 690, musicien: true,
      dialogues: [
        { si: ['flag:renaud'], cle: 'renaudApres' },
        { si: ['flag:bertrand1'], cle: 'renaud', quete: true },
        { cle: 'renaud' },
      ],
    },
  ],
};
