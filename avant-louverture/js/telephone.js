// Ton cellulaire : textos, commandes en ligne, choses à faire. Le café continue de vivre pendant que tu as le nez dedans.
import { e, sauver, memoriser } from './etat.js';
import { PERSONNAGES } from '../content/personnages.js';
import { article } from '../content/menu.js';
import { LAITS } from './simulation.js';
import { $, el, annoter, bouton } from './ui.js';
import { repondre } from './ia.js';
import { son } from './audio.js';
export const tel = { ouvert: false, onglet: 'textos', fil: null, enLigne: [], nonLus: new Set(), aFaire: () => [], accepter: () => {}, surFermeture: () => {} };
const fil = (id) => (e.fils[id] ??= []), ecrit = new Set(), sujets = {};
export const decrire = (l) => `${article(l.id).nom}${l.lait ? ', ' + LAITS[l.lait].nom : ''}`;
export function pastille() { const n = tel.nonLus.size + tel.enLigne.filter((c) => c.etat === 'neuve').length, b = $('b-tel'); b.querySelector('i').textContent = n || ''; b.querySelector('i').hidden = !n; }
export function recevoirTexto(t) { sujets[t.de] = { ...t, i: 0 }; const f = fil(t.de); t.texte.forEach((x) => f.push({ t: x, j: e.jour })); e.fils[t.de] = f.slice(-40); e.vusTextos.push(t.id); tel.nonLus.add(t.de); son('vibre'); pastille(); if (tel.ouvert) dessiner(); sauver(); }
export function recevoirCommande(c) { tel.enLigne.push(c); son('vibre'); pastille(); if (tel.ouvert) dessiner(); }
async function envoyer(id, texte) {
  const f = fil(id); f.push({ t: texte, moi: 1, j: e.jour }); e.journal.push({ moi: texte, pnj: id }); ecrit.add(id); dessiner(); sauver(); const s = sujets[id], debut = Date.now();
  const r = await repondre({ pnj: id, conv: { lieu: 'par texto, pendant le quart du joueur', brief: `C’est un échange de textos, pas une conversation orale : un message court, comme un vrai texto. ${s?.brief || 'Jasette libre entre vous deux.'}` }, tours: f.slice(-12).map((m) => (m.moi ? { moi: m.t, pnj: id } : { dit: m.t, pnj: id })), restants: [], derniers: false });
  await new Promise((ok) => setTimeout(ok, Math.max(0, 1400 - (Date.now() - debut)))); let rep = r?.replique; if (r) { memoriser(id, r.souvenirs); for (const o of r.langue) { e.observations.push({ ...o, pnj: id }); if (o.type === 'erreur' && o.mieux) e.erreurs.push({ dit: o.extrait, mieux: o.mieux, pourquoi: o.pourquoi || '', jour: e.jour }); } }
  if (!rep && s && s.i < s.secours.length) rep = s.secours[s.i++]; ecrit.delete(id); if (rep) { f.push({ t: rep, j: e.jour }); e.journal.push({ pnj: id, dit: rep }); son('vibre', 0.5); if (!tel.ouvert || tel.fil !== id) tel.nonLus.add(id); } pastille(); if (tel.ouvert) dessiner(); sauver();
}
function dessiner() {
  const z = $('tel-corps'), garde = $('tel-texte')?.value || '', actif = document.activeElement?.id === 'tel-texte'; for (const b of $('tel-onglets').children) b.setAttribute('aria-pressed', String(b.dataset.o === tel.onglet));
  if (tel.onglet === 'textos' && tel.fil) {
    const p = PERSONNAGES[tel.fil]; tel.nonLus.delete(tel.fil); pastille();
    const champ = el('input', { id: 'tel-texte', placeholder: 'Message', 'aria-label': `Écrire à ${p.nom}`, autocomplete: 'off', maxlength: 300, enterkeyhint: 'send' }); champ.value = garde;
    const liste = el('div.bulles', {}, fil(tel.fil).map((m) => el('p' + (m.moi ? '.moi' : ''), {}, m.moi ? m.t : annoter(m.t))), ecrit.has(tel.fil) ? el('p.ecrit', {}, '…') : null);
    z.replaceChildren(el('div.tete', {}, bouton('Retour', () => { tel.fil = null; dessiner(); }), el('b', {}, p.nom)), liste, el('form.ecrire', { onsubmit: (ev) => { ev.preventDefault(); const t = champ.value.trim(); if (!t) return; champ.value = ''; envoyer(tel.fil, t); } }, champ, el('button.plein', { type: 'submit' }, 'Envoyer'))); liste.scrollTop = 1e6; if (actif) champ.focus();
  } else if (tel.onglet === 'textos') { const ids = Object.keys(e.fils).filter((id) => e.fils[id].length && PERSONNAGES[id]); z.replaceChildren(ids.length ? el('ul.fils', {}, ids.map((id) => el('li', {}, el('button' + (tel.nonLus.has(id) ? '.neuf' : ''), { type: 'button', onclick: () => { tel.fil = id; dessiner(); } }, el('b', {}, PERSONNAGES[id].nom), el('span', {}, e.fils[id].at(-1).t))))) : el('p.vide', {}, 'Aucun message pour l’instant.')); }
  else if (tel.onglet === 'commandes') z.replaceChildren(tel.enLigne.length ? el('ul.enligne', {}, [...tel.enLigne].reverse().map((c) => el('li', {}, el('b', {}, c.nom), el('ul', {}, c.commande.map((l) => el('li', {}, decrire(l)))), c.note ? el('p.note', {}, c.note) : null,
    c.etat === 'neuve' ? el('div.rangee', {}, ...[10, 20].map((m) => bouton(`Prête dans ${m} min`, () => { c.etat = 'acceptee'; tel.accepter(c, m); pastille(); dessiner(); }, 'plein')), bouton('Refuser', () => { c.etat = 'refusee'; pastille(); dessiner(); })) : el('small', {}, { acceptee: 'Acceptée. Le billet est au comptoir.', refusee: 'Refusée.', expiree: 'Sans réponse, annulée.', livree: 'Ramassée.' }[c.etat])))) : el('p.vide', {}, 'Les commandes en ligne arrivent ici.'));
  else { const l = tel.aFaire(); z.replaceChildren(l.length ? el('ul.afaire', {}, l.map((x) => el('li', {}, x))) : el('p.vide', {}, 'Tout est à l’ordre. Prends une gorgée d’eau.')); }
}
export function ouvrir(onglet) { tel.ouvert = true; $('tel').hidden = false; tel.onglet = onglet || (tel.enLigne.some((c) => c.etat === 'neuve') && !tel.nonLus.size ? 'commandes' : 'textos'); if (tel.nonLus.size) tel.fil = [...tel.nonLus][0]; dessiner(); }
export function fermer() { if (!tel.ouvert) return; tel.ouvert = false; $('tel').hidden = true; tel.surFermeture(); }
for (const b of $('tel-onglets').children) b.onclick = () => { tel.onglet = b.dataset.o; tel.fil = null; dessiner(); };
$('tel-fermer').onclick = fermer; addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fermer(); });
