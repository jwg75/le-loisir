# La délégation

Une première journée de travail, en français, au bureau montréalais d'une papetière japonaise. On organise la visite de trois collègues de Tokyo avec les outils d'un vrai bureau : courriel, messagerie, réservations, salles, téléphone.

- `npm start` puis http://localhost:4174 ; `npm test` (règles) ; `npm run e2e` (journée complète dans un navigateur, serveur en marche).
- `content/personnes.js` : les gens, ce qu'ils savent, ce qu'on peut obtenir d'eux. `content/scenario.js` : la journée, les offres, les suites. `content/lexique.js` : expressions expliquées au toucher.
- `js/regles.js` : logique pure (problèmes, conflits, épilogue). `js/ia.js` : réponses improvisées, avec répliques écrites en secours. `js/voix.js` : parole et micro. `js/principal.js` : horloge, applications, conversations.
- L'horloge avance d'une minute toutes les quatre secondes et s'arrête quand on écrit ou qu'on parle.
