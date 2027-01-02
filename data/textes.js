// ============================================================
//  TOUS LES TEXTES DITS PAR LES PERSONNAGES
//
//  Chaque dialogue est une liste d'étapes :
//   "phrase"                               une réplique, puis le bouton « Suivant »
//   { quiz, son?, choix: [[réponse, 1 si juste, réaction, image?]] }
//        (2 à la place de 1 = la réponse termine le dialogue sans rien valider)
//        Les réponses sont mélangées à l'affichage : leur ordre ici n'aide pas le joueur.
//        image: 'neumes' = une image avec la question ; note: true = compte dans le bilan final
//   { gain: 'luth' }                       un élément rejoint le carnet
//   { donne: 'la robe', image? }           un objet reçu, hors des 11 éléments
//   { paye: 15 }                           des pièces d'or en moins
//   { puis: 'fin' }                        enchaîne sur un autre dialogue
//   { aller: 'haute_cour', arrivee, message }  change de scène
//   { fin: 'texte' }                       écran de fin
//  Quand un dialogue va au bout, le drapeau du même nom est posé :
//  les personnages et les portes s'en servent ("si: ['flag:renaud']").
// ============================================================
window.G = window.G || {};

// nom, scène où le trouver, fiche du carnet
G.OBJETS = {
  tambour: ['Le tambour', 'marche', "Sa peau de chèvre est tendue par des cordes. On la frappe avec des baguettes. C'est lui qui donne le rythme."],
  tambourin: ['Le tambourin', 'marche', "Plus léger que le tambour : une peau de chèvre et des cymbalettes qui tintent à chaque coup."],
  chalemie: ['La chalémie', 'marche', "Cet instrument à vent en bois est l'ancêtre du hautbois. Son très puissant, il joue la mélodie."],
  cornemuse: ['La cornemuse', 'marche', "Un des instruments les plus répandus du monde médiéval, de l'Europe du Nord au Maghreb. Son sac d'air fait sonner un bourdon, une note qui ne s'arrête pas."],
  vielle: ['La vielle à roue', 'marche', "Une manivelle fait tourner une roue qui frotte les cordes. Un clavier change les notes, au-dessus d'une note tenue : le bourdon."],
  chant: ['Le chant des moines', 'eglise', "Le chant grégorien se chante en latin, dans les églises et les abbayes. Les neumes, ses petits signes, sont les premières notes de musique écrites."],
  luth: ['Le luth', 'banquet', "Sa caisse est ronde comme une demi-poire. On pince ses cordes avec une plume. Il descend de l'oud, un instrument du monde arabe."],
  psalterion: ['Le psaltérion', 'banquet', "Une caisse de bois plate, tendue de nombreuses cordes que l'on pince avec des plumes."],
  rebec: ['Le rebec', 'banquet', "Un petit instrument à trois cordes, que l'on frotte avec un archet."],
  flute: ['La flûte', 'banquet', "Un tuyau de bois percé de trous. On souffle dans le bec, et les doigts changent les notes."],
  poeme: ['Le poème du troubadour', 'banquet', "Le troubadour est à la fois poète et musicien : il écrit les paroles et compose la mélodie."],
};
// nom, rôle, portrait (assets/portraits), étapes du dialogue,
// son joué dès l'ouverture (facultatif, voir data/sons.js)
G.TEXTES = {
  intro: ['Ton seigneur', "Seigneur de ta cité", 'seigneur_joueur', [
    "Te voilà enfin ! Tends l'oreille… Tu n'entends rien ? Justement ! Ici, pas une note, pas une chanson !",
    "Pendant ce temps, la cité voisine chante, danse, et tout le monde l'admire. J'en perds le sommeil !",
    "Tu vas t'y rendre et te faire passer pour une musicienne. Rapporte-moi ses neuf instruments, un chant d'église et un poème.",
    "Voici 16 pièces d'or. Dépense-les bien… et surtout, ne te fais pas remarquer !"]],
  bertrand1: ['Bertrand', 'Garde de la porte', 'chevalier_lion', [
    "Halte-là ! C'est jour de banquet : je ne laisse entrer que les gens connus de la cité. Et vous, je ne vous ai jamais vue.",
    "Vous êtes musicienne ? C'est ce qu'ils disent tous ! Trouvez quelqu'un qui se porte garant de vous, et nous verrons."]],
  bertrandAttend: ['Bertrand', 'Garde de la porte', 'chevalier_lion', [
    "Toujours personne pour se porter garant ? Le joueur de tambourin, là-bas, connaît tout le monde."]],
  renaud: ['Renaud', 'Joueur de tambourin', 'tambourin_cape', [
    "Bonjour, l'amie ! Une nouvelle musicienne ? Tu es venue dans la bonne cité !",
    { quiz: "Alors, tu dois savoir ça : à quoi sert mon tambourin quand les gens dansent ?", son: 'tambourin', choix: [
      ["À donner le rythme", 1, "Exactement ! Sans rythme, les danseurs se marcheraient sur les pieds !"],
      ["À jouer la mélodie", 0, "La mélodie, c'est l'air que l'on chantonne. Essaie donc de chantonner mon tambourin ! Écoute encore : tak, tak-tak, tak !"],
      ["À raconter une histoire", 0, "Ça, c'est le travail du troubadour, avec ses mots. Moi, je frappe, et les pieds suivent. Écoute encore !"]] },
    "Le garde ne veut rien entendre ? Dis-lui que Renaud te connaît et se porte garant de toi. Ça devrait suffire !"], 'tambourin'],
  bertrand2: ['Bertrand', 'Garde de la porte', 'chevalier_lion', [
    "Ah, mais tu connais Renaud ! Il fallait le dire tout de suite !",
    "Prends cet insigne de ménestrel : les musiciens de la cité te feront confiance. Allez, tu peux entrer !",
    { donne: "l'insigne de ménestrel" }]],
  mathis: ['Mathis', 'Joueur de tambour', 'tambour', [
    "Boum ! Boum ! Tu le sens dans ton ventre ? C'est une peau de chèvre bien tendue, et moi, je cogne dessus avec mes baguettes !",
    "Quand je m'arrête, toute la farandole s'arrête. Le vrai chef, c'est moi… mais ne le répète pas aux autres !",
    "Tu portes l'insigne ? Alors tiens, prends mon tambour de rechange.", { gain: 'tambour' }], 'tambour'],
  lucas: ['Lucas', 'Joueur de tambourin', 'tambourin', [
    "Plus petit, plus léger, et bien plus bavard que le gros tambour de Mathis !",
    "Écoute ces cymbalettes : elles tintent à chaque coup. Impossible de rester immobile, pas vrai ?",
    "Je t'en donne un. Secoue-le fort !", { gain: 'tambourin' }], 'tambourin'],
  jehan: ['Jehan', 'Joueur de chalémie', 'chalemie', [
    "Bouche-toi les oreilles, je vais jouer ! … Trop tard. Elle est puissante, ma chalémie, hein ?",
    "Je souffle dans ce tuyau de bois et je joue la mélodie. On m'entend jusqu'aux remparts !",
    "Celle-ci est pour toi. Préviens tes voisins avant de t'entraîner !", { gain: 'chalemie' }], 'chalemie'],
  fergus: ['Fergus', 'Joueur de cornemuse', 'cornemuse', [
    "Pfff… Pfff… Voilà, mon sac est plein d'air. Maintenant, elle joue presque toute seule !",
    "Tu entends cette note qui ne s'arrête jamais ? C'est le bourdon. Par-dessus, mes doigts jouent la mélodie sur la flûte du bout.",
    "Prends celle-ci, et garde ton souffle !", { gain: 'cornemuse' }], 'cornemuse'],
  anselme: ['Anselme', 'Joueur de vielle à roue (chifonie)', 'vielle', [
    "Approche, regarde bien : je tourne la manivelle, la roue frotte les cordes… et ça chante !",
    "D'une main je tourne, de l'autre j'appuie sur le clavier. Et dessous, une note ronronne comme un gros chat.",
    "Je te confie celle-ci. Ne laisse jamais la roue s'arrêter !", { gain: 'vielle' }], 'chifonie'],
  gaspard: ['Gaspard', "Marchand d'étoffes", 'marchand_tissus', [
    "De la soie ! De la belle soie rouge ! … Tu voudrais aller au banquet habillée comme ça ? Les gardes vont te rire au nez !",
    "Le rouge, c'est la couleur du seigneur. Avec une robe taillée là-dedans, on te prendra pour une invitée.",
    { quiz: "Je te la fais à 15 pièces d'or, mais seulement si tu devines mon instrument préféré. Écoute bien !", son: 'chalemie', choix: [
      ["La chalémie", 1, "La chalémie ! Quelle oreille ! Elle réveillerait un mort, et moi, j'adore ça !", 'chalemie'],
      ["La vielle à roue", 0, "Non, la vielle ronronne sans jamais reprendre son souffle. Mon préféré, lui, on souffle dedans. Écoute encore !", 'vielle'],
      ["Le tambour", 0, "Le tambour cogne, mais il ne chante pas. Mon préféré joue la mélodie. Écoute encore !", 'tambour']] },
    "Ma femme te coud la robe en un tour de main… Et voilà ! Tu as l'air d'une vraie dame de la cour.",
    { donne: 'la robe de soie rouge', image: 'robe' },
    { paye: 15 }]],
  mathurin: ['Le vieux Mathurin', 'Mendiant', 'vieil_homme', [
    { quiz: "Par pitié, une petite pièce pour un pauvre pèlerin ! Mon escarcelle est encore plus vide que mon ventre…", choix: [
      ["Donner une pièce", 1, "Que le Bon Dieu te le rende au centuple ! Tiens, je t'offre un secret en échange."],
      ["Passer ton chemin", 2, "Va en paix… Je reste ici, si ton cœur change d'avis."]] },
    "Chaque jour, j'écoute chanter les moines. Un matin, je leur ai demandé ce que sont les petits signes dessinés au-dessus de leurs paroles.",
    "C'est tout simple : quand le signe monte, la voix monte. Quand il descend, la voix descend. Souviens-t'en !",
    { paye: 1 }]],
  agnes: ['Agnès', 'Habitante', 'habitante_olive', [
    "CHUT ! Les moines chantent les psaumes, des prières de la Bible. C'est en latin : je n'y comprends rien, mais j'en ai des frissons."]],
  benoit: ['Frère Benoît', 'Moine', 'moine_vieux', [
    "Paix sur toi, pèlerine. Sois la bienvenue dans la maison de Dieu.",
    "Nous prions six heures par jour, pour le monde et pour ton âme. Le reste du temps, nous travaillons la terre… et nous composons des chants.",
    "Frère Odon en a reçu un très beau. Va le voir, mais parle à voix basse."]],
  odon: ['Frère Odon', 'Moine chantre', 'moine_breviaire', [
    "Approche, mon enfant, mais parle tout bas : mes frères sont en prière.",
    "Ce chant, je ne l'ai pas vraiment inventé. Un matin, pendant l'office, Dieu l'a déposé dans mon cœur.",
    "Alors je l'ai écrit sur ce parchemin, pour le transmettre à mes frères et à tous ceux qui passent. Nous le chantons dans les églises et les abbayes, pour louer Dieu et élever les âmes.",
    { quiz: "Tu en voudrais une copie ? Je ne la confie qu'à ceux qui sauront la faire chanter. Dis-moi : que montrent ces petits signes, au-dessus des paroles ?", choix: [
      ["Si la voix monte ou descend", 1, "C'est bien cela. Nous les appelons des neumes. Avant eux, il fallait tout apprendre par cœur !"],
      ["Les pas de la danse", 0, "Danser, pendant l'office ? Non, mon enfant ! Regarde plutôt ma main quand je chante : elle s'élève, puis elle redescend…"],
      ["Le nom des moines", 0, "Nous chantons tous d'une seule voix, nul besoin d'écrire nos noms ! Regarde la forme des signes : ils grimpent, puis ils redescendent…"]] },
    "Prends cette copie. Moi, je connais ce chant par cœur : il me suffit de fermer les yeux. Fais-le vivre partout où tu iras.",
    { gain: 'chant' }]],
  hugues1: ['Hugues', 'Capitaine des gardes', 'garde_lion', [
    "On ne passe pas ! Le banquet est réservé aux invités. Et les invités ne s'habillent pas comme ça.",
    "Regarde nos bannières : ici, on porte les couleurs du seigneur !"]],
  hugues2: ['Hugues', 'Capitaine des gardes', 'garde_lion', [
    "Pardonnez-moi, ma dame ! Une si belle soie rouge… Vous êtes sûrement attendue au banquet.",
    "Gardes, écartez-vous ! Laissez passer la dame !"]],
  yvain: ['Messire Yvain', 'Chevalier de cour', 'chevalier_parchemin', [
    "Bienvenue, ma dame. C'est votre première fois à la table du seigneur ?",
    "Alors, un conseil : on n'adresse jamais la parole au seigneur ni à sa dame avant d'y être invité. Et surtout pas pendant le poème !",
    "Écoutez d'abord le troubadour, et retenez bien ses vers. Si le seigneur veut vous parler, il vous fera signe."]],
  yvainRetour: ['Messire Yvain', 'Chevalier de cour', 'chevalier_parchemin', [
    "Déjà dehors ? Je vous avais prévenue ! Seul le seigneur décide qui peut lui parler.",
    "Allez, retournez-y. Écoutez le poème, et attendez qu'il vous fasse signe."]],
  seigneurFache: ['Le seigneur de la cité', 'Maître des lieux', 'seigneur_cite', [
    "Qui ose m'interrompre pendant le poème ?",
    "On ne s'adresse pas à son seigneur sans y être invitée ! Garde, raccompagnez cette dame dans la cour.",
    { aller: 'haute_cour', arrivee: [560, 640], message: 'Tu gardes tout ce que tu as trouvé, et tu peux revenir au banquet.' }]],
  aymeric: ['Aymeric', 'Joueur de luth', 'luth', [
    "Regardez cette caisse, ronde comme une demi-poire ! Je pince les cordes avec une plume, tout en douceur.",
    "Il vient de loin, vous savez : son ancêtre, l'oud, se joue dans les pays arabes. Prenez celui-ci, ma dame.", { gain: 'luth' }], 'luth'],
  eleonore: ['Éléonore', 'Joueuse de psaltérion', 'psalterion', [
    "Une plume dans chaque main, et des cordes tendues sur une planche de bois : voici mon psaltérion.",
    "Fermez les yeux… On dirait de la pluie sur un lac, non ? Celui-ci est pour vous.", { gain: 'psalterion' }], 'psalterion'],
  guilhem: ['Guilhem', 'Joueur de rebec', 'rebec', [
    "Trois cordes et un archet : mon rebec n'a besoin de rien d'autre pour faire pleurer un baron !",
    "Je frotte, il chante. À vous d'essayer, ma dame !", { gain: 'rebec' }]],
  alix: ['Alix', 'Joueuse de flûte', 'flute', [
    "Un morceau de bois, quelques trous, un peu de souffle… et voilà un oiseau dans la salle !",
    "Mes doigts bouchent les trous, et la note change. Prenez cette flûte, elle tient dans votre manche.", { gain: 'flute' }], 'flute'],
  troubadour: ['Le troubadour', 'Poète et musicien', 'troubadour', [
    "Silence, nobles gens ! Voici l'histoire d'une alouette trop heureuse…",
    "« Quand l'alouette, au point du jour,\nBat des ailes vers la lumière,\nElle oublie tout, ivre d'amour,\nEt se laisse tomber à terre. »",
    "Retenez bien ces vers, ma dame. Ici, un beau poème vaut de l'or… et le seigneur aime vérifier qu'on l'a écouté !"]],
  seigneurInvite: ['Le seigneur de la cité', 'Maître des lieux', 'seigneur_cite', [
    "Vous, la dame en rouge ! Approchez, je vous y autorise.",
    { quiz: "Vous avez écouté sans un mot : voilà quelqu'un qui connaît les usages. Complétez donc : « Quand l'alouette, au point du jour… »", choix: [
      ["« Bat des ailes vers la lumière »", 1, "Magnifique ! Vous avez le cœur d'une poétesse. Emportez ces vers, ils sont à vous."],
      ["« Poste un selfie sur la rivière »", 0, "Un… selfie ? Est-ce une maladie ? Qu'on appelle le médecin ! Et vous, troubadour, reprenez votre poème !"],
      ["« Rate son bus et rentre à pied »", 0, "Un… bus ? Quel est donc cet animal ? Troubadour, reprenez, la dame a mal entendu !"]] },
    { gain: 'poeme' }]],
  bertrandManque: ['Bertrand', 'Garde de la porte', 'chevalier_lion', [
    "Tu pars déjà ? Il te manque encore quelque chose, non ? Regarde dans ton carnet !"]],
  fin: ['Ton seigneur', "Seigneur de ta cité", 'seigneur_joueur', [
    "Neuf instruments, un chant, un poème… Tu as tout rapporté ! Écoute : enfin de la musique chez nous !",
    "Bravo ! Grâce à toi, notre cité va devenir une concurrente musicale sérieuse. Le voisin va en perdre le sommeil, à son tour !",
    { fin: "Mission accomplie ! Tu as rapporté les neuf instruments, le chant et le poème." }]],

  // ----- retour chez ton seigneur : les 5 questions, puis « fin » -----
  rapport: ['Ton seigneur', "Seigneur de ta cité", 'seigneur_debout', [
    "Te revoilà, et les bras chargés ! Montre-moi tout ça… Je veux comprendre ce que tu me rapportes. Prête à répondre à mes questions ?",
    { quiz: "Commençons par celui-ci. Je ferme les yeux… Quel est l'instrument que j'entends ?", son: 'luth', note: true, choix: [
      ["Le luth", 1, "Le luth ! Quelle douceur… Et cette caisse ronde comme une demi-poire, quelle merveille !", 'luth'],
      ["La cornemuse", 0, "Une cornemuse ? Elle aurait déjà réveillé toute la cour ! Ici, quelqu'un pince des cordes. Écoute encore !", 'cornemuse'],
      ["Le tambour", 0, "Un tambour donne le rythme, mais il ne joue pas de mélodie. Ici, quelqu'un pince des cordes. Écoute encore !", 'tambour']] },
    { quiz: "Et maintenant ? On dirait qu'une note ne s'arrête jamais ! Quel est cet instrument ?", son: 'cornemuse', note: true, choix: [
      ["La cornemuse", 1, "La cornemuse ! Cette note qui dure, c'est le bourdon. Je vais en jouer sous les fenêtres du voisin !", 'cornemuse'],
      ["La flûte", 0, "Avec une flûte, il faut reprendre son souffle. Celui-ci a tout un sac d'air en réserve ! Écoute encore !", 'flute'],
      ["Le psaltérion", 0, "Le psaltérion a des cordes que l'on pince, tout doucement. Celui-ci s'entend jusqu'aux remparts ! Écoute encore !", 'psalterion']] },
    { quiz: "Quel beau parchemin ! Mais que sont ces petits signes, au-dessus des paroles ?", image: 'neumes', note: true, choix: [
      ["Des neumes", 1, "Des neumes ! Ils montrent si la voix monte ou descend. Mes moines vont enfin chanter tous ensemble !"],
      ["Des rimes", 0, "Les rimes sont des sons qui se répondent à la fin des vers. Ces signes-là, eux, montrent si la voix monte ou descend."],
      ["Des enluminures", 0, "Les enluminures sont les belles lettres peintes et décorées. Je te parle des petits signes, au-dessus des mots !"]] },
    { quiz: "Et ce poème sur l'alouette, il est superbe ! Qui écrit les paroles et compose la mélodie ?", note: true, choix: [
      ["Le troubadour", 1, "Le troubadour, à la fois poète et musicien ! Il m'en faut un à ma table, et vite !", 'qui-troubadour'],
      ["Le bouffon", 0, "Le fou du seigneur ? Lui, il est payé à la blague ! Ne le confonds pas avec le poète du banquet.", 'qui-bouffon'],
      ["Le moine", 0, "Le moine chante en latin pour louer Dieu. Ce poème-là parle d'amour, et on le chante au banquet !", 'qui-moine']] },
    { quiz: "Dernière question. Écoute bien cette musique : où faut-il la jouer ?", son: 'gregorien', note: true, choix: [
      ["Dans l'église", 1, "Dans l'église, bien sûr ! C'est un chant grégorien, une prière chantée en latin.", 'lieu-eglise'],
      ["Sur la place du marché", 0, "Essaie donc de danser la farandole là-dessus ! Ce sont des voix qui prient, sans instrument. Écoute encore !", 'lieu-marche'],
      ["Dans la salle du banquet", 0, "Au banquet, on veut des instruments et de la joie ! Ici, ce sont des voix qui prient. Écoute encore !", 'lieu-banquet']] },
    { puis: 'fin' }]],
  roiAttend: ['Ton seigneur', "Seigneur de ta cité", 'seigneur_joueur', [
    "Encore là ? La cité voisine ne va pas venir à toi ! Passe la porte, et rapporte-moi de la musique !"]],
  roiApres: ['Ton seigneur', "Seigneur de ta cité", 'seigneur_debout', [
    "Ah, ma musicienne préférée ! Écoute ça : on chante jusque dans les cuisines !"]],
  bertrandFin: ['Bertrand', 'Garde de la porte', 'chevalier_lion', [
    "Tu repars déjà ? Bon voyage, musicienne ! Et reviens jouer pour nous !"]],

  // ----- petites phrases quand on revient voir un personnage -----
  renaudApres: ['Renaud', 'Joueur de tambourin', 'tambourin_cape', [
    "Alors, tu as parlé au garde ? Dis-lui que Renaud te connaît !"]],
  gaspardApres: ['Gaspard', "Marchand d'étoffes", 'marchand_tissus', [
    "Elle te va à ravir, cette robe ! Avec ça, même le capitaine des gardes va s'incliner."]],
  mathurinApres: ['Le vieux Mathurin', 'Mendiant', 'vieil_homme', [
    "Souviens-toi de mon secret : quand le signe monte, la voix monte. Quand il descend, la voix descend."]],
  hugues3: ['Hugues', 'Capitaine des gardes', 'garde_lion', [
    "Passez, ma dame. Et bon banquet !"]],
  seigneurApres: ['Le seigneur de la cité', 'Maître des lieux', 'seigneur_cite', [
    "Mangez, buvez et écoutez, ma dame ! Ici, nulle fête sans musique."]],

  // ----- les autres habitants -----
  // Devant le château
  thibaud: ["Thibaud", "Garde de la porte", 'garde_lion', [
    "Rouge et or, le lion dressé : ce sont les couleurs de notre seigneur.",
    "Chez nous, on entend la musique jusque sur les remparts !"]],
  // Rue étroite dans la basse cour
  colin: ["Colin", "Apprenti charpentier", 'apprenti', [
    "Mon maître dit qu'un bon charpentier doit avoir le rythme, comme un musicien : toc, toc, toc !"]],
  jeanne: ["Jeanne", "Habitante", 'habitante_panier', [
    "Je reviens du marché, juste à gauche. Les ménestrels y jouent si bien que tout le monde danse la farandole !"]],
  perrin: ["Perrin", "Apprenti", 'apprenti_buches', [
    "Attention, chaud devant ! Enfin… pas encore : je porte les bûches pour les cheminées du château."]],
  margot: ["Margot", "Paysanne", 'paysanne_cruche', [
    "De l'eau bien fraîche pour les musiciens ! Souffler dans une cornemuse, ça donne soif."]],
  lison: ["Lison", "Fillette", 'fillette', [
    "Ma poupée s'appelle Rotta, comme la danse du marché !"]],
  // Place du marché
  marthe: ["Marthe", "Marchande de fruits", 'marchande_fruits', [
    "Des pommes, des poires, de beaux légumes ! Tout vient de mon verger."]],
  isabeau: ["Isabeau", "Danseuse", 'danseuse', [
    "Entre dans la farandole ! On se donne la main et on suit le premier de la file."]],
  guillot: ["Guillot", "Danseur", 'danseur', [
    "Quand le tambour accélère, mes pieds vont plus vite que ma tête !"]],
  robin: ["Robin", "Petit curieux", 'garcon', [
    "Oh ! Tu as vu la grosse cornemuse ? On dirait qu'elle respire !"]],
  aelis: ["Aélis", "Marchande de pain", 'villageoise_pains', [
    "Du pain tout chaud ! Prends des forces avant de danser."]],
  // Place devant l'abbaye et l'église
  aldo: ["Aldo", "Habitant", 'artisan_bordeaux', [
    "Tu es devant l'abbaye, un lieu de prière où vivent les moines.",
    "L'église est ouverte, juste là, à gauche. Entre sans faire de bruit !"]],
  ancelin: ["Ancelin", "Pèlerin", 'vieil_homme_baton', [
    "J'ai marché de longs jours pour prier dans cette église.",
    "À l'intérieur, le chant des moines fait oublier la fatigue."]],
  // Dans l'église
  frere_colomban: ["Frère Colomban", "Jeune moine", 'moine_jeune', [
    "Je serre mon bréviaire contre moi : ce livre contient les prières et les chants de toute l'année."]],
  // Devant l'entrée de la haute cour
  aldric: ["Sire Aldric", "Chevalier", 'chevalier_bleu', [
    "Salutations ! Derrière cette porte se trouve la haute cour de notre seigneur.",
    "Un grand banquet se prépare au logis seigneurial."]],
  garde_gauche: ["Garin", "Garde du château", 'garde_lion', [
    "Le seigneur reçoit ce soir. Tiens-toi bien dans la haute cour."]],
  garde_droite: ["Renier", "Garde du château", 'garde_lion', [
    "On n'entre pas l'arme à la main dans la haute cour !"]],
  // Haute cour, devant le logis seigneurial
  ewen: ["Ewen", "Sonneur du château", 'cornemuse_plume', [
    "Quand le seigneur rentre de voyage, c'est moi qui l'annonce à la cornemuse !",
    "Le banquet ? Monte l'escalier du logis, la porte est ouverte."], 'cornemuse'],
  // Salle du banquet
  tibo: ["Tibo", "Bouffon", 'bouffon', [
    "Hé non je ne suis pas le troubadour, mais le fou du seigneur ! Arrêtez de me confondre !",
    "Le troubadour c’est un noble, moi je suis payé à la blague !"]],
  gautier: ["Gautier", "Serviteur", 'aubergiste', [
    "Pardon, pardon ! Le vin du seigneur ne doit pas attendre."]],
  dame_cite: ["Dame Mathilde", "Dame de la cité", 'dame_cite', [
    "Nos musiciens font la renommée de la cité. Tends l'oreille, chacun a sa voix."]],
  // Parties prendre l'air, acheter ou prier (haute cour, église, marché)
  comtesse: ["La comtesse douairière", "Noble", 'comtesse', [
    "Je viens prier ici avant chaque fête. Le chant des moines m'apaise plus que tous les luths du château."]],
  baron: ["Le baron", "Noble", 'baron', [
    "Ouf ! Trois plats de rôti, déjà… Je prends l'air un moment avant d'y retourner. On entend le luth jusqu'ici !"]],
  aristocrate: ["Damoiselle Blanche", "Noble", 'aristocrate_rose', [
    "Je cherche un ruban pour aller avec ma rose. Avec la farandole, impossible de choisir : j'ai trop envie de danser !"]],
  // Les convives attablés (salle du banquet)
  foulques_remi: ["Foulques et Rémi", "Convives", 'convives_discussion', [
    "Foulques : Je te dis que la vielle sonne mieux que le rebec !",
    "Rémi : Tu dis ça parce que ta sœur en joue ! Demandons à la demoiselle, elle est musicienne."]],
  hermine_enguerrand: ["Hermine et Enguerrand", "Convives nobles", 'convives_nobles_dos', [
    "Hermine : À la santé des musiciens ! Sans eux, on n'entendrait que des gens mâcher.",
    "Enguerrand : Mmf… Exactement. Passe-moi donc le pain."]],
  gauvain_isaure: ["Gauvain et Isaure", "Convives nobles", 'convives_nobles_cape', [
    "Gauvain : Cette cuisse de volaille est une merveille !",
    "Isaure : Chut ! Mangez moins fort, je n'entends plus le psaltérion."]],
  josselin_gontran: ["Josselin et Gontran", "Convives", 'convives_rire', [
    "Josselin : … et là, l'âne s'est mis à chanter plus juste que le ménestrel !",
    "Gontran : HA HA HA ! Arrête, Josselin, j'ai mal au ventre !"]],
  duc_duchesse: ["Le duc et la duchesse", "Invités d’honneur", 'convives_nobles_face', [
    "Le duc : Hmm ? Je mange, demoiselle. Revenez au dessert.",
    "La duchesse : Pardonnez-lui. Nous avons fait trois jours de route pour entendre ce troubadour."]],
  ysabel_flore: ["Ysabel et Flore", "Convives", 'convives_amies', [
    "Ysabel : Goûte cette poire, Flore, elle vient du verger de Marthe.",
    "Flore : Elle est si mûre ! On n'en trouve pas de meilleure au marché."]],
  helvise_odeline: ["Helvise et Odeline", "Convives", 'convives_banc_bleue_verte', [
    "Odeline : Bravo ! Encore un air ! Je pourrais applaudir toute la nuit !",
    "Helvise : Et moi, à force de chanter, j'ai la gorge sèche."]],
  gilles_thierry: ["Gilles et le vieux Thierry", "Convives", 'convives_pain_coupe', [
    "Thierry : Je lève ma coupe au seigneur, et à la flûte d'Alix !",
    "Gilles : Moi, je lève mon pain. Ça compte aussi, non ?"]],
  oriane_beatrix: ["Oriane et Béatrix", "Convives", 'convives_reveuses', [
    "Béatrix : Écoute ces vers… Le troubadour chante l'amour comme personne !",
    "Oriane : Il chante surtout très longtemps. Quand est-ce qu'on danse ?"]],
  aude_mahaut: ["Dame Aude et Mahaut", "Convives", 'convives_confidence', [
    "Aude : Psst, Mahaut… Tu as vu cette robe rouge ? De la vraie soie !",
    "Mahaut : Hi hi ! Personne ici ne la connaît. D'où peut-elle bien venir ?"]],
};
