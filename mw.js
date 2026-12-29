// ===== Module : Mystère White =====
// Jeu d'ambiance à mots : les Civils ont un mot, les Undercover un mot proche, Mister White n'a rien.
// Deux façons de jouer :
//  - « Un seul téléphone » : on se passe le téléphone, tout est géré sur cet appareil.
//  - « Un téléphone par joueur » : un hôte crée une partie (code à 4 caractères), les autres la rejoignent.
//    Les messages passent par un serveur public (voir app.js). Chaque mot est chiffré pour son seul destinataire (ECDH + AES-GCM) :
//    personne ne peut lire le mot des autres, même en fouillant le code de la page.
// Le hasard vient de crypto.getRandomValues.
const MW_PAIRS = {
  'Nourriture': [['Café','Thé'],['Pizza','Quiche'],['Croissant','Pain au chocolat'],['Pomme','Poire'],['Chocolat','Caramel'],['Burger','Sandwich'],['Fromage','Beurre'],['Sushi','Maki'],['Crêpe','Gaufre'],['Pâtes','Riz'],['Glace','Sorbet'],['Orange','Clémentine'],['Ketchup','Mayonnaise'],['Miel','Confiture'],['Frites','Chips'],['Soupe','Bouillon'],['Tacos','Kebab'],['Fraise','Framboise'],['Lait','Yaourt'],['Citron','Pamplemousse'],['Pain','Brioche'],['Saucisse','Merguez'],['Tomate','Poivron'],['Couscous','Paella'],['Donut','Muffin'],['Salade','Épinards'],['Coca','Fanta'],['Vin','Bière'],['Œuf','Omelette'],['Steak','Côtelette'],['Raclette','Fondue'],['Macaron','Meringue'],['Banane','Mangue'],['Pastèque','Melon'],['Cerise','Raisin'],['Carotte','Navet'],['Champignon','Truffe'],['Poulet','Dinde'],['Saumon','Thon'],['Crevette','Homard'],['Jus d’orange','Smoothie'],['Popcorn','Barbe à papa'],['Tiramisu','Mousse au chocolat'],['Lasagnes','Gratin'],['Cookie','Brownie'],['Ananas','Noix de coco'],['Kiwi','Citron vert'],['Bonbon','Chewing-gum'],['Huile','Vinaigre'],['Sel','Poivre']],
  'Animaux': [['Chat','Tigre'],['Chien','Loup'],['Lion','Panthère'],['Dauphin','Requin'],['Abeille','Guêpe'],['Cheval','Âne'],['Aigle','Faucon'],['Grenouille','Crapaud'],['Lapin','Lièvre'],['Papillon','Libellule'],['Crocodile','Lézard'],['Pingouin','Phoque'],['Hibou','Chouette'],['Souris','Rat'],['Mouton','Chèvre'],['Vache','Buffle'],['Escargot','Limace'],['Perroquet','Toucan'],['Poule','Canard'],['Ours','Panda'],['Requin','Baleine'],['Girafe','Zèbre'],['Éléphant','Rhinocéros'],['Singe','Gorille'],['Serpent','Ver de terre'],['Moustique','Mouche'],['Hamster','Cochon d’Inde'],['Pigeon','Mouette'],['Kangourou','Koala'],['Fourmi','Termite'],['Cygne','Oie'],['Méduse','Pieuvre'],['Crabe','Homard'],['Écureuil','Castor'],['Hérisson','Porc-épic'],['Chameau','Dromadaire'],['Guépard','Léopard'],['Corbeau','Pie'],['Flamant rose','Cigogne'],['Tortue','Iguane'],['Hippopotame','Morse'],['Renard','Chacal'],['Araignée','Scorpion'],['Poisson rouge','Poisson-clown'],['Chauve-souris','Papillon de nuit'],['Lama','Alpaga'],['Cochon','Sanglier'],['Puce','Pou'],['Mammouth','Dinosaure'],['Coq','Paon']],
  'Lieux': [['Plage','Piscine'],['Cinéma','Théâtre'],['Hôpital','Pharmacie'],['École','Université'],['Montagne','Colline'],['Forêt','Jungle'],['Aéroport','Gare'],['Restaurant','Cantine'],['Musée','Galerie'],['Bibliothèque','Librairie'],['Supermarché','Marché'],['Désert','Savane'],['Prison','Commissariat'],['Stade','Gymnase'],['Hôtel','Camping'],['Château','Palais'],['Boulangerie','Pâtisserie'],['Parc','Jardin'],['Métro','Tramway'],['Discothèque','Bar'],['Église','Mosquée'],['Mairie','Préfecture'],['Ferme','Grange'],['Port','Plage'],['Grotte','Tunnel'],['Île','Presqu’île'],['Phare','Tour'],['Zoo','Aquarium'],['Garage','Parking'],['Salle de sport','Piscine municipale'],['Sauna','Hammam'],['Banque','Poste'],['Station-service','Péage'],['Laverie','Pressing'],['Fête foraine','Parc d’attractions'],['Igloo','Cabane'],['Ascenseur','Escalator'],['Plateau télé','Studio radio'],['Chantier','Usine'],['Cascade','Rivière'],['Lac','Étang'],['Village','Ville'],['Bureau','Salle de réunion'],['Toilettes','Salle de bain'],['Cuisine','Salle à manger'],['Grenier','Cave'],['Balcon','Terrasse'],['Pôle Nord','Antarctique'],['Station de ski','Station balnéaire'],['Fast-food','Pizzeria']],
  'Objets': [['Téléphone','Tablette'],['Stylo','Crayon'],['Lunettes','Lentilles'],['Montre','Bracelet'],['Parapluie','Imperméable'],['Clé','Cadenas'],['Chaise','Tabouret'],['Oreiller','Coussin'],['Bougie','Lampe'],['Miroir','Fenêtre'],['Valise','Sac à dos'],['Brosse à dents','Dentifrice'],['Fourchette','Cuillère'],['Casque','Écouteurs'],['Livre','Magazine'],['Ciseaux','Couteau'],['Télécommande','Manette'],['Canapé','Fauteuil'],['Ballon','Balle'],['Savon','Shampoing'],['Ordinateur','Télévision'],['Réveil','Horloge'],['Écharpe','Bonnet'],['Gant','Chaussette'],['Ampoule','Lampe torche'],['Frigo','Congélateur'],['Assiette','Bol'],['Tapis','Moquette'],['Sac à main','Portefeuille'],['Marteau','Tournevis'],['Briquet','Allumette'],['Peigne','Brosse'],['Sèche-cheveux','Fer à lisser'],['Aspirateur','Balai'],['Couverture','Couette'],['Rideau','Store'],['Serviette','Peignoir'],['Bouteille','Gourde'],['Tasse','Verre'],['Poêle','Casserole'],['Agrafeuse','Trombone'],['Gomme','Correcteur'],['Règle','Équerre'],['Enceinte','Radio'],['Appareil photo','Caméra'],['Chargeur','Batterie externe'],['Clavier','Souris'],['Ventilateur','Climatiseur'],['Coffre-fort','Tirelire'],['Échelle','Escabeau']],
  'Métiers': [['Médecin','Infirmier'],['Pompier','Policier'],['Boulanger','Pâtissier'],['Professeur','Directeur'],['Pilote','Hôtesse de l’air'],['Chanteur','Rappeur'],['Acteur','Mannequin'],['Avocat','Juge'],['Coiffeur','Barbier'],['Cuisinier','Serveur'],['Dentiste','Chirurgien'],['Footballeur','Basketteur'],['Journaliste','Écrivain'],['Plombier','Électricien'],['Vétérinaire','Fermier'],['Architecte','Maçon'],['Youtubeur','Streamer'],['Astronaute','Astronome'],['Magicien','Clown'],['Facteur','Livreur'],['Pilote de course','Chauffeur de taxi'],['Fleuriste','Jardinier'],['Banquier','Comptable'],['Militaire','Gendarme'],['Ministre','Président'],['Peintre','Sculpteur'],['Photographe','Caméraman'],['Bijoutier','Horloger'],['Boucher','Poissonnier'],['Sage-femme','Pédiatre'],['Hacker','Informaticien'],['Pharmacien','Opticien'],['Kiné','Ostéopathe'],['Chauffeur de bus','Conducteur de train'],['Agent secret','Détective'],['Videur','Agent de sécurité'],['DJ','Barman'],['Baby-sitter','Nounou'],['Psychologue','Psychiatre'],['Influenceur','Community manager'],['Agriculteur','Éleveur'],['Marin','Pêcheur'],['Mécanicien','Carrossier'],['Couturier','Styliste'],['Cascadeur','Acrobate'],['Moniteur de ski','Maître-nageur'],['Archéologue','Paléontologue'],['Traducteur','Interprète'],['Caissier','Vendeur'],['Notaire','Huissier']],
  'Loisirs': [['Football','Rugby'],['Tennis','Badminton'],['Ski','Snowboard'],['Guitare','Violon'],['Piano','Batterie'],['Échecs','Dames'],['Netflix','YouTube'],['Karaoké','Concert'],['Vélo','Trottinette'],['Natation','Plongée'],['Boxe','Judo'],['Bowling','Billard'],['Poker','Blackjack'],['Danse','Gymnastique'],['Camping','Randonnée'],['Jeux vidéo','Jeux de société'],['Surf','Skate'],['Photo','Vidéo'],['Pêche','Chasse'],['Golf','Mini-golf'],['Handball','Volley'],['Escalade','Spéléologie'],['Patinage','Roller'],['Karting','Auto-tamponneuse'],['Cuisine','Pâtisserie'],['Lecture','Écriture'],['Cinéma','Série'],['Escape game','Laser game'],['Yoga','Méditation'],['Parachute','Parapente'],['Puzzle','Lego'],['Mots croisés','Sudoku'],['Uno','Belote'],['Monopoly','Cluedo'],['Tricot','Couture'],['Jardinage','Bricolage'],['Dessin','Peinture'],['Bronzer','Faire la sieste'],['Shopping','Lèche-vitrine'],['Jet-ski','Canoë'],['Paintball','Airsoft'],['Accrobranche','Trampoline'],['Pétanque','Mölkky'],['Loup-Garou','Undercover'],['Fléchettes','Tir à l’arc'],['Podcast','Radio'],['Manga','BD'],['Festival','Fête de la musique'],['Spa','Massage'],['Plongeon','Toboggan']],
  'Divers': [['Été','Printemps'],['Soleil','Lune'],['Pluie','Neige'],['Anniversaire','Mariage'],['Noël','Nouvel An'],['Roi','Prince'],['Vampire','Zombie'],['Fantôme','Squelette'],['Sorcière','Fée'],['Pirate','Viking'],['Mer','Océan'],['Instagram','TikTok'],['Paris','Londres'],['Voiture','Moto'],['Avion','Hélicoptère'],['Bateau','Sous-marin'],['Rêve','Cauchemar'],['Amour','Amitié'],['Matin','Soir'],['Tempête','Orage'],['Ange','Démon'],['Dragon','Licorne'],['Robot','Extraterrestre'],['Ninja','Samouraï'],['Superman','Batman'],['Harry Potter','Gandalf'],['Lundi','Vendredi'],['Hiver','Automne'],['Volcan','Montagne'],['Arc-en-ciel','Aurore boréale'],['Cendrillon','Blanche-Neige'],['Mickey','Donald'],['Père Noël','Saint Nicolas'],['Halloween','Carnaval'],['Tremblement de terre','Tsunami'],['Étoile','Planète'],['Mars','Jupiter'],['Diamant','Rubis'],['Or','Argent'],['Bisou','Câlin'],['Rire','Sourire'],['Mensonge','Secret'],['Minuit','Midi'],['Couronne','Trône'],['Elfe','Lutin'],['Momie','Loup-garou'],['Spider-Man','Iron Man'],['Mario','Sonic'],['WhatsApp','Snapchat'],['Tour Eiffel','Arc de Triomphe']],
  'Vêtements': [['Jean','Jogging'],['Chemise','T-shirt'],['Pull','Sweat'],['Robe','Jupe'],['Basket','Mocassin'],['Casquette','Chapeau'],['Manteau','Doudoune'],['Short','Bermuda'],['Cravate','Nœud papillon'],['Costume','Smoking'],['Pyjama','Chemise de nuit'],['Maillot de bain','Combinaison de plongée'],['Talons','Bottes'],['Tongs','Sandales'],['Ceinture','Bretelles'],['Boucles d’oreilles','Piercing'],['Bague','Alliance'],['Lunettes de soleil','Masque de ski'],['Gilet','Veste'],['Legging','Collant'],['Uniforme','Blouse'],['Cape','Poncho'],['Trench','Parka'],['Mitaines','Moufles'],['Débardeur','Polo'],['Salopette','Combinaison'],['Chaussons','Crocs'],['Sac banane','Sacoche'],['Perruque','Extensions'],['Bandana','Foulard']],
  'Pays & villes': [['France','Belgique'],['Espagne','Portugal'],['Italie','Grèce'],['Japon','Chine'],['Corée du Sud','Thaïlande'],['Brésil','Argentine'],['Maroc','Algérie'],['Tunisie','Égypte'],['États-Unis','Canada'],['Mexique','Colombie'],['Allemagne','Autriche'],['Suisse','Luxembourg'],['Angleterre','Irlande'],['Suède','Norvège'],['Australie','Nouvelle-Zélande'],['Turquie','Liban'],['Sénégal','Côte d’Ivoire'],['Marseille','Nice'],['Lyon','Bordeaux'],['New York','Los Angeles'],['Tokyo','Séoul'],['Dubaï','Las Vegas'],['Rome','Venise'],['Barcelone','Madrid'],['Amsterdam','Berlin'],['Miami','Hawaï'],['Marrakech','Le Caire'],['Montréal','Québec'],['Lille','Strasbourg'],['Toulouse','Montpellier']],
  'Films & séries': [['Titanic','Avatar'],['Star Wars','Star Trek'],['Harry Potter','Le Seigneur des anneaux'],['Le Roi Lion','Le Livre de la jungle'],['La Reine des neiges','Raiponce'],['Toy Story','Cars'],['Shrek','Madagascar'],['Avengers','Justice League'],['Friends','How I Met Your Mother'],['Stranger Things','Mercredi'],['Squid Game','Hunger Games'],['La Casa de Papel','Lupin'],['Breaking Bad','Narcos'],['Game of Thrones','The Witcher'],['Les Simpson','Les Griffin'],['Bob l’éponge','Les Razmoket'],['Fast & Furious','Taxi'],['Intouchables','Bienvenue chez les Ch’tis'],['Astérix','Les Visiteurs'],['Le Parrain','Scarface'],['Jurassic Park','King Kong'],['Retour vers le futur','Interstellar'],['Matrix','Inception'],['Pirates des Caraïbes','Indiana Jones'],['James Bond','Mission impossible'],['Les Minions','Les Schtroumpfs'],['Emily in Paris','Gossip Girl'],['Peaky Blinders','Prison Break'],['Mamma Mia','Grease'],['Rocky','Karaté Kid']],
  'Musique': [['Rap','R&B'],['Rock','Métal'],['Jazz','Blues'],['Reggae','Dancehall'],['Électro','Techno'],['Opéra','Comédie musicale'],['Vinyle','CD'],['Spotify','Deezer'],['Clip','Concert live'],['Saxophone','Trompette'],['Flûte','Clarinette'],['Violoncelle','Contrebasse'],['Accordéon','Harmonica'],['Ukulélé','Banjo'],['Tambour','Djembé'],['Chorale','Orchestre'],['Karaoké','Blind test'],['Eurovision','The Voice'],['Rihanna','Beyoncé'],['Michael Jackson','Elvis Presley'],['Eminem','50 Cent'],['Booba','Kaaris'],['Jul','SCH'],['Aya Nakamura','Angèle'],['Stromae','Orelsan'],['Daft Punk','David Guetta'],['Taylor Swift','Ariana Grande'],['Drake','The Weeknd'],['Micro','Casque audio'],['Rappeur','Slameur']],
  'Célébrités': [['Messi','Ronaldo'],['Mbappé','Neymar'],['Zidane','Thierry Henry'],['LeBron James','Michael Jordan'],['Teddy Riner','Tony Parker'],['Nadal','Federer'],['Elon Musk','Bill Gates'],['Mark Zuckerberg','Steve Jobs'],['Squeezie','Inoxtag'],['Omar Sy','Jamel Debbouze'],['Kev Adams','Gad Elmaleh'],['Kim Kardashian','Paris Hilton'],['Brad Pitt','Leonardo DiCaprio'],['Einstein','Newton'],['Napoléon','Louis XIV'],['Cléopâtre','Marie-Antoinette'],['Mozart','Beethoven'],['Picasso','Van Gogh'],['Benzema','Griezmann'],['Shakira','Jennifer Lopez'],['Will Smith','Denzel Washington'],['Johnny Depp','Keanu Reeves'],['Jackie Chan','Bruce Lee'],['Victor Hugo','Molière'],['Marilyn Monroe','Audrey Hepburn'],['Walt Disney','Steven Spielberg'],['Serena Williams','Venus Williams'],['Usain Bolt','Mohamed Ali'],['Lady Gaga','Madonna'],['Thomas Pesquet','Neil Armstrong']],
  'Soirée': [['Apéro','Barbecue'],['Vodka','Tequila'],['Rhum','Whisky'],['Champagne','Prosecco'],['Mojito','Caïpirinha'],['Sangria','Punch'],['Cocktail','Shot'],['Gueule de bois','Fatigue'],['Selfie','Story'],['Slow','Danse'],['Premier rendez-vous','Coup de foudre'],['Ex','Crush'],['Pote','Collègue'],['Soirée pyjama','Soirée déguisée'],['Anniversaire surprise','Enterrement de vie de garçon'],['Uber','Dernier métro'],['Cacahuètes','Pistaches'],['Glaçon','Rondelle de citron'],['Jeu à boire','Action ou vérité'],['Musique trop forte','Voisin'],['Videur','Vestiaire'],['Before','After'],['Bouteille','Canette'],['Tinder','Bumble'],['Rumeur','Potin'],['Beer pong','Flip cup'],['Guirlande','Ballon'],['Gâteau','Bougie'],['Pizza','Kebab'],['Liste d’invités','Carton d’invitation']],
  'Marques': [['Nike','Adidas'],['Apple','Samsung'],['McDonald’s','Burger King'],['Coca-Cola','Pepsi'],['Netflix','Disney+'],['Zara','H&M'],['IKEA','Leroy Merlin'],['Google','Wikipédia'],['PlayStation','Xbox'],['Mercedes','BMW'],['Ferrari','Lamborghini'],['Peugeot','Renault'],['Louis Vuitton','Gucci'],['Chanel','Dior'],['Rolex','Cartier'],['KFC','O’Tacos'],['Starbucks','Nespresso'],['Red Bull','Monster'],['Lacoste','Ralph Lauren'],['Carrefour','Leclerc'],['Uber Eats','Deliveroo'],['Lego','Playmobil'],['Haribo','Carambar'],['Nutella','Kinder'],['Puma','Reebok'],['Airbnb','Booking'],['Ray-Ban','Oakley'],['Vinted','Leboncoin'],['Converse','Vans'],['Gmail','Outlook']],
};

// La fabrique createUndercover() permet de lancer ce jeu plusieurs fois avec des mots différents
// (Mystère White, et le jeu Anime qui a son propre onglet). Chaque instance a ses propres données et ses propres mots.
function createUndercover(CFG) {
const ROOT = CFG.root;
stableHTML(ROOT);
const K = CFG.key;   // préfixe des données enregistrées et des canaux

// ---------- mots (paires originales) ----------
const PAIRS = CFG.pairs;
const CATS = Object.keys(PAIRS);

// ---------- outils ----------
const rnd = n => { const lim = Math.floor(0x100000000 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '').replace(/s+$/, '');
const store = {
  get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del: k => { try { localStorage.removeItem(k); } catch {} },
};
const THING = CFG.wordLabel ? 'personnage' : 'mot';   // ce que chacun reçoit en secret
const ROLE = { civil: 'Civil', under: 'Undercover', white: 'Mister White' };
const rolePic = (role, cls = '') => `<img class="mw-pic ${cls}" src="img/role-${role}.svg" alt="">`;
const PLURAL = { civil: 'Civils', under: 'Undercover', white: 'Mister White' };

// réglages par défaut selon le nombre de joueurs
function defaults(n) { return n <= 4 ? { nU: 1, nW: 0 } : n <= 6 ? { nU: 1, nW: 1 } : n <= 9 ? { nU: 2, nW: 1 } : { nU: 3, nW: 1 }; }
// combinaison valide : au moins 1 intrus et plus de civils que d'intrus
function valid(n, nU, nW) { const imp = nU + nW, civ = n - imp; return n >= 3 && imp >= 1 && civ >= 2 && civ > imp; }
function maxImp(n) { return Math.max(1, Math.ceil(n / 2) - 1); }

// tirage des rôles et des mots
function deal(n, nU, nW, cats, first) {
  const groups = (cats && cats.length ? cats : CATS).map(c => PAIRS[c] || []).filter(g => g.length);
  // dans chaque thème, on écarte les paires jouées récemment (mémorisées sur ce téléphone), jusqu'à 60 % du thème
  const key = p => p.join('|'), recent = store.get(K + '_recent', []);
  const fresh = groups.map(g => {
    const mine = new Set(g.map(key)), old = new Set(recent.filter(k => mine.has(k)).slice(0, Math.floor(g.length * 0.6)));
    return g.filter(p => !old.has(key(p)));
  });
  // un thème très fourni ne doit pas écraser les autres : son poids dans le tirage est plafonné (CFG.maxWeight)
  const weight = groups.map(g => Math.min(g.length, CFG.maxWeight || Infinity));
  let r = rnd(weight.reduce((t, x) => t + x, 0)), i = 0; while (r >= weight[i]) r -= weight[i++];
  const pair = fresh[i][rnd(fresh[i].length)], swap = rnd(2) === 1;
  store.set(K + '_recent', [key(pair), ...recent.filter(k => k !== key(pair))].slice(0, 400));
  const civil = swap ? pair[1] : pair[0], under = swap ? pair[0] : pair[1];
  const roles = shuffle([...Array(nU).fill('under'), ...Array(nW).fill('white'), ...Array(n - nU - nW).fill('civil')]);
  let order = shuffle([...Array(n).keys()]);
  // le premier à parler : au hasard parmi les rôles autorisés dans les réglages (un Civil peut toujours commencer)
  const may = i => roles[i] === 'civil' || (roles[i] === 'under' ? first.fU : first.fW);
  if (!may(order[0])) { const k = order.findIndex(may); [order[0], order[k]] = [order[k], order[0]]; }
  return { civil, under, roles, order };
}
function winner(roles, alive) {
  let civ = 0, imp = 0;
  roles.forEach((r, i) => { if (!alive[i]) return; r === 'civil' ? civ++ : imp++; });
  if (imp === 0) return 'civils';
  if (civ <= 1) return 'intrus';
  return null;
}
// ---------- points (classement) ----------
// Le camp gagnant marque, joueurs éliminés compris : Civil 2 pts, Mister White 6 pts, Undercover 10 pts.
// Si Mister White gagne en devinant le mot, seuls les Mister White marquent.
const POINTS = { civil: 2, white: 6, under: 10 };
function gainOf(role, win) {
  if (win === 'civils') return role === 'civil' ? POINTS.civil : 0;
  if (win === 'white') return role === 'white' ? POINTS.white : 0;
  return role === 'civil' ? 0 : POINTS[role];
}
// list : [{ name, pts, gain }] → tableau trié (ex aequo au même rang)
function rankHTML(list, title = 'Classement') {
  if (!list || !list.length) return '';
  const l = list.slice().sort((a, b) => b.pts - a.pts || a.name.localeCompare(b.name));
  let rank = 0, prev = null;
  return `<div class="mw-box mw-rank"><p class="mw-label">${title}</p><ol>${l.map((x, i) => { if (x.pts !== prev) { rank = i + 1; prev = x.pts; }
    return `<li${rank === 1 && x.pts > 0 ? ' class="mw-first"' : ''}><i>${rank}</i><span>${esc(x.name)}</span>${x.gain ? `<em>+${x.gain}</em>` : ''}<b>${x.pts} pt${x.pts > 1 ? 's' : ''}</b></li>`; }).join('')}</ol></div>`;
}
const wordOf = (role, civil, under) => role === 'civil' ? civil : role === 'under' ? under : null;

// ---------- écran d'accueil du jeu ----------
let mode = store.get(K + '_mode', null);   // 'local' | 'online' | null
function home() {
  ROOT.innerHTML = `
    ${CFG.hero || `<div class="mw-hero">
      <h2 class="mw-title">Mystère White</h2>
      <p class="mw-lead">Tout le monde a le même mot, sauf l’intrus. Démasquez-le.</p>
    </div>`}
    <div class="mw-modes">
      <button class="mw-card mw-yellow" data-act="mode-local"><b>Un seul téléphone</b><span>On se le passe pour découvrir son ${THING} en secret.</span></button>
      <button class="mw-card mw-mint" data-act="mode-online"><b>Un téléphone par joueur</b><span>Une partie avec un code, chacun sur son téléphone.</span></button>
    </div>
    ${rulesHTML()}`;
}
function rulesHTML() {
  return `<details class="mw-rules"><summary>Les règles</summary>
    <div class="mw-rolepics">${rolePic('civil')}${rolePic('under')}${rolePic('white')}</div><p><b>Civils</b> : ils ont tous le même ${THING}. <b>Undercover</b> : ils ont un ${THING} proche, sans savoir qu’ils sont l’intrus. <b>Mister White</b> : il n’a rien et doit bluffer.</p>
    <p>Chacun à son tour dit <b>un mot ou une courte phrase</b> sur son ${THING}, sans être trop évident. Puis tout le monde vote pour éliminer quelqu’un, qui révèle son rôle. Dans les réglages, on choisit si un Undercover ou Mister White peut parler en premier.</p>
    <p>Les <b>Civils</b> gagnent s’ils éliminent tous les intrus. Les <b>intrus</b> gagnent s’il ne reste plus qu’un Civil. Si <b>Mister White</b> est éliminé, il peut encore gagner en devinant le ${THING} des Civils.</p>
    <p><b>Points</b> : à la fin de chaque partie, tous les joueurs du camp gagnant marquent, même éliminés. Civil : <b>2 pts</b>, Mister White : <b>6 pts</b>, Undercover : <b>10 pts</b>. Si Mister White devine le ${THING}, lui seul marque. Les points s’additionnent d’une partie à l’autre pour le classement.</p></details>`;
}
function backBtn(label = 'Changer de mode') { return `<button class="mw-back" data-act="back">${label}</button>`; }

// =====================================================================
// MODE 1 : UN SEUL TÉLÉPHONE
// =====================================================================
let L = store.get(K + '_local', null) || { players: [], nU: 1, nW: 0, cats: [], fU: true, fW: false, game: null };
L.scores = L.scores || {};
if (typeof L.fU !== 'boolean') { L.fU = true; L.fW = false; }   // réglage ajouté après coup
const saveL = () => store.set(K + '_local', L);

function localRender() {
  const g = L.game;
  if (!g) return localSetup();
  if (g.step === 'play' && g.peek != null) return localPeek();
  if (g.step === 'deal') return localDeal();
  if (g.step === 'play') return localPlay();
  if (g.step === 'vote') return localVote();
  if (g.step === 'reveal') return localReveal();
  if (g.step === 'end') return endScreen(g.players.map(p => ({ name: p.name, role: p.role, alive: p.alive })), g.civil, g.under, g.winner, g.guess, true, true, localRank(g.gains || {}));
}
let themesOpen = false;   // liste des thèmes dépliée
let listOpen = false;   // liste complète dépliée : construite seulement quand on l'ouvre
ROOT.addEventListener('toggle', e => { if (e.target.matches?.('.mw-th')) themesOpen = e.target.open; if (e.target.matches?.('.mw-all') && e.target.open !== listOpen) { listOpen = e.target.open; render(); } }, true);
// qui a le droit de parler en premier : fU = Undercover, fW = Mister White
function firstHint({ fU, fW }) {
  if (fU && fW) return 'Tiré au hasard parmi tous les joueurs.';
  if (fU) return 'Tiré au hasard, mais jamais Mister White.';
  if (fW) return 'Tiré au hasard, mais jamais un Undercover.';
  return 'Toujours un Civil. Attention, tout le monde saura qu’il est innocent.';
}
function settingsHTML(n, cfg, editable = true) {
  const { nU, nW, cats, fU, fW } = cfg, ok = valid(n, nU, nW), themes = !cats.length ? 'tous' : cats.length > 2 ? cats.length + ' choisis' : cats.map(esc).join(', ');
  return `<div class="mw-box">
    <div class="mw-row"><span>Undercover</span><div class="mw-step">${editable ? `<button data-act="nU-">−</button>` : ''}<b>${nU}</b>${editable ? `<button data-act="nU+">+</button>` : ''}</div></div>
    <div class="mw-row"><span>Mister White</span><div class="mw-step">${editable ? `<button data-act="nW-">−</button>` : ''}<b>${nW}</b>${editable ? `<button data-act="nW+">+</button>` : ''}</div></div>
    <div class="mw-row"><span>Civils</span><div class="mw-step"><b>${Math.max(0, n - nU - nW)}</b></div></div>
    <p class="mw-label mw-first-l">Qui peut parler en premier ?</p>
    ${editable ? `<div class="mw-cats"><button class="mw-cat on" data-act="first-civil">Civil</button><button class="mw-cat${fU ? ' on' : ''}" data-act="fU" aria-pressed="${fU}">Undercover</button><button class="mw-cat${fW ? ' on' : ''}" data-act="fW" aria-pressed="${fW}">Mister White</button></div>` : ''}
    <p class="mw-hint">${firstHint(cfg)}</p>
    ${editable ? `<details class="mw-th"${themesOpen ? ' open' : ''}><summary>Thèmes <span>${themes}</span></summary>
    <div class="mw-cats">${CATS.map(c => `<button class="mw-cat${cats.includes(c) ? ' on' : ''}" data-act="cat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div></details>` : `<div class="mw-row"><span>Thèmes</span><b class="mw-ro">${themes}</b></div>`}
    ${n >= 3 && !ok ? `<p class="mw-warn">Il faut au moins 1 intrus et plus de Civils que d’intrus.</p>` : ''}
  </div>
  <details class="mw-rules mw-all"${listOpen ? ' open' : ''}><summary>Voir tous les ${THING}s</summary>${listOpen ? (cats.length ? CATS.filter(c => cats.includes(c)) : CATS).map(c => `<p><b>${esc(c)}</b><br>${[...new Set(CFG.pairs[c].flat())].sort((a, b) => a.localeCompare(b, 'fr')).map(esc).join(', ')}</p>`).join('') : ''}</details>`;
}
function localSetup() {
  const n = L.players.length;
  ROOT.innerHTML = `${backBtn()}
    <h3 class="mw-h">Les joueurs <em>${n}</em></h3>
    <form class="mw-add" data-form="lp" autocomplete="off"><input name="n" maxlength="18" placeholder="Prénom" enterkeyhint="done"><button>Ajouter</button></form>
    <div class="mw-chips">${L.players.map((p, i) => `<span class="mw-chip">${esc(p)}<button data-act="lp-del" data-i="${i}" aria-label="Supprimer">×</button></span>`).join('') || '<p class="mw-muted">Au moins 3 joueurs.</p>'}</div>
    ${settingsHTML(n, L)}
    ${Object.keys(L.scores).length ? rankHTML(localRank()) + `<button class="mw-link" data-act="l-reset">Remettre les points à zéro</button>` : ''}
    <div class="act"><button class="mw-go" data-act="l-start"${valid(n, L.nU, L.nW) ? '' : ' disabled'}>Distribuer les ${THING}s</button></div>`;
}
function localRank(gains = {}) { return Object.keys(L.scores).filter(n => L.players.includes(n) || gains[n]).map(n => ({ name: n, pts: L.scores[n], gain: gains[n] || 0 })); }
function localScore() {   // appelé une seule fois, quand la partie se termine
  const g = L.game; if (g.scored) return; g.scored = true; g.gains = {};
  g.players.forEach(p => { const x = gainOf(p.role, g.winner); L.scores[p.name] = (L.scores[p.name] || 0) + x; if (x) g.gains[p.name] = x; });
}
function localStart() {
  const n = L.players.length;
  const d = deal(n, L.nU, L.nW, L.cats, L);
  L.game = { step: 'deal', dealIdx: 0, shown: false, civil: d.civil, under: d.under, order: d.order, round: 1,
    players: L.players.map((name, i) => ({ name, role: d.roles[i], alive: true })), lastOut: null, winner: null, guess: null };
  saveL(); localRender();
}
function localDeal() {
  const g = L.game, p = g.players[g.dealIdx];
  if (CFG.band) {
    const next = g.players[g.dealIdx + 1];
    ROOT.innerHTML = `<div class="mw-who" style="--n:${Math.max(5, Math.min(11, p.name.length))}"><span>Passe le téléphone à</span><b>${esc(p.name)}</b></div>${bandHTML(wordOf(p.role, g.civil, g.under))}
      <button class="mw-go" data-act="l-hide" disabled>${next ? 'Passer à ' + esc(next.name) : 'Commencer le tour'}</button>
      <button class="mw-link" data-act="l-quit">Arrêter la partie</button>`;
    return;
  }
  if (!g.shown) {
    ROOT.innerHTML = `<p class="mw-kicker">Distribution ${g.dealIdx + 1} / ${g.players.length}</p>
      <div class="mw-pass"><span>Passe le téléphone à</span><b>${esc(p.name)}</b></div>
      <button class="mw-go" data-act="l-show">C’est moi, voir mon ${THING}</button>
      ${g.dealIdx ? againHTML('l-restart', 'l-quit', 'Arrêter et changer les joueurs') : '<button class="mw-link" data-act="l-quit">Arrêter la partie</button>'}`;
  } else {
    const w = wordOf(p.role, g.civil, g.under);
    ROOT.innerHTML = `<p class="mw-kicker">${esc(p.name)}, ton ${THING} secret</p>
      ${wordCard(w)}
      <button class="mw-go" data-act="l-hide">J’ai retenu, cacher</button>`;
  }
}
// quelqu'un a oublié : on lui repasse le téléphone, puis on revient au tour en cours
function localPeek() {
  const g = L.game, p = g.players[g.peek];
  if (CFG.band) { ROOT.innerHTML = `<div class="mw-who" style="--n:${Math.max(5, Math.min(11, p.name.length))}"><span>Passe le téléphone à</span><b>${esc(p.name)}</b></div>${bandHTML(wordOf(p.role, g.civil, g.under))}<button class="mw-go" data-act="l-unpeek">Revenir au tour ${g.round}</button>`; return; }
  ROOT.innerHTML = g.shown ? `<p class="mw-kicker">${esc(p.name)}, ton ${THING} secret</p>
      ${wordCard(wordOf(p.role, g.civil, g.under))}
      <button class="mw-go" data-act="l-unpeek">C’est bon, cacher</button>`
    : `<p class="mw-kicker">Revoir son ${THING}</p>
      <div class="mw-pass"><span>Passe le téléphone à</span><b>${esc(p.name)}</b></div>
      <button class="mw-go" data-act="l-show">C’est moi, voir mon ${THING}</button>
      <button class="mw-link" data-act="l-unpeek">‹ Retour</button>`;
}
const aboutHTML = w => { const t = w && CFG.about ? CFG.about(w) : ''; return t ? `<small class="mw-desc">${esc(t)}</small>` : ''; };
function wordCard(w) {
  const pic = CFG.picture ? CFG.picture(w) : '';
  return w ? `<div class="mw-word">${pic}<span>${CFG.wordLabel || 'Ton mot'}</span><b>${esc(w)}</b>${aboutHTML(w)}<em>Ne le montre à personne</em></div>`
           : `<div class="mw-word mw-white">${pic}<span>Tu es</span><b>Mister White</b><em>Tu n’as pas de ${THING} : écoute les autres et bluffe.</em></div>`;
}
// Mystère White : la bande noire. Le mot n'apparaît que tant que le doigt appuie, dans le même noir pour tous les rôles.
const bandHTML = w => { const t = w || 'Mister White', n = Math.max(5, t.length * .62, ...t.split(/[ -]/).map(x => x.length)); return `<button class="mw-band" type="button" style="--n:${n}"><b>${esc(t)}</b><em>${w ? 'Ne le montre à personne' : 'Aucun mot : écoute et bluffe'}</em><i>Garde le doigt pour lire</i></button>`; };
if (CFG.band) {
  const close = () => ROOT.querySelectorAll('.mw-band.on').forEach(x => x.classList.remove('on'));
  ROOT.addEventListener('pointerdown', e => { const x = e.target.closest('.mw-band'); if (!x) return; x.classList.add('on'); buzz(10); ROOT.querySelector('.mw-go')?.removeAttribute('disabled'); });
  ['pointerup', 'pointercancel', 'blur', 'pagehide'].forEach(t => addEventListener(t, close));
  document.addEventListener('visibilitychange', close);
  ROOT.addEventListener('contextmenu', e => { if (e.target.closest('.mw-band')) e.preventDefault(); });
}
function orderHTML(names, alive, title, ids) {   // ids : sur un seul téléphone, on touche un prénom pour revoir son mot
  return `<div class="mw-box"><p class="mw-label">${title}</p><ol class="mw-order">${names.map((n, k) => `<li class="${alive[k] ? '' : 'out'}">${ids && alive[k] ? `<button data-act="l-peek" data-i="${ids[k]}"><span>${esc(n)}</span><em>Revoir</em></button>` : esc(n)}</li>`).join('')}</ol></div>`;
}
// recommencer ou arrêter, pareil dans les deux modes
const REDO = `Redistribuer les ${THING}s`;
const againHTML = (again, stop, txt) => `<div class="mw-again"><button data-act="${again}">${REDO}</button><button data-act="${stop}">${txt}</button></div>`;
function localPlay() {
  const g = L.game, names = g.order.map(i => g.players[i].name), alive = g.order.map(i => g.players[i].alive);
  ROOT.innerHTML = `<p class="mw-kicker">Tour ${g.round}</p><h3 class="mw-h">Chacun décrit son ${THING}</h3>
    <p class="mw-muted">Un mot ou une courte phrase chacun, dans cet ordre.</p>
    ${orderHTML(names, alive, 'Ordre de parole', g.order)}
    ${againHTML('l-restart', 'l-quit', 'Arrêter et changer les joueurs')}
    <div class="act"><button class="mw-go" data-act="l-vote">Passer au vote</button></div>`;
}
function localVote() {
  const g = L.game;
  ROOT.innerHTML = `<p class="mw-kicker">Tour ${g.round}, vote</p><h3 class="mw-h">Qui éliminer ?</h3>
    <p class="mw-muted">Discutez, votez à main levée, puis touchez la personne éliminée.</p>
    <div class="mw-pick">${g.players.map((p, i) => p.alive ? `<button${g.pick === i ? ' class="on"' : ''} data-act="l-pick" data-i="${i}">${esc(p.name)}</button>` : '').join('')}</div>
    <button class="mw-link" data-act="l-back-play">Revenir au tour ${g.round}</button>
    <div class="act"><button class="mw-go" data-act="l-out"${g.pick == null ? ' disabled' : ''}>${g.pick == null ? 'Choisis un prénom' : 'Éliminer ' + esc(g.players[g.pick].name)}</button></div>`;
}
function localReveal() {
  const g = L.game, p = g.players[g.lastOut];
  if (p.role === 'white' && g.guess === null) {
    ROOT.innerHTML = `<div class="mw-reveal mw-white">${rolePic('white')}<span>${esc(p.name)} était</span><b>Mister White</b></div>
      <p class="mw-muted">Dernière chance : ${esc(p.name)} essaie de deviner le ${THING} des Civils.</p>
      <form class="mw-add" data-form="lguess" autocomplete="off"><input name="g" maxlength="30" placeholder="Le ${THING} des Civils" enterkeyhint="done"><button>Valider</button></form>`;
    return;
  }
  ROOT.innerHTML = `<div class="mw-reveal mw-${p.role}">${rolePic(p.role)}<span>${esc(p.name)} était</span><b>${ROLE[p.role]}</b></div>
    ${p.role === 'white' ? `<p class="mw-muted">Il a proposé « ${esc(g.guess)} » : raté !</p>` : ''}
    <button class="mw-go" data-act="l-next">Continuer</button>`;
}
function localEliminate(i) {
  const g = L.game; g.players[i].alive = false; g.lastOut = i; g.guess = null; g.step = 'reveal'; saveL(); localRender();
}
function localAfterReveal() {
  const g = L.game, w = winner(g.players.map(p => p.role), g.players.map(p => p.alive));
  if (w) { g.winner = w; g.step = 'end'; localScore(); } else { g.round++; g.step = 'play'; }
  saveL(); localRender();
}
function localGuess(text) {
  const g = L.game; g.guess = text.trim() || '…';
  if (norm(g.guess) && norm(g.guess) === norm(g.civil)) { g.winner = 'white'; g.step = 'end'; localScore(); saveL(); return localRender(); }
  saveL(); localRender();
}

// ---------- écran de fin (commun aux deux modes) ----------
function endScreen(players, civil, under, win, guess, isLocal, canReplay = true, rank = null) {
  const title = win === 'civils' ? 'Les Civils gagnent' : win === 'white' ? 'Mister White gagne' : 'Les intrus gagnent';
  const sub = win === 'white' ? `Mister White a trouvé : « ${esc(civil)} ».` : win === 'civils' ? 'Tous les intrus ont été démasqués.' : 'Il ne reste plus qu’un Civil.';
  ROOT.innerHTML = `<div class="mw-end mw-end-${win}">${rolePic(win === 'civils' ? 'civil' : win === 'white' ? 'white' : 'under')}<b>${title}</b><em>${sub}</em><p class="mw-qui">${players.filter(p => p.role !== 'civil').map(p => `<span><b>${esc(p.name)}</b>${ROLE[p.role]}</span>`).join('')}</p></div>
    <div class="mw-box mw-words"><div><span>Civils</span><b>${esc(civil)}</b>${aboutHTML(civil)}</div><div><span>Undercover</span><b>${esc(under)}</b>${aboutHTML(under)}</div></div>
    ${canReplay ? `<button class="mw-go" data-act="${isLocal ? 'l-replay' : 'o-replay'}">Rejouer</button>` : `<p class="mw-muted mw-center">Reste sur cette page : l’hôte peut relancer une partie.</p>`}
    <button class="mw-link" data-act="${isLocal ? 'l-edit' : 'o-lobby'}">${isLocal ? 'Changer les joueurs ou les réglages' : canReplay ? 'Revenir au salon (joueurs, réglages)' : ''}</button>
    ${rankHTML(rank)}
    <div class="mw-box"><p class="mw-label">Les rôles</p><ul class="mw-roles">${players.map(p => `<li class="mw-r-${p.role}${p.alive ? '' : ' out'}">${rolePic(p.role, 'xs')}<span>${esc(p.name)}</span><b>${ROLE[p.role]}</b></li>`).join('')}</ul></div>`;
  if (!isLocal && !canReplay) ROOT.querySelector('.mw-link')?.remove();
  const endKey = civil + '|' + under + '|' + players.map(p => p.name + p.role).join();   // confettis une seule fois par partie
  if (ROOT._confetti !== endKey) { ROOT._confetti = endKey; confettiBurst(); }
}
function confettiBurst() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = ROOT.querySelector('.mw-end'); if (!box) return;
  const r = box.getBoundingClientRect(), cv = document.createElement('canvas'); cv.className = 'r-confetti';
  const dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  document.body.appendChild(cv); const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  const cols = ['#ffd93d', '#6bcb77', '#ff6b6b', '#4d96ff', '#111'];
  const parts = Array.from({ length: 80 }, () => { const a = rnd(360) * Math.PI / 180, sp = 3 + rnd(60) / 10; return { x: r.left + r.width / 2, y: r.top + r.height / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, s: 5 + rnd(5), rot: rnd(360), c: cols[rnd(cols.length)] }; });
  const t0 = performance.now();
  (function f(now) { const t = now - t0; ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts.forEach(p => { p.vy += .2; p.x += p.vx; p.y += p.vy; p.rot += 6; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t / 1500); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    if (t < 1500) requestAnimationFrame(f); else cv.remove(); })(t0);
}

// =====================================================================
// MODE 2 : UN TÉLÉPHONE PAR JOUEUR
// =====================================================================
const topicOf = code => 'cestlafolie-' + K + '-' + code.toLowerCase() + '-' + CFG.salt;
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const enc = s => new TextEncoder().encode(s);
const subtle = crypto.subtle;

let O = null;        // état de la partie en ligne
let chan = null;     // canal temps réel
let fresh = false;   // partie tout juste créée : son code doit être libre
let me = null;       // { code, pid, name, host, priv(jwk), pub }

async function genKeys() {
  const kp = await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
  return { priv: await subtle.exportKey('jwk', kp.privateKey), pub: b64(await subtle.exportKey('raw', kp.publicKey)) };
}
async function sharedKey(privJwk, pubB64) {
  const priv = await subtle.importKey('jwk', privJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
  const pub = await subtle.importKey('raw', unb64(pubB64), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  return subtle.deriveKey({ name: 'ECDH', public: pub }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(privJwk, pubB64, obj) {
  const k = await sharedKey(privJwk, pubB64), iv = crypto.getRandomValues(new Uint8Array(12));
  return { iv: b64(iv), ct: b64(await subtle.encrypt({ name: 'AES-GCM', iv }, k, enc(JSON.stringify(obj)))) };
}
async function open_(privJwk, pubB64, box) {
  const k = await sharedKey(privJwk, pubB64);
  return JSON.parse(new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, k, unb64(box.ct))));
}

function freshState() { return { players: [], cfg: { nU: 1, nW: 0, cats: [], fU: true, fW: false }, phase: 'lobby', gid: null, order: [], alive: {}, r: 0, votes: {}, mine: null, last: null, end: null, guessSent: false, hostPub: null }; }
const roomKey = code => K + '_room_' + code;
// renvoie true si le message est parti (après plusieurs essais si besoin)
const send = obj => {
  if (!chan) return Promise.resolve(false);
  const o = O;
  return chan.publish(Object.assign({ gid: O && O.gid }, obj)).then(() => true, e => {
    netFail(e);
    o._resSent = o._endSent = o._wgSent = null; o._gone = {};   // l'hôte redonnera ses décisions quand le réseau reviendra
    return false;
  });
};
// réglages : un seul message quand l'hôte a fini de toucher aux boutons
let cfgT = null;
const sendCfg = () => { clearTimeout(cfgT); const o = O; cfgT = setTimeout(() => { if (O === o && O.phase === 'lobby') send({ k: 'cfg', cfg: O.cfg }); }, 500); };

function connect(code) {
  if (chan) chan.close();
  O = freshState();
  chan = liveTopic(topicOf(code), {
    relay: relayOf(code),
    active: () => onTabNow(CFG.tab) || (me && me.host),   // l'hôte arbitre : il reste connecté même s'il regarde un autre jeu
    onStatus: s => { O.net = s; if (s === 'on' && O.ready) hostTick(); const el = ROOT.querySelector('.mw-net'); if (el) { el.className = 'mw-net ' + s; el.lastElementChild.textContent = s === 'on' ? 'Connecté' : s === 'offline' ? 'Hors ligne' : 'Connexion…'; } },
    onReady: async () => {
      const o = O;
      if (fresh && O.used) { const c = await newCode(); if (O === o) enterRoom(c, me.name, true); return; }   // code déjà pris par une autre partie : on en tire un autre
      fresh = false; O.ready = true; ensureJoined(); hostTick(); onlineRender();
    },
    onMessage: (d) => { O.used = true; handle(d); if (O.ready) { hostTick(); onlineRender(); } },
  });
}
function ensureJoined() {
  if (!O.players.some(p => p.pid === me.pid && p.name === me.name && p.pub === me.pub)) send({ k: 'join', pid: me.pid, name: me.name, pub: me.pub });
}
function handle(d) {
  if (d.k === 'join' && typeof d.pid === 'string' && typeof d.name === 'string' && typeof d.pub === 'string') {
    const p = O.players.find(x => x.pid === d.pid);
    if (p) { p.name = d.name.slice(0, 18); p.pub = d.pub; } else if (O.players.length < 20) O.players.push({ pid: d.pid, name: d.name.slice(0, 18), pub: d.pub });
  } else if (d.k === 'leave') { O.players = O.players.filter(p => p.pid !== d.pid); }
  else if (d.k === 'cfg' && d.cfg) {
    if (me.host && O.ready) return;   // l'hôte a déjà ses propres réglages, peut-être plus récents
    O.cfg = { nU: +d.cfg.nU || 0, nW: +d.cfg.nW || 0, cats: Array.isArray(d.cfg.cats) ? d.cfg.cats.filter(c => CATS.includes(c)) : [], fU: d.cfg.fU !== false, fW: d.cfg.fW === true };
    if (me.host) { const x = defaults(O.players.length); O._manual = x.nU !== O.cfg.nU || x.nW !== O.cfg.nW; }   // page rechargée : on garde les réglages choisis à la main
  }
  else if (d.k === 'start' && d.gid && Array.isArray(d.order) && d.box) {
    if (d.gid === O.gid) return;   // reçu deux fois
    if (O.ready && (O.phase === 'play' || O.phase === 'guess') && d.box[me.pid]) toast('Nouvelle distribution : regarde ton ' + THING, 3500);
    Object.assign(O, { phase: 'play', gid: d.gid, order: d.order, alive: Object.fromEntries(d.order.map(p => [p, true])), r: 0, votes: {}, mine: null, last: null, end: null, guessSent: false, hostPub: d.hostPub, box: d.box[me.pid] || null, names: d.names || {} });
    if (O.box) open_(me.priv, d.hostPub, O.box).then(x => { if (O.gid === d.gid) { O.mine = x; onlineRender(); } }).catch(() => { O.mine = { err: true }; onlineRender(); });
  }
  else if (d.gid !== O.gid) return;   // message d'une ancienne partie
  else if (d.k === 'vote' && d.r === O.r && O.phase === 'play' && O.alive[d.pid] && O.alive[d.t]) { (O.votes[d.r] = O.votes[d.r] || {})[d.pid] = d.t; }
  else if (d.k === 'res' && d.r === O.r) {
    O.last = { out: d.out, role: d.role || null, tie: !d.out, guess: null, ok: null };
    if (d.out) O.alive[d.out] = false;
    O.r++;
    O.phase = d.role === 'white' ? 'guess' : 'play';
  }
  else if (d.k === 'gone' && O.alive[d.pid] && ROLE[d.role]) {   // un joueur a quitté en pleine partie : il est retiré du jeu
    O.alive[d.pid] = false;
    const v = O.votes[O.r]; if (v) { delete v[d.pid]; Object.keys(v).forEach(k => { if (v[k] === d.pid) delete v[k]; }); }
    if (O.phase === 'guess' && O.last && O.last.out === d.pid) O.phase = 'play';
    if (O.phase !== 'guess') O.last = { out: d.pid, role: d.role, gone: true, kick: !!d.kick, tie: false, guess: null, ok: null };
  }
  else if (d.k === 'guess' && O.phase === 'guess' && O.last && d.pid === O.last.out) { O.last.guess = String(d.text || '').slice(0, 30); }
  else if (d.k === 'wg' && O.phase === 'guess' && O.last) { O.last.ok = !!d.ok; O.last.guess = d.text; O.phase = 'play'; }
  else if (d.k === 'end' && d.roles) { O.end = d; O.phase = 'end'; if (Array.isArray(d.scores)) O.scores = d.scores.map(x => ({ name: x.name, pts: x.pts, gain: 0 })); }
  else if (d.k === 'lobby') { Object.assign(O, { phase: 'lobby', end: null, last: null }); if (Array.isArray(d.scores)) O.scores = d.scores; }
  else if (d.k === 'scores' && Array.isArray(d.scores)) { O.scores = d.scores; }
}
// ----- l'hôte arbitre : dépouillement, révélations, fin de partie -----
function hostSecret() { return store.get(roomKey(me.code), {}).secret || null; }
function hostTick() {
  if (!me || !me.host || !O.ready) return;
  // salon : réglages adaptés automatiquement au nombre de joueurs
  if (O.phase === 'lobby') {
    const n = O.players.length;
    // tant que l'hôte n'a pas touché aux réglages (ou s'ils deviennent impossibles), on applique ceux conseillés
    if (n >= 3 && O._cfgN !== n && (!O._manual || !valid(n, O.cfg.nU, O.cfg.nW))) {
      O._cfgN = n; const d = defaults(n);
      if (d.nU !== O.cfg.nU || d.nW !== O.cfg.nW) { O.cfg = Object.assign({}, O.cfg, d); sendCfg(); }
    }
    return;
  }
  const sec = hostSecret();
  if (!sec || sec.gid !== O.gid) return;
  // joueur parti en pleine partie : on le retire (sinon le vote attendrait sa voix pour toujours)
  if (O.phase === 'play' || O.phase === 'guess') {
    O._gone = O._gone || {};
    const gone = O.order.find(p => O.alive[p] && !O.players.some(x => x.pid === p) && O._gone[p] !== O.gid);
    if (gone) { O._gone[gone] = O.gid; send({ k: 'gone', pid: gone, role: sec.roles[gone] }); return; }
  }
  if (O.phase === 'play') {
    // fin de partie ?
    const w = winner(O.order.map(p => sec.roles[p]), O.order.map(p => O.alive[p]));
    if (w) { if (!O.end && O._endSent !== O.gid) { O._endSent = O.gid; send({ k: 'end', winner: w, roles: sec.roles, civil: sec.civil, under: sec.under, scores: hostScore(sec, w) }); } return; }
    // tout le monde a voté : dépouillement
    const aliveIds = O.order.filter(p => O.alive[p]), v = O.votes[O.r] || {};
    if (aliveIds.length && aliveIds.every(p => v[p]) && O._resSent !== O.gid + ':' + O.r) {
      O._resSent = O.gid + ':' + O.r;
      const count = {}; Object.values(v).forEach(t => count[t] = (count[t] || 0) + 1);
      const max = Math.max(...Object.values(count)), top = Object.keys(count).filter(t => count[t] === max);
      if (top.length === 1) send({ k: 'res', r: O.r, out: top[0], role: sec.roles[top[0]] });
      else send({ k: 'res', r: O.r, out: null });
    }
  } else if (O.phase === 'guess' && O.last && O.last.guess !== null && O._wgSent !== O.gid + ':' + O.r) {
    O._wgSent = O.gid + ':' + O.r;
    const ok = !!norm(O.last.guess) && norm(O.last.guess) === norm(sec.civil);
    send({ k: 'wg', ok, text: O.last.guess });
    if (ok) { O._endSent = O.gid; const sc = hostScore(sec, 'white'); setTimeout(() => send({ k: 'end', winner: 'white', roles: sec.roles, civil: sec.civil, under: sec.under, scores: sc }), 300); }
  }
}
// l'hôte tient le classement de la salle (par joueur), et l'envoie à tout le monde
function hostRank(gains = {}) {
  const sc = store.get(roomKey(me.code), {}).scores || {};
  return Object.keys(sc).filter(pid => gains[pid] !== undefined || O.players.some(p => p.pid === pid)).map(pid => ({ name: (O.players.find(p => p.pid === pid) || {}).name || sc[pid].name, pts: sc[pid].pts, gain: gains[pid] || 0 }));
}
function hostScore(sec, win) {
  const r = store.get(roomKey(me.code), {}); r.scores = r.scores || {};
  if (r.scoredGid === sec.gid) return hostRank({});
  r.scoredGid = sec.gid; const gains = {};
  Object.keys(sec.roles).forEach(pid => { const x = gainOf(sec.roles[pid], win), cur = r.scores[pid] || { name: nameOf(pid), pts: 0 };
    cur.name = nameOf(pid); cur.pts += x; r.scores[pid] = cur; gains[pid] = x; });
  store.set(roomKey(me.code), r);
  return hostRank(gains);
}
async function hostStart() {
  const players = O.players.slice(), n = players.length, { cats } = O.cfg; let { nU, nW } = O.cfg;
  if (O._starting) return;
  if (n < 3) return toast('Il faut au moins 3 joueurs');
  if (!valid(n, nU, nW)) ({ nU, nW } = defaults(n));   // des joueurs sont partis depuis la dernière partie : réglages conseillés
  const o = O; o._starting = true;   // un double appui ne distribue pas deux fois
  try {
  const d = deal(n, nU, nW, cats, O.cfg), gid = Date.now().toString(36) + rnd(1e6).toString(36);
  const roles = {}, box = {}, names = {};
  players.forEach((p, i) => { roles[p.pid] = d.roles[i]; names[p.pid] = p.name; });
  for (const p of players) box[p.pid] = await seal(me.priv, p.pub, { word: wordOf(roles[p.pid], d.civil, d.under) });
  const r = store.get(roomKey(me.code), {}); r.secret = { gid, roles, civil: d.civil, under: d.under }; store.set(roomKey(me.code), r);
  const msg = { k: 'start', gid, order: d.order.map(i => players[i].pid), hostPub: me.pub, box, names };
  if (new TextEncoder().encode(JSON.stringify(msg)).length > 3900) return toast('Trop de joueurs pour une partie en ligne');
  await send(msg);
  } finally { setTimeout(() => { o._starting = false; }, 1500); }
}

// ----- écrans du mode en ligne -----
const nameOf = pid => (O.names && O.names[pid]) || (O.players.find(p => p.pid === pid) || {}).name || '?';
function netHTML() { const s = O.net || 'wait'; return `<p class="mw-net ${s}"><i></i><span>${s === 'on' ? 'Connecté' : s === 'offline' ? 'Hors ligne' : 'Connexion…'}</span></p>`; }

function onlineEntry() {
  const hp = decodeURIComponent(location.hash.slice(1)).split('/');
  const code = hp[0] === CFG.tab ? (hp[1] || '').replace(/\D/g, '').slice(0, 4) : '';
  const lastName = store.get('mw_name', '');
  ROOT.innerHTML = `${backBtn()}
    <div class="mw-box">
      <p class="mw-label">Rejoindre une partie</p>
      <form class="mw-form" data-form="join" autocomplete="off">
        ${codeInput('mw-code-in', esc(code))}
        <input name="name" maxlength="18" placeholder="Ton prénom" value="${esc(lastName)}">
        <button class="mw-go">Rejoindre</button>
      </form>
    </div>
    <p class="mw-or">ou</p>
    <div class="mw-box">
      <p class="mw-label">Créer une partie</p>
      <form class="mw-form" data-form="create" autocomplete="off">
        <input name="name" maxlength="18" placeholder="Ton prénom" value="${esc(lastName)}">
        <button class="mw-go mw-dark">Créer et inviter</button>
      </form>
    </div>`;
}
async function enterRoom(code, name, host) {
  name = name.trim().replace(/\s+/g, ' ').slice(0, 18);
  if (!name) return toast('Indique ton prénom');
  if (!/^\d{4}$/.test(code)) return toast('Le code fait 4 chiffres');
  store.set('mw_name', name);
  let r = store.get(roomKey(code), null);
  if (!r || !r.priv) { const k = await genKeys(); r = { pid: rnd(1e9).toString(36) + rnd(1e9).toString(36), priv: k.priv, pub: k.pub }; }
  r.name = name; r.host = host || !!r.host; r.at = Date.now(); store.set(roomKey(code), r);
  me = Object.assign({ code }, r);
  store.set(K + '_cur', code);
  if (location.hash.slice(1).split('/')[0] === CFG.tab) history.replaceState(null, '', '#' + CFG.tab + '/' + code);
  connect(code);
  onlineRender();
}
function leaveRoom() {
  if (chan && me) chan.publish({ k: 'leave', pid: me.pid }).catch(() => {});
  if (chan) chan.close(); chan = null; O = null; me = null;
  keepAwake(K, false);
  store.del(K + '_cur'); if (location.hash.slice(1).split('/')[0] === CFG.tab) history.replaceState(null, '', '#' + CFG.tab);
  render();
}

// Redessine l'écran sans perdre ce que l'utilisateur est en train de faire :
// carte du mot ouverte, texte en cours de saisie, curseur.
function keepUI(fn) {
  const det = ROOT.querySelector('.mw-secret'), wasOpen = det ? det.open : null, detR = det && det.dataset.r;
  const vals = {}; ROOT.querySelectorAll('input[name]').forEach(i => { vals[i.closest('form')?.dataset.form + ':' + i.name] = i.value; });
  const f = document.activeElement, fKey = f && ROOT.contains(f) && f.name ? f.closest('form')?.dataset.form + ':' + f.name : null;
  const sel = fKey && f.selectionStart != null ? [f.selectionStart, f.selectionEnd] : null;
  fn();
  const det2 = ROOT.querySelector('.mw-secret'); if (det2 && wasOpen !== null) det2.open = wasOpen && det2.dataset.r === detR;   // nouveau tour : le secret se referme
  ROOT.querySelectorAll('input[name]').forEach(i => { const k = i.closest('form')?.dataset.form + ':' + i.name; if (vals[k] !== undefined && vals[k] !== '') i.value = vals[k]; });
  if (fKey) { const i = [...ROOT.querySelectorAll('input[name]')].find(x => x.closest('form')?.dataset.form + ':' + x.name === fKey); if (i) { i.focus(); if (sel) try { i.setSelectionRange(sel[0], sel[1]); } catch {} } }
}
function onlineRender() { keepUI(onlineRender_); }
function onlineRender_() {
  keepAwake(K, !!(me && me.host && O && (O.phase === 'play' || O.phase === 'guess')));
  if (!me) return onlineEntry();
  if (!O.ready) { ROOT.innerHTML = `${netHTML()}<p class="mw-muted mw-center mw-pad">Connexion à la partie ${esc(me.code)}…</p>`; return; }
  if (O.phase === 'lobby') return lobby();
  if (O.phase === 'end') {
    const e = O.end, players = O.order.map(p => ({ name: nameOf(p), role: e.roles[p], alive: O.alive[p] }));
    return endScreen(players, e.civil, e.under, e.winner, null, false, me.host, e.scores || null);
  }
  if (!O.order.includes(me.pid)) { ROOT.innerHTML = `${netHTML()}<div class="mw-box mw-center"><b>Partie en cours</b><p class="mw-muted">Tu joueras à la prochaine. L’hôte peut relancer quand celle-ci est finie.</p></div>${leaveBtn()}`; return; }
  return game();
}
function leaveBtn() { return `<button class="mw-link" data-act="o-leave">Quitter la partie</button>`; }
function lobby() {
  const n = O.players.length, url = location.origin + location.pathname + '#' + CFG.tab + '/' + me.code;
  ROOT.innerHTML = `${netHTML()}${me.host ? '' : `<div class="mw-pass mw-wait"><span>Bienvenue ${esc(me.name)}</span><b>En attente…</b><span>L’hôte va lancer la partie.</span></div>`}
    <div class="mw-codebox"><span>Code de la partie</span><b>${esc(me.code)}</b>
      <button class="mw-share" data-act="o-share" data-url="${esc(url)}">Inviter</button></div>
    <h3 class="mw-h">Dans le salon <em>${n}</em></h3>
    <div class="mw-chips">${O.players.map(p => `<span class="mw-chip${p.pid === me.pid ? ' me' : ''}">${esc(p.name)}${p.pid === me.pid ? ' (toi)' : ''}</span>`).join('')}</div>
    ${settingsHTML(n, O.cfg, me.host)}
    ${me.host ? (() => { const r = hostRank(); return r.length ? rankHTML(r) + `<button class="mw-link" data-act="o-reset">Remettre les points à zéro</button>` : ''; })() : rankHTML(O.scores)}
    ${leaveBtn()}
    ${me.host ? `<div class="act"><button class="mw-go" data-act="o-start"${valid(n, O.cfg.nU, O.cfg.nW) ? '' : ' disabled'}>Lancer la partie</button></div>` : ''}`;
}
function game() {
  const aliveMe = O.alive[me.pid], v = O.votes[O.r] || {}, aliveIds = O.order.filter(p => O.alive[p]);
  const voted = aliveIds.filter(p => v[p]).length, myVote = v[me.pid];
  let top = '';
  if (O.last) {
    if (O.last.tie) top = `<div class="mw-note">Égalité au vote : on revote.</div>`;
    else if (O.last.gone) top = `<div class="mw-reveal mw-${O.last.role} mw-small">${rolePic(O.last.role, 'sm')}<span>${esc(nameOf(O.last.out))} ${O.last.kick ? 'a été retiré de la partie' : 'a quitté la partie'}. C’était</span><b>${ROLE[O.last.role]}</b><em></em></div>`;
    else if (O.last.role) {
      const extra = O.last.role === 'white' ? (O.phase === 'guess' ? `Dernière chance : deviner le ${THING}.` : O.last.ok === false ? (O.last.guess ? `Réponse proposée : « ${esc(O.last.guess)} ». Raté !` : 'Aucune réponse.') : '') : '';
      top = `<div class="mw-reveal mw-${O.last.role} mw-small">${rolePic(O.last.role, 'sm')}<span>${esc(nameOf(O.last.out))} était</span><b>${ROLE[O.last.role]}</b><em>${extra}</em></div>`;
    }
  }
  const mine = O.mine ? (O.mine.err ? `<div class="mw-note">Impossible de lire ton ${THING}. Quitte et rejoins la partie.</div>` : `<details class="mw-secret" data-r="${esc(O.gid || '')}.${O.r}"><summary><span class="o">Toucher pour voir mon ${THING}</span><span class="c">Cacher mon ${THING}</span></summary>${wordCard(O.mine.word)}</details>`) : `<p class="mw-muted mw-center">Réception de ton ${THING}…</p>`;
  let action = '', voting = false;
  if (O.phase === 'guess' && O.last && O.last.out === me.pid) {
    action = O.last.guess !== null ? `<p class="mw-muted mw-center">Réponse envoyée…</p>` :
      `<div class="mw-box"><p class="mw-label">Dernière chance : devine le ${THING} des Civils</p><form class="mw-add" data-form="oguess" autocomplete="off"><input name="g" maxlength="30" placeholder="Le ${THING} des Civils" enterkeyhint="done"><button>Valider</button></form></div>`;
  } else if (O.phase === 'guess') {
    action = `<p class="mw-muted mw-center">${esc(nameOf(O.last.out))} essaie de deviner le ${THING}…</p>` +
      (me.host ? `<button class="mw-link" data-act="o-skipguess">Passer sans la réponse de ${esc(nameOf(O.last.out))}</button>` : '');
  } else if (!aliveMe) {
    action = `<div class="mw-note">Tu ne joues plus : regarde la suite sans rien dire !</div><p class="mw-muted mw-center">Votes : ${voted} / ${aliveIds.length}</p>`;
  } else {
    voting = true;
    action = `<p class="mw-muted mw-center">${voted} / ${aliveIds.length} ont voté${voted === aliveIds.length ? (me.host ? ', dépouillement…' : ', dépouillement… Le téléphone de l’hôte doit être allumé.') : myVote ? '. Tu peux encore changer.' : ''}</p>`;
  }
  // qui n'a pas encore voté (téléphone verrouillé, Safari fermé…) : l'hôte peut le retirer pour débloquer le vote
  const waiting = O.phase === 'play' ? aliveIds.filter(p => !v[p]) : [];
  if (waiting.length && voted) {
    action += `<p class="mw-muted mw-center">En attente de : ${waiting.map(p => esc(nameOf(p))).join(', ')}</p>`;
    if (me.host) action += `<div class="mw-kick">${waiting.filter(p => p !== me.pid).map(p => `<button class="mw-link" data-act="o-kick" data-p="${esc(p)}">Retirer ${esc(nameOf(p))} (ne répond plus)</button>`).join('')}</div>`;
  }
  ROOT.innerHTML = `${netHTML()}<p class="mw-kicker">Partie ${esc(me.code)}, tour ${O.r + 1}</p>
    ${top}${mine}
    ${voting ? `<div class="mw-box"><p class="mw-label">Parlez dans cet ordre, puis votez</p><ol class="mw-order mw-vote">${O.order.map(p => `<li class="${O.alive[p] ? '' : 'out'}"><span>${esc(nameOf(p))}${p === me.pid ? ' (toi)' : ''}</span>${O.alive[p] && p !== me.pid ? `<button class="${myVote === p ? 'on' : ''}" data-act="o-vote" data-p="${esc(p)}" aria-label="Voter contre ${esc(nameOf(p))}">${myVote === p ? 'Ton vote' : 'Voter'}</button>` : ''}</li>`).join('')}</ol></div>`
      : orderHTML(O.order.map(nameOf), O.order.map(p => O.alive[p]), 'Ordre de parole')}
    ${action}
    ${me.host ? againHTML('o-restart', 'o-lobby', 'Arrêter et revenir au salon') : `<p class="mw-muted mw-center">Pour recommencer, c’est l’hôte qui a le bouton.</p>`}${leaveBtn()}`;
}

// =====================================================================
// navigation entre les écrans
// =====================================================================
function render() {
  if (!mode) return home();
  if (mode === 'local') return localRender();
  return onlineRender();
}

ROOT.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const a = b.dataset.act;
  if (a === 'mode-local') { mode = 'local'; store.set(K + '_mode', mode); return render(); }
  if (a === 'mode-online') { mode = 'online'; store.set(K + '_mode', mode); return render(); }
  if (a === 'back') { if (me) leaveRoom(); mode = null; store.set(K + '_mode', null); return render(); }
  // réglages (local ou hôte en ligne)
  if (a === 'first-civil') return toast('Un Civil peut toujours commencer');
  if (/^(nU|nW)[+-]$|^cat$|^f[UW]$/.test(a)) {
    const cfg = mode === 'local' ? L : O.cfg, n = mode === 'local' ? L.players.length : O.players.length;
    if (a === 'cat') { const c = b.dataset.v; cfg.cats = cfg.cats.includes(c) ? cfg.cats.filter(x => x !== c) : [...cfg.cats, c]; }
    else if (a === 'fU' || a === 'fW') cfg[a] = !cfg[a];
    else { const k = a.slice(0, 2), up = a.endsWith('+'); cfg[k] = Math.max(0, Math.min(k === 'nW' ? 2 : maxImp(n), cfg[k] + (up ? 1 : -1))); }
    if (mode === 'local') { saveL(); return render(); }
    if (a[0] === 'n') O._manual = true;
    sendCfg(); return render();
  }
  // mode un seul téléphone
  if (a === 'lp-del') { L.players.splice(+b.dataset.i, 1); Object.assign(L, defaults(L.players.length)); saveL(); return render(); }
  if (a === 'l-start') return localStart();
  if (a === 'l-reset') { if (!confirm('Remettre tous les points à zéro ?')) return; L.scores = {}; saveL(); return render(); }
  if (a === 'l-show') { L.game.shown = true; saveL(); return render(); }
  if (a === 'l-hide') { const g = L.game; g.shown = false; g.dealIdx++; if (g.dealIdx >= g.players.length) g.step = 'play'; saveL(); return render(); }
  if (a === 'l-peek') { L.game.peek = +b.dataset.i; L.game.shown = false; saveL(); render(); return scrollTo(0, 0); }
  if (a === 'l-unpeek') { L.game.peek = null; L.game.shown = false; saveL(); return render(); }
  if (a === 'l-vote') { L.game.step = 'vote'; saveL(); render(); return scrollTo(0, 0); }
  if (a === 'l-back-play') { L.game.step = 'play'; saveL(); return render(); }
  if (a === 'l-pick') { L.game.pick = +b.dataset.i; buzz(8); return render(); }
  if (a === 'l-out') { const i = L.game.pick; if (i == null) return; L.game.pick = null; localEliminate(i); return scrollTo(0, 0); }
  if (a === 'l-next') return localAfterReveal();
  if (a === 'l-replay') return localStart();
  if (a === 'l-restart') { if (confirm(REDO + ' ? La partie repart de zéro, les points sont gardés.')) localStart(); return; }
  if (a === 'o-restart') { if (me.host && confirm(REDO + ' ? La partie repart de zéro, les points sont gardés.')) hostStart(); return; }
  if (a === 'l-edit' || a === 'l-quit') { if (a === 'l-quit' && !confirm('Arrêter la partie en cours ?')) return; L.game = null; saveL(); return render(); }
  // mode un téléphone par joueur
  if (a === 'o-share') { const url = b.dataset.url; if (navigator.share) navigator.share({ title: CFG.name, text: 'Rejoins ma partie de ' + CFG.name + ' : code ' + me.code, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => toast('Lien copié')).catch(() => toast(url)); return; }
  if (a === 'o-start') return hostStart();
  if (a === 'o-vote') {
    const o = O, r = O.r, t = b.dataset.p, v = O.votes[r] = O.votes[r] || {};
    if (v[me.pid] === t) return;
    v[me.pid] = t; buzz(8); render();
    send({ k: 'vote', r, pid: me.pid, t }).then(ok => { if (!ok && O === o && v[me.pid] === t) { delete v[me.pid]; render(); } });   // pas parti : on ne fait pas croire qu'il est compté
    return;
  }
  if (a === 'o-replay') return hostStart();
  if (a === 'o-lobby') { if (me.host && O.phase !== 'end' && !confirm('Arrêter la partie et revenir au salon ?')) return; if (me.host) send({ k: 'lobby', scores: hostRank() }); return; }
  if (a === 'o-kick') {
    const p = b.dataset.p, sec = hostSecret();
    if (!me.host || !sec || !sec.roles[p] || !O.alive[p] || !confirm('Retirer ' + nameOf(p) + ' de la partie ? Son rôle sera révélé.')) return;
    O._gone = O._gone || {}; O._gone[p] = O.gid; send({ k: 'gone', pid: p, role: sec.roles[p], kick: true }); return;
  }
  if (a === 'o-skipguess') { if (!me.host || O.phase !== 'guess' || !O.last || O.last.guess !== null || !confirm('Passer sans attendre sa réponse ?')) return; O.last.guess = ''; hostTick(); return render(); }
  if (a === 'o-reset') { if (!confirm('Remettre tous les points à zéro ?')) return; const r = store.get(roomKey(me.code), {}); r.scores = {}; store.set(roomKey(me.code), r); O.scores = []; send({ k: 'scores', scores: [] }); return render(); }
  if (a === 'o-leave') { if (confirm('Quitter la partie ?')) leaveRoom(); return; }
});
ROOT.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, kind = f.dataset.form;
  if (kind === 'lp') {
    const v = f.n.value.trim().replace(/\s+/g, ' ').slice(0, 18); if (!v) return;
    if (L.players.length >= 20) return toast('Maximum 20 joueurs');
    if (L.players.some(p => p.toLowerCase() === v.toLowerCase())) return toast(v + ' est déjà dans la liste');
    L.players.push(v); Object.assign(L, defaults(L.players.length)); saveL(); render();
    const inp = ROOT.querySelector('[data-form="lp"] input'); if (inp) inp.focus();
  } else if (kind === 'lguess') localGuess(f.g.value);
  else if (kind === 'join') { fresh = false; enterRoom(f.code.value.replace(/\D/g, ''), f.name.value, false); }
  else if (kind === 'create') { const nm = f.name.value; createRoom(nm, c => { fresh = true; return enterRoom(c, nm, true); }); }
  else if (kind === 'oguess') { const t = f.g.value.trim(); if (!t) return; const l = O.last; l.guess = t; render(); send({ k: 'guess', pid: me.pid, text: t }).then(ok => { if (!ok && l.ok === null) { l.guess = null; render(); } }); }
});

// téléphone verrouillé ou Safari quitté : le mot se cache, personne ne le voit au déverrouillage
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  if (me) { const r = store.get(roomKey(me.code), null); if (r) { r.at = Date.now(); store.set(roomKey(me.code), r); } }   // partie encore active
  const d = ROOT.querySelector('.mw-secret'); if (d) d.open = false;
  if (mode === 'local' && L.game && (L.game.step === 'deal' || L.game.peek != null) && L.game.shown) { L.game.shown = false; saveL(); render(); }
});

// ---------- démarrage ----------
// lien d'invitation (#mw/CODE) : on passe directement en mode « un téléphone par joueur »
const hashParts = decodeURIComponent(location.hash.slice(1)).split('/');
// ménage : parties de l'ancienne version ou de la veille
try { Object.keys(localStorage).filter(k => k.startsWith(K + '_room_')).forEach(k => { const c = k.slice((K + '_room_').length); if (deadRoom(c, (store.get(k, {}) || {}).at)) { store.del(k); if (store.get(K + '_cur', null) === c) store.del(K + '_cur'); if (hashParts[0] === CFG.tab && hashParts[1] === c) hashParts.pop(); } }); } catch {}
if (hashParts[0] === CFG.tab && hashParts[1] && deadRoom(hashParts[1])) hashParts.pop();
if (hashParts[0] === CFG.tab && hashParts.length === 1) history.replaceState(null, '', '#' + CFG.tab);
const inviteCode = hashParts[0] === CFG.tab ? hashParts[1] || '' : '';
const cur = store.get(K + '_cur', null);
if (inviteCode) {
  mode = 'online'; store.set(K + '_mode', mode);
  const r = store.get(roomKey(inviteCode), null);
  if (r && r.name) enterRoom(inviteCode, r.name, !!r.host); else render();
} else if (mode === 'online' && cur) {
  const r = store.get(roomKey(cur), null);
  if (r && r.name) enterRoom(cur, r.name, !!r.host); else render();
} else render();
}

// ---------- Mystère White classique ----------
createUndercover({ root: $('mwView'), key: 'mw', tab: 'mw', salt: 'q7x2k9', band: true, name: 'Mystère White', pairs: MW_PAIRS,
  picture: w => w === null ? '<img class="mw-pic" src="img/role-white.svg" alt="">' : '' });
