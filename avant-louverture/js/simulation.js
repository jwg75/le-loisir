// Règles du café : fonctions pures, sans affichage. C'est ici que se trouve la vérité du jeu ;
// les personnages improvisent, mais ils ne peuvent pas contredire ce que ce fichier calcule.

export const borne = (v, a, b) => Math.min(b, Math.max(a, v));
export const arrondi = (v, n = 1) => Math.round(v * 10 ** n) / 10 ** n;
export const fr = (v, n = 1) => v.toFixed(n).replace('.', ',');

// ————— Espresso —————
// mouture : chiffre du collet, plus petit = plus fin. ideale : réglage du jour (dépend du café, de son âge, de l'air).
export const CIBLE = { dose: 18, tasse: 36, tMin: 25, tMax: 32 };

/** Durée (s) pour sortir 36 g avec ces réglages. */
export function dureePour36(r) {
  const grain = Math.exp(0.2 * (r.ideale - r.mouture));
  const masse = (r.dose / 18) ** 2.4;
  const tassage = 1 - 0.3 * (1 - r.tassage); // un tassage croche crée un canal : l'eau passe plus vite
  return borne(28 * grain * masse * tassage, 6, 95);
}
/** Grammes en tasse après t secondes. */
export function masseEnTasse(t, T36) {
  const t0 = Math.min(0.22 * T36, 12);
  return t <= t0 ? 0 : 36 * ((t - t0) / (T36 - t0)) ** 1.12;
}
export function bilanEspresso({ dose, tassage, T36, temps, masse }) {
  const ratio = masse / dose;
  const ey = borne(19.8 + 6.2 * Math.log(T36 / 28) + 3.4 * (ratio - 2) - 2.5 * (1 - tassage), 9, 28);
  const force = arrondi((ey * dose) / Math.max(masse, 1), 1);
  let gout, cause = null;
  if (masse < 8) { gout = 'presque rien en tasse'; cause = T36 > 45 ? 'trop-fin' : 'arrete-trop-tot'; }
  else if (ratio > 2.45) { gout = 'mince et délavé, amertume plate en finale'; cause = T36 < 23 ? 'trop-grossier' : 'arrete-trop-tard'; }
  else if (ratio < 1.6) { gout = 'épais et salé, très concentré'; cause = T36 > 36 ? 'trop-fin' : 'arrete-trop-tot'; }
  else if (T36 < 23) { gout = 'acide et aqueux, ça pince sur les côtés de la langue'; cause = tassage < 0.6 ? 'tassage' : 'trop-grossier'; }
  else if (T36 > 34) { gout = 'amer et sec, ça râpe au fond de la gorge'; cause = 'trop-fin'; }
  else gout = 'sucré et rond : cacao, noisette, une pointe d’orange';
  const bon = cause === null;
  const note = Math.round(borne(100 - Math.abs(ey - 19.8) * 13 - Math.abs(ratio - 2) * 26, 5, 100));
  return { ratio: arrondi(ratio, 2), ey: arrondi(ey), force, gout, cause, bon, note, temps: arrondi(temps), masse: arrondi(masse), dose: arrondi(dose) };
}

// ————— Lait —————
export const LAITS = {
  '2 %': { nom: 'lait 2 %', max: 68, etire: 1 },
  avoine: { nom: 'lait d’avoine', max: 62, etire: 0.8 },
  amande: { nom: 'lait d’amande', max: 58, etire: 0.6 },
};
export const laitNeuf = (type) => ({ type, temp: 5, air: 0, bulles: 0 });
/** Avance la vapeur de dt secondes. prof : 0 = buse hors du lait, 0,15–0,35 = en surface, 1 = au fond. */
export function etuver(l, prof, dt) {
  const k = LAITS[l.type].etire, s = { ...l };
  s.temp = Math.min(98, l.temp + dt * (prof < 0.12 ? 1.4 : 4.2 - l.temp * 0.012));
  if (prof < 0.12) s.bulles = Math.min(1, l.bulles + dt * 0.3);
  else if (prof <= 0.36) {
    s.air = Math.min(60, l.air + dt * 5.6 * k);
    if (l.temp > 40) s.bulles = Math.min(1, l.bulles + dt * 0.12);
  } else s.bulles = Math.max(0, l.bulles - dt * (prof < 0.8 ? 0.11 : 0.04));
  return s;
}
export function bilanLait(l) {
  const L = LAITS[l.type], pb = [];
  if (l.temp < 50) pb.push('tiede');
  if (l.temp > L.max) pb.push('brule');
  if (l.air < 11) pb.push('plat');
  if (l.air > 30) pb.push('mousse');
  if (l.bulles > 0.3) pb.push('bulles');
  const mots = { tiede: 'pas assez chaud', brule: 'trop chauffé, ça goûte le cuit', plat: 'plat, presque pas de mousse', mousse: 'trop de mousse, sec comme une guimauve', bulles: 'plein de grosses bulles' };
  return { type: l.type, temp: Math.round(l.temp), air: Math.round(l.air), problemes: pb, bon: !pb.length,
    mots: pb.length ? pb.map((p) => mots[p]).join(', ') : 'lisse et brillant comme de la peinture fraîche', note: Math.round(borne(100 - pb.length * 28 - l.bulles * 20, 5, 100)) };
}

// ————— Caisse —————
export const TPS = 0.05, TVQ = 0.09975;
export function addition(lignes) {
  const sous = lignes.reduce((s, l) => s + l.prix, 0);
  const tps = Math.round(sous * TPS * 100) / 100, tvq = Math.round(sous * TVQ * 100) / 100;
  return { sous, tps, tvq, total: Math.round((sous + tps + tvq) * 100) / 100 };
}
export const argent = (v) => v.toFixed(2).replace('.', ',') + ' $';
const cle = (l) => [l.id, l.lait || '', l.emporter ? 'e' : 's'].join('|');
/** Compare la commande dite par le client et celle poinçonnée. Retourne les écarts en mots. */
export function ecarts(voulue, saisie) {
  const reste = saisie.map((x) => ({ ...x })), out = [];
  for (const v of voulue) {
    const exact = reste.findIndex((s) => cle(s) === cle(v));
    if (exact >= 0) { reste.splice(exact, 1); continue; }
    const proche = reste.findIndex((s) => s.id === v.id);
    if (proche >= 0) {
      const s = reste.splice(proche, 1)[0];
      if ((s.lait || '') !== (v.lait || '')) out.push({ type: 'lait', voulu: v.lait, recu: s.lait, id: v.id });
      if (!!s.emporter !== !!v.emporter) out.push({ type: 'format', voulu: v.emporter ? 'pour emporter' : 'pour ici', id: v.id });
    } else out.push({ type: 'oubli', id: v.id });
  }
  for (const s of reste) out.push({ type: 'surplus', id: s.id });
  return out;
}

/** Les articles voulus que la remise ne contient pas exactement. */
export function manquants(voulu, recu) { const reste = recu.map(cle); return voulu.filter((v) => { const i = reste.indexOf(cle(v)); if (i >= 0) reste.splice(i, 1); return i < 0; }); }
/** Monnaie : ce que tend le client, et ce qu'on lui rend (arrondi aux 5 cents, sans pièces d'un cent). */
export function comptant(total) { const du = Math.round(total * 20) / 20, donne = [5, 10, 20, 40, 60, 100].find((b) => b >= du) ?? Math.ceil(du / 20) * 20; return { du, donne, rendre: Math.round((donne - du) * 100) / 100 }; }

// ————— Mémoire espacée —————
const PAS = [1, 2, 4, 8, 16, 32];
export function revoir(e, reussi, jour) {
  const niveau = reussi ? Math.min((e?.niveau ?? -1) + 1, PAS.length - 1) : 0;
  return { ...e, vus: (e?.vus || 0) + 1, employes: (e?.employes || 0) + (reussi ? 1 : 0), niveau, prochain: jour + PAS[niveau] };
}
export const aRevoir = (dict, jour, n = 3) => Object.entries(dict).filter(([, e]) => (e.prochain ?? 0) <= jour)
  .sort((a, b) => a[1].prochain - b[1].prochain).slice(0, n).map(([id]) => id);

// ————— Hasard reproductible, calendrier —————
export function hasard(graine) {
  let a = 2166136261; for (const c of String(graine)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const dateLocale = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
export const saison = (d = new Date()) => { const m = d.getMonth(); return m === 11 || m <= 2 ? 'hiver' : m <= 4 ? 'printemps' : m <= 7 ? 'été' : 'automne'; };
/** Température normale à Montréal, à défaut d'un vrai bulletin (moyennes mensuelles approximatives, matin). */
export function meteoNormale(d, rnd) {
  const moy = [-13, -11, -5, 2, 9, 14, 17, 16, 11, 5, -1, -8][d.getMonth()];
  const temp = Math.round(moy + (rnd() - 0.5) * 9), p = rnd();
  const ciel = p < 0.32 ? (temp <= 0 ? 'neige' : 'pluie') : p < 0.62 ? 'nuageux' : 'dégagé';
  return { temp, ciel, source: 'normale' };
}
export const GRADES = [
  { seuil: 0, nom: 'À l’essai' }, { seuil: 1, nom: 'Barista' }, { seuil: 12, nom: 'Barista senior' },
  { seuil: 30, nom: 'Chef de quart' }, { seuil: 60, nom: 'Gérance' },
];
export const grade = (jours) => GRADES.filter((g) => jours >= g.seuil).at(-1);
