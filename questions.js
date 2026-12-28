// Les questions du jeu. Une question vide est sautée à l'antenne.
// cat : 'Culture du vide' | 'Culture générale' | 'Brainrot' | 'Dossier'
// Les dossiers se jouent au vote, en attendant les vraies anecdotes.
// Un niveau « rafale » se joue sans buzzer : tout le monde répond en même temps sur son téléphone, puis l'image s'affiche.
// Une question peut avoir de 2 à 4 choix, et une image (img) montrée avec la réponse, ou plusieurs avec leur nom (imgs : [nom, image, zoom et cadrage facultatifs]).
const POKE = n => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${n}.png`;
const IKEA = f => `https://www.ikea.com/be/fr/images/products/${f}_s5.jpg`;
const ROT = f => `https://www.playbrainrot.org/images/characters/${f}.webp`;
const poke = (q, n, note) => ({ cat: 'Pokémon ou IKEA ?', q, choix: ['Pokémon', 'IKEA'], r: 'Pokémon', note, img: POKE(n) });
const ikea = (q, f, note) => ({ cat: 'Pokémon ou IKEA ?', q, choix: ['Pokémon', 'IKEA'], r: 'IKEA', note, img: IKEA(f) });
// Un niveau « portraits » se joue au buzzer : on ne voit que le haut du crâne, la photo entière se dévoile avec la réponse.
// cadre : la partie visible au début [gauche, haut, droite, bas], de 0 à 1.
// perso : photo d'un proche, jamais dans ce dépôt public. Elle s'ajoute depuis la régie (Plus) et reste sur le PC. Sans elle, la question est sautée.
// montree : la photo est affichée dès la question, sur toutes les manches au buzzer.
// Un niveau « chasse » se joue debout : la photo de chaque joueur est cachée.
// Rapporter la sienne vaut 5 points, celle d'un autre 2 points.
// L'intro manche-4.mp4 annonce quatre photos : elle est débranchée en attendant d'être refaite.
// Pareil pour manche-5.mp4, qui annonce une finale à deux : personne n'est éliminé, les trois joueurs restent jusqu'au podium.
// Un niveau « rire » : il ne faut pas rire. Les trois joueurs et le présentateur ont chacun ce nombre de vies. Le dernier debout gagne ;
// si c'est le présentateur, tout le monde trempe dans la sauce du niveau.
const POINTS_RIRE = 5;
const valeurPhoto = (photo, joueur) => photo === joueur ? 5 : 2;
const qui = (r, img, cadre, note = '') => ({ cat: 'Qui est-ce ?', q: 'Qui est-ce ?', r, img, cadre, note });
// depart : un grand décompte, en secondes, juste avant que la manche commence.
// intro : la petite vidéo du présentateur, jouée après la bouchée. Sans fichier, la manche démarre directement.
const NIVEAUX = [
  { nom: 'Tiède', bouchee: 'Sauce samouraï', titre: 'Les questions bêtes', intro: 'manche-1.mp4?v=2' },
  { nom: 'Ça chauffe', bouchee: 'Sriracha extra piquante', manche: 'Pokémon ou IKEA ?', rafale: true, intro: 'manche-2.mp4?v=2' },
  { nom: 'Ça monte', bouchee: 'Sriracha, double dose', manche: 'Qui est-ce ?', portraits: true, intro: 'manche-3.mp4?v=4' },
  { nom: 'Au secours', bouchee: 'Tabasco Scorpion, quelques gouttes', manche: 'La chasse aux photos', chasse: 3, depart: 5, intro: 'manche-4.mp4?v=2' },
  { nom: 'En feu', bouchee: 'Toutes les sauces en même temps', manche: 'Interdit de rire', rire: 2, depart: 5, intro: 'manche-5.mp4?v=2' },
];
const QUESTIONS = [
  [
    { cat: 'Culture du vide', q: 'Parlons du Titanic. Qu’est-ce qui a duré le plus longtemps : le naufrage, ou le film ?', r: 'Le film', note: 'Environ 2 h 40 pour le naufrage, 3 h 14 pour le film.' },
    { cat: 'Culture du vide', q: 'Entre ces deux achats indispensables, lequel coûte le plus cher ?', choix: ['Une Galaxie sur TikTok', '800 V-Bucks'], r: 'Une Galaxie sur TikTok', note: 'Entre 11 et 15 euros, contre 8,99 euros.' },
    { cat: 'Brainrot', q: 'Quel jeu vidéo a rendu le mot « sus » célèbre dans le monde entier ?', r: 'Among Us', note: 'Le mot existait déjà : la police britannique l’utilisait pour « suspect ».' },
    { cat: 'Culture du vide', q: 'Parmi ces quatre villages français, lequel n’existe pas ?', choix: ['Arnac-la-Poste', 'Poil', 'Trécon', 'Moncul-sur-Mer'], r: 'Moncul-sur-Mer', note: 'Les trois autres existent vraiment.' },
    { cat: 'Culture du vide', q: 'Sur la balance, lequel pèse le plus lourd ?', choix: ['Teddy Riner', '5 000 nuggets'], r: 'Teddy Riner', note: '5 000 nuggets pèsent environ 80 kilos.' },
    { cat: 'Brainrot', q: 'Parmi ces quatre italian brainrot, lequel n’existe pas ?', choix: ['Rhino Toasterino', 'Svinino Bombondino', 'Tacchino Lavatrino', 'Piccione Macchina'], r: 'Tacchino Lavatrino', note: 'Le dindon machine à laver n’existe pas. Le cochon grenade, si.', imgs: [['Rhino Toasterino', ROT('rhino-toasterino')], ['Svinino Bombondino', ROT('svinino-bombondino')], ['Piccione Macchina', 'https://yumcut.com/brainrot-data/piccione-macchina/original/prepared.webp', 1.4, '50% 52%']] },
    { cat: 'Brainrot', q: 'Mon premier est mon deuxième. Mon deuxième est mon troisième. Mon troisième est mon premier. Mon quatrième n’a rien demandé. Mon tout a une batte en bois.', r: 'Tung Tung Tung Sahur' },
    { cat: 'Brainrot', q: 'Prends le nombre de Tung dans Tung Tung Tung Sahur. Ajoute le nombre de ginz dans un paquet classique, puis le prix d’un gramme de beuh. Enlève le tout de 100. Combien ?', r: '67', note: '3 + 20 + 10 = 33, et 100 − 33 = 67. Six-seven.' },
    { cat: 'Dossier', q: 'Regardez bien cette photo. De quand date-t-elle ?', choix: ['17 mars 2024', '7 février 2023', '7 janvier 2023', '7 février 2024'], r: '7 janvier 2023', note: 'Ça fait ± 4 ans…', perso: 'Nous quatre', montree: true },
  ],
  [
    ikea('TROFAST', 'trofast-bureau-avec-boites-de-rangement-pin-teinte-blanc-clair-blanc-bleu-clair__1458108_pe992890', 'Un rangement pour enfants.'),
    poke('MEDITIKKA', 307, 'Un petit yogi.'),
    poke('DOLMAN', 874, 'Des rochers empilés.'),
    ikea('GLADOM', 'gladom-table-plateau-noir__0567223_pe664991', 'Une petite table.'),
    poke('ARAKDO', 283, 'Un insecte d’eau.'),
    ikea('DRONA', 'droena-rangement-tissu-gris-fonce__0386600_pe558365', 'Une boîte en tissu.'),
    ikea('SKUBB', 'skubb-rangement-6-pieces-gris-fonce__1188856_pe899592', 'Des boîtes à chaussettes.'),
    poke('IXON', 862, 'Un blaireau rockeur.'),
    poke('KRAKOS', 853, 'Une pieuvre de combat.'),
    ikea('KNAGGLIG', 'knagglig-boite-pin__1191243_pe900582', 'Une caisse en bois.'),
  ],
  [
    qui('Kanye West', 'img/qui-1.webp', [.16, 0, .84, .226], 'Et non, pas Donald Trump.'),
    qui('John Pork', 'img/qui-2.webp', [.28, .165, .88, .285]),
    qui('Charlie Kirk', 'img/qui-3.webp', [.18, .045, .76, .19]),
    qui('Kanye West', 'img/qui-4.webp', [0, 0, 1, .405], 'Encore lui. Pas 6ix9ine.'),
    qui('Cristiano Ronaldo', 'img/qui-5.webp', [.17, .03, .83, .17]),
    { ...qui('Jonas', '', [.34, .075, .88, .225]), perso: 'Jonas' },
    qui('Kanye West', 'img/qui-7.webp', [.03, 0, .97, .345], 'Toujours lui. Pas Ice Spice.'),
  ],
  [
    { cat: 'La chasse aux photos', q: 'Ta photo : 5 points. Celle d’un autre : 2 points.', r: '' },
  ],
  [
    { cat: 'Interdit de rire', q: 'Reste de marbre. Le dernier debout gagne.', r: '' },
  ],
];
