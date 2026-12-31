// Briques communes : éléments, texte où chaque mot s'explique, et la zone de réponse (voix ou clavier).
import { e, sauver, ajuster } from './etat.js';
import { reperer, LEXIQUE } from '../content/lexique.js';
import { definir, commentDire, relire, iaPrete } from './ia.js';
import { dire, ecouter, arreterEcoute, ecoutePossible } from './voix.js';
export const $ = (id) => document.getElementById(id);
export function el(nom, props = {}, ...enfants) {
  const n = document.createElement(nom);
  for (const [k, v] of Object.entries(props)) if (v != null && v !== false) { if (k === 'class') n.className = v; else if (k === 'html') n.innerHTML = v; else if (k.startsWith('on')) n[k] = v; else if (k in n && k !== 'list') n[k] = v; else n.setAttribute(k, v); }
  n.append(...enfants.flat().filter((x) => x != null && x !== false)); return n;
}
export const bouton = (t, f, c) => el('button', { type: 'button', class: c, onclick: f }, t);
let minAvis = 0;
export function avis(t, action) { const z = $('avis'); z.replaceChildren(action ? bouton(t, () => { z.replaceChildren(); action(); }) : el('p', {}, t)); clearTimeout(minAvis); minAvis = setTimeout(() => z.replaceChildren(), 7000); }

export function annoter(texte) {
  const f = document.createDocumentFragment(); let i = 0;
  const mots = (s) => { for (const m of s.split(/([\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*)/u)) f.append(/^[\p{L}]/u.test(m) ? el('span', { class: 'mot' }, m) : m); };
  for (const x of reperer(texte)) { mots(texte.slice(i, x.debut)); f.append(el('span', { class: 'mot connu', 'data-id': x.id, tabindex: 0, role: 'button' }, x.texte)); i = x.fin; }
  mots(texte.slice(i)); return el('span', { class: 'annote', 'data-t': texte }, f);
}
async function expliquer(m) {
  const z = $('def'), id = m.dataset.id, mot = m.textContent, r = m.getBoundingClientRect(), phrase = m.closest('.annote').dataset.t;
  const poser = (sens, note) => { z.replaceChildren(el('b', {}, mot), el('p', {}, sens), note ? el('small', {}, note) : null); z.hidden = false; const w = Math.min(300, innerWidth - 32); z.style.width = w + 'px'; z.style.left = Math.max(16, Math.min(innerWidth - w - 16, r.left)) + 'px'; const h = z.offsetHeight; z.style.top = (r.bottom + h + 14 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px'; };
  if (id) { const x = LEXIQUE[id]; e.lexique[id] = { ...(e.lexique[id] || {}), vu: Date.now() }; sauver(); poser(x.sens, x.note); return; }
  if (!iaPrete()) { poser('Pas de définition pour ce mot sans connexion à Claude.', ''); return; }
  poser('Un instant…', ''); const d = await definir(mot, phrase); if (!z.hidden && z.querySelector('b')?.textContent === mot) poser(d?.sens || 'La définition n’a pas pu être chargée.', d?.note || '');
}
document.addEventListener('click', (ev) => { const m = ev.target.closest?.('.mot'); if (m) expliquer(m); else if (!ev.target.closest?.('#def')) $('def').hidden = true; });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') $('def').hidden = true; if (ev.key === 'Enter' && ev.target.classList?.contains('connu')) expliquer(ev.target); });

const MICRO = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 0 0-7 0v5A3.5 3.5 0 0 0 12 15z" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const brouillons = {}; let numero = 0;
/** cle garde le brouillon. oral : le micro envoie tout seul. long : courriel, avec relecture par Naoko. */
export function composer({ cle, pnj, contexte, envoyer, oral, long, libelle = 'Envoyer' }) {
  const id = 'rep' + ++numero, champ = el('textarea', { id, rows: long ? 9 : oral ? 2 : 1, placeholder: oral && ecoutePossible() ? 'Parle, ou écris' : long ? 'Ton courriel' : 'Ta réponse', 'aria-label': 'Ta réponse', value: brouillons[cle] || '', maxLength: 3000 });
  const aide = el('p', { class: 'aide', 'aria-live': 'polite' }), tournure = el('div', { class: 'tournure', hidden: true, 'aria-live': 'polite' }), a = () => (typeof pnj === 'function' ? pnj() : pnj);
  const partir = () => { const t = champ.value.trim(); if (!t) { champ.focus(); return; } if (long && envoyer(t) === false) return; champ.value = ''; brouillons[cle] = ''; tournure.hidden = true; aide.textContent = ''; if (!long) envoyer(t); };
  champ.oninput = () => { brouillons[cle] = champ.value; };
  champ.onkeydown = (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && !long && !ev.isComposing) { ev.preventDefault(); partir(); } };
  const mic = el('button', { type: 'button', class: 'micro', html: MICRO, 'aria-label': 'Parler', 'aria-pressed': 'false', hidden: !ecoutePossible() });
  mic.onclick = () => {
    if (mic.getAttribute('aria-pressed') === 'true') { arreterEcoute(); return; }
    mic.setAttribute('aria-pressed', 'true'); const debut = champ.value ? champ.value.trim() + ' ' : ''; aide.textContent = 'Je t’écoute. Prends ton temps.';
    ecouter((t) => { champ.value = debut + t; champ.oninput(); }, (raison) => { mic.setAttribute('aria-pressed', 'false'); aide.textContent = raison || ''; mic.hidden = !ecoutePossible(); if (!champ.isConnected) return; if (oral && !raison && e.reglages.envoi === 'auto' && champ.value.trim().length > debut.length) partir(); else champ.focus(); });
  };
  const cd = bouton('Comment dire?', async () => {
    const idee = champ.value.slice(champ.selectionStart, champ.selectionEnd).trim() || champ.value.trim(); if (!idee) { aide.textContent = 'Écris ton idée comme elle vient, même en anglais, puis touche « Comment dire? ».'; champ.focus(); return; }
    cd.disabled = true; aide.textContent = 'Un instant…'; const r = await commentDire(idee, a(), contexte?.()); cd.disabled = false; aide.textContent = ''; if (typeof r?.phrase !== 'string') { aide.textContent = 'Ça n’a pas marché. Essaie avec les mots que tu as.'; return; }
    ajuster(-0.02); const k = r.cle ? r.phrase.indexOf(r.cle) : -1; tournure.replaceChildren(el('p', {}, ...(k < 0 ? [r.phrase] : [r.phrase.slice(0, k), el('mark', {}, r.cle), r.phrase.slice(k + r.cle.length)])), el('small', {}, long ? 'Écris-le à ta façon.' : 'À toi de le dire.'), bouton('Écouter', () => dire('toi', r.phrase))); tournure.hidden = false;
    if (champ.value.trim() === idee) { champ.value = ''; champ.oninput(); } champ.focus();
  }, 'lien'); cd.hidden = !iaPrete();
  const nk = long && iaPrete() ? bouton('Faire relire par Naoko', async () => {
    const t = champ.value.trim(); if (t.length < 15) { aide.textContent = 'Écris d’abord ton courriel.'; return; } nk.disabled = true; aide.textContent = 'Naoko lit…'; const r = await relire(t, a()); nk.disabled = false; aide.textContent = ''; if (typeof r?.version !== 'string') { aide.textContent = 'Naoko est au téléphone. Réessaie dans un instant.'; return; }
    const ch = (Array.isArray(r.changements) ? r.changements : []).filter((c) => c?.dit && c?.mieux); for (const c of ch) e.erreurs.push({ dit: c.dit, mieux: c.mieux }); sauver();
    tournure.replaceChildren(el('p', { class: 'mot-naoko' }, el('b', {}, 'Naoko : '), r.mot || ''), ch.length ? el('ul', {}, ch.map((c) => el('li', {}, el('s', {}, c.dit), ' ', el('mark', {}, c.mieux), c.pourquoi ? el('small', {}, ' ' + c.pourquoi) : ''))) : null, bouton('Prendre sa version', () => { champ.value = r.version; champ.oninput(); tournure.hidden = true; champ.focus(); }), bouton('Garder la mienne', () => { tournure.hidden = true; })); tournure.hidden = false;
  }, 'lien') : null;
  return el('form', { class: 'composer' + (long ? ' long' : ''), onsubmit: (ev) => { ev.preventDefault(); partir(); } }, tournure, el('div', { class: 'saisie' }, mic, champ, el('button', { class: 'fort' }, libelle)), aide, el('div', { class: 'rang' }, cd, nk));
}
