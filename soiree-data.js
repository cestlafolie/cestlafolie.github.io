// Contenu des trois jeux de soirée : Qui de nous ?, Mot sur le front, Action ou vérité. Une ligne par entrée.
// Qui de nous ? : 0 = pour tout le monde, 1 = ça pique un peu
const QUI = {
  0: `arrive toujours en retard ?
met le plus de temps à répondre aux messages ?
chante le plus faux ?
danse le mieux ?
danse le plus mal, mais avec cœur ?
s’endort en premier en soirée ?
resterait debout jusqu’à midi ?
oublie toujours les anniversaires ?
raconte le mieux les histoires ?
raconte toujours la même histoire ?
rit de ses propres blagues ?
a le rire le plus reconnaissable ?
survivrait le plus longtemps sur une île déserte ?
tiendrait le moins longtemps dans un film d’horreur ?
gagnerait Koh-Lanta ?
se ferait éliminer en premier à Koh-Lanta ?
deviendrait célèbre en premier ?
finira président de la République ?
pourrait gagner un million et tout dépenser en un an ?
passe le plus de temps sur son téléphone ?
a toujours la batterie à 3 % ?
prend le plus de photos ?
ne sourit jamais sur les photos ?
mange le plus vite ?
finit toujours l’assiette des autres ?
cuisine le mieux ?
pourrait brûler des pâtes ?
commande toujours le même plat ?
perd toujours ses clés ?
se perd même avec le GPS ?
conduit le mieux ?
ne devrait pas avoir le permis ?
pleure devant les films ?
regarde toute une série en une nuit ?
raconte la fin du film sans faire exprès ?
parle en dormant ?
ronfle le plus fort ?
met dix réveils le matin ?
est de mauvaise humeur au réveil ?
est toujours de bonne humeur ?
donne les meilleurs conseils ?
ne suit jamais ses propres conseils ?
garde le mieux un secret ?
ne peut pas garder un secret plus d’une heure ?
appellerait à 3 h du matin en cas de problème ?
viendrait t’aider à 3 h du matin ?
aurait le plus gros succès avec un spectacle comique ?
gagnerait un concours de mangeurs de hot-dogs ?
négocie le prix partout ?
achète des choses dont personne n’a besoin ?
a le plus de paires de chaussures ?
s’habille le mieux ?
sortirait en pyjama sans gêne ?
met le plus de temps à se préparer ?
est le plus mauvais perdant ou la plus mauvaise perdante ?
triche aux jeux de société ?
prend les jeux beaucoup trop au sérieux ?
pourrait vivre sans Internet ?
connaît toutes les paroles des chansons ?
invente les paroles des chansons ?
a les goûts musicaux les plus étranges ?
monopolise la musique en soirée ?
parle le plus fort ?
parle le moins, mais bien ?
coupe toujours la parole ?
pourrait parler pendant des heures d’un sujet bizarre ?
a toujours raison, dans sa tête ?
change tout le temps d’avis ?
met une heure à choisir un film ?
annule au dernier moment ?
organise tout pour le groupe ?
répond « peu importe » puis critique ?
a la meilleure imitation ?
ferait le meilleur animateur ou la meilleure animatrice télé ?
parlerait à un extraterrestre comme si de rien n’était ?
croit encore un peu aux fantômes ?
a peur des insectes ?
adopterait dix animaux ?
parle aux animaux comme à des humains ?
serait le meilleur parent ?
finira par vivre à l’autre bout du monde ?
partirait en voyage demain sans préparer ?
fait les valises les plus lourdes ?
oublie toujours quelque chose en voyage ?
tombe toujours malade au mauvais moment ?
cherche ses symptômes sur Internet ?
fait du sport pour de vrai ?
dit « lundi, je m’y mets » ?
a l’abonnement à la salle sans y aller ?
gagnerait un bras de fer ?
courrait le plus vite face à un chien ?
ferait un excellent espion ou une excellente espionne ?
mentirait le mieux à la police ?
se ferait attraper au bout de deux minutes ?
s’en sortirait le mieux dans une attaque de zombies ?
se sacrifierait pour le groupe ?
abandonnerait tout le monde pour survivre ?
pourrait gagner un jeu télé ?
connaît le plus de choses inutiles ?
corrige les fautes des autres ?
envoie des messages vocaux de cinq minutes ?
répond seulement par des émojis ?
lit les messages sans répondre ?
a le plus changé depuis qu’on se connaît ?
n’a pas changé depuis le collège ?
faisait le plus de bêtises à l’école ?
avait les meilleures notes ?
aura le plus d’enfants ?
se mariera à Las Vegas ?
sera encore en soirée à 60 ans ?
tiendra ses bonnes résolutions ?
a déjà oublié ses résolutions ?
passera la meilleure année ?`,
  1: `drague le plus maladroitement ?
drague sans s’en rendre compte ?
a eu le plus de crushs ?
tombe amoureux ou amoureuse en deux jours ?
retournerait avec son ex ?
regarde encore le profil de son ex ?
enverrait un message à son ex cette nuit ?
a le pire goût en amour ?
finira en couple avec quelqu’un de cette pièce ?
serait le plus insupportable en couple ?
est le plus jaloux ou la plus jalouse ?
ghoste le plus facilement ?
a déjà inventé une excuse pour ne pas venir ?
parle le plus dans le dos des autres ?
dit du bien devant et du mal derrière ?
a déjà fait semblant d’aimer un cadeau ce mois-ci ?
doit de l’argent à quelqu’un ici ?
oublie toujours de rembourser ?
est radin ou radine sans l’avouer ?
se croit meilleur cuisinier ou cuisinière que la réalité ?
se croit drôle alors que non ?
se vexe pour rien ?
fait la tête sans dire pourquoi ?
a le plus gros ego ?
se regarde dans tous les miroirs ?
vérifie qui a vu sa story ?
supprime une photo sans assez de « j’aime » ?
stalke le mieux sur les réseaux ?
ment sur son âge un jour ?
serait capable de disparaître un mois sans prévenir ?
craquerait en premier sous un secret ?
raconterait tout ce soir à minuit ?
fouillerait dans un téléphone laissé ouvert ?
a un historique de recherche à cacher ?
a le plus de choses à se faire pardonner ?
ferait le pire colocataire ou la pire colocataire ?
ne fait jamais la vaisselle ?
se lave le moins souvent les mains ?
rote et accuse les autres ?
aurait besoin d’un nouveau parfum ?
a fait la plus grosse honte au groupe ?
sera la star des vidéos gênantes de ce soir ?
regrettera cette soirée demain ?
embrassera quelqu’un à minuit ?
pleurera avant la fin de la soirée ?`,
};
// Mot sur le front : par thème, séparés par des virgules
const MOTS = {
  'Personnalités': 'Kylian Mbappé,Zinédine Zidane,Beyoncé,Michael Jackson,Céline Dion,Omar Sy,Jamel Debbouze,Gad Elmaleh,Florence Foresti,Stromae,Aya Nakamura,Napoléon,Cléopâtre,Jules César,Albert Einstein,Marie Curie,Elon Musk,Barack Obama,Emmanuel Macron,Charles de Gaulle,Louis XIV,Jeanne d’Arc,Picasso,Mozart,Lionel Messi,Cristiano Ronaldo,Usain Bolt,Teddy Riner,Léon Marchand,Rihanna,Shakira,Lady Gaga,Taylor Swift,Eminem,Jul,Booba,Soprano,Indochine,Édith Piaf,Johnny Hallyday,Louis de Funès,Jean Dujardin,Marion Cotillard,Leonardo DiCaprio,Brad Pitt,Will Smith,Mr Bean,Charlie Chaplin,Marilyn Monroe,Cyril Hanouna,Squeezie,Denis Brogniart,Philippe Etchebest,Cyril Lignac,Antoine Griezmann,Thierry Henry,Tony Parker,Michael Jordan,Rafael Nadal,Mona Lisa',
  'Personnages': 'Harry Potter,Dark Vador,Spider-Man,Batman,Superman,James Bond,Shrek,Astérix,Obélix,Tintin,Mario,Pikachu,Sonic,Naruto,Son Goku,Luffy,Homer Simpson,Bob l’éponge,Mickey,Donald,Blanche-Neige,Cendrillon,La Reine des neiges,Le Roi lion,Aladdin,Peter Pan,Pinocchio,Tarzan,Zorro,Robin des Bois,Sherlock Holmes,Dracula,Frankenstein,Le père Noël,La petite souris,Le Petit Prince,Le Petit Chaperon rouge,Voldemort,Gandalf,Le Joker,Hulk,Iron Man,Wonder Woman,Barbie,Indiana Jones,E.T.,King Kong,Godzilla,Les Minions,Jack Sparrow,Lara Croft,Scooby-Doo,Titeuf,Gaston Lagaffe,Lucky Luke,Garfield,Winnie l’ourson,Mercredi Addams',
  'Animaux': 'Girafe,Éléphant,Pingouin,Kangourou,Crocodile,Requin,Dauphin,Panda,Koala,Paresseux,Hippopotame,Rhinocéros,Autruche,Flamant rose,Paon,Hibou,Chauve-souris,Hérisson,Écureuil,Castor,Taupe,Escargot,Araignée,Scorpion,Pieuvre,Méduse,Crabe,Homard,Tortue,Caméléon,Serpent,Grenouille,Cochon,Vache,Chèvre,Mouton,Âne,Cheval,Coq,Canard,Dindon,Souris,Hamster,Lapin,Renard,Loup,Ours polaire,Gorille,Chameau,Zèbre,Tigre,Moustique,Abeille,Papillon,Ver de terre',
  'Objets': 'Aspirateur,Parapluie,Tire-bouchon,Grille-pain,Micro-ondes,Lave-vaisselle,Télécommande,Chargeur,Écouteurs,Perche à selfie,Trottinette électrique,Brosse à dents,Papier toilette,Ventouse,Marteau,Tournevis,Échelle,Tondeuse,Barbecue,Glacière,Tente,Sac de couchage,Valise,Passeport,Boussole,Jumelles,Appareil photo,Guitare,Batterie,Accordéon,Micro,Boule à facettes,Ballon de baudruche,Confettis,Cotillons,Sapin de Noël,Guirlande,Bougie,Allumette,Réveil,Montre,Lunettes de soleil,Casquette,Cravate,Chaussette,Talons hauts,Fermeture éclair,Machine à laver,Fer à repasser,Oreiller,Couette,Hamac,Toboggan,Trampoline,Yo-yo,Cerf-volant,Menottes,Extincteur,Ascenseur,Porte-clés',
  'Nourriture': 'Raclette,Fondue,Croissant,Baguette,Camembert,Tartiflette,Couscous,Paella,Sushi,Tacos,Kebab,Hamburger,Pizza quatre fromages,Spaghettis,Lasagnes,Crêpe,Gaufre,Pop-corn,Barbe à papa,Glace à l’italienne,Chocolat chaud,Bûche de Noël,Galette des rois,Foie gras,Huître,Escargots,Cuisses de grenouille,Omelette,Œuf dur,Ketchup,Moutarde,Wasabi,Piment,Oignon,Ail,Ananas,Banane,Pastèque,Noix de coco,Avocat,Artichaut,Chewing-gum,Sucette,Cornichon,Pain au chocolat,Macaron,Tiramisu,Crème brûlée,Nem',
  'Métiers et lieux': 'Pompier,Policier,Boulanger,Coiffeur,Dentiste,Chirurgien,Facteur,Éboueur,Plombier,Pilote de ligne,Astronaute,Plongeur,Magicien,Clown,DJ,Mannequin,Détective,Espion,Pirate,Cow-boy,Agriculteur,Professeur,Juge,Vétérinaire,Serveur,Arbitre,Maître-nageur,Moniteur d’auto-école,La tour Eiffel,Le Louvre,La plage,Le métro,L’aéroport,La prison,L’hôpital,La boîte de nuit,Le cimetière,Le zoo,Le cirque,La piscine,La station de ski,Le supermarché,Le cinéma,La bibliothèque,Disneyland,Las Vegas,Marseille,Tokyo,New York,Le désert,La jungle,Le pôle Nord,Les toilettes,Le grenier',
  'Actions et situations': 'Faire la vaisselle,Se brosser les dents,Rater le bus,Passer le permis,Demander en mariage,Couper un oignon,Changer une couche,Monter un meuble,Perdre ses clés,Se coincer le doigt,Marcher sur un Lego,Faire du ski,Faire du surf,Jouer au bowling,Jouer au babyfoot,Faire du karaoké,Prendre un selfie,Appeler un taxi,Éternuer,Ronfler,Avoir le hoquet,Avoir le vertige,Se réveiller en retard,Faire un régime,Attraper un coup de soleil,Promener le chien,Éplucher une banane,Déboucher une bouteille,Pêcher un poisson,Faire un créneau,Dire bonne année,Embrasser sous le gui,Tirer la langue,Faire un bonhomme de neige,Sauter en parachute,Danser un slow,Danser la Macarena,Faire la chenille,Faire le grand écart,Se faire tatouer,Plonger dans l’eau froide,Gagner au loto,Oublier un prénom,Glisser sur du verglas,Rater un gâteau,Être coincé dans un ascenseur',
};
// Action ou vérité : 0 tranquille, 1 drôle, 2 osé. {x} = une autre personne du groupe
const AV = {
  a: [`Fais ta meilleure imitation d’un animal, on doit deviner lequel.
Chante le refrain d’une chanson au choix de {x}.
Fais dix pompes, ou au moins essaie.
Parle avec un accent jusqu’à ton prochain tour.
Récite l’alphabet à l’envers, le plus loin possible.
Fais un compliment sincère à chaque personne présente.
Danse sans musique pendant 20 secondes.
Tiens sur un pied jusqu’à ton prochain tour.
Imite {x} jusqu’à ce que quelqu’un devine.
Fais rire {x} en moins de 30 secondes.
Raconte une blague. Si personne ne rit, raconte-en une autre.
Mime ton métier ou tes études.
Mime un film, les autres doivent le trouver.
Dis cinq pays qui commencent par la même lettre en 15 secondes.
Fais le tour de la pièce en marchant comme un mannequin.
Fais semblant de présenter la météo de demain.
Invente un slogan publicitaire pour {x}.
Fais un discours de président pour la nouvelle année.
Garde les yeux fermés jusqu’à ton prochain tour.
Dessine {x} en 30 secondes, puis montre le résultat.
Fais un tour de magie, même raté.
Échange ta place avec {x}.
Sers à boire à la personne de ton choix.
Fais deviner une chanson en la fredonnant bouche fermée.
Tape dans la main de tout le monde en moins de 15 secondes.
Dis trois choses que tu apprécies chez {x}.
Raconte ta journée comme un commentateur de foot.
Fais la statue pendant une minute, les autres essaient de te faire rire.
Parle en chuchotant jusqu’à ton prochain tour.
Lis à voix haute le dernier message que tu as envoyé, si tu veux bien.`,
`Fais la poule qui pond un œuf.
Fais une déclaration d’amour à une chaise.
Laisse {x} te coiffer comme il ou elle veut.
Mets ton haut à l’envers jusqu’à ton prochain tour.
Mange une cuillère d’un condiment choisi par {x}.
Fais une danse sexy avec un balai ou un coussin.
Appelle quelqu’un et chante-lui « Joyeux anniversaire ».
Envoie « J’ai une grande nouvelle… » à un ami et ne réponds plus pendant dix minutes.
Fais semblant d’accoucher d’un coussin.
Parle en rimes jusqu’à ton prochain tour.
Fais une scène de rupture dramatique avec {x}.
Rejoue la scène de Titanic avec {x}.
Prends la photo la plus moche possible et montre-la à tout le monde.
Laisse {x} choisir ta photo de profil pour une heure.
Fais le serveur ou la serveuse très chic pour tout le monde pendant trois tours.
Marche comme un crabe jusqu’à la porte et retour.
Imite un bébé qui réclame à manger.
Mets des glaçons dans tes mains jusqu’à ce qu’ils fondent, ou tiens 30 secondes.
Commente tout ce que fait {x} à voix haute pendant un tour.
Fais une pub télé pour l’objet le plus proche de toi.
Chante tout ce que tu dis jusqu’à ton prochain tour.
Fais un défilé avec un vêtement prêté par {x}.
Fais dix squats en criant le nombre à chaque fois.
Imite la personne la plus âgée de ta famille.
Fais une demande en mariage à {x} avec un objet trouvé dans la pièce.
Dis « bonne année » dans cinq langues, vraies ou inventées.
Laisse {x} écrire un mot au stylo sur ton bras.
Parle comme un robot jusqu’à ton prochain tour.
Fais la chenille avec {x} dans toute la pièce.
Joue une célébrité ; les autres te posent des questions pour la deviner.`,
`Fais un compliment sur le physique de {x}, en le ou la regardant dans les yeux.
Regarde {x} dans les yeux pendant 30 secondes sans rire.
Danse un slow avec {x} pendant une minute, si vous êtes d’accord tous les deux.
Montre la photo la plus gênante de ta galerie.
Montre ta dernière conversation avec un crush, ou bois un grand verre d’eau.
Laisse {x} lire tes trois dernières recherches Internet.
Envoie un cœur à la 5e personne de tes messages.
Fais ta meilleure phrase de drague à {x}.
Fais ta pire phrase de drague à {x}.
Fais un bisou sur la joue de {x}, si {x} est d’accord.
Fais un câlin de 20 secondes à {x}, si {x} est d’accord.
Imite ta façon de draguer en boîte.
Laisse {x} publier une story sur ton compte, après l’avoir validée.
Lis à voix haute ton plus vieux message encore dans ton téléphone.
Appelle ton dernier contact et dis-lui qu’il te manque.
Classe tout le monde ici du plus au moins romantique.
Dis à chaque personne sa plus grande qualité et son petit défaut.
Dis qui ici ferait le meilleur couple.
Fais un défilé comme si tu voulais séduire toute la salle.
Raconte ton pire rendez-vous en le mimant.
Écris un message d’amour à {x} et lis-le devant tout le monde.
Tiens la main de {x} jusqu’à ton prochain tour, si {x} est d’accord.
Chuchote un secret à l’oreille de {x}.
Laisse le groupe choisir un message innocent à envoyer à ton crush.
Fais un massage d’épaules de 30 secondes à {x}, si {x} est d’accord.`],
  v: [`Quel est ton plus beau souvenir de cette année ?
Quelle est ta résolution pour l’année qui vient ?
Quelle résolution n’as-tu jamais tenue ?
Quel est ton plus grand rêve ?
Quel superpouvoir choisirais-tu ?
Quelle est la chose la plus folle que tu aies faite ?
De quoi as-tu le plus peur ?
Quel métier voulais-tu faire enfant ?
Quel est le plus beau cadeau qu’on t’ait fait ?
Quelle chanson écoutes-tu en secret ?
Quel film t’a fait pleurer ?
Avec quelle célébrité voudrais-tu dîner ?
Quel est ton plus grand talent caché ?
Quelle est ta plus grande fierté ?
Si tu gagnais un million demain, que ferais-tu en premier ?
Dans quel pays voudrais-tu vivre ?
Quelle est ta pire habitude ?
Quelle est la première chose que tu as pensée en rencontrant {x} ?
Quelle qualité de {x} voudrais-tu avoir ?
Quel est ton meilleur souvenir avec quelqu’un ici ?
Quel plat pourrais-tu manger tous les jours ?
Quelle époque aurais-tu aimé connaître ?
Quelle est la dernière chose qui t’a fait rire aux larmes ?
Quel est le meilleur conseil qu’on t’ait donné ?
Qu’est-ce que tu ferais si tu étais invisible une journée ?
Quel surnom as-tu porté enfant ?
Qui appellerais-tu en premier en cas de gros problème ?
Qu’est-ce qui t’énerve le plus au quotidien ?
Quelle matière détestais-tu à l’école ?
Où te vois-tu dans dix ans ?`,
`Quelle est ta plus grande honte en public ?
As-tu déjà fait semblant d’être malade pour ne pas aller quelque part ?
Quel est le mensonge le plus bête que tu aies raconté ?
Quelle est la chose la plus bizarre que tu aies mangée ?
Quelle est la durée maximum que tu aies passée sans te laver ?
As-tu déjà parlé tout seul dans la rue ?
Quelle est ta pire coupe de cheveux ?
Quel objet honteux gardes-tu encore ?
As-tu déjà cassé quelque chose sans jamais le dire ?
Quelle est la chose la plus chère que tu aies achetée pour rien ?
As-tu déjà envoyé un message à la mauvaise personne ? Raconte.
Quel est ton pire souvenir d’école ?
Quel est le rêve le plus étrange dont tu te souviens ?
Quelle émission regardes-tu sans l’avouer ?
As-tu déjà ri à un moment où il ne fallait vraiment pas ?
Quelle est la pire excuse que tu aies inventée ?
Quel cadeau as-tu déjà offert à quelqu’un d’autre ?
As-tu déjà triché à un jeu avec nous ?
Quel est ton pire achat sur Internet ?
Que fais-tu quand tu es dans ta chambre et que personne ne te voit ?
Quelle est ta pire chute ?
Qui ici ferait le pire colocataire, et pourquoi ?
Quelle est la pire photo de toi qui existe ?
Avec qui ici ne partirais-tu jamais en voyage ?
Quel est le dernier mensonge que tu as dit aujourd’hui ?
À quelle célébrité te compare-t-on, et es-tu d’accord ?
As-tu déjà fouillé dans des affaires qui n’étaient pas à toi ?
Quel défaut de {x} t’amuse le plus ?
As-tu déjà fait pipi dans une piscine ?
Quelle phrase dis-tu tout le temps sans t’en rendre compte ?`,
`As-tu un crush en ce moment ?
As-tu déjà eu un crush sur quelqu’un ici ?
Quel est ton pire rendez-vous ?
Comment s’est passé ton premier baiser ?
As-tu déjà stalké ton ex ? Quand pour la dernière fois ?
Qu’est-ce qui te fait craquer tout de suite chez quelqu’un ?
Qu’est-ce qui te fait fuir tout de suite ?
As-tu déjà ghosté quelqu’un ? Pourquoi ?
Quel est le plus gros râteau que tu aies pris ?
As-tu déjà dit « je t’aime » sans le penser ?
Quel secret n’as-tu jamais dit à tes parents ?
À qui ici confierais-tu ton plus gros secret ?
Qui ici embrasserais-tu à minuit, s’il fallait choisir ?
As-tu déjà embrassé quelqu’un dont tu as oublié le prénom ?
Quelle est ta plus grande jalousie ?
As-tu déjà lu les messages de quelqu’un en cachette ?
Quel message regrettes-tu le plus d’avoir envoyé ?
Quelle est ta technique de drague, honnêtement ?
As-tu déjà menti à quelqu’un ici ? Sur quoi ?
Que penses-tu vraiment du style de {x} ?
Quel est ton plus gros complexe ?
À qui voudrais-tu demander pardon ?
As-tu déjà été amoureux ou amoureuse de deux personnes en même temps ?
Quelle est la chose la plus romantique que tu aies faite ?
Qu’est-ce que personne ici ne sait sur toi ?`],
};
