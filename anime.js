// ===== Module : Anime (Undercover spécial anime + quiz par anime) =====
(() => {
// ---------- personnages (paires proches pour l'Undercover) ----------
const ANIME_PAIRS = {
  // 133 personnages ; duos retenus après des parties simulées : l'Undercover ne doit pas être grillé au premier indice
  'Naruto': [
    ['Naruto','Choji'], ['Naruto','Konohamaru'], ['Naruto','Obito'], ['Naruto','Ashura'], ['Sakura','Ino'], ['Sakura','Tsunade'], ['Sakura','Shizune'], ['Sasuke','Sai'], ['Sasuke','Itachi'], ['Sasuke','Indra'], ['Kakashi','Yamato'], ['Kakashi','Asuma'],
    ['Kakashi','Minato'], ['Kakashi','Sakumo'], ['Kakashi','Obito'], ['Yamato','Shino'], ['Yamato','Hashirama'], ['Hinata','Hanabi'], ['Kiba','Tsume'], ['Kurenai','Mikoto'], ['Kurenai','Mei'], ['Akamaru','Pakkun'], ['Akamaru','Enma'], ['Shikamaru','Shikaku'],
    ['Shikamaru','Kabuto'], ['Shikamaru','Temari'], ['Ino','Inoichi'], ['Choji','Choza'], ['Rock Lee','Gaï'], ['Rock Lee','Daï Maito'], ['Neji','Hizashi'], ['Tenten','Hanabi'], ['Gaï','Daï Maito'], ['Hashirama','Hiruzen'], ['Hashirama','Madara'], ['Hashirama','Hagoromo'],
    ['Tobirama','Hiruzen'], ['Hiruzen','Koharu'], ['Hiruzen','Mifune'], ['Hiruzen','Hagoromo'], ['Minato','Dan'], ['Tsunade','Mito'], ['Jiraiya','Killer Bee'], ['Orochimaru','Zetsu'], ['Orochimaru','Kabuto'], ['Orochimaru','Zetsu noir'], ['Iruka','Ebisu'], ['Iruka','Teuchi'],
    ['Anko','Ibiki'], ['Anko','Karin'], ['Genma','Kotetsu'], ['Danzo','Ao'], ['Danzo','Zetsu noir'], ['Hiashi','Hanabi'], ['Teuchi','Ayame'], ['Kushina','Mito'], ['Kushina','Karin'], ['Rin','Obito'], ['Mito','Karura'], ['Itachi','Obito'],
    ['Itachi','Shisui'], ['Itachi','Kimimaro'], ['Itachi','Utakata'], ['Madara','Obito'], ['Madara','Izuna'], ['Madara','Indra'], ['Obito','Shisui'], ['Obito','Nagato'], ['Obito','Pain'], ['Obito','Deidara'], ['Obito','Yahiko'], ['Shisui','Izuna'],
    ['Izuna','Fugaku'], ['Nagato','Konan'], ['Nagato','Yahiko'], ['Kisame','Hidan'], ['Kisame','Zabuza'], ['Kisame','Juzo'], ['Deidara','Sasori'], ['Sasori','Kankuro'], ['Kakuzu','Hanzo'], ['Kakuzu','Ginkaku'], ['Zetsu','Kabuto'], ['Suigetsu','Chojuro'],
    ['Suigetsu','Zabuza'], ['Karin','Jugo'], ['Jugo','Kimimaro'], ['Kabuto','Chojuro'], ['Gaara','Yagura'], ['Kankuro','Baki'], ['Kankuro','Chiyo'], ['Temari','Kurotsuchi'], ['Rasa','Troisième Kazekage'], ['Raikage','Killer Bee'], ['Raikage','Troisième Raikage'], ['Raikage','Kinkaku'],
    ['Killer Bee','Omoi'], ['Darui','Samui'], ['Karui','Omoi'], ['Yugito','Mei'], ['Zabuza','Haku'], ['Zabuza','Juzo'], ['Yagura','Gengetsu'], ['Ônoki','Mû'], ['Ônoki','Roshi'], ['Kurotsuchi','Fû'], ['Roshi','Han'], ['Shukaku','Kurama'],
    ['Shukaku','Jubi'], ['Matatabi','Chomei'], ['Isobu','Kokuo'], ['Son Goku','Gyuki'], ['Son Goku','Kurama'], ['Son Goku','Jubi'], ['Saiken','Katsuyu'], ['Jubi','Kaguya'], ['Gamabunta','Gamakichi'], ['Gamabunta','Fukasaku'], ['Fukasaku','Shima'], ['Katsuyu','Manda'],
    ['Kaguya','Hamura'], ['Hagoromo','Hamura'], ['Ashura','Yahiko'], ['Zetsu noir','Zetsu blanc'],
  ],
  'My Hero Academia': [['Deku','Bakugo'], ['All Might','Endeavor'], ['Todoroki','Dabi'], ['Ochaco','Tsuyu'], ['Shigaraki','All For One'], ['Aizawa','Present Mic'], ['Kirishima','Kaminari'], ['Iida','Momo'], ['Hawks','Mirko'], ['Toga','Twice'], ['Tokoyami','Shoji'], ['Mineta','Kaminari'], ['Mirio','Tamaki'], ['Overhaul','Stain'], ['Eri','Kota'], ['Nighteye','Gran Torino'], ['Shinso','Monoma'], ['Jiro','Present Mic'], ['Hagakure','Mina'], ['Best Jeanist','Edgeshot'], ['Kurogiri','Compress'], ['Gentle','La Brava'], ['Nejire','Mirio'], ['Lady Nagant','Hawks'], ['Mei Hatsume','Momo'], ['Ojiro','Shoji'], ['Spinner','Twice']],
  'Dragon Ball Z': [['Goku','Vegeta'], ['Gohan','Trunks'], ['Goten','Trunks enfant'], ['Freezer','Cell'], ['Piccolo','Dendé'], ['Krilin','Yamcha'], ['Boo','Cell'], ['Babidi','Dabra'], ['Bulma','Chichi'], ['Gogeta','Gotenks'], ['Vegeto','Gotenks'], ['Tortue Géniale','Kaïo'], ['Raditz','Nappa'], ['Broly','Jiren'], ['C-17','C-18'], ['Videl','Bulma'], ['Tenshinhan','Chaozu'], ['Zarbon','Dodoria'], ['Ginyu','Recoome'], ['Beerus','Whis'], ['Bardock','Raditz'], ['Cooler','Freezer'], ['C-16','C-19'], ['Kaïoshin','Zamasu'], ['Mr. Satan','Videl'], ['Pan','Bra'], ['Hit','Jiren'], ['Bardock','Black Goku'], ['Champa','Beerus']],
  'One Piece': [['Luffy','Ace'], ['Zoro','Sanji'], ['Nami','Robin'], ['Shanks','Barbe Blanche'], ['Usopp','Chopper'], ['Law','Kidd'], ['Franky','Brook'], ['Kaido','Big Mom'], ['Garp','Sengoku'], ['Mihawk','Crocodile'], ['Ace','Sabo'], ['Boa Hancock','Nami'], ['Jinbe','Arlong'], ['Doflamingo','Crocodile'], ['Barbe Noire','Kaido'], ['Akainu','Kizaru'], ['Vivi','Rebecca'], ['Rob Lucci','Kaku'], ['Smoker','Tashigi'], ['Aokiji','Fujitora'], ['Marco','Jozu'], ['Katakuri','Cracker'], ['Koby','Hermep'], ['Perona','Moria'], ['Carrot','Pekoms'], ['Bon Clay','Ivankov'], ['Rayleigh','Gol D. Roger'], ['Bepo','Chopper'], ['Buggy','Arlong']],
  'L’Attaque des Titans': [['Eren','Armin'], ['Mikasa','Annie'], ['Livaï','Erwin'], ['Reiner','Bertholdt'], ['Hansi','Erwin'], ['Jean','Connie'], ['Historia','Ymir'], ['Zeke','Grisha'], ['Sasha','Connie'], ['Porco','Pieck'], ['Gabi','Falco'], ['Kenny','Livaï'], ['Floch','Jean'], ['Erwin','Pixis'], ['Petra','Oruo'], ['Yelena','Onyankopon'], ['Magath','Willy Tybur'], ['Keith Shadis','Pixis'], ['Annie','Hitch']],
  'Demon Slayer': [['Tanjiro','Zenitsu'], ['Nezuko','Tamayo'], ['Rengoku','Tengen'], ['Inosuke','Genya'], ['Muzan','Kokushibo'], ['Giyu','Sanemi'], ['Mitsuri','Shinobu'], ['Akaza','Doma'], ['Gyutaro','Daki'], ['Rui','Enmu'], ['Muichiro','Giyu'], ['Gyomei','Tengen'], ['Obanai','Sanemi'], ['Tamayo','Yushiro'], ['Kanae','Shinobu'], ['Urokodaki','Kuwajima'], ['Sabito','Makomo'], ['Zenitsu','Kaigaku'], ['Hantengu','Gyokko'], ['Kokushibo','Yoriichi'], ['Aoi','Kanao']],
  'Jujutsu Kaisen': [['Itadori','Megumi'], ['Gojo','Geto'], ['Sukuna','Mahito'], ['Nobara','Maki'], ['Todo','Itadori'], ['Yuta','Inumaki'], ['Toji','Megumi'], ['Choso','Itadori'], ['Mei Mei','Ui Ui'], ['Jogo','Hanami'], ['Panda','Inumaki'], ['Yaga','Gakuganji'], ['Kenjaku','Sukuna'], ['Higuruma','Nanami'], ['Yuki','Gojo'], ['Mechamaru','Miwa'], ['Hakari','Kirara'], ['Uraume','Kenjaku'], ['Junpei','Itadori'], ['Ijichi','Nanami'], ['Naoya','Toji']],
  'Hunter x Hunter': [['Gon','Killua'], ['Kurapika','Leolio'], ['Hisoka','Illumi'], ['Chrollo','Hisoka'], ['Netero','Meruem'], ['Biscuit','Wing'], ['Kite','Ging'], ['Feitan','Phinks'], ['Machi','Shizuku'], ['Nobunaga','Uvogin'], ['Pitou','Youpi'], ['Komugi','Meruem'], ['Alluka','Kalluto'], ['Pitou','Pufu'], ['Kalluto','Illumi'], ['Zeno','Silva'], ['Knuckle','Morel']],
  'Death Note': [['Light','L'], ['Misa','Takada'], ['Ryuk','Rem'], ['Near','Mello'], ['Soichiro Yagami','Watari'], ['Matsuda','Mogi'], ['Mikami','Higuchi'], ['Sayu','Misa'], ['Naomi Misora','Raye Penber'], ['Light','Mikami'], ['L','Near'], ['Matsuda','Soichiro Yagami']],
  'Pokémon': [['Pikachu','Raichu'], ['Salamèche','Dracaufeu'], ['Bulbizarre','Florizarre'], ['Carapuce','Tortank'], ['Évoli','Mentali'], ['Ronflex','Rondoudou'], ['Mewtwo','Mew'], ['Psykokwak','Akwakwak'], ['Miaouss','Persian'], ['Lucario','Amphinobi'], ['Ectoplasma','Spectrum'], ['Magicarpe','Léviator'], ['Sacha','Pierre'], ['Ondine','Flora'], ['Jessie','James'], ['Roucool','Roucarnage'], ['Nidoking','Nidoqueen'], ['Lokhlass','Lamantine'], ['Dracolosse','Minidraco'], ['Rayquaza','Groudon'], ['Togepi','Pichu'], ['Évoli','Pyroli'], ['Électhor','Artikodin'], ['Ho-Oh','Lugia']],
  'Bleach': [['Ichigo','Renji'], ['Rukia','Orihime'], ['Uryu','Chad'], ['Byakuya','Toshiro'], ['Kenpachi','Ikkaku'], ['Aizen','Gin'], ['Urahara','Yoruichi'], ['Grimmjow','Ulquiorra'], ['Yamamoto','Unohana'], ['Shunsui','Ukitake'], ['Isshin','Ryuken'], ['Yhwach','Aizen'], ['Rangiku','Momo Hinamori'], ['Mayuri','Urahara'], ['Rukia','Toshiro']],
  'One Punch Man': [['Saitama','Genos'], ['Tatsumaki','Fubuki'], ['King','Saitama'], ['Garou','Bang'], ['Mumen Rider','King'], ['Bang','Bomb'], ['Boros','Orochi'], ['Metal Bat','Atomic Samurai'], ['Puri-Puri Prisoner','Superalloy Darkshine'], ['Drive Knight','Metal Knight'], ['Zombieman','Metal Bat'], ['Sonic','Genos'], ['Sonic','Flashy Flash']],
  'Chainsaw Man': [['Denji','Aki'], ['Power','Makima'], ['Kobeni','Himeno'], ['Reze','Makima'], ['Kishibe','Aki'], ['Angel','Aki'], ['Power','Kobeni'], ['Pochita','Denji'], ['Power','Beam'], ['Denji','Reze'], ['Himeno','Aki'], ['Angel','Power']],
  'Spy x Family': [['Loid','Yor'], ['Anya','Becky'], ['Damian','Anya'], ['Yuri','Loid'], ['Fiona','Yor'], ['Henderson','Loid'], ['Sylvia','Fiona'], ['Bond','Anya'], ['Becky','Damian'], ['Yuri','Yor']],
  'Fullmetal Alchemist': [['Edward','Alphonse'], ['Roy Mustang','Riza Hawkeye'], ['Envy','Lust'], ['Gluttony','Greed'], ['Scar','Kimblee'], ['King Bradley','Olivia Armstrong'], ['King Bradley','Greed'], ['Hughes','Roy Mustang'], ['Winry','Izumi'], ['Ling','Lan Fan'], ['Hohenheim','Edward'], ['Olivia Armstrong','Alex Armstrong']],
  'Haikyu!!': [['Shoyo Hinata','Kageyama'], ['Daichi','Sugawara'], ['Tsukishima','Yamaguchi'], ['Nishinoya','Tanaka'], ['Asahi','Daichi'], ['Oikawa','Iwaizumi'], ['Kenma','Kuroo'], ['Bokuto','Akaashi'], ['Ushijima','Tendo'], ['Kiyoko','Yachi'], ['Atsumu','Osamu'], ['Oikawa','Atsumu'], ['Kenma','Kageyama'], ['Bokuto','Ushijima']],
};
const COLORS = { 'Naruto': '#ff7a00', 'My Hero Academia': '#2ec27e', 'Dragon Ball Z': '#ffb400', 'One Piece': '#e5383b', 'L’Attaque des Titans': '#8d6e63', 'Demon Slayer': '#2a9d8f', 'Jujutsu Kaisen': '#5b5fef', 'Hunter x Hunter': '#3fae5a', 'Death Note': '#6b6b6b', 'Pokémon': '#d9a400', 'Bleach': '#e86a33', 'One Punch Man': '#e9b949', 'Chainsaw Man': '#d1495b', 'Spy x Family': '#d46a9a', 'Fullmetal Alchemist': '#b5442c', 'Haikyu!!': '#ef8a17' };
// images de personnages fournies (fichiers dans img/anime/) ; les autres gardent leur badge à initiales
const PHOTOS = {
  'Naruto': 'naruto.jpg', 'Sakura': 'sakura.jpg', 'Sasuke': 'sasuke.jpg', 'Kakashi': 'kakashi.jpg', 'Sai': 'sai.jpg', 'Yamato': 'yamato.jpg', 'Hinata': 'hinata.jpg', 'Kiba': 'kiba.jpg', 'Shino': 'shino.jpg', 'Kurenai': 'kurenai.jpg', 'Akamaru': 'akamaru.jpg', 'Shikamaru': 'shikamaru.jpg',
  'Ino': 'ino.jpg', 'Choji': 'choji.jpg', 'Asuma': 'asuma.jpg', 'Rock Lee': 'lee.jpg', 'Neji': 'neji.jpg', 'Tenten': 'tenten.jpg', 'Gaï': 'gai.jpg', 'Hashirama': 'hashirama.jpg', 'Tobirama': 'tobirama.jpg', 'Hiruzen': 'hiruzen.jpg', 'Minato': 'minato.jpg', 'Tsunade': 'tsunade.jpg',
  'Jiraiya': 'jiraiya.jpg', 'Orochimaru': 'orochimaru.jpg', 'Iruka': 'iruka.jpg', 'Shizune': 'shizune.jpg', 'Konohamaru': 'konohamaru.jpg', 'Ebisu': 'ebisu.jpg', 'Anko': 'anko.jpg', 'Ibiki': 'ibiki.jpg', 'Genma': 'genma.jpg', 'Kotetsu': 'kotetsu.jpg', 'Danzo': 'danzo.jpg', 'Koharu': 'koharu.jpg',
  'Hiashi': 'hiashi.jpg', 'Hanabi': 'hanabi.jpg', 'Shikaku': 'shikaku.jpg', 'Inoichi': 'inoichi.jpg', 'Choza': 'choza.jpg', 'Tsume': 'tsume.jpg', 'Teuchi': 'teuchi.jpg', 'Ayame': 'ayame.jpg', 'Kushina': 'kushina.jpg', 'Rin': 'rin.jpg', 'Sakumo': 'sakumo.jpg', 'Dan': 'dan.jpg',
  'Mito': 'mito.jpg', 'Daï Maito': 'daimaito.jpg', 'Itachi': 'itachi.jpg', 'Madara': 'madara.jpg', 'Obito': 'obito.jpg', 'Shisui': 'shisui.jpg', 'Izuna': 'izuna.jpg', 'Fugaku': 'fugaku.jpg', 'Mikoto': 'mikoto.jpg', 'Nagato': 'nagato.jpg', 'Pain': 'pain.jpg', 'Konan': 'konan.jpg',
  'Kisame': 'kisame.jpg', 'Deidara': 'deidara.jpg', 'Sasori': 'sasori.jpg', 'Hidan': 'hidan.jpg', 'Kakuzu': 'kakuzu.jpg', 'Zetsu': 'zetsu.jpg', 'Suigetsu': 'suigetsu.jpg', 'Karin': 'karin.jpg', 'Jugo': 'jugo.jpg', 'Kabuto': 'kabuto.jpg', 'Kimimaro': 'kimimaro.jpg', 'Gaara': 'gaara.jpg',
  'Kankuro': 'kankuro.jpg', 'Temari': 'temari.jpg', 'Baki': 'baki.jpg', 'Chiyo': 'chiyo.jpg', 'Rasa': 'rasa.jpg', 'Raikage': 'raikage.jpg', 'Killer Bee': 'killerbee.jpg', 'Darui': 'darui.jpg', 'Samui': 'samui.jpg', 'Karui': 'karui.jpg', 'Omoi': 'omoi.jpg', 'Yugito': 'yugito.jpg',
  'Mei': 'mei.jpg', 'Ao': 'ao.jpg', 'Chojuro': 'chojuro.jpg', 'Zabuza': 'zabuza.jpg', 'Haku': 'haku.jpg', 'Yagura': 'yagura.jpg', 'Utakata': 'utakata.jpg', 'Ônoki': 'onoki.jpg', 'Kurotsuchi': 'kurotsuchi.jpg', 'Mû': 'mu.jpg', 'Roshi': 'roshi.jpg', 'Han': 'han.jpg',
  'Hanzo': 'hanzo.jpg', 'Mifune': 'mifune.jpg', 'Fû': 'fu.jpg', 'Shukaku': 'shukaku.jpg', 'Matatabi': 'matatabi.jpg', 'Isobu': 'isobu.jpg', 'Son Goku': 'songoku.jpg', 'Kokuo': 'kokuo.jpg', 'Saiken': 'saiken.jpg', 'Chomei': 'chomei.jpg', 'Gyuki': 'gyuki.jpg', 'Kurama': 'kurama.jpg',
  'Jubi': 'jubi.jpg', 'Gamabunta': 'gamabunta.jpg', 'Gamakichi': 'gamakichi.jpg', 'Fukasaku': 'fukasaku.jpg', 'Shima': 'shima.jpg', 'Katsuyu': 'katsuyu.jpg', 'Manda': 'manda.jpg', 'Pakkun': 'pakkun.jpg', 'Kaguya': 'kaguya.jpg', 'Hagoromo': 'hagoromo.jpg', 'Hamura': 'hamura.jpg', 'Indra': 'indra.jpg',
  'Ashura': 'ashura.jpg', 'Zetsu noir': 'zetsunoir.jpg', 'Zetsu blanc': 'zetsublanc.jpg', 'Troisième Kazekage': 'troisiemekazekage.jpg', 'Gengetsu': 'gengetsu.jpg', 'Troisième Raikage': 'troisiemeraikage.jpg', 'Kinkaku': 'kinkaku.jpg', 'Ginkaku': 'ginkaku.jpg', 'Karura': 'karura.jpg', 'Juzo': 'juzo.jpg', 'Yahiko': 'yahiko.jpg', 'Hizashi': 'hizashi.jpg',
  'Enma': 'enma.jpg',
};
// descriptif affiché sous le nom : obligatoire pour chacun, 2 à 6 mots, jamais le nom de l’autre personnage du duo
precharge('anime', Object.values(PHOTOS).map(f => 'img/anime/' + f));
const INFOS = {
  'Naruto': 'Équipe 7, futur Hokage', 'Sakura': 'Équipe 7, ninja médecin', 'Sasuke': 'Équipe 7, dernier des Uchiha', 'Kakashi': 'Maître de l’équipe 7', 'Sai': 'Équipe 7, ninja dessinateur', 'Yamato': 'Équipe 7, ninja du bois',
  'Hinata': 'Équipe 8, clan Hyûga', 'Kiba': 'Équipe 8, maître d’Akamaru', 'Shino': 'Équipe 8, ninja aux insectes', 'Kurenai': 'Maître de l’équipe 8', 'Akamaru': 'Chien de Kiba', 'Shikamaru': 'Équipe 10, le stratège',
  'Ino': 'Équipe 10, clan Yamanaka', 'Choji': 'Équipe 10, clan Akimichi', 'Asuma': 'Maître de l’équipe 10', 'Rock Lee': 'Élève de Gaï', 'Neji': 'Équipe de Gaï, cousin de Hinata', 'Tenten': 'Équipe de Gaï, experte en armes',
  'Gaï': 'Maître de Rock Lee', 'Hashirama': '1er Hokage', 'Tobirama': '2e Hokage', 'Hiruzen': '3e Hokage', 'Minato': '4e Hokage, père de Naruto', 'Tsunade': '5e Hokage, ninja médecin',
  'Jiraiya': 'Sannin, maître de Naruto', 'Orochimaru': 'Sannin aux serpents', 'Iruka': 'Professeur de Naruto', 'Shizune': 'Assistante de Tsunade', 'Konohamaru': 'Petit-fils du 3e Hokage', 'Ebisu': 'Maître de Konohamaru',
  'Anko': 'Ancienne élève d’Orochimaru', 'Ibiki': 'Interrogateur de Konoha', 'Genma': 'Ninja au senbon dans la bouche', 'Kotetsu': 'Gardien de Konoha', 'Danzo': 'Chef de la Racine', 'Koharu': 'Conseillère de Konoha',
  'Hiashi': 'Père de Hinata', 'Hanabi': 'Sœur de Hinata', 'Shikaku': 'Père de Shikamaru', 'Inoichi': 'Père d’Ino', 'Choza': 'Père de Choji', 'Tsume': 'Mère de Kiba',
  'Teuchi': 'Patron d’Ichiraku', 'Ayame': 'Fille de Teuchi', 'Kushina': 'Mère de Naruto', 'Rin': 'Équipe de Minato', 'Sakumo': 'Père de Kakashi', 'Dan': 'Compagnon de Tsunade',
  'Mito': 'Femme de Hashirama', 'Daï Maito': 'Père de Gaï', 'Itachi': 'Grand frère de Sasuke', 'Madara': 'Légende du clan Uchiha', 'Obito': 'Tobi, ancien ami de Kakashi', 'Shisui': 'Meilleur ami d’Itachi',
  'Izuna': 'Petit frère de Madara', 'Fugaku': 'Père de Sasuke', 'Mikoto': 'Mère de Sasuke', 'Nagato': 'Le vrai Pain', 'Pain': 'Chef de l’Akatsuki', 'Konan': 'Akatsuki, pouvoir du papier',
  'Kisame': 'Akatsuki, l’homme requin', 'Deidara': 'Akatsuki, argile explosive', 'Sasori': 'Akatsuki, le marionnettiste', 'Hidan': 'Akatsuki, l’immortel', 'Kakuzu': 'Akatsuki, l’homme aux cinq cœurs', 'Zetsu': 'Akatsuki, l’espion mi-plante',
  'Suigetsu': 'Équipe Taka, corps d’eau', 'Karin': 'Équipe Taka, détecte le chakra', 'Jugo': 'Équipe Taka, marque maudite', 'Kabuto': 'Bras droit d’Orochimaru', 'Kimimaro': 'Se bat avec ses os', 'Gaara': '5e Kazekage',
  'Kankuro': 'Frère de Gaara', 'Temari': 'Sœur de Gaara', 'Baki': 'Maître de Gaara, Temari et Kankuro', 'Chiyo': 'Grand-mère de Sasori', 'Rasa': '4e Kazekage, père de Gaara', 'Raikage': '4e Raikage, frère de Killer Bee',
  'Killer Bee': 'Hôte du démon à 8 queues', 'Darui': 'Bras droit du Raikage', 'Samui': 'Ninja de Kumo', 'Karui': 'Ninja de Kumo', 'Omoi': 'Ninja de Kumo', 'Yugito': 'Hôte du 2 queues',
  'Mei': '5e Mizukage', 'Ao': 'Garde de la Mizukage', 'Chojuro': 'Garde de la Mizukage', 'Zabuza': 'Démon de la Brume', 'Haku': 'Compagnon de Zabuza', 'Yagura': '4e Mizukage, hôte du 3 queues',
  'Utakata': 'Hôte du 6 queues', 'Ônoki': '3e Tsuchikage', 'Kurotsuchi': 'Petite-fille d’Ônoki', 'Mû': '2e Tsuchikage', 'Roshi': 'Hôte du 4 queues', 'Han': 'Hôte du 5 queues',
  'Hanzo': 'La Salamandre, chef d’Ame', 'Mifune': 'Chef des samouraïs', 'Fû': 'Hôte du 7 queues', 'Shukaku': 'Démon à 1 queue, dans Gaara', 'Matatabi': 'Démon à 2 queues', 'Isobu': 'Démon à 3 queues',
  'Son Goku': 'Démon à 4 queues', 'Kokuo': 'Démon à 5 queues', 'Saiken': 'Démon à 6 queues', 'Chomei': 'Démon à 7 queues', 'Gyuki': 'Démon à 8 queues, dans Killer Bee', 'Kurama': 'Démon à 9 queues, dans Naruto',
  'Jubi': 'Démon à 10 queues', 'Gamabunta': 'Crapaud de Jiraiya', 'Gamakichi': 'Fils de Gamabunta', 'Fukasaku': 'Vieux crapaud ermite', 'Shima': 'Femme de Fukasaku', 'Katsuyu': 'Limace de Tsunade',
  'Manda': 'Serpent d’Orochimaru', 'Pakkun': 'Chien de Kakashi', 'Kaguya': 'Mère de Hagoromo et Hamura', 'Hagoromo': 'L’Ermite des six chemins', 'Hamura': 'Frère de Hagoromo', 'Indra': 'Fils aîné de Hagoromo',
  'Ashura': 'Fils cadet de Hagoromo', 'Zetsu noir': 'Moitié noire de Zetsu', 'Zetsu blanc': 'Moitié blanche de Zetsu', 'Troisième Kazekage': 'Marionnette de Sasori', 'Gengetsu': '2e Mizukage', 'Troisième Raikage': 'Père du 4e Raikage',
  'Kinkaku': 'Frère d’or, Kumo', 'Ginkaku': 'Frère d’argent, Kumo', 'Karura': 'Mère de Gaara', 'Juzo': 'Ancien partenaire d’Itachi', 'Yahiko': 'Fondateur de l’Akatsuki', 'Hizashi': 'Père de Neji, jumeau de Hiashi',
  'Enma': 'Singe du 3e Hokage',
  // My Hero Academia
  'Deku': 'Héritier du One For All', 'Bakugo': 'Explosif, rêve d’être numéro 1', 'All Might': 'Le Symbole de la paix', 'Endeavor': 'Héros des flammes, père sévère', 'Todoroki': 'Élève mi-glace, mi-feu', 'Dabi': 'Vilain aux flammes bleues', 'Ochaco': 'Élève qui annule la gravité', 'Tsuyu': 'Élève aux pouvoirs de grenouille',
  'Shigaraki': 'Vilain qui désintègre au toucher', 'All For One': 'Vilain qui vole les Alters', 'Aizawa': 'Prof qui efface les Alters', 'Present Mic': 'Prof à la voix assourdissante', 'Kirishima': 'Élève au corps durci', 'Kaminari': 'Élève électrique, vite court-circuité', 'Iida': 'Délégué de classe ultra-rapide', 'Momo': 'Élève qui crée des objets',
  'Hawks': 'Héros aux ailes rouges', 'Mirko': 'L’héroïne lapine', 'Toga': 'Vilaine assoiffée de sang', 'Twice': 'Vilain qui dédouble tout', 'Tokoyami': 'Élève à tête d’oiseau', 'Shoji': 'Élève aux bras multiples', 'Mineta': 'Élève aux cheveux collants', 'Mirio': 'Élève qui traverse la matière', 'Tamaki': 'Élève timide, devient ce qu’il mange',
  'Overhaul': 'Yakuza au masque d’oiseau', 'Stain': 'Le Tueur de héros', 'Eri': 'Fillette à corne, remonte le temps', 'Kota': 'Petit garçon qui déteste les héros', 'Nighteye': 'Héros qui voit l’avenir', 'Gran Torino': 'Vieux maître d’All Might', 'Shinso': 'Élève qui contrôle les esprits', 'Monoma': 'Élève qui copie les Alters',
  'Jiro': 'Élève aux lobes en prises jack', 'Hagakure': 'Élève invisible', 'Mina': 'Élève rose, projette de l’acide', 'Best Jeanist': 'Héros qui contrôle les fibres', 'Edgeshot': 'Héros ninja au corps pliable', 'Kurogiri': 'Vilain brumeux, ouvre des portails', 'Compress': 'Vilain magicien masqué', 'Gentle': 'Vilain gentleman amateur de thé',
  'La Brava': 'Vilaine hackeuse, très amoureuse', 'Nejire': 'Élève aux ondes en spirale', 'Lady Nagant': 'Ex-héroïne, un fusil au bras', 'Mei Hatsume': 'Inventrice de gadgets du lycée', 'Ojiro': 'Combattant à queue de singe', 'Spinner': 'Vilain lézard, fan de Stain',
  // Dragon Ball Z
  'Goku': 'Saiyen élevé sur Terre', 'Vegeta': 'Prince des Saiyens', 'Gohan': 'Fils aîné de Goku', 'Trunks': 'Guerrier venu du futur', 'Goten': 'Second fils de Goku', 'Trunks enfant': 'Fils de Vegeta et Bulma', 'Freezer': 'Tyran de l’espace', 'Cell': 'Créature du Dr Gero', 'Piccolo': 'Namek, maître de Gohan', 'Dendé': 'Jeune guérisseur vert',
  'Krilin': 'Meilleur ami de Goku', 'Yamcha': 'Ancien bandit du désert', 'Boo': 'Monstre rose, change en bonbons', 'Babidi': 'Petit sorcier manipulateur', 'Dabra': 'Roi du monde des démons', 'Bulma': 'Inventrice du radar', 'Chichi': 'Femme de Goku', 'Gogeta': 'Fusion de Goku et Vegeta', 'Vegeto': 'Fusion par les boucles Potara', 'Gotenks': 'Fusion de deux enfants',
  'Tortue Géniale': 'Vieux maître à carapace', 'Kaïo': 'Maître dans l’au-delà', 'Raditz': 'Grand frère de Goku', 'Nappa': 'Saiyen chauve, partenaire de Vegeta', 'Broly': 'Guerrier Saiyen incontrôlable', 'Jiren': 'Guerrier gris de l’univers 11', 'C-17': 'Cyborg brun au foulard', 'C-18': 'Cyborg blonde, femme de Krilin',
  'Videl': 'Justicière, femme de Gohan', 'Tenshinhan': 'Guerrier à trois yeux', 'Chaozu': 'Petit télépathe au visage blanc', 'Zarbon': 'Élégant bras droit de Freezer', 'Dodoria': 'Gros sbire rose de Freezer', 'Ginyu': 'Capitaine qui change de corps', 'Recoome': 'Géant roux, sbire de Freezer',
  'Beerus': 'Dieu destructeur à tête de chat', 'Whis': 'Ange, maître de Goku', 'Champa': 'Dieu destructeur de l’univers 6', 'Bardock': 'Père de Goku', 'Cooler': 'Tyran vu dans les films', 'C-16': 'Cyborg géant, ami des oiseaux', 'C-19': 'Cyborg rondouillard, vole l’énergie', 'Kaïoshin': 'Petit dieu à peau violette',
  'Zamasu': 'Apprenti dieu, hait les humains', 'Black Goku': 'Sosie maléfique venu du futur', 'Mr. Satan': 'Champion du monde vantard', 'Pan': 'Petite-fille de Goku', 'Bra': 'Fille de Vegeta', 'Hit': 'Tueur qui fige le temps',
  // One Piece
  'Luffy': 'Capitaine au chapeau de paille', 'Ace': 'Pirate aux poings de feu', 'Zoro': 'Bretteur à trois sabres', 'Sanji': 'Cuisinier aux coups de pied', 'Nami': 'Navigatrice qui adore l’argent', 'Robin': 'Archéologue aux mains multiples', 'Shanks': 'Pirate manchot aux cheveux roux', 'Barbe Blanche': 'Pirate qui fait trembler la terre',
  'Usopp': 'Tireur menteur au long nez', 'Chopper': 'Renne médecin', 'Law': 'Chirurgien de la mort', 'Kidd': 'Pirate roux au pouvoir magnétique', 'Franky': 'Charpentier cyborg en slip', 'Brook': 'Squelette musicien', 'Kaido': 'Empereur qui devient dragon', 'Big Mom': 'Impératrice pirate folle de gâteaux', 'Garp': 'Vice-amiral, grand-père de Luffy',
  'Sengoku': 'Ancien amiral en chef, Bouddha géant', 'Mihawk': 'Meilleur bretteur du monde', 'Crocodile': 'Pirate de sable au crochet', 'Sabo': 'Révolutionnaire au haut-de-forme', 'Boa Hancock': 'Impératrice pirate qui pétrifie', 'Jinbe': 'Homme-poisson, ancien corsaire', 'Arlong': 'Homme-poisson au nez en scie',
  'Doflamingo': 'Corsaire au manteau de plumes roses', 'Barbe Noire': 'Pirate aux deux fruits du démon', 'Akainu': 'Amiral au poing de magma', 'Kizaru': 'Amiral de la lumière', 'Vivi': 'Princesse d’Alabasta', 'Rebecca': 'Princesse gladiatrice de Dressrosa', 'Rob Lucci': 'Assassin léopard au pigeon', 'Kaku': 'Assassin girafe au nez carré',
  'Smoker': 'Marine au corps de fumée', 'Tashigi': 'Marine à lunettes, experte en sabres', 'Aokiji': 'Ancien amiral de la glace', 'Fujitora': 'Amiral aveugle, contrôle la gravité', 'Marco': 'Le phénix de Barbe Blanche', 'Jozu': 'Commandant au corps de diamant', 'Katakuri': 'Commandant mochi, voit l’avenir',
  'Cracker': 'Commandant aux soldats de biscuit', 'Koby': 'Jeune marine aux cheveux roses', 'Hermep': 'Marine blond, fils de Morgan', 'Perona': 'Princesse aux fantômes déprimants', 'Moria': 'Corsaire qui vole les ombres', 'Carrot': 'Lapine du peuple mink', 'Pekoms': 'Lion mink à lunettes noires',
  'Bon Clay': 'Danseur qui copie les visages', 'Ivankov': 'Révolutionnaire maître des hormones', 'Rayleigh': 'Maître de Haki de Luffy', 'Gol D. Roger': 'Le Roi des pirates', 'Bepo': 'Ours blanc, navigateur de Law', 'Buggy': 'Clown pirate au nez rouge',
  // L’Attaque des Titans
  'Eren': 'Porteur du Titan assaillant', 'Armin': 'Le stratège blond', 'Mikasa': 'Ackerman à l’écharpe rouge', 'Annie': 'Le Titan féminin', 'Livaï': 'Caporal maniaque de propreté', 'Erwin': 'Major du Bataillon d’exploration', 'Reiner': 'Le Titan cuirassé', 'Bertholdt': 'Grand timide, Titan colossal', 'Hansi': 'À lunettes, adore étudier les Titans',
  'Jean': 'Soldat franc, « tête de cheval »', 'Connie': 'Soldat au crâne rasé', 'Historia': 'Reine des murs', 'Ymir': 'Titan mâchoire à taches de rousseur', 'Zeke': 'Le Titan bestial', 'Grisha': 'Médecin, père d’Eren', 'Sasha': 'Soldate toujours affamée', 'Porco': 'Titan mâchoire, frère de Marcel', 'Pieck': 'Le Titan charrette',
  'Gabi': 'Jeune guerrière, cousine de Reiner', 'Falco': 'Jeune guerrier au grand cœur', 'Kenny': 'L’Égorgeur au chapeau', 'Floch': 'Soldat fanatique d’Eren', 'Pixis': 'Commandant chauve amateur d’alcool', 'Petra': 'Soldate rousse de l’escouade Livaï', 'Oruo': 'Imite Livaï, se mord la langue',
  'Yelena': 'Fidèle de Zeke, très grande', 'Onyankopon': 'Pilote de l’armée anti-Mahr', 'Magath': 'Général de Mahr', 'Willy Tybur': 'Noble de Mahr, grand orateur', 'Keith Shadis': 'Instructeur chauve des recrues', 'Hitch': 'Soldate moqueuse de Stohess',
  // Demon Slayer
  'Tanjiro': 'Grand frère à l’odorat surdéveloppé', 'Zenitsu': 'Peureux, foudroyant quand il dort', 'Nezuko': 'Démone au bâillon de bambou', 'Tamayo': 'Démone médecin', 'Shinobu': 'Pilier de l’insecte', 'Rengoku': 'Pilier de la flamme', 'Tengen': 'Pilier du son, trois épouses', 'Inosuke': 'Combattant à tête de sanglier',
  'Genya': 'Pourfendeur au fusil, mange les démons', 'Muzan': 'Le premier des démons', 'Kokushibo': 'Démon à six yeux', 'Giyu': 'Pilier de l’eau', 'Sanemi': 'Pilier du vent', 'Mitsuri': 'Pilier de l’amour', 'Kanao': 'Décide à pile ou face', 'Akaza': 'Démon tatoué, combat à mains nues', 'Doma': 'Démon aux éventails de glace',
  'Gyutaro': 'Démon aux faucilles empoisonnées', 'Daki': 'Démone courtisane aux ceintures', 'Rui': 'Démon araignée', 'Enmu': 'Démon des rêves', 'Muichiro': 'Pilier de la brume', 'Gyomei': 'Pilier de la pierre', 'Obanai': 'Pilier du serpent', 'Yushiro': 'Démon aux talismans, très jaloux', 'Kanae': 'Ancien Pilier de la fleur',
  'Urokodaki': 'Maître au masque de tengu', 'Kuwajima': 'Vieux maître de la foudre', 'Sabito': 'Fantôme au masque de renard', 'Makomo': 'Élève disparue, conseille Tanjiro', 'Kaigaku': 'Élève de la foudre devenu démon', 'Hantengu': 'Vieux démon peureux, se divise', 'Gyokko': 'Démon sorti d’un vase',
  'Yoriichi': 'Créateur du souffle du soleil', 'Aoi': 'Infirmière du domaine des papillons',
  // Jujutsu Kaisen
  'Itadori': 'Hôte d’un très vieux fléau', 'Megumi': 'Invoque des shikigamis d’ombre', 'Gojo': 'Professeur aux yeux bandés', 'Geto': 'Ex-exorciste, avale les fléaux', 'Sukuna': 'Le roi des fléaux', 'Mahito': 'Fléau qui déforme les âmes', 'Nobara': 'Marteau, clous et poupée', 'Maki': 'Experte en armes à lunettes',
  'Nanami': 'Exorciste en costume, ancien salarié', 'Todo': 'Colosse qui échange les places', 'Yuta': 'Exorciste lié à Rika', 'Inumaki': 'Parle en ingrédients d’onigiri', 'Toji': 'Tueur d’exorcistes, force brute', 'Choso': 'Mi-fléau, manipule le sang', 'Mei Mei': 'Exorciste aux corbeaux, adore l’argent',
  'Ui Ui': 'Petit garçon qui téléporte', 'Jogo': 'Fléau volcan', 'Hanami': 'Fléau des plantes', 'Panda': 'Poupée maudite qui parle', 'Yaga': 'Directeur de Tokyo, crée des poupées', 'Gakuganji': 'Vieux directeur à la guitare', 'Kenjaku': 'Cerveau qui change de corps', 'Higuruma': 'Avocat devenu exorciste',
  'Yuki': 'Exorciste motarde, toujours en voyage', 'Mechamaru': 'Robot piloté à distance', 'Miwa': 'Épéiste de Kyoto, fan de Gojo', 'Hakari': 'Exorciste accro aux paris', 'Kirara': 'Pouvoir lié aux étoiles', 'Uraume': 'Cuisine pour Sukuna, maîtrise la glace', 'Junpei': 'Lycéen harcelé, contrôle une méduse',
  'Ijichi': 'Assistant à lunettes et chauffeur', 'Naoya': 'Héritier arrogant du clan Zenin',
  // Hunter x Hunter
  'Gon': 'Garçon à la canne à pêche', 'Killua': 'Héritier d’une famille d’assassins', 'Kurapika': 'Survivant aux yeux écarlates', 'Leolio': 'Futur médecin en costume', 'Hisoka': 'Magicien aux cartes mortelles', 'Illumi': 'Assassin aux aiguilles', 'Chrollo': 'Chef de la Brigade fantôme', 'Netero': 'Vieux président aux cent mains',
  'Meruem': 'Roi des fourmis-chimères', 'Biscuit': 'Maître de Nen, fausse fillette', 'Wing': 'Professeur de Nen débraillé', 'Kite': 'Cheveux longs, armes tirées au sort', 'Ging': 'Père de Gon', 'Feitan': 'Voleur tortionnaire au parapluie', 'Phinks': 'Voleur à la coiffe égyptienne', 'Machi': 'Voleuse aux fils, recoud tout',
  'Shizuku': 'Voleuse à l’aspirateur', 'Nobunaga': 'Voleur samouraï', 'Uvogin': 'Voleur géant, force brute', 'Pitou': 'Garde royale aux oreilles de chat', 'Youpi': 'Garde royal géant et rouge', 'Pufu': 'Garde royal aux ailes de papillon', 'Komugi': 'Championne aveugle de gungi',
  'Alluka': 'Exauce des vœux dangereux', 'Kalluto': 'Enfant assassin en kimono', 'Zeno': 'Vieil assassin aux dragons', 'Silva': 'Assassin, père de Killua', 'Knuckle': 'Loubard au grand cœur', 'Morel': 'Costaud à la pipe géante',
  // Death Note
  'Light': 'Étudiant modèle devenu Kira', 'L': 'Détective accro aux sucreries', 'Misa': 'Mannequin, second Kira', 'Takada': 'Présentatrice télé, ex de Light', 'Ryuk': 'Shinigami fou de pommes', 'Rem': 'Shinigami qui protège Misa', 'Near': 'Jeune génie aux jouets', 'Mello': 'Génie balafré fou de chocolat',
  'Soichiro Yagami': 'Policier, père de Light', 'Watari': 'Vieux majordome, ancien inventeur', 'Matsuda': 'Jeune policier maladroit', 'Mogi': 'Policier costaud et discret', 'Mikami': 'Procureur qui vénère Kira', 'Higuchi': 'Cadre cupide de Yotsuba', 'Sayu': 'Petite sœur de Light', 'Naomi Misora': 'Ancienne agente du FBI',
  'Raye Penber': 'Agent chargé de suivre Light',
  // Pokémon
  'Pikachu': 'Souris électrique jaune', 'Raichu': 'Souris orange à longue queue', 'Salamèche': 'Petit lézard de feu', 'Dracaufeu': 'Grand cracheur de feu ailé', 'Bulbizarre': 'Petit, un bulbe sur le dos', 'Florizarre': 'Géant, une fleur sur le dos', 'Carapuce': 'Petite tortue d’eau', 'Tortank': 'Tortue à canons à eau',
  'Évoli': 'Petite boule de poils brune', 'Mentali': 'Félin rose de type Psy', 'Pyroli': 'Boule de feu à collerette', 'Ronflex': 'Gros dormeur qui bloque la route', 'Rondoudou': 'Boule rose qui chante', 'Mewtwo': 'Légendaire créé en laboratoire', 'Mew': 'Petit fabuleux rose et rare', 'Psykokwak': 'Canard jaune à la migraine',
  'Akwakwak': 'Canard bleu, nageur rapide', 'Miaouss': 'Chat à la pièce d’or', 'Persian': 'Félin élégant au joyau rouge', 'Lucario': 'Chacal bleu qui sent l’aura', 'Amphinobi': 'Grenouille ninja', 'Ectoplasma': 'Ombre violette au grand sourire', 'Spectrum': 'Fantôme aux mains détachées', 'Magicarpe': 'Poisson rouge très faible',
  'Léviator': 'Serpent d’eau furieux', 'Sacha': 'Dresseur à casquette', 'Pierre': 'Champion d’Argenta, toujours amoureux', 'Ondine': 'Championne d’Azuria, type Eau', 'Flora': 'Coordinatrice au bandana rouge', 'Jessie': 'Méchante aux longs cheveux magenta', 'James': 'Méchant avec une rose', 'Roucool': 'Petit oiseau des plaines',
  'Roucarnage': 'Grand oiseau à longue crête', 'Nidoking': 'Roi violet de type Poison', 'Nidoqueen': 'Reine bleue de type Poison', 'Lokhlass': 'Transporte les gens sur l’eau', 'Lamantine': 'Otarie blanche des glaces', 'Dracolosse': 'Dragon orange, gros et gentil', 'Minidraco': 'Petit dragon serpent bleu',
  'Rayquaza': 'Dragon vert du ciel', 'Groudon': 'Colosse rouge de la terre', 'Togepi': 'Bébé dans sa coquille d’œuf', 'Pichu': 'Bébé souris électrique', 'Électhor': 'Oiseau légendaire de la foudre', 'Artikodin': 'Oiseau légendaire de glace', 'Ho-Oh': 'Oiseau arc-en-ciel légendaire', 'Lugia': 'Gardien légendaire des mers',
  // Bleach
  'Ichigo': 'Lycéen roux, shinigami remplaçant', 'Renji': 'Vice-capitaine rouge et tatoué', 'Rukia': 'Shinigami au sabre de glace', 'Orihime': 'Lycéenne douce qui guérit', 'Uryu': 'Archer quincy à lunettes', 'Chad': 'Colosse au bras blindé', 'Byakuya': 'Capitaine noble aux pétales', 'Toshiro': 'Très jeune capitaine de glace',
  'Kenpachi': 'Capitaine fou de combat, cache-œil', 'Ikkaku': 'Combattant chauve à la lance', 'Aizen': 'Capitaine traître, maître d’hypnose', 'Gin': 'Sourire de renard, yeux fermés', 'Urahara': 'Marchand au bob rayé', 'Yoruichi': 'Se change en chat noir', 'Grimmjow': 'Arrancar panthère aux cheveux bleus',
  'Ulquiorra': 'Arrancar pâle et sans émotion', 'Yamamoto': 'Vieux commandant aux flammes', 'Unohana': 'Capitaine médecin, douce et effrayante', 'Shunsui': 'Capitaine paresseux au kimono fleuri', 'Ukitake': 'Capitaine malade aux cheveux blancs', 'Isshin': 'Médecin, père d’Ichigo',
  'Ryuken': 'Directeur d’hôpital, père d’Uryu', 'Yhwach': 'Empereur des Quincy', 'Rangiku': 'Vice-capitaine qui aime le saké', 'Momo Hinamori': 'Vice-capitaine qui admire Aizen', 'Mayuri': 'Capitaine savant fou',
  // One Punch Man
  'Saitama': 'Héros chauve et invincible', 'Genos': 'Cyborg aux canons brûlants', 'Tatsumaki': 'Petite télékinésiste aux cheveux verts', 'Fubuki': 'Cheffe de groupe, classe B', 'King': 'Gamer que tout le monde craint', 'Garou': 'Le chasseur de héros', 'Bang': 'Vieux maître d’arts martiaux',
  'Bomb': 'Vieux maître du poing tranchant', 'Mumen Rider': 'Héros à vélo', 'Boros': 'Extraterrestre conquérant', 'Orochi': 'Roi des monstres', 'Metal Bat': 'Loubard à la batte', 'Atomic Samurai': 'Épéiste à la découpe éclair', 'Puri-Puri Prisoner': 'Détenu musclé au pull tricoté',
  'Superalloy Darkshine': 'Bodybuilder au corps luisant', 'Drive Knight': 'Cyborg mystérieux qui se transforme', 'Metal Knight': 'Savant aux robots de combat', 'Zombieman': 'Héros immortel à la hache', 'Sonic': 'Ninja rapide, rival de Saitama', 'Flashy Flash': 'Épéiste ultra-rapide de classe S',
  // Chainsaw Man
  'Denji': 'Ado fauché aux rêves simples', 'Aki': 'Chasseur sérieux au petit chignon', 'Power': 'Cornes rouges, manipule le sang', 'Makima': 'Cheffe calme aux yeux cerclés', 'Kobeni': 'Recrue toujours en panique', 'Himeno': 'Chasseuse à cache-œil, démon fantôme', 'Reze': 'Serveuse de café explosive',
  'Kishibe': 'Vétéran balafré et alcoolique', 'Angel': 'Démon ailé très paresseux', 'Pochita': 'Petit chien-démon orange', 'Beam': 'Requin fidèle et surexcité',
  // Spy x Family
  'Loid': 'Père espion, officiellement psychiatre', 'Yor': 'Employée de mairie, tueuse secrète', 'Anya': 'Fillette télépathe', 'Becky': 'Riche écolière gâtée', 'Damian': 'Écolier fier, fils de politicien', 'Yuri': 'Agent de la police secrète', 'Fiona': 'Espionne froide, amoureuse en secret', 'Henderson': 'Professeur obsédé par l’élégance',
  'Sylvia': 'Cheffe des espions', 'Bond': 'Chien blanc qui voit l’avenir',
  // Fullmetal Alchemist
  'Edward': 'Petit blond au bras métallique', 'Alphonse': 'Âme dans une armure', 'Roy Mustang': 'Colonel aux gants enflammés', 'Riza Hawkeye': 'Tireuse d’élite', 'Envy': 'Homonculus qui change d’apparence', 'Lust': 'Homonculus aux ongles tranchants', 'Gluttony': 'Homonculus toujours affamé', 'Greed': 'Homonculus à la peau blindée',
  'Scar': 'Vengeur d’Ishval au bras tatoué', 'Kimblee': 'Dandy en blanc, mains explosives', 'King Bradley': 'Généralissime au cache-œil', 'Hughes': 'Militaire fou de sa fille', 'Winry': 'Mécanicienne d’automails', 'Izumi': 'Bouchère et maître d’alchimie', 'Ling': 'Prince de Xing', 'Lan Fan': 'Garde du corps masquée',
  'Hohenheim': 'Père immortel à lunettes', 'Olivia Armstrong': 'Générale de Briggs', 'Alex Armstrong': 'Colosse sensible, torse nu',
  // Haikyu!!
  'Shoyo Hinata': 'Petit central, saute très haut', 'Kageyama': 'Passeur génial, roi du terrain', 'Daichi': 'Capitaine de Karasuno', 'Sugawara': 'Passeur remplaçant et bienveillant', 'Tsukishima': 'Grand central blond à lunettes', 'Yamaguchi': 'Serveur flottant à taches de rousseur', 'Nishinoya': 'Petit libéro survolté',
  'Tanaka': 'Attaquant au crâne rasé', 'Asahi': 'As costaud mais anxieux', 'Oikawa': 'Passeur charmeur et capitaine', 'Iwaizumi': 'As au fort caractère', 'Kenma': 'Passeur gamer de Nekoma', 'Kuroo': 'Capitaine et central rusé', 'Bokuto': 'As de Fukurodani, très lunatique', 'Akaashi': 'Passeur calme de Fukurodani',
  'Ushijima': 'As gaucher de Shiratorizawa', 'Tendo': 'Central roux qui devine tout', 'Kiyoko': 'Manageuse discrète, admirée de tous', 'Yachi': 'Manageuse débutante, toujours stressée', 'Atsumu': 'Passeur blond d’Inarizaki', 'Osamu': 'Attaquant gourmand d’Inarizaki',
};
const animeOf = name => Object.keys(ANIME_PAIRS).find(a => ANIME_PAIRS[a].some(p => p.includes(name)));
const initials = n => n.split(/[\s-]+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- quiz : [question, [bonne réponse, 3 fausses], niveau] ; 1 = tout le monde, 2 = par défaut, 3 = connaisseurs ----------
const QUIZ = {
  'Naruto': [
    ['Combien de queues a le démon scellé dans Naruto ?', ['Neuf', 'Une', 'Huit', 'Dix'], 1],
    ['De quel village vient Naruto ?', ['Konoha', 'Suna', 'Kiri', 'Kumo'], 1],
    ['Qui est le sensei de l’équipe 7 ?', ['Kakashi', 'Jiraiya', 'Iruka', 'Gaï'], 1],
    ['À quel clan appartient Sasuke ?', ['Uchiha', 'Hyûga', 'Senju', 'Uzumaki'], 1],
    ['Quel est le plat préféré de Naruto ?', ['Les ramens', 'Les sushis', 'Les onigiri', 'Les dango'], 1],
    ['Comment s’appelle le grand frère de Sasuke ?', ['Itachi', 'Madara', 'Obito', 'Shisui'], 1],
    ['Quelle technique en sphère Jiraiya enseigne-t-il à Naruto ?', ['Le Rasengan', 'Le Chidori', 'L’Amaterasu', 'Le Kamui']],
    ['Qui est l’hôte de Shukaku, devenu Kazekage ?', ['Gaara', 'Kankuro', 'Temari', 'Baki']],
    ['Quelle organisation porte des manteaux à nuages rouges ?', ['L’Akatsuki', 'La Racine', 'L’ANBU', 'Le clan Uchiha'], 1],
    ['Qui est le père de Naruto ?', ['Minato Namikaze', 'Hiruzen Sarutobi', 'Jiraiya', 'Hashirama Senju']],
    ['Quel est le nom de famille de Naruto ?', ['Uzumaki','Uchiha','Hyûga','Namikaze'], 1],
    ['Quel est le rêve de Naruto ?', ['Devenir Hokage','Devenir Kazekage','Battre Itachi','Quitter Konoha'], 1],
    ['Quelle technique permet à Naruto de créer des copies de lui-même ?', ['Le multi-clonage','La métamorphose','La permutation','Le Sharingan'], 1],
    ['Qui devient la Cinquième Hokage ?', ['Tsunade','Kurenai','Shizune','Sakura']],
    ['Quel œil spécial possède le clan Hyûga ?', ['Le Byakugan','Le Sharingan','Le Rinnegan','Le Mangekyô']],
    ['Quel crapaud géant Jiraiya et Naruto invoquent-ils ?', ['Gamabunta','Manda','Katsuyu','Enma'], 3],
    ['Quel ninja cache toujours le bas de son visage sous un masque ?', ['Kakashi','Gaï','Asuma','Iruka'], 1],
    ['Qui tue Jiraiya ?', ['Pain','Itachi','Orochimaru','Madara']],
    ['Quelle technique Kakashi enseigne-t-il à Sasuke ?', ['Le Chidori','Le Rasengan','Le Kamui','Le Rasenshuriken']],
    ['Qui est le fils de Naruto ?', ['Boruto','Shikadai','Mitsuki','Inojin'], 3],
    ['Quel ninja en combinaison verte ne parle que de « la fougue de la jeunesse » ?', ['Gaï Maito','Kakashi','Yamato','Asuma']],
    ['Avec quel clan les Senju ont-ils fondé Konoha ?', ['Les Uchiha','Les Hyûga','Les Nara','Les Aburame'], 3],
    ['Qui a scellé le Kyûbi dans Naruto à sa naissance ?', ['Minato','Hiruzen','Jiraiya','Tsunade'], 3],
    ['Quel ninja paresseux trouve tout « galère » ?', ['Shikamaru','Choji','Kiba','Shino']],
  ],
  'My Hero Academia': [
    ['Qui est le héros n°1 au début de la série ?', ['All Might', 'Endeavor', 'Hawks', 'Best Jeanist'], 1],
    ['Quel est le vrai nom de Deku ?', ['Izuku Midoriya', 'Katsuki Bakugo', 'Shoto Todoroki', 'Tenya Iida'], 1],
    ['Quel Alter All Might transmet-il à Deku ?', ['One For All', 'All For One', 'Explosion', 'Zero Gravity']],
    ['Dans quel lycée de héros étudie Deku ?', ['Yuei (U.A.)', 'Shiketsu', 'Ketsubutsu', 'Isamu'], 1],
    ['Quel est l’Alter de Bakugo ?', ['Il crée des explosions', 'Il contrôle la glace', 'Il devient dur comme la pierre', 'Il annule les Alters'], 1],
    ['Que peut faire Shoto Todoroki ?', ['Créer de la glace et des flammes', 'Voler', 'Se rendre invisible', 'Lire dans les pensées'], 1],
    ['Qui est le père de Shoto Todoroki ?', ['Endeavor', 'All Might', 'Aizawa', 'Dabi']],
    ['Qui dirige l’Alliance des super-vilains ?', ['Tomura Shigaraki', 'Dabi', 'Himiko Toga', 'Stain']],
    ['Dans quelle classe est Deku ?', ['La 1-A', 'La 1-B', 'La 2-A', 'La 3-A']],
    ['Que fait l’Alter d’Ochaco ?', ['Il annule la gravité', 'Il crée des champs de force', 'Il soigne les blessures', 'Il projette de l’acide']],
    ['Qui est le professeur principal de la 1-A ?', ['Shota Aizawa','All Might','Present Mic','Midnight']],
    ['Comment Deku surnomme-t-il Bakugo ?', ['Kacchan','Katsu','Baku','Kiki'], 1],
    ['Quelle élève a l’Alter Grenouille ?', ['Tsuyu Asui','Ochaco Uraraka','Momo Yaoyorozu','Kyoka Jiro'], 1],
    ['Que peut faire Momo Yaoyorozu ?', ['Créer des objets','Se dédoubler','Voler','Créer de la glace']],
    ['Qui devient le héros n°1 quand All Might prend sa retraite ?', ['Endeavor','Hawks','Best Jeanist','Mirko']],
    ['Comment surnomme-t-on Stain ?', ['Le Tueur de héros','Le Symbole de la paix','Le Roi des démons','Le Vilain n°1']],
    ['Quel est l’Alter d’Eijiro Kirishima ?', ['Durcissement','Électricité','Invisibilité','Queue'], 3],
    ['Quelle phrase All Might lance-t-il en arrivant ?', ['« Je suis là ! »','« Je reviendrai ! »','« À l’attaque ! »','« Rien ne m’arrête ! »']],
    ['Quelle est la devise du lycée Yuei ?', ['Plus Ultra','Never Give Up','Hero Forever','Go Hero'], 1],
    ['Qui est en réalité Dabi ?', ['Le fils aîné d’Endeavor','Le frère de Deku','Le fils d’All Might','Le père de Shigaraki'], 3],
    ['Que boit Himiko Toga pour prendre l’apparence de quelqu’un ?', ['Son sang','Ses larmes','Sa salive','Sa sueur'], 3],
    ['Quelle élève de la 1-A est invisible ?', ['Toru Hagakure','Kyoka Jiro','Mina Ashido','Tsuyu Asui'], 1],
    ['Quel Alter permet à Denki Kaminari de se battre ?', ['L’électricité','Le feu','Le son','La gravité'], 1],
    ['Qui est le principal ennemi d’All Might ?', ['All For One','Stain','Overhaul','Dabi']],
  ],
  'Dragon Ball Z': [
    ['Quel est le nom saiyen de Goku ?', ['Kakarot', 'Raditz', 'Bardock', 'Tarble'], 3],
    ['Qui est le prince des Saiyens ?', ['Vegeta', 'Nappa', 'Broly', 'Raditz'], 1],
    ['Combien y a-t-il de Dragon Balls sur Terre ?', ['7', '5', '6', '9'], 1],
    ['Comment s’appelle le dragon des Dragon Balls terrestres ?', ['Shenron', 'Porunga', 'Oozaru', 'Ryujin'], 1],
    ['Comment s’appelle le fils aîné de Goku ?', ['Gohan', 'Goten', 'Trunks', 'Pan'], 1],
    ['Quelle est l’attaque signature de Goku ?', ['Le Kamehameha', 'Le Final Flash', 'Le Makankosappo', 'Le Kienzan'], 1],
    ['Quelle planète, berceau des Saiyens, Freezer a-t-il détruite ?', ['Vegeta', 'Namek', 'La Terre', 'Yardrat']],
    ['Comment s’appelle la fusion de Goku et Vegeta par la danse ?', ['Gogeta', 'Vegeto', 'Gotenks', 'Kefla'], 3],
    ['Qui est le meilleur ami de Goku depuis l’enfance ?', ['Krilin', 'Yamcha', 'Tenshinhan', 'Piccolo'], 1],
    ['Quel Namek, d’abord ennemi, devient l’allié de Goku ?', ['Piccolo', 'Dendé', 'Nail', 'Kami']],
    ['Comment s’appelle la femme de Goku ?', ['Chichi','Bulma','Videl','Lunch'], 1],
    ['Qui a inventé le radar à Dragon Balls ?', ['Bulma','Dr Gero','Krilin','Tortue Géniale']],
    ['Quel maître a inventé le Kamehameha ?', ['Tortue Géniale','Maître Kaïo','Maître Karin','Piccolo']],
    ['Comment s’appelle le nuage magique de Goku ?', ['Kinto-un','Shenron','Karin','Porunga']],
    ['Qui achève Cell ?', ['Gohan','Goku','Vegeta','Trunks']],
    ['Quel est le nom de la transformation aux cheveux dorés ?', ['Super Saiyen','Oozaru','Kaioken','Ultra Instinct'], 1],
    ['Qui sont les parents de Trunks ?', ['Vegeta et Bulma','Goku et Chichi','Krilin et C-18','Gohan et Videl']],
    ['Quelle attaque Goku forme-t-il avec l’énergie de tous ?', ['Le Genki Dama','Le Kamehameha','Le Final Flash','Le Kienzan']],
    ['Où Goku apprend-il la téléportation ?', ['Sur la planète Yardrat','Sur Namek','Chez Kaïo','Au palais de Dieu'], 3],
    ['Comment s’appelle la fusion de Goten et Trunks ?', ['Gotenks','Vegeto','Gogeta','Trunten']],
    ['Quel androïde épouse Krilin ?', ['C-18','C-17','C-16','C-19']],
    ['Quel monstre rose est réveillé par Babidi ?', ['Boo','Cell','Dabra','Janemba'], 1],
    ['De quelle planète est originaire le peuple de Piccolo ?', ['Namek','Vegeta','Yardrat','Kaïo']],
    ['Qui est le dieu de la destruction de l’univers 7 ?', ['Beerus','Whis','Champa','Zeno'], 3],
  ],
  'One Piece': [
    ['Quel fruit du démon Luffy a-t-il mangé ?', ['Le fruit du Gum-Gum', 'Le fruit des Flammes', 'Le fruit des Ténèbres', 'Le fruit du Bistouri'], 1],
    ['Quel est le rêve de Luffy ?', ['Devenir le Roi des pirates', 'Devenir amiral', 'Trouver All Blue', 'Devenir le meilleur bretteur'], 1],
    ['Quel membre de l’équipage se bat avec trois sabres ?', ['Zoro', 'Sanji', 'Brook', 'Usopp'], 1],
    ['Qui est le cuisinier de l’équipage ?', ['Sanji', 'Zoro', 'Franky', 'Jinbe'], 1],
    ['Qui est la navigatrice de l’équipage ?', ['Nami', 'Robin', 'Vivi', 'Boa Hancock'], 1],
    ['Quel membre de l’équipage est un renne médecin ?', ['Chopper', 'Brook', 'Usopp', 'Franky'], 1],
    ['Quel frère de Luffy est commandant chez Barbe Blanche ?', ['Ace', 'Sabo', 'Marco', 'Jozu']],
    ['Qui a confié son chapeau de paille à Luffy ?', ['Shanks', 'Barbe Blanche', 'Gol D. Roger', 'Garp'], 1],
    ['Comment s’appelle le premier navire de l’équipage ?', ['Le Vogue Merry', 'Le Thousand Sunny', 'Le Red Force', 'Le Moby Dick']],
    ['Sur quelle île se trouve le trésor de Gol D. Roger ?', ['Laugh Tale', 'Wano', 'Skypiea', 'Dressrosa'], 3],
    ['Qui est l’archéologue de l’équipage ?', ['Nico Robin','Nami','Vivi','Boa Hancock']],
    ['Qui est le charpentier cyborg de l’équipage ?', ['Franky','Usopp','Jinbe','Brook']],
    ['Quel membre de l’équipage est un squelette musicien ?', ['Brook','Franky','Chopper','Usopp'], 1],
    ['Qui est le tireur d’élite de l’équipage ?', ['Usopp','Sanji','Zoro','Franky'], 1],
    ['Comment s’appelle le second navire de l’équipage ?', ['Le Thousand Sunny','Le Vogue Merry','Le Moby Dick','Le Red Force']],
    ['Qui est le grand-père de Luffy ?', ['Garp','Dragon','Shanks','Rayleigh'], 3],
    ['Qui est le père de Luffy ?', ['Monkey D. Dragon','Garp','Gol D. Roger','Shanks'], 3],
    ['Quel est le rêve de Sanji ?', ['Trouver All Blue','Devenir le Roi des pirates','Dessiner la carte du monde','Devenir le meilleur bretteur']],
    ['Quel est le rêve de Nami ?', ['Dessiner la carte du monde','Trouver All Blue','Devenir reine d’un royaume','Retrouver Shanks']],
    ['Qui est le meilleur bretteur du monde ?', ['Mihawk','Shanks','Zoro','Rayleigh'], 3],
    ['Quel pirate exécuté portait le titre de Roi des pirates ?', ['Gol D. Roger','Barbe Blanche','Shanks','Rayleigh']],
    ['Qui tue Ace à Marineford ?', ['Akainu','Kizaru','Aokiji','Barbe Noire'], 3],
    ['Comment s’appelle l’éveil de Luffy révélé à Wano ?', ['Le Gear 5','Le Gear 2','Le Gear 3','Le Gear 4'], 3],
    ['Comment appelle-t-on la force spirituelle que Luffy apprend à maîtriser ?', ['Le Haki','Le Nen','Le chakra','Le Ki']],
  ],
  'L’Attaque des Titans': [
    ['Qui est le personnage principal ?', ['Eren Jäger', 'Armin Arlelt', 'Livaï', 'Jean Kirschtein'], 1],
    ['Quel est le mur le plus extérieur ?', ['Le mur Maria', 'Le mur Rose', 'Le mur Sina', 'Le mur Shiganshina'], 3],
    ['Qui est considéré comme le soldat le plus fort de l’humanité ?', ['Livaï', 'Erwin', 'Mikasa', 'Reiner'], 1],
    ['Qui est la sœur adoptive d’Eren ?', ['Mikasa', 'Annie', 'Historia', 'Sasha'], 1],
    ['Quel major mène la charge contre le Titan Bestial ?', ['Erwin Smith', 'Hansi Zoe', 'Keith Shadis', 'Dot Pixis']],
    ['Quel Titan Annie peut-elle devenir ?', ['Le Titan Féminin', 'Le Titan Cuirassé', 'Le Titan Colossal', 'Le Titan Bestial'], 1],
    ['Quel Titan Reiner peut-il devenir ?', ['Le Titan Cuirassé', 'Le Titan Féminin', 'Le Titan Charrette', 'Le Titan Mâchoire']],
    ['Avec quoi les soldats se déplacent-ils dans les airs ?', ['L’équipement tridimensionnel', 'Des ailes mécaniques', 'Des chevaux volants', 'Des grappins à vapeur'], 1],
    ['Quel Titan Armin obtient-il ?', ['Le Titan Colossal', 'Le Titan Assaillant', 'Le Titan Marteau d’Armes', 'Le Titan Originel']],
    ['Comment s’appelle le district natal d’Eren, détruit au début ?', ['Shiganshina', 'Trost', 'Ragako', 'Stohess']],
    ['Comment s’appelle le père d’Eren ?', ['Grisha Jäger','Zeke Jäger','Erwin Smith','Keith Shadis']],
    ['Qui est le demi-frère d’Eren ?', ['Zeke','Reiner','Armin','Porco']],
    ['Quel Titan Bertholdt peut-il devenir ?', ['Le Titan Colossal','Le Titan Cuirassé','Le Titan Bestial','Le Titan Mâchoire']],
    ['Quel Titan Zeke peut-il devenir ?', ['Le Titan Bestial','Le Titan Colossal','Le Titan Charrette','Le Titan Assaillant']],
    ['Qui devient reine à l’intérieur des murs ?', ['Historia','Mikasa','Annie','Hansi']],
    ['Quelle recrue est célèbre pour avoir mangé une pomme de terre ?', ['Sasha','Connie','Mikasa','Annie'], 1],
    ['De quel pays viennent Reiner, Annie et Bertholdt ?', ['Mahr','Paradis','Hizuru','Ragako']],
    ['Comment s’appelle l’île où vivent Eren et ses amis ?', ['Paradis','Mahr','Hizuru','Liberio']],
    ['Comment s’appelle la marche des Titans colossaux déclenchée par Eren ?', ['Le Grand Terrassement','La Chute de Maria','La Reconquête','La Bataille de Trost'], 3],
    ['Comment s’appelle la mère d’Eren ?', ['Carla','Dina','Kiyomi','Frieda'], 3],
    ['Quel Titan Eren reçoit-il de son père en plus du Titan Originel ?', ['Le Titan Assaillant','Le Titan Bestial','Le Titan Colossal','Le Titan Mâchoire'], 3],
    ['Quel est l’emblème du Bataillon d’exploration ?', ['Les ailes de la liberté','Une licorne','Des roses','Deux épées croisées'], 1],
    ['Qui prend la tête du Bataillon d’exploration après Erwin ?', ['Hansi Zoe','Livaï','Jean','Armin'], 3],
  ],
  'Demon Slayer': [
    ['Comment s’appelle la sœur de Tanjiro ?', ['Nezuko', 'Kanao', 'Shinobu', 'Mitsuri'], 1],
    ['Dans quoi Tanjiro transporte-t-il Nezuko ?', ['Une boîte en bois', 'Un panier en osier', 'Un sac en tissu', 'Une charrette'], 1],
    ['Quel souffle Tanjiro apprend-il en premier ?', ['Le souffle de l’eau', 'Le souffle de la flamme', 'Le souffle de la foudre', 'Le souffle de la bête']],
    ['Quel souffle utilise Zenitsu ?', ['Le souffle de la foudre', 'Le souffle du vent', 'Le souffle de l’eau', 'Le souffle de la brume'], 1],
    ['Que porte Inosuke sur la tête ?', ['Une tête de sanglier', 'Un masque de renard', 'Un casque', 'Un chapeau de paille'], 1],
    ['Qui est le tout premier démon ?', ['Muzan', 'Akaza', 'Kokushibo', 'Rui'], 1],
    ['Qui est le Pilier de la flamme ?', ['Kyojuro Rengoku', 'Giyu Tomioka', 'Tengen Uzui', 'Sanemi Shinazugawa'], 1],
    ['Comment appelle-t-on les pourfendeurs les plus puissants ?', ['Les Piliers', 'Les Lunes', 'Les Kasugai', 'Les Kakushi'], 1],
    ['Qui entraîne Tanjiro au début de l’histoire ?', ['Sakonji Urokodaki', 'Giyu Tomioka', 'Jigoro Kuwajima', 'Kyojuro Rengoku'], 3],
    ['Quel souffle utilise Inosuke ?', ['Le souffle de la bête', 'Le souffle de la pierre', 'Le souffle de l’insecte', 'Le souffle du serpent']],
    ['Que porte Nezuko dans la bouche ?', ['Un bambou','Un ruban','Une feuille','Une fleur'], 1],
    ['Qui est le Pilier de l’eau ?', ['Giyu Tomioka','Kyojuro Rengoku','Muichiro Tokito','Obanai Iguro']],
    ['Qui est le Pilier de l’insecte ?', ['Shinobu Kocho','Mitsuri Kanroji','Kanao Tsuyuri','Aoi Kanzaki']],
    ['Qui est le Pilier du son ?', ['Tengen Uzui','Gyomei Himejima','Sanemi Shinazugawa','Giyu Tomioka'], 3],
    ['Comment s’appelle le train où Enmu endort les passagers ?', ['Le train de l’infini','Le train de la lune','Le train du soleil','Le train de Kyoto']],
    ['Quel démon tue Rengoku ?', ['Akaza','Enmu','Doma','Kokushibo']],
    ['Qu’est-ce qui tue les démons à coup sûr ?', ['Le soleil','L’eau bénite','Le feu','Le sel'], 1],
    ['Comment s’appelle le quartier des plaisirs où enquête Tengen ?', ['Yoshiwara','Asakusa','Kyoto','Edo'], 3],
    ['Qui est la démone médecin alliée de Tanjiro ?', ['Tamayo','Daki','Nakime','Susamaru'], 3],
    ['Comment s’appellent les sabres des pourfendeurs ?', ['Les sabres Nichirin','Les sabres Muramasa','Les lames de lune','Les sabres Raijin']],
    ['Dans quel état Zenitsu se bat-il le mieux ?', ['Endormi','En chantant','En pleurant','En colère'], 1],
    ['Comment appelle-t-on les démons les plus puissants au service de Muzan ?', ['Les Lunes démoniaques','Les Soleils noirs','Les Ombres écarlates','Les Kakushi'], 3],
  ],
  'Jujutsu Kaisen': [
    ['Qui est le personnage principal ?', ['Yuji Itadori', 'Megumi Fushiguro', 'Satoru Gojo', 'Yuta Okkotsu'], 1],
    ['Que mange Yuji pour devenir l’hôte de Sukuna ?', ['Un doigt de Sukuna', 'Un œil maudit', 'Un fruit maudit', 'Une dent de démon'], 1],
    ['Qui est le professeur aux yeux bandés ?', ['Satoru Gojo', 'Kento Nanami', 'Masamichi Yaga', 'Suguru Geto'], 1],
    ['Comment s’appelle l’école où étudie Yuji ?', ['L’école d’exorcisme de Tokyo', 'Yuei', 'L’académie Shiketsu', 'L’école de Kyoto']],
    ['Avec quoi Megumi combat-il ?', ['Des shikigamis nés des ombres', 'Un marteau et des clous', 'Une épée maudite', 'Ses poings uniquement']],
    ['Quelle arme utilise Nobara ?', ['Un marteau et des clous', 'Un arc et des flèches', 'Une lance', 'Des shurikens'], 1],
    ['Qui était le meilleur ami de Gojo devenu ennemi ?', ['Suguru Geto', 'Kento Nanami', 'Aoi Todo', 'Mahito']],
    ['Comment s’appelle le fléau qui modifie la forme des âmes ?', ['Mahito', 'Jogo', 'Hanami', 'Dagon']],
    ['De quelle couleur sont les yeux de Gojo ?', ['Bleus', 'Rouges', 'Dorés', 'Verts'], 1],
    ['Quel exorciste adore demander « quel est ton type de fille » ?', ['Aoi Todo', 'Kento Nanami', 'Panda', 'Toge Inumaki']],
    ['Combien de doigts de Sukuna existe-t-il ?', ['20','10','12','8'], 1],
    ['Quel élève ne parle qu’avec des ingrédients d’onigiri ?', ['Inumaki','Panda','Maki','Yuta']],
    ['Quelle exorciste de la famille Zenin n’a presque pas d’énergie occulte ?', ['Maki Zenin','Mai Zenin','Nobara','Miwa'], 3],
    ['Qui est le héros du film Jujutsu Kaisen 0 ?', ['Yuta Okkotsu','Yuji Itadori','Megumi Fushiguro','Satoru Gojo'], 3],
    ['Comment s’appelle le fléau lié à Yuta ?', ['Rika','Mahito','Hanami','Jogo']],
    ['Qu’est-ce que Nanami déteste faire au travail ?', ['Des heures supplémentaires','Se battre la nuit','Manger','Travailler en équipe']],
    ['Qui est le père de Megumi ?', ['Toji Fushiguro','Satoru Gojo','Kento Nanami','Naoya Zenin'], 3],
    ['Pendant quel événement Gojo est-il scellé ?', ['L’incident de Shibuya','La Nuit des cent démons','Le tournoi d’échange avec Kyoto','Le jeu d’extermination'], 3],
    ['Comment appelle-t-on les êtres nés des émotions négatives des humains ?', ['Les fléaux','Les démons','Les Hollows','Les Titans']],
    ['Quel est le surnom de Sukuna ?', ['Le roi des fléaux','Le dieu du feu','Le démon blanc','Le seigneur des ombres'], 1],
    ['Quelle élève de Tokyo vient de la campagne et le revendique ?', ['Nobara Kugisaki','Maki Zenin','Kasumi Miwa','Mai Zenin']],
    ['Quel est le nom de l’école rivale de celle de Tokyo ?', ['L’école de Kyoto','L’école d’Osaka','L’école de Sendai','Yuei']],
  ],
  'Hunter x Hunter': [
    ['Quel examen Gon passe-t-il au début de l’histoire ?', ['L’examen de Hunter','L’examen chûnin','L’examen d’entrée à Yuei','L’examen de Nen'], 1],
    ['Pourquoi Gon veut-il devenir Hunter ?', ['Pour retrouver son père, Ging','Pour venger sa mère','Pour devenir riche','Pour battre Hisoka'], 1],
    ['De quelle famille d’assassins vient Killua ?', ['Les Zoldik','Les Kurta','Les Freecss','Les Lucifer'], 1],
    ['De quel clan massacré Kurapika est-il le survivant ?', ['Les Kurta','Les Zoldik','Les Uchiha','Les Freecss']],
    ['Comment s’appelle la maîtrise de l’aura dans Hunter x Hunter ?', ['Le Nen','Le Haki','Le chakra','Le Ki']],
    ['Comment s’appelle le groupe de voleurs dirigé par Chrollo ?', ['La Brigade fantôme','L’Akatsuki','L’Espada','La Team Rocket']],
    ['Quel élément Killua utilise-t-il avec son Nen ?', ['L’électricité','Le feu','La glace','Le vent'], 1],
    ['Quel métier Leolio veut-il exercer ?', ['Médecin','Avocat','Professeur','Chasseur de primes']],
    ['Quel magicien adore les combats et les cartes à jouer ?', ['Hisoka','Illumi','Chrollo','Feitan'], 1],
    ['Comment s’appelle le roi des fourmis-chimères ?', ['Meruem','Pitou','Youpi','Pufu'], 3],
    ['Qui préside l’Association des Hunters au début ?', ['Isaac Netero','Ging Freecss','Pariston Hill','Cheadle Yorkshire'], 3],
    ['Dans quelle tour Gon et Killua s’entraînent-ils en combattant ?', ['La Tour céleste','La Tour de Babel','La Tour de Trick','La Tour du Dragon'], 3],
    ['Quel numéro porte Gon à l’examen de Hunter ?', ['405','99','44','294'], 3],
    ['Dans quel jeu vidéo magique Gon et Killua entrent-ils ?', ['Greed Island','York Shin','Meteor City','Zevil'], 2],
    ['De quelle île vient Gon ?', ['L’île de la Baleine','L’île du Dauphin','L’île de la Tortue','L’île Zevil'], 2],
    ['À quel jeu de plateau Komugi bat-elle le roi des fourmis ?', ['Le gungi','Le shôgi','Le go','Les échecs'], 2],
    ['De quelle couleur deviennent les yeux de Kurapika en colère ?', ['Écarlates','Dorés','Violets','Blancs'], 1],
    ['Quelles matières réunit le « Bungee Gum » de Hisoka ?', ['Chewing-gum et caoutchouc','Fil de soie et papier','Métal liquide et verre','Colle et sable'], 3],
    ['Quelle famille habite un manoir gardé par une porte géante ?', ['Les Zoldik','Les Kurta','Les Freecss','Les Nostrade'], 2],
  ],
  'Death Note': [
    ['Qu’arrive-t-il à quelqu’un dont le nom est écrit dans le Death Note ?', ['Il meurt','Il perd la mémoire','Il obéit','Il disparaît'], 1],
    ['Quel dieu de la mort laisse tomber son cahier sur Terre ?', ['Ryuk','Rem','Sidoh','Gelus'], 1],
    ['Quel fruit Ryuk adore-t-il ?', ['Les pommes','Les fraises','Les bananes','Le raisin'], 1],
    ['Qui est le premier Kira ?', ['Light Yagami','Misa Amane','Kiyomi Takada','Teru Mikami'], 1],
    ['Quel est le métier du père de Light ?', ['Policier','Avocat','Médecin','Professeur'], 1],
    ['Que mange L en permanence ?', ['Des sucreries','Des ramens','Des légumes','Des sushis'], 1],
    ['Combien de temps après l’écriture du nom la victime meurt-elle, par défaut ?', ['40 secondes','10 secondes','1 minute','1 heure'], 3],
    ['Qui sont les deux héritiers de L, élevés à l’orphelinat ?', ['Near et Mello','Matsuda et Mogi','Light et Misa','Mikami et Higuchi']],
    ['Quelle mannequin devient le second Kira ?', ['Misa Amane','Kiyomi Takada','Naomi Misora','Sayu Yagami']],
    ['Quel dieu de la mort accompagne Misa ?', ['Rem','Ryuk','Sidoh','Gelus'], 3],
    ['Sous quel nom L se présente-t-il à Light à l’université ?', ['Hideki Ryuga','Raye Penber','Kyosuke Higuchi','Teru Mikami'], 3],
    ['Que permet le pacte des yeux de dieu de la mort ?', ['Voir le nom des gens','Lire dans les pensées','Voir à travers les murs','Devenir invisible']],
    ['Dans quelle région du Japon L repère-t-il Kira grâce à un faux direct ?', ['Le Kantô','Le Kansai','Hokkaidô','Kyûshû'], 3],
    ['Comment s’appelle la petite sœur de Light ?', ['Sayu','Sachiko','Kiyomi','Naomi'], 2],
    ['Que coûte le pacte des yeux ?', ['La moitié de sa vie','Tous ses souvenirs','Son vrai nom','La vue d’un œil'], 2],
    ['Dans quoi Light cache-t-il une mini-télé ?', ['Un paquet de chips','Un dictionnaire','Une boîte à bento','Une horloge'], 2],
    ['Quelle friandise Mello croque-t-il sans arrêt ?', ['Du chocolat','Des bonbons','Des biscuits','Des sucettes'], 2],
    ['Que faut-il connaître, en plus du nom, pour tuer avec le cahier ?', ['Le visage','L’adresse','L’âge','La voix'], 1],
    ['Qui démasque Light à la fin ?', ['Near','Mello','L','Matsuda'], 3],
  ],
  'Pokémon': [
    ['Quel est le premier Pokémon de Sacha ?', ['Pikachu','Salamèche','Carapuce','Évoli'], 1],
    ['De quelle ville vient Sacha ?', ['Bourg Palette','Jadielle','Azuria','Carmin-sur-Mer']],
    ['Quel professeur donne Pikachu à Sacha ?', ['Le professeur Chen','Le professeur Orme','Le professeur Sorbier','Le professeur Platane'], 3],
    ['De quel type est Pikachu ?', ['Électrik','Feu','Normal','Psy'], 1],
    ['En quoi Salamèche évolue-t-il en premier ?', ['Reptincel','Dracaufeu','Tortank','Herbizarre']],
    ['Comment s’appelle l’équipe de Jessie et James ?', ['La Team Rocket','La Team Magma','La Team Aqua','La Team Galaxie'], 1],
    ['Quel Pokémon parle et accompagne Jessie et James ?', ['Miaouss','Psykokwak','Ronflex','Rattata'], 1],
    ['Avec quoi capture-t-on un Pokémon ?', ['Une Poké Ball','Un Pokédex','Une Pierre Foudre','Un badge'], 1],
    ['Quel Pokémon a été créé à partir de l’ADN de Mew ?', ['Mewtwo','Lugia','Rayquaza','Celebi']],
    ['Quel Pokémon endort tout le monde en chantant ?', ['Rondoudou','Ronflex','Togepi','Psykokwak'], 1],
    ['Combien de Pokémon compte la toute première génération ?', ['151','100','150','251'], 3],
    ['Quel est le rêve de Sacha ?', ['Devenir Maître Pokémon','Devenir professeur','Devenir éleveur','Devenir infirmier'], 1],
    ['Quel type est super efficace contre le type Eau ?', ['Plante','Feu','Roche','Sol'], 1],
    ['Où soigne-t-on ses Pokémon ?', ['Au Centre Pokémon','À l’arène','À la boutique','À la Ligue'], 1],
    ['En quoi évolue Magicarpe ?', ['Léviator','Tentacruel','Lokhlass','Hypocéan'], 1],
    ['Quelle pierre fait évoluer Pikachu ?', ['La Pierre Foudre','La Pierre Feu','La Pierre Eau','La Pierre Lune'], 1],
    ['Quel champion d’Argenta voyage avec Sacha ?', ['Pierre','Major Bob','Koga','Giovanni'], 2],
    ['Quel oiseau légendaire maîtrise la glace ?', ['Artikodin','Électhor','Sulfura','Lugia'], 2],
    ['Combien d’évolutions différentes Évoli possède-t-il ?', ['8','3','5','7'], 3],
    ['Quel petit Pokémon porte le crâne de sa mère ?', ['Osselait','Kangourex','Taupiqueur','Racaillou'], 2],
    ['À quel type les attaques Dragon ne font-elles aucun effet ?', ['Fée','Eau','Feu','Sol'], 3],
    ['Quel est le numéro de Pikachu dans le Pokédex national ?', ['25','1','7','151'], 3],
  ],
  'Bleach': [
    ['Que devient Ichigo au début de la série ?', ['Un shinigami','Un exorciste','Un Hollow','Un Quincy'], 1],
    ['Qui donne ses pouvoirs à Ichigo ?', ['Rukia Kuchiki','Orihime Inoue','Kisuke Urahara','Yoruichi'], 1],
    ['Comment s’appellent les âmes corrompues qui dévorent les humains ?', ['Les Hollows','Les fléaux','Les démons','Les Titans'], 1],
    ['Comment s’appelle le sabre d’Ichigo ?', ['Zangetsu','Senbonzakura','Hyôrinmaru','Zabimaru'], 3],
    ['Comment s’appelle le sabre de Byakuya ?', ['Senbonzakura','Zangetsu','Hyôrinmaru','Kyôka Suigetsu'], 3],
    ['Quel capitaine trahit la Soul Society ?', ['Sosuke Aizen','Kenpachi Zaraki','Byakuya Kuchiki','Toshiro Hitsugaya']],
    ['Comment s’appelle la libération ultime d’un sabre de shinigami ?', ['Le Bankai','Le Shikai','La Resurrección','Le Cero'], 3],
    ['Quelle est l’attaque signature d’Ichigo ?', ['Getsuga Tenshô','Kamehameha','Rasengan','Cero']],
    ['À quel peuple appartient Uryu Ishida ?', ['Les Quincy','Les shinigamis','Les Arrancars','Les Vizards']],
    ['Quel capitaine de la 11e division ne vit que pour le combat ?', ['Kenpachi Zaraki','Byakuya Kuchiki','Toshiro Hitsugaya','Shunsui Kyoraku']],
    ['Quel jeune capitaine possède un sabre de glace ?', ['Toshiro Hitsugaya','Renji Abarai','Ikkaku Madarame','Jushiro Ukitake']],
    ['Comment s’appelle le monde des shinigamis ?', ['La Soul Society','Le Hueco Mundo','Le Dangai','L’Enfer'], 1],
    ['Quel métier exerce le père d’Ichigo ?', ['Médecin','Professeur','Policier','Cuisinier'], 1],
    ['En quel animal Yoruichi se change-t-elle ?', ['Un chat noir','Un renard','Un corbeau','Un loup'], 1],
    ['Combien de divisions compte l’armée des shinigamis ?', ['13','10','12','7'], 1],
    ['Quelle peluche abrite une âme artificielle chez Ichigo ?', ['Kon','Nel','Chappy','Zabimaru'], 2],
    ['Qui est le frère adoptif de Rukia ?', ['Byakuya Kuchiki','Renji Abarai','Kaien Shiba','Kisuke Urahara'], 2],
    ['Quel numéro d’Espada porte Ulquiorra ?', ['4','6','1','10'], 3],
    ['Quel sabre permet à Aizen d’hypnotiser ses ennemis ?', ['Kyôka Suigetsu','Zangetsu','Ryûjin Jakka','Benihime'], 3],
    ['Quel ancien capitaine tient une boutique à Karakura ?', ['Kisuke Urahara','Shinji Hirako','Gin Ichimaru','Mayuri Kurotsuchi'], 2],
  ],
  'One Punch Man': [
    ['Comment Saitama bat-il ses ennemis ?', ['D’un seul coup de poing','Avec un sabre','Avec la magie','Avec des robots'], 1],
    ['Quel effet son entraînement a-t-il eu sur Saitama ?', ['Il est devenu chauve','Il a perdu la vue','Il ne dort plus','Il a grandi'], 1],
    ['Comment s’appelle le disciple cyborg de Saitama ?', ['Genos','Sonic','King','Bang'], 1],
    ['Quelle distance Saitama court-il chaque jour pour s’entraîner ?', ['10 km','5 km','42 km','100 km']],
    ['Quelle héroïne de classe S est une puissante télékinésiste ?', ['Tatsumaki','Fubuki','Psykos','Lily']],
    ['Quel est le nom de héros de Bang ?', ['Silver Fang','Metal Bat','Atomic Samurai','Flashy Flash'], 3],
    ['Quel héros passe pour « l’homme le plus fort du monde » sans aucun pouvoir ?', ['King','Saitama','Mumen Rider','Genos']],
    ['Quel héros se déplace toujours à vélo ?', ['Mumen Rider','Metal Bat','Genos','Zombieman'], 1],
    ['Qui se fait appeler le « chasseur de héros » ?', ['Garou','Boros','Sonic','Orochi'], 3],
    ['Quel extraterrestre Saitama affronte-t-il sur son vaisseau ?', ['Boros','Garou','Orochi','Carnage Kabuto'], 3],
    ['Dans quelle classe Saitama commence-t-il à l’Association des héros ?', ['Classe C','Classe S','Classe A','Classe B']],
    ['Quel ninja se croit le rival de Saitama ?', ['Sonic','Flashy Flash','Atomic Samurai','Garou']],
    ['Dans quelle ville Saitama habite-t-il au début ?', ['La ville Z','La ville A','La ville M','La ville C'], 3],
    ['Qu’est-ce que Saitama ne veut surtout pas rater ?', ['Les promotions du supermarché','Les réunions de héros','Son feuilleton du soir','Les combats de classe S'], 1],
    ['Qui est la petite sœur de Tatsumaki ?', ['Fubuki','Psykos','Lily','Zenko'], 2],
    ['Combien d’années Saitama s’est-il entraîné ?', ['3 ans','1 an','10 ans','20 ans'], 2],
    ['À quoi King est-il imbattable ?', ['Aux jeux vidéo','Aux échecs','Au poker','Au karaté'], 1],
    ['Dans quelle classe Genos entre-t-il directement ?', ['La classe S','La classe A','La classe B','La classe C'], 2],
    ['Qui est le frère aîné de Bang ?', ['Bomb','Garou','Atomic Samurai','Zombieman'], 3],
    ['Qui est l’ancien maître de Garou ?', ['Bang','Saitama','Atomic Samurai','Boros'], 2],
  ],
  'Chainsaw Man': [
    ['Quel démon fusionne avec Denji ?', ['Pochita','Power','Makima','Kobeni'], 1],
    ['À quel animal ressemble Pochita ?', ['Un chien','Un chat','Un renard','Un requin'], 1],
    ['Quel rêve simple Denji a-t-il au début ?', ['Manger une tartine de confiture','Voir la mer une fois','Devenir riche et célèbre','Tuer tous les démons']],
    ['Pour qui Denji travaille-t-il ?', ['La Sécurité publique','Les yakuzas','La Brigade fantôme','L’armée']],
    ['Quel démon est Power ?', ['La démone du sang','La démone du feu','La démone des ténèbres','La démone de la bombe'], 1],
    ['Qui est en réalité la démone de la domination ?', ['Makima','Power','Reze','Himeno'], 3],
    ['Quel démon Aki invoque-t-il au début ?', ['Le démon renard','Le démon de la bombe','Le démon du sang','Le démon de l’ange'], 3],
    ['Quelle démone est Reze ?', ['La démone de la bombe','La démone du sang','La démone de l’ange','La démone de la domination']],
    ['Que tire Denji pour se transformer ?', ['Une ficelle','Une goupille','Un levier','Son oreille'], 1],
    ['Quelle collègue de Denji est extrêmement peureuse ?', ['Kobeni','Himeno','Power','Makima'], 1],
    ['Quelle partenaire d’Aki porte un cache-œil ?', ['Himeno','Kobeni','Reze','Makima'], 2],
    ['Que doit rembourser Denji au début ?', ['Les dettes de son père','Le loyer d’Aki','Une voiture accidentée','Ses études'], 1],
    ['Quel démon a tué la famille d’Aki ?', ['Le démon des armes à feu','Le démon renard','Le démon du futur','Le démon requin'], 2],
    ['Comment s’appelle le chat de Power ?', ['Nyako','Kiki','Luna','Tama'], 3],
    ['Quel goût a le premier baiser entre Denji et Himeno ?', ['Le vomi','La cigarette','La fraise','La menthe'], 2],
    ['Où Denji croise-t-il Reze pour la première fois ?', ['Dans une cabine téléphonique','À la piscine d’un lycée','Dans le métro de Tokyo','À l’hôpital'], 3],
    ['Quel démon enferme l’équipe dans un hôtel ?', ['Le démon de l’éternité','Le démon renard','Le démon fantôme','Le démon du futur'], 3],
    ['Quel vétéran balafré entraîne Denji et Power ?', ['Kishibe','Aki','Beam','Angel'], 2],
  ],
  'Spy x Family': [
    ['Quel est le nom de code de Loid Forger ?', ['Twilight','Nightfall','Daybreak','Strix'], 1],
    ['Quel est le métier secret de Yor ?', ['Tueuse à gages','Espionne','Policière','Médecin'], 1],
    ['Quel pouvoir secret possède Anya ?', ['Elle lit dans les pensées','Elle voit le futur','Elle vole','Elle devient invisible'], 1],
    ['Quel métier Loid exerce-t-il comme couverture ?', ['Psychiatre','Professeur','Policier','Avocat'], 3],
    ['Que peut voir le chien Bond ?', ['Le futur','Les pensées','Les fantômes','Les mensonges'], 1],
    ['Quel est l’aliment préféré d’Anya ?', ['Les cacahuètes','Les fraises','Le chocolat','Les ramens'], 1],
    ['Dans quelle école prestigieuse Anya est-elle inscrite ?', ['Eden','Yuei','Shiketsu','Konoha']],
    ['Qui est le petit frère de Yor ?', ['Yuri','Damian','Franky','Henderson']],
    ['De quel élève Anya doit-elle se rapprocher pour la mission ?', ['Damian Desmond','Becky Blackbell','Ewen Egeburg','Emile Elman']],
    ['Comment s’appelle la mission de Loid ?', ['Opération Strix','Opération Twilight','Opération Eden','Opération Forger'], 3],
    ['Comment s’appelle le dessin animé préféré d’Anya ?', ['Spy Wars','Agent Zéro','Secret Star','Super Spy'], 2],
    ['Que gagnent les meilleurs élèves d’Eden ?', ['Des Stella','Des Tonitrus','Des couronnes','Des rubans'], 2],
    ['Combien de Stella faut-il pour devenir boursier impérial ?', ['8','3','5','12'], 3],
    ['Dans quel pays vit la famille Forger ?', ['Ostania','Westalis','Amestris','Paradis'], 2],
    ['Quel informateur aide Loid dans ses missions ?', ['Franky','Yuri','Henderson','Damian'], 2],
    ['Quelle qualité le professeur Henderson place-t-il au-dessus de tout ?', ['L’élégance','La force','La ponctualité','L’humour'], 1],
    ['Que fait Anya à Damian le jour de la rentrée ?', ['Elle lui donne un coup de poing','Elle lui vole son goûter','Elle le chatouille','Elle lui offre un cadeau'], 2],
    ['Pour qui Yuri travaille-t-il en secret ?', ['La police secrète','L’agence de Loid','La mafia','L’école Eden'], 2],
    ['Quelle espionne a pour nom de code Nightfall ?', ['Fiona Frost','Sylvia Sherwood','Becky Blackbell','Camilla'], 3],
  ],
  'Fullmetal Alchemist': [
    ['Que perd Alphonse en voulant ressusciter sa mère ?', ['Son corps','Un bras','Une jambe','La vue'], 1],
    ['À quoi l’âme d’Alphonse est-elle liée ?', ['Une armure','Une épée','Une poupée','Un livre'], 1],
    ['Quel est le surnom d’Edward ?', ['L’Alchimiste d’acier','L’Alchimiste de flamme','L’Alchimiste écarlate','L’Alchimiste de cristal'], 1],
    ['Quel est le surnom de Roy Mustang ?', ['L’Alchimiste de flamme','L’Alchimiste d’acier','L’Alchimiste de fer','L’Alchimiste du tonnerre'], 3],
    ['Quelle loi est à la base de l’alchimie ?', ['L’échange équivalent','La loi du plus fort','Le sacrifice de l’âme','La loi des trois cercles']],
    ['Comment s’appellent les créatures nommées d’après les péchés capitaux ?', ['Les Homonculus','Les chimères','Les Titans','Les Hollows']],
    ['Que cherchent les frères Elric ?', ['La pierre philosophale','Le One Piece','Les Dragon Balls','Le Death Note'], 1],
    ['Qui est l’amie d’enfance mécanicienne des frères ?', ['Winry Rockbell','Riza Hawkeye','Izumi Curtis','Lan Fan']],
    ['Quel Homonculus se cache derrière King Bradley ?', ['Wrath','Sloth','Greed','Envy'], 3],
    ['Qui est le père des frères Elric ?', ['Van Hohenheim','Roy Mustang','Maes Hughes','Alex Armstrong'], 1],
    ['Qui a appris l’alchimie aux deux frères ?', ['Izumi Curtis','Roy Mustang','Tim Marcoh','Pinako Rockbell'], 3],
    ['Quel Homonculus peut prendre l’apparence de n’importe qui ?', ['Envy','Lust','Gluttony','Sloth']],
    ['Dans quel pays se déroule l’histoire ?', ['Amestris','Xing','Drachma','Xerxès'], 2],
    ['Que porte Roy Mustang pour créer ses flammes ?', ['Des gants','Une bague','Un briquet','Un chapeau'], 1],
    ['Quelle fillette est transformée en chimère avec son chien ?', ['Nina','Elicia','May','Rose'], 2],
    ['De quel pays vient Ling Yao ?', ['Xing','Amestris','Drachma','Creta'], 2],
    ['Quel bras d’Edward est mécanique ?', ['Le bras droit','Le bras gauche','Les deux','Aucun'], 1],
    ['Quel peuple Scar veut-il venger ?', ['Celui d’Ishval','Celui de Xing','Celui de Xerxès','Celui de Drachma'], 2],
    ['Quelle forteresse commande Olivia Armstrong ?', ['Briggs','Resembool','Liore','Central'], 3],
    ['De qui Hughes montre-t-il sans arrêt les photos ?', ['Sa fille','Son chien','Sa mère','Son colonel'], 1],
    ['Comment appelle-t-on les prothèses mécaniques ?', ['Les automails','Les chimères','Les armures','Les pantins'], 2],
  ],
  'Haikyu!!': [
    ['Quel sport pratique-t-on dans Haikyu!! ?', ['Le volley-ball','Le basket','Le football','Le handball'], 1],
    ['Dans quel lycée jouent Hinata et Kageyama ?', ['Karasuno','Aoba Johsai','Nekoma','Shiratorizawa'], 1],
    ['Quel surnom donnait-on à Kageyama au collège ?', ['Le Roi du terrain','Le Petit Géant','Le Monstre','Le Corbeau'], 3],
    ['À quel poste joue Kageyama ?', ['Passeur','Libéro','Central','Réceptionneur-attaquant'], 1],
    ['À quel poste joue Nishinoya ?', ['Libéro','Passeur','Central','Pointu']],
    ['Quel joueur a donné envie à Hinata de jouer au volley ?', ['Le Petit Géant','Toru Oikawa','Ushijima','Bokuto'], 3],
    ['Quel lycée rival de Karasuno a pour emblème le chat ?', ['Nekoma','Fukurodani','Inarizaki','Dateko'], 3],
    ['Qui est le capitaine de Karasuno ?', ['Daichi Sawamura','Koshi Sugawara','Asahi Azumane','Ryunosuke Tanaka']],
    ['Quel passeur d’Aoba Johsai est le grand rival de Kageyama ?', ['Toru Oikawa','Kenma Kozume','Atsumu Miya','Keiji Akaashi'], 3],
    ['Quel animal représente Karasuno ?', ['Le corbeau','Le chat','Le hibou','L’aigle'], 1],
    ['Quel joueur de Nekoma est passionné de jeux vidéo ?', ['Kenma Kozume','Tetsuro Kuroo','Lev Haiba','Morisuke Yaku']],
    ['Quel est le gros point faible de Hinata au début ?', ['Sa petite taille','Sa vitesse','Son saut','Son endurance'], 1],
    ['Combien de joueurs par équipe y a-t-il sur le terrain ?', ['6','5','7','11'], 1],
    ['Qui entraîne l’équipe de Karasuno ?', ['Keishin Ukai','Yasufumi Nekomata','Ittetsu Takeda','Nobuteru Irihata'], 3],
    ['Quels jumeaux jouent à Inarizaki ?', ['Les Miya','Les Haiba','Les Azumane','Les Tanaka'], 2],
    ['Quel as gaucher mène Shiratorizawa ?', ['Wakatoshi Ushijima','Satori Tendo','Kotaro Bokuto','Toru Oikawa'], 2],
    ['Quel grand blond à lunettes joue à Karasuno ?', ['Kei Tsukishima','Tadashi Yamaguchi','Asahi Azumane','Yu Nishinoya'], 1],
    ['Quel animal représente Fukurodani ?', ['Le hibou','Le renard','L’aigle','Le chat'], 2],
    ['Quelle manageuse Tanaka et Nishinoya vénèrent-ils ?', ['Kiyoko Shimizu','Hitoka Yachi','Saeko Tanaka','Yukie Shirofuku'], 1],
    ['Quel numéro porte Hinata à Karasuno ?', ['10','9','1','11'], 3],
  ],
};

// ---------- sous-onglets ----------
const root = $('mod-anime');
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
function sub(name) {
  root.dataset.sub = name;
  root.querySelectorAll('.an-sub').forEach(b => { b.classList.toggle('on', b.dataset.sub === name); b.setAttribute('aria-pressed', b.dataset.sub === name); });
  store.set('anime_sub', name);
}
root.querySelectorAll('.an-sub').forEach(b => b.onclick = () => sub(b.dataset.sub));
const hp = decodeURIComponent(location.hash.slice(1)).split('/');
sub(hp[0] === 'anime' && hp[1] ? 'uc' : store.get('anime_sub', 'quiz'));

// ---------- Undercover anime (même moteur que Mystère White) ----------
createUndercover({
  root: $('anUc'), key: 'an', tab: 'anime', salt: 'k3v8p1', name: 'Undercover Anime', pairs: ANIME_PAIRS, maxWeight: 30,
  wordLabel: 'Ton personnage',
  about: w => INFOS[w] || '',
  hero: `<div class="mw-hero an-hero"><h2 class="mw-title">Under<span>cover</span></h2><p class="mw-lead">Tout le monde a le même personnage. Sauf l’intrus, qui en a un proche.</p></div>`,
  picture: w => {
    if (w === null) return '<div class="an-avatar an-white"><img src="img/role-white.svg" alt=""></div>';   // même format que les autres cartes : de loin, rien ne la distingue
    const a = animeOf(w);
    if (PHOTOS[w]) return `<div class="an-avatar an-photo" style="--ac:${COLORS[a] || '#5b5fef'}"><img src="img/anime/${PHOTOS[w]}" alt=""></div>`;
    return `<div class="an-avatar" style="--ac:${COLORS[a] || '#5b5fef'}"><i>${esc(initials(w))}</i><em>${esc(a || '')}</em></div>`;
  },
});

// ---------- quiz ----------
const QV = $('anQuiz');
const rnd = n => { const lim = Math.floor(0x100000000 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let Q = null;
const best = () => store.get('anime_best', {});

const MIX = 'Mélange', MIX_COLOR = '#4a4466', PER_GAME = 10;
const esp = t => esc(t).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
let avance = 0;
// quiz en cours, gardé si le téléphone recharge la page (verrouillage long, Safari quitté)
const keepQuiz = () => store.set('anime_quiz', Q && Object.assign({ at: Date.now() }, Q));
const stopAvance = () => { clearTimeout(avance); avance = 0; QV.querySelector('.an-next.auto')?.classList.remove('auto'); };
document.addEventListener('visibilitychange', () => { if (document.hidden) stopAvance(); });
function quizHome() {
  stopAvance(); Q = null; keepQuiz();
  const b = best();
  const tile = (a, ac) => `
    <button class="an-tile${a === MIX ? ' an-tile-mix' : ''}" data-anime="${esc(a)}" style="--ac:${ac}"${b[a] != null ? ` aria-label="${esc(a)}, record ${b[a]} sur ${PER_GAME}"` : ''}>
      <span class="an-tile-n">${esc(a)}</span>
      <span class="an-tile-s">${b[a] != null ? b[a] + '/' + PER_GAME : ''}</span>
    </button>`;
  QV.innerHTML = `<div class="an-grid">${tile(MIX, MIX_COLOR)}${Object.keys(QUIZ).map(a => tile(a, COLORS[a])).join('')}</div>`;
}
// 10 questions par partie : d'abord celles qu'on n'a pas vues depuis longtemps, posées de la plus facile à la plus dure
function start(anime) {
  const pool = anime === MIX ? Object.keys(QUIZ).flatMap(a => QUIZ[a].map(x => [x, a])) : QUIZ[anime].map(x => [x, anime]);
  const seen = store.get('anime_seen', {});
  const picked = shuffle(pool).sort((x, y) => (seen[x[0][0]] || 0) - (seen[y[0][0]] || 0)).slice(0, PER_GAME).sort((x, y) => (x[0][2] || 2) - (y[0][2] || 2));
  const now = Date.now(); picked.forEach(x => seen[x[0][0]] = now); store.set('anime_seen', seen);
  Q = { anime, qs: picked.map(([[q, opts], a]) => ({ q, a, good: opts[0], opts: shuffle(opts) })), i: 0, score: 0, picked: null, log: [] };
  question();
}
// défi : les mêmes questions pour la personne suivante ; Q.duel = scores déjà faits, dans l'ordre
function defier() {
  Q = { anime: Q.anime, qs: Q.qs.map(x => ({ ...x, opts: shuffle(x.opts) })), i: 0, score: 0, picked: null, log: [], duel: [...(Q.duel || []), Q.score], wait: true };
  passe();
}
const cases = () => `<div class="an-cases" role="img" aria-label="Question ${Math.min(Q.i + 1, Q.qs.length)} sur ${Q.qs.length}, ${Q.score} juste${Q.score > 1 ? 's' : ''}">${Q.qs.map((_, j) => `<i class="${Q.log[j] === undefined ? (j === Q.i ? 'on' : '') : Q.log[j] === Q.qs[j].good ? 'ok' : 'ko'}"></i>`).join('')}</div>`;
const haut = droite => `<div class="an-top"><button class="an-x" data-q="quit" aria-label="Quitter le quiz">×</button>${cases()}<span>${droite}</span></div>`;
const suite = () => Q.duel ? Math.max(...Q.duel) + ' à battre' : Q.i + 1 + '/' + Q.qs.length;
const poser = html => { QV.innerHTML = html; scrollTo(0, 0); QV.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true }); };
function passe() {
  keepQuiz();
  const n = Q.duel.length + 1;
  poser(`<div class="an-q" style="--ac:${COLORS[Q.anime] || MIX_COLOR}">${haut('')}
    <div class="an-score an-passe"><p class="an-k"><span>${esc(Q.anime)}</span></p><h3 tabindex="-1">Passe le téléphone</h3><b>${Math.max(...Q.duel)}<small>/${Q.qs.length}</small></b><p>C’est le score à battre, avec les mêmes questions.</p></div>
    <button class="an-big" data-q="go">Joueur ${n}, à toi</button></div>`);
}
function question() {
  const it = Q.qs[Q.i], ac = COLORS[it.a];
  keepQuiz();
  poser(`<div class="an-q" style="--ac:${ac}">
    ${haut(suite())}
    <p class="an-k"><span>${esc(it.a)}</span></p>
    <h3 class="an-question" tabindex="-1">${esp(it.q)}</h3>
    <div class="an-opts">${it.opts.map((o, k) => `<button class="an-opt" data-q="pick" data-k="${k}"><i aria-hidden="true">${'ABCD'[k]}</i><span>${esc(o)}</span></button>`).join('')}</div>
    <p class="an-dit" role="status"></p>
    <button class="an-next" data-q="next" hidden>${Q.i + 1 < Q.qs.length ? 'Question suivante' : 'Voir ' + (Q.duel ? 'qui gagne' : 'mon score')}</button></div>`);
}
function pick(k) {
  if (Q.picked !== null) return;
  const it = Q.qs[Q.i], ok = it.opts[k] === it.good; Q.picked = k; Q.log[Q.i] = it.opts[k]; if (ok) Q.score++;
  keepQuiz(); showPick(k);
  buzz(ok ? 12 : [30, 40, 30]);
  // juste : la question suivante arrive seule ; raté : on laisse le temps de lire la bonne réponse. La dernière attend toujours.
  if (ok && Q.i + 1 < Q.qs.length) { QV.querySelector('.an-next').classList.add('auto'); avance = setTimeout(next, 1500); }
}
function showPick(k) {
  const it = Q.qs[Q.i];
  QV.querySelectorAll('.an-opt').forEach((b, j) => { b.disabled = true; if (it.opts[j] === it.good) b.classList.add('good'); else if (j === k) b.classList.add('bad'); });
  QV.querySelector('.an-cases').outerHTML = cases();
  QV.querySelector('.an-dit').textContent = it.opts[k] === it.good ? 'Juste' : 'Raté. La bonne réponse : ' + it.good;
  QV.querySelector('.an-next').hidden = false;
}
function next() {
  if (Q.picked === null) return;
  stopAvance(); Q.i++; Q.picked = null;
  if (Q.i < Q.qs.length) return question();
  store.set('anime_quiz', null);
  fin();
}
function fin() {
  const s = Q.score, n = Q.qs.length, r = s / n, ac = COLORS[Q.anime] || MIX_COLOR, b = best(), av = b[Q.anime];
  const rates = Q.qs.filter((x, j) => Q.log[j] !== undefined && Q.log[j] !== x.good);
  const erreurs = rates.length ? `<details class="mw-rules an-rates"><summary>${rates.length > 1 ? 'Les ' + rates.length + ' erreurs' : 'L’erreur'}</summary>${rates.map(x => `<p>${esp(x.q)}<br><b>${esc(x.good)}</b></p>`).join('')}</details>` : '';
  const tete = cls => `<div class="an-score ${cls}" style="--ac:${ac}"><p class="an-k"><span>${esc(Q.anime)}</span></p>`;
  if (Q.duel) {   // un défi ne compte pas dans le record : les réponses ont pu être vues
    const T = [...Q.duel, s], m = Math.max(...T), g = T.flatMap((x, j) => x === m ? [j + 1] : []);
    return poser(`${tete(g.length === 1 ? 'an-rec' : '')}<h3 tabindex="-1">${g.length > 1 ? 'Égalité' : 'Joueur ' + g[0] + ' gagne'}</h3>
      <ol class="an-duel">${T.map((x, j) => `<li class="${x === m ? 'top' : ''}"><span>Joueur ${j + 1}</span><b>${x}<small>/${n}</small></b></li>`).join('')}</ol></div>
      <button class="an-big" data-q="duel">Au joueur ${T.length + 1}</button><button class="an-big an-clair" data-q="again">Nouvelles questions</button>${erreurs}<button class="an-link" data-q="home">Choisir un autre anime</button>`);
  }
  const rec = av == null || s > av; if (rec) { b[Q.anime] = s; store.set('anime_best', b); }
  const msg = s === n ? 'Sans-faute, tu peux frimer.' : r >= .8 ? 'À un cheveu du sans-faute.' : r >= .5 ? 'Pas mal du tout.' : 'Il va falloir revoir quelques épisodes…';
  const ligne = av == null ? 'Premier score, à toi de le battre' : rec ? `Nouveau record, l’ancien était ${av}` : s === av ? 'Record égalé' : `Ton record : ${av}/${n}`;
  poser(`${tete(rec && av != null || s === n ? 'an-rec' : '')}<h3 tabindex="-1"><b>${s}<small>/${n}</small></b></h3>${cases()}<p>${msg}</p><p class="an-ligne">${s === n && !rec ? 'Encore un sans-faute' : ligne}</p></div>
    <button class="an-big" data-q="again">Rejouer</button><button class="an-big an-clair" data-q="duel">Défier quelqu’un<small>Mêmes questions, passe le téléphone</small></button>${erreurs}<button class="an-link" data-q="home">Choisir un autre anime</button>`);
}
QV.addEventListener('click', e => {
  const t = e.target.closest('[data-anime],[data-q]'); if (!t) return;
  if (t.dataset.anime) return start(t.dataset.anime);
  const a = t.dataset.q;
  if (a === 'pick') pick(+t.dataset.k);
  else if (a === 'next') next();
  else if (a === 'again') start(Q.anime);
  else if (a === 'duel') defier();
  else if (a === 'go') { Q.wait = false; question(); }
  else if (a === 'home' || a === 'quit') { const a = Q.anime; quizHome(); QV.querySelector(`[data-anime="${a}"]`)?.scrollIntoView({ block: a === MIX ? 'end' : 'center' }); }
});
{
  const q = store.get('anime_quiz', null);
  if (q && Array.isArray(q.qs) && q.qs[q.i] && Date.now() - q.at < 3 * 3600e3) { const k = q.picked; Q = q; Q.log = Q.log || []; Q.wait ? passe() : question(); if (k !== null) { Q.picked = k; showPick(k); } }
  else quizHome();
}
})();
