// Logique pure : justesse d'un dossier, rendement, intérêt des investisseurs, financement. Aucun affichage.
import { LOTS, CHAMPS, CHIFFRES } from '../content/lots.js';
export const deLaRonde = (n) => Object.keys(LOTS).filter((k) => LOTS[k].ronde === n);
export const nombre = (t) => +String(t ?? '').replace(/[^\d]/g, '');
export const mots = (t = '') => t.trim().split(/\s+/).filter(Boolean).length;
export const doutes = (id, f) => [...Object.keys(CHAMPS).filter((c) => !LOTS[id].fiche[c].includes(f[c])), ...Object.keys(CHIFFRES).filter((c) => nombre(f[c]) !== LOTS[id].chiffres[c])];
export const manque = (l) => { const c = [...Object.entries(CHAMPS).filter(([k]) => !l.fiche[k]).map(([, v]) => v[0].toLowerCase()), ...Object.entries(CHIFFRES).filter(([k]) => !nombre(l.fiche[k])).map(([, v]) => v.toLowerCase())]; if (mots(l.notice) < 8) c.push('une présentation d’au moins huit mots'); return c; };
/** Rendement net en %, ou null tant qu'il manque un chiffre. */
export function rendement(f) { const [a, t, l, d] = ['achat', 'travaux', 'loyers', 'depenses'].map((k) => nombre(f[k])); return a && t && l && d ? Math.round(((l - d) / (a + t)) * 1000) / 10 : null; }
export const refuse = (l) => l.fiche.usage === 'Ne pas acheter';
export function interet(id, l, outils) {
  const R = [['Fidèles du fonds', 2]], total = Object.keys(CHAMPS).length + Object.keys(CHIFFRES).length, j = total - doutes(id, l.fiche).length, ex = Object.keys(l.vus).length, s = Object.keys(l.sait).length;
  if (ex) R.push(['Détails examinés', ex]); if (s) R.push(['Ce que tu as appris par courriel', s]);
  if (l.soumis) { if (j > 1) R.push(['Dossier précis', Math.floor(j / 3)]); R.push(['Présentation', LOTS[id].cles.test(l.notice) ? (mots(l.notice) >= 20 ? 3 : 2) : 1]); }
  if (l.investisseur) R.push(['Réponse à un investisseur', 2]); if (outils.photos) R.push(['Belles photos', 2]); if (outils.soiree) R.push(['Soirée à Québec', 3]);
  return R;
}
export const appuis = (...a) => interet(...a).reduce((n, [, x]) => n + x, 0);
export const besoin = (id) => LOTS[id].chiffres.achat + LOTS[id].chiffres.travaux;
/** genre : finance (100 % et plus), partiel, evite (mauvaise affaire refusée), refuse (bonne affaire refusée), retire (faux présenté comme authentique). */
export function resultat(id, l, outils) {
  const L = LOTS[id], exact = Object.keys(CHIFFRES).every((c) => nombre(l.fiche[c]) === L.chiffres[c]);
  if (refuse(l)) return L.faux ? { id, genre: 'evite', leve: 0, pct: 0, prime: 180, reputation: 3 } : { id, genre: 'refuse', leve: 0, pct: 0, prime: 0, reputation: 0 };
  if (L.faux) return { id, genre: 'retire', leve: 0, pct: 0, prime: 0, reputation: 0 };
  const pct = Math.min(130, 55 + 5 * appuis(id, l, outils)), leve = Math.round((besoin(id) * pct) / 100 / 1000) * 1000;
  return { id, genre: pct >= 100 ? 'finance' : 'partiel', leve, pct, exact, prime: Math.round(leve / 4000) + (exact ? 30 : 0), reputation: (pct >= 100 ? 2 : 1) + (exact ? 1 : 0) };
}
/** Les promesses qui s'accumulent pendant la soirée de financement. */
export function montee(final, n) { const pas = Math.max(5, Math.min(11, n)), L = []; for (let i = 1; i <= pas; i++) { const v = i === pas ? final : Math.round((final * (i / pas) ** 0.8) / 1000) * 1000; if (v > (L.at(-1) || 0)) L.push(v); } return L; }
export const ROLES = [[0, 'En stage'], [4, 'Analyste'], [9, 'Responsable de dossiers'], [14, 'Partenaire du fonds']];
export const role = (r) => ROLES.filter(([n]) => r >= n).at(-1)[1];
