// ============================================================
//  SCÈNE : Devant l'entrée de la haute cour
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.entree_haute_cour = {
  nom: "Devant l'entrée de la haute cour",
  nomCarte: 'Entrée haute cour',
  carte: [2, 2],
  fond: 'assets/backgrounds/entree_haute_cour.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 120,
  musique: { style: 'ambiance' },
  depart: [826, 700],

  marchable: [
    [
      [40, 348], [255, 350], [410, 355], [520, 354], [620, 362], [700, 362], [762, 338], [765, 300], [902, 300],
      [905, 338], [968, 362], [1040, 362], [1170, 358], [1222, 400], [1300, 442], [1410, 498], [1530, 535],
      [1590, 545], [1590, 660], [1480, 745], [1350, 768], [1010, 768], [985, 828], [938, 850], [938, 941],
      [714, 941], [690, 828], [650, 760], [430, 748], [425, 700], [365, 620], [290, 565], [160, 590], [100, 590],
    ],
  ],
  bloque: [
    // la maison de gauche
    [[0, 305], [150, 430], [132, 600], [0, 600]],
  ],

  sorties: [
    { x: 40, y: 348, w: 130, h: 240, vers: 'abbaye', arrivee: [1570, 470], nom: "Place de l'abbaye" },
    { x: 714, y: 901, w: 224, h: 40, vers: 'rue', arrivee: [895, 110], nom: 'Rue étroite' },
    { x: 765, y: 230, w: 137, h: 75, vers: 'haute_cour', arrivee: [830, 890], nom: 'Haute cour' },
  ],

  pnj: [
    {
      id: 'aldric', nom: 'Sire Aldric', role: 'Chevalier', sprite: 'chevalier_bleu',
      x: 1030, y: 420, flip: true,
      dialogues: [
        { texte: ['Salutations ! Derrière cette porte se trouve la haute cour de notre seigneur.', 'Un grand banquet se prépare au logis seigneurial.'] },
      ],
    },
    {
      id: 'garde_gauche', nom: "Garin", role: "Garde du château", sprite: 'garde_lion',
      x: 715, y: 395,
      dialogues: [
        {
          texte: [
            "Le seigneur reçoit ce soir. Tiens-toi bien dans la haute cour.",
          ],
        },
      ],
    },
    {
      id: 'garde_droite', nom: "Renier", role: "Garde du château", sprite: 'garde_lion',
      x: 950, y: 395, flip: true,
      dialogues: [
        {
          texte: [
            "On n'entre pas l'arme à la main dans la haute cour !",
          ],
        },
      ],
    },
    {
      id: 'garde_capitaine', nom: "Hugues", role: "Capitaine des gardes", sprite: 'garde_lion',
      x: 610, y: 450,
      dialogues: [
        {
          texte: [
            "Trois gardes à cette porte, jour et nuit : c'est l'ordre du seigneur.",
          ],
        },
      ],
    },
  ],
};
