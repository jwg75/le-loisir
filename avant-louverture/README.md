# Avant l’ouverture

Un quart de travail au café Palier, sur le Plateau, en 3D et à la première personne. Tout se passe en français québécois.

    npm start      # http://localhost:4173
    npm test       # logique : café, lait, taxes, monnaie, erreurs de commande, lexique
    npm run e2e    # vrai navigateur (Playwright) ; le serveur doit tourner

Aucune étape de construction : modules ES, Three.js copié dans `js/vendor/`.

## Commandes

WASD ou flèches : marcher et tourner. Souris : regarder. E ou clic : agir (tenir pour moudre, chauffer, verser). F ou clic droit : enrouler le lait. Z et X au moulin : plus fin, plus gros. P : téléphone. C : carnet. Échap : pause. Au téléphone : pouce gauche pour marcher, pouce droit pour regarder.

## Apprendre sans leçon

On entend la réplique, puis les mots apparaissent. On répond au micro ; ça part tout seul quand on a fini. « Comment dire? » transforme une idée en vrac, même en anglais, en phrase d’ici, à redire soi-même. Les personnages reprennent une tournure bancale en passant, sans corriger. Le débit et la longueur des répliques suivent `e.aisance`, qui n’est jamais affichée.

## Où sont les choses

| Fichier | Rôle |
| --- | --- |
| `js/principal.js` | fil de la journée, leçon, boucle d’images |
| `js/monde.js`, `js/gens.js` | décor, personnages |
| `js/joueur.js` | marche, regard, visée, main |
| `js/bar.js` | moulin, machine, lait, tasses, vitrine |
| `js/service.js` | clients, billets, plaintes, imprévus, livraison |
| `js/caisse.js`, `js/telephone.js` | caisse, textos et commandes en ligne |
| `js/simulation.js` | calculs purs, testés |
| `js/dialogue.js`, `js/ia.js`, `js/voix.js` | conversations libres, voix |
| `content/` | tout le texte : personnages, commandes, imprévus, textos, lexique |

Ajouter un client : une fiche et une allure dans `content/clientele.js`. Ajouter un imprévu ou un texto : une entrée dans `content/quart.js`.

Hors de claude.ai, les personnages suivent leurs répliques écrites. La partie est gardée entre les quarts, pas au milieu d’un quart.

`assets/films`, `plans`, `scenes`, `objets` et `portraits` viennent d’une première version photographique et ne servent plus au jeu.
