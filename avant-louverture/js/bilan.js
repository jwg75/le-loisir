// La fin du quart : ce que tu as gagné, ce que tu as dit, ce que tu peux reprendre. Rien n'est noté pendant les conversations.
import { e, sauver, memoriser } from './etat.js';
import * as S from './simulation.js';
import { PERSONNAGES } from '../content/personnages.js';
import { LEXIQUE } from '../content/lexique.js';
import { el, bouton, panneau, fermerPanneau, consigne, parler, demander, continuer, fermerBulle, recit } from './ui.js';
import { faireBilan, jugerReprise, iaPrete } from './ia.js';
import { q } from './service.js';

export async function bilan(libre) {
  const h = 4, paye = S.arrondi(h * 18.5, 2); if (!libre && e.drapeaux.paye !== e.jour) { e.heures += h; e.salaire = S.arrondi(e.salaire + paye, 2); e.drapeaux.paye = e.jour; sauver(); }
  let r = null; if (iaPrete() && e.journal.some((x) => x.moi)) { consigne('Tu enlèves ton tablier. Tu repasses la matinée dans ta tête.'); r = await faireBilan(); consigne(''); }
  const jour = { ...local(), ...(r && typeof r === 'object' ? r : {}) }, arr = (x) => (Array.isArray(x) ? x.filter((y) => y && typeof y === 'object') : []), s = (x) => String(x ?? '');
  const sec = (t, l, f) => (l.length ? el('section', {}, el('h3', {}, t), el('ul', {}, l.map((x) => el('li', {}, f(x))))) : null), met = Object.values(e.competences).filter((c) => c.jour === e.jour), rep = jour.reprise && PERSONNAGES[jour.reprise.pnj] && jour.reprise.replique ? jour.reprise : null;
  const corps = el('div.bilan', {}, el('p.mot', {}, s(jour.mot)),
    el('dl.paye', {}, [['Ventes', S.argent(q.ventes)], ['Commandes servies', String(q.servis)], ['Parties sans café', String(q.partis)], ['Pourboires', S.argent(Math.max(0, q.pourboires))], ['Salaire', S.argent(libre ? 0 : paye)]].map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))),
    sec('Entendu aujourd’hui', arr(jour.expressions), (x) => [el('b', {}, s(x.texte)), ' ', s(x.sens)]), sec('Ce qui a bien passé', arr(jour.bons), (x) => [el('q', {}, s(x.extrait)), ' ', s(x.pourquoi)]),
    sec('Plus naturel', arr(jour.ameliorations), (x) => [el('span.dit', {}, s(x.dit)), el('b', {}, s(x.mieux)), el('small', {}, `${x.genre === 'faute' ? 'À corriger' : 'Question de style'}. ${s(x.pourquoi)}`)]),
    sec('Ici et en France', arr(jour.differences), (x) => [el('b', {}, s(x.ici)), ' ici, ', el('b', {}, s(x.europe)), ' là-bas. ', s(x.note)]), sec('Au bar', met, (c) => [c.texte]),
    !r ? el('p.vide', {}, 'Bilan fait à partir de tes notes. L’analyse détaillée de tes phrases demande les conversations improvisées.') : null,
    el('div.rangee', {}, rep ? bouton('Reprendre un moment difficile', () => fermerPanneau('reprise')) : null, bouton('Rentrer chez toi', () => fermerPanneau('fin'), 'plein')));
  for (;;) { const c = await panneau(libre ? 'Fin du quart libre' : `Fin du quart, jour ${e.jour}`, corps, { fermable: false, classe: 'large' }); if (c !== 'reprise') break; await reprendre(rep); }
  for (const f of e.faits.filter((x) => /^(Livraison|Erreur)/.test(x))) for (const id of ['genevieve', 'maude']) memoriser(id, [f.replace('le joueur', e.prenom)]);
  if (!libre) { e.bilans.push({ jour: e.jour, date: S.dateLocale(), mot: s(jour.mot).slice(0, 300) }); e.bilans = e.bilans.slice(-120); e.dernierJourReel = S.dateLocale(); e.jour++; e.meteo = null; }
  e.journal = []; e.faits = e.faits.slice(-3).map((f) => (f.startsWith('Hier') ? f : 'Hier ou avant : ' + f)); e.observations = []; e.convo = null; for (const k of ['2 %', 'avoine', 'amande']) e.stock[k] = Math.max(e.stock[k], 6); if (e.stock.espresso < 3) e.stock.espresso += 12; sauver();
}
function local() {
  const mots = Object.entries(e.lexique).filter(([id, v]) => LEXIQUE[id] && v.dernier === e.jour).slice(0, 6), dits = e.journal.filter((x) => x.moi), long = [...dits].sort((a, b) => b.moi.length - a.moi.length)[0], court = dits.filter((x) => x.moi.length > 1).sort((a, b) => a.moi.length - b.moi.length)[0], k = court ? e.journal.indexOf(court) : -1;
  return { mot: `${dits.length ? `Tu as pris la parole ${dits.length} fois ce matin. ` : ''}${e.drapeaux.livraison === 'signe' && e.jour === 1 ? 'La livraison t’a échappé, ça arrive à tout le monde une fois.' : q.partis > 3 ? 'Ça débordait. Demain, tu sauras par où commencer.' : 'Le café tourne, et tu commences à en connaître les bruits.'}`,
    expressions: mots.map(([id, v]) => ({ texte: v.mot || LEXIQUE[id].sens, sens: `${LEXIQUE[id].sens}. ${LEXIQUE[id].note || ''}` })), ameliorations: e.observations.filter((o) => o.type === 'erreur').slice(0, 4).map((o) => ({ dit: o.extrait, mieux: o.mieux, pourquoi: o.pourquoi || '', genre: 'faute' })),
    bons: e.observations.filter((o) => o.type === 'reussite').slice(0, 3).map((o) => ({ extrait: o.extrait, pourquoi: o.pourquoi || '' })).concat(long && !e.observations.length ? [{ extrait: long.moi, pourquoi: 'Ta réplique la plus développée de la journée.' }] : []),
    differences: [{ ici: '« pour emporter »', europe: '« à emporter »', note: 'La question du comptoir : « Pour ici ou pour emporter? »' }], reprise: k > 0 && e.journal[k - 1].dit ? { pnj: court.pnj, contexte: 'Ta réponse la plus courte de la journée. Tu peux en donner un peu plus.', replique: e.journal[k - 1].dit } : null };
}
async function reprendre(rep) {
  await recit(rep.contexte, 'On y retourne'); parler(rep.pnj, rep.replique); const i = e.journal.findIndex((x) => x.dit === rep.replique), avant = i >= 0 ? e.journal[i + 1]?.moi : '', r = await demander({ partir: true });
  if (r.texte) { const j = await jugerReprise(rep, avant, r.texte); if (j?.reaction) { parler(rep.pnj, String(j.reaction)); await continuer(); await recit(`${j.retour || ''}${j.option ? ` Autre façon : « ${j.option} »` : ''}`, 'Dans ton carnet'); } else await recit(avant ? `Ce matin, tu avais dit : « ${avant} » Compare les deux. Laquelle te ressemble le plus?` : 'C’est dit. La deuxième fois est toujours plus facile.', 'Dans ton carnet'); } fermerBulle();
}
