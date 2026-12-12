// ============================================================
//  ZONE : Ruelle des artisans
// ============================================================
G.MAPS = G.MAPS || {};

G.MAPS.ruelle = {
  nom: 'Ruelle des artisans',
  fond: 'assets/backgrounds/ruelle.jpg',
  largeur: 1672,
  hauteur: 941,
  taillePersonnages: 130,
  musique: {
    fichier: 'assets/music/la-rotta.mp3', // « La Rotta » pour toutes les zones extérieures
    style: 'ruelle',
  },
  depart: [840, 480],

  marchable: [
    [[0, 348], [1672, 348], [1672, 600], [0, 600]],
  ],
  bloque: [],

  sorties: [
    { x: 1632, y: 348, w: 40, h: 252, vers: 'place', arrivee: [70, 470], nom: 'Place du puits' },
    { x: 0, y: 348, w: 40, h: 252, ferme: 'Ce chemin mène aux champs… il sera bientôt accessible !', nom: 'Vers les champs' },
    { x: 285, y: 320, w: 70, h: 40, ferme: 'La porte est fermée à clé.', nom: 'Maison' },
    { x: 625, y: 320, w: 70, h: 40, ferme: 'Personne ne répond… La porte est fermée.', nom: 'Maison' },
    { x: 915, y: 310, w: 80, h: 45, ferme: 'Le portail du potager est verrouillé.', nom: 'Potager' },
    { x: 1160, y: 320, w: 70, h: 40, ferme: 'On entend quelqu’un ronfler derrière la porte…', nom: 'Maison' },
  ],

  pnj: [
    {
      id: 'marthe', nom: 'Marthe', role: 'Marchande de fruits', sprite: 'marchande_fruits',
      x: 520, y: 420,
      dialogues: [
        {
          si: ['active:troupe', '!objectif:troupe.trouver_fergus'],
          texte: ['Fergus ? Il est juste là, il goûte toutes mes pommes une par une !', 'Dis-lui que ses amis l’attendent.'],
        },
        {
          texte: [
            'Bonjour ! Tu veux une pomme ? Elles viennent de mon verger, au bout du chemin.',
            "La ruelle n'est pas bien riche, mais on y vit heureux.",
          ],
        },
      ],
    },
    {
      id: 'fergus', nom: 'Fergus', role: 'Joueur de cornemuse', sprite: 'cornemuse',
      x: 720, y: 470,
      visibleSi: ['!flag:fergus_sur_scene'],
      dialogues: [
        {
          si: ['active:troupe'],
          texte: [
            'Hein ? Lucas me cherche ? Par ma cornemuse… j’ai complètement oublié l’heure !',
            "J'y cours tout de suite ! Préviens-le que j'arrive !",
          ],
          effets: ['objectif:troupe.trouver_fergus', 'flag:fergus_sur_scene'],
        },
        { texte: ['Mmmh… ces pommes sont délicieuses. Je reste encore un peu.'] },
      ],
    },
    {
      id: 'mathurin', nom: 'Le vieux Mathurin', role: 'Ancien du village', sprite: 'vieil_homme',
      x: 1300, y: 400,
      dialogues: [
        { texte: ["De mon temps, on dansait la rotta jusqu'au lever du soleil !", "Ah… mes jambes ne suivent plus, mais mes oreilles, si."] },
      ],
    },
    {
      id: 'colin', nom: 'Colin', role: 'Apprenti charpentier', sprite: 'apprenti',
      x: 1050, y: 560,
      dialogues: [
        { texte: ["Mon maître dit qu'un bon charpentier doit avoir le rythme, comme un musicien : toc, toc, toc !"] },
      ],
    },
  ],
};
