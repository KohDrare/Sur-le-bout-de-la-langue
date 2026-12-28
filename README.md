# Sur le bout de la langue

Un jeu télé maison à trois joueurs : un quiz où l'on mange de plus en plus piquant.

- **Le PC** (`index.html`) affiche le show. Rien à y toucher pendant la partie.
- **Les joueurs** scannent le QR code et touchent leur prénom : leur téléphone devient leur buzzer (`joueur.html`). Les personnages et leurs animations sont dans `personnages.js`.
- **Le présentateur** scanne en premier : son téléphone devient la régie (`hote.html`), avec les réponses, les points et les questions.

## Le soir du jeu

1. Ouvre la page sur le PC branché à la télé, puis clique sur « Allumer le plateau ». S'il reste une émission d'avant sur ce PC, la page propose « Nouvelle émission » (nouveau code, zéro point, personne à bord) ou « Reprendre l'émission ». Les questions modifiées et les photos ajoutées sont gardées dans les deux cas.
2. Le présentateur scanne le premier QR code.
3. Les trois joueurs scannent le suivant et testent leur buzzer.
   Les personnages restent cachés, sur la télé comme sur les téléphones, jusqu'à la bande-annonce.
4. Le présentateur lance l'émission depuis son téléphone : la bande-annonce (`intro.mp4`) passe, puis le jeu démarre. Le bouton de la régie permet de la passer, et « Plus » de lancer sans elle.

Tout le monde a besoin d'Internet (Wi-Fi ou 4G), pas forcément du même réseau.

## Répéter tout seul

Ouvre `test.html` sur le PC : la télé, la régie et les trois joueurs s'affichent côte à côte, déjà connectés. En haut, « Mon vrai téléphone » choisit le rôle à passer sur ton téléphone : sa fenêtre montre alors le QR à scanner, et les autres restent simulées. La répétition repart de zéro à chaque ouverture et ne touche pas à l'émission enregistrée sur le PC. Elle reprend les questions modifiées, mais celles modifiées pendant la répétition ne sont pas gardées. Les photos ajoutées, elles, restent. Chaque cadre a sa propre mémoire grâce à `essai.js`.

## La roue

À tout moment, le présentateur touche « Lancer la roue » sur sa régie. Le jeu se met en pause et chaque buzzer devient un tapis de casino : les joueurs y misent leurs points, et la télé montre les jetons en direct. « Rien ne va plus, on lance » bloque les mises et fait tourner la bille, puis les points sont comptés tout seuls. « Reprendre l'émission » remet le jeu où il en était, chrono compris.

- Chaque appui sur une case y pose 1 point : deux appuis, 2 points.
- 9 cases, de 0 à 8. Un numéro rend 8 fois la mise ; rouge, noir, pair, impair, 1 à 4 et 5 à 8 rendent 2 fois.
- Zéro : seules les mises posées sur le zéro gagnent, et tout le monde croque.
- Un joueur sans point a quand même un jeton : s'il perd, il prend une bouchée.
- Un joueur éliminé ne mise pas. Pour un joueur sans téléphone, le présentateur touche son nom et mise à sa place.
- « Annuler » efface toute la roue, points compris.

Règles, gains et dessin sont dans `roue.js` et `roue.css`.

## Si un téléphone lâche

Le clavier du PC marche toujours : `Espace` la suite, `1` `2` `3` buzzer, `V` bon, `B` bon et il offre une bouchée, `X` faux, `L` puis un numéro pour le lait, `P` agrandir ou réduire la photo à dater, `R` ouvrir la roue (puis `Espace` pour lancer et reprendre), `Z` annuler, `F` plein écran, `S` son, `H` réafficher le QR du présentateur dans le salon.

## Les questions

`questions.js` contient les questions de départ. Ce dépôt est public : les vrais dossiers sur les copains se tapent depuis la régie (Plus, puis Modifier les questions). Ils sont enregistrés sur le PC de la soirée, dans son navigateur.

### Les questions à propositions

L'énoncé s'affiche seul. Le présentateur affiche ensuite les propositions une par une depuis sa régie, ou avec `Espace` sur le PC. « Tout afficher » les montre d'un coup. Personne ne peut buzzer avant la dernière.

### Les manches rafale

Un niveau marqué `rafale` dans `questions.js` se joue sans buzzer : chaque joueur choisit entre deux boutons sur son téléphone, puis l'image s'affiche avec la réponse. Une bonne réponse vaut 1 point, une mauvaise une bouchée. Le niveau 2 est « Pokémon ou IKEA ? », en 10 noms. Au clavier : `1` `2` `3` votent le premier choix, `4` `5` `6` le second. Les images viennent de PokeAPI et d'ikea.com, il faut donc Internet sur le PC.

### Interdit de rire

Un niveau marqué `rire` se joue à quatre : les trois joueurs et le présentateur, avec ce nombre de vies chacun. Si quelqu'un rit, n'importe quel joueur buzze, même déjà sorti : tout s'arrête. Le présentateur touche sur sa régie le nom de celui qui a ri, ou « Fausse alerte ». L'alarme rouge sonne, puis la vie tombe. Le dernier debout gagne 5 points (`POINTS_RIRE`) et son personnage s'affiche en grand. Si c'est le présentateur, tout le monde trempe dans la sauce du niveau. Au clavier : `1` `2` `3` pour les joueurs, `4` pour le présentateur.

Les niveaux marqués `depart` commencent par un grand décompte, en secondes.

### La chasse aux photos

Un niveau marqué `chasse` se joue debout. Avant la soirée, le présentateur imprime et cache la photo de chaque joueur. Rapporter sa propre photo vaut 5 points, celle d'un autre 2 points, et chacun peut en prendre autant qu'il veut. Le présentateur touche la photo sur sa régie, puis le nom de celui qui la rapporte. À la fin, ceux qui n'ont rien rapporté reprennent une bouchée. Au clavier : `1` `2` `3` donnent la prochaine photo au joueur.

### Les manches portraits

Un niveau marqué `portraits` se joue au buzzer. Le chrono part tout seul à chaque photo, et repart après une mauvaise réponse. La télé ne montre que le haut du crâne (`cadre`), puis la photo entière avec la réponse. Le niveau 3 est « Qui est-ce ? ». Les photos des proches (`perso`) ne vont jamais dans ce dépôt : le présentateur les ajoute depuis la régie, dans « Plus », et elles restent sur le PC de la soirée. Tant qu'une photo manque, sa question est sautée.

## Comment ça communique

Aucun serveur à installer. Les pages s'échangent des messages par des relais MQTT publics, plusieurs en même temps, et chiffrés avec le code de la partie (`reseau.js`).

Bibliothèques : [MQTT.js](https://github.com/mqttjs/MQTT.js) et [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), licence MIT. Polices : Nunito et Bowlby One, licence OFL.

## À chaque mise à jour du site

Augmenter `VERSION` dans `roue.js` et tous les `?v=` dans `index.html`, `hote.html`, `joueur.html` et `test.html`. Sans ça, un téléphone ou le PC peut garder une vieille page.
