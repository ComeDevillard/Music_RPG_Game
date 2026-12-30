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
        { texte: ['Hé hé ! Sais-tu pourquoi les musiciens n’ont jamais froid ?', '… Parce qu’ils ont toujours des notes « chaudes » ! Hi hi hi !'] },
      ],
    },
    {
      id: 'renaud', nom: 'Renaud', role: 'Ménestrel', sprite: 'tambourin_cape',
      x: 420, y: 450, musicien: true,
      dialogues: [
        { texte: ['Bienvenue au banquet du seigneur ! Écoute le troubadour : il déclame son poème.'] },
      ],
    },
    {
      id: 'gautier', nom: 'Gautier', role: 'Serviteur', sprite: 'aubergiste',
      x: 1230, y: 460, flip: true,
      dialogues: [
        { texte: ['Pardon, pardon ! Le vin du seigneur ne doit pas attendre.'] },
      ],
    },
    {
      id: 'troubadour', nom: "Le troubadour", role: "Poète et musicien", sprite: 'troubadour',
      x: 830, y: 570, musicien: true,
      dialogues: [
        {
          texte: [
            "Approchez, nobles gens ! Mes vers parlent d'amour, de courage et de courtoisie.",
            "Un troubadour est à la fois poète et musicien : il écrit les paroles et compose la mélodie.",
          ],
        },
      ],
    },
    {
      id: 'luth', nom: "Aymeric", role: "Joueur de luth", sprite: 'luth',
      x: 610, y: 530, musicien: true,
      dialogues: [
        {
          texte: [
            "Voici le luth : une caisse ronde en forme de poire et des cordes que je pince avec une plume.",
            "Il descend de l'oud, un instrument du monde arabe.",
          ],
        },
      ],
    },
    {
      id: 'psalterion', nom: "Éléonore", role: "Joueuse de psaltérion", sprite: 'psalterion',
      x: 720, y: 465, musicien: true,
      dialogues: [
        {
          texte: [
            "Le psaltérion est une caisse de bois plate, tendue de nombreuses cordes.",
            "Je les pince avec une plume dans chaque main.",
          ],
        },
      ],
    },
    {
      id: 'rebec', nom: "Guilhem", role: "Joueur de rebec", sprite: 'rebec',
      x: 940, y: 465, musicien: true, flip: true,
      dialogues: [
        {
          texte: [
            "Le rebec a une forme de poire et trois cordes. Je les frotte avec un archet.",
          ],
        },
      ],
    },
    {
      id: 'flute', nom: "Alix", role: "Joueuse de flûte", sprite: 'flute',
      x: 1050, y: 530, musicien: true, flip: true,
      dialogues: [
        {
          texte: [
            "Ma flûte est taillée dans un seul morceau de bois. Je souffle dans le bec et mes doigts bouchent les trous.",
          ],
        },
      ],
    },
    // à la table d'honneur
    {
      id: 'dame_cite', nom: "Dame Mathilde", role: "Dame de la cité", sprite: 'dame_cite',
      x: 1510, y: 464, taille: 1.3, fixe: true, ombre: false,
      dialogues: [
        {
          texte: [
            "Nos musiciens font la renommée de la cité. Tends l'oreille, chacun a sa voix.",
          ],
        },
      ],
    },
    {
      id: 'seigneur_cite', nom: "Le seigneur de la cité", role: "Maître des lieux", sprite: 'seigneur_cite',
      x: 1538, y: 588, taille: 1.66, fixe: true, ombre: false,
      dialogues: [
        {
          texte: [
            "Mange, bois et écoute ! Ici, nulle fête sans musique.",
          ],
        },
      ],
    },
    // les convives
    {
      id: 'comtesse', nom: "La comtesse douairière", role: "Convive", sprite: 'comtesse',
      x: 470, y: 288,
      dialogues: [
        {
          texte: [
            "J'ai connu bien des banquets, mais aucun n'avait d'aussi bons musiciens.",
          ],
        },
      ],
    },
    {
      id: 'chevalier_parchemin', nom: "Messire Yvain", role: "Chevalier de cour", sprite: 'chevalier_parchemin',
      x: 570, y: 288,
      dialogues: [
        {
          texte: [
            "J'ai apporté un parchemin : j'essaie d'écrire des vers, moi aussi.",
          ],
        },
      ],
    },
    {
      id: 'baron', nom: "Le baron", role: "Convive", sprite: 'baron',
      x: 790, y: 288,
      dialogues: [
        {
          texte: [
            "Ha ! Un bon rôti, un bon vin et un air de luth : que demander de plus ?",
          ],
        },
      ],
    },
    {
      id: 'aristocrate', nom: "Damoiselle Blanche", role: "Convive", sprite: 'aristocrate_rose',
      x: 890, y: 288, flip: true,
      dialogues: [
        {
          texte: [
            "On m'a offert cette rose. Le troubadour y verrait sûrement un poème.",
          ],
        },
      ],
    },
  ],
};
