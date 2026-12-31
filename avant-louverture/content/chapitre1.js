// Chapitre 1 : l'essai. Une suite d'étapes lues par js/regie.js. Aucune logique ici, seulement ce qui se passe et ce qui se dit.
// Les textes peuvent être des fonctions de l'état `e` ; e.acc(m, f, n) choisit l'accord du joueur.
const G = 'genevieve', M = 'maude', C = 'clement', R = 'rejean', N = 'nadia', S = 'stephane';

export const CHAPITRE1 = {
  titre: 'L’essai',
  etapes: [
    // ——— 1. Dehors ———
    { id: 'rue', type: 'scene', scene: 'rue', heure: '6 h 04', lieu: 'Rue Marie-Anne, Plateau-Mont-Royal', neige: 1, son: 'rue' },
    { type: 'recit', texte: 'Moins dix-huit. Il a neigé toute la nuit et personne n’a encore passé la gratte. Tu as une entrevue à six heures et quart.' },
    { type: 'telephone', de: G, messages: ['Salut! C’est Geneviève, du café Palier. La porte d’en avant est barrée, cogne fort, je suis en arrière.', 'Fais attention, c’est glissant en titi devant chez nous.'] },
    { type: 'explore', consigne: 'Regarde autour, puis cogne à la porte.', points: [
      { x: 1010, y: 590, nom: 'La vitrine', texte: 'Les globes sont allumés, mais il n’y a personne. L’affiche « On cherche quelqu’un » est encore dans le coin.' },
      { x: 715, y: 720, nom: 'Le vélo', texte: 'Un vélo oublié là depuis novembre. La gratte est passée dessus au moins une fois.' },
      { x: 265, y: 500, nom: 'L’escalier', texte: 'Un escalier en colimaçon, glacé. Le palier, c’est là où on dépose ses sacs d’épicerie avant de chercher ses clés. D’où le nom du café, peut-être.' },
      { x: 1350, y: 600, nom: 'Cogner à la porte', sortie: true, son: 'cogne' } ] },
    { type: 'entre', pnj: R, x: 1330, par: 'fondu' },
    { id: 'rejean-dehors', type: 'parle', pnj: R, lieu: 'devant le café, à –18, avant l’ouverture',
      ouverture: 'C’est pas encore ouvert, là. Ils ouvrent à sept heures. Vous attendez-tu quelqu’un?',
      brief: 'Tu attends l’ouverture avec ton journal, comme chaque matin, trop tôt. Tu vois quelqu’un d’inconnu cogner. Tu es curieux et un peu taquin. Deux ou trois répliques de jasette sur le froid et la raison de sa présence, puis Geneviève arrive ouvrir et tu lui souhaites bonne chance.',
      buts: [{ id: 'raison', texte: 'le joueur a dit pourquoi il est là (une entrevue)' }, { id: 'jasette', texte: 'il a répondu à une petite remarque (le froid, le quartier, le café)' }],
      pistes: ['Dire que tu viens pour une entrevue', 'Dire un mot sur le froid', 'Lui demander s’il vient souvent'],
      secours: ['Une entrevue! À six heures du matin, par un froid de même. Ben coudonc. Geneviève niaise pas. Avez-vous frette, au moins?', 'Moi, ça fait neuf ans que je viens. Le bonhomme à la chaise du fond, c’est moi. Tenez, je l’entends qui débarre la porte. Bonne chance, là. Restez vous-même, elle haït les menteries.'], max: 4 },
    { type: 'son', son: 'porte' },

    // ——— 2. L'entrevue ———
    { id: 'entrevue', type: 'scene', scene: 'table', heure: '6 h 15', lieu: 'Café Palier, la table du fond', son: 'cafe', volume: 0.12 },
    { type: 'entre', pnj: G, x: 960, par: 'fondu' },
    { type: 'dit', pnj: G, texte: (e) => `Entre, entre, tu vas geler. Moi, c’est Geneviève. Assis-toi, je t’ai fait un filtre. T’as trouvé ça ${e.acc('correct', 'correct', 'correct')}, le chemin?` },
    { id: 'entrevue-parle', type: 'parle', pnj: G, lieu: 'à la table du fond, café encore fermé, deux tasses de filtre entre vous',
      ouverture: 'Bon. J’ai lu ton CV, mais un CV, ça parle pas fort. Conte-moi donc ça dans tes mots : t’es qui, toi, pis qu’est-ce qui t’amène ici?',
      brief: `Tu fais passer une vraie entrevue pour un poste de barista. Une question à la fois, en rebondissant sur ce que la personne vient de dire avec une question de suivi précise quand sa réponse est vague ou intéressante. Couvre dans un ordre naturel : qui elle est, son expérience (même hors café), pourquoi un café et pourquoi ici, ses disponibilités, puis une mise en situation improvisée (par exemple : samedi 10 h, huit personnes en ligne, quelqu’un rapporte son latté froid et ton collègue est parti en pause). Tu es exigeante mais humaine; tu peux être surprise, amusée ou sceptique. Si la réponse est contradictoire, relève-le. Quand tout est couvert, propose un essai payé tout de suite, jusqu’à l’avant-midi, et demande si ça lui va.`,
      buts: [
        { id: 'presentation', texte: 'il s’est présenté' }, { id: 'experience', texte: 'il a parlé de son expérience' }, { id: 'motivation', texte: 'il a dit pourquoi un café, ou pourquoi celui-ci' },
        { id: 'dispos', texte: 'il a donné ses disponibilités' }, { id: 'situation', texte: 'il a répondu à une mise en situation' }, { id: 'essai', texte: 'il a répondu à l’offre d’essai' } ],
      pistes: ['D’où tu viens, depuis quand tu es à Montréal', 'Un travail où il fallait garder son calme', 'Ce que tu aimes dans un café de quartier', 'Tes matins, tes fins de semaine', 'Qui servir en premier, et quoi dire à la file', 'Accepter l’essai, ou demander combien c’est payé'],
      secours: ['OK. Pis côté expérience? Je parle pas juste de café, là. Une job où t’as été dans le jus, où ça courait partout.', 'Je comprends. Mais pourquoi un café? Y a des jobs plus payantes pis moins salissantes.', 'C’est bon, ça. Parlons horaire, d’abord. J’ouvre à sept heures, sept jours. T’es disponible quand, toi? Les matins, ça te fait-tu peur?', 'Parfait. Je t’en donne une vraie. Samedi, dix heures, huit personnes en ligne. Un monsieur rapporte son latté : y est froid. Maude vient de partir en pause. Tu fais quoi, en premier?', 'J’aime ça. T’as pas récité, au moins. Écoute, moi, je crois à ça, les essais. T’as-tu quelques heures devant toi, là, maintenant? C’est payé, évidemment.', 'Bon ben, c’est réglé. Viens, je te fais faire le tour avant que Maude arrive.'], max: 14, memoire: true },
    { type: 'drapeau', cle: 'essai', valeur: true },

    // ——— 3. Le tour ———
    { id: 'tour', type: 'scene', scene: 'bar_aube', heure: '6 h 32', lieu: 'Derrière le bar', son: 'cafe', volume: 0.14, neige: 0.6 },
    { type: 'entre', pnj: G, x: 640, par: 'fondu' },
    { type: 'dit', pnj: G, texte: 'Ça, c’est ta vue. Tu vas la connaître par cœur. La porte à droite, les habitués à gauche, pis la caisse à portée de main. Promène-toi un peu, je te suis.' },
    { type: 'visite', consigne: 'Fais le tour du café. Prends ton temps.', depart: 'bar_aube', requis: ['poste', 'cuisine', 'entrepot', 'personnel'], lieux: {
      poste: { pnj: G, texte: 'La machine, le moulin, le tasseur. On fait tout à la main, pis on goûte tout. Touche à rien, Maude va te montrer. Elle est bonne, mais elle a pas de patience pour le gaspillage de grains.',
        points: [{ x: 1168, y: 450, nom: 'Le manomètre', texte: 'L’aiguille est à zéro. En extraction, elle monte à neuf bars.' }, { x: 420, y: 300, nom: 'La trémie', texte: 'De l’espresso « Cabane », torréfié il y a neuf jours. Les grains sont mats, presque roux.' }] },
      cuisine: { pnj: 'fabienne', texte: 'Ah, c’est toi, l’essai. Fabienne. Les croissants arrivent à six heures, les amandes à six heures et quart. Tu les prends avec la pince, jamais avec les doigts. Je le dis une fois.',
        points: [{ x: 1075, y: 850, nom: 'Le plateau', texte: 'Croissants au beurre, croissants aux amandes. Il y en a douze de chaque sorte.' }, { x: 1565, y: 680, nom: 'L’évier', texte: 'Une note collée : « La tasse que tu laisses traîner, c’est quelqu’un d’autre qui la lave. — M. »' }] },
      entrepot: { pnj: G, texte: 'L’entrepôt. Les livraisons rentrent par la ruelle. Règle numéro un : on ouvre les boîtes avant de signer. Toujours. J’ai payé pour l’apprendre.',
        points: [{ x: 330, y: 380, nom: 'Les tablettes', texte: (e) => `Il reste ${e.stock.espresso} kilos d’espresso, ${e.stock.avoine} cartons d’avoine, ${e.stock['2 %']} litres de lait. Ça descend vite en hiver.` }, { x: 1440, y: 560, nom: 'La ruelle', texte: 'Des hangars, des cordes à linge gelées, des traces de chat dans la neige.' }] },
      personnel: { pnj: C, texte: 'Oh, salut! Clément. Je suis nouveau aussi, enfin, trois semaines. Si tu trouves des bottes du quarante-deux, elles sont à moi, et elles sont trop petites.',
        points: [{ x: 1470, y: 420, nom: 'Le babillard', panneau: 'horaire', texte: 'L’horaire de la semaine, écrit au crayon à mine. Il y a une case vide, sans nom.' }, { x: 1450, y: 860, nom: 'Le fauteuil', texte: 'Le meilleur siège de la bâtisse. Quelqu’un y a oublié un roman, ouvert à plat, page 112.' }] },
      terrasse: { texte: null, points: [{ x: 545, y: 690, nom: 'La pelle', texte: 'La pelle officielle du café. Sur le manche, au feutre : « À qui le tour? »' }, { x: 1236, y: 330, nom: 'Le clocher', texte: 'Les cloches ne sonnent plus, mais tout le monde s’oriente dessus.' }] } } },

    // ——— 4. L'espresso ———
    { id: 'espresso', type: 'scene', scene: 'bar_aube', heure: '6 h 48', lieu: 'Derrière le bar', son: 'cafe', volume: 0.14, neige: 0.6 },
    { type: 'son', son: 'porte' },
    { type: 'entre', pnj: M, x: 1000, par: 'porte' },
    { type: 'dit', pnj: M, texte: 'Salut! Maude. Scuse, le bus avançait pas. C’est toi qui fais l’essai? Cool. As-tu déjà fait un espresso sur une vraie machine, toi?' },
    { id: 'maude-avant', type: 'parle', pnj: M, lieu: 'derrière le bar, douze minutes avant l’ouverture',
      brief: 'Tu rencontres la personne en essai. Tu veux savoir vite si elle a déjà fait de l’espresso et ce qu’elle sait. Tu la mets à l’aise avec une blague. Un ou deux échanges, puis tu l’amènes à la machine : « Viens, on va régler le moulin. »',
      buts: [{ id: 'niveau', texte: 'il a dit s’il a déjà fait de l’espresso' }], pistes: ['Dire ce que tu sais déjà faire', 'Avouer que tu pars de zéro', 'Lui demander par où on commence'],
      secours: ['Parfait, on part de là. Oublie les capsules pis les machines à boutons. Ici, y a trois affaires qui comptent : combien de café, combien en tasse, en combien de temps. Viens, on va régler le moulin.'], max: 3, sansOuverture: true },
    { type: 'espresso', mode: 'tutoriel', pnj: M },
    { type: 'competence', id: 'espresso', texte: 'Régler un moulin : dose, rendement, temps' },

    // ——— 5. Première cliente ———
    { id: 'cliente', type: 'scene', scene: 'bar_jour', heure: '7 h 06', lieu: 'Derrière le bar', son: 'cafe', volume: 0.3, neige: 0.35 },
    { type: 'entre', pnj: M, x: 420, par: 'fondu', petit: true },
    { type: 'dit', pnj: M, texte: 'On est ouverts. Tiens, c’est Nadia, elle sort de l’hôpital. Prends sa commande, moi, je te surveille du coin de l’œil. Regarde-la elle, pas la caisse.' },
    { type: 'client', pnj: N, ouverture: 'Allô. Oh, un nouveau visage! Je vais te prendre un latté au lait d’avoine, s’il te plaît. J’ai fini ma quatrième nuit, faque… fais-le bon.',
      commande: [{ id: 'latte', lait: 'avoine', emporter: false }], cache: 'emporter',
      brief: 'Tu commandes un latté au lait d’avoine. Tu n’as PAS précisé si c’est pour ici ou pour emporter : si on te le demande, c’est pour ici, tu veux t’asseoir. Si on ne te le demande pas et que la conversation se termine, tant pis, tu ne le précises pas. Tu es épuisée mais contente de voir une nouvelle personne; tu demandes son nom.',
      buts: [{ id: 'commande', texte: 'il a confirmé ou reformulé la commande' }, { id: 'format', texte: 'il a demandé si c’est pour ici ou pour emporter', facultatif: true }],
      pistes: ['Saluer et reprendre la commande dans tes mots', 'Demander : pour ici ou pour emporter?', 'Dire ton prénom'],
      secours: ['Oui, c’est ça, latté avoine. Je vais m’asseoir un peu, finalement, mes jambes en peuvent plus. Pis toi, c’est quoi ton nom?', 'Enchantée. Prends ton temps, hein, moi, j’ai nulle part où aller à part mon lit.'], lecon: 'lait' },
    { type: 'client', pnj: R, ouverture: 'Tiens donc! On se connaît, nous autres. Vous l’avez eue, la job? Ben, tant qu’à y être : comme d’habitude.',
      commande: [{ id: 'filtre', emporter: false }],
      brief: 'Tu dis « comme d’habitude » exprès, pour voir ce que la nouvelle personne va faire. Ton habitude : un filtre avec un nuage de lait, dans une vraie tasse, pour ici. Tu ne le dis que si elle te le demande, et tu es content qu’elle demande. Si elle fait semblant de savoir, tu la laisses faire avec un sourire en coin.',
      buts: [{ id: 'clarifie', texte: 'il a demandé ce que « comme d’habitude » veut dire, ou le sait maintenant' }], pistes: ['Demander ce que c’est, son habitude', 'Lui raconter comment s’est passée l’entrevue'],
      secours: ['Ha! Bonne réponse : vous demandez. Le dernier, y a fait semblant de savoir, y m’a servi un thé. Un filtre, un nuage de lait, dans une vraie tasse. Pis ma place, c’est celle du fond.'] },

    // ——— 6. La livraison ———
    { id: 'livraison', type: 'scene', scene: 'entrepot', heure: '9 h 20', lieu: 'L’entrepôt', son: 'rue', volume: 0.12, neige: 0.3 },
    { type: 'entre', pnj: S, x: 1330, par: 'fondu' },
    { type: 'dit', pnj: S, texte: 'Salut ben! Stéphane, de chez Bassin. T’es du nouveau monde, toi! J’ai deux boîtes pour vous autres. Une petite signature icitte pis je me sauve, j’suis parqué en double.' },
    { type: 'livraison', pnj: S },
    { type: 'competence', id: 'reception', texte: 'Recevoir une livraison : ouvrir, compter, comparer, puis signer' },

    // ——— 7. L'heure creuse ———
    { id: 'creuse', type: 'scene', scene: 'bar_jour', heure: '10 h 40', lieu: 'Derrière le bar', son: 'cafe', volume: 0.22, neige: 0.2 },
    { type: 'entre', pnj: M, x: 560, par: 'fondu' },
    { type: 'dit', pnj: M, texte: 'OK, ça s’est calmé. Prends ton quinze minutes, t’as l’air d’avoir couru un marathon. Va jaser au monde, fais pas ton sauvage.' },
    { type: 'libre', consigne: 'Ta pause. Va voir qui tu veux, puis reviens au bar.', gens: {
      personnel: { pnj: C, x: 1050, ouverture: 'Ah, tu tombes bien. J’ai une question de vocabulaire. Hier, un client m’a dit qu’il était « tanné ». J’ai répondu que ça lui allait bien. J’ai fait une bêtise, non?',
        brief: 'Tu es en pause, tu as froid aux pieds. Tu racontes ta gaffe avec « tanné » (tu croyais que c’était « bronzé »). Tu demandes à la personne comment elle vit la langue d’ici. Si la conversation s’y prête, tu mentionnes ta blonde Anaïs, restée à Nantes. Une vraie conversation entre collègues, sans leçon.', buts: [{ id: 'jase', texte: 'ils ont eu un vrai échange' }], pistes: ['Lui expliquer « tanné »', 'Raconter une de tes propres gaffes', 'Lui demander si l’hiver est dur'],
        secours: ['Oh non. Donc il en avait marre, et moi, je l’ai félicité pour son bronzage. En plein hiver. Et toi, tu t’y fais, à la langue d’ici?', 'C’est ça qui est drôle : je comprends tous les mots, et pas la phrase. Bon, je te laisse te réchauffer. Merci de ne pas avoir trop ri.'], max: 6 },
      cafe: { pnj: M, x: 560, ouverture: 'Faut que je te demande quelque chose. Mettons que tu visites un quatre et demie samedi, rue Drolet, pis que le loyer est vraiment, vraiment bas. Tu te méfies-tu, ou tu signes?',
        brief: 'Ton coloc déménage et tu cherches un appartement. Tu demandes un vrai avis. Tu argumentes, tu blagues, tu t’inquiètes un peu. Tu pourrais demander à la personne où elle habite, elle.', buts: [{ id: 'avis', texte: 'il a donné son avis sur l’appartement' }], pistes: ['Dire si tu te méfierais, et pourquoi', 'Lui demander ce qui ne va pas avec le loyer', 'Raconter où tu habites'],
        secours: ['C’est exactement ça que ma mère dit. En même temps, à ce prix-là, je pourrais quasiment me payer des légumes. Toi, tu habites où, dans quel coin?', 'OK. Je vais le visiter, mais je vais sentir les murs. Je te redonne des nouvelles, promis.'], max: 6 },
      terrasse: { pnj: R, x: 1080, ouverture: 'Vous prenez l’air? Moi, je prends mon courage. Trois étages, un escalier glacé, pis un genou qui veut rien savoir.',
        brief: 'Tu dois rentrer chez toi, juste en face, et l’escalier glacé t’inquiète, mais tu ne veux pas qu’on te prenne en pitié. Si la personne offre de l’aide avec tact, tu finis par accepter un bras jusqu’à la porte. Tu parles un peu de ton ancien métier de typographe.', buts: [{ id: 'escalier', texte: 'ils ont parlé de l’escalier ou d’un coup de main' }], pistes: ['Offrir ton bras, sans insister', 'Lui demander depuis quand il habite là', 'Le faire parler de son ancien métier'],
        secours: ['Je dis pas non à un bras. Mais juste jusqu’en bas, là. Le reste, je le connais marche par marche.', 'Merci. Vous savez, au journal, je plaçais les lettres une par une. On apprend la patience. L’escalier, c’est pareil. À demain, peut-être.'], max: 6 } } },

    // ——— 8. Fin de l'essai ———
    { id: 'fin', type: 'scene', scene: 'table', heure: '11 h 30', lieu: 'La table du fond', son: 'cafe', volume: 0.18 },
    { type: 'entre', pnj: G, x: 960, par: 'fondu' },
    { id: 'offre', type: 'parle', pnj: G, lieu: 'à la même table que ce matin, fin de l’essai',
      ouverture: 'Bon, assis-toi deux minutes. Avant que je te dise ce que j’en pense, moi, je veux savoir : toi, t’as trouvé ça comment, ta matinée?',
      brief: 'Tu fais le bilan de l’essai. Appuie-toi sur les FAITS de la matinée pour dire une chose précise que tu as aimée et une à travailler. Puis tu offres la job : 18,50 $ de l’heure plus les pourboires, et tu demandes si la personne peut rentrer demain matin à six heures et demie. Laisse-la négocier ou poser des questions.',
      buts: [{ id: 'bilan', texte: 'il a dit comment il a trouvé sa matinée' }, { id: 'reponse', texte: 'il a répondu à l’offre pour demain' }], pistes: ['Dire ce qui a été difficile, honnêtement', 'Demander combien d’heures par semaine', 'Accepter, ou proposer une autre heure'],
      secours: ['J’aime mieux ça qu’un « super ». Moi, j’ai vu quelqu’un qui écoute. Le reste, ça se pratique. Je t’offre la job : dix-huit et cinquante de l’heure, plus les pourboires. T’es-tu capable de rentrer demain matin, six heures et demie?', 'Parfait. On te met dans l’horaire, au crayon à mine pour une semaine, pis après, au stylo. Rentre te réchauffer. À demain.'], max: 6, memoire: true, faits: true },
    { type: 'drapeau', cle: 'embauche', valeur: true },
    { type: 'bilan' },
  ],
};
