// ============================================================
//  LES SONS ET LES MUSIQUES
//  nom     : affiché dans l'atelier et dans les paramètres
//  fichier : MP3 (ou WAV) du dossier assets/
//  volume  : 1 si absent, 0.5 = moitié moins fort
//
//  Où ils sont joués :
//   - musique d'une scène : "musique: { son: 'la-rotta' }" dans data/maps/*.js
//   - à l'ouverture d'un dialogue : dernier élément du dialogue dans data/textes.js
//   - pendant une question : "son: 'chalemie'" dans data/textes.js
//  Tout se change aussi dans l'atelier (« Sons et musiques »).
// ============================================================
window.G = window.G || {};

G.SONS = {
  tambour: { nom: 'Tambour', fichier: 'assets/sounds/tambour.mp3' },
  tambourin: { nom: 'Tambourin', fichier: 'assets/sounds/tambourin.mp3' },
  chalemie: { nom: 'Chalémie', fichier: 'assets/sounds/chalemie.mp3' },
  cornemuse: { nom: 'Cornemuse', fichier: 'assets/sounds/cornemuse.mp3' },
  luth: { nom: 'Luth', fichier: 'assets/sounds/luth.mp3' },
  psalterion: { nom: 'Psaltérion', fichier: 'assets/sounds/psalterion.mp3' },
  flute: { nom: 'Flûte', fichier: 'assets/sounds/flute.mp3' },
  chifonie: { nom: 'Vielle à roue (chifonie)', fichier: 'assets/sounds/chifonie.mp3' },
  // il manque : le rebec (Guilhem)
  'la-rotta': { nom: 'La Rotta', fichier: 'assets/music/la-rotta.mp3' },
  banquet: { nom: 'Banquet', fichier: 'assets/music/banquet.mp3' },
  gregorien: { nom: 'Chant grégorien', fichier: 'assets/music/gregorien.mp3' }, // extrait de 85 s
  trotto: { nom: 'Trotto', fichier: 'assets/music/trotto.mp3' },
  'ambiance-cite': { nom: 'Ambiance de la cité', fichier: 'assets/music/ambiance-cite.mp3' }, // boucle de 90 s
};
