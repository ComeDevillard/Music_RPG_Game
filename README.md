# 🎵 Le Village des Mélodies

Un petit jeu d'exploration dans une cité médiévale, jouable dans le navigateur, sur ordinateur et sur smartphone.
La musique et l'ambiance changent selon la scène.

## Jouer

- **Sur ordinateur** : ouvre `index.html` dans ton navigateur (double-clic), ou va sur la page GitHub Pages (voir plus bas).
- **Sur smartphone** : active GitHub Pages, puis ouvre le lien sur ton téléphone. Le jeu conseille de tourner le téléphone à l'horizontale.

### Commandes

| Action | Ordinateur | Smartphone |
| --- | --- | --- |
| Se déplacer | **Z Q S D** ou les flèches, ou clic sur le sol | Joystick en bas à gauche, ou toucher le sol |
| Parler à un personnage | Clic sur le personnage | Toucher le personnage |
| Avancer dans le dialogue | Bouton « Suivant », Espace ou Entrée | Bouton « Suivant » |
| Carnet / Carte / Paramètres | Pictos en haut à droite (ou M / C / P) | Pictos en haut à droite |

Marcher sur un bord de l'écran, sur un chemin, emmène dans la scène suivante. Une flèche dorée signale les portes où l'on peut entrer (église, logis seigneurial).

### Les scènes

```
                                              Banquet
                                                 |
                                             Haute cour
                                                 |
Dans l'église --- Place de l'abbaye --- Entrée de la haute cour
                          |                      |
                   Place du marché -------- Rue étroite
                                                 |
                                         Devant le château (départ)
```

## L'histoire

Une espionne se fait passer pour une musicienne et doit rapporter 11 éléments : 9 instruments, un chant et un poème. Un petit médaillon doré flotte au-dessus des personnages importants. Le carnet montre la quête en cours, ce qui est trouvé et où chercher le reste.

## Le mode édition

Ouvre `edition.html` (ou ajoute `#edition` à la fin de l'adresse du jeu). Rien dans le jeu ne l'indique aux élèves, mais ce n'est pas un mot de passe : quelqu'un qui connaît l'adresse peut l'ouvrir. Ses changements resteraient dans son propre navigateur.

- **Personnages** : glisser pour déplacer (ou les flèches du clavier), retourner, taille, image, nom, ajouter, supprimer. Ceux qui font avancer l'histoire ne peuvent pas être supprimés.
- **Textes et images** des dialogues, des quiz, du carnet et des quêtes. Une ligne vide dans une réplique crée une page de plus, un texte vidé n'est pas affiché. Les repères (B4, C16…) sont ceux du document « Textes du jeu ».
- **Essayer** lance le jeu avec les changements, sans toucher à la vraie partie.
- **Enregistrer** donne les réglages à transmettre à Claude, qui les écrit dans `data/reglages.js` :

```
node outils/appliquer-reglages.mjs mes-reglages.json
```

`data/reglages.js` passe par-dessus `data/maps/*.js` et `data/textes.js`. Avant de corriger un texte dans `data/textes.js`, regarde s'il a déjà une version dans `data/reglages.js`.

### Modifier les textes

Toutes les répliques sont dans `data/textes.js`, avec un mode d'emploi en haut du fichier. L'ordre des quêtes est dans `data/quests.js`. Dans `data/maps/*.js`, chaque personnage indique quel texte il dit (`cle`) et à quelles conditions (`si`).

### Ajouter les extraits sonores des quiz

Dépose un MP3 dans `assets/sounds/`, puis indique son chemin dans `G.EXTRAITS` (`data/quests.js`). Sans fichier, le jeu joue un son provisoire.

## Mettre le jeu en ligne avec GitHub Pages (gratuit)

1. Sur GitHub, ouvre le dépôt, puis **Settings** → **Pages**.
2. Dans **Source**, choisis **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
3. Après une minute, le lien apparaît en haut de la page (du type `https://comedevillard.github.io/Music_RPG_Game/`).

## Musiques

| Scènes | Son | Fichier |
| --- | --- | --- |
| Place du marché | La Rotta | `assets/music/la-rotta.mp3` |
| Salle du banquet | Trotto (provisoire) | `assets/music/trotto.mp3` |
| Dans l'église | Mélodie lente provisoire, en attendant un chant grégorien | fabriquée par le navigateur |
| Les cinq autres | Ambiance discrète : vent et oiseaux | fabriquée par le navigateur |

Pour changer la musique d'une zone, dépose un MP3 dans `assets/music/` et indique son nom dans la ligne `fichier:` du fichier de la zone (`data/maps/...js`).
Les zones qui partagent le même fichier gardent la musique sans coupure quand on passe de l'une à l'autre.
Si un fichier manque, le jeu joue une petite musique de remplacement fabriquée par le navigateur.

## Flèches au-dessus des portes

Une sortie avec `porte: true` affiche une flèche dorée au-dessus de la porte (voir l'église dans `data/maps/abbaye.js`).

## Organisation des fichiers

```
index.html            la page du jeu
css/style.css         l'apparence de l'interface
edition.html          raccourci vers le mode édition
src/edition.js        le mode édition (css/edition.css pour son apparence)
src/reglages.js       applique data/reglages.js par-dessus les scènes et les textes
src/main.js           démarrage et boucle du jeu
src/engine/           outils : géométrie, recherche de chemin, clavier/joystick
src/player.js         le héros et les personnages
src/scenes/world.js   affichage d'une zone, caméra, collisions, sorties
src/audio.js          musique par zone (MP3 + musique de remplacement)
src/quests.js         avancée dans l'histoire, conditions, sauvegarde
src/ui.js             dialogues plein écran, carnet, carte, paramètres
data/reglages.js      les changements faits dans le mode édition
data/reperes.js       les repères du document des professeurs
data/textes.js        toutes les répliques et les fiches du carnet
data/maps/*.js        un fichier par zone : décor, zones bloquantes, sorties, personnages
data/quests.js        l'ordre des quêtes, les extraits sonores
assets/backgrounds/   les décors
assets/sprites/       les personnages découpés (heros.png et heros_rouge.png = planches animées 3 x 5)
assets/portraits/     les grands portraits des dialogues (même nom que le sprite)
assets/objets/        les images du carnet et des quiz
assets/music/         tes musiques
```

## Le héros animé

`assets/sprites/heros.png` (robe verte) et `heros_rouge.png` (robe de soie, après l'achat au marché) contiennent chacune 5 lignes (face, profil gauche, 3/4 bas-gauche, 3/4 haut-gauche, dos) et 3 colonnes (immobile, pied droit devant, pied gauche devant). Pour aller vers la droite, le jeu retourne l'image.

## Crédits

Voir [CREDITS.md](CREDITS.md). Les crédits sont aussi affichés dans le jeu (Paramètres → Crédits).

## Modifier une zone

Dans le jeu, ouvre **Paramètres** et coche **Mode créateur**. Tu verras :
- en **vert** les endroits où l'on peut marcher (`marchable`),
- en **rouge** les obstacles (`bloque`),
- en **violet** les morceaux du décor qui passent devant les personnages (`premierPlan`),
- en **bleu** les sorties vers une autre zone, en **orange** les portes fermées (`sorties`).

Clique dans le décor : les coordonnées du point s'affichent. Recopie-les dans le fichier de la zone (`data/maps/...js`) pour ajuster les formes, ajouter une sortie ou placer un personnage.
