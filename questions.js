// Attention : ce dépôt est lisible par tout le monde. Les vrais dossiers se tapent depuis la régie, ils restent sur le PC.
// Les questions du jeu. Une question vide est sautée à l'antenne.
// cat : 'Culture du vide' | 'Culture générale' | 'Brainrot' | 'Dossier'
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
    { cat: 'Dossier', q: 'Turbo met combien de réveils pour se lever le matin ?', choix: ['3', '14'], r: '14', note: 'Il est quand même en retard.' },
    { cat: 'Culture du vide', q: 'Quel animal fait des crottes en forme de cube ?', r: 'Le wombat', note: 'Ça les empêche de rouler.' },
    { cat: 'Brainrot', q: 'Complète ce grand classique : « Tung Tung Tung… »', r: 'Sahur', note: 'Un bout de bois avec une batte.' },
  ],
  [
    { cat: 'Culture générale', q: 'Quelle est la capitale de l’Australie ?', r: 'Canberra', note: 'Pas Sydney.' },
    { cat: 'Culture du vide', q: 'Quel patron s’est fait humilier pour avoir pris une bouchée minuscule de son propre burger ?', choix: ['Celui de McDonald’s', 'Celui de Burger King'], r: 'Celui de McDonald’s', note: 'Le patron de Burger King a répondu avec une énorme bouchée.' },
    { cat: 'Dossier', q: 'Que commande toujours Biscotte au restaurant chinois ?', choix: ['Des nouilles', 'Des frites'], r: 'Des frites', note: 'Avec du ketchup.' },
    { cat: 'Dossier', q: 'Quelle phrase Gérard écrit toujours quand on l’attend ?', r: 'J’arrive dans 5 minutes', note: 'Il est encore sous la douche.' },
    { cat: 'Culture du vide', q: 'En 2014, un Américain a récolté 55 000 dollars sur Internet. Pour préparer quoi ?', choix: ['Une salade de pommes de terre', 'Un sandwich au thon'], r: 'Une salade de pommes de terre', note: 'Il demandait 10 dollars.' },
  ],
  [
    { cat: 'Culture générale', q: 'Quel pays possède le plus de fuseaux horaires ?', r: 'La France', note: '12, grâce à l’outre-mer.' },
    { cat: 'Culture du vide', q: 'Laquelle de ces recettes a vraiment existé sur TikTok ?', choix: ['Le café à la harissa', 'Le tiramisu au Babybel'], r: 'Le café à la harissa' },
    { cat: 'Dossier', q: 'Où Turbo s’est-il endormi pendant un mariage ?', choix: ['Dans la voiture des mariés', 'Sous la table des desserts'], r: 'Sous la table des desserts', note: 'On l’a retrouvé au moment du gâteau.' },
    { cat: 'Dossier', q: 'Quel est le mot de passe Wi-Fi de Gérard ?', r: 'motdepasse', note: 'Il le change tous les ans : motdepasse2.' },
    { cat: 'Brainrot', q: 'Comment s’appelle le crocodile qui est aussi un avion bombardier ?', r: 'Bombardiro Crocodilo' },
  ],
  [
    { cat: 'Culture du vide', q: 'Quel fruit, scotché à un mur, s’est vendu 6,2 millions de dollars en 2024 ?', r: 'Une banane', note: 'L’acheteur l’a mangée.' },
    { cat: 'Brainrot', q: 'Comment s’appelle le requin en baskets ?', r: 'Tralalero Tralala' },
    { cat: 'Dossier', q: 'À qui Biscotte a envoyé « tu me manques » par erreur ?', choix: ['Son dentiste', 'Son ex'], r: 'Son dentiste', note: 'Il a répondu avec un rendez-vous.' },
    { cat: 'Dossier', q: 'Combien de temps a duré le dernier régime de Gérard ?', r: '4 heures', note: 'Il y avait une raclette.' },
    { cat: 'Culture générale', q: 'Quel est le seul pays dont le drapeau n’a pas quatre côtés ?', r: 'Le Népal', note: 'Deux triangles l’un sur l’autre.' },
  ],
  [
    { cat: 'Culture du vide', q: 'Qu’est-ce qui pèse le plus lourd ?', choix: ['Teddy Riner', '5 000 nuggets'], r: 'Teddy Riner', note: '5 000 nuggets pèsent environ 80 kilos.' },
    { cat: 'Culture du vide', q: 'Dans quelle ville Emmanuel Macron a-t-il lâché son « For sure », lunettes de soleil sur le nez ?', r: 'Davos' },
    { cat: 'Dossier', q: 'Qu’a cassé Turbo en voulant montrer un salto ?', choix: ['La table basse', 'Son propre record'], r: 'La table basse', note: 'Et le vase qui était dessus.' },
    { cat: 'Dossier', q: 'Quelle chanson Biscotte massacre à chaque karaoké ?', r: 'My Heart Will Go On', note: 'Surtout la note de la fin.' },
    { cat: 'Culture générale', q: 'Quel est le plus petit os du corps humain ?', r: 'L’étrier', note: 'Il est dans l’oreille, environ 3 millimètres.' },
  ],
];
