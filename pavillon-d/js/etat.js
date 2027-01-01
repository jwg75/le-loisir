// Une seule source de vérité. Tout ce qui doit survivre à une fermeture est ici.
import { caler } from './boissons.js'; import { portes } from './espace.js';
const CLE = 'pavillon-d.v1', REG = 'pavillon-d.reglages';
const neuf = () => ({ v: 1, prenom: 'Jeff', accord: 'm', allure: { peau: '#d9a47f', cheveux: '#3b2a20', coupe: 'court' }, h: 857, pos: { x: -6, y: 0, z: -46.6 }, cap: 1.57, tenue: 'ville', plateau: null, main: null, faits: {}, promesses: [], fils: [], memoire: {}, notes: [], journal: [], phrases: [], sms: {}, commandes: {}, plateaux: {}, folio: {}, appels: [], dit: {}, mode: 'jeudi', hasard: 1 });
export const e = neuf(); e.reglages = { voix: 'auto', debit: 1, parole: 1, ambiance: 0.6, soustitres: true, apercu: true, taille: 1, qualite: 'normale', tabac: true, doux: false, micNavigateur: false, secours: false, sens: 1, modele: 'auto' };
try { Object.assign(e.reglages, JSON.parse(localStorage.getItem(REG) || '{}')); } catch { /* réglages illisibles : valeurs par défaut */ }
const copie = () => { const { reglages, ...x } = e; return x; };
let nuage = null; export const gardeReglages = () => { try { localStorage.setItem(REG, JSON.stringify(e.reglages)); } catch { /* plein */ } };
export const sauver = (nom = 'auto') => { try { const t = lister(); t[nom] = { quand: Date.now(), h: e.h, mode: e.mode, e: copie() }; localStorage.setItem(CLE, JSON.stringify(t)); } catch { return false; } return true; };
export function lister() { try { return JSON.parse(localStorage.getItem(CLE) || '{}'); } catch { return {}; } }
export function charger(nom = 'auto', donnees) { const d = donnees || lister()[nom]?.e; if (!d || d.v !== 1) return false; const r = e.reglages; for (const k of Object.keys(e)) delete e[k]; Object.assign(e, neuf(), structuredClone(d), { reglages: r }); let m = 0; const voir = (l) => l?.forEach((v) => { m = Math.max(m, v.id || 0); }); voir(e.plateau); Object.values(e.plateaux).forEach(voir); voir(e.poste?.cafe); voir(e.poste?.bar); caler(m); for (const k of Object.keys(portes)) portes[k].ouverte = false; return true; }
export function nouvelle(o = {}) { const r = e.reglages; for (const k of Object.keys(e)) delete e[k]; Object.assign(e, neuf(), o, { reglages: r }); }
export const supprimer = (nom) => { const t = lister(); delete t[nom]; localStorage.setItem(CLE, JSON.stringify(t)); };
export const exporter = () => JSON.stringify(copie(), null, 1);
export const hh = (m) => `${Math.floor((m % 1440) / 60)} h ${String(Math.floor(m % 60)).padStart(2, '0')}`; export const euros = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
export const retenir = (qui, t) => { const l = (e.memoire[qui] ??= []); if (!l.some((x) => x.t === t)) l.push({ h: Math.round(e.h), t }); if (l.length > 24) l.shift(); };
/** Une promesse garde qui, à qui, quoi, avant quand, et la preuve qu'elle est tenue. Une même promesse redite ne se dédouble pas. */
export function promettre({ type, a, sujet, heure, texte }) { const d = e.promesses.find((p) => p.a === a && p.sujet === sujet && p.etat === 'ouverte'); if (d) { if (heure) d.heure = heure; d.type = type; return d; } const p = { id: e.promesses.length + 1, type, a, sujet, heure: heure || null, texte, faite: Math.round(e.h), etat: 'ouverte', qui: 'moi' }; e.promesses.push(p); return p; }
export const tenir = (a, sujet, preuve) => e.promesses.filter((p) => p.etat === 'ouverte' && p.a === a && (!sujet || p.sujet === sujet)).forEach((p) => { p.etat = 'tenue'; p.preuve = preuve; });
