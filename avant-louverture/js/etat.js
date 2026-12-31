// Sauvegarde : localStorage d'abord (instantané), puis la base privée de la page si elle est offerte (suit le joueur d'un appareil à l'autre).
import { dateLocale } from './simulation.js';
const CLE = 'palier.v1';
const neuf = () => ({
  v: 1, graine: Math.random().toString(36).slice(2, 10), maj: 0, prenom: '', genre: 'n', jour: 1, dernierJourReel: null,
  etape: 0, convo: null, journal: [], faits: [], observations: [], drapeaux: {}, evenementsVus: {},
  mouture: 16, ideale: 11, stock: { espresso: 5, '2 %': 18, avoine: 9, amande: 4, croissant: 12, 'croissant-amandes': 12 },
  heures: 0, salaire: 0, pourboires: 0, gains: [], competences: {}, memoire: {}, relations: {}, lexique: {}, erreurs: [], bilans: [], photos: [], meteo: null, fils: {}, ventes: 0, aisance: 0.5, vusTextos: [],
  reglages: { sousTitres: 'apres', voix: 'auto', envoi: 'auto', debit: 1, ambiance: 0.6, parole: 1 },
});
export let e = greffer(neuf());
function greffer(o) {
  Object.defineProperty(o, 'acc', { value: (m, f, n) => ({ m, f, n })[o.genre] ?? n, enumerable: false });
  return o;
}
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } };
let doc = null, minuterie = 0, enCours = false;
const fusionner = (s) => { const b = neuf(); if (s.reglages && !s.reglages.envoi) s.reglages.sousTitres = 'apres'; /* parties d'avant : on écoute d'abord */ return greffer({ ...b, ...s, stock: { ...b.stock, ...s.stock }, reglages: { ...b.reglages, ...s.reglages } }); };

export function charger() { const s = lire(); if (s?.v === 1) e = fusionner(s); return !!s; }
export function sauver() {
  e.maj = Date.now();
  try { localStorage.setItem(CLE, JSON.stringify(e)); } catch { /* navigation privée : la partie vit en mémoire */ }
  if (doc) { clearTimeout(minuterie); minuterie = setTimeout(pousser, 2500); }
}
async function pousser() {
  if (enCours) { minuterie = setTimeout(pousser, 2500); return; }
  enCours = true;
  try { await doc.set({ json: JSON.stringify(e), maj: e.maj }); } catch (x) { console.warn('sauvegarde distante', x?.code); }
  enCours = false;
}
/** Branche la base privée. Retourne true si une partie plus récente a été trouvée ailleurs. */
export async function brancherNuage() {
  try {
    const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]);
    if (!db || !user) return false;
    const d = db.doc(`data/users/${await user.id()}/sauvegarde`), snap = await d.get();
    if (snap.metadata?.fromCache && !snap.exists) return false; // lecture incertaine : on n'écrit pas par-dessus
    doc = d;
    if (snap.exists && snap.data().maj > e.maj) { e = fusionner(JSON.parse(snap.data().json)); try { localStorage.setItem(CLE, JSON.stringify(e)); } catch { /* idem */ } return true; }
    if (e.maj) pousser();
  } catch (x) { console.warn('base indisponible', x?.code || x); }
  return false;
}
export function effacer() { const r = e.reglages; e = greffer(neuf()); e.reglages = r; sauver(); }
/** L'aisance monte et descend sans jamais s'afficher : le débit et la longueur des répliques la suivent. */
export const ajuster = (d) => { e.aisance = Math.min(1, Math.max(0, e.aisance + d)); };
export const jourVerrouille = () => e.dernierJourReel === dateLocale();
export const noterFait = (t) => { e.faits.push(t); };
export function memoriser(pnj, notes = []) {
  const m = (e.memoire[pnj] ??= []);
  for (const n of notes) if (typeof n === 'string' && n.trim() && !m.some((x) => x.t === n)) m.push({ j: e.jour, t: n.slice(0, 180) });
  if (m.length > 16) m.splice(0, m.length - 16);
}
