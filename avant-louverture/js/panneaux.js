// Carnet, horaire, réglages : consultables à tout moment, sans interrompre la scène.
import { e, sauver, effacer } from './etat.js';
import { PERSONNAGES } from '../content/personnages.js';
import { LEXIQUE } from '../content/lexique.js';
import { argent, grade, GRADES, fr } from './simulation.js';
import { el, bouton, panneau, confirmer, annoncer } from './ui.js';
import { regler } from './audio.js';
import { dire, moteur, decrireVoix } from './voix.js';
import { iaExiste } from './ia.js';
import { portrait } from './gens.js';

export function carnet(onglet = 'mots') {
  const corps = el('div.carnet'), pages = {
    mots: ['Expressions', () => { const l = Object.entries(e.lexique).filter(([id]) => LEXIQUE[id]).sort((a, b) => (b[1].dernier || 0) - (a[1].dernier || 0)); return l.length ? el('ul.mots', {}, l.map(([id, v]) => el('li', {}, el('p.citation', {}, v.exemple), el('p', {}, el('b', {}, LEXIQUE[id].sens), LEXIQUE[id].note ? '. ' + LEXIQUE[id].note : ''), el('small', {}, `Croisé ${v.vus} fois${v.employes ? `, employé par toi ${v.employes} fois` : ', jamais employé encore'}`)))) : vide('Les tournures d’ici s’inscrivent à mesure que tu les entends. Dans une réplique, celles qui sont soulignées se touchent.'); }],
    langue: ['À polir', () => e.erreurs.length ? el('ul.mots', {}, [...e.erreurs].reverse().slice(0, 25).map((x) => el('li', {}, el('p.citation', {}, x.dit), el('p', {}, el('b', {}, x.mieux)), x.pourquoi ? el('small', {}, x.pourquoi) : null))) : vide(iaExiste() ? 'Rien à signaler pour l’instant. Les vraies fautes s’inscrivent ici, jamais les différences entre la France et le Québec.' : 'Cette page se remplit quand les conversations improvisées sont actives.')],
    monde: ['Le monde', () => { const l = Object.keys(PERSONNAGES).filter((id) => e.memoire[id]?.length || e.journal.some((x) => x.pnj === id) || e.drapeaux['vu-' + id]); return l.length ? el('ul.monde', {}, l.map((id) => el('li', {}, el('img', { src: portrait(id), alt: '' }), el('div', {}, el('b', {}, PERSONNAGES[id].nom), el('small', {}, PERSONNAGES[id].titre), ...(e.memoire[id] || []).slice(-3).map((m) => el('p', {}, m.t)))))) : vide('Tu n’as encore rencontré personne.'); }],
    photos: ['Tes tasses', () => e.photos.length ? el('div.photos', {}, [...e.photos].reverse().map((p) => el('figure', {}, el('img', { src: p.image, alt: `Latté du jour ${p.j}` }), el('figcaption', {}, 'Jour ' + p.j)))) : vide('Chaque latté versé laisse une photo ici.')],
    metier: ['Métier', () => { const l = Object.values(e.competences); return l.length ? el('ul.mots', {}, l.map((c) => el('li', {}, el('p', {}, el('b', {}, c.texte)), el('small', {}, 'Appris le jour ' + c.jour)))) : vide('Ce que tu sais faire au bar s’inscrira ici.'); }],
  };
  const montrer = (k) => corps.replaceChildren(el('nav.onglets', {}, Object.entries(pages).map(([id, [t]]) => el('button', { type: 'button', 'aria-pressed': String(id === k), onclick: () => montrer(id) }, t))), pages[k][1]());
  montrer(onglet); return panneau('Ton carnet', corps, { classe: 'large' });
}
const vide = (t) => el('p.vide', {}, t);

export function horaire() {
  const j = new Date(), lundi = new Date(j); lundi.setDate(j.getDate() - ((j.getDay() + 6) % 7)); const g = grade(e.bilans.length), suivant = GRADES[GRADES.indexOf(g) + 1];
  const gens = [['Maude', 'Maude', 'Maude', 'Maude', 'Maude', 'Théo', 'Théo'], ['Clément', 'Idriss', 'Clément', 'Clément', 'Idriss', 'Maude', 'Idriss']];
  const jours = Array.from({ length: 7 }, (_, i) => { const d = new Date(lundi); d.setDate(lundi.getDate() + i); return d; });
  return panneau('L’horaire et ta paye', el('div.horaire', {},
    el('div.semaine', {}, jours.map((d, i) => el('div' + (d.toDateString() === j.toDateString() ? '.aujourdhui' : ''), {}, el('b', {}, d.toLocaleDateString('fr-CA', { weekday: 'short' }).replace('.', '')), el('span', {}, String(d.getDate())), el('p', {}, gens[0][i]), el('p', {}, gens[1][i]), el('p.toi', {}, e.drapeaux.embauche || d.toDateString() === j.toDateString() ? e.prenom || 'Toi' : ' ')))),
    el('dl.paye', {}, [['Poste', g.nom], ['Quarts complétés', String(e.bilans.length)], ['Salaire gagné', argent(e.salaire)], ['Pourboires', argent(e.pourboires)]].map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v)))),
    el('p', {}, suivant ? `Prochain échelon : ${suivant.nom.toLowerCase()}, après ${suivant.seuil} ${suivant.seuil > 1 ? 'quarts' : 'quart'}.` : 'Tu tiens la place. C’est toi qu’on appelle quand ça va mal.'),
    el('p', {}, `En réserve : ${fr(e.stock.espresso)} kg d’espresso, ${fr(e.stock['2 %'])} L de lait 2 %, ${fr(e.stock.avoine)} L d’avoine, ${fr(e.stock.amande)} L d’amande.`)), { classe: 'large' });
}

export function reglages() {
  const r = e.reglages, choix = (id, nom, opts) => el('label', {}, nom, Object.assign(el('select', { id, onchange: (ev) => { r[id] = ev.target.value; sauver(); maj(); } }, Object.entries(opts).map(([v, t]) => el('option', { value: v }, t))), { value: r[id] }));
  const glisse = (id, nom, min, max, pas) => el('label', {}, nom, el('input', { type: 'range', id: 'r-' + id, min, max, step: pas, value: r[id], oninput: (ev) => { r[id] = +ev.target.value; regler(); sauver(); } }));
  const etat = el('p.vide'); const maj = () => { etat.textContent = decrireVoix() + '.'; }; maj();
  return panneau('Réglages', el('div.reglages', {},
    choix('sousTitres', 'Sous-titres', { apres: 'Après avoir entendu', visibles: 'Toujours visibles', demande: 'Seulement si je les demande' }),
    choix('envoi', 'Quand je parle au micro', { auto: 'Envoyer dès que j’ai fini', relire: 'Me laisser relire' }),
    choix('voix', 'Voix des personnages', { auto: 'La plus naturelle', claude: 'Voix de Claude', navigateur: 'Voix de mon appareil', muet: 'Aucune, je lis' }), etat,
    bouton('Faire parler M. Réjean', () => { if (moteur() === 'muet') annoncer('Aucune voix française n’est offerte ici.'); dire('rejean', 'Ben voyons donc. C’est pas chaud, à matin, hein?'); }),
    glisse('debit', 'Vitesse de parole', 0.75, 1.25, 0.05), glisse('ambiance', 'Volume de l’ambiance', 0, 1, 0.05),
    el('p.vide', {}, iaExiste() ? 'Conversations improvisées : actives.' : 'Conversations improvisées : inactives ici. Les personnages suivent leurs répliques écrites.'),
    bouton('Tout effacer et recommencer', async () => { if (await confirmer('Effacer ta vie au Palier?', 'Oui, tout effacer', 'Non')) { effacer(); location.reload(); } }, 'danger')));
}
