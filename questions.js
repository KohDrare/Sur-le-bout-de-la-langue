// Les questions du jeu. Une question vide est sautée à l'antenne.
// cat : 'Culture du vide' | 'Culture générale' | 'Brainrot' | 'Dossier'
// Les dossiers se jouent au vote, en attendant les vraies anecdotes.
const NIVEAUX = [
  { nom: 'Tiède', bouchee: 'Sauce douce' },
  { nom: 'Ça chauffe', bouchee: 'Sauce piquante' },
  { nom: 'Ça monte', bouchee: 'Piquant et pointe de wasabi' },
  { nom: 'Au secours', bouchee: 'Sauce forte et wasabi' },
  { nom: 'En feu', bouchee: 'Tout en même temps' },
];
const QUESTIONS = [
  [
    { cat: 'Culture générale', q: 'Combien de cœurs possède une pieuvre ?', r: '3' },
    { cat: 'Culture du vide', q: 'Quelle banque a envoyé le message « Test Cédric », et fait paniquer Internet ?', choix: ['Crédit Agricole', 'Boursorama'], r: 'Crédit Agricole' },
    { cat: 'Dossier', q: 'Qui de vous trois met le plus de temps à répondre à un message ?', r: 'La table vote', note: 'Le désigné reprend une bouchée.' },
    { cat: 'Culture du vide', q: 'Quel animal fait des crottes en forme de cube ?', r: 'Le wombat', note: 'Ça les empêche de rouler.' },
    { cat: 'Brainrot', q: 'Complète ce grand classique : « Tung Tung Tung… »', r: 'Sahur', note: 'Un bout de bois avec une batte.' },
  ],
  [
    { cat: 'Culture générale', q: 'Qu’est-ce qui a duré le plus longtemps : le naufrage du Titanic ou le film ?', r: 'Le film', note: 'Environ 2 h 40 pour le naufrage, 3 h 14 pour le film.' },
    { cat: 'Culture du vide', q: 'Quel patron s’est fait humilier pour avoir pris une bouchée minuscule de son propre burger ?', choix: ['Celui de McDonald’s', 'Celui de Burger King'], r: 'Celui de McDonald’s', note: 'Le patron de Burger King a répondu avec une énorme bouchée.' },
    { cat: 'Dossier', q: 'Qui de vous trois dit « j’arrive » alors qu’il est encore sous la douche ?', r: 'La table vote', note: 'Le désigné reprend une bouchée.' },
    { cat: 'Dossier', q: 'Qui de vous trois mangerait n’importe quoi pour 20 euros ?', r: 'La table vote', note: 'Le désigné reprend une bouchée.' },
    { cat: 'Culture du vide', q: 'En 2014, un Américain a récolté 55 000 dollars sur Internet. Pour préparer quoi ?', choix: ['Une salade de pommes de terre', 'Un sandwich au thon'], r: 'Une salade de pommes de terre', note: 'Il demandait 10 dollars.' },
  ],
  [
    { cat: 'Culture générale', q: 'Quel pays possède le plus de fuseaux horaires ?', r: 'La France', note: '12, grâce à l’outre-mer.' },
    { cat: 'Culture du vide', q: 'Laquelle de ces recettes a vraiment existé sur TikTok ?', choix: ['Le café à la harissa', 'Le tiramisu au Babybel'], r: 'Le café à la harissa' },
    { cat: 'Dossier', q: 'Qui de vous trois s’endormirait le premier à un mariage ?', r: 'La table vote', note: 'Le désigné reprend une bouchée.' },
    { cat: 'Dossier', q: 'Qui de vous trois a l’historique de recherche le plus gênant ?', r: 'La table vote', note: 'Le désigné reprend une bouchée.' },
    { cat: 'Brainrot', q: 'Quel jeu a rendu le mot « sus » célèbre dans le monde entier ?', r: 'Among Us', note: 'Le mot existait déjà : la police britannique l’utilisait pour « suspect ».' },
  ],
  [
    { cat: 'Culture du vide', q: 'Quel fruit, scotché à un mur, s’est vendu 6,2 millions de dollars en 2024 ?', r: 'Une banane', note: 'L’acheteur l’a mangée.' },
    { cat: 'Brainrot', q: 'Comment s’appelle le requin en baskets ?', r: 'Tralalero Tralala' },
    { cat: 'Dossier', q: 'Qui de vous trois enverrait « tu me manques » à la mauvaise personne ?', r: 'La table vote', note: 'Le désigné reprend une bouchée.' },
    { cat: 'Dossier', q: 'Qui de vous trois tiendrait le moins longtemps sans son téléphone ?', r: 'La table vote', note: 'Le désigné reprend une bouchée.' },
    { cat: 'Culture générale', q: 'Quel est le seul pays dont le drapeau n’a pas quatre côtés ?', r: 'Le Népal', note: 'Deux triangles l’un sur l’autre.' },
  ],
  [
    { cat: 'Culture du vide', q: 'Qu’est-ce qui pèse le plus lourd ?', choix: ['Teddy Riner', '5 000 nuggets'], r: 'Teddy Riner', note: '5 000 nuggets pèsent environ 80 kilos.' },
    { cat: 'Culture du vide', q: 'Dans quelle ville Emmanuel Macron a-t-il lâché son « For sure », lunettes de soleil sur le nez ?', r: 'Davos' },
    { cat: 'Dossier', q: 'Qui de vous trois mourrait le premier dans un film d’horreur ?', r: 'La table vote', note: 'Le désigné reprend une bouchée.' },
    { cat: 'Dossier', q: 'Lequel des deux finalistes va pleurer le premier ?', r: 'La table vote', note: 'Le désigné reprend une bouchée.' },
    { cat: 'Culture générale', q: 'Quel est le plus petit os du corps humain ?', r: 'L’étrier', note: 'Il est dans l’oreille, environ 3 millimètres.' },
  ],
];
