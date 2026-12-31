// Six immeubles de Tokyo. sait : ce que la personne peut révéler (motif et reponse servent sans IA). details : ce qu'on voit en examinant.
export const CHAMPS = {
  type: ['Type', ['Maison en rangée (nagaya)', 'Commerce à façade de cuivre', 'Entrepôt (kura)', 'Bain public (sentō)', 'Maison en béton', 'Maison de samouraï']],
  epoque: ['Époque', ['Avant 1868 (Edo)', '1868 à 1912 (Meiji)', '1912 à 1926 (Taishō)', '1926 à 1945 (Shōwa)', '1945 à 1981 (Shōwa)', 'Après 1981']],
  nature: ['Nature', ['Authentique', 'Reconstruction récente']],
  risque: ['Risque principal', ['Séisme', 'Incendie', 'Accès à la rue', 'Humidité', 'Aucun risque majeur']],
  usage: ['Ta recommandation', ['Logements', 'Auberge', 'Atelier ou galerie', 'Café ou commerce', 'Bain et café', 'Ne pas acheter']],
};
export const CHIFFRES = { achat: 'Prix d’achat', travaux: 'Travaux', loyers: 'Revenus par an', depenses: 'Dépenses par an' };
export const LOTS = {
  nagaya: { ronde: 1, nom: 'Nagaya de Yanaka', lieu: 'Yanaka', chiffres: { achat: 280000, travaux: 120000, loyers: 32000, depenses: 8000 }, fiche: { type: ['Maison en rangée (nagaya)'], epoque: ['1912 à 1926 (Taishō)'], nature: ['Authentique'], risque: ['Accès à la rue'], usage: ['Logements', 'Atelier ou galerie', 'Auberge'] },
    de: 'fumiko', objet: 'Ma maison de Yanaka', lettre: `Bonjour,

Je m’appelle Fumiko Gagnon. J’ai vécu trente ans à Trois-Rivières avec mon mari, pis je suis revenue à Tokyo quand il est décédé. La maison de mes parents est trop grande pour moi toute seule.

Un promoteur veut la démolir pour faire un stationnement. J’aimerais mieux la vendre à du monde qui va l’aimer. Je demande 280 000 $. Mon charpentier dit qu’il faudrait 120 000 $ de travaux.

Est-ce que ça pourrait vous intéresser? Posez-moi vos questions, je connais la maison par cœur.

Fumiko Gagnon`,
    details: [
      { f: 'dehors', x: 330, y: 226, t: 'Ruelle', d: 'La ruelle mesure moins de deux mètres de large. Au Japon, un terrain mal relié à une vraie rue ne peut souvent pas être reconstruit : si on démolit, on perd tout.' },
      { f: 'dehors', x: 150, y: 176, t: 'Treillis de bois', d: 'Des lattes de cèdre fines et serrées, polies par le temps. On voit dehors sans être vu.' },
      { f: 'dedans', x: 212, y: 92, t: 'Planchette dans la charpente', d: 'Une munafuda, la planchette du charpentier. On y lit « Taishō 9 », c’est-à-dire 1920.' }],
    sait: [
      { id: 'histoire', texte: 'La maison a survécu au grand séisme de 1923 et aux bombardements de 1945 ; sa grand-mère y a caché douze voisins.', motif: /histoire|séisme|guerre|famille|parent|vécu|ancien|année|constru|quand/i, reponse: 'Oh oui, elle en a vu! Elle est restée debout au grand séisme de 1923, pis en 1945 aussi, parce que Yanaka a été épargné. Ma grand-mère a hébergé douze voisins en haut. Douze! Sur des futons!' },
      { id: 'argent', texte: 'Les deux logements pourraient rapporter 32 000 $ par an en loyers, avec 8 000 $ de dépenses par an.', motif: /loyer|rapport|revenu|dépens|coût|louer|taxe|argent|combien/i, reponse: 'Mon neveu a calculé ça pour moi. Avec deux logements, on aurait 32 000 $ de loyers par année, pis à peu près 8 000 $ de dépenses, taxes comprises.' }],
    investisseur: 'therese', question: 'Bonjour, je suis à la retraite et je place mon argent avec prudence. Pourquoi ne pas simplement démolir cette maison et construire du neuf? Et combien me rapporterait ce projet?', cles: /ruelle|reconstrui|démoli|6 ?%|rendement|1920|séisme|1923|loyer/i,
    merci: 'J’ai croisé les nouveaux locataires hier. Une jeune relieuse et son chum. Ils m’ont invitée à prendre le thé chez moi! C’est drôle à dire, hein? Merci pour tout.' },
  cuivre: { ronde: 1, nom: 'Quincaillerie de Kanda', lieu: 'Kanda', chiffres: { achat: 420000, travaux: 180000, loyers: 45000, depenses: 12000 }, fiche: { type: ['Commerce à façade de cuivre'], epoque: ['1926 à 1945 (Shōwa)'], nature: ['Authentique'], risque: ['Incendie'], usage: ['Café ou commerce', 'Atelier ou galerie'] },
    de: 'kenta', objet: 'La quincaillerie de mon grand-père', lettre: `Salut!

Moi c’est Kenta Mori. J’ai passé un an à Chicoutimi quand j’étais au cégep, faque excusez mon accent, il est resté pogné là.

Ma famille ferme la quincaillerie de Kanda après quatre générations. La façade est toute en cuivre vert. Les touristes la prennent en photo, mais y a personne qui achète un marteau.

On demande 420 000 $. Les travaux, on nous a dit 180 000 $. Ça vaut-tu la peine de la sauver?

Kenta`,
    details: [
      { f: 'dehors', x: 200, y: 98, t: 'Plaques de cuivre', d: 'Le cuivre a verdi. Après l’incendie qui a suivi le séisme de 1923, des commerçants couvraient leur façade de métal pour la protéger du feu.' },
      { f: 'dedans', x: 118, y: 120, t: 'Fils électriques', d: 'De vieux fils recouverts de tissu courent le long d’une poutre de bois sec. Le cuivre protège la façade, mais pas l’intérieur.' },
      { f: 'dedans', x: 286, y: 176, t: 'Calendrier au mur', d: 'Une photo de l’ouverture porte la date « Shōwa 3 » : 1928.' }],
    sait: [
      { id: 'histoire', texte: 'Son arrière-grand-père a dessiné lui-même les motifs du cuivre, inspirés des écailles d’un poisson.', motif: /histoire|façade|cuivre|motif|dessin|famille|arrière|grand-père|quand|qui/i, reponse: 'C’est mon arrière-grand-père qui a dessiné les motifs. Ce sont des écailles de poisson, parce que l’eau, ça éloigne le feu. C’est ben beau comme idée, mais on a quand même trois extincteurs.' },
      { id: 'argent', texte: 'Une torréfactrice est prête à louer le local : 45 000 $ par an au total, avec 12 000 $ de dépenses par an.', motif: /loyer|rapport|revenu|dépens|coût|louer|locataire|taxe|argent|combien/i, reponse: 'J’ai une amie qui torréfie du café, elle veut le rez-de-chaussée tout de suite. Avec l’étage, ça ferait 45 000 $ par année. Les dépenses, c’est environ 12 000 $.' }],
    investisseur: 'jerome', question: 'Bonjour, je gère le portefeuille d’une petite caisse à Rimouski. Une vieille bâtisse en bois au milieu de Tokyo, ça m’inquiète. Quel est le plus grand risque, et qu’est-ce que vous proposez pour le réduire?', cles: /feu|incendie|fils|électri|cuivre|5[,.]5|extincteur/i,
    merci: 'Le café est ouvert! On a gardé les tiroirs à clous, elle met ses sacs de grains dedans. Mon père fait semblant de pas être ému. Si vous passez dans le coin, c’est moi qui paye.' },
  kura: { ronde: 2, nom: 'Entrepôt d’Asakusa', lieu: 'Asakusa', chiffres: { achat: 240000, travaux: 160000, loyers: 30000, depenses: 6000 }, fiche: { type: ['Entrepôt (kura)'], epoque: ['1868 à 1912 (Meiji)'], nature: ['Authentique'], risque: ['Humidité'], usage: ['Atelier ou galerie', 'Café ou commerce'] },
    de: 'emile', objet: 'Un kura à vendre, près de chez moi', lettre: `Bonjour,

Je suis potier, originaire de Baie-Saint-Paul, et j’habite Asakusa depuis vingt ans. Mon voisin vend un petit entrepôt ancien aux murs incroyablement épais. Dedans, on n’entend plus la ville. C’est comme être dans une bouteille d’encre.

Il en veut 240 000 $, et les travaux coûteraient environ 160 000 $. J’en rêve, mais je n’ai pas les moyens de l’acheter. Je pourrais par contre vous le louer.

Venez voir. お茶を入れます, je fais du thé.

Émile Gauthier`,
    details: [
      { f: 'dehors', x: 200, y: 150, t: 'Porte épaisse', d: 'La porte a des bords en escalier, comme un coffre-fort. En cas d’incendie, on la fermait et on bouchait les fentes avec de la terre.' },
      { f: 'dehors', x: 98, y: 236, t: 'Bas du mur', d: 'Une tache sombre monte du sol et l’enduit se décolle : l’humidité entre par la base.' },
      { f: 'dedans', x: 214, y: 84, t: 'Poutre, écriture à l’encre', d: 'Sur la grosse poutre, à l’encre : « Meiji 26 », soit 1893.' },
      { f: 'dedans', x: 306, y: 206, t: 'Derrière le mur', outil: 'releve', d: 'Le relevé montre une structure de bambou et de terre intacte, sauf dans les trente premiers centimètres. La réparation sera limitée.' }],
    sait: [
      { id: 'histoire', texte: 'On y gardait les kimonos d’un marchand ; le bâtiment est le seul de la rue à avoir survécu à 1945.', motif: /histoire|serv|avant|marchand|guerre|voisin|constru|ancien|quand|propriétaire/i, reponse: 'Le voisin m’a raconté qu’on y gardait les kimonos d’un marchand. En 1945, toute la rue a brûlé, sauf lui. Quand ils ont rouvert la porte, les soies étaient intactes. J’en ai encore des frissons.' },
      { id: 'argent', texte: 'Il paierait 30 000 $ par an pour l’atelier et la petite galerie ; les dépenses seraient de 6 000 $ par an.', motif: /loyer|rapport|revenu|dépens|coût|louer|payer|taxe|argent|combien/i, reponse: 'Je pourrais payer 30 000 $ par année, atelier et galerie compris. J’ai fait mes comptes deux fois. Pour les dépenses, le voisin parle de 6 000 $ par année.' }],
    investisseur: 'ines', question: 'Bonjour, je suis architecte à Québec et ce kura me fascine. Dans quel état sont les murs? Et comment peut-on y travailler sans perdre ce qui le rend unique?', cles: /humid|enduit|terre|base|mur|bambou|1893|porte|atelier/i,
    merci: 'La première fournée est sortie du four ce matin. Dans le kura, on n’entend que les bols qui tintent en refroidissant. Je vous en ai mis un de côté.' },
  samourai: { ronde: 2, nom: '« Maison de samouraï »', lieu: 'Kagurazaka', faux: true, chiffres: { achat: 600000, travaux: 40000, loyers: 32000, depenses: 9600 }, fiche: { type: ['Maison de samouraï'], epoque: ['Après 1981'], nature: ['Reconstruction récente'], risque: ['Aucun risque majeur'], usage: ['Ne pas acheter'] },
    de: 'remi', objet: 'OCCASION UNIQUE : authentique maison de samouraï', lettre: `Bonjour!

Rémi Castonguay, courtier immobilier, de Laval à Tokyo! J’ai pour vous une perle : une authentique maison de samouraï de l’époque d’Edo, en plein Kagurazaka. Du jamais vu.

600 000 $, avec seulement 40 000 $ de petites retouches. J’ai deux autres acheteurs très sérieux, donc il faudrait bouger vite.

On signe quand?

Rémi`,
    details: [
      { f: 'dehors', x: 116, y: 150, t: 'Vis dans la porte', d: 'Des vis à tête cruciforme. Ce type de vis date des années 1930 : impossible dans une porte d’Edo.' },
      { f: 'dedans', x: 206, y: 90, t: 'Poutre du toit', d: 'La poutre est en bois lamellé-collé, faite de couches collées en usine. Un charpentier d’Edo aurait taillé un seul tronc.' },
      { f: 'dedans', x: 300, y: 180, t: 'Étiquette derrière un panneau', d: 'Une étiquette de contreplaqué, avec un code du fabricant et l’année 1994.' }],
    sait: [
      { id: 'histoire', texte: 'La maison a été construite en 1994 comme décor pour un restaurant à thème, qui a fait faillite.', motif: /histoire|constru|quand|1994|preuve|document|permis|vis|étiquette|restaurant|avant|propriétaire|authenti/i, reponse: 'Bon, écoutez… « époque d’Edo », c’est un style, on s’entend. Techniquement, elle a été bâtie en 1994 pour un restaurant à thème. Mais l’ambiance, elle, est authentique!' },
      { id: 'argent', texte: 'Les revenus seraient de 32 000 $ par an, avec 9 600 $ de dépenses par an. Les deux autres acheteurs n’existent pas vraiment.', motif: /loyer|rapport|revenu|dépens|coût|louer|acheteur|taxe|argent|combien|vite/i, reponse: 'Pour les revenus, on parle de 32 000 $ par année, et de 9 600 $ de dépenses. Les autres acheteurs? Disons qu’ils sont… en réflexion.' }],
    investisseur: 'thomas', question: 'Bonjour, une maison de samouraï à Kagurazaka, j’avoue que ça fait rêver. J’aimerais investir. Qu’est-ce que vous en pensez vraiment, entre nous?', cles: /1994|récent|reconstru|vis|lamell|contreplaqué|pas authentique|3[,.]5|fausse?|ne (?:pas|recommande)/i,
    merci: 'OK, vous m’avez eu. Un client m’a traité de menteur la semaine passée, et vous, vous m’avez juste posé de bonnes questions. J’ai changé l’annonce : « restaurant de 1994, charme fou ». Ça s’est vendu en deux jours!' },
  sento: { ronde: 3, nom: 'Bain public de Senju', lieu: 'Kita-Senju', chiffres: { achat: 520000, travaux: 480000, loyers: 78000, depenses: 21000 }, fiche: { type: ['Bain public (sentō)'], epoque: ['1926 à 1945 (Shōwa)'], nature: ['Authentique'], risque: ['Séisme'], usage: ['Bain et café'] },
    de: 'ayako', objet: 'Le bain du quartier va fermer', lettre: `Bonjour,

Je suis architecte. J’ai fait ma maîtrise à l’Université Laval, et c’est là que j’ai compris qu’un bâtiment, c’est d’abord des gens.

Le bain public de mon quartier ferme au printemps. Les propriétaires ont 80 ans et demandent 520 000 $. J’ai évalué les travaux à 480 000 $. C’est beaucoup, je le sais.

Mais chaque soir, une centaine de personnes s’y croisent. Certaines ne parlent à personne d’autre de la journée. Est-ce qu’on peut au moins regarder les chiffres ensemble?

Ayako Shimizu`,
    details: [
      { f: 'dehors', x: 200, y: 74, t: 'Toit', d: 'Un grand toit courbé, comme celui d’un temple. Plusieurs bains de Tokyo ont adopté ce style après 1923, pour redonner du courage aux quartiers.' },
      { f: 'dedans', x: 206, y: 96, t: 'Grande salle', d: 'Un plafond très haut, un toit lourd et presque pas de murs pour les tenir. En cas de séisme, c’est le point faible.' },
      { f: 'dedans', x: 326, y: 214, t: 'Plaque de la chaudière', d: 'Sur la fonte : « Shōwa 8 », soit 1933.' },
      { f: 'dedans', x: 92, y: 150, t: 'Sous la fresque', outil: 'releve', d: 'Le relevé révèle une fresque plus ancienne sous le mont Fuji actuel, signée et presque complète.' }],
    sait: [
      { id: 'histoire', texte: 'La fresque du mont Fuji est repeinte de nuit tous les deux ans par la même peintre, qui a 77 ans.', motif: /histoire|fresque|fuji|peint|quand|constru|gens|quartier|ancien|propriétaire/i, reponse: 'La fresque du mont Fuji est repeinte tous les deux ans, en une seule nuit, par la même artiste. Elle a 77 ans et elle refuse qu’on l’aide. Le lendemain, tout le quartier vient juger les nuages.' },
      { id: 'argent', texte: 'Avec un café dans l’ancien vestiaire, les revenus seraient de 78 000 $ par an et les dépenses de 21 000 $ par an.', motif: /loyer|rapport|revenu|dépens|coût|café|chauff|taxe|argent|chiffre|combien/i, reponse: 'Avec un petit café dans l’ancien vestiaire, j’arrive à 78 000 $ de revenus par année. Les dépenses seraient de 21 000 $, surtout pour chauffer l’eau. J’ai été prudente.' }],
    investisseur: 'therese2', question: 'Rebonjour! Les locataires de Yanaka paient toujours à temps, je suis contente. Mais un bain public, à mon âge, je me demande : est-ce solide en cas de tremblement de terre? Et pourquoi dépenser autant?', cles: /séisme|renforc|toit|mur|1933|quartier|5[,.]7|café|gens/i,
    merci: 'On a rouvert samedi. Il y avait une file jusqu’au coin de la rue. Une dame m’a dit : « Je suis revenue me chicaner avec ma voisine. » C’est le plus beau compliment de ma carrière. ありがとうございます.' },
  beton: { ronde: 3, nom: 'Maison en béton de Setagaya', lieu: 'Setagaya', chiffres: { achat: 610000, travaux: 240000, loyers: 58000, depenses: 15500 }, fiche: { type: ['Maison en béton'], epoque: ['1945 à 1981 (Shōwa)'], nature: ['Authentique'], risque: ['Séisme'], usage: ['Logements', 'Atelier ou galerie', 'Auberge'] },
    de: 'madeleine', objet: 'Une maison que personne ne regarde', lettre: `Bonjour,

J’enseigne l’histoire de l’architecture à Québec et je passe une année sabbatique à Tokyo. J’aimerais vous signaler une maison en béton de Setagaya. Les voisins la trouvent laide. Les voisins ont tort.

Le prix est de 610 000 $, et un ingénieur estime les travaux à 240 000 $.

J’ai une hypothèse sur la personne qui l’a dessinée, mais je préfère que vous cherchiez un peu. Vieille habitude de professeure.

Madeleine Audet`,
    details: [
      { f: 'dehors', x: 130, y: 120, t: 'Surface du béton', d: 'On voit le grain du bois dans le béton : il a été coulé dans des planches, une par une. C’est un travail d’artisan.' },
      { f: 'dedans', x: 300, y: 110, t: 'Plan encadré', d: 'Un plan daté « Shōwa 42 », soit 1967, signé « Hayashi S. ».' },
      { f: 'dedans', x: 112, y: 190, t: 'Poteau', d: 'Un poteau très mince. La maison date d’avant les normes de 1981, beaucoup plus sévères pour les séismes. Il faudra la renforcer.' },
      { f: 'dehors', x: 292, y: 176, t: 'Dans le mur', outil: 'releve', d: 'Le relevé montre une armature d’acier plus dense que prévu. L’architecte avait vu loin.' }],
    sait: [
      { id: 'histoire', texte: 'L’architecte est Setsuko Hayashi, une femme oubliée des livres ; son patron a signé la plupart de ses projets à sa place.', motif: /architecte|hayashi|qui|dessin|sign|hypothèse|histoire|auteur|pensez|femme/i, reponse: 'Vous avez trouvé la signature, bravo. Setsuko Hayashi. Son patron a signé presque tous ses projets à sa place. Celle-ci est la seule maison où elle a pu écrire son propre nom.' },
      { id: 'argent', texte: 'L’université louerait la maison pour des chercheurs : 58 000 $ par an, avec 15 500 $ de dépenses par an.', motif: /loyer|rapport|revenu|dépens|coût|louer|locataire|taxe|argent|chiffre|combien/i, reponse: 'Mon université cherche une résidence pour ses chercheurs. Elle paierait 58 000 $ par année. L’ingénieur compte 15 500 $ de dépenses annuelles. C’est un locataire ennuyeux, donc excellent.' }],
    investisseur: 'ines2', question: 'Rebonjour! Une maison en béton de 1967, tout le monde me dit que c’est froid et sans valeur. Aidez-moi à les convaincre : qu’est-ce qu’elle a de spécial, et est-elle sécuritaire?', cles: /hayashi|planche|1967|1981|renforc|femme|séisme|armature|bois/i,
    merci: 'La première chercheuse est arrivée hier, avec trois valises de livres. Une plaque porte maintenant le nom de Setsuko Hayashi, près de la porte. Sa fille est venue. Elle n’a rien dit, elle a juste touché le mur.' },
};
export const GENS = {
  edith: { nom: 'Édith Vaillancourt', titre: 'directrice du fonds', couleur: '#b23a2a', voix: ['rounded', 'f', 0.98], qui: 'Soixante ans, de Québec, à Tokyo depuis longtemps. Humour pince-sans-rire. Elle tutoie.' },
  fumiko: { nom: 'Fumiko Gagnon', titre: 'Yanaka', couleur: '#a35a7a', voix: ['buttery', 'f', 0.92], qui: '78 ans, née à Tokyo, veuve d’un homme de Trois-Rivières où elle a vécu trente ans. Français familial de la Mauricie, drôle et tendre. Elle vouvoie.' },
  kenta: { nom: 'Kenta Mori', titre: 'Kanda', couleur: '#2f7a68', voix: ['airy', 'm', 1.06], qui: '29 ans, un an à Chicoutimi : son français vient du Saguenay, oral, enthousiaste (« faque », « ben »). Il vouvoie l’équipe, mais de façon décontractée.' },
  emile: { nom: 'Émile Gauthier', titre: 'potier, Asakusa', couleur: '#7a5a35', voix: ['buttery', 'm', 0.94], qui: '55 ans, potier de Baie-Saint-Paul, contemplatif, images poétiques mais simples, honnête sur l’argent. Il vouvoie.' },
  remi: { nom: 'Rémi Castonguay', titre: 'courtier immobilier', couleur: '#5d5a35', voix: ['rounded', 'm', 1.1], qui: '44 ans, courtier de Laval, vendeur, charmeur, exagère. Il admet la vérité quand on lui montre des preuves avec tact, et devient presque sympathique.' },
  ayako: { nom: 'Ayako Shimizu', titre: 'architecte, Senju', couleur: '#356a9a', voix: ['glassy', 'f', 1], qui: '43 ans, architecte, maîtrise à l’Université Laval. Français québécois soigné, posé, engagé. Elle vouvoie.' },
  madeleine: { nom: 'Madeleine Audet', titre: 'professeure d’histoire de l’architecture', couleur: '#4b4a7d', voix: ['glassy', 'f', 0.94], qui: '63 ans, professeure à Québec, exigeante, bienveillante, langue élégante et ironique. Elle répond par des indices. Elle vouvoie.' },
  therese: { nom: 'Thérèse Simard', titre: 'investisseuse, Saguenay', couleur: '#8a4b2b', voix: ['rounded', 'f', 0.92], qui: 'Retraitée de 70 ans, prudente, chaleureuse, pose des questions franches. Elle vouvoie.' },
  jerome: { nom: 'Jérôme Picard', titre: 'caisse de Rimouski', couleur: '#33507f', voix: ['airy', 'm', 1], qui: 'Gestionnaire de portefeuille, poli, méthodique, inquiet de nature. Il vouvoie.' },
  ines: { nom: 'Inès Belkacem', titre: 'architecte, Québec', couleur: '#8d3f8a', voix: ['glassy', 'f', 1.04], qui: 'Architecte, vive, curieuse, chaleureuse. Elle vouvoie.' },
  thomas: { nom: 'Thomas Gros-Louis', titre: 'conservateur, Wendake', couleur: '#3e6b45', voix: ['buttery', 'm', 0.98], qui: 'Spécialiste de la conservation, calme, rigoureux, enthousiaste quand un lieu a une histoire. Il vouvoie.' },
};
export const personne = (id) => GENS[id.replace(/2$/, '')];
export const OUTILS = {
  loyers: { nom: 'Base de données des loyers', prix: 90, d: 'Montre le rendement habituel du quartier à côté de ton calcul.' },
  releve: { nom: 'Relevé 3D', prix: 170, d: 'Voit derrière les murs : structure, anciennes peintures, armature.' },
  photos: { nom: 'Photographe', prix: 200, d: 'De belles images attirent deux investisseurs de plus par projet.' },
  soiree: { nom: 'Soirée à Québec', prix: 320, d: 'Édith présente tes dossiers en personne : trois investisseurs de plus par projet.' },
};
export const QUARTIER = { nagaya: 5.2, cuivre: 5, kura: 5.4, samourai: 5.1, sento: 4.9, beton: 4.6 };
