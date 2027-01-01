// Ce qu'il y a vraiment dans une tasse. Seuls les gestes du poste modifient un contenant ; rien d'autre n'a ce droit.
export const CONTENANTS = {
  petite: { nom: 'petite tasse', ml: 70, chaud: 1 }, moyenne: { nom: 'grande tasse', ml: 240, chaud: 1 }, verreGlace: { nom: 'grand verre', ml: 340 }, pot: { nom: 'petit pot à lait', ml: 90 }, theiere: { nom: 'théière', ml: 420, chaud: 1 }, verreEau: { nom: 'verre d’eau', ml: 200 },
  long: { nom: 'verre long', ml: 330, bar: 1 }, coupe: { nom: 'coupe', ml: 180, bar: 1 }, ballon: { nom: 'verre ballon', ml: 420, bar: 1 }, flute: { nom: 'flûte', ml: 170, bar: 1 }, shaker: { nom: 'shaker', ml: 600, bar: 1 },
};
export const INGREDIENTS = {
  'thé Earl Grey froid': { c: '#8a4a1c' }, 'sirop d’érable': { c: '#a8661f', sucre: 1 }, 'cordial de gingembre': { c: '#d8b45a', sucre: 0.6 }, 'jus de citron': { c: '#e9e08a' }, 'gin infusé verveine et lavande': { c: '#dfe3d0', alcool: 1 }, 'cordial de sureau': { c: '#e8e2a8', sucre: 0.8 }, tonic: { c: '#eef4f4', bulles: 1, sucre: 0.1 }, 'ginger beer': { c: '#e6d3a0', bulles: 1, sucre: 0.1 }, 'sirop de rose': { c: '#e9a3ae', sucre: 1 }, 'jus de fraise': { c: '#c9333f', sucre: 0.2 }, champagne: { c: '#ecd9a0', bulles: 1, alcool: 1 }, 'purée de pêche': { c: '#eda86a', sucre: 0.3 }, 'jus d’orange': { c: '#f0982c', sucre: 0.2 }, eau: { c: '#dceaf0' },
};
/** Fiches de la maison (fictives, modifiables). ml par verre. */
export const RECETTES = {
  'Tom Sawyer': { verre: ['long', 'coupe'], sans: 1, i: { 'thé Earl Grey froid': 90, 'sirop d’érable': 15, 'cordial de gingembre': 20, 'jus de citron': 20 }, garniture: 'zeste de citron', froid: 1, note: 'Thé, érable, gingembre et citron. C’est le gingembre qui chauffe un peu. Au shaker, puis filtrer.' },
  'Mr Andrews': { verre: ['long'], sans: 1, i: { 'sirop de rose': 10, 'jus de citron': 15, 'jus de fraise': 40, 'ginger beer': 120 }, garniture: 'aneth', froid: 1, note: 'Rose, aneth, citron et fraise. Le ginger beer en dernier, dans le verre, jamais au shaker.' },
  'Le Très Particulier': { verre: ['ballon'], i: { 'gin infusé verveine et lavande': 40, 'cordial de sureau': 20, tonic: 120 }, garniture: 'lavande', froid: 1, note: 'Gin infusé à la verveine et à la lavande, sureau, tonic. Dans le verre, sur glace.' },
  Bellini: { verre: ['flute'], i: { 'purée de pêche': 40, champagne: 100 }, note: 'Pêche, puis champagne.' }, Mimosa: { verre: ['flute'], i: { 'jus d’orange': 50, champagne: 90 }, note: 'Orange, puis champagne.' },
};
let suivant = 1; export const caler = (n) => { suivant = Math.max(suivant, n + 1); };
export const contenant = (forme) => ({ id: suivant++, forme, cafe: { ml: 0, doses: 0, deca: 0, grain: 0 }, lait: {}, temp: null, mousse: 0, glace: 0, i: {}, sucre: 0, the: 0, garniture: null, secoue: 0, eauChaude: 0 });
export const volume = (v) => v.cafe.ml + v.eauChaude + Object.values(v.lait).reduce((a, b) => a + b, 0) + Object.values(v.i).reduce((a, b) => a + b, 0) + v.glace * 12;
export const place = (v) => Math.max(0, CONTENANTS[v.forme].ml - volume(v));
export const estVide = (v) => volume(v) < 1;
export function couler(v, ml, { deca, doses }) { const q = Math.min(ml, place(v)); v.cafe.ml += q; v.cafe[deca ? 'deca' : 'grain'] += q; v.cafe.doses = Math.max(v.cafe.doses, doses); v.temp = v.glace ? v.temp : 82; return q; }
export function verserLait(v, ml, pichet) { const q = Math.min(ml, place(v), pichet.ml); if (q <= 0) return 0; const avant = volume(v); v.lait[pichet.sorte] = (v.lait[pichet.sorte] || 0) + q; pichet.ml -= q; v.mousse = Math.max(v.mousse, pichet.mousse || 0); v.temp = ((v.temp ?? pichet.temp) * avant + pichet.temp * q) / (avant + q); return q; }
export function mettre(v, ing, ml) { const q = Math.min(ml, place(v)); if (q > 0) v.i[ing] = (v.i[ing] || 0) + q; return q; }
/** Du shaker au verre, filtré. */
export function filtrer(s, v) { const t = Object.values(s.i).reduce((a, b) => a + b, 0); if (!t) return 0; const k = Math.min(1, place(v) / t); for (const [n, q] of Object.entries(s.i)) mettre(v, n, q * k); v.secoue = s.secoue; if (s.glace && s.secoue) v.froid = 1; s.i = {}; s.glace = 0; s.secoue = 0; return t * k; }
const LAITS = { entier: 'lait', avoine: 'lait d’avoine' };
/** Nom français de ce qui est réellement servi. */
export function decrire(v) {
  const c = v.cafe, lait = Object.entries(v.lait).filter(([, q]) => q > 3), L = lait.reduce((a, [, q]) => a + q, 0), f = CONTENANTS[v.forme];
  if (v.forme === 'pot') return L ? `petit pot de ${LAITS[lait[0][0]]}` : 'petit pot vide'; if (v.forme === 'verreEau') return 'verre d’eau'; if (v.the) return v.eauChaude ? 'thé noir' : 'thé sans eau';
  if (c.ml > 2) { const de = c.deca > c.grain ? ' déca' : '', n = v.glace || (v.temp != null && v.temp < 30) ? `${L ? 'latté glacé' : 'café glacé'}` : L > 90 ? (v.mousse > 0.5 ? 'cappuccino' : 'crème') : L > 4 ? 'noisette' : c.ml > 70 ? 'allongé' : c.doses > 1 ? 'double' : 'espresso'; return n + de + (v.lait.avoine > 3 ? ' au lait d’avoine' : '') + (c.doses > 1 && n !== 'double' ? ', double dose' : ''); }
  const r = reconnaitre(v); if (r) return r; if (Object.keys(v.i).length) return `mélange (${Object.keys(v.i).join(', ')})`; return `${f.nom} vide`;
}
export const alcool = (v) => Object.entries(v.i).some(([n, q]) => q > 1 && INGREDIENTS[n].alcool);
function reconnaitre(v) { let m = null, s = 0; for (const [n, r] of Object.entries(RECETTES)) { const k = Object.keys(r.i), ici = Object.keys(v.i).filter((i) => v.i[i] > 3), c = k.filter((i) => ici.includes(i)).length / Math.max(k.length, ici.length); if (c > s) { s = c; m = n; } } return s >= 0.7 ? m : null; }
/** Écarts entre ce qui a été demandé et ce qui est servi. Chaque demande ne concerne qu'une boisson. */
export function comparer(d, v) {
  const E = []; if (!v) return ['absent']; if (RECETTES[d.base]) { const r = RECETTES[d.base]; if (d.sansAlcool && alcool(v)) E.push('alcool'); if (reconnaitre(v) !== d.base) { E.push('autre'); return E; } const cit = (v.i['jus de citron'] || 0), att = r.i['jus de citron'] || 0; for (const [n, q] of Object.entries(r.i)) { const x = v.i[n] || 0, moins = (d.moins || []).some((m) => n.includes(m)); if (moins ? x > q * 0.9 : x < q * 0.4) E.push((moins ? 'trop:' : 'manque:') + n); else if (!moins && x > q * 2) E.push('trop:' + n); } if (r.froid && !v.glace && !v.froid) E.push('tiede'); void cit; void att; return E; }
  if (d.base === 'eau') return v.forme === 'verreEau' ? E : ['autre']; if (d.base === 'the') { if (!v.the || !v.eauChaude) E.push('autre'); return E; }
  const c = v.cafe, L = Object.values(v.lait).reduce((a, b) => a + b, 0); if (c.ml < 12) return ['autre']; if (d.deca && c.grain > c.deca * 0.2) E.push('cafeine'); if (!d.deca && c.deca > c.grain) E.push('decaNonVoulu');
  if (d.glace) { if (!v.glace) E.push(v.temp > 40 ? 'chaud' : 'sansGlace'); } else if (v.glace) E.push('froid'); else if (v.temp < 45) E.push('tiede');
  if ((d.doses || 1) > 1 && c.doses < 2) E.push('faible'); if (d.base === 'allonge' && c.ml < 70) E.push('court'); if (d.base === 'espresso' && c.ml > 75) E.push('dilue');
  if (d.lait) { if (L < 8) E.push('sansLait'); else if ((v.lait[d.lait] || 0) < L * 0.8) E.push('mauvaisLait'); if (d.base === 'cappuccino' && v.mousse < 0.45) E.push('sansMousse'); } else if (L > 4) E.push(d.laitAPart ? 'laitDedans' : 'laitNonVoulu'); return E;
}
/** Associe ce qui arrive sur le plateau à ce qui était demandé, au mieux. */
export function apparier(items, plateau) { const reste = [...plateau], R = []; for (const it of [...items].sort((a, b) => (b.d.deca ? 1 : 0) - (a.d.deca ? 1 : 0))) { let m = null, s = 99; for (const v of reste) { if (v.forme === 'pot' || (v.forme === 'verreEau') !== (it.d.base === 'eau')) continue; const n = comparer(it.d, v).reduce((k, e) => k + (e === 'autre' ? 5 : 1), 0); if (n < s) { s = n; m = v; } } if (m) reste.splice(reste.indexOf(m), 1); R.push({ it, v: m, ecarts: comparer(it.d, m) }); } return { paires: R, reste }; }
export const PRIX = { espresso: 4, allonge: 5, noisette: 5, latte: 8, creme: 7, cappuccino: 7, the: 7, eau: 0, 'Tom Sawyer': 14, 'Mr Andrews': 14, 'Le Très Particulier': 18, Bellini: 16, Mimosa: 16 };
