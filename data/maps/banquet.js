// ============================================================
//  SCÈNE : Salle du banquet
//  Le seigneur et sa dame sont assis derrière la table d'honneur,
//  les convives derrière la grande table du fond.
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.banquet = {
  nom: 'Salle du banquet',
  nomCarte: 'Banquet',
  carte: [2, 0],
  fond: 'assets/backgrounds/banquet.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 150,
  musique: { fichier: 'assets/music/trotto.mp3', style: 'banquet' }, // en attendant la musique du troubadour
  depart: [190, 560],

  marchable: [
    [
      [40, 475], [150, 478], [160, 428], [215, 428], [240, 358], [1300, 365], [1320, 500], [1375, 652],
      [185, 655], [185, 690], [165, 845], [225, 878], [1400, 878], [1445, 845], [1435, 705], [1530, 698],
      [1640, 705], [1660, 760], [1660, 941], [20, 941], [20, 830], [40, 640],
    ],
  ],
  bloque: [
    // les grands chandeliers
    [[104, 665], [168, 665], [168, 798], [104, 798]],
    [[1562, 755], [1640, 755], [1640, 808], [1562, 808]],
  ],

  premierPlan: [
    // la grande table du fond (cache les jambes des convives)
    { base: 300, forme: [[262, 212], [1278, 212], [1300, 325], [1285, 330], [1270, 312], [262, 318], [250, 330], [244, 322]] },
    // la table d'honneur (devant le seigneur et sa dame)
    { base: 700, forme: [[1324, 283], [1432, 283], [1446, 372], [1478, 487], [1494, 490], [1521, 655], [1410, 690], [1394, 600], [1380, 604], [1334, 455], [1338, 400], [1308, 388]] },
  ],

  sorties: [
    { x: 10, y: 475, w: 60, h: 160, vers: 'haute_cour', arrivee: [500, 238], nom: 'Haute cour' },
  ],

  pnj: [
    {
      id: 'tibo', nom: 'Tibo', role: 'Bouffon', sprite: 'bouffon',
      x: 420, y: 600,
      dialogues: [
        { cle: 'tibo' },
      ],
    },
    {
      id: 'gautier', nom: 'Gautier', role: 'Serviteur', sprite: 'aubergiste',
      x: 1230, y: 460, flip: true,
      dialogues: [
        { cle: 'gautier' },
      ],
    },
    {
      id: 'troubadour', nom: "Le troubadour", role: "Poète et musicien", sprite: 'troubadour',
      x: 830, y: 570, musicien: true,
      dialogues: [
        { cle: 'troubadour', quete: true },
      ],
    },
    {
      id: 'luth', nom: "Aymeric", role: "Joueur de luth", sprite: 'luth',
      x: 610, y: 530, musicien: true,
      dialogues: [
        { cle: 'aymeric', quete: true },
      ],
    },
    {
      id: 'psalterion', nom: "Éléonore", role: "Joueuse de psaltérion", sprite: 'psalterion',
      x: 720, y: 465, musicien: true,
      dialogues: [
        { cle: 'eleonore', quete: true },
      ],
    },
    {
      id: 'rebec', nom: "Guilhem", role: "Joueur de rebec", sprite: 'rebec',
      x: 940, y: 465, musicien: true, flip: true,
      dialogues: [
        { cle: 'guilhem', quete: true },
      ],
    },
    {
      id: 'flute', nom: "Alix", role: "Joueuse de flûte", sprite: 'flute',
      x: 1050, y: 530, musicien: true, flip: true,
      dialogues: [
        { cle: 'alix', quete: true },
      ],
    },
    // à la table d'honneur
    {
      id: 'dame_cite', nom: "Dame Mathilde", role: "Dame de la cité", sprite: 'dame_cite',
      x: 1510, y: 464, taille: 1.3, fixe: true, ombre: false,
      dialogues: [
        { si: ['flag:troubadour'], cle: 'dame_cite' },
        { cle: 'seigneurFache' },
      ],
    },
    {
      id: 'seigneur_cite', nom: "Le seigneur de la cité", role: "Maître des lieux", sprite: 'seigneur_cite',
      x: 1538, y: 588, taille: 1.66, fixe: true, ombre: false,
      dialogues: [
        { si: ['flag:seigneurInvite'], cle: 'seigneurApres' },
        { si: ['flag:troubadour'], cle: 'seigneurInvite', quete: true },
        { cle: 'seigneurFache' },
      ],
    },
    // les convives
    {
      id: 'comtesse', nom: "La comtesse douairière", role: "Convive", sprite: 'comtesse',
      x: 470, y: 288,
      dialogues: [
        { cle: 'comtesse' },
      ],
    },
    {
      id: 'baron', nom: "Le baron", role: "Convive", sprite: 'baron',
      x: 790, y: 288,
      dialogues: [
        { cle: 'baron' },
      ],
    },
    {
      id: 'aristocrate', nom: "Damoiselle Blanche", role: "Convive", sprite: 'aristocrate_rose',
      x: 890, y: 288, flip: true,
      dialogues: [
        { cle: 'aristocrate' },
      ],
    },
  ],
};
