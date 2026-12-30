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

## L'atelier (mode édition)

L'atelier (`atelier.html`) permet à Côme et aux professeurs de déplacer les personnages et de changer les textes, les images, les sons et les musiques. Rien dans le jeu n'y mène. Son programme (`atelier.json`) est chiffré : sans le code, la page ne contient rien d'utilisable. Le code n'est pas dans ce dépôt.

Les changements restent d'abord dans le navigateur de la personne. « Enregistrer », puis « Publier dans le jeu », les met en ligne pour tous les joueurs, sans passer par GitHub. Si deux personnes publient, leurs changements sont réunis. Chaque publication est gardée : on peut remettre une version d'avant.

Les publications sont dans un projet Supabase gratuit, `village-des-melodies` (voir `supabase/`) :

- le jeu lit la dernière publication au démarrage. Si le service ne répond pas, il utilise la dernière copie gardée par le navigateur, sinon `data/reglages.js` ;
- la fonction `atelier` vérifie le code et le contenu avant d'écrire. L'empreinte du code est dans la table `acces` ;
- Supabase met en pause un projet gratuit presque inutilisé pendant 7 jours, après un e-mail d'avertissement. Pour le relancer : « Resume project » dans le tableau de bord Supabase.

On peut aussi ajouter un fichier de changements à `data/reglages.js` par :

```
node outils/appliquer-reglages.mjs mes-reglages.json
```

`data/reglages.js`, puis la dernière publication, passent par-dessus `data/maps/*.js` et `data/textes.js`. Avant de corriger un texte dans `data/textes.js`, regarde s'il a déjà été changé dans l'atelier.

### Modifier les textes

Toutes les répliques sont dans `data/textes.js`, avec un mode d'emploi en haut du fichier. L'ordre des quêtes est dans `data/quests.js`. Dans `data/maps/*.js`, chaque personnage indique quel texte il dit (`cle`) et à quelles conditions (`si`).

### Les sons des instruments

Un musicien joue dès qu'on ouvre son dialogue. La musique de la scène baisse pendant ce temps, et un bouton permet d'arrêter ou de réécouter.

Le plus simple est de passer par l'atelier, bouton « Sons et musiques » : on y ajoute, remplace et règle les sons, et on choisit la musique de chaque scène. À la main : dépose un MP3 dans `assets/sounds/`, ajoute-le à `data/sons.js`, puis écris son nom à la fin du dialogue dans `data/textes.js`.

Il manque encore la vielle à roue (Anselme), le rebec (Guilhem) et le chant grégorien (église).

## Mettre le jeu en ligne avec GitHub Pages (gratuit)

1. Sur GitHub, ouvre le dépôt, puis **Settings** → **Pages**.
2. Dans **Source**, choisis **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
3. Après une minute, le lien apparaît en haut de la page (du type `https://comedevillard.github.io/Music_RPG_Game/`).

## Musiques

| Scènes | Son | Fichier |
| --- | --- | --- |
| Rue étroite, abbaye, entrée de la haute cour, haute cour | Ambiance de la cité (boucle de 90 s) | `assets/music/ambiance-cite.mp3` |
| Place du marché | La Rotta | `assets/music/la-rotta.mp3` |
| Salle du banquet | Trotto (provisoire) | `assets/music/trotto.mp3` |
| Dans l'église | Mélodie lente provisoire, en attendant un chant grégorien | fabriquée par le navigateur |
| Devant le château | Ambiance discrète : vent et oiseaux | fabriquée par le navigateur |

Pour changer la musique d'une zone, utilise l'atelier, ou dépose un MP3 dans `assets/music/`, ajoute-le à `data/sons.js` et indique son nom dans la ligne `musique:` de la zone (`data/maps/...js`).
Les zones qui partagent le même fichier gardent la musique sans coupure quand on passe de l'une à l'autre.
Si un fichier manque, le jeu joue une petite musique de remplacement fabriquée par le navigateur.

## Flèches au-dessus des portes

Une sortie avec `porte: true` affiche une flèche dorée au-dessus de la porte (voir l'église dans `data/maps/abbaye.js`).

## Organisation des fichiers

```
index.html            la page du jeu
css/style.css         l'apparence de l'interface
atelier.html          la page de l'atelier, protégée par un code
atelier.json          le programme de l'atelier, chiffré
src/reglages.js       applique data/reglages.js par-dessus les scènes et les textes
src/main.js           démarrage et boucle du jeu
src/engine/           outils : géométrie, recherche de chemin, clavier/joystick
src/player.js         le héros et les personnages
src/scenes/world.js   affichage d'une zone, caméra, collisions, sorties
src/audio.js          musique par zone (MP3 + musique de remplacement)
src/quests.js         avancée dans l'histoire, conditions, sauvegarde
src/ui.js             dialogues plein écran, carnet, carte, paramètres
data/reglages.js      les changements faits dans l'atelier
data/sons.js          la liste des sons et des musiques
data/textes.js        toutes les répliques et les fiches du carnet
data/maps/*.js        un fichier par zone : décor, zones bloquantes, sorties, personnages
data/quests.js        l'ordre des quêtes
assets/backgrounds/   les décors
assets/sprites/       les personnages découpés (heros.png et heros_rouge.png = planches animées 3 x 5)
assets/portraits/     les grands portraits des dialogues (même nom que le sprite)
                      convives_*.png/webp : deux personnes assises sur un banc, vues ensemble
assets/objets/        les images du carnet et des quiz
assets/music/         les musiques et ambiances des scènes
assets/sounds/        les sons des instruments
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
