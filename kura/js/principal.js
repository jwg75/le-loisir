// Le bureau : courriels, dossiers d'immeubles, soirée de financement, ta rue et ton carnet.
import { e, charger, sauver, brancherNuage, effacer, ajuster } from './etat.js';
import { LOTS, CHAMPS, CHIFFRES, OUTILS, QUARTIER, personne } from '../content/lots.js';
import { deLaRonde, manque, doutes, interet, appuis, resultat, montee, role, ROLES, rendement, nombre, besoin, refuse } from './regles.js';
import { brancherIA, repondre, reformuler, iaPrete } from './ia.js';
import { dire, taire, brancherVoix, brancherDictee, moteur } from './voix.js';
import { reveiller, son } from './audio.js';
import { immeuble, loupe, rue } from './dessins.js';
import { $, el, bouton, avis, annoter, composer } from './ui.js';

const ui = { vue: 'dossiers', conv: null, face: 'dehors', detail: null, volet: 'courriel', direct: {}, attend: {} };
const RONDES = 3, $$ = (n) => `${Math.round(n).toLocaleString('fr-CA')} $`, lot = (id) => (e.lots[id] ??= { fiche: {}, notice: '', vus: {}, sait: {} });
const conv = (id) => e.convs.find((c) => c.id === id), courante = () => conv(ui.conv);
const initiales = (id) => { const p = personne(id); return el('span', { class: 'rond', style: `background:${p.couleur}`, 'aria-hidden': 'true' }, p.nom.split(' ').map((x) => x[0]).slice(0, 2).join('')); };
let pret = false;

// ————— Arrivée des courriels —————
function ouvrirConv(c) { e.convs.unshift({ lu: false, ...c }); if (pret) { son('courriel'); avis(`${personne(c.de).nom} : ${c.objet}`, () => choisir(c.id)); } }
function lancerRonde() {
  for (const id of [...deLaRonde(e.ronde)].reverse()) { lot(id); if (!conv(id)) ouvrirConv({ id, lot: id, de: LOTS[id].de, objet: LOTS[id].objet, genre: 'vendeur', fil: [{ texte: LOTS[id].lettre }] }); }
  const L = { 1: `Salut ${e.prenom},\n\nBienvenue! Deux immeubles t’attendent. Pour chacun, regarde les photos de près, pose tes questions par courriel, puis remplis le dossier. Les loyers et les dépenses, personne ne les donne sans qu’on les demande.\n\nPlus ton dossier est solide, plus on trouve d’investisseurs. Tu touches une prime sur chaque projet financé.\n\nY a pas d’heure de tombée. Les maisons attendent depuis cent ans, elles peuvent attendre ton café.\n\nÉdith`, 2: `Salut ${e.prenom},\n\nBelle première ronde! Deux nouveaux dossiers viennent d’entrer. Un petit conseil : on a le droit de dire non. Un fonds se fait autant avec ce qu’il refuse qu’avec ce qu’il achète.\n\nÉdith`, 3: `Salut ${e.prenom},\n\nDernière ronde de l’année, et les plus gros montants. Le bain de Senju, j’y vais moi-même le jeudi. Je ne t’ai rien dit, je ne veux pas t’influencer.\n\nÉdith` };
  if (!conv('edith' + e.ronde)) ouvrirConv({ id: 'edith' + e.ronde, de: 'edith', objet: `Ronde ${e.ronde}`, genre: 'note', fil: [{ texte: L[e.ronde] }] }); sauver();
}

// ————— Cadre —————
const actifs = () => deLaRonde(e.ronde), prets = () => actifs().every((id) => lot(id).soumis);
function cadre() {
  const V = [['dossiers', 'Dossiers', e.convs.filter((c) => !c.lu).length], ['ronde', 'Financement', e.enRonde || (!finie() && prets()) ? '!' : 0], ['rue', 'Ma rue', 0], ['carnet', 'Mon carnet', 0]];
  $('vues').replaceChildren(...V.map(([k, n, i]) => el('button', { type: 'button', id: 'v-' + k, 'aria-current': ui.vue === k ? 'page' : null, onclick: () => aller(k) }, n, i ? el('i', {}, String(i)) : null)), bouton('Réglages', reglages));
  const suite = ROLES.find(([n]) => n > e.reputation); $('compte').replaceChildren(el('span', { title: suite ? `Encore ${suite[0] - e.reputation} points de réputation avant : ${suite[1]}` : '' }, role(e.reputation)), el('b', {}, $$(e.argent)));
}
const finie = () => e.ronde > RONDES;
function aller(k) { taire(); ui.vue = k; $('ecran').className = k; ({ dossiers, ronde, rue: vueRue, carnet })[k](); cadre(); $('ecran').scrollTop = 0; }
const montrer = (...n) => $('ecran').replaceChildren(...n);

// ————— Dossiers : boîte, courriel, immeuble —————
function choisir(id) { ui.conv = id; ui.volet = 'courriel'; ui.face = 'dehors'; ui.detail = null; aller('dossiers'); }
function dossiers() {
  ui.conv ??= e.convs[0]?.id; const c = courante(), avecLot = c?.lot;
  if (!avecLot && ui.volet === 'immeuble') ui.volet = 'courriel';
  montrer(el('div', { class: 'volets' }, ...[['liste', 'Boîte'], ['courriel', 'Courriel'], ...(avecLot ? [['immeuble', 'Immeuble']] : [])].map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(ui.volet === k), onclick: () => { ui.volet = k; $('ecran').querySelector('.trois').dataset.volet = k; for (const b of document.querySelectorAll('.volets button')) b.setAttribute('aria-pressed', String(b.textContent === n)); } }, n))),
    el('div', { class: 'trois' + (avecLot ? '' : ' sans'), 'data-volet': ui.volet }, el('div', { id: 'liste' }), el('article', { id: 'courriel' }), avecLot ? el('aside', { id: 'immeuble' }) : null));
  liste(); courriel(); if (avecLot) panneau();
}
function liste() { $('liste')?.replaceChildren(...e.convs.map((c) => el('button', { type: 'button', class: 'ligne' + (c.lu ? '' : ' neuf'), 'data-c': c.id, 'aria-current': ui.conv === c.id ? 'true' : null, onclick: () => choisir(c.id) }, initiales(c.de), el('span', {}, el('b', {}, personne(c.de).nom), el('span', {}, c.objet), el('span', { class: 'apercu' }, c.lot && !c.vendu ? `${LOTS[c.lot].nom}${c.genre === 'investisseur' ? (c.inscrit ? ', intérêt confirmé' : ', attend ta réponse') : lot(c.lot).soumis ? ', dossier remis' : ''}` : c.fil.at(-1).texte.replace(/\s+/g, ' ').slice(0, 60)))))); }
const paragraphes = (t) => t.split(/\n{2,}/).map((p) => el('p', {}, ...p.split('\n').flatMap((l, i) => (i ? [el('br'), annoter(l)] : [annoter(l)]))));
const decrire = (c) => `un courriel à ${personne(c.de).nom} (${personne(c.de).titre}) à propos de : ${c.lot ? LOTS[c.lot].nom : c.objet}. Dernier message reçu : « ${c.fil.filter((m) => !m.moi).at(-1).texte.slice(0, 500)} »`;
function courriel() {
  const z = $('courriel'), c = courante(); if (!z || !c) return; if (!c.lu) { c.lu = true; sauver(); cadre(); liste(); }
  const p = personne(c.de), fin = c.genre === 'note' ? null : c.vendu ? el('p', { class: 'aide' }, 'Ce dossier est fermé.') : composer({ cle: c.id, contexte: () => decrire(c), envoyer: (t) => envoyer(c, t) });
  z.replaceChildren(el('header', {}, initiales(c.de), el('div', {}, el('h2', {}, c.objet), el('p', {}, `${p.nom}, ${p.titre}`))), el('div', { class: 'fil', 'aria-live': 'polite' }, ...c.fil.map((m, i) => el('div', { class: m.moi ? 'msg moi' : 'msg' }, m.moi ? el('small', {}, 'Toi') : null, ...paragraphes(m.texte), m.moi || moteur() === 'muet' ? null : bouton('Écouter', () => dire(c.de, m.texte), 'lien'), m.moi && i === c.fil.findLastIndex((x) => x.moi) ? direct(c.id) : null)), ui.attend[c.id] ? el('p', { class: 'aide' }, `${p.nom.split(' ')[0]} écrit…`) : null), fin ? el('div', { class: 'repondre' }, fin) : '');
  if (c.fil.length > 1) z.querySelector('.fil').lastElementChild.scrollIntoView({ block: 'nearest' });
}
async function envoyer(c, texte) {
  c.fil.push({ moi: true, texte }); ajuster(texte.split(/\s+/).length >= 15 ? 0.03 : 0.01); ui.attend[c.id] = true; son('envoi'); suggerer(c.id, texte, `dans ${decrire(c)}`); courriel(); sauver();
  const [r] = await Promise.all([repondre(c), new Promise((ok) => setTimeout(ok, 1100))]); ui.attend[c.id] = false; c.fil.push({ texte: r.replique }); const l = lot(c.lot), gain = [];
  for (const id of r.reveles) if (!l.sait[id]) { l.sait[id] = 1; gain.push(LOTS[c.lot].sait.find((s) => s.id === id).texte); }
  if (r.inscrit && !c.inscrit) { c.inscrit = true; l.investisseur = true; avis(`${personne(c.de).nom} embarque : deux appuis de plus.`); } else if (gain.length) avis('Nouvelle information dans le dossier : un appui de plus.');
  son('courriel'); if (ui.conv !== c.id || ui.vue !== 'dossiers') c.lu = false; else courriel(); sauver(); cadre(); liste(); if (courante()?.lot === c.lot) panneau();
}

// ————— Reformulation en direct —————
async function suggerer(cle, texte, contexte, apres) {
  if (!iaPrete() || texte.split(/\s+/).length < 3) { ui.direct[cle] = null; return; }
  ui.direct[cle] = 'attente'; const r = await reformuler(texte, contexte); ui.direct[cle] = r && (r.bon === true || (typeof r.version === 'string' && r.version.trim())) ? { ...r, texte } : null;
  if (ui.direct[cle] && !r.bon) ajuster(-0.01); if (apres) apres(); else if (ui.vue === 'dossiers' && ui.conv === cle) { const z = document.querySelector('#courriel .direct'); const n = direct(cle); if (z && n) z.replaceWith(n); else z?.remove(); }
}
function direct(cle) {
  const r = ui.direct[cle]; if (!r) return null; if (r === 'attente') return el('div', { class: 'direct' }, el('p', { class: 'aide' }, 'Reformulation…'));
  if (r.bon) return el('div', { class: 'direct bon' }, el('p', {}, 'Ça sonne juste.', r.mot ? [' Belle tournure : ', el('mark', {}, r.mot)] : ''));
  const ch = (Array.isArray(r.changements) ? r.changements : []).filter((x) => x?.dit && x?.mieux), garder = bouton('Garder dans mon carnet', () => { if (!e.carnet.some((x) => x.version === r.version)) e.carnet.unshift({ dit: r.texte, version: r.version, changements: ch }); sauver(); garder.textContent = 'Gardé'; garder.disabled = true; }, 'lien');
  return el('div', { class: 'direct' }, el('b', {}, 'Plus naturel'), el('p', {}, annoter(r.version)), ch.length ? el('ul', {}, ...ch.map((x) => el('li', {}, el('s', {}, x.dit), ' ', el('mark', {}, x.mieux), x.pourquoi ? el('small', {}, ' ' + x.pourquoi) : ''))) : null, el('div', { class: 'rang' }, bouton('Écouter', () => dire('toi', r.version), 'lien'), garder));
}

// ————— Le dossier d'un immeuble —————
function panneau() {
  const z = $('immeuble'), id = courante()?.lot; if (!z || !id) return; const L = LOTS[id], l = lot(id), fige = !actifs().includes(id) || l.fait, haut = z.scrollTop;
  const vus = L.details.map((d, i) => [d, i]).filter(([d]) => d.f === ui.face), voir = (d, i) => { if (d.outil && !e.outils[d.outil]) { avis('Quelque chose se cache derrière le mur, mais il faudrait un relevé 3D.', () => aller('carnet')); return; } if (!l.vus[i]) { l.vus[i] = 1; son('texto'); } ui.detail = i; sauver(); panneau(); };
  const d = L.details[ui.detail], n = appuis(id, l, e.outils);
  const photo = el('div', { class: 'photo' }, el('div', { html: immeuble(id, ui.face) }), ...vus.map(([x, i]) => el('button', { type: 'button', class: 'point' + (l.vus[i] ? ' vu' : ''), style: `left:${x.x / 4}%;top:${x.y / 3}%`, 'aria-label': l.vus[i] ? x.t : 'Regarder de plus près', onclick: () => voir(x, i) })));
  const choix = (k, [nom, opts]) => { const s = el('select', { id: 'f-' + k, disabled: fige, onchange: () => { l.fiche[k] = s.value; toucher(); } }, el('option', { value: '' }, 'Choisir'), ...opts.map((o) => el('option', { value: o }, o))); s.value = l.fiche[k] || ''; return el('div', { class: 'champ' }, el('label', { htmlFor: 'f-' + k }, nom), s); };
  const chiffre = (k, nom) => { const i = el('input', { id: 'f-' + k, inputMode: 'numeric', autocomplete: 'off', disabled: fige, placeholder: '$', value: l.fiche[k] ? $$(nombre(l.fiche[k])) : '', oninput: () => { l.fiche[k] = nombre(i.value) || ''; toucher(); }, onblur: () => { i.value = l.fiche[k] ? $$(l.fiche[k]) : ''; } }); return el('div', { class: 'champ' }, el('label', { htmlFor: 'f-' + k }, nom), i); };
  const toucher = () => { l.soumis = false; sauver(); $('rend')?.replaceChildren(...calcul()); $('remettre') && ($('remettre').textContent = 'Remettre le dossier'); cadre(); };
  const calcul = () => { const r = rendement(l.fiche); return [el('span', {}, 'Rendement net par an'), el('b', {}, r == null ? '?' : `${r.toLocaleString('fr-CA')} %`), el('small', {}, r == null ? '(revenus − dépenses) ÷ (achat + travaux)' : e.outils.loyers ? `Moyenne du quartier : ${QUARTIER[id].toLocaleString('fr-CA')} %` : r >= 5 ? 'Le fonds vise 5 % ou plus.' : 'Sous la cible de 5 % du fonds.')]; };
  const direz = el('div', { id: 'direct-notice' }, direct('n-' + id) || '');
  z.replaceChildren(...[el('div', { class: 'onglets' }, ...[['dehors', 'Façade'], ['dedans', 'Intérieur']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(ui.face === k), onclick: () => { ui.face = k; ui.detail = null; panneau(); } }, t)), el('span', { class: 'lieu' }, L.lieu)), photo,
    d && d.f === ui.face ? el('div', { class: 'loupe' }, el('div', { html: loupe(id, d) }), el('p', {}, el('b', {}, d.t), annoter(d.d))) : el('p', { class: 'aide' }, 'Touche les points pour regarder de plus près.'),
    Object.keys(l.sait).length ? el('ul', { class: 'sait' }, ...L.sait.filter((s) => l.sait[s.id]).map((s) => el('li', {}, annoter(s.texte)))) : null,
    el('details', { class: 'appuis' }, el('summary', {}, el('b', {}, String(n)), ` appui${n > 1 ? 's' : ''} `, el('span', { class: 'jauge' }, el('i', { style: `width:${Math.min(100, (n / 15) * 100)}%` }), el('em', { style: 'left:60%' }))), el('p', {}, 'Il en faut environ 9 pour financer un projet au complet.'), el('ul', {}, ...interet(id, l, e.outils).map(([t, x]) => el('li', {}, `${t} : +${x}`)))),
    el('h3', {}, 'Le dossier'), el('div', { class: 'champs' }, ...Object.entries(CHAMPS).map(([k, v]) => choix(k, v))), el('div', { class: 'champs' }, ...Object.entries(CHIFFRES).map(([k, v]) => chiffre(k, v))), el('div', { id: 'rend' }, ...calcul()),
    el('h3', {}, 'Présentation aux investisseurs'), fige ? el('p', {}, l.notice) : composer({ cle: 'n-' + id, lignes: 5, valeur: l.notice, invite: 'En quelques phrases : ce que c’est, comment tu le sais, pourquoi le sauver (ou pas).', change: (t) => { l.notice = t; toucher(); }, contexte: () => `la présentation de cet immeuble aux investisseurs : ${L.nom}` }), direz,
    fige ? null : el('button', { type: 'button', class: 'fort large', id: 'remettre', onclick: () => remettre(id) }, l.soumis ? 'Remettre de nouveau' : 'Remettre le dossier')].filter(Boolean)); z.scrollTop = haut;
}
const INDICES = { type: 'Le type de bâtiment ne correspond pas à ce que je vois sur les photos.', epoque: 'L’époque, je ne suis pas certaine. Il y a une date cachée quelque part à l’intérieur.', nature: 'Authentique ou pas? Regarde bien les matériaux avant de signer.', risque: 'Pour le risque principal, relis tes observations. Il y en a un qui saute aux yeux.', usage: 'Ta recommandation m’étonne. Pense aux gens qui t’ont écrit, et aux chiffres.' };
function remettre(id) {
  const l = lot(id), m = manque(l); if (m.length) { avis(`Il manque encore : ${m.join(', ')}.`); return; }
  const D = doutes(id, l.fiche), fauxChiffres = D.filter((k) => CHIFFRES[k]).map((k) => CHIFFRES[k].toLowerCase()), R = D.filter((k) => INDICES[k]).slice(0, 2).map((k) => INDICES[k]); if (fauxChiffres.length) R.push(`Vérifie tes chiffres : ${fauxChiffres.join(', ')}. Ce n’est pas ce qu’on m’a dit.`);
  const signer = () => { $('boite').close(); l.soumis = true; son('envoi'); suggerer('n-' + id, l.notice, `une présentation d’immeuble pour des investisseurs québécois (${LOTS[id].nom})`, () => { const z = $('direct-notice'); if (z && courante()?.lot === id) z.replaceChildren(direct('n-' + id) || ''); });
    if (!conv(id + '-i')) ouvrirConv({ id: id + '-i', lot: id, de: LOTS[id].investisseur, objet: `Question : ${LOTS[id].nom.replace(/[«»]/g, '').trim()}`, genre: 'investisseur', fil: [{ texte: LOTS[id].question }] }); sauver(); cadre(); if (ui.vue === 'dossiers') { liste(); panneau(); } if (prets()) setTimeout(() => ui.vue === 'dossiers' && avis('Tous les dossiers sont prêts. La soirée de financement peut commencer.', () => aller('ronde')), 3500); };
  $('boite').replaceChildren(el('h2', {}, D.length ? 'Édith a relu ton dossier' : 'Édith n’a rien à redire'), ...(D.length ? R.map((t) => el('p', {}, annoter(t))) : [el('p', {}, annoter('C’est solide. Je l’envoie aux investisseurs tel quel. Tu vas sûrement recevoir une question ou deux : réponds-leur, ça fait toute la différence.'))]), el('div', { class: 'rang' }, D.length ? bouton('Revoir le dossier', () => $('boite').close(), 'fort') : null, bouton(D.length ? 'L’envoyer quand même' : 'Envoyer', signer, D.length ? '' : 'fort'))); $('boite').showModal();
}

// ————— Soirée de financement —————
function ronde() {
  if (finie()) { montrer(el('div', { class: 'page' }, el('h2', {}, 'L’année est terminée'), el('p', {}, 'Tous les dossiers sont fermés. Va voir ta rue.'), bouton('Voir ma rue', () => aller('rue'), 'fort'))); return; }
  const ok = prets(), att = actifs().map((id) => conv(id + '-i')).filter((c) => c && !c.inscrit);
  montrer(el('div', { class: 'page' }, el('h2', {}, `Soirée de financement, ronde ${e.ronde}`), el('p', {}, 'À Québec, il est sept heures du matin et les investisseurs prennent leur café. Édith présente tes dossiers en ligne.'),
    el('div', { class: 'affiches' }, ...actifs().map((id) => { const l = lot(id); return el('div', { class: 'affiche' }, el('div', { html: immeuble(id) }), el('h3', {}, LOTS[id].nom), el('p', {}, l.soumis ? (refuse(l) ? 'Tu recommandes de ne pas acheter.' : `${appuis(id, l, e.outils)} appuis pour ${$$(besoin(id))}`) : 'Dossier à remettre'), l.soumis ? null : bouton('Ouvrir le dossier', () => { choisir(id); })); })),
    ok && att.length ? el('p', { class: 'note' }, `${att.map((c) => personne(c.de).nom).join(' et ')} ${att.length > 1 ? 'attendent' : 'attend'} encore ta réponse. Une bonne réponse vaut deux appuis.`) : null, el('div', { class: 'rang' }, el('button', { type: 'button', class: 'fort', id: 'lancer', disabled: !ok, onclick: soiree }, ok ? 'Commencer la soirée' : 'Il reste des dossiers à remettre'))));
}
async function soiree() {
  const ids = actifs(), R = []; let vite = false; const pause = (ms) => new Promise((ok) => setTimeout(ok, vite ? 40 : ms)); ui.enCours = true; $('avis').replaceChildren();
  for (const id of ids) {
    const l = lot(id), r = resultat(id, l, e.outils), total = besoin(id); R.push(r); const m = el('b', { class: 'montant' }, '0 $'), barre = el('i'), dit = el('p', { class: 'dit', 'aria-live': 'polite' }), scene = el('div', { class: 'grand', html: immeuble(id, 'dehors', { large: true }) }), suite = el('div', { class: 'rang' }, bouton('Accélérer', () => { vite = true; }));
    montrer(el('div', { class: 'soiree' }, scene, el('div', { class: 'texte' }, el('h2', {}, LOTS[id].nom), dit, r.leve ? el('div', { class: 'collecte' }, m, el('span', {}, `objectif : ${$$(total)}`), el('div', { class: 'jauge' }, barre)) : null, suite)));
    const parle = (t) => { dit.textContent = t; if (!vite && moteur() !== 'muet') return Promise.race([dire('edith', t), new Promise((ok) => setTimeout(ok, 9000))]); return pause(1700); };
    if (r.genre === 'evite') { await parle(`Celui-là, on ne le prend pas. ${e.prenom} a découvert que la maison date de 1994. Vous venez d’éviter une mauvaise affaire de six cent mille dollars.`); }
    else if (r.genre === 'retire') await parle('Une investisseuse a posé une question sur les vis de la porte… et la maison date de 1994. On retire le projet. Ça arrive, pis on apprend.');
    else if (r.genre === 'refuse') await parle('On a décidé de passer notre tour pour celui-là. J’avoue que j’ai un petit pincement au cœur.');
    else {
      await parle(`Voici ${LOTS[id].nom}. On cherche ${$$(total)}. Qui commence?`); const qui = ['Saguenay', 'Rimouski', 'Québec', 'Sherbrooke', 'Gatineau', 'Trois-Rivières', 'Wendake', 'Gaspé', 'Montréal', 'Val-d’Or', 'Lévis'], M = montee(r.leve, appuis(id, l, e.outils));
      for (const [i, v] of M.entries()) { m.textContent = $$(v); barre.style.width = Math.min(100, (v / total) * 100) + '%'; dit.textContent = `${qui[i % qui.length]} embarque : ${$$(v - (M[i - 1] || 0))}.`; if (!vite) son('texto'); await pause(620); }
      if (r.genre === 'finance') { scene.innerHTML = immeuble(id, 'dehors', { vie: true, large: true }); scene.classList.add('allume'); son('courriel'); await parle('C’est financé! On rallume les lumières.'); } else await parle(`On s’arrête à ${r.pct} %. On va commencer par les travaux urgents, et on reviendra pour le reste.`);
    }
    suite.replaceChildren(el('p', { class: 'gain' }, r.prime ? `Ta prime : ${$$(r.prime)}${r.exact ? ' (chiffres exacts : +30 $)' : ''}` : 'Pas de prime cette fois-ci.')); const cont = bouton(id === ids.at(-1) ? 'Terminer la soirée' : 'Projet suivant', null, 'fort'); suite.append(cont); if (vite) await pause(500); await new Promise((ok) => { cont.onclick = ok; cont.focus(); }); taire();
  }
  ui.enCours = false; for (const r of R) { e.resultats.push(r); e.argent += r.prime; e.gagne += r.prime; e.reputation += r.reputation; lot(r.id).fait = r.genre; for (const c of e.convs) if (c.lot === r.id) c.vendu = true; if (['finance', 'evite', 'partiel'].includes(r.genre)) e.convs.unshift({ id: r.id + '-m', lot: r.id, de: LOTS[r.id].de, objet: r.genre === 'evite' ? 'Vous m’avez eu' : 'Des nouvelles', genre: 'merci', vendu: true, lu: false, fil: [{ texte: `Bonjour ${e.prenom},\n\n${r.genre === 'partiel' ? 'On n’a pas tout l’argent, mais les travaux urgents commencent bientôt. La maison va tenir debout, et c’est déjà beaucoup. Merci de ne pas l’avoir laissée tomber.' : LOTS[r.id].merci}\n\n${personne(LOTS[r.id].de).nom.split(' ')[0]}` }] }); }
  e.ronde++; if (!finie()) lancerRonde(); ui.conv = null; sauver(); aller('rue'); const abord = Object.entries(OUTILS).find(([k, o]) => !e.outils[k] && o.prix <= e.argent); if (abord && !finie()) avis('Ta prime te permet d’acheter un outil.', () => aller('carnet'));
}

// ————— Ma rue et mon carnet —————
const etats = () => Object.keys(LOTS).filter((id) => id !== 'samourai').map((id) => [id, { finance: 'vie', partiel: 'jour' }[e.lots[id]?.fait] || 'ombre']);
function vueRue() {
  const f = e.resultats.filter((r) => r.genre === 'finance').length, leve = e.resultats.reduce((s, r) => s + r.leve, 0);
  montrer(el('div', { class: 'rue', html: rue(etats()) }), el('div', { class: 'page' }, el('h2', {}, finie() ? `${f === 5 ? 'Toute la rue est allumée.' : `${f} immeuble${f > 1 ? 's' : ''} sur 5 brille${f > 1 ? 'nt' : ''} encore.`} ${role(e.reputation)}, à la fin de l’année.` : f ? `${f} immeuble${f > 1 ? 's' : ''} rallumé${f > 1 ? 's' : ''}` : 'La rue attend ses premières lumières'), el('p', {}, leve ? `Le fonds a réuni ${$$(leve)} grâce à tes dossiers.` : 'Chaque projet financé rallume un immeuble.'),
    el('table', {}, el('thead', {}, el('tr', {}, ...['Immeuble', 'Résultat', 'Réuni', 'Prime'].map((t) => el('th', {}, t)))), el('tbody', {}, ...e.resultats.map((r) => el('tr', {}, el('td', {}, LOTS[r.id].nom), el('td', {}, { finance: 'Financé', partiel: 'En partie', evite: 'Refusé, avec raison', refuse: 'Refusé', retire: 'Retiré' }[r.genre]), el('td', {}, r.leve ? $$(r.leve) : '0 $'), el('td', {}, $$(r.prime)))))), el('div', { class: 'rang' }, finie() ? bouton('Recommencer une année', recommencer) : bouton('Retour aux dossiers', () => aller('dossiers'), 'fort'))));
  $('ecran').querySelector('table').hidden = !e.resultats.length;
}
function carnet() {
  montrer(el('div', { class: 'page' }, el('h2', {}, 'Outils du bureau'), el('p', {}, `Tu as ${$$(e.argent)} de primes à dépenser.`), el('div', { class: 'outils' }, ...Object.entries(OUTILS).map(([k, o]) => el('div', { class: e.outils[k] ? 'outil a' : 'outil' }, el('h3', {}, o.nom), el('p', {}, o.d), e.outils[k] ? el('b', {}, 'À toi') : el('button', { type: 'button', id: 'o-' + k, class: 'fort', disabled: e.argent < o.prix, onclick: () => { e.argent -= o.prix; e.outils[k] = 1; son('envoi'); sauver(); carnet(); cadre(); avis(`${o.nom} : c’est installé.`); } }, `Acheter, ${$$(o.prix)}`)))),
    el('h2', {}, 'Mes phrases'), e.carnet.length ? el('ul', { class: 'phrases' }, ...e.carnet.map((x, i) => el('li', {}, el('p', {}, annoter(x.version)), el('small', {}, `Tu avais écrit : ${x.dit}`), el('div', { class: 'rang' }, bouton('Écouter', () => dire('toi', x.version), 'lien'), bouton('Retirer', () => { e.carnet.splice(i, 1); sauver(); carnet(); }, 'lien'))))) : el('p', {}, 'Quand tu écris, une version plus naturelle apparaît à côté. Garde ici celles que tu veux réutiliser.')));
}
function reglages() {
  const r = e.reglages, sel = (k, nom, o) => { const s = el('select', { id: 'rg-' + k, onchange: () => { r[k] = isNaN(+s.value) ? s.value : +s.value; sauver(); } }, ...Object.entries(o).map(([v, t]) => el('option', { value: v }, t))); s.value = r[k]; return el('div', { class: 'champ' }, el('label', { htmlFor: 'rg-' + k }, nom), s); };
  $('boite').replaceChildren(el('h2', {}, 'Réglages'), sel('voix', 'Voix', { auto: 'La plus naturelle', claude: 'Voix de Claude', navigateur: 'Voix de mon appareil', muet: 'Aucune, je lis' }), sel('debit', 'Débit', { 0.85: 'Posé', 1: 'Normal', 1.12: 'Rapide' }), sel('ambiance', 'Sons', { 0: 'Coupés', 0.6: 'Normaux' }), el('div', { class: 'rang' }, bouton('Fermer', () => $('boite').close(), 'fort'))); $('boite').showModal();
}

function recommencer() { effacer(); location.reload(); }
function accueil() { const s = !!e.prenom; $('nouveau').hidden = s; $('prenom').required = !s; $('recommencer').hidden = !s; $('entrer').textContent = s ? 'Reprendre' : 'Commencer'; $('vue-rue').innerHTML = rue(s ? etats() : etats().map(([id], i) => [id, i % 2 ? 'jour' : 'vie'])); }
$('recommencer').onclick = recommencer;
$('debut').onsubmit = (ev) => { ev.preventDefault(); reveiller(); if (!e.prenom) { const p = $('prenom').value.trim(); if (!p) return; e.prenom = p; e.genre = document.querySelector('input[name=genre]:checked').value; } if (!finie()) lancerRonde(); sauver(); $('titre').hidden = true; $('app').hidden = false; pret = true; aller(finie() ? 'rue' : 'dossiers'); };
charger(); accueil();
Promise.all([brancherIA(), brancherVoix(), brancherDictee()]).then(() => { if (pret && !ui.enCours && !['TEXTAREA', 'INPUT', 'SELECT'].includes(document.activeElement?.tagName)) aller(ui.vue); });
brancherNuage().then((p) => { if (p && !pret) accueil(); });
window.__kura = { get e() { return e; }, ui };
