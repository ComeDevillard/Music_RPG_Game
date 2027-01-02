// ============================================================
//  SCÈNE : Salle du banquet
//  Le seigneur et sa dame sont assis derrière la table d'honneur,
//  les convives des deux côtés des grandes tables.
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
  musique: { son: 'banquet', style: 'banquet' },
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
    { base: 320, forme: [[262, 212], [1278, 212], [1300, 325], [1285, 330], [1270, 312], [262, 318], [250, 330], [244, 322]] },
    // la grande table du devant
    { base: 810, forme: [[196, 694], [1418, 694], [1440, 822], [1425, 838], [1405, 806], [205, 812], [186, 846], [170, 838]] },
    // la table d'honneur (devant le seigneur et sa dame)
    { base: 700, forme: [[1324, 283], [1432, 283], [1446, 372], [1478, 487], [1494, 490], [1521, 655], [1410, 690], [1394, 600], [1380, 604], [1334, 455], [1338, 400], [1308, 388]] },
  ],

  sorties: [
    { x: 10, y: 475, w: 60, h: 160, vers: 'haute_cour', arrivee: [500, 238], nom: 'Haute cour', fleche: [60, 545, 'gauche'] },
  ],

  pnj: [
    {
      id: 'tibo', nom: 'Tibo', role: 'Bouffon', sprite: 'bouffon',
      x: 420, y: 600,
      dialogues: [
        { cle: 'tibo', quete: true }, // à ne pas confondre avec le troubadour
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
    // les convives attablés, par deux : ceux de dos sont assis sur les bancs,
    // les autres sont assis de l'autre côté de la table, qui cache leurs jambes
    // table du fond
    {
      id: 'foulques_remi', nom: "Foulques et Rémi", role: "Convives", sprite: 'convives_discussion',
      x: 414, y: 354, taille: 1.28, fixe: true, ombre: false,
      dialogues: [
        { cle: 'foulques_remi' },
      ],
    },
    {
      id: 'hermine_enguerrand', nom: "Hermine et Enguerrand", role: "Convives nobles", sprite: 'convives_nobles_dos',
      x: 897, y: 354, taille: 1.21, fixe: true, ombre: false,
      dialogues: [
        { cle: 'hermine_enguerrand' },
      ],
    },
    {
      id: 'gauvain_isaure', nom: "Gauvain et Isaure", role: "Convives nobles", sprite: 'convives_nobles_cape',
      x: 669, y: 354, taille: 1.24, fixe: true, ombre: false,
      dialogues: [
        { cle: 'gauvain_isaure' },
      ],
    },
    {
      id: 'josselin_gontran', nom: "Josselin et Gontran", role: "Convives", sprite: 'convives_rire',
      x: 545, y: 305, taille: 1.19, fixe: true, ombre: false,
      dialogues: [
        { cle: 'josselin_gontran' },
      ],
    },
    {
      id: 'duc_duchesse', nom: "Le duc et la duchesse", role: "Invités d’honneur", sprite: 'convives_nobles_face',
      x: 1160, y: 305, taille: 1.23, fixe: true, ombre: false,
      dialogues: [
        { cle: 'duc_duchesse' },
      ],
    },
    // table du devant
    {
      id: 'ysabel_flore', nom: "Ysabel et Flore", role: "Convives", sprite: 'convives_amies',
      x: 352, y: 873, taille: 1.27, fixe: true, ombre: false,
      dialogues: [
        { cle: 'ysabel_flore' },
      ],
    },
    {
      id: 'helvise_odeline', nom: "Helvise et Odeline", role: "Convives", sprite: 'convives_banc_bleue_verte',
      x: 643, y: 873, taille: 1.35, fixe: true, ombre: false,
      dialogues: [
        { cle: 'helvise_odeline' },
      ],
    },
    {
      id: 'gilles_thierry', nom: "Gilles et le vieux Thierry", role: "Convives", sprite: 'convives_pain_coupe',
      x: 1277, y: 873, taille: 1.26, fixe: true, ombre: false,
      dialogues: [
        { cle: 'gilles_thierry' },
      ],
    },
    {
      id: 'oriane_beatrix', nom: "Oriane et Béatrix", role: "Convives", sprite: 'convives_reveuses',
      x: 520, y: 795, taille: 1.24, fixe: true, ombre: false,
      dialogues: [
        { cle: 'oriane_beatrix' },
      ],
    },
    {
      id: 'aude_mahaut', nom: "Dame Aude et Mahaut", role: "Convives", sprite: 'convives_confidence',
      x: 925, y: 795, taille: 1.27, fixe: true, ombre: false,
      dialogues: [
        { cle: 'aude_mahaut' },
      ],
    },
  ],
};

// Images proposées dans l'atelier sans être placées dans une scène
G.IMAGES_EN_PLUS = ['convives_banc_bleue_verte_2'];
