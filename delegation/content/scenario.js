// La journée du lundi 1er février. t : minutes depuis minuit. si : condition. Tout le texte fixe est ici.
import { probleme } from '../js/regles.js';
export const EVENEMENTS = [
  { id: 'nuit', t: 0, genre: 'courriel', de: 'haruka', heure: 1210 - 1440, objet: 'Visite à Montréal, 15 au 19 février', corps: () => `Bonjour,

Je suis l’adjointe de M. Morita. On m’a dit que vous organisiez la visite à Montréal, et je vous en remercie.

Voici les noms exacts des voyageurs, comme au passeport :
MORITA Kenji, directeur de la production
FUJIMOTO Aya, responsable du design
SANO Daichi, ingénieur

Mme Fujimoto est végétarienne. M. Morita préfère une place côté allée. Ils partiront tous les trois de Tokyo le lundi 15.

Avec le décalage horaire, serait-il possible de ne rien prévoir avant 10 h le mardi?

Je suis à Vancouver pour un salon et je prends l’avion ce soir. Il me faudrait l’itinéraire complet avant 17 h, heure de Montréal.

よろしくお願いします
Haruka Ishii` },
  { id: 'bienvenue', t: 0, genre: 'courriel', de: 'naoko', heure: 531, objet: 'Ta première journée', corps: (e) => `Salut ${e.prenom},

Bienvenue chez Papiers Sorano! Ton ordi est prêt. J’ai mis tout ce qui touche la visite de Tokyo dans « Dossier », avec un bloc-notes pour toi. Sers-t’en, l’information arrive de partout.

Les vols, l’hôtel et le transport se réservent dans « Voyages ». Pour les salles, c’est « Salles ». Chez Odile, ils prennent juste les réservations par téléphone.

Luc t’a laissé un message vocal ce matin. Commence par ça.

Si tu veux que je relise un courriel avant de l’envoyer, dis-le-moi. J’ai fait relire les miens pendant deux ans, y a pas de gêne.

Naoko
poste 12` },
  { id: 'vocal-luc', t: 0, genre: 'vocal', de: 'luc', heure: 522, texte: (e) => `Salut ${e.prenom}, c’est Luc. Écoute, je suis sur la route, sur le mains libres, je rentre vers onze heures et demie. Bon. La visite de Tokyo, c’est toi qui t’en occupes. Ils sont trois. Ils arrivent le lundi 15, pis ils repartent le vendredi. Lundi soir, on soupe ensemble chez Odile : eux trois, moi, pis Naoko. À sept heures, pas plus tard, ils vont être fatigués du voyage. Mardi avant-midi, c’est la rencontre de démarrage. Ça prend la grande salle, on va être huit, pis j’ai besoin de l’écran. Mercredi, on les amène à l’usine, à Trois-Rivières. Jeudi, un petit bilan en après-midi, une heure, avant trois heures. Faque regarde ça, pis tiens-moi au courant. Merci, bye!` },
  { id: 'jade-allo', t: 543, genre: 'texto', de: 'jade', texte: (e) => `Allô ${e.prenom}! C’est Jade, à la réception. Ta première journée, pis ils te donnent déjà Tokyo? 😅 Ça va-tu?`.replace(' 😅', '') },
  { id: 'budget', t: 556, genre: 'courriel', de: 'solange', objet: 'Dossier VIS-0215 : plafonds', corps: () => `Bonjour,

Pour la visite du 15 février, utilisez le numéro de dossier VIS-0215 dans toutes vos réservations. Sans lui, le système les refuse.

Plafonds à respecter :
Avion : 2 400 $ par personne, aller-retour
Hôtel : 240 $ la nuit, par chambre
Transport en région : 700 $ au total

Pour dépasser un plafond, il me faut une raison, pas seulement un montant.

Merci,
Solange Thibodeau
Finances` },
  { id: 'naoko-jp', t: 580, genre: 'texto', de: 'naoko', texte: () => 'お疲れさまです! Tu vas voir ça souvent ici, c’est notre « salut » de bureau. T’as trouvé tes affaires? Par quoi tu commences?' },
  { id: 'marc-salle', t: 612, genre: 'texto', de: 'marc', si: (e) => !e.drap.salle_cedee, texte: () => 'Hey, on s’est pas encore croisés. Marc-Antoine, aux ventes. J’ai vu passer ton nom dans le système de salles. Juste te dire : mardi le 16, la grande salle, c’est à moi.' },
  { id: 'jade-diner', t: 655, genre: 'texto', de: 'jade', texte: () => 'On va dîner à midi, moi pis Marc. Y a une place de soupes à côté. Tu viens-tu?' },
  { id: 'luc-passe', t: 692, genre: 'visite', de: 'luc', texte: (e) => `Ah, ${e.prenom}! Enfin, je te vois en personne. Excuse-moi pour ce matin, la 15 était bloquée ben raide. Faque, raconte-moi ça : c’est rendu où, la visite?` },
  { id: 'genou', t: 742, genre: 'courriel', de: 'haruka', objet: 'M. Morita : une précision importante', corps: (e) => `Bonjour ${e.prenom},

M. Morita s’est blessé au genou ce week-end. Ce n’est pas grave, mais il ne peut pas prendre d’escaliers, ni marcher plus de dix minutes. Une correspondance trop courte serait donc difficile pour lui.

Pourriez-vous vérifier que l’hôtel et les vols conviennent toujours?

Je suis désolée de vous prévenir si tard.
Haruka Ishii` },
  { id: 'naoko-cadeau', t: 815, genre: 'visite', de: 'naoko', texte: () => 'T’as deux minutes? Je pensais aux omiyage, les petits cadeaux pour les visiteurs. L’an passé, Luc a offert des tuques du Canadien. C’était… un choix. Toi, tu leur donnerais quoi qui vient vraiment d’ici?' },
  { id: 'luc-relance', t: 905, genre: 'texto', de: 'luc', texte: () => 'Je m’en vais en réunion jusqu’à la fin de la journée. On est-tu corrects pour lundi, ou il te manque de quoi?' },
  { id: 'relance', t: 975, genre: 'courriel', de: 'haruka', si: (e) => !e.drap.itineraire, objet: 'Itinéraire : avez-vous pu avancer?', corps: (e) => `Bonjour ${e.prenom},

Je me permets de vous relancer. J’embarque dans moins d’une heure et j’aimerais transmettre à M. Morita les vols, l’hôtel, le dîner du lundi et l’horaire de la semaine.

Merci d’avance,
Haruka Ishii` },
];
// Ce que les réservations provoquent, quelques minutes plus tard.
export const SUITES = {
  vols: (e) => { const p = probleme(e, 'vols'); return p === 'noms' ? { de: 'haruka', objet: 'Noms sur les billets', corps: `Bonjour ${e.prenom},\n\nJ’ai reçu la confirmation, merci. Par contre, un des noms ne correspond pas au passeport. Même une lettre peut poser problème à l’embarquement. Pouvez-vous refaire la réservation avec les noms de mon premier courriel?\n\nHaruka Ishii` }
    : p === 'escale' ? { de: 'haruka', objet: 'Correspondance à Toronto', corps: `Bonjour ${e.prenom},\n\nMerci pour les billets. Une chose m’inquiète : cinquante minutes à Toronto, avec la douane et les bagages, c’est très juste. Si M. Morita rate son vol, il ratera aussi le dîner. Existe-t-il une autre possibilité?\n\nHaruka Ishii` }
    : p === 'tard' ? { de: 'luc', objet: 'Vols', corps: `Salut,\n\nJe viens de voir la confirmation. Ils arrivent à 20 h 40? On soupe à sept heures! Regarde donc s’il y a autre chose, même un peu plus cher.\n\nLuc` }
    : p === 'approbation' ? { de: 'solange', objet: 'Votre réservation dépasse le plafond', corps: `Bonjour,\n\nJe vois une réservation à 2 780 $ par personne. Le plafond est de 2 400 $. Elle reste en attente tant que je n’ai pas une bonne raison de l’approuver. Laquelle est-ce?\n\nSolange Thibodeau` }
    : { de: 'haruka', objet: 'Billets reçus', corps: `Bonjour ${e.prenom},\n\nLes billets sont bien arrivés, et l’horaire convient à tout le monde. ありがとうございます\n\nHaruka Ishii` }; },
  hotel: (e) => { const p = probleme(e, 'hotel'); return p === 'approbation' ? { de: 'solange', objet: 'Hôtel : au-dessus du plafond', corps: 'Bonjour,\n\nCet hôtel coûte 318 $ la nuit et le plafond est de 240 $. Qu’est-ce qui justifie la différence? D’ici là, la réservation reste en attente.\n\nSolange Thibodeau' }
    : p === 'dates' ? { de: 'naoko', objet: 'Dates de l’hôtel', corps: 'Salut,\n\nJe regarde la confirmation de l’hôtel et je pense que les dates ou le nombre de chambres ne marchent pas. Ils sont trois, ils arrivent le 15 et ils repartent le 19. Tu peux réserver de nouveau, ça remplace l’ancienne.\n\nNaoko' } : null; },
};
export const VOLS = [
  { id: 'direct', cie: 'Kitakaze Airways', trajet: 'Tokyo (NRT) → Montréal (YUL)', dep: '17 h 05', arr: '16 h 05', duree: '13 h', escale: 'Direct', prix: 2780, arrMin: 965 },
  { id: 'bon', cie: 'Air Boréal', trajet: 'Tokyo (HND) → Montréal (YUL)', dep: '15 h 40', arr: '17 h 15', duree: '15 h 35', escale: '1 escale : Toronto, 1 h 50', prix: 2290, arrMin: 1035 },
  { id: 'court', cie: 'Air Boréal', trajet: 'Tokyo (HND) → Montréal (YUL)', dep: '16 h 25', arr: '17 h 00', duree: '14 h 35', escale: '1 escale : Toronto, 0 h 50', prix: 1980, arrMin: 1020 },
  { id: 'long', cie: 'Transpacifique', trajet: 'Tokyo (NRT) → Montréal (YUL)', dep: '14 h 20', arr: '20 h 40', duree: '20 h 20', escale: '2 escales : Vancouver, Toronto', prix: 1760, arrMin: 1240 },
];
export const HOTELS = [
  { id: 'carre', nom: 'Hôtel du Carré', prix: 214, marche: 6, ascenseur: true, note: 'Déjeuner dès 6 h 30, inclus. Chambres calmes côté cour.' },
  { id: 'auberge', nom: 'Auberge des Tisserands', prix: 168, marche: 4, ascenseur: false, note: 'Maison de 1890, pleine de charme. Chambres au troisième étage, accès par l’escalier.' },
  { id: 'cartier', nom: 'Le Grand Cartier', prix: 318, marche: 9, ascenseur: true, note: 'Spa, piscine et vue sur le mont Royal. Déjeuner en supplément.' },
  { id: 'suites', nom: 'Suites du Bassin', prix: 189, marche: 26, ascenseur: true, note: 'Cuisinette dans chaque chambre. Station de métro à huit minutes.' },
];
export const ROUTE = [
  { id: 'minibus', nom: 'Minibus avec chauffeur', prix: 640, note: 'Huit places, pneus d’hiver, porte à porte. Départ du bureau à 8 h, retour vers 17 h.' },
  { id: 'auto', nom: 'Location d’une fourgonnette', prix: 145, note: 'Sept places. Un conducteur avec permis québécois est exigé.' },
  { id: 'taxi', nom: 'Deux taxis, aller-retour', prix: 920, note: 'Attente sur place facturée à l’heure.' },
];
export const APPELS = {
  odile: () => 'Chez Odile, bonjour! Ici Karim. Restez pas en ligne si c’est pour ce soir, on est complets. Sinon, qu’est-ce que je peux faire pour vous?',
  naoko: () => 'Oui, Naoko. Qu’est-ce qui se passe?', luc: () => 'Oui allô, Luc! Parle-moi.', solange: () => 'Finances, Solange Thibodeau.', marc: () => 'Marc-Antoine, bonjour! Ah, c’est toi. Qu’est-ce que je peux faire pour toi?', jade: () => 'Réception, c’est Jade! Ah, allô, toi.',
};
export const PAUSES = [
  { de: 'jade', texte: 'Fais attention, la machine coule un peu à gauche. Pis, ta fin de semaine, c’était comment? Moi, j’ai passé mon dimanche à pelleter le char de ma mère.' },
  { de: 'marc', texte: 'Ah, l’autre courageux qui boit le café d’ici. Dis-moi donc, t’étais où avant de travailler avec nous autres?' },
  { de: 'solange', texte: 'Vous cherchez les tasses? Deuxième armoire. Alors, cette première journée, on vous laisse respirer un peu?' },
  { de: 'naoko', texte: 'Je me cache deux minutes, dis-le pas à Luc. As-tu regardé le match hier soir? Trois buts en troisième période, je suis encore fatiguée.' },
];
