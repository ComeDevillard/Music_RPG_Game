// ============================================================
//  ZONE : Place du puits (centre du village)
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.place = {
  nom: 'Place du puits',
  fond: 'assets/backgrounds/place.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 105,
  musique: {
    fichier: 'assets/music/la-rotta.mp3', // « La Rotta » pour toutes les zones extérieures
    style: 'place',
  },
  depart: [840, 680],

  marchable: [
    [
      [750, 0], [935, 0], [945, 190], [1100, 195], [1200, 250], [1350, 295], [1450, 305],
      [1460, 390], [1672, 395], [1672, 540], [1470, 545], [1460, 600], [1260, 650],
      [1200, 700], [1000, 800], [985, 941], [700, 941], [690, 800], [600, 780], [460, 700],
      [420, 640], [210, 600], [200, 550], [0, 545], [0, 400], [200, 395], [215, 330],
      [260, 300], [580, 240], [600, 195], [745, 190],
    ],
  ],
  bloque: [
    // le puits
    [[690, 480], [760, 420], [840, 405], [920, 420], [990, 480], [980, 530], [900, 560], [770, 560], [690, 530]],
  ],

  sorties: [
    { x: 700, y: 900, w: 285, h: 41, vers: 'allee', arrivee: [830, 90], nom: 'Grande allée' },
    { x: 0, y: 400, w: 40, h: 145, vers: 'ruelle', arrivee: [1590, 470], nom: 'Ruelle des artisans' },
    { x: 750, y: 0, w: 185, h: 40, vers: 'lices', arrivee: [840, 870], nom: 'Les lices' },
    { x: 1632, y: 395, w: 40, h: 145, ferme: 'Le marché aux bestiaux ouvrira bientôt…', nom: 'Vers le marché' },
  ],

  pnj: [
    {
      id: 'aldo', nom: 'Aldo', role: 'Crieur public', sprite: 'artisan_bordeaux',
      x: 560, y: 470,
      dialogues: [
        {
          texte: [
            "Oyez, oyez ! Ce puits est le cœur du village : tout le monde vient y chercher de l'eau… et des nouvelles !",
            "Au nord, les lices où s'entraînent les chevaliers, puis le château. À l'ouest, la ruelle des artisans.",
          ],
        },
      ],
    },
    {
      id: 'tibo', nom: 'Tibo', role: 'Bouffon', sprite: 'bouffon',
      x: 1130, y: 520,
      dialogues: [
        { texte: ['Hé hé ! Sais-tu pourquoi les musiciens n’ont jamais froid ?', '… Parce qu’ils ont toujours des notes « chaudes » ! Hi hi hi !'] },
      ],
    },
    {
      id: 'renaud', nom: 'Renaud', role: 'Musicien des rues', sprite: 'tambourin_cape',
      x: 1050, y: 330, musicien: true,
      dialogues: [
        { texte: ["Le tambourin, c'est un petit tambour avec des cymbalettes. On le frappe, on le secoue… et tout le monde se met à danser !"] },
      ],
    },
    {
      id: 'agnes', nom: 'Agnès', role: 'Habitante', sprite: 'habitante_olive',
      x: 380, y: 360,
      dialogues: [
        { texte: ["L'eau du puits est bien fraîche aujourd'hui. Tu as soif, petit ?"] },
      ],
    },
  ],
};
