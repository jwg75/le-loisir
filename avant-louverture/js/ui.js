// Tout ce qui s'écrit par-dessus la scène : récitatifs, répliques, saisie, définitions, panneaux.
import { e, sauver, ajuster } from './etat.js';
import { PERSONNAGES } from '../content/personnages.js';
import { LEXIQUE, reperer } from '../content/lexique.js';
import { revoir } from './simulation.js';
import { dire, taire, ecouter, arreterEcoute, ecoutePossible, moteur } from './voix.js';
import { definir, iaPrete, commentDire } from './ia.js';
export const $ = (id) => document.getElementById(id);
/** Fabrique d'éléments : el('p.classe', {attr}, ...enfants). Le texte passe toujours par textContent. */
/** Espaces insécables là où une ligne ne doit pas casser. */
export const typo = (t) => String(t).replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace(/ ([:%$°])/g, '\u00a0$1');
export function el(sel, attrs = {}, ...enfants) {
  const [t, ...c] = sel.split('.'), n = document.createElement(t || 'div'); if (c.length) n.className = c.join(' ');
  for (const [k, v] of Object.entries(attrs)) k.startsWith('on') ? n.addEventListener(k.slice(2), v) : v === true ? n.setAttribute(k, '') : v !== false && v != null && n.setAttribute(k, v);
  n.append(...enfants.flat().filter((x) => x != null).map((x) => (typeof x === 'string' ? typo(x) : x))); return n;
}
export const bouton = (texte, f, cl = '') => el('button' + (cl ? '.' + cl : ''), { type: 'button', onclick: f }, texte);
export const lieu = (heure, nom) => { $('heure').textContent = heure; $('lieu').textContent = nom; };
export const consigne = (t) => { $('consigne').textContent = typo(t || ''); $('consigne').hidden = !t; };
export const annoncer = (t) => { const n = $('avis'); n.textContent = typo(t); n.hidden = false; clearTimeout(annoncer.m); annoncer.m = setTimeout(() => { n.hidden = true; }, 5200); };

// ————— Texte annoté : les expressions d'ici se touchent, tout autre mot aussi —————
export function annoter(brut, noter = true) {
  const texte = typo(brut);
  const f = document.createDocumentFragment(), marques = reperer(texte); let i = 0;
  const mots = (s) => { for (const m of s.split(/(\p{L}[\p{L}’'-]*)/u)) if (/\p{L}/u.test(m)) f.append(el('span.mot', { onclick: (ev) => ouvrirDef(ev.currentTarget, m, texte) }, m)); else f.append(m); };
  for (const x of marques) { mots(texte.slice(i, x.debut)); f.append(el('button.expr', { type: 'button', onclick: (ev) => ouvrirDef(ev.currentTarget, x.texte, texte, x.id) }, x.texte)); i = x.fin;
    if (noter) { const v = e.lexique[x.id]; e.lexique[x.id] = v ? { ...v, vus: v.vus + (v.dernier === e.jour ? 0 : 1), dernier: e.jour } : { vus: 1, employes: 0, niveau: 0, prochain: e.jour + 1, dernier: e.jour, premier: e.jour, mot: x.texte, exemple: texte.slice(0, 140) }; } }
  mots(texte.slice(i)); return f;
}
async function ouvrirDef(cible, mot, phrase, id) {
  const n = $('definition'), r = cible.getBoundingClientRect(); const poser = () => { n.style.left = Math.max(12, Math.min(innerWidth - n.offsetWidth - 12, r.left)) + 'px'; n.style.top = Math.max(12, r.top - n.offsetHeight - 10) + 'px'; };
  const x = id && LEXIQUE[id]; n.replaceChildren(el('b', {}, mot), el('p', {}, x ? x.sens : iaPrete() ? '…' : 'Pas de définition hors ligne pour ce mot.')); if (x?.note) n.append(el('small', {}, x.note)); n.hidden = false; poser();
  if (x) return; const d = await definir(mot, phrase); if (n.hidden || n.firstChild.textContent !== mot) return;
  if (d?.sens) { n.children[1].textContent = d.sens; if (d.note) n.append(el('small', {}, String(d.note))); poser(); } else if (iaPrete()) n.children[1].textContent = 'Définition introuvable pour l’instant.';
}
document.addEventListener('pointerdown', (ev) => { if (!ev.target.closest('#definition,.mot,.expr')) $('definition').hidden = true; });
/** Le joueur a-t-il employé des expressions déjà croisées ? On les fait mûrir. */
export function reconnaitre(texte) { for (const x of reperer(texte)) e.lexique[x.id] = { exemple: texte.slice(0, 140), mot: x.texte, premier: e.jour, ...revoir(e.lexique[x.id], true, e.jour), dernier: e.jour }; }

// ————— Répliques —————
let derniere = null, suite = null, devoile = 0;
function afficher(pnj, texte) {
  const p = PERSONNAGES[pnj]; $('bulle').hidden = false; $('bulle').className = ''; $('qui').textContent = p.nom; $('titre-qui').textContent = p.titre;
  const z = $('texte'); z.replaceChildren(annoter(texte)); derniere = { pnj, texte };
  const parole = moteur() !== 'muet', cache = parole && e.reglages.sousTitres !== 'visibles'; z.classList.toggle('cache', cache); clearTimeout(devoile); if (cache && e.reglages.sousTitres === 'apres') devoile = setTimeout(montrerTexte, 2500 + texte.length * 95); $('voir').hidden = !cache; $('outils').hidden = moteur() === 'muet';
}
/** On écoute d'abord ; les mots apparaissent quand la voix a fini, ou dès qu'on les demande. */
function montrerTexte() { clearTimeout(devoile); $('texte').classList.remove('cache'); $('voir').hidden = true; }
function prononcer(pnj, texte) { const d = derniere; dire(pnj, texte).then(() => { if (d === derniere && e.reglages.sousTitres === 'apres') montrerTexte(); }); }
$('voir').onclick = () => { ajuster(-0.01); montrerTexte(); };
$('redire').onclick = () => derniere && dire(derniere.pnj, derniere.texte);
$('lentement').onclick = () => { if (!derniere) return; ajuster(-0.03); dire(derniere.pnj, derniere.texte, true); };
export function fermerBulle() { taire(); $('bulle').hidden = true; $('saisie').hidden = true; $('continuer').hidden = true; suite = null; }
export const parler = (pnj, texte) => { afficher(pnj, texte); $('saisie').hidden = true; $('continuer').hidden = true; prononcer(pnj, texte); };
export const remontrer = (pnj, texte) => { afficher(pnj, texte); $('continuer').hidden = true; };
export const penser = (pnj) => { $('bulle').hidden = false; $('bulle').className = 'pense'; $('qui').textContent = PERSONNAGES[pnj].nom; $('texte').replaceChildren(el('i.points', { 'aria-label': 'réfléchit' }, el('b'), el('b'), el('b'))); $('saisie').hidden = true; $('continuer').hidden = true; $('voir').hidden = true; };
export function continuer(texte = 'Continuer') { return new Promise((ok) => { const b = $('continuer'); b.textContent = texte; b.hidden = false; $('saisie').hidden = true; suite = () => { suite = null; b.hidden = true; taire(); ok(); }; b.focus({ preventScroll: true }); }); }
$('continuer').onclick = () => suite?.();
export async function recit(texte, surtitre = '') {
  fermerBulle(); $('bulle').hidden = false; $('bulle').className = 'recit'; $('qui').textContent = surtitre; $('titre-qui').textContent = ''; $('texte').className = ''; $('texte').replaceChildren(annoter(texte)); $('voir').hidden = true; $('outils').hidden = true; await continuer(); fermerBulle();
}

/** Attend la réponse libre du joueur. Résout { texte } ou { partir: true }. */
export function demander({ pistes = [], partir = false, sortie = 'Prendre congé' }) {
  return new Promise((ok) => {
    const champ = $('reponse'), mic = $('micro'), f = $('saisie'); f.hidden = false; $('continuer').hidden = true; champ.value = e.brouillon || ''; $('partir').hidden = !partir; $('partir').textContent = sortie; $('pistes').hidden = true; $('aide-micro').textContent = '';
    $('pistes').replaceChildren(...pistes.map((p) => el('li', {}, p))); $('coup-de-pouce').hidden = !pistes.length; mic.hidden = !ecoutePossible(); mic.setAttribute('aria-pressed', 'false'); f.classList.toggle('avec-micro', !mic.hidden); champ.placeholder = mic.hidden ? 'Ta réponse' : 'Parle, ou écris'; $('dire-comment').hidden = !iaPrete(); $('tournure').hidden = true;
    if (matchMedia('(pointer: fine)').matches) champ.focus({ preventScroll: true });
    let ecoute = false; const fin = (r) => { if (ecoute) arreterEcoute(); f.hidden = true; taire(); delete e.brouillon; f.onsubmit = mic.onclick = $('partir').onclick = champ.oninput = null; ok(r); };
    f.onsubmit = (ev) => { ev.preventDefault(); const t = champ.value.trim(); if (t) fin({ texte: t.slice(0, 900) }); };
    champ.oninput = () => { e.brouillon = champ.value; };
    mic.onclick = () => { if (ecoute) { arreterEcoute(); return; } ecoute = true; sauver(); mic.setAttribute('aria-pressed', 'true'); $('aide-micro').textContent = e.reglages.envoi === 'auto' ? 'Je t’écoute. Prends ton temps : ça part tout seul quand tu as fini.' : 'Je t’écoute. Touche le micro quand tu as fini, relis, puis envoie.'; const debut = champ.value ? champ.value + ' ' : '';
      ecouter((t) => { champ.value = debut + t; e.brouillon = champ.value; }, (raison) => { ecoute = false; if (f.hidden) return; mic.setAttribute('aria-pressed', 'false'); $('aide-micro').textContent = raison || ''; mic.hidden = !ecoutePossible(); if (!raison && e.reglages.envoi === 'auto' && champ.value.trim().length > debut.length) { fin({ texte: champ.value.trim().slice(0, 900) }); return; } champ.focus({ preventScroll: true }); }); };
    // Le mot manque : l'idée en vrac (même en anglais) devient une phrase d'ici, qu'on entend, puis qu'on dit soi-même.
    $('dire-comment').onclick = async () => { const idee = champ.value.trim(), b = $('dire-comment'), z = $('tournure'); if (!idee) { $('aide-micro').textContent = 'Écris ton idée comme elle vient, même en anglais, puis touche « Comment dire? ».'; champ.focus({ preventScroll: true }); return; }
      b.disabled = true; $('aide-micro').textContent = 'Un instant…'; const pour = derniere, r = await commentDire(idee, pour.pnj, pour.texte); b.disabled = false; if (f.hidden || derniere !== pour) return; $('aide-micro').textContent = ''; if (typeof r?.phrase !== 'string') { $('aide-micro').textContent = 'Ça n’a pas marché. Essaie de le dire avec les mots que tu as.'; return; }
      ajuster(-0.02); const p = r.phrase, k = typeof r.cle === 'string' ? p.indexOf(r.cle) : -1; z.replaceChildren(el('p', {}, ...(k >= 0 ? [p.slice(0, k), el('b', {}, r.cle), p.slice(k + r.cle.length)] : [p])), el('small', {}, 'À toi de le dire.'), bouton('Écouter', () => dire('sam', p))); z.hidden = false; champ.value = ''; champ.oninput(); champ.focus({ preventScroll: true }); };
    $('partir').onclick = () => fin({ partir: true });
  });
}
$('coup-de-pouce').onclick = () => { $('pistes').hidden = !$('pistes').hidden; };

addEventListener('keydown', (ev) => { if (suite && ['KeyE', 'Space', 'Enter'].includes(ev.code) && $('panneau').hidden) { ev.preventDefault(); if (!ev.repeat) suite(); } });
/** Une phrase entendue en passant, sans arrêter la partie. */
let minuteur = 0; export function soustitre(pnj, texte, noter = true) {
  const n = $('soustitre'); n.replaceChildren(el('b', {}, PERSONNAGES[pnj].nom), el('span', {}, annoter(texte))); n.hidden = false; clearTimeout(minuteur); if (noter) e.journal.push({ pnj, dit: texte });
  const duree = 2200 + texte.length * 62; dire(pnj, texte); return new Promise((ok) => { minuteur = setTimeout(() => { n.hidden = true; ok(); }, duree); setTimeout(ok, duree + 50); });
}
export const finSoustitre = () => { clearTimeout(minuteur); $('soustitre').hidden = true; };

// ————— Panneaux —————
let fermeture = null, retour = null;
export function panneau(titre, contenu, { fermable = true, classe = '' } = {}) {
  retour = document.activeElement; const p = $('panneau'); p.className = classe; p.hidden = false; $('panneau-titre').textContent = titre; $('panneau-corps').replaceChildren(...[contenu].flat()); $('panneau-corps').scrollTop = 0; $('panneau-fermer').hidden = !fermable;
  (p.querySelector('.boite')).focus({ preventScroll: true }); return new Promise((ok) => { fermeture = (v) => { fermeture = null; p.hidden = true; retour?.focus?.({ preventScroll: true }); ok(v); }; });
}
export const fermerPanneau = (v) => fermeture?.(v);
$('panneau-fermer').onclick = () => fermerPanneau();
addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { $('definition').hidden = true; if (!$('panneau').hidden && !$('panneau-fermer').hidden) fermerPanneau(); } });
export const confirmer = (t, oui, non = 'Annuler') => panneau(t, el('div.rangee', {}, bouton(non, () => fermerPanneau(false)), bouton(oui, () => fermerPanneau(true), 'plein')), { fermable: false, classe: 'petit' });
