// Une conversation dans la scène : on parle ou on écrit librement, les gens répondent, et le monde bouge selon les règles.
import { PERSONNAGES } from '../content/personnages.js'; import { e, retenir } from './etat.js'; import { repondreEcrit, suggestions } from './cerveau.js'; import { improviser, iaPrete } from './ia.js'; import { dire, taire, ecouter, arreterEcoute, enEcoute, moyenEcoute, micro } from './voix.js'; import { gens } from './gens.js'; import { regard } from './joueur.js';
import { el, $, bouton, pauses, garderFil, fil, dernierTexte, annoncer } from './ui.js';
export const ech = { c: null }; let effets = () => {}, faits = () => [], surFin = () => {}; export const brancher = (o) => { effets = o.effets; faits = o.faits; surFin = o.fin; };
const pos = (id) => gens.get(id)?.racine.position; let parole = 0;
export function parler(o) {
  if (ech.c) finir(); const c = { tours: [], suite: [], entre: 0, mode: 'face', ...o, avec: o.avec || o.gens[0] }; ech.c = c; e.conv = null; $('#echange').hidden = false; document.body.classList.add('parle'); zone(); if (c.mode === 'face' && pos(c.avec)) regard.vers = pos(c.avec); for (const g of c.gens) { const p = gens.get(g); if (p) p.regard = 1; }
  (async () => { for (const l of c.ouverture || []) { if (ech.c !== c || c.tours.some((t) => t.qui === 'moi')) { if (ech.c === c && l[1]) noter(c, l[0], l[1]); continue; } if (Array.isArray(l)) await ligne(c, l[0], l[1]); } })(); return c;
}
const noter = (c, qui, texte) => { c.tours.push({ qui, texte }); garderFil(qui, texte, PERSONNAGES[qui]?.nom || 'Toi'); };
async function ligne(c, qui, texte) {
  const id = ++parole; noter(c, qui, texte); const p = gens.get(qui), n = el('p', { 'data-qui': qui, class: 'dit' }, el('b', {}, `${PERSONNAGES[qui].nom}${c.mode === 'tel' ? (qui === c.avec ? ', au téléphone' : ', plus loin') : ''} `), el('span', { class: 'cache', 'data-t': '' }, e.reglages.soustitres ? texte : '…')); if (!e.reglages.soustitres) n.append(bouton('Voir le texte', (ev) => { n.querySelector('.cache').textContent = texte; ev.target.remove(); }, 'lien'));
  const L = $('#lignes'); L.append(n); while (L.children.length > 4) L.firstChild.remove(); [...L.children].forEach((x, i) => x.classList.toggle('vieux', i < L.children.length - 2)); dernierTexte.n = n.querySelector('.cache'); if (p) p.parle = 99; if (c.mode === 'face' && pos(qui)) regard.vers = pos(qui);
  const t0 = performance.now(); await dire(qui, texte); const lu = Math.min(5200, 500 + texte.length * 42) / (ech.vite || 1); while (id === parole && performance.now() - t0 < lu && ech.c === c) await new Promise((ok) => setTimeout(ok, 90)); if (p) p.parle = 0;
}
let champ, liste, etatMic; function zone() {
  const Z = $('#echange'); champ = el('textarea', { rows: 1, lang: 'fr', placeholder: 'Écris ce que tu dis…', 'aria-label': 'Ta réplique', maxLength: 600 }); liste = el('div', { id: 'pistes', hidden: true }); etatMic = el('span', { id: 'mic', hidden: true }, el('i'), 'Je t’écoute');
  champ.onfocus = () => pauses.add('ecrire'); champ.onblur = () => { pauses.delete('ecrire'); }; champ.oninput = () => { champ.style.height = 'auto'; champ.style.height = Math.min(120, champ.scrollHeight) + 'px'; }; champ.onkeydown = (ev) => { ev.stopPropagation(); if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); partir(); } else if (ev.key === 'Escape') { ev.preventDefault(); champ.blur(); } };
  const mic = bouton('Parler', null, 'mic'); mic.onpointerdown = (ev) => { ev.preventDefault(); ecoute(); }; mic.onpointerup = mic.onpointerleave = () => lacher(); mic.append(el('kbd', {}, 'V')); const k = (t, touche, f) => { const b = bouton(t, f); b.append(el('kbd', {}, touche)); return b; };
  Z.replaceChildren(el('div', { id: 'lignes', 'aria-live': 'polite' }), liste, el('div', { class: 'saisie' }, champ, bouton('Dire', partir, 'fort')), el('div', { class: 'outils' }, mic, etatMic, k('Réécouter', 'R', () => rejouer()), k('Une piste ?', 'H', () => pistes(liste.hidden)), k('Anglais', 'T', () => import('./ui.js').then((m) => m.anglaisIci())), k('S’éloigner', 'Échap', () => quitter())));
}
export const ecrire = () => { if (ech.c) { champ.focus(); } }; function partir() { const t = champ.value.trim(); if (!t) return; champ.value = ''; champ.style.height = ''; champ.blur(); envoyer(t); }
export function pistes(oui) { if (!ech.c) return; liste.hidden = !oui; if (oui) liste.replaceChildren(...suggestions(ech.c).map((s, i) => el('p', { onclick: (ev) => { if (!ev.altKey) { champ.value = s; liste.hidden = true; champ.focus(); champ.oninput(); } } }, el('kbd', {}, i + 1), s))); }
export const prendrePiste = (i) => { const p = liste && !liste.hidden && liste.children[i]; if (p) { p.click(); return true; } return false; };
export function rejouer(lent) { const d = [...fil].reverse().find((x) => PERSONNAGES[x.qui]); if (d) dire(d.qui, d.texte, lent); }
let prise = 0; export async function ecoute() {
  const c = ech.c; if (!c || enEcoute() || prise) return; if (!moyenEcoute()) { annoncer('Le micro n’est pas configuré. Entrée pour écrire, ou regarde « Voix et micro » dans les réglages.'); return; } prise = 1; taire(); etatMic.hidden = false; const h = setInterval(() => { etatMic.firstChild.style.transform = `scale(${1 + micro.niveau * 1.4})`; }, 70); pauses.add('ecrire');
  const r = await ecouter((t) => { champ.value = t; }); clearInterval(h); prise = 0; etatMic.hidden = true; pauses.delete('ecrire'); if (ech.c !== c) return; if (r?.erreur) { annoncer(r.erreur); champ.value = ''; return; } if (!r) { champ.value = ''; return; } if (e.reglages.apercu || /\d|pas|sans|non/i.test(r)) { champ.value = r; champ.focus(); champ.oninput(); } else { champ.value = ''; envoyer(r); }
}
export const lacher = (annule) => { if (enEcoute()) arreterEcoute(annule); };
export async function envoyer(texte) {
  const c = ech.c; if (!c || c.attend) return; taire(); parole++; c.gens.forEach((g) => { const p = gens.get(g); if (p) p.parle = 0; }); noter(c, 'moi', texte); const n = el('p', { class: 'moi', 'data-qui': 'moi' }, texte), L = $('#lignes'); L.append(n); while (L.children.length > 4) L.firstChild.remove(); liste.hidden = true; c.dits = (c.dits || 0) + 1;
  const r = repondreEcrit(c, texte); c.attend = 1; let dit = { qui: r.qui, texte: r.texte }, fin = r.fin; if (iaPrete() && !r.exact) { const pts = el('p', { class: 'dit vieux' }, '…'); L.append(pts); const x = await improviser(c, texte, r, c.gens.flatMap((g) => faits(g).map((f) => `- ${f}`))); pts.remove(); if (ech.c !== c) { effets(r.effets, c); return; } if (x) { dit = x; if (x.souvenir) retenir(x.qui, x.souvenir); if (!r.sur && x.fin) fin = 1; } } else await new Promise((ok) => setTimeout(ok, 350 + Math.random() * 350));
  c.attend = 0; if (ech.c !== c) { effets(r.effets, c); return; } effets(r.effets, c); await ligne(c, dit.qui, dit.texte); if (ech.c !== c) return; const s = c.suite[0]; if (s && (c.dits >= (s.apres || 1) || fin)) { c.suite.shift(); for (const l of s.lignes) { if (ech.c !== c) return; await ligne(c, l[0], l[1]); } s.effets && effets(s.effets, c); fin = 0; } if (fin && !c.attend) setTimeout(() => ech.c === c && !champ.value && finir(), 900);
}
/** Ajoute une réplique de quelqu'un pendant l'échange (réaction à un geste, par exemple). */
export const reagit = (l) => (ech.c ? l.reduce((p, [q, t]) => p.then(() => ech.c && ligne(ech.c, q, t)), Promise.resolve()) : Promise.resolve());
export const quitter = () => finir();
export function finir() { const c = ech.c; if (!c) return; taire(); parole++; lacher(true); ech.c = null; regard.vers = null; pauses.delete('ecrire'); champ.blur(); $('#echange').hidden = true; document.body.classList.remove('parle'); for (const g of c.gens) { const p = gens.get(g); if (p) { p.regard = 0; p.parle = 0; } } surFin(c); c.surFin?.(c); }
