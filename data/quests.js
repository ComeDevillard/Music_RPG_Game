// ============================================================
//  LES MISSIONS
//  Chaque mission a un titre, une description et des objectifs.
//  Un objectif avec "visite: 'id_zone'" se valide tout seul
//  quand on entre dans cette zone.
//  Les autres objectifs se valident dans les dialogues des
//  personnages (voir "effets" dans data/maps/*.js).
// ============================================================
window.G = window.G || {};

G.QUESTS = {
  // Mission provisoire : elle fait visiter les 8 scènes, en attendant
  // les missions du scénario (instruments, bréviaire, banquet…).
  decouverte: {
    titre: 'Découvrir la cité',
    description: "Ton seigneur est jaloux : la cité voisine est réputée pour sa musique. Il t'y envoie comme espion. Commence par repérer les lieux !",
    objectifs: [
      { id: 'rue', texte: 'Franchir le pont-levis et entrer dans la cité', visite: 'rue' },
      { id: 'marche', texte: 'Trouver la place du marché', visite: 'marche' },
      { id: 'abbaye', texte: "Trouver la place de l'abbaye", visite: 'abbaye' },
      { id: 'eglise', texte: "Entrer dans l'église", visite: 'eglise' },
      { id: 'entree_haute_cour', texte: "Repérer l'entrée de la haute cour", visite: 'entree_haute_cour' },
      { id: 'haute_cour', texte: 'Entrer dans la haute cour', visite: 'haute_cour' },
      { id: 'banquet', texte: "Monter l'escalier jusqu'à la salle du banquet", visite: 'banquet' },
    ],
    fin: 'Tu connais maintenant toute la cité !',
  },
};

// Scène de départ et mission(s) données dès le début de la partie
G.START_MAP = 'devant_chateau';
G.START_QUESTS = ['decouverte'];
