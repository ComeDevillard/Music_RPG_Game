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
  bienvenue: {
    titre: 'Bienvenue au village',
    description: "Tu viens d'arriver au Village des Mélodies. Fais connaissance avec les lieux !",
    objectifs: [
      { id: 'parler_bertrand', texte: 'Parler au garde Bertrand, près de la porte de la ville' },
      { id: 'visite_taverne', texte: 'Entrer dans la taverne', visite: 'taverne' },
      { id: 'visite_place', texte: 'Découvrir la place du puits', visite: 'place' },
      { id: 'visite_ruelle', texte: 'Se promener dans la ruelle des artisans', visite: 'ruelle' },
      { id: 'visite_lices', texte: "Observer l'entraînement dans les lices", visite: 'lices' },
      { id: 'visite_donjon', texte: 'Arriver jusqu’au pont-levis du château', visite: 'donjon' },
    ],
    fin: 'Tu connais maintenant tout le village !',
  },

  troupe: {
    titre: 'La troupe incomplète',
    description: "Lucas, le joueur de tambourin de la taverne, cherche Fergus, le joueur de cornemuse. Sans lui, impossible de jouer le grand air du soir !",
    objectifs: [
      { id: 'trouver_fergus', texte: 'Trouver Fergus le joueur de cornemuse' },
      { id: 'prevenir_lise', texte: 'Prévenir Lucas à la taverne' },
    ],
    fin: 'La troupe joue à nouveau au complet !',
  },
};

// Mission(s) données dès le début de la partie
G.START_QUESTS = ['bienvenue'];
