// ===== Module : Anime (Undercover spécial anime + quiz par anime) =====
(() => {
// ---------- personnages (paires proches pour l'Undercover) ----------
const ANIME_PAIRS = {
  // 133 personnages ; chaque paire a au moins un personnage très connu, et on évite coéquipiers, frères et sœurs
  'Naruto': [
    ['Naruto','Gaara'], ['Naruto','Rock Lee'], ['Naruto','Konohamaru'], ['Naruto','Obito'], ['Naruto','Nagato'], ['Sasuke','Neji'], ['Sasuke','Gaara'], ['Sasuke','Shikamaru'], ['Sasuke','Haku'], ['Sakura','Temari'], ['Sakura','Tenten'], ['Sakura','Karin'],
    ['Sakura','Rin'], ['Kakashi','Asuma'], ['Kakashi','Zabuza'], ['Kakashi','Jiraiya'], ['Kakashi','Shikaku'], ['Sai','Deidara'], ['Sai','Haku'], ['Sai','Neji'], ['Yamato','Hashirama'], ['Yamato','Iruka'], ['Yamato','Ebisu'], ['Hinata','Ino'],
    ['Hinata','Konan'], ['Hinata','Rin'], ['Kiba','Choji'], ['Kiba','Suigetsu'], ['Kiba','Kankuro'], ['Shino','Kankuro'], ['Shino','Neji'], ['Shino','Zetsu'], ['Kurenai','Mei'], ['Kurenai','Anko'], ['Kurenai','Mikoto'], ['Akamaru','Pakkun'],
    ['Akamaru','Kurama'], ['Shikamaru','Kabuto'], ['Shikamaru','Gaara'], ['Shikamaru','Suigetsu'], ['Ino','Karin'], ['Choji','Jugo'], ['Choji','Teuchi'], ['Asuma','Zabuza'], ['Asuma','Fugaku'], ['Rock Lee','Kimimaro'], ['Rock Lee','Konohamaru'], ['Neji','Haku'],
    ['Neji','Shisui'], ['Tenten','Temari'], ['Tenten','Kurotsuchi'], ['Gaï','Raikage'], ['Gaï','Kisame'], ['Gaï','Jiraiya'], ['Hashirama','Hagoromo'], ['Hashirama','Jiraiya'], ['Hashirama','Ônoki'], ['Tobirama','Raikage'], ['Tobirama','Orochimaru'], ['Tobirama','Danzo'],
    ['Hiruzen','Ônoki'], ['Hiruzen','Chiyo'], ['Hiruzen','Hagoromo'], ['Minato','Itachi'], ['Minato','Shisui'], ['Minato','Yahiko'], ['Minato','Gaara'], ['Tsunade','Mei'], ['Tsunade','Chiyo'], ['Tsunade','Kushina'], ['Tsunade','Kaguya'], ['Jiraiya','Killer Bee'],
    ['Jiraiya','Hanzo'], ['Orochimaru','Danzo'], ['Orochimaru','Sasori'], ['Orochimaru','Kisame'], ['Iruka','Ebisu'], ['Iruka','Teuchi'], ['Shizune','Rin'], ['Shizune','Kurenai'], ['Danzo','Hanzo'], ['Danzo','Kakuzu'], ['Danzo','Hiashi'], ['Kushina','Karin'],
    ['Kushina','Mei'], ['Rin','Konan'], ['Itachi','Nagato'], ['Itachi','Kimimaro'], ['Itachi','Gaara'], ['Madara','Pain'], ['Madara','Kaguya'], ['Madara','Hanzo'], ['Obito','Nagato'], ['Obito','Kabuto'], ['Shisui','Yahiko'], ['Shisui','Indra'],
    ['Nagato','Indra'], ['Pain','Kakuzu'], ['Pain','Raikage'], ['Konan','Karin'], ['Konan','Temari'], ['Kisame','Zabuza'], ['Kisame','Killer Bee'], ['Deidara','Gaara'], ['Deidara','Suigetsu'], ['Sasori','Kabuto'], ['Sasori','Haku'], ['Hidan','Suigetsu'],
    ['Hidan','Zabuza'], ['Hidan','Killer Bee'], ['Kakuzu','Jugo'], ['Kakuzu','Mifune'], ['Zetsu','Kabuto'], ['Jugo','Gaara'], ['Temari','Kurotsuchi'], ['Anko','Tsunade'], ['Hiashi','Fugaku'], ['Hiashi','Shikaku'], ['Shikaku','Mifune'], ['Kurama','Shukaku'],
    ['Kurama','Gamabunta'], ['Shukaku','Gamabunta'], ['Gyuki','Gamabunta'], ['Gyuki','Jubi'], ['Ashura','Yahiko'], ['Ashura','Konohamaru'], ['Indra','Kimimaro'], ['Ônoki','Chiyo'], ['Raikage','Mifune'], ['Kurotsuchi','Karin'], ['Ibiki','Danzo'], ['Ibiki','Asuma'],
    ['Genma','Asuma'], ['Genma','Yamato'], ['Kotetsu','Iruka'], ['Kotetsu','Kiba'], ['Hanabi','Konohamaru'], ['Hanabi','Tenten'], ['Inoichi','Hiashi'], ['Inoichi','Fugaku'], ['Choza','Teuchi'], ['Choza','Gaï'], ['Tsume','Kushina'], ['Tsume','Anko'],
    ['Sakumo','Shisui'], ['Sakumo','Jiraiya'], ['Dan','Minato'], ['Dan','Shisui'], ['Mito','Kaguya'], ['Mito','Mikoto'], ['Daï Maito','Teuchi'], ['Daï Maito','Iruka'], ['Izuna','Sasuke'], ['Izuna','Neji'], ['Baki','Asuma'], ['Baki','Ebisu'],
    ['Rasa','Fugaku'], ['Rasa','Hiashi'], ['Darui','Shikamaru'], ['Darui','Kakashi'], ['Samui','Tsunade'], ['Samui','Temari'], ['Karui','Temari'], ['Karui','Karin'], ['Omoi','Shikamaru'], ['Omoi','Sai'], ['Yugito','Konan'], ['Yugito','Kurenai'],
    ['Ao','Shikaku'], ['Ao','Danzo'], ['Chojuro','Shino'], ['Chojuro','Haku'], ['Yagura','Gaara'], ['Yagura','Naruto'], ['Utakata','Deidara'], ['Utakata','Haku'], ['Mû','Tobirama'], ['Mû','Hanzo'], ['Roshi','Hiruzen'], ['Roshi','Raikage'],
    ['Han','Kakuzu'], ['Han','Jugo'], ['Fû','Kurotsuchi'], ['Fû','Karin'], ['Matatabi','Kurama'], ['Matatabi','Akamaru'], ['Isobu','Gyuki'], ['Isobu','Shukaku'], ['Son Goku','Kurama'], ['Son Goku','Gamabunta'], ['Kokuo','Gyuki'], ['Kokuo','Shukaku'],
    ['Saiken','Shukaku'], ['Saiken','Jubi'], ['Chomei','Gyuki'], ['Chomei','Kurama'], ['Gamakichi','Pakkun'], ['Gamakichi','Akamaru'], ['Fukasaku','Pakkun'], ['Fukasaku','Chiyo'], ['Shima','Chiyo'], ['Shima','Pakkun'], ['Katsuyu','Gamabunta'], ['Katsuyu','Shukaku'],
    ['Manda','Gyuki'], ['Manda','Jubi'], ['Hamura','Hashirama'], ['Hamura','Indra'], ['Zetsu noir','Obito'], ['Zetsu noir','Danzo'], ['Zetsu blanc','Yamato'], ['Zetsu blanc','Sai'], ['Troisième Kazekage','Minato'], ['Troisième Kazekage','Madara'], ['Gengetsu','Kisame'], ['Gengetsu','Hanzo'],
    ['Troisième Raikage','Gaï'], ['Troisième Raikage','Hashirama'], ['Kinkaku','Hidan'], ['Kinkaku','Killer Bee'], ['Ginkaku','Hidan'], ['Ginkaku','Zabuza'], ['Karura','Kushina'], ['Karura','Mikoto'], ['Juzo','Kisame'], ['Juzo','Hidan'], ['Hizashi','Fugaku'], ['Hizashi','Shikaku'],
    ['Enma','Kurama'], ['Enma','Pakkun'], ['Ayame','Shizune'], ['Ayame','Tenten'], ['Koharu','Chiyo'], ['Koharu','Ônoki'],
  ],
  'My Hero Academia': [['Deku','Bakugo'], ['All Might','Endeavor'], ['Todoroki','Dabi'], ['Ochaco','Tsuyu'], ['Shigaraki','All For One'], ['Aizawa','Present Mic'], ['Kirishima','Kaminari'], ['Iida','Momo'], ['Hawks','Mirko'], ['Toga','Twice'], ['Tokoyami','Shoji'], ['Mineta','Kaminari'], ['Mirio','Tamaki'], ['Overhaul','Stain'], ['Eri','Kota'], ['Nighteye','Gran Torino'], ['Shinso','Monoma'], ['Jiro','Hagakure'], ['Best Jeanist','Edgeshot'], ['Kurogiri','Compress'], ['Gentle','La Brava'], ['Nejire','Mirio'], ['Lady Nagant','Hawks'], ['Mei Hatsume','Momo'], ['Ojiro','Sato'], ['Spinner','Twice']],
  'Dragon Ball Z': [['Goku','Vegeta'], ['Gohan','Trunks'], ['Goten','Trunks enfant'], ['Freezer','Cell'], ['Piccolo','Dendé'], ['Krilin','Yamcha'], ['Boo','Babidi'], ['Bulma','Chichi'], ['Gogeta','Vegeto'], ['Tortue Géniale','Kaïo'], ['Raditz','Nappa'], ['Broly','Jiren'], ['C-17','C-18'], ['Videl','Bulma'], ['Tenshinhan','Chaozu'], ['Zarbon','Dodoria'], ['Ginyu','Recoome'], ['Beerus','Whis'], ['Bardock','Raditz'], ['Cooler','Freezer'], ['C-16','C-19'], ['Kaïoshin','Kibito'], ['Mr. Satan','Videl'], ['Pan','Bra'], ['Hit','Jiren'], ['Zamasu','Black Goku'], ['Champa','Beerus']],
  'One Piece': [['Luffy','Ace'], ['Zoro','Sanji'], ['Nami','Robin'], ['Shanks','Barbe Blanche'], ['Usopp','Chopper'], ['Law','Kidd'], ['Franky','Brook'], ['Kaido','Big Mom'], ['Garp','Sengoku'], ['Mihawk','Crocodile'], ['Ace','Sabo'], ['Boa Hancock','Nami'], ['Jinbe','Arlong'], ['Doflamingo','Crocodile'], ['Barbe Noire','Kaido'], ['Akainu','Kizaru'], ['Vivi','Rebecca'], ['Rob Lucci','Kaku'], ['Smoker','Tashigi'], ['Aokiji','Fujitora'], ['Marco','Jozu'], ['Katakuri','Cracker'], ['Koby','Hermep'], ['Perona','Moria'], ['Carrot','Pekoms'], ['Bon Clay','Ivankov'], ['Rayleigh','Gol D. Roger'], ['Bepo','Chopper'], ['Buggy','Arlong']],
  'L’Attaque des Titans': [['Eren','Armin'], ['Mikasa','Annie'], ['Livaï','Erwin'], ['Reiner','Bertholdt'], ['Hansi','Moblit'], ['Jean','Connie'], ['Historia','Ymir'], ['Zeke','Grisha'], ['Sasha','Connie'], ['Porco','Pieck'], ['Gabi','Falco'], ['Kenny','Livaï'], ['Floch','Jean'], ['Erwin','Pixis'], ['Petra','Oruo'], ['Yelena','Onyankopon'], ['Magath','Willy Tybur'], ['Keith Shadis','Pixis'], ['Annie','Hitch']],
  'Demon Slayer': [['Tanjiro','Zenitsu'], ['Nezuko','Shinobu'], ['Rengoku','Tengen'], ['Inosuke','Genya'], ['Muzan','Kokushibo'], ['Giyu','Sanemi'], ['Mitsuri','Kanao'], ['Akaza','Doma'], ['Gyutaro','Daki'], ['Rui','Enmu'], ['Muichiro','Gyomei'], ['Obanai','Sanemi'], ['Tamayo','Yushiro'], ['Kanae','Shinobu'], ['Urokodaki','Kuwajima'], ['Sabito','Makomo'], ['Zenitsu','Kaigaku'], ['Hantengu','Gyokko'], ['Kokushibo','Yoriichi'], ['Aoi','Kanao']],
  'Jujutsu Kaisen': [['Itadori','Megumi'], ['Gojo','Geto'], ['Sukuna','Mahito'], ['Nobara','Maki'], ['Nanami','Todo'], ['Yuta','Inumaki'], ['Toji','Megumi'], ['Choso','Itadori'], ['Mei Mei','Ui Ui'], ['Jogo','Hanami'], ['Panda','Inumaki'], ['Yaga','Gakuganji'], ['Kenjaku','Geto'], ['Higuruma','Nanami'], ['Yuki','Gojo'], ['Mechamaru','Miwa'], ['Hakari','Kirara'], ['Uraume','Kenjaku'], ['Junpei','Itadori'], ['Ijichi','Nanami'], ['Naoya','Toji']],
  'Hunter x Hunter': [['Gon','Killua'], ['Kurapika','Leolio'], ['Hisoka','Illumi'], ['Chrollo','Hisoka'], ['Netero','Meruem'], ['Biscuit','Wing'], ['Kite','Ging'], ['Feitan','Phinks'], ['Machi','Shizuku'], ['Nobunaga','Uvogin'], ['Pitou','Youpi'], ['Komugi','Alluka'], ['Kalluto','Illumi'], ['Zeno','Silva'], ['Knuckle','Morel']],
  'Death Note': [['Light','L'], ['Misa','Takada'], ['Ryuk','Rem'], ['Near','Mello'], ['Soichiro Yagami','Watari'], ['Matsuda','Mogi'], ['Mikami','Higuchi'], ['Sayu','Misa'], ['Naomi Misora','Raye Penber'], ['Light','Mikami']],
  'Pokémon': [['Pikachu','Raichu'], ['Salamèche','Dracaufeu'], ['Bulbizarre','Florizarre'], ['Carapuce','Tortank'], ['Évoli','Mentali'], ['Ronflex','Rondoudou'], ['Mewtwo','Mew'], ['Psykokwak','Akwakwak'], ['Miaouss','Persian'], ['Lucario','Amphinobi'], ['Ectoplasma','Spectrum'], ['Magicarpe','Léviator'], ['Sacha','Pierre'], ['Ondine','Flora'], ['Jessie','James'], ['Roucool','Roucarnage'], ['Nidoking','Nidoqueen'], ['Lokhlass','Lamantine'], ['Dracolosse','Minidraco'], ['Rayquaza','Groudon'], ['Togepi','Pichu'], ['Évoli','Pyroli'], ['Électhor','Artikodin'], ['Ho-Oh','Lugia']],
  'Bleach': [['Ichigo','Renji'], ['Rukia','Orihime'], ['Uryu','Chad'], ['Byakuya','Toshiro'], ['Kenpachi','Ikkaku'], ['Aizen','Gin'], ['Urahara','Yoruichi'], ['Grimmjow','Ulquiorra'], ['Yamamoto','Unohana'], ['Shunsui','Ukitake'], ['Isshin','Ryuken'], ['Yhwach','Aizen'], ['Rangiku','Momo Hinamori'], ['Mayuri','Urahara']],
  'One Punch Man': [['Saitama','Genos'], ['Tatsumaki','Fubuki'], ['King','Saitama'], ['Garou','Bang'], ['Mumen Rider','King'], ['Bang','Bomb'], ['Boros','Orochi'], ['Metal Bat','Atomic Samurai'], ['Puri-Puri Prisoner','Mumen Rider'], ['Drive Knight','Metal Knight'], ['Zombieman','Superalloy Darkshine'], ['Sonic','Genos']],
  'Chainsaw Man': [['Denji','Aki'], ['Power','Makima'], ['Kobeni','Himeno'], ['Reze','Makima'], ['Kishibe','Aki'], ['Angel','Aki'], ['Asa','Yoru'], ['Power','Kobeni'], ['Pochita','Denji']],
  'Spy x Family': [['Loid','Yor'], ['Anya','Becky'], ['Damian','Anya'], ['Yuri','Loid'], ['Fiona','Yor'], ['Henderson','Sylvia'], ['Bond','Anya']],
  'Fullmetal Alchemist': [['Edward','Alphonse'], ['Roy Mustang','Riza Hawkeye'], ['Envy','Lust'], ['Gluttony','Greed'], ['Scar','King Bradley'], ['Hughes','Roy Mustang'], ['Winry','Izumi'], ['Ling','Lan Fan'], ['Hohenheim','Edward'], ['Olivier Armstrong','Alex Armstrong']],
  'Haikyu!!': [['Shoyo Hinata','Kageyama'], ['Daichi','Sugawara'], ['Tsukishima','Yamaguchi'], ['Nishinoya','Tanaka'], ['Asahi','Daichi'], ['Oikawa','Iwaizumi'], ['Kenma','Kuroo'], ['Bokuto','Akaashi'], ['Ushijima','Tendo'], ['Kiyoko','Yachi'], ['Atsumu','Osamu']],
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
// descriptif affiché sous le nom du personnage (facultatif)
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
};
const animeOf = name => Object.keys(ANIME_PAIRS).find(a => ANIME_PAIRS[a].some(p => p.includes(name)));
const initials = n => n.split(/[\s-]+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- quiz : 10 questions par anime ----------
const QUIZ = {
  'Naruto': [
    ['Quel démon à queues est scellé dans Naruto ?', ['Kyûbi, le renard à neuf queues', 'Shukaku', 'Hachibi', 'Matatabi']],
    ['De quel village vient Naruto ?', ['Konoha', 'Suna', 'Kiri', 'Kumo']],
    ['Qui est le sensei de l’équipe 7 ?', ['Kakashi', 'Jiraiya', 'Iruka', 'Gaï']],
    ['À quel clan appartient Sasuke ?', ['Uchiha', 'Hyûga', 'Senju', 'Uzumaki']],
    ['Quel est le plat préféré de Naruto ?', ['Les ramens', 'Les sushis', 'Les onigiri', 'Les dango']],
    ['Comment s’appelle le grand frère de Sasuke ?', ['Itachi', 'Madara', 'Obito', 'Shisui']],
    ['Quelle technique en sphère Jiraiya enseigne-t-il à Naruto ?', ['Le Rasengan', 'Le Chidori', 'L’Amaterasu', 'Le Kamui']],
    ['Qui est l’hôte de Shukaku, devenu Kazekage ?', ['Gaara', 'Kankuro', 'Temari', 'Baki']],
    ['Quelle organisation porte des manteaux à nuages rouges ?', ['L’Akatsuki', 'La Racine', 'L’ANBU', 'Le clan Uchiha']],
    ['Qui est le père de Naruto ?', ['Minato Namikaze', 'Hiruzen Sarutobi', 'Jiraiya', 'Hashirama Senju']],
    ['Quel est le nom de famille de Naruto ?', ['Uzumaki','Uchiha','Hyûga','Namikaze']],
    ['Quel est le rêve de Naruto ?', ['Devenir Hokage','Devenir Kazekage','Battre Itachi','Quitter Konoha']],
    ['Quelle technique permet à Naruto de créer des copies de lui-même ?', ['Le multi-clonage','La métamorphose','La permutation','Le Sharingan']],
    ['Qui devient la Cinquième Hokage ?', ['Tsunade','Kurenai','Shizune','Sakura']],
    ['Quel œil spécial possède le clan Hyûga ?', ['Le Byakugan','Le Sharingan','Le Rinnegan','Le Mangekyô']],
    ['Quel crapaud géant Jiraiya et Naruto invoquent-ils ?', ['Gamabunta','Manda','Katsuyu','Enma']],
    ['Quel ninja cache toujours le bas de son visage sous un masque ?', ['Kakashi','Gaï','Asuma','Iruka']],
    ['Qui tue Jiraiya ?', ['Pain','Itachi','Orochimaru','Madara']],
    ['Quelle technique Kakashi enseigne-t-il à Sasuke ?', ['Le Chidori','Le Rasengan','Le Kamui','Le Rasenshuriken']],
    ['Qui est le fils de Naruto ?', ['Boruto','Shikadai','Mitsuki','Inojin']],
    ['Quel ninja en combinaison verte ne parle que de « la fougue de la jeunesse » ?', ['Gaï Maito','Kakashi','Yamato','Asuma']],
    ['Avec quel clan les Senju ont-ils fondé Konoha ?', ['Les Uchiha','Les Hyûga','Les Nara','Les Aburame']],
    ['Qui a scellé le Kyûbi dans Naruto à sa naissance ?', ['Son père, Minato','Hiruzen','Jiraiya','Tsunade']],
    ['Quel ninja paresseux trouve tout « galère » ?', ['Shikamaru','Choji','Kiba','Shino']],
  ],
  'My Hero Academia': [
    ['Qui est le héros n°1 au début de la série ?', ['All Might', 'Endeavor', 'Hawks', 'Best Jeanist']],
    ['Quel est le vrai nom de Deku ?', ['Izuku Midoriya', 'Katsuki Bakugo', 'Shoto Todoroki', 'Tenya Iida']],
    ['Quel Alter All Might transmet-il à Deku ?', ['One For All', 'All For One', 'Explosion', 'Zero Gravity']],
    ['Dans quel lycée de héros étudie Deku ?', ['Yuei (U.A.)', 'Shiketsu', 'Ketsubutsu', 'Isamu']],
    ['Quel est l’Alter de Bakugo ?', ['Il crée des explosions', 'Il contrôle la glace', 'Il devient dur comme la pierre', 'Il annule les Alters']],
    ['Que peut faire Shoto Todoroki ?', ['Créer de la glace et des flammes', 'Voler', 'Se rendre invisible', 'Lire dans les pensées']],
    ['Qui est le père de Shoto Todoroki ?', ['Endeavor', 'All Might', 'Aizawa', 'Dabi']],
    ['Qui dirige l’Alliance des super-vilains ?', ['Tomura Shigaraki', 'Dabi', 'Himiko Toga', 'Stain']],
    ['Dans quelle classe est Deku ?', ['La 1-A', 'La 1-B', 'La 2-A', 'La 3-A']],
    ['Que fait l’Alter d’Ochaco ?', ['Il annule la gravité de ce qu’elle touche', 'Il crée des champs de force', 'Il soigne les blessures', 'Il projette de l’acide']],
    ['Qui est le professeur principal de la 1-A ?', ['Shota Aizawa','All Might','Present Mic','Midnight']],
    ['Comment Deku surnomme-t-il Bakugo ?', ['Kacchan','Katsu','Baku','Kiki']],
    ['Quelle élève a l’Alter Grenouille ?', ['Tsuyu Asui','Ochaco Uraraka','Momo Yaoyorozu','Kyoka Jiro']],
    ['Que peut faire Momo Yaoyorozu ?', ['Créer des objets à partir de son corps','Se dédoubler','Voler','Créer de la glace']],
    ['Qui devient le héros n°1 quand All Might prend sa retraite ?', ['Endeavor','Hawks','Best Jeanist','Mirko']],
    ['Comment surnomme-t-on Stain ?', ['Le Tueur de héros','Le Symbole de la paix','Le Roi des démons','Le Vilain n°1']],
    ['Quel est l’Alter d’Eijiro Kirishima ?', ['Durcissement','Électricité','Invisibilité','Queue']],
    ['Quelle phrase All Might lance-t-il en arrivant ?', ['« Je suis là ! »','« Je reviendrai ! »','« À l’attaque ! »','« Rien ne m’arrête ! »']],
    ['Quelle est la devise du lycée Yuei ?', ['Plus Ultra','Never Give Up','Hero Forever','Go Hero']],
    ['Qui est en réalité Dabi ?', ['Le fils aîné d’Endeavor','Le frère de Deku','Le fils d’All Might','Le père de Shigaraki']],
    ['Quel est l’Alter de Himiko Toga ?', ['Prendre l’apparence de quelqu’un en buvant son sang','Créer des copies','Manipuler les ombres','Voler']],
    ['Quelle élève de la 1-A est invisible ?', ['Toru Hagakure','Kyoka Jiro','Mina Ashido','Tsuyu Asui']],
    ['Quel Alter permet à Denki Kaminari de se battre ?', ['L’électricité','Le feu','Le son','La gravité']],
    ['Qui est le principal ennemi d’All Might ?', ['All For One','Stain','Overhaul','Dabi']],
  ],
  'Dragon Ball Z': [
    ['Quel est le nom saiyen de Goku ?', ['Kakarot', 'Raditz', 'Bardock', 'Tarble']],
    ['Qui est le prince des Saiyens ?', ['Vegeta', 'Nappa', 'Broly', 'Raditz']],
    ['Combien y a-t-il de Dragon Balls sur Terre ?', ['7', '5', '6', '9']],
    ['Comment s’appelle le dragon des Dragon Balls terrestres ?', ['Shenron', 'Polunga', 'Porunga d’or', 'Ryujin']],
    ['Comment s’appelle le fils aîné de Goku ?', ['Gohan', 'Goten', 'Trunks', 'Pan']],
    ['Quelle est l’attaque signature de Goku ?', ['Le Kamehameha', 'Le Final Flash', 'Le Makankosappo', 'Le Kienzan']],
    ['Quelle planète Freezer a-t-il détruite ?', ['La planète Vegeta', 'Namek', 'La Terre', 'Yardrat']],
    ['Comment s’appelle la fusion de Goku et Vegeta par la danse ?', ['Gogeta', 'Vegeto', 'Gotenks', 'Kefla']],
    ['Qui est le meilleur ami de Goku depuis l’enfance ?', ['Krilin', 'Yamcha', 'Tenshinhan', 'Piccolo']],
    ['Quel Namek, d’abord ennemi, devient l’allié de Goku ?', ['Piccolo', 'Dendé', 'Nail', 'Kami']],
    ['Comment s’appelle la femme de Goku ?', ['Chichi','Bulma','Videl','Lunch']],
    ['Qui a inventé le radar à Dragon Balls ?', ['Bulma','Dr Gero','Krilin','Tortue Géniale']],
    ['Qui enseigne le Kamehameha à Goku ?', ['Tortue Géniale','Kaïo','Piccolo','Karin']],
    ['Comment s’appelle le nuage magique de Goku ?', ['Kinto-un','Shenron','Karin','Porunga']],
    ['Qui achève Cell ?', ['Gohan','Goku','Vegeta','Trunks']],
    ['Quel est le nom de la transformation aux cheveux dorés ?', ['Super Saiyen','Oozaru','Kaioken','Ultra Instinct']],
    ['Qui sont les parents de Trunks ?', ['Vegeta et Bulma','Goku et Chichi','Krilin et C-18','Gohan et Videl']],
    ['Quelle attaque Goku forme-t-il avec l’énergie de tous ?', ['Le Genki Dama','Le Kamehameha','Le Final Flash','Le Kienzan']],
    ['Où Goku apprend-il la téléportation ?', ['Sur la planète Yardrat','Sur Namek','Chez Kaïo','Au palais de Dieu']],
    ['Comment s’appelle la fusion de Goten et Trunks ?', ['Gotenks','Vegeto','Gogeta','Trunten']],
    ['Quel androïde épouse Krilin ?', ['C-18','C-17','C-16','C-19']],
    ['Quel monstre rose est réveillé par Babidi ?', ['Boo','Cell','Dabra','Janemba']],
    ['De quelle planète vient Piccolo ?', ['Namek','Vegeta','Yardrat','Kaïo']],
    ['Qui est le dieu de la destruction de l’univers 7 ?', ['Beerus','Whis','Champa','Zeno']],
  ],
  'One Piece': [
    ['Quel fruit du démon Luffy a-t-il mangé ?', ['Le fruit du Gum-Gum (Gomu Gomu)', 'Le fruit de la Flamme', 'Le fruit des Ténèbres', 'Le fruit de l’Opé-Opé']],
    ['Quel est le rêve de Luffy ?', ['Devenir le Roi des pirates', 'Devenir amiral', 'Trouver All Blue', 'Devenir le meilleur bretteur']],
    ['Quel membre de l’équipage se bat avec trois sabres ?', ['Zoro', 'Sanji', 'Brook', 'Usopp']],
    ['Qui est le cuisinier de l’équipage ?', ['Sanji', 'Zoro', 'Franky', 'Jinbe']],
    ['Qui est la navigatrice de l’équipage ?', ['Nami', 'Robin', 'Vivi', 'Boa Hancock']],
    ['Quel membre de l’équipage est un renne médecin ?', ['Chopper', 'Brook', 'Usopp', 'Franky']],
    ['Comment s’appelle le frère de Luffy qui maîtrise le feu ?', ['Ace', 'Sabo', 'Dragon', 'Garp']],
    ['Qui a confié son chapeau de paille à Luffy ?', ['Shanks', 'Barbe Blanche', 'Gol D. Roger', 'Garp']],
    ['Comment s’appelle le premier navire de l’équipage ?', ['Le Vogue Merry', 'Le Thousand Sunny', 'Le Red Force', 'Le Moby Dick']],
    ['Comment s’appelle le trésor légendaire de Gol D. Roger ?', ['Le One Piece', 'L’Arche', 'Le Poneglyphe rouge', 'L’All Blue']],
    ['Qui est l’archéologue de l’équipage ?', ['Nico Robin','Nami','Vivi','Boa Hancock']],
    ['Qui est le charpentier cyborg de l’équipage ?', ['Franky','Usopp','Jinbe','Brook']],
    ['Quel membre de l’équipage est un squelette musicien ?', ['Brook','Franky','Chopper','Usopp']],
    ['Qui est le tireur d’élite de l’équipage ?', ['Usopp','Sanji','Zoro','Franky']],
    ['Comment s’appelle le second navire de l’équipage ?', ['Le Thousand Sunny','Le Vogue Merry','Le Moby Dick','Le Red Force']],
    ['Qui est le grand-père de Luffy ?', ['Garp','Dragon','Shanks','Rayleigh']],
    ['Qui est le père de Luffy ?', ['Monkey D. Dragon','Garp','Gol D. Roger','Shanks']],
    ['Quel est le rêve de Sanji ?', ['Trouver All Blue','Devenir le Roi des pirates','Dessiner la carte du monde','Devenir le meilleur bretteur']],
    ['Quel est le rêve de Nami ?', ['Dessiner la carte du monde','Trouver All Blue','Devenir reine','Retrouver Shanks']],
    ['Qui est le meilleur bretteur du monde ?', ['Dracule Mihawk','Shanks','Zoro','Kizaru']],
    ['Qui était le Roi des pirates avant Luffy ?', ['Gol D. Roger','Barbe Blanche','Shanks','Rayleigh']],
    ['Qui tue Ace à Marineford ?', ['Akainu','Kizaru','Aokiji','Barbe Noire']],
    ['Comment s’appelle l’éveil de Luffy révélé à Wano ?', ['Le Gear 5','Le Gear 2','Le Gear 3','Le Gear 4']],
    ['Comment appelle-t-on la force spirituelle que Luffy apprend à maîtriser ?', ['Le Haki','Le Nen','Le chakra','Le Ki']],
  ],
  'L’Attaque des Titans': [
    ['Qui est le personnage principal ?', ['Eren Jäger', 'Armin Arlelt', 'Livaï', 'Jean Kirschtein']],
    ['Quel est le mur le plus extérieur ?', ['Le mur Maria', 'Le mur Rose', 'Le mur Sina', 'Le mur Shiganshina']],
    ['Qui est considéré comme le soldat le plus fort de l’humanité ?', ['Livaï', 'Erwin', 'Mikasa', 'Reiner']],
    ['Qui est la sœur adoptive d’Eren ?', ['Mikasa', 'Annie', 'Historia', 'Sasha']],
    ['Qui commande le Bataillon d’exploration au début ?', ['Erwin Smith', 'Hansi Zoe', 'Keith Shadis', 'Dot Pixis']],
    ['Quel Titan Annie peut-elle devenir ?', ['Le Titan Féminin', 'Le Titan Cuirassé', 'Le Titan Colossal', 'Le Titan Bestial']],
    ['Quel Titan Reiner peut-il devenir ?', ['Le Titan Cuirassé', 'Le Titan Féminin', 'Le Titan Charrette', 'Le Titan Mâchoire']],
    ['Avec quoi les soldats se déplacent-ils dans les airs ?', ['L’équipement tridimensionnel', 'Des ailes mécaniques', 'Des chevaux volants', 'Des grappins à vapeur']],
    ['Quel Titan Armin hérite-t-il ?', ['Le Titan Colossal', 'Le Titan Assaillant', 'Le Titan Marteau d’armes', 'Le Titan Originel']],
    ['Comment s’appelle le village natal d’Eren, détruit au début ?', ['Shiganshina', 'Trost', 'Ragako', 'Stohess']],
    ['Comment s’appelle le père d’Eren ?', ['Grisha Jäger','Zeke Jäger','Erwin Smith','Keith Shadis']],
    ['Qui est le demi-frère d’Eren ?', ['Zeke','Reiner','Armin','Porco']],
    ['Quel Titan possède Bertholdt ?', ['Le Titan Colossal','Le Titan Cuirassé','Le Titan Bestial','Le Titan Mâchoire']],
    ['Quel Titan possède Zeke ?', ['Le Titan Bestial','Le Titan Colossal','Le Titan Charrette','Le Titan Assaillant']],
    ['Qui devient reine à l’intérieur des murs ?', ['Historia','Mikasa','Annie','Hansi']],
    ['Quelle recrue est célèbre pour avoir mangé une pomme de terre ?', ['Sasha','Connie','Mikasa','Annie']],
    ['De quel pays viennent Reiner, Annie et Bertholdt ?', ['Mahr (Marley)','Paradis','Hizuru','Shiganshina']],
    ['Comment s’appelle l’île où vivent Eren et ses amis ?', ['Paradis','Mahr','Hizuru','Liberio']],
    ['Comment s’appelle la marche des Titans colossaux déclenchée par Eren ?', ['Le Grand Terrassement','La Chute de Maria','La Reconquête','La Bataille de Trost']],
    ['Comment s’appelle la mère d’Eren ?', ['Carla','Dina','Kiyomi','Frieda']],
    ['Quel Titan Eren reçoit-il de son père en plus du Titan Originel ?', ['Le Titan Assaillant','Le Titan Bestial','Le Titan Colossal','Le Titan Mâchoire']],
    ['Quel est l’emblème du Bataillon d’exploration ?', ['Les ailes de la liberté','Une licorne','Des roses','Deux épées croisées']],
    ['Qui prend la tête du Bataillon d’exploration après Erwin ?', ['Hansi Zoe','Livaï','Jean','Armin']],
  ],
  'Demon Slayer': [
    ['Comment s’appelle la sœur de Tanjiro ?', ['Nezuko', 'Kanao', 'Shinobu', 'Mitsuri']],
    ['Dans quoi Tanjiro transporte-t-il Nezuko ?', ['Une boîte en bois sur son dos', 'Un panier', 'Un sac en tissu', 'Une charrette']],
    ['Quel souffle Tanjiro apprend-il en premier ?', ['Le souffle de l’eau', 'Le souffle de la flamme', 'Le souffle de la foudre', 'Le souffle de la bête']],
    ['Quel souffle utilise Zenitsu ?', ['Le souffle de la foudre', 'Le souffle du vent', 'Le souffle de l’eau', 'Le souffle de la brume']],
    ['Que porte Inosuke sur la tête ?', ['Une tête de sanglier', 'Un masque de renard', 'Un casque', 'Un chapeau de paille']],
    ['Qui est le tout premier démon ?', ['Muzan Kibutsuji', 'Akaza', 'Kokushibo', 'Rui']],
    ['Qui est le Pilier de la flamme ?', ['Kyojuro Rengoku', 'Giyu Tomioka', 'Tengen Uzui', 'Sanemi Shinazugawa']],
    ['Comment appelle-t-on les pourfendeurs les plus puissants ?', ['Les Piliers', 'Les Lunes', 'Les Kasugai', 'Les Kakushi']],
    ['Qui entraîne Tanjiro au début de l’histoire ?', ['Sakonji Urokodaki', 'Giyu Tomioka', 'Jigoro Kuwajima', 'Kyojuro Rengoku']],
    ['Quel souffle utilise Inosuke ?', ['Le souffle de la bête', 'Le souffle de la pierre', 'Le souffle de l’insecte', 'Le souffle du serpent']],
    ['Que porte Nezuko dans la bouche ?', ['Un morceau de bambou','Un masque','Une feuille','Une fleur']],
    ['Qui est le Pilier de l’eau ?', ['Giyu Tomioka','Kyojuro Rengoku','Muichiro Tokito','Obanai Iguro']],
    ['Qui est le Pilier de l’insecte ?', ['Shinobu Kocho','Mitsuri Kanroji','Kanao Tsuyuri','Aoi Kanzaki']],
    ['Qui est le Pilier du son ?', ['Tengen Uzui','Gyomei Himejima','Sanemi Shinazugawa','Giyu Tomioka']],
    ['Dans quel train Rengoku affronte-t-il Akaza ?', ['Le train de l’infini','Le train de la lune','Le train du soleil','Le train de Kyoto']],
    ['Quel démon tue Rengoku ?', ['Akaza','Enmu','Doma','Kokushibo']],
    ['Qu’est-ce qui tue les démons à coup sûr ?', ['La lumière du soleil','L’eau','Le feu','Le bruit']],
    ['Comment s’appelle le quartier des plaisirs où enquête Tengen ?', ['Yoshiwara','Asakusa','Kyoto','Edo']],
    ['Qui est la démone médecin alliée de Tanjiro ?', ['Tamayo','Daki','Nakime','Susamaru']],
    ['Comment s’appellent les sabres des pourfendeurs ?', ['Les sabres Nichirin','Les sabres Muramasa','Les lames de lune','Les sabres Raijin']],
    ['Dans quel état Zenitsu se bat-il le mieux ?', ['Endormi','En chantant','En pleurant','En colère']],
    ['Comment appelle-t-on les démons les plus puissants au service de Muzan ?', ['Les Lunes démoniaques','Les Piliers','Les Kakushi','Les Hashira']],
  ],
  'Jujutsu Kaisen': [
    ['Qui est le personnage principal ?', ['Yuji Itadori', 'Megumi Fushiguro', 'Satoru Gojo', 'Yuta Okkotsu']],
    ['Que mange Yuji pour devenir l’hôte de Sukuna ?', ['Un doigt de Sukuna', 'Un œil maudit', 'Un fruit maudit', 'Une dent de démon']],
    ['Qui est le professeur aux yeux bandés ?', ['Satoru Gojo', 'Kento Nanami', 'Masamichi Yaga', 'Suguru Geto']],
    ['Comment s’appelle l’école où étudie Yuji ?', ['L’école d’exorcisme de Tokyo', 'Yuei', 'L’académie Shiketsu', 'L’école de Kyoto']],
    ['Avec quoi Megumi combat-il ?', ['Des shikigamis en forme d’ombres', 'Un marteau et des clous', 'Une épée maudite', 'Ses poings uniquement']],
    ['Quelle arme utilise Nobara ?', ['Un marteau et des clous', 'Un arc', 'Une lance', 'Des shurikens']],
    ['Qui était le meilleur ami de Gojo devenu ennemi ?', ['Suguru Geto', 'Kento Nanami', 'Aoi Todo', 'Mahito']],
    ['Comment s’appelle le fléau qui modifie la forme des âmes ?', ['Mahito', 'Jogo', 'Hanami', 'Dagon']],
    ['Comment s’appelle l’extension du territoire de Gojo ?', ['Le Vide infini', 'Le Sanctuaire démoniaque', 'Le Jardin des ombres', 'Le Royaume fermé']],
    ['Quel exorciste adore demander « quel est ton type de fille » ?', ['Aoi Todo', 'Kento Nanami', 'Panda', 'Toge Inumaki']],
    ['Combien de doigts de Sukuna existe-t-il ?', ['20','10','12','8']],
    ['Quel élève ne parle qu’avec des ingrédients d’onigiri ?', ['Toge Inumaki','Panda','Maki','Yuta']],
    ['Quelle exorciste de la famille Zenin n’a presque pas d’énergie occulte ?', ['Maki Zenin','Mai Zenin','Nobara','Miwa']],
    ['Qui est le héros du film Jujutsu Kaisen 0 ?', ['Yuta Okkotsu','Yuji Itadori','Megumi Fushiguro','Satoru Gojo']],
    ['Comment s’appelle le fléau lié à Yuta ?', ['Rika','Mahito','Hanami','Jogo']],
    ['Qu’est-ce que Nanami refuse de faire au travail ?', ['Des heures supplémentaires','Se battre la nuit','Manger','Travailler en équipe']],
    ['Qui est le père de Megumi ?', ['Toji Fushiguro','Satoru Gojo','Kento Nanami','Naoya Zenin']],
    ['Pendant quel événement Gojo est-il scellé ?', ['L’incident de Shibuya','La Nuit des cent démons','Le tournoi d’échange avec Kyoto','Le jeu d’extermination']],
    ['Comment appelle-t-on les êtres nés des émotions négatives des humains ?', ['Les fléaux','Les démons','Les Hollows','Les Titans']],
    ['Quel est le surnom de Sukuna ?', ['Le roi des fléaux','Le dieu du feu','Le démon blanc','Le seigneur des ombres']],
    ['Quelle élève de Tokyo vient de la campagne et le revendique ?', ['Nobara Kugisaki','Maki Zenin','Miwa Kasumi','Mai Zenin']],
    ['Quel est le nom de l’école rivale de celle de Tokyo ?', ['L’école de Kyoto','L’école d’Osaka','L’école de Sendai','Yuei']],
  ],
  'Hunter x Hunter': [
    ['Quel examen Gon passe-t-il au début de l’histoire ?', ['L’examen de Hunter','L’examen chûnin','L’examen d’entrée à Yuei','L’examen de Nen']],
    ['Pourquoi Gon veut-il devenir Hunter ?', ['Pour retrouver son père, Ging','Pour venger sa mère','Pour devenir riche','Pour battre Hisoka']],
    ['De quelle famille d’assassins vient Killua ?', ['Les Zoldik','Les Kurta','Les Freecss','Les Lucifer']],
    ['De quel clan massacré Kurapika est-il le survivant ?', ['Les Kurta','Les Zoldik','Les Uchiha','Les Freecss']],
    ['Comment s’appelle la maîtrise de l’aura dans Hunter x Hunter ?', ['Le Nen','Le Haki','Le chakra','Le Ki']],
    ['Comment s’appelle le groupe de voleurs dirigé par Chrollo ?', ['La Brigade fantôme','L’Akatsuki','L’Espada','La Team Rocket']],
    ['Quel élément Killua utilise-t-il avec son Nen ?', ['L’électricité','Le feu','La glace','Le vent']],
    ['Quel métier Leolio veut-il exercer ?', ['Médecin','Avocat','Professeur','Chasseur de primes']],
    ['Quel magicien adore les combats et les cartes à jouer ?', ['Hisoka','Illumi','Chrollo','Feitan']],
    ['Comment s’appelle le roi des fourmis-chimères ?', ['Meruem','Pitou','Youpi','Pufu']],
    ['Qui préside l’Association des Hunters au début ?', ['Isaac Netero','Ging Freecss','Pariston Hill','Cheadle Yorkshire']],
    ['Dans quelle tour Gon et Killua s’entraînent-ils en combattant ?', ['La Tour céleste','La Tour de Babel','La Tour de Trick','La Tour du Dragon']],
  ],
  'Death Note': [
    ['Qu’arrive-t-il à quelqu’un dont le nom est écrit dans le Death Note ?', ['Il meurt','Il perd la mémoire','Il obéit','Il disparaît']],
    ['Quel dieu de la mort laisse tomber son cahier sur Terre ?', ['Ryuk','Rem','Sidoh','Gelus']],
    ['Quel fruit Ryuk adore-t-il ?', ['Les pommes','Les fraises','Les bananes','Le raisin']],
    ['Qui est le premier Kira ?', ['Light Yagami','Misa Amane','Kiyomi Takada','Teru Mikami']],
    ['Quel est le métier du père de Light ?', ['Policier','Avocat','Médecin','Professeur']],
    ['Que mange L en permanence ?', ['Des sucreries','Des ramens','Des légumes','Des sushis']],
    ['Combien de temps après l’écriture du nom la victime meurt-elle, par défaut ?', ['40 secondes','10 secondes','1 minute','1 heure']],
    ['Qui succède à L après sa mort ?', ['Near et Mello','Watari','Matsuda','Misa']],
    ['Quelle mannequin devient le second Kira ?', ['Misa Amane','Kiyomi Takada','Naomi Misora','Sayu Yagami']],
    ['Quel dieu de la mort accompagne Misa ?', ['Rem','Ryuk','Sidoh','Gelus']],
    ['Sous quel nom L se présente-t-il à Light à l’université ?', ['Hideki Ryuga','Near','Watari','Ryuzaki Mello']],
    ['Que permet le pacte des yeux de dieu de la mort ?', ['Voir le nom et la durée de vie des gens','Lire dans les pensées','Voir à travers les murs','Devenir invisible']],
  ],
  'Pokémon': [
    ['Quel est le premier Pokémon de Sacha ?', ['Pikachu','Salamèche','Carapuce','Évoli']],
    ['De quelle ville vient Sacha ?', ['Bourg Palette','Jadielle','Azuria','Carmin-sur-Mer']],
    ['Quel professeur donne Pikachu à Sacha ?', ['Le professeur Chen','Le professeur Orme','Le professeur Sorbier','Le professeur Platane']],
    ['De quel type est Pikachu ?', ['Électrik','Feu','Normal','Psy']],
    ['En quoi Salamèche évolue-t-il en premier ?', ['Reptincel','Dracaufeu','Tortank','Herbizarre']],
    ['Comment s’appelle l’équipe de Jessie et James ?', ['La Team Rocket','La Team Magma','La Team Aqua','La Team Galaxie']],
    ['Quel Pokémon parle et accompagne Jessie et James ?', ['Miaouss','Psykokwak','Ronflex','Rattata']],
    ['Avec quoi capture-t-on un Pokémon ?', ['Une Poké Ball','Un Pokédex','Une Pierre Foudre','Un badge']],
    ['Quel Pokémon a été créé à partir de l’ADN de Mew ?', ['Mewtwo','Lugia','Rayquaza','Celebi']],
    ['Quel Pokémon endort tout le monde en chantant ?', ['Rondoudou','Ronflex','Togepi','Psykokwak']],
    ['Combien de Pokémon compte la toute première génération ?', ['151','100','150','251']],
    ['Quel est le rêve de Sacha ?', ['Devenir Maître Pokémon','Devenir professeur','Devenir éleveur','Devenir infirmier']],
    ['Quel type est super efficace contre le type Eau ?', ['Plante','Feu','Roche','Sol']],
    ['Où soigne-t-on ses Pokémon ?', ['Au Centre Pokémon','À l’arène','Au Pokémart','À la Ligue']],
  ],
  'Bleach': [
    ['Que devient Ichigo au début de la série ?', ['Un shinigami remplaçant','Un exorciste','Un Hollow','Un Quincy']],
    ['Qui donne ses pouvoirs à Ichigo ?', ['Rukia Kuchiki','Orihime Inoue','Kisuke Urahara','Yoruichi']],
    ['Comment s’appellent les âmes corrompues qui dévorent les humains ?', ['Les Hollows','Les fléaux','Les démons','Les Titans']],
    ['Comment s’appelle le sabre d’Ichigo ?', ['Zangetsu','Senbonzakura','Hyôrinmaru','Zabimaru']],
    ['Comment s’appelle le sabre de Byakuya ?', ['Senbonzakura','Zangetsu','Hyôrinmaru','Kyôka Suigetsu']],
    ['Quel capitaine trahit la Soul Society ?', ['Sosuke Aizen','Kenpachi Zaraki','Byakuya Kuchiki','Toshiro Hitsugaya']],
    ['Comment s’appelle la libération ultime d’un sabre de shinigami ?', ['Le Bankai','Le Shikai','La Resurrección','Le Cero']],
    ['Quelle est l’attaque signature d’Ichigo ?', ['Getsuga Tenshô','Kamehameha','Rasengan','Cero']],
    ['À quel peuple appartient Uryu Ishida ?', ['Les Quincy','Les shinigamis','Les Arrancars','Les Vizards']],
    ['Quel capitaine de la 11e division ne vit que pour le combat ?', ['Kenpachi Zaraki','Byakuya Kuchiki','Toshiro Hitsugaya','Shunsui Kyoraku']],
    ['Quel jeune capitaine possède un sabre de glace ?', ['Toshiro Hitsugaya','Renji Abarai','Ikkaku Madarame','Jushiro Ukitake']],
    ['Comment s’appelle le monde des shinigamis ?', ['La Soul Society','Le Hueco Mundo','Le Dangai','L’Enfer']],
  ],
  'One Punch Man': [
    ['Comment Saitama bat-il ses ennemis ?', ['D’un seul coup de poing','Avec un sabre','Avec la magie','Avec des robots']],
    ['Quel effet son entraînement a-t-il eu sur Saitama ?', ['Il est devenu chauve','Il a perdu la vue','Il ne dort plus','Il a grandi']],
    ['Comment s’appelle le disciple cyborg de Saitama ?', ['Genos','Sonic','King','Bang']],
    ['En quoi consiste l’entraînement de Saitama ?', ['100 pompes, 100 abdos, 100 squats et 10 km de course','1 000 pompes par jour','Méditer sous une cascade','Combattre un monstre par jour']],
    ['Quelle héroïne de classe S est une puissante télékinésiste ?', ['Tatsumaki','Fubuki','Psykos','Lady Nagant']],
    ['Quel est le nom de héros de Bang ?', ['Silver Fang','Metal Bat','Atomic Samurai','Flashy Flash']],
    ['Quel héros passe pour « l’homme le plus fort du monde » sans aucun pouvoir ?', ['King','Saitama','Mumen Rider','Genos']],
    ['Quel héros se déplace toujours à vélo ?', ['Mumen Rider','King','Genos','Bang']],
    ['Qui se fait appeler le « chasseur de héros » ?', ['Garou','Boros','Sonic','Orochi']],
    ['Quel extraterrestre Saitama affronte-t-il sur son vaisseau ?', ['Boros','Garou','Orochi','Carnage Kabuto']],
    ['Dans quelle classe Saitama commence-t-il à l’Association des héros ?', ['Classe C','Classe S','Classe A','Classe B']],
    ['Qui est Sonic ?', ['Un ninja qui se croit le rival de Saitama','Le frère de Genos','Un héros de classe S','Un robot']],
  ],
  'Chainsaw Man': [
    ['Quel démon fusionne avec Denji ?', ['Pochita','Power','Makima','Kobeni']],
    ['Quel animal ressemble Pochita ?', ['Un chien','Un chat','Un renard','Un requin']],
    ['Quel rêve simple Denji a-t-il au début ?', ['Manger du pain avec de la confiture','Devenir riche','Devenir roi','Tuer tous les démons']],
    ['Pour qui Denji travaille-t-il ?', ['La Sécurité publique','Les yakuzas','La Brigade fantôme','L’armée']],
    ['Quel démon est Power ?', ['La démone du sang','La démone du feu','La démone des ténèbres','La démone du contrôle']],
    ['Qui est en réalité la démone de la domination ?', ['Makima','Power','Reze','Himeno']],
    ['Quel démon Aki invoque-t-il au début ?', ['Le démon renard','Le démon de la bombe','Le démon du sang','Le démon de l’ange']],
    ['Quelle démone est Reze ?', ['La démone de la bombe','La démone du sang','La démone de l’ange','La démone de la domination']],
    ['Que tire Denji pour se transformer ?', ['Une ficelle sur sa poitrine','Une goupille','Un levier','Son oreille']],
    ['Quelle collègue de Denji est extrêmement peureuse ?', ['Kobeni','Himeno','Power','Makima']],
  ],
  'Spy x Family': [
    ['Quel est le nom de code de Loid Forger ?', ['Twilight','Nightfall','Daybreak','Strix']],
    ['Quel est le métier secret de Yor ?', ['Tueuse à gages','Espionne','Policière','Médecin']],
    ['Quel pouvoir secret possède Anya ?', ['Elle lit dans les pensées','Elle voit le futur','Elle vole','Elle devient invisible']],
    ['Quel métier Loid exerce-t-il comme couverture ?', ['Psychiatre','Professeur','Policier','Avocat']],
    ['Que peut voir le chien Bond ?', ['Le futur','Les pensées','Les fantômes','Les mensonges']],
    ['Quel est l’aliment préféré d’Anya ?', ['Les cacahuètes','Les fraises','Le chocolat','Les ramens']],
    ['Dans quelle école prestigieuse Anya est-elle inscrite ?', ['Eden','Yuei','Shiketsu','Konoha']],
    ['Qui est le petit frère de Yor ?', ['Yuri','Damian','Franky','Henderson']],
    ['De quel élève Anya doit-elle se rapprocher pour la mission ?', ['Damian Desmond','Becky Blackbell','Ewen Egeburg','Emile Elman']],
    ['Comment s’appelle la mission de Loid ?', ['Opération Strix','Opération Twilight','Opération Eden','Opération Forger']],
  ],
  'Fullmetal Alchemist': [
    ['Qu’ont perdu les frères Elric en voulant ressusciter leur mère ?', ['Ed une jambe, Al tout son corps','Leur mémoire','Leurs pouvoirs','Leur voix']],
    ['À quoi l’âme d’Alphonse est-elle liée ?', ['Une armure','Une épée','Une poupée','Un livre']],
    ['Quel est le surnom d’Edward ?', ['L’Alchimiste d’acier','L’Alchimiste de flamme','L’Alchimiste écarlate','L’Alchimiste de cristal']],
    ['Quel est le surnom de Roy Mustang ?', ['L’Alchimiste de flamme','L’Alchimiste d’acier','L’Alchimiste de fer','L’Alchimiste du tonnerre']],
    ['Quelle loi est à la base de l’alchimie ?', ['L’échange équivalent','La loi du plus fort','Le sacrifice de l’âme','La loi des trois cercles']],
    ['Comment s’appellent les créatures nommées d’après les péchés capitaux ?', ['Les Homonculus','Les chimères','Les Titans','Les Hollows']],
    ['Que cherchent les frères Elric ?', ['La pierre philosophale','Le One Piece','Les Dragon Balls','Le Death Note']],
    ['Qui est l’amie d’enfance mécanicienne des frères ?', ['Winry Rockbell','Riza Hawkeye','Izumi Curtis','Lan Fan']],
    ['Quel Homonculus se cache derrière King Bradley ?', ['Wrath','Pride','Greed','Envy']],
    ['Qui est le père des frères Elric ?', ['Van Hohenheim','Roy Mustang','Maes Hughes','Alex Armstrong']],
    ['Qui a appris l’alchimie aux deux frères ?', ['Izumi Curtis','Roy Mustang','Tim Marcoh','Pinako Rockbell']],
    ['Quel Homonculus peut prendre l’apparence de n’importe qui ?', ['Envy','Lust','Gluttony','Sloth']],
  ],
  'Haikyu!!': [
    ['Quel sport pratique-t-on dans Haikyu!! ?', ['Le volley-ball','Le basket','Le football','Le handball']],
    ['Dans quel lycée jouent Hinata et Kageyama ?', ['Karasuno','Aoba Johsai','Nekoma','Shiratorizawa']],
    ['Quel surnom donnait-on à Kageyama au collège ?', ['Le Roi du terrain','Le Petit Géant','Le Monstre','Le Corbeau']],
    ['À quel poste joue Kageyama ?', ['Passeur','Libéro','Central','Réceptionneur-attaquant']],
    ['À quel poste joue Nishinoya ?', ['Libéro','Passeur','Central','Pointu']],
    ['Quel joueur a donné envie à Hinata de jouer au volley ?', ['Le Petit Géant','Oikawa','Ushijima','Bokuto']],
    ['Quel lycée rival de Karasuno a pour emblème le chat ?', ['Nekoma','Fukurodani','Inarizaki','Date Tech']],
    ['Qui est le capitaine de Karasuno ?', ['Daichi Sawamura','Koshi Sugawara','Asahi Azumane','Ryunosuke Tanaka']],
    ['Quel passeur d’Aoba Johsai est le grand rival de Kageyama ?', ['Toru Oikawa','Kenma Kozume','Atsumu Miya','Keiji Akaashi']],
    ['Quel animal représente Karasuno ?', ['Le corbeau','Le chat','Le hibou','L’aigle']],
    ['Quel joueur de Nekoma est passionné de jeux vidéo ?', ['Kenma Kozume','Tetsuro Kuroo','Lev Haiba','Morisuke Yaku']],
    ['Quel est le gros point faible de Hinata au début ?', ['Sa petite taille','Sa vitesse','Son saut','Son endurance']],
  ],
};

// ---------- sous-onglets ----------
const root = $('mod-anime');
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
function sub(name) {
  root.dataset.sub = name;
  root.querySelectorAll('.an-sub').forEach(b => b.classList.toggle('on', b.dataset.sub === name));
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
  hero: `<div class="mw-hero an-hero"><h2 class="mw-title">Under<span>cover</span></h2><p class="mw-lead">Tout le monde a le même personnage d’anime… sauf l’intrus, qui en a un proche.</p></div>`,
  picture: w => {
    if (w === null) return '<img class="mw-pic" src="img/role-white.svg" alt="">';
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
const total = Object.values(QUIZ).reduce((t, l) => t + l.length, 0);
// quiz en cours, gardé si le téléphone recharge la page (verrouillage long, Safari quitté)
const keepQuiz = () => store.set('anime_quiz', Q && Object.assign({ at: Date.now() }, Q));
function quizHome() {
  Q = null; keepQuiz();
  const b = best();
  const tile = (a, ac, sub) => `
    <button class="an-tile${a === MIX ? ' an-tile-mix' : ''}" data-anime="${esc(a)}" style="--ac:${ac};--fs:${a.length > 16 ? .78 : a.length > 12 ? .86 : .98}rem">
      <span class="an-tile-n">${esc(a.replace(/’/g, 'ʼ'))}</span>
      <span class="an-tile-s">${b[a] != null ? 'Record : ' + b[a] + ' / ' + PER_GAME : sub}</span>
    </button>`;
  QV.innerHTML = `<div class="an-grid">${tile(MIX, MIX_COLOR, 'Tous les animes, ' + total + ' questions')}${Object.keys(QUIZ).map(a => tile(a, COLORS[a], QUIZ[a].length + ' q.')).join('')}</div>`;
}
// 10 questions par partie, en priorité celles qu'on n'a pas vues depuis longtemps
function start(anime) {
  const pool = anime === MIX ? Object.keys(QUIZ).flatMap(a => QUIZ[a].map(x => [x, a])) : QUIZ[anime].map(x => [x, anime]);
  const seen = store.get('anime_seen', {});
  const picked = shuffle(pool).sort((x, y) => (seen[x[0][0]] || 0) - (seen[y[0][0]] || 0)).slice(0, PER_GAME);
  const now = Date.now(); picked.forEach(x => seen[x[0][0]] = now); store.set('anime_seen', seen);
  Q = { anime, qs: shuffle(picked).map(([[q, opts], a]) => ({ q, a, good: opts[0], opts: shuffle(opts) })), i: 0, score: 0, picked: null };
  question();
}
function question() {
  const it = Q.qs[Q.i], ac = COLORS[it.a];
  keepQuiz();
  QV.innerHTML = `<div class="an-q" style="--ac:${ac}">
    <div class="an-top"><button class="an-x" data-q="quit" aria-label="Quitter">×</button><div class="an-bar"><i style="width:${Q.i / Q.qs.length * 100}%"></i></div><span>${Q.i + 1}/${Q.qs.length}</span></div>
    <p class="an-k">${esc(it.a)}</p>
    <h3 class="an-question">${esc(it.q)}</h3>
    <div class="an-opts">${it.opts.map((o, k) => `<button class="an-opt" data-q="pick" data-k="${k}">${esc(o)}</button>`).join('')}</div>
    <button class="an-next" data-q="next" hidden>${Q.i + 1 < Q.qs.length ? 'Question suivante' : 'Voir mon score'}</button></div>`;
}
function pick(k) {
  if (Q.picked !== null) return;
  const it = Q.qs[Q.i]; Q.picked = k;
  const ok = it.opts[k] === it.good; if (ok) Q.score++;
  keepQuiz(); showPick(k);
  buzz(ok ? 12 : [30, 40, 30]);
}
function showPick(k) {
  const it = Q.qs[Q.i];
  QV.querySelectorAll('.an-opt').forEach((b, j) => { b.disabled = true; if (it.opts[j] === it.good) b.classList.add('good'); else if (j === k) b.classList.add('bad'); });
  QV.querySelector('.an-next').hidden = false;
}
function next() {
  Q.i++; Q.picked = null;
  if (Q.i < Q.qs.length) return question();
  const b = best(); if (b[Q.anime] == null || Q.score > b[Q.anime]) { b[Q.anime] = Q.score; store.set('anime_best', b); }
  store.set('anime_quiz', null);
  const s = Q.score, n = Q.qs.length, r = s / n, msg = s === n ? 'Parfait, tu es un vrai otaku !' : r >= .8 ? 'Excellent !' : r >= .5 ? 'Pas mal du tout.' : 'Il va falloir revoir quelques épisodes…';
  QV.innerHTML = `<div class="an-score" style="--ac:${COLORS[Q.anime] || MIX_COLOR}"><p class="an-k">${esc(Q.anime)}</p><b>${s}<small>/${n}</small></b><p>${msg}</p></div>
    <button class="an-big" data-q="again">Rejouer</button><button class="an-link" data-q="home">Choisir un autre anime</button>`;
}
QV.addEventListener('click', e => {
  const t = e.target.closest('[data-anime],[data-q]'); if (!t) return;
  if (t.dataset.anime) return start(t.dataset.anime);
  const a = t.dataset.q;
  if (a === 'pick') pick(+t.dataset.k);
  else if (a === 'next') next();
  else if (a === 'again') start(Q.anime);
  else if (a === 'home' || a === 'quit') { Q = null; quizHome(); }
});
{
  const q = store.get('anime_quiz', null);
  if (q && Array.isArray(q.qs) && q.qs[q.i] && Date.now() - q.at < 3 * 3600e3) { const k = q.picked; Q = q; question(); if (k !== null) { Q.picked = k; showPick(k); } }
  else quizHome();
}
})();
