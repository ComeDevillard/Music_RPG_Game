// ============================================================
//  LE FIL DE L'HISTOIRE
//  G.BUTS : la quête affichée est la première dont les conditions
//  "si" sont vraies. "lieu" sert à l'indice « Où aller » du carnet.
// ============================================================
window.G = window.G || {};

G.BUTS = [
  { si: ['flag:fin'], texte: 'Mission accomplie ! Promène-toi où tu veux' },
  { si: ['objets:11'], texte: 'Rapporte tout à ton seigneur : ressors de la cité par le pont-levis', lieu: 'devant_chateau' },
  { si: ['!flag:bertrand1', '!flag:renaud'], texte: 'Entre dans la cité', lieu: 'devant_chateau' },
  { si: ['!flag:renaud'], texte: "Trouve quelqu'un qui se porte garant de toi", lieu: 'devant_chateau' },
  { si: ['!flag:bertrand2'], texte: 'Retourne voir Bertrand, le garde', lieu: 'devant_chateau' },
  { si: ['!scene:marche'], texte: 'Récupère les instruments des ménestrels', lieu: 'marche', reste: 'marche' },
  { si: ['!flag:gaspard'], texte: 'Trouve une tenue pour le banquet', lieu: 'marche' },
  { si: ['!scene:eglise'], texte: 'Trouve le chant des moines', lieu: 'eglise' },
  { si: ['!flag:hugues2'], texte: 'Entre dans la haute cour', lieu: 'entree_haute_cour' },
  { si: ['!visite:banquet'], texte: "Monte l'escalier jusqu'au banquet", lieu: 'haute_cour' },
  { si: ['!scene:banquet'], texte: 'Récupère les instruments du banquet', lieu: 'banquet', reste: 'banquet' },
  { si: ['!flag:troubadour'], texte: 'Écoute le poème du troubadour', lieu: 'banquet' },
  { texte: 'Le seigneur te fait signe : va lui parler', lieu: 'banquet' },
];

// Extraits sonores des quiz. Sans fichier, le jeu joue un son provisoire.
// Exemple : melodie: 'assets/sounds/chalemie.mp3'
G.EXTRAITS = {
  tak: null,     // le tambourin de Renaud
  melodie: null, // la chalémie, chez le marchand d'étoffes
};

G.START_MAP = 'devant_chateau';
G.OR_DEPART = 16; // 15 pièces pour la robe, 1 pour le mendiant
