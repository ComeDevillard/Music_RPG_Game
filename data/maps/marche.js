// ============================================================
//  SCÈNE : Place du marché
//  Les ménestrels jouent « La Rotta ». Chacun présente son
//  instrument (textes du professeur de musique).
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.marche = {
  nom: 'Place du marché',
  carte: [1, 3],
  fond: 'assets/backgrounds/marche.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 120,
  musique: { fichier: 'assets/music/la-rotta.mp3', style: 'marche' }, // style = remplacement si le fichier manque
  depart: [865, 640],

  marchable: [
    [
      [825, 0], [955, 0], [990, 130], [1000, 240], [1040, 342], [1085, 365], [1180, 398], [1230, 408],
      [1312, 408], [1400, 378], [1430, 345], [1515, 332], [1545, 270], [1560, 240], [1620, 240], [1615, 350],
      [1598, 410], [1585, 500], [1560, 720], [1545, 818], [1440, 795], [1000, 850], [995, 941], [735, 941],
      [650, 880], [600, 848], [380, 792], [180, 742], [75, 722], [190, 705], [225, 668], [295, 575], [295, 472],
      [390, 500], [455, 494], [560, 450], [620, 437], [730, 399], [760, 365], [762, 280], [778, 190],
    ],
  ],
  bloque: [
    // l'étal de pain et fromage
    [[1155, 580], [1255, 498], [1480, 540], [1485, 640], [1460, 720], [1410, 800], [1320, 800], [1160, 740]],
    // la charrette de paille
    [[1080, 745], [1235, 745], [1235, 842], [1080, 842]],
  ],

  sorties: [
    { x: 825, y: 0, w: 135, h: 40, vers: 'abbaye', arrivee: [795, 865], nom: "Place de l'abbaye" },
    { x: 1562, y: 240, w: 55, h: 120, vers: 'rue', arrivee: [170, 400], nom: 'Rue étroite' },
    { x: 735, y: 911, w: 260, h: 30, ferme: 'Cette ruelle est une impasse.', nom: 'Impasse' },
  ],

  pnj: [
    {
      id: 'jehan', nom: 'Jehan', role: 'Joueur de chalémie', sprite: 'chalemie',
      x: 640, y: 600, musicien: true,
      dialogues: [
        { texte: ["Voici ma chalémie, l'ancêtre du hautbois.", "C'est un instrument à vent en bois, au son très puissant. C'est moi qui joue la mélodie !"] },
      ],
    },
    {
      id: 'mathis', nom: 'Mathis', role: 'Joueur de tambour', sprite: 'tambour',
      x: 750, y: 545, musicien: true,
      dialogues: [
        { texte: ['Mon tambour a une peau de chèvre tendue par des cordes. Je la frappe avec des baguettes.', "C'est lui qui donne le rythme !"] },
      ],
    },
    {
      id: 'lucas', nom: 'Lucas', role: 'Joueur de tambourin', sprite: 'tambourin',
      x: 980, y: 545, musicien: true, flip: true,
      dialogues: [
        { texte: ['Le tambourin est une percussion plus légère que le tambour : une peau de chèvre et des cymbalettes qui tintent.'] },
      ],
    },
    {
      id: 'fergus', nom: 'Fergus', role: 'Joueur de cornemuse', sprite: 'cornemuse',
      x: 1090, y: 600, musicien: true, flip: true,
      dialogues: [
        {
          texte: [
            "La cornemuse est l'un des instruments les plus répandus du monde médiéval, de l'Europe du Nord au Maghreb !",
            "Je gonfle le sac d'air. En se dégonflant, il fait sonner un ou plusieurs bourdons : des notes tenues, sans arrêt.",
            "Et au bout, une autre flûte me permet de jouer la mélodie.",
          ],
        },
      ],
    },
    {
      id: 'gaspard', nom: 'Gaspard', role: "Marchand d'étoffes", sprite: 'marchand_tissus',
      x: 345, y: 620,
      dialogues: [
        { texte: ["J'adore ce groupe de ménestrels ! Je vends de belles étoffes de soie rouge.", 'Repasse me voir bientôt, nous parlerons affaires…'] },
      ],
    },
    {
      id: 'marthe', nom: 'Marthe', role: 'Marchande de fruits', sprite: 'marchande_fruits',
      x: 560, y: 505,
      dialogues: [
        { texte: ['Des pommes, des poires, de beaux légumes ! Tout vient de mon verger.'] },
      ],
    },
    {
      id: 'anselme', nom: "Anselme", role: "Joueur de vielle à roue", sprite: 'vielle',
      x: 865, y: 525, musicien: true,
      dialogues: [
        {
          texte: [
            "Voici la vielle à roue, un instrument à cordes. Je tourne la manivelle : une roue frotte contre les cordes et produit le son.",
            "Le clavier me permet de jouer différentes notes, au-dessus d'une note tenue : le bourdon.",
          ],
        },
      ],
    },
    {
      id: 'isabeau', nom: "Isabeau", role: "Danseuse", sprite: 'danseuse',
      x: 800, y: 760, musicien: true,
      dialogues: [
        {
          texte: [
            "Entre dans la farandole ! On se donne la main et on suit le premier de la file.",
          ],
        },
      ],
    },
    {
      id: 'guillot', nom: "Guillot", role: "Danseur", sprite: 'danseur',
      x: 885, y: 760, musicien: true,
      dialogues: [
        {
          texte: [
            "Quand le tambour accélère, mes pieds vont plus vite que ma tête !",
          ],
        },
      ],
    },
    {
      id: 'robin', nom: "Robin", role: "Petit curieux", sprite: 'garcon',
      x: 560, y: 720, taille: 0.78,
      dialogues: [
        {
          texte: [
            "Oh ! Tu as vu la grosse cornemuse ? On dirait qu'elle respire !",
          ],
        },
      ],
    },
    {
      id: 'aelis', nom: "Aélis", role: "Marchande de pain", sprite: 'villageoise_pains',
      x: 1105, y: 700, flip: true,
      dialogues: [
        {
          texte: [
            "Du pain tout chaud ! Prends des forces avant de danser.",
          ],
        },
      ],
    },
  ],
};
