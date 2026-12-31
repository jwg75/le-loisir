// La journée : l'horloge, les messages qui arrivent, les applications, les conversations et la fin.
import { e, charger, sauver, brancherNuage, effacer, memoriser, ajuster } from './etat.js';
import { PERSONNAGES } from '../content/personnes.js';
import { EVENEMENTS, SUITES, VOLS, HOTELS, ROUTE, APPELS, PAUSES } from '../content/scenario.js';
import { CODE, RUBRIQUES, SALLES, JOURS, statut, complet, probleme, codeValide, occupations, conflit, epilogue } from './regles.js';
import { brancherIA, repondre, faireBilan, heure } from './ia.js';
import { dire, taire, brancherVoix, brancherDictee, moteur, etatVoix } from './voix.js';
import { reveiller, son } from './audio.js';
import { decor, tete } from './dessin.js';
import { $, el, bouton, avis, annoter, composer } from './ui.js';

const ui = { app: 'courriel', mail: null, boite: 'recus', fil: 'jade', voy: 'vols', jour: 16, face: null, choix: null, brouillon: null };
const attente = {}; // qui est en train d'écrire
let pret = false;
const P = (id) => PERSONNAGES[id], fil = (id) => (e.fils[id] ??= []);
const noter = (pnj, moi, texte, canal) => fil(pnj).push({ moi, texte, canal, t: e.t });
const quand = (t) => (t < 0 ? `Hier, ${heure(t + 1440)}` : heure(t));

// ————— Temps —————
const occupe = () => !pret || e.fini || ui.face || $('boite').open || document.hidden || (document.activeElement?.tagName === 'TEXTAREA' && document.activeElement.value.trim());
setInterval(() => { if (!occupe()) avancer(0.25 * (window.__vite || 1)); }, 1000);
function avancer(min) {
  const avant = Math.floor(e.t); e.t = Math.min(1080, e.t + min); arrivages(); if (Math.floor(e.t) !== avant) { barre(); if (Math.floor(e.t) % 5 === 0) sauver(); }
  if (e.t >= 1080 && !ui.face) terminer();
}
function arrivages() {
  for (const v of EVENEMENTS) if (!e.vus[v.id] && e.t >= v.t) { if (v.genre === 'visite' && ui.face) continue; e.vus[v.id] = 1; if (!v.si || v.si(e)) recevoir(v); }
  const dus = e.file.filter((x) => e.t >= x.t); if (dus.length) { e.file = e.file.filter((x) => e.t < x.t); for (const x of dus) { if (x.suite) { const m = SUITES[x.suite](e); if (m) recevoir({ genre: 'courriel', ...m, corps: () => m.corps }); } else recevoir(x.ev); } }
}
function recevoir(v) {
  const silence = v.t === 0;
  if (v.genre === 'courriel') { const corps = typeof v.corps === 'function' ? v.corps(e) : v.corps; e.courriels.unshift({ id: 'c' + e.courriels.length + Date.now(), de: v.de, objet: v.objet, corps, t: v.heure ?? e.t }); if (!v.deja) noter(v.de, false, `${v.objet}\n${corps}`, 'courriel'); if (!silence) { son('courriel'); avis(`Courriel de ${P(v.de).nom} : ${v.objet}`, () => { ui.boite = 'recus'; ui.mail = e.courriels.find((c) => c.objet === v.objet && c.de === v.de)?.id; ouvrir('courriel'); }); } if (ui.app === 'courriel') listeCourriels(); }
  else if (v.genre === 'vocal') { const texte = v.texte(e); e.vocaux.unshift({ de: v.de, texte, t: v.heure }); noter(v.de, false, `(message vocal) ${texte}`, 'vocal'); }
  else if (v.genre === 'texto') texto(v.de, typeof v.texte === 'function' ? v.texte(e) : v.texte);
  else if (v.genre === 'visite') { const texte = v.texte(e); avis(`${P(v.de).nom} s’arrête à ton bureau.`); son('texto'); setTimeout(() => parler(v.de, 'visite', texte), 1200); }
  dock(); sauver();
}
function texto(de, texte) { noter(de, false, texte, 'texto'); const ici = ui.app === 'messages' && ui.fil === de && !ui.face; if (!ici) { e.nonlus[de] = (e.nonlus[de] || 0) + 1; avis(`${P(de).nom} : ${texte.length > 70 ? texte.slice(0, 68) + '…' : texte}`, () => { ui.fil = de; ouvrir('messages'); }); } son('texto'); if (ui.app === 'messages') { listeFils(); if (ui.fil === de) listeTextos(); } dock(); }

// ————— Ce que produit une réplique du joueur —————
async function demander(pnj, canal, texte, dernier) {
  noter(pnj, true, texte, canal); const m = texte.split(/\s+/).length; ajuster(/\b(pardon|répéte[rz]?|répète|comprends? pas|moins vite)\b/i.test(texte) ? -0.07 : m >= 8 ? 0.02 : 0.005); sauver();
  const r = await repondre({ pnj, canal, tours: fil(pnj), dernier }), t0 = !!e.drap.itineraire;
  for (const id of r.atteints) if (!(id.startsWith('itin_') && canal !== 'courriel')) e.drap[id] = true;
  memoriser(pnj, r.souvenirs);
  for (const o of r.langue) { e.observations.push(o); if (o.type === 'erreur' && o.mieux) { ajuster(-0.012); e.erreurs.push({ dit: o.extrait, mieux: o.mieux }); } }
  e.observations.splice(0, Math.max(0, e.observations.length - 40)); e.erreurs.splice(0, Math.max(0, e.erreurs.length - 12));
  if (r.souper) { const n = Number(r.souper.nombre); if (n > 0) e.souper.nombre = n; if (typeof r.souper.heure === 'string') e.souper.heure = r.souper.heure.replace(/\s+/g, ' ').replace(/ h 00$/, ' h'); }
  if (pnj === 'odile' && e.drap.resto_nombre && e.drap.resto_heure) e.souper.ok = true;
  if (!t0 && ['itin_vol', 'itin_hotel', 'itin_souper', 'itin_reunion', 'itin_usine'].filter((k) => e.drap[k]).length >= 5) e.drap.itineraire = true;
  sauver(); dock(); return r;
}

// ————— Barre et applications —————
const APPS = [['courriel', 'Courriel', 'M3 6h18v12H3zM3 7l9 7 9-7'], ['messages', 'Messages', 'M4 5h16v11H11l-5 4v-4H4z'], ['voyages', 'Voyages', 'M3 14l18-8-5 14-4-6zM12 14l9-8'], ['salles', 'Salles', 'M4 6h16v14H4zM4 11h16M9 3v5M15 3v5'], ['telephone', 'Appels', 'M7 3l3 5-2 2c1 3 3 5 6 6l2-2 5 3c0 3-2 4-4 4C9 20 4 14 3 7c0-2 1-4 4-4z'], ['dossier', 'Dossier', 'M3 6h7l2 2h9v11H3z']];
const nonlus = { courriel: () => e.courriels.filter((c) => !c.lu && !c.envoye).length, messages: () => Object.values(e.nonlus).reduce((a, b) => a + b, 0), telephone: () => e.vocaux.filter((v) => !v.lu).length };
function dock() { $('apps').replaceChildren(...APPS.map(([id, nom, d]) => { const n = nonlus[id]?.() || 0; return el('button', { type: 'button', id: 'app-' + id, 'aria-current': ui.app === id ? 'page' : null, onclick: () => ouvrir(id) }, el('span', { class: 'ico', html: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` }), el('span', {}, nom), n ? el('i', { 'aria-label': `${n} non lus` }, String(n)) : null); })); $('finir').hidden = !(e.t >= 990 || complet(e)); }
function barre() { $('horloge').textContent = `Lundi 1er février, ${heure(e.t)}`; $('finir').hidden = !(e.t >= 990 || complet(e)); }
function ouvrir(id) { taire(); ui.app = id; $('ecran').className = 'app-' + id; ({ courriel, messages, voyages, salles, telephone, dossier })[id](); dock(); $('ecran').scrollTop = 0; }
const montrer = (...n) => $('ecran').replaceChildren(...n);
const visage = (id) => el('span', { class: 'visage', html: P(id).allure ? tete(P(id).allure) : '' });

// Courriel
function courriel() { montrer(el('div', { class: 'deux' + (ui.mail || ui.brouillon ? ' ouvert' : '') }, el('div', { class: 'colonne' }, el('div', { class: 'tete' }, el('div', { class: 'onglets' }, ...[['recus', 'Reçus'], ['envoyes', 'Envoyés']].map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(ui.boite === k), onclick: () => { ui.boite = k; ui.mail = ui.brouillon = null; courriel(); } }, n))), bouton('Nouveau', () => { ui.mail = null; ui.brouillon = { a: 'haruka', objet: '' }; courriel(); })), el('div', { id: 'liste' })), el('article', { class: 'lecture', id: 'lecture' }))); listeCourriels(); lecture(); }
function listeCourriels() {
  const z = $('liste'); if (!z) return; const l = e.courriels.filter((c) => !!c.envoye === (ui.boite === 'envoyes'));
  z.replaceChildren(...(l.length ? l.map((c) => el('button', { type: 'button', class: 'ligne' + (!c.lu && !c.envoye ? ' neuf' : ''), 'aria-current': ui.mail === c.id ? 'true' : null, onclick: () => { ui.mail = c.id; ui.brouillon = null; courriel(); } }, el('span', { class: 'haut' }, el('b', {}, c.envoye ? `À ${P(c.a).nom}` : P(c.de).nom), el('time', {}, quand(c.t))), el('span', { class: 'objet' }, c.objet), el('span', { class: 'apercu' }, c.corps.replace(/\s+/g, ' ').slice(0, 90)))) : [el('p', { class: 'vide' }, 'Rien d’envoyé pour l’instant.')]));
}
const paragraphes = (t) => t.split(/\n{2,}/).map((p) => el('p', {}, ...p.split('\n').flatMap((l, i) => (i ? [el('br'), annoter(l)] : [annoter(l)]))));
function lecture() {
  const z = $('lecture'), retour = bouton('Retour à la liste', () => { ui.mail = ui.brouillon = null; courriel(); }, 'retour');
  if (ui.brouillon) {
    const b = ui.brouillon, a = el('select', { id: 'dest', onchange: () => { b.a = a.value; } }, ...Object.keys(PERSONNAGES).filter((k) => k !== 'toi' && k !== 'odile').map((k) => el('option', { value: k }, P(k).nom))); a.value = b.a;
    const o = el('input', { id: 'objet', value: b.objet, maxLength: 120, oninput: () => { b.objet = o.value; } });
    z.replaceChildren(retour, el('h2', {}, 'Nouveau courriel'), el('div', { class: 'champs' }, el('label', { htmlFor: 'dest' }, 'À'), a, el('label', { htmlFor: 'objet' }, 'Objet'), o), composer({ cle: 'nouveau', pnj: () => b.a, contexte: () => `Courriel à écrire. Objet : ${b.objet}`, long: true, envoyer: (t) => { if (!b.objet.trim()) { avis('Ajoute un objet avant d’envoyer.'); o.focus(); return false; } envoyerCourriel(b.a, b.objet.trim(), t); } })); return;
  }
  const c = e.courriels.find((x) => x.id === ui.mail); if (!c) { z.replaceChildren(el('p', { class: 'vide' }, 'Choisis un courriel.')); return; }
  if (!c.lu) { c.lu = true; sauver(); dock(); listeCourriels(); }
  z.replaceChildren(retour, el('h2', {}, c.objet), el('div', { class: 'expediteur' }, visage(c.envoye ? c.a : c.de), el('p', {}, el('b', {}, c.envoye ? `À ${P(c.a).nom}` : P(c.de).nom), el('span', {}, c.envoye ? quand(c.t) : `${P(c.de).titre}, ${quand(c.t)}`))), el('div', { class: 'corps' }, ...paragraphes(c.corps)),
    c.envoye ? '' : el('div', { class: 'repondre' }, el('h3', {}, `Répondre à ${P(c.de).nom}`), composer({ cle: 'r' + c.id, pnj: c.de, contexte: () => c.corps, long: true, envoyer: (t) => envoyerCourriel(c.de, c.objet.startsWith('RE : ') ? c.objet : 'RE : ' + c.objet, t) })));
}
async function envoyerCourriel(a, objet, corps) {
  e.courriels.unshift({ id: 'e' + e.courriels.length + Date.now(), a, objet, corps, t: e.t, envoye: true, lu: true }); ui.brouillon = null; ui.mail = null; ui.boite = 'recus'; courriel(); son('envoi'); avis(`Envoyé à ${P(a).nom}.`); avancer(2);
  const avant = { derog: e.drap.derogation }, r = await demander(a, 'courriel', `${objet}\n${corps}`), t = a === 'haruka' && e.t < 655 ? 662 : e.t + 4;
  noter(a, false, r.replique, 'courriel'); e.file.push({ t, ev: { genre: 'courriel', de: a, objet: objet.startsWith('RE : ') ? objet : 'RE : ' + objet, corps: r.replique, deja: true } }); if (!avant.derog && e.drap.derogation) suiteDerogation(); sauver();
}
const suiteDerogation = () => { avis('Solange a accordé la dérogation. Le dossier est à jour.'); if (ui.app === 'dossier' || ui.app === 'voyages') ouvrir(ui.app); };

// Messages
const GENS = ['jade', 'naoko', 'luc', 'marc', 'solange'];
function messages() { delete e.nonlus[ui.fil]; montrer(el('div', { class: 'deux clavardage' }, el('div', { class: 'colonne', id: 'liste-fils' }), el('div', { class: 'fil' }, el('div', { class: 'tete' }, el('h2', {}, P(ui.fil).nom), el('span', {}, P(ui.fil).titre)), el('div', { id: 'textos', 'aria-live': 'polite' }), composer({ cle: 'm' + ui.fil, pnj: ui.fil, contexte: () => fil(ui.fil).slice(-4).map((x) => x.texte).join(' / '), envoyer: envoyerTexto })))); listeFils(); listeTextos(); }
function listeFils() { $('liste-fils')?.replaceChildren(...GENS.map((g) => { const d = fil(g).filter((x) => x.canal === 'texto').at(-1); return el('button', { type: 'button', class: 'ligne' + (e.nonlus[g] ? ' neuf' : ''), 'aria-current': ui.fil === g ? 'true' : null, onclick: () => { ui.fil = g; messages(); dock(); } }, visage(g), el('span', {}, el('b', {}, P(g).nom.split(' ')[0]), el('span', { class: 'apercu' }, d ? (d.moi ? 'Toi : ' : '') + d.texte : P(g).titre))); })); }
function listeTextos() { const z = $('textos'); if (!z) return; const l = fil(ui.fil).filter((x) => x.canal === 'texto'); z.replaceChildren(...(l.length ? l.map((x) => el('div', { class: 'bulle' + (x.moi ? ' moi' : '') }, el('p', {}, annoter(x.texte)), el('time', {}, heure(x.t)))) : [el('p', { class: 'vide' }, `Écris à ${P(ui.fil).nom.split(' ')[0]}.`)]), attente[ui.fil] ? el('p', { class: 'ecrit' }, `${P(ui.fil).nom.split(' ')[0]} écrit…`) : ''); z.scrollTop = z.scrollHeight; }
async function envoyerTexto(t) {
  const g = ui.fil, avant = { s: e.drap.salle_cedee, d: e.drap.derogation }; son('envoi'); attente[g] = (attente[g] || 0) + 1; const attendu = demander(g, 'texto', t); listeTextos(); listeFils(); avancer(1);
  const [r] = await Promise.all([attendu, new Promise((ok) => setTimeout(ok, 1300))]); attente[g]--; texto(g, r.replique);
  if (!avant.s && e.drap.salle_cedee) avis('La Salle Érable s’est libérée mardi matin.', () => { ui.jour = 16; ouvrir('salles'); }); if (!avant.d && e.drap.derogation) suiteDerogation();
}

// Voyages
const etiq = (nom, champ) => { champ.id ||= 'ch-' + nom.normalize('NFD').replace(/\W/g, '').toLowerCase(); return el('div', { class: 'champ' }, el('label', { htmlFor: champ.id }, nom), champ); };
const choixDe = (opts, v) => { const s = el('select', {}, ...opts.map(([k, n]) => el('option', { value: k }, n))); if (v != null) s.value = v; return s; };
function voyages() {
  const onglet = (k, n) => el('button', { type: 'button', 'aria-pressed': String(ui.voy === k), onclick: () => { ui.voy = k; ui.choix = null; voyages(); } }, n);
  montrer(el('div', { class: 'site' }, el('header', {}, el('h2', {}, 'Voyages Nordet'), el('p', {}, 'Compte entreprise : Papiers Sorano'), el('div', { class: 'onglets' }, onglet('vols', 'Vols'), onglet('hotels', 'Hôtels'), onglet('route', 'Transport en région'))), el('div', { class: 'resultats' }, ...(ui.choix ? formulaire() : { vols: vols, hotels: hotels, route: route }[ui.voy]()))));
}
const deja = (r, nom) => (r ? el('p', { class: 'deja' }, `Réservation actuelle : ${nom}. Une nouvelle réservation la remplace, sans frais jusqu’à 18 h.`) : null);
const tri = { vols: 'prix' };
function vols() {
  const s = choixDe([['prix', 'Prix'], ['arr', 'Heure d’arrivée'], ['duree', 'Durée']], tri.vols); s.onchange = () => { tri.vols = s.value; voyages(); }; const h = (x) => parseInt(x.duree) * 60 + (+x.duree.split('h ')[1] || 0);
  return [deja(e.vols, e.vols && `${e.vols.cie}, arrivée ${e.vols.arr}`), el('div', { class: 'criteres' }, el('p', {}, 'Tokyo → Montréal, aller-retour, 3 voyageurs. Aller le lundi 15 février, retour le vendredi 19 février en avant-midi. Heures locales.'), etiq('Trier par', s)),
    ...[...VOLS].sort((a, b) => (tri.vols === 'prix' ? a.prix - b.prix : tri.vols === 'arr' ? a.arrMin - b.arrMin : h(a) - h(b))).map((v) => el('div', { class: 'offre' }, el('div', { class: 'horaire' }, el('b', {}, `${v.dep} → ${v.arr}`), el('span', {}, v.trajet), el('span', {}, `${v.cie}, durée ${v.duree}`)), el('p', { class: 'escale' }, v.escale), el('div', { class: 'prix' }, el('b', {}, `${v.prix.toLocaleString('fr-CA')} $`), el('span', {}, 'par personne'), bouton('Choisir', () => { ui.choix = v; voyages(); }, 'fort'))))];
}
const hotels = () => [deja(e.hotel, e.hotel?.nom), ...HOTELS.map((h) => el('div', { class: 'offre' }, el('div', { class: 'horaire' }, el('b', {}, h.nom), el('span', {}, `À ${h.marche} minutes à pied du bureau`)), el('p', { class: 'escale' }, annoter(h.note)), el('div', { class: 'prix' }, el('b', {}, `${h.prix} $`), el('span', {}, 'par nuit, par chambre'), bouton('Choisir', () => { ui.choix = h; voyages(); }, 'fort'))))];
const route = () => [deja(e.minibus, e.minibus?.nom), el('p', { class: 'criteres' }, 'Montréal ↔ Trois-Rivières, mercredi 17 février, 142 km.'), ...ROUTE.map((h) => el('div', { class: 'offre' }, el('div', { class: 'horaire' }, el('b', {}, h.nom)), el('p', { class: 'escale' }, annoter(h.note)), el('div', { class: 'prix' }, el('b', {}, `${h.prix} $`), el('span', {}, 'pour la journée'), bouton('Choisir', () => { ui.choix = h; voyages(); }, 'fort'))))];
function formulaire() {
  const c = ui.choix, k = ui.voy, code = el('input', { id: 'code', autocomplete: 'off', placeholder: 'AAA-0000' }), err = el('p', { class: 'erreur', role: 'alert' }), lignes = [], v = {};
  if (k === 'vols') { v.noms = [0, 1, 2].map((i) => el('input', { id: 'nom' + i, autocomplete: 'off', maxLength: 40, value: e.vols?.noms?.[i] || '' })); v.siege = choixDe([['', 'Aucune préférence'], ['allee', 'Côté allée'], ['hublot', 'Côté hublot']]); v.repas = choixDe([['', 'Aucun'], ...[0, 1, 2].map((i) => [String(i), `Végétarien, passager ${i + 1}`])]); lignes.push(el('p', { class: 'note' }, 'Écris les noms exactement comme au passeport.'), ...v.noms.map((n, i) => etiq(`Passager ${i + 1}`, n)), etiq('Siège du passager 1', v.siege), etiq('Repas spécial', v.repas)); }
  if (k === 'hotels') { const j = Object.entries(JOURS); v.du = choixDe(j, '15'); v.au = choixDe(j, '16'); v.ch = choixDe([1, 2, 3, 4].map((n) => [n, `${n} chambre${n > 1 ? 's' : ''}`]), '1'); v.dem = el('textarea', { rows: 3, id: 'demandes', placeholder: 'Étage, lit, chambre calme…' }); lignes.push(etiq('Arrivée', v.du), etiq('Départ', v.au), etiq('Nombre de chambres', v.ch), etiq('Demandes particulières', v.dem)); }
  const f = el('form', { class: 'reservation', noValidate: true, onsubmit: (ev) => {
    ev.preventDefault(); if (v.noms && v.noms.some((n) => n.value.trim().length < 4)) { err.textContent = 'Il manque le nom complet d’au moins un passager.'; return; } if (v.du && +v.au.value <= +v.du.value) { err.textContent = 'La date de départ doit suivre la date d’arrivée.'; return; } if (!codeValide(code.value)) { err.textContent = 'Numéro de dossier inconnu. Vérifiez-le auprès de votre service des finances.'; return; }
    if (k === 'vols') { e.vols = { ...c, noms: v.noms.map((n) => n.value.trim()), siege: v.siege.value, repas: v.repas.value }; e.file = e.file.filter((x) => x.suite !== 'vols'); e.file.push({ t: e.t + 9, suite: 'vols' }); }
    else if (k === 'hotels') { e.hotel = { ...c, du: +v.du.value, au: +v.au.value, chambres: +v.ch.value, demandes: v.dem.value.trim() }; e.file = e.file.filter((x) => x.suite !== 'hotel'); e.file.push({ t: e.t + 9, suite: 'hotel' }); }
    else { e.minibus = { ...c }; if (probleme(e, 'route') === 'approbation') texto('solange', 'Je vois deux taxis à 920 $ pour Trois-Rivières. Le plafond est de 700 $. Vous m’expliquez?'); }
    ui.choix = null; son('envoi'); sauver(); dock(); avancer(4); voyages(); const q = { vols: 'vols', hotels: 'hotel', route: 'route' }[k]; avis(statut(e, q) === 'attente' ? 'Demande envoyée. Elle dépasse le plafond et attend l’approbation des finances.' : 'Réservation confirmée. Elle est dans ton dossier.');
  } }, el('h3', {}, k === 'vols' ? `${c.cie}, ${c.dep} → ${c.arr}` : c.nom), ...lignes, etiq('Numéro de dossier', code), err, el('div', { class: 'rang' }, el('button', { class: 'fort' }, 'Réserver'), bouton('Retour aux résultats', () => { ui.choix = null; voyages(); })));
  return [f];
}

// Salles
function salles() {
  const r = ui.reunion || 'demarrage', a = e.reunions[r], heures = Array.from({ length: 17 }, (_, i) => 540 + i * 30);
  const f = { r: choixDe([['demarrage', 'Rencontre de démarrage'], ['bilan', 'Bilan de la visite']], r), j: choixDe(Object.entries(JOURS), a?.jour ?? ui.jour), s: choixDe(Object.entries(SALLES).map(([k, x]) => [k, x.nom]), a?.salle), d: choixDe(heures.map((h) => [h, heure(h)]), a?.debut), l: choixDe([[30, '30 minutes'], [60, '1 heure'], [90, '1 h 30'], [120, '2 heures'], [180, '3 heures']], a?.duree ?? 60) }, err = el('p', { class: 'erreur', role: 'alert' });
  f.r.onchange = () => { ui.reunion = f.r.value; const n = e.reunions[f.r.value]; if (n) ui.jour = n.jour; salles(); }; f.j.onchange = () => { ui.jour = +f.j.value; grille(); };
  montrer(el('div', { class: 'agenda' }, el('div', { class: 'tete' }, el('h2', {}, 'Salles de réunion'), el('div', { class: 'onglets', id: 'jours' })), el('div', { id: 'grille' }), el('form', { class: 'reservation', onsubmit: (ev) => {
    ev.preventDefault(); const n = { salle: f.s.value, jour: +f.j.value, debut: +f.d.value, duree: +f.l.value }, q = conflit(e, f.r.value, n); ui.jour = n.jour; grille(); if (q) { err.textContent = `La salle ${SALLES[n.salle].nom} est déjà réservée à cette heure-là : ${q}.`; return; }
    err.textContent = ''; e.reunions[f.r.value] = n; son('envoi'); sauver(); dock(); grille(); avis('C’est à l’horaire.'); avancer(2); const p = probleme(e, f.r.value), m = { petite: ['naoko', 'J’ai vu ta réunion passer. Vous allez être huit, là-dedans? Ça va être serré.'], tot: ['luc', 'Mardi à cette heure-là, ils vont dormir debout, tes visiteurs. Haruka t’avait pas parlé du décalage?'], dentiste: ['luc', 'Mardi après-midi, chu chez le dentiste. Ça peut-tu être le matin?'], jour: ['luc', f.r.value === 'bilan' ? 'Pour le bilan, je pensais jeudi en après-midi, fini avant trois heures. C’est-tu possible?' : 'La rencontre de démarrage, c’était pas mardi?'], courte: ['luc', 'La rencontre de mardi est ben courte. Donne-nous au moins une heure et demie.'] }[p]; if (m) e.file.push({ t: e.t + 5, ev: { genre: 'texto', de: m[0], texte: m[1] } });
  } }, el('h3', {}, 'Réserver une salle'), etiq('Réunion', f.r), etiq('Jour', f.j), etiq('Salle', f.s), etiq('Début', f.d), etiq('Durée', f.l), err, el('button', { class: 'fort' }, a ? 'Déplacer la réunion' : 'Réserver')))); grille();
}
function grille() {
  $('jours')?.replaceChildren(...Object.entries(JOURS).map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(ui.jour === +k), onclick: () => { ui.jour = +k; grille(); } }, n)));
  const o = occupations(e, ui.jour), x = (m) => ((m - 540) / 540) * 100;
  $('grille')?.replaceChildren(el('div', { class: 'heures', 'aria-hidden': 'true' }, ...[9, 11, 13, 15, 17].map((h) => el('span', { style: `left:${x(h * 60)}%` }, `${h} h`))), ...Object.entries(SALLES).map(([k, s]) => el('div', { class: 'salle' }, el('p', {}, el('b', {}, s.nom), el('span', {}, `${s.places} places${s.ecran ? ', écran' : ''}`)), el('div', { class: 'piste' }, ...o.filter((b) => b.salle === k).map((b) => el('div', { class: b.moi ? 'bloc moi' : 'bloc', style: `left:${x(b.a)}%;width:${x(b.b) - x(b.a)}%`, title: `${b.qui}, ${heure(b.a)} à ${heure(b.b)}` }, b.qui))))));
}

// Téléphone et dossier
function telephone() {
  const v = e.vocaux.map((m) => { const tx = el('p', { class: 'transcription', hidden: !m.lu }, annoter(m.texte)), voir = bouton('Lire la transcription', () => { tx.hidden = false; voir.hidden = true; }, 'lien'); voir.hidden = !!m.lu; const jouer = (lent) => async () => { m.lu = m.lu || false; dock(); if (moteur() === 'muet') { avis('Aucune voix n’est offerte ici. Voici la transcription.'); } else await dire(m.de, m.texte, lent); m.lu = true; tx.hidden = false; voir.hidden = true; sauver(); dock(); }; return el('div', { class: 'vocal' }, visage(m.de), el('div', {}, el('b', {}, P(m.de).nom), el('span', {}, `Message vocal, ${heure(m.t)}`), el('div', { class: 'rang' }, bouton('Écouter', jouer(false), 'fort'), bouton('Plus lentement', jouer(true)), bouton('Arrêter', taire), voir), tx)); });
  montrer(el('div', { class: 'tel' }, el('h2', {}, 'Boîte vocale'), ...v, el('h2', {}, 'Appeler'), ...['odile', 'naoko', 'luc', 'solange', 'marc', 'jade'].map((k) => el('div', { class: 'contact' }, visage(k), el('p', {}, el('b', {}, P(k).nom), el('span', {}, `${P(k).titre}, ${P(k).numero || 'poste ' + P(k).poste}`)), el('button', { type: 'button', class: 'fort', id: 'appel-' + k, onclick: () => appeler(k) }, 'Appeler')))));
}
async function appeler(k) { if (k === 'luc' && (e.t < 690 || e.t > 905)) { avis('Ça sonne… Luc ne répond pas. Essaie par écrit.'); son('sonne'); return; } son('sonne'); ui.face = k; await new Promise((ok) => setTimeout(ok, 1700)); ui.face = null; parler(k, 'telephone', k === 'odile' && e.souper.ok ? 'Chez Odile, bonjour! Ah, Papiers Sorano. Vous voulez changer quelque chose à votre réservation?' : APPELS[k](e)); }
const DETAIL = {
  vols: () => e.vols && `${e.vols.cie}, ${e.vols.dep} → ${e.vols.arr}. ${e.vols.noms.join(', ')}. ${e.vols.prix.toLocaleString('fr-CA')} $ par personne.`,
  hotel: () => e.hotel && `${e.hotel.nom}, du ${e.hotel.du} au ${e.hotel.au} février, ${e.hotel.chambres} chambre${e.hotel.chambres > 1 ? 's' : ''}, ${e.hotel.prix} $ la nuit.${e.hotel.demandes ? ` Demande : ${e.hotel.demandes}` : ''}`,
  souper: () => e.souper.ok && `Chez Odile, ${e.souper.heure || 'heure à confirmer'}, ${e.souper.nombre || '?'} personnes${e.drap.resto_vege ? ', un repas végétarien' : ''}.`,
  demarrage: () => reunion('demarrage'), bilan: () => reunion('bilan'), route: () => e.minibus && `${e.minibus.nom}, ${e.minibus.prix} $.`, itineraire: () => e.drap.itineraire && 'Haruka a tout ce qu’il lui faut.' };
const reunion = (q) => { const r = e.reunions[q]; return r && `${JOURS[r.jour]}, ${heure(r.debut)} à ${heure(r.debut + r.duree)}, salle ${SALLES[r.salle].nom}.`; };
function dossier() {
  const n = el('textarea', { id: 'notes', rows: 9, value: e.notes, placeholder: 'Noms, numéros, préférences…', oninput: () => { e.notes = n.value; sauver(); } });
  montrer(el('div', { class: 'dossier' }, el('div', {}, el('h2', {}, 'Visite de Tokyo, 15 au 19 février'), el('ul', {}, ...RUBRIQUES.map(([q, nom]) => { const s = statut(e, q); return el('li', { class: s }, el('div', {}, el('b', {}, nom), el('span', { class: 'etat' }, { fait: 'Réglé', attente: 'En attente des finances', rien: 'À régler' }[q === 'itineraire' && s === 'rien' ? 'rien' : s])), DETAIL[q]() ? el('p', {}, DETAIL[q]()) : null); }))), el('div', { class: 'postit' }, el('label', { htmlFor: 'notes' }, 'Mes notes'), n)));
}

// ————— Lever les yeux : quelqu'un te parle —————
function parler(pnj, canal, ouverture) {
  return new Promise((fini) => {
    ui.face = pnj; taire(); document.activeElement?.blur?.(); const f = $('face'), p = P(pnj); let tours = 0, clos = false, derniere = '', garde = 0;
    f.className = canal; f.hidden = false; const phrase = el('p', { class: 'phrase', 'aria-live': 'polite' }), voir = bouton('Voir les mots', () => { ajuster(-0.01); montrerMots(); }, 'lien');
    const montrerMots = () => { clearTimeout(garde); phrase.replaceChildren(annoter(derniere)); voir.hidden = true; };
    const dit = (t, lent) => { derniere = t; const cache = moteur() !== 'muet' && e.reglages.sousTitres !== 'visibles'; if (cache) { phrase.replaceChildren(el('i', { class: 'onde' }, '…')); voir.hidden = false; if (e.reglages.sousTitres === 'apres') garde = setTimeout(montrerMots, 2500 + t.length * 95); } else montrerMots(); const pour = t; dire(pnj, t, lent).then(() => { if (derniere === pour && e.reglages.sousTitres === 'apres' && !clos) montrerMots(); }); };
    const sortir = () => { if (f.hidden) return; clearTimeout(garde); taire(); f.hidden = true; ui.face = null; avancer(2); $('ecran').focus({ preventScroll: true }); if (['salles', 'dossier', 'telephone'].includes(ui.app)) ouvrir(ui.app); sauver(); if (canal === 'telephone' && pnj === 'odile') avis(e.souper.ok ? 'Le souper est réservé. C’est dans ton dossier.' : 'La réservation n’est pas complète. Tu peux rappeler.'); fini(); };
    const fin = bouton({ telephone: 'Raccrocher', visite: 'Retourner au travail', pause: 'Retourner à mon bureau' }[canal], sortir, 'quitter');
    const rep = composer({ cle: 'oral', pnj, contexte: () => derniere, oral: true, libelle: 'Dire', envoyer: async (t) => {
      if (clos) return; tours++; rep.hidden = true; phrase.replaceChildren(el('span', { class: 'moi-dit' }, t)); voir.hidden = true; avancer(1); const avant = { s: e.drap.salle_cedee, d: e.drap.derogation }, r = await demander(pnj, canal, t, tours >= 9); if (f.hidden) { noter(pnj, false, r.replique, canal); return; }
      noter(pnj, false, r.replique, canal); if (!avant.s && e.drap.salle_cedee) avis('La Salle Érable s’est libérée mardi matin.'); if (!avant.d && e.drap.derogation) avis('Solange a accordé la dérogation.');
      dit(r.replique); if (r.fin || tours >= 9) { clos = true; montrerMots(); fin.classList.add('fort'); fin.focus(); } else { rep.hidden = false; if (matchMedia('(pointer:fine)').matches) rep.querySelector('textarea').focus(); }
    } });
    f.replaceChildren(el('div', { class: 'scene', html: canal === 'telephone' ? decor('bureau') : decor(canal === 'pause' ? 'cuisine' : 'bureau', p.allure) }), el('div', { class: 'dialogue' }, el('div', { class: 'qui' }, canal === 'telephone' ? visage(pnj) : null, el('p', {}, el('b', {}, p.nom), el('span', {}, canal === 'telephone' ? `Au téléphone, ${p.titre}` : p.titre)), el('div', { class: 'rang' }, voir, bouton('Réécouter', () => dit(derniere), 'lien'), bouton('Plus lentement', () => { ajuster(-0.03); dit(derniere, true); }, 'lien'))), phrase, rep, el('div', { class: 'rang bas' }, fin)));
    noter(pnj, false, ouverture, canal); dit(ouverture);
  });
}
function animer() { const f = $('face'); if (!f.hidden) f.classList.toggle('bouge', (etatVoix.actif || Date.now() < etatVoix.jusqua) && Math.floor(Date.now() / 140) % 2 === 0); }
setInterval(animer, 70);

// ————— Début, réglages, fin —————
$('pause').onclick = () => { if (e.fini) return; const p = PAUSES[(e.drap.pauses || 0) % PAUSES.length]; e.drap.pauses = (e.drap.pauses || 0) + 1; avancer(8); if (!ui.face && !e.fini) parler(p.de, 'pause', p.texte); };
$('reglages').onclick = () => {
  const r = e.reglages, sel = (k, nom, o) => { const s = choixDe(Object.entries(o), r[k]); s.id = 'rg-' + k; s.onchange = () => { r[k] = isNaN(+s.value) ? s.value : +s.value; sauver(); }; return etiq(nom, s); };
  $('boite').replaceChildren(el('h2', {}, 'Réglages'), sel('sousTitres', 'Quand on te parle, les mots s’affichent', { apres: 'Après avoir entendu', visibles: 'Tout de suite', demande: 'Seulement si je le demande' }), sel('envoi', 'Au micro, en conversation', { auto: 'Envoyer dès que j’ai fini', relire: 'Me laisser relire' }), sel('voix', 'Voix', { auto: 'La plus naturelle', claude: 'Voix de Claude', navigateur: 'Voix de mon appareil', muet: 'Aucune, je lis' }), sel('debit', 'Débit', { 0.85: 'Posé', 1: 'Normal', 1.12: 'Rapide' }), sel('ambiance', 'Sons de l’ordinateur', { 0: 'Coupés', 0.6: 'Normaux' }), el('div', { class: 'rang' }, bouton('Fermer', () => $('boite').close(), 'fort'))); $('boite').showModal();
};
$('finir').onclick = () => { if (complet(e)) { terminer(); return; } const m = RUBRIQUES.filter(([q]) => statut(e, q) !== 'fait').map(([, n]) => n); $('boite').replaceChildren(el('h2', {}, 'Fermer l’ordi pour ce soir?'), el('p', {}, `Il reste ceci à régler : ${m.join(', ')}.`), el('div', { class: 'rang' }, bouton('Continuer à travailler', () => $('boite').close(), 'fort'), bouton('Finir quand même', () => { $('boite').close(); terminer(); }))); $('boite').showModal(); };
async function terminer() {
  if (e.fini && $('titre').classList.contains('fin')) return; e.fini = true; sauver(); taire(); $('ordi').hidden = true; $('face').hidden = true; ui.face = null; const z = $('titre'); z.hidden = false; z.className = 'fin';
  const suite = el('section', { class: 'soir' }, el('p', { class: 'vide' }, 'Naoko met son manteau et s’arrête près de ton bureau…'));
  z.replaceChildren(el('div', { class: 'carnet' }, el('h1', {}, 'Deux semaines plus tard'), el('dl', {}, ...epilogue(e).flatMap(([j, t]) => [el('dt', {}, j), el('dd', {}, annoter(t))])), suite, el('div', { class: 'rang' }, bouton('Refaire cette journée', recommencer))));
  e.bilan ??= await faireBilan(); sauver(); const b = e.bilan, l = (x) => (Array.isArray(x) ? x : []);
  if (!b?.mot) { const c = e.erreurs.slice(-4); suite.replaceChildren(el('h2', {}, 'Un mot de Naoko'), el('p', {}, 'Bonne première journée. Le plus dur, c’est d’oser décrocher le téléphone, pis tu l’as fait. À demain!'.replace('pis tu l’as fait', Object.values(e.fils).flat().some((x) => x.moi && x.canal === 'telephone') ? 'pis tu l’as fait' : 'mais ça vient vite')), c.length ? el('ul', {}, ...c.map((x) => el('li', {}, el('s', {}, x.dit), ' ', el('mark', {}, x.mieux)))) : ''); return; }
  suite.replaceChildren(el('h2', {}, 'Un mot de Naoko'), el('p', {}, annoter(b.mot)), l(b.bons).length ? el('p', {}, 'Ça sonnait juste : ', ...l(b.bons).map((x) => el('q', {}, String(x)))) : '', l(b.mieux).length ? el('h3', {}, 'Tes phrases, un peu plus d’ici') : '', el('ul', {}, ...l(b.mieux).map((x) => el('li', {}, el('s', {}, x.dit), ' ', el('mark', {}, x.mieux), el('small', {}, ' ' + (x.pourquoi || ''))))), l(b.expressions).length ? el('h3', {}, 'Entendu aujourd’hui') : '', el('ul', {}, ...l(b.expressions).map((x) => el('li', {}, el('b', {}, x.texte), ' : ' + x.sens))));
}
function recommencer() { effacer(); location.reload(); }
function entrer() { $('titre').hidden = true; $('ordi').hidden = false; const neuve = !e.courriels.length; pret = true; arrivages(); if (neuve && innerWidth > 760) ui.mail = e.courriels.find((c) => c.de === 'naoko')?.id; barre(); ouvrir('courriel'); }
function accueil() { const suite = !!e.prenom; $('nouveau').hidden = suite; $('prenom').required = !suite; $('recommencer').hidden = !suite; $('entrer').textContent = suite ? `Reprendre à ${heure(e.t)}` : 'Commencer la journée'; if (e.fini) terminer(); }
$('recommencer').onclick = recommencer;
$('debut').onsubmit = (ev) => { ev.preventDefault(); reveiller(); if (!e.prenom) { e.prenom = $('prenom').value.trim(); if (!e.prenom) return; e.genre = document.querySelector('input[name=genre]:checked').value; } sauver(); entrer(); };
$('decor').innerHTML = decor('bureau'); charger(); accueil();
Promise.all([brancherIA(), brancherVoix(), brancherDictee()]).then(() => { if (pret && !ui.face && !document.activeElement?.closest?.('.composer, .reservation')) ouvrir(ui.app); });
brancherNuage().then((plus) => { if (plus && !pret) accueil(); });
window.__bureau = { get e() { return e; }, ui, avancer, ouvrir, parler, CODE };
