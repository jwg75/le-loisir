// Expressions reconnues dans les répliques. m : motif (sans accents d'apostrophe : ’ et ' équivalents), s : sens, n : nuance ou équivalent européen.
const L = [
  ['tu-interro', "\\b(?:t['’]es|c['’]est|ça|il|elle|on|je peux|tu|y a|j['’]ai|vous|a|y)(?:[ -][\\wéèàêç’']+){0,2}-tu\\b", 'Le « -tu » interrogatif', 'Particule de question oui/non, rien à voir avec « toi ». « Ça te tente-tu? » = « Est-ce que ça te tente? »'],
  ['faque', '\\bfaque\\b', 'donc, alors', 'De « ça fait que ». Très courant à l’oral. En France, on dirait souvent « du coup ».'],
  ['pis', '\\bpis\\b', 'et, puis', 'Contraction de « puis ». « Pis? » tout seul veut dire « Alors? ».'],
  ['dans-le-jus', 'dans le jus', 'débordé', 'Se dit surtout en restauration, puis partout. En France : « être dans le rush », « charrette ».'],
  ['misere', "(?:de la|d['’]la) misère", 'avoir du mal, de la difficulté', '« J’ai de la misère à me lever. » En France : « J’ai du mal à… »'],
  ['tantot', '\\btantôt\\b', 'plus tard aujourd’hui, ou un peu plus tôt', 'Le temps du verbe dit lequel des deux. Vieilli en France, bien vivant ici.'],
  ['correct', "(?:c['’]est|t['’]es|ça va être|vous êtes|je suis) (?:ben |bien )?correct", 'ça va, c’est bon', 'Sert à accepter, à rassurer, ou à refuser poliment : « Non, je suis correct. »'],
  ['pantoute', '\\bpantoute\\b', 'pas du tout', 'De « pas en tout ». Familier.'],
  ['blonde', '\\b(?:ma|ta|sa) blonde\\b', 'copine, conjointe', 'Peu importe la couleur de ses cheveux.'],
  ['chum', '\\bchums?\\b', 'copain, conjoint; ou ami', '« Mon chum » = mon conjoint. « Un chum » = un ami.'],
  ['barree', '\\bbarrée?s?\\b', 'fermé à clé, verrouillé', 'En France, on dirait « fermée à clé ».'],
  ['ruelle', '\\bruelles?\\b', 'passage à l’arrière des maisons', 'À Montréal, c’est un lieu de vie : livraisons, enfants, chats, jardins.'],
  ['tuque', '\\btuques?\\b', 'bonnet d’hiver', 'En France : « bonnet ».'],
  ['fin-de-semaine', 'fin de semaine', 'samedi et dimanche', 'En France : « week-end ».'],
  ['quart', '\\bquarts? de (?:travail|nuit|jour|soir)\\b|\\bmon quart\\b|\\bton quart\\b', 'période de travail', 'On entend aussi « shift ».'],
  ['shift', '\\bshifts?\\b', 'quart de travail', 'Anglicisme courant à l’oral; « quart » à l’écrit.'],
  ['coudonc', '\\bcoudonc\\b', 'dis donc; à propos', 'De « écoute donc ». Marque la surprise ou un changement de sujet.'],
  ['voyons-donc', 'voyons donc', 'exclamation : incrédulité, protestation douce', 'Le ton fait tout.'],
  ['ben-la', '\\bben là\\b', 'exclamation : « quand même », « franchement »', 'Protestation légère.'],
  ['magasiner', '\\bmagasin(?:er|es?|é)\\b', 'faire des achats', 'En France : « faire du shopping ».'],
  ['breuvage', '\\bbreuvages?\\b', 'boisson', 'En France : « boisson ». Attention : « boisson » peut désigner l’alcool ici.'],
  ['dejeuner', '\\bdéjeuner\\b', 'repas du matin', 'Déjeuner, dîner, souper : matin, midi, soir.'],
  ['souper', '\\bsouper\\b', 'repas du soir', 'En France : « dîner ».'],
  ['capoter', '\\bcapot(?:e|es|ent|er|é|ais|ait)\\b', 'paniquer, ou être très emballé', '« Je capote! » : le contexte dit si c’est bon signe.'],
  ['achaler', '\\bachal(?:er|e|es|ant|é)\\b', 'déranger, embêter', '« Je veux pas t’achaler. »'],
  ['jaser', '\\bjas(?:er|e|es|ait|é)\\b', 'bavarder', 'Neutre et chaleureux ici. « Piquer une jase. »'],
  ['frette', '\\bfrette\\b', 'très froid', 'Plus froid que « froid ».'],
  ['quatre-et-demie', '\\b(?:deux|trois|quatre|cinq) et demie?\\b', 'taille d’appartement', 'Nombre de pièces, plus la salle de bain qui compte pour une demie.'],
  ['coloc', '\\bcolocs?\\b', 'colocataire', ''],
  ['fin-gentil', "\\bt['’]es (?:ben |vraiment |trop )?fine?\\b", 'tu es gentil, gentille', 'Rien à voir avec la minceur.'],
  ['plate', '\\bplates?\\b', 'ennuyeux; dommage', '« C’est plate » = c’est dommage, ou c’est ennuyant.'],
  ['tanne', '\\btannée?s?\\b', 'en avoir assez', '« Je suis tannée de l’hiver. »'],
  ['niaiser', '\\bniais(?:er|es?|eux|age)\\b', 'se moquer; perdre son temps', '« Tu me niaises? » = « Tu te moques de moi? »'],
  ['checker', '\\bcheck(?:e|er|es)\\b', 'regarder, vérifier', 'Anglicisme familier.'],
  ['pogner', '\\bpogn(?:er|e|es|é|ée)\\b', 'attraper, saisir', 'Familier. « Rester pogné » = rester coincé.'],
  ['placoter', '\\bplacot(?:er|e|es|é)\\b', 'bavarder', 'Même famille que « jaser ».'],
  ['s-en-venir', "\\b(?:m['’]en viens|t['’]en viens|s['’]en vient|s['’]en venir)\\b", 'arriver, être en route', '« Je m’en viens! » = « J’arrive! »'],
  ['bienvenue', '\\bbienvenue!', 'de rien', 'En réponse à « merci ». Calque de l’anglais, mais usage bien installé.'],
  ['pas-pire', 'pas pire', 'plutôt bien', 'Compliment tout à fait honorable ici.'],
  ['mettons', '\\bmettons\\b', 'disons, admettons', '« Vers neuf heures, mettons. »'],
  ['a-soir', '\\bà soir\\b', 'ce soir', 'Familier.'],
  ['a-matin', '\\bà matin\\b', 'ce matin', 'Familier.'],
  ['tomber', 'tombé(?:e|s)? en amour', 'tomber amoureux', ''],
  ['depanneur', '\\bdépanneurs?\\b', 'petite épicerie de quartier', 'Le « dep ».'],
  ['piasse', '\\bpiasses?\\b', 'dollar', 'Familier.'],
  ['tant-qua', "tant qu['’]à", 'puisque, au point où on en est', '« Tant qu’à y être… »'],
  ['ca-se-peut', 'ça se peut', 'c’est possible', ''],
  ['bon-matin', '\\bbon matin\\b', 'bonjour (le matin)', 'Calque critiqué, mais très entendu.'],
  ['en-masse', '\\ben masse\\b', 'beaucoup, amplement', ''],
  ['parque', '\\b(?:parqu|stationn)(?:é|ée|er)\\b', 'garé', 'En France : « garé ». « Stationné » est la forme neutre ici.'],
  ['nuage', 'nuage de lait', 'une toute petite goutte de lait', ''],
  ['pour-emporter', 'pour emporter', 'à emporter', 'En France : « à emporter ». Ici, on demande : « Pour ici ou pour emporter? »'],
  ['croche', '\\bcroches?\\b', 'de travers', ''],
  ['quetaine', '\\bquétaines?\\b', 'kitsch, ringard', ''],
  ['brulee', "\\b(?:j['’]?suis|je suis|t['’]es|est) brûlée?\\b", 'épuisé', ''],
  ['liqueur', '\\bliqueurs?\\b', 'boisson gazeuse', ''],
  ['je-te-reviens', '(?:te|vous) reviens(?: tantôt)?(?: là-dessus| avec ça)|(?:te|vous) reviens tantôt', 'je te redonne des nouvelles', 'En France : « Je reviens vers toi ».'],
  ['tiguidou', '\\btiguidou\\b', 'parfait, tout est en ordre', 'Un brin vieillot, dit avec un sourire.'],
  ['ambitionner', '\\bambitionn', 'exagérer, dépasser les bornes', '« Ambitionne pas sur le pain bénit. »'],
];
// Le \b de JavaScript ignore les lettres accentuées : on le remplace par une vraie limite de mot.
const BORD = '(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))';
export const LEXIQUE = Object.fromEntries(L.map(([id, m, sens, note]) => [id, { id, motif: new RegExp(m.replaceAll('\\b', BORD), 'giu'), sens, note }]));
export function reperer(texte) {
  const tout = [];
  for (const e of Object.values(LEXIQUE)) for (const m of texte.matchAll(e.motif)) tout.push({ id: e.id, debut: m.index, fin: m.index + m[0].length, texte: m[0] });
  // En cas de chevauchement, l'expression la plus longue l'emporte.
  const out = [];
  for (const x of tout.sort((p, q) => q.texte.length - p.texte.length)) if (!out.some((o) => x.debut < o.fin && x.fin > o.debut)) out.push(x);
  return out.sort((x, y) => x.debut - y.debut);
}
