# 🎵 Le Village des Mélodies

Un petit jeu d'exploration dans une cité médiévale, jouable dans le navigateur, sur ordinateur et sur smartphone.
La musique et l'ambiance changent selon la scène.

## Jouer

- **Sur ordinateur** : ouvre `index.html` dans ton navigateur (double-clic), ou va sur la page GitHub Pages (voir plus bas).
- **Sur smartphone** : active GitHub Pages, puis ouvre le lien sur ton téléphone. Tourner le téléphone à l'horizontale donne une vue plus large.

### Commandes

| Action | Ordinateur | Smartphone |
| --- | --- | --- |
| Se déplacer | **Z Q S D** ou les flèches, ou clic sur le sol | Joystick en bas à gauche, ou toucher le sol |
| Parler à un personnage | Clic sur le personnage | Toucher le personnage |
| Passer le dialogue | Clic, Espace ou Entrée | Toucher la bulle |
| Missions / Carte / Paramètres | Pictos en haut à droite (ou M / C / P) | Pictos en haut à droite |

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
src/main.js           démarrage et boucle du jeu
src/engine/           outils : géométrie, recherche de chemin, clavier/joystick
src/player.js         le héros et les personnages
src/scenes/world.js   affichage d'une zone, caméra, collisions, sorties
src/audio.js          musique par zone (MP3 + musique de remplacement)
src/quests.js         missions, conditions, sauvegarde
src/ui.js             dialogues, fenêtres missions / carte / paramètres
data/maps/*.js        un fichier par zone : décor, zones bloquantes, sorties, personnages
data/quests.js        la liste des missions
assets/backgrounds/   les décors
assets/sprites/       les personnages découpés (heros.png = planche animée 3 x 5)
assets/music/         tes musiques
```

## Le héros animé

`assets/sprites/heros.png` contient 5 lignes (face, profil gauche, 3/4 bas-gauche, 3/4 haut-gauche, dos) et 3 colonnes (immobile, pied droit devant, pied gauche devant). Pour aller vers la droite, le jeu retourne l'image.

## Crédits

Voir [CREDITS.md](CREDITS.md). Les crédits sont aussi affichés dans le jeu (Paramètres → Crédits).

## Modifier une zone

Dans le jeu, ouvre **Paramètres** et coche **Mode créateur**. Tu verras :
- en **vert** les endroits où l'on peut marcher (`marchable`),
- en **rouge** les obstacles (`bloque`),
- en **violet** les morceaux du décor qui passent devant les personnages (`premierPlan`),
- en **bleu** les sorties vers une autre zone, en **orange** les portes fermées (`sorties`).

Clique dans le décor : les coordonnées du point s'affichent. Recopie-les dans le fichier de la zone (`data/maps/...js`) pour ajuster les formes, ajouter une sortie ou placer un personnage.
