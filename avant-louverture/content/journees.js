// Journées 2 et suivantes. Chaque événement est une fiche autonome : en ajouter une suffit pour qu'elle entre dans la rotation.
// quand(e, meteo) limite l'événement ; suite(e) s'exécute à la fin pour laisser une trace dans l'état.
import { HABITUDES } from './menu.js';
import { hasard, saison } from '../js/simulation.js';

export const EVENEMENTS = [
  { id: 'grains-suite', unique: true, quand: (e) => !!e.drapeaux.livraison, priorite: 10, pnj: 'stephane', scene: 'entrepot', heure: '9 h 10',
    ouverture: (e) => e.drapeaux.livraison === 'echange' ? 'Bon! Je l’ai, ton Cabane. Six kilos, je les ai comptés trois fois. Tu veux-tu ouvrir la boîte avant de signer, cette fois-ci encore?' : e.drapeaux.livraison === 'signe' ? 'Ouin… Le bureau dit que c’est signé, faque pour eux autres, c’est réglé. T’as-tu une idée, toi, comment on pourrait arranger ça?' : 'Salut! Pis, le Débâcle, vous l’avez-tu essayé en espresso? Le bureau m’a demandé de vous faire un crédit, mais y manque un papier.',
    brief: (e) => `Suite de l’erreur de livraison du premier jour (issue : ${({ echange: 'échange convenu, tu apportes les bons grains', credit: 'crédit promis, il manque la note écrite sur le bon', signe: 'le bon a été signé sans vérifier, le bureau refuse le crédit' })[e.drapeaux.livraison]}). Trouve avec la personne une façon correcte de régler ça.`,
    buts: [{ id: 'regle', texte: 'ils se sont entendus sur une solution' }], pistes: ['Vérifier avant de signer', 'Proposer d’écrire au bureau ensemble', 'Demander un geste commercial'],
    secours: ['Ça a de l’allure. Écris-moi ça sur le bon, je signe à côté de toi, pis là, y pourront rien dire.', 'T’es en affaires, toi! Bon, je me sauve, j’ai six arrêts avant midi.'],
    suite: (e) => { if (e.drapeaux.livraison !== 'signe') e.stock.espresso += 6; delete e.drapeaux.livraison; } },
  { id: 'tempete', quand: (e, m) => m.ciel === 'neige', pnj: 'maude', scene: 'bar', heure: '7 h 25', message: 'Allô, c’est Maude. L’autobus est pogné au coin Papineau, y a une charrue de travers. T’es-tu capable de partir ça sans moi? Je fais ça vite, promis.',
    ouverture: 'Bon, je suis là! J’ai marché de Papineau à ici, j’ai de la neige jusque dans le cou. Pis, t’as-tu survécu? Conte-moi toute.',
    brief: 'Tu arrives 25 minutes en retard à cause de la tempête. Tu t’en veux. Tu veux savoir comment l’ouverture s’est passée et tu offres de compenser (fermer à sa place, par exemple).', buts: [{ id: 'recit', texte: 'il a raconté l’ouverture' }, { id: 'entente', texte: 'ils ont parlé de l’échange de service' }], pistes: ['Raconter l’ouverture dans l’ordre', 'La rassurer, ou lui dire que c’était rushant', 'Accepter son offre, ou pas'],
    secours: ['T’as fait ça sans personne? OK, je suis impressionnée. Je t’en dois une. Veux-tu que je ferme à ta place, vendredi?', 'Marché conclu. Bon, je me sèche pis j’embarque.'] },
  { id: 'exposition', pnj: 'sarah', scene: 'bar', heure: '10 h 15', ouverture: 'Dis-moi, t’aimes-tu ça, les maquettes? Pas les trains, là, les bâtiments. J’ai une amie qui fait un vernissage jeudi, dans le Mile End. C’est pas snob, je te jure.',
    brief: 'Tu invites sincèrement la personne à un vernissage d’amis, jeudi soir. Elle peut accepter, refuser, hésiter. Tu négocies l’heure et le lieu de rencontre si elle accepte. Tu cherches un mot en français à un moment donné.', buts: [{ id: 'reponse', texte: 'il a accepté ou décliné clairement l’invitation' }], pistes: ['Demander c’est quoi, exactement', 'Accepter et proposer une heure', 'Décliner sans fermer la porte'],
    secours: ['Fair enough. Euh, c’est de bonne guerre, je veux dire. C’est de dix-sept à dix-neuf, y a du vin pas terrible pis des gens gentils.', 'Parfait. Je te garde une place dans mon… comment on dit… mon champ de vision. À plus!'] },
  { id: 'plainte', pnj: 'lucie', scene: 'bar', heure: '8 h 40', ouverture: 'Excuse-moi, là, je veux pas t’achaler, mais j’avais demandé ça au lait d’avoine, pis ça goûte le lait de vache. Mon plus vieux est intolérant, pis on partage.',
    brief: 'La boisson qu’on vient de te servir n’est pas la bonne. Tu es pressée et un peu inquiète, pas méchante. Si on s’excuse et qu’on agit vite, tu te calmes tout de suite. Si on se justifie ou qu’on te contredit, tu te raidis. Tu acceptes un remplacement.', buts: [{ id: 'excuse', texte: 'il a reconnu l’erreur' }, { id: 'solution', texte: 'il a proposé une solution concrète' }], pistes: ['Reconnaître, sans te justifier', 'Dire ce que tu fais, et en combien de temps', 'Offrir un petit quelque chose'],
    secours: ['Ah, merci. C’est pas grave, c’est juste que lui, ça le plie en deux. Ça va-tu être long?', 'Merci. Sérieux, merci. Ailleurs, on m’a déjà dit que j’avais mal goûté.'], effet: 'client' },
  { id: 'parisienne', pnj: 'helene', scene: 'bar', heure: '10 h 05', ouverture: 'Pardon, une question un peu idiote. Le monsieur à la moustache m’a dit : « Ça fait-tu longtemps que vous êtes par icitte? » Et je n’ai pas compris pourquoi il me tutoyait à moitié.',
    brief: 'Tu as buté sur le « -tu » interrogatif et tu as cru à un tutoiement. Tu veux vraiment comprendre. Si l’explication est claire, tu essaies d’en fabriquer un, avec un résultat un peu raide. Si elle est floue, tu poses une question de plus. Tu parles de ta fille qui a pris l’accent.', buts: [{ id: 'explication', texte: 'il a expliqué ce que fait le « -tu »' }], pistes: ['Dire que ce « tu » n’est pas « toi »', 'Donner un exemple avec « il » ou « elle »', 'Lui proposer d’en essayer un'],
    secours: ['Donc, c’est un « est-ce que » qui se serait mis à la fin. Attendez. « Votre café est-tu bon? » C’est ça?', 'Ma fille va hurler de rire. Merci, vous expliquez mieux que mon guide de voyage.'] },
  { id: 'machine', pnj: 'idriss', scene: 'poste', heure: '9 h 45', ouverture: 'Bon. Le groupe de gauche fuit par le côté pendant l’extraction, et Maude jure qu’elle n’a rien fait. Avant que je sorte mes outils : dis-moi ce que tu vois, toi, et depuis quand.',
    brief: 'Le joint du groupe est probablement usé (il durcit avec la chaleur, il se change deux ou trois fois par an). Tu raisonnes à voix haute avec la personne : porte-filtre bien verrouillé? bord du panier propre? marc sur le joint? Tu l’amènes à décrire le problème et à proposer une étape. Tu expliques simplement le joint et la douchette, avec humour sec.', buts: [{ id: 'description', texte: 'il a décrit le problème' }, { id: 'etape', texte: 'il a proposé une vérification ou une solution' }], pistes: ['Décrire où ça coule', 'Proposer de nettoyer le bord du panier', 'Demander si le joint est usé'],
    secours: ['Logique. On essuie le bord du panier, on reverrouille, on observe. Si ça fuit encore, c’est le joint : du caoutchouc cuit, ça ne scelle plus rien.', 'Et c’était le joint. Cinq dollars de caoutchouc, dix minutes. Note la date quelque part, le prochain te remerciera.'], competence: ['entretien', 'Diagnostiquer une fuite au groupe : panier, joint, douchette'] },
  { id: 'menu-saison', pnj: 'genevieve', scene: 'table', heure: '11 h 10', ouverture: 'J’ai besoin d’un palais neuf. J’hésite pour le menu de saison : un latté à l’érable et au sarrasin grillé, ou un genre de café glacé au sapin baumier. Dis-moi ce que tu penses pour vrai, pas ce que je veux entendre.',
    brief: 'Tu veux une opinion argumentée. Tu défends mollement celle que la personne aime le moins, pour voir. Tu parles du coût, du temps de préparation et du risque que ça fasse quétaine. Tu tranches en tenant compte de son avis.', buts: [{ id: 'opinion', texte: 'il a pris position avec une raison' }], pistes: ['Choisir, et dire pourquoi', 'Penser au rush du matin', 'Proposer une troisième idée'],
    secours: ['OK, mais dans le rush, là, à huit heures et quart, tu te vois-tu en train de faire ça dix fois de suite?', 'T’as raison sur un point. Je vais faire un essai cette semaine, pis c’est toi qui goûtes en premier.'] },
  { id: 'confidence', pnj: 'clement', scene: 'personnel', heure: '10 h 50', quand: (e) => e.jour >= 3, ouverture: 'T’as deux minutes? C’est pas pour le travail. C’est Anaïs. On s’appelle tous les soirs, et depuis une semaine, j’ai l’impression qu’on se fait un compte rendu.',
    brief: 'Tu te confies sur ta relation à distance. Tu ne cherches pas une solution, tu cherches quelqu’un qui écoute. Si on te donne des conseils trop vite, tu te refermes un peu. Si on te pose une vraie question, tu t’ouvres.', buts: [{ id: 'ecoute', texte: 'il a écouté et relancé' }], pistes: ['Poser une question avant de conseiller', 'Dire que ça a l’air dur', 'Partager quelque chose de toi, un peu'],
    secours: ['Je ne sais pas. Je crois que j’ai peur qu’elle soit bien, sans moi. Et j’ai peur d’être bien, sans elle.', 'Merci. Ça ne règle rien, mais ça fait du bien de le dire à voix haute. Bon, les tasses ne vont pas se laver toutes seules.'] },
  { id: 'quartier', pnj: 'lucie', scene: 'bar', heure: '10 h 30', ouverture: 'Hé! Samedi, on fait une fête de ruelle, en arrière. Fabienne fait des brioches, Réjean apporte son accordéon, que Dieu nous garde. Le café embarquerait-tu avec un thermos géant?',
    brief: 'Tu organises une fête de ruelle et tu veux que le café participe. Négocie : combien de café, qui vient, à quelle heure, où brancher les choses. Tu es enthousiaste et désorganisée.', buts: [{ id: 'logistique', texte: 'ils ont réglé au moins deux détails concrets' }], pistes: ['Demander combien de personnes', 'Proposer une quantité et une heure', 'Dire que tu dois en parler à Geneviève'],
    secours: ['Une quarantaine, mettons cinquante si y fait beau. On commence à treize heures. Vous auriez-tu une rallonge?', 'T’es une perle. Je note ça sur ma main, je vais l’oublier, rappelle-le-moi.'], evenementCalendrier: 'Fête de ruelle' },
  { id: 'film', pnj: 'theo', scene: 'bar', heure: '10 h 20', ouverture: 'Yo, question bizarre. As-tu quinze minutes après ton shift? J’ai besoin de quelqu’un qui marche dans une ruelle pis qui a l’air d’avoir oublié quelque chose.',
    brief: 'Tu recrutes la personne comme figurant pour ton court métrage en pellicule. Tu expliques la scène, tu diriges trop, tu t’emballes. Négociation légère et drôle.', buts: [{ id: 'reponse', texte: 'il a accepté, refusé ou négocié' }], pistes: ['Demander ce que ton personnage a oublié', 'Poser tes conditions', 'Refuser en proposant quelqu’un d’autre'],
    secours: ['C’est ÇA la question. T’as oublié quoi? Moi, je le sais pas. Toi, tu le sais, mais tu le dis à personne.', 'Malade. On a une prise, la pellicule coûte un bras. Mets ta tuque la plus triste.'] },
];

const MESSAGES = [
  ['maude', 'Bon matin! C’est Maude. J’ai laissé la mouture un peu fine hier soir, goûte avant de servir, là. Pis il reste du ménage à faire en dessous du moulin, scuse.'],
  ['idriss', 'Salut, c’est Idriss. J’ai fermé hier. Le frigo du bas fait un bruit de vieux monsieur, c’est normal. Le lait 2 % expire demain, commence par celui-là.'],
  ['genevieve', 'Allô, c’est Geneviève. Je vais être au café vers dix heures, j’ai rendez-vous pour le bail. Souhaite-moi bonne chance. S’il manque de quoi, écris-moi.'],
  ['clement', 'Salut, c’est Clément. Du coup je suis à la bourre, enfin, dans le jus, on dit? Je m’en viens. Garde-moi un croissant.'],
  ['theo', 'Yo, c’est Théo. Si tu trouves une boîte de film noire dans le frigo, touche pas à ça. C’est pas du lunch. OK, merci, bye.'],
];

/** Le tirage du jour est gardé dans la sauvegarde : reprendre une journée en cours redonne les mêmes gens. */
function piger(e, meteo, pige, rnd) {
  if (e.tirage?.jour !== e.jour) {
    const vus = e.evenementsVus || {}, possibles = EVENEMENTS.filter((v) => (!v.quand || v.quand(e, meteo)) && !(v.unique && vus[v.id]));
    // On prend ce qui n'a pas été vu depuis le plus longtemps ; les suites d'histoire passent devant.
    const ev = possibles.map((v) => ({ v, p: (v.priorite || 0) * 100 - (vus[v.id] || 0) * 3 + (vus[v.id] ? 0 : 200) + rnd() * 4 })).sort((a, b) => b.p - a.p)[0].v;
    const clients = Object.keys(HABITUDES).filter((c) => c !== ev.pnj && !['stephane', 'idriss'].includes(c)).map((c) => [rnd(), c]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]);
    const msg = ev.message ? [ev.pnj, ev.message] : pige(MESSAGES);
    e.tirage = { jour: e.jour, ev: ev.id, msg, clients, collegue: pige(['maude', 'clement', 'idriss'].filter((c) => c !== ev.pnj)), dits: clients.map((c) => pige(HABITUDES[c].dit)) };
  }
  return { ...e.tirage, ev: EVENEMENTS.find((v) => v.id === e.tirage.ev) };
}

/** Compose la journée n à partir de l'état. Même jour, même graine : recharger ne change pas l'horaire. */
export function composerJournee(e, meteo, maintenant = new Date()) {
  const rnd = hasard(`${e.graine}-${e.jour}`), s = saison(maintenant);
  const bar = s === 'hiver' ? 'bar_jour' : s === 'automne' ? 'bar_automne' : 'bar_ete', aube = s === 'hiver' ? 'bar_aube' : bar;
  const neige = meteo.ciel === 'neige' ? 1 : 0, pluie = meteo.ciel === 'pluie' ? 1 : 0;
  const pige = (l) => l[Math.floor(rnd() * l.length)];
  const { ev, msg, clients, collegue, dits } = piger(e, meteo, pige, rnd);
  const scene = ev.scene === 'bar' ? bar : ev.scene;
  const tempsMots = `${meteo.temp > 0 ? '' : 'moins '}${Math.abs(meteo.temp)} dehors, ${({ neige: 'il neige', pluie: 'il mouille', nuageux: 'ciel bas', dégagé: 'ciel dégagé' })[meteo.ciel]}`;
  const etapes = [
    ...(s === 'hiver' ? [{ id: 'arrivee', type: 'scene', scene: 'rue', heure: '6 h 28', lieu: 'Rue Marie-Anne', neige, son: 'rue' }] : [{ id: 'arrivee', type: 'scene', scene: aube, heure: '6 h 28', lieu: 'Café Palier', pluie, son: 'cafe', volume: 0.1 }]),
    { type: 'recit', texte: `Jour ${e.jour}. ${tempsMots[0].toUpperCase() + tempsMots.slice(1)}.${meteo.note ? ' ' + meteo.note : ''} Tu as la clé, maintenant.` },
    { type: 'vocal', de: msg[0], texte: msg[1] },
    { id: 'ouverture', type: 'scene', scene: aube, heure: '6 h 40', lieu: 'Derrière le bar', neige, pluie, son: 'cafe', volume: 0.12 },
    { type: 'espresso', mode: 'jour', pnj: null },
    ...clients.flatMap((c, i) => [
      { id: 'client' + i, type: 'scene', scene: bar, heure: ['7 h 12', '7 h 50', '8 h 20'][i], lieu: 'Derrière le bar', neige, pluie, son: 'cafe', volume: 0.3 },
      { type: 'client', pnj: c, ouverture: dits[i], commande: HABITUDES[c].commande,
        brief: `Tu passes prendre ta commande habituelle. Deux ou trois répliques de jasette naturelle : reprends quelque chose de tes souvenirs avec cette personne ou de ta vie du moment. Ne t’attarde pas, il y a du monde.`,
        buts: [{ id: 'commande', texte: 'il a pris ou confirmé la commande' }], pistes: ['Reprendre la commande dans tes mots', 'Demander des nouvelles de la dernière fois', 'Dire combien de temps ça va prendre'],
        secours: ['C’est ça. Pis toi, ça va-tu? T’as l’air en forme, pour l’heure qu’il est.', 'Bon, je te laisse travailler. Merci, là!'], max: 4 } ]),
    { id: 'evenement', type: 'scene', scene, heure: ev.heure, lieu: ({ entrepot: 'L’entrepôt', personnel: 'La salle du personnel', table: 'La table du fond', poste: 'Le poste espresso' })[ev.scene] || 'Derrière le bar', neige, pluie, son: 'cafe', volume: 0.2 },
    { type: 'entre', pnj: ev.pnj, x: ev.scene === 'entrepot' ? 1330 : 960, par: ev.scene === 'bar' ? 'porte' : 'fondu' },
    { id: 'ev-' + ev.id, type: 'parle', pnj: ev.pnj, evenement: ev.id, lieu: 'au café Palier, vers ' + ev.heure, ouverture: ev.ouverture, brief: ev.brief, buts: ev.buts, pistes: ev.pistes, secours: ev.secours, max: 9, memoire: true },
    ...(ev.competence ? [{ type: 'competence', id: ev.competence[0], texte: ev.competence[1] }] : []),
    { id: 'creuse', type: 'scene', scene: bar, heure: '11 h 05', lieu: 'Derrière le bar', neige, pluie, son: 'cafe', volume: 0.2 },
    { type: 'libre', consigne: 'L’heure creuse. Va jaser, ou laisse faire.', facultatif: true, gens: {
      personnel: { pnj: collegue, x: 1050, ouverture: null, brief: 'Heure creuse, vous êtes en pause tous les deux. Parle de ce qui se passe dans ta vie en ce moment, ou reprends une conversation passée. Aucune visée pédagogique : une vraie jasette de collègues.', buts: [{ id: 'jase', texte: 'ils ont eu un vrai échange' }], pistes: ['Demander des nouvelles', 'Raconter ta matinée', 'Parler de ta fin de semaine'], secours: ['Ouf, la matinée! Assis-toi donc. Quoi de neuf, de ton bord?', 'Ouais, je comprends. On s’en reparle, faut que j’y retourne.'], max: 7 } } },
    { type: 'bilan' },
  ];
  return { titre: `Jour ${e.jour}`, etapes };
}
