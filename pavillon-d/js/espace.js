// Géométrie pure : où est le sol, ce qui bloque, par où passer. Sans affichage, donc testable.
import { PIECES, OUVERTURES, SOLS, SPIRALE as S, OBSTACLES, NOEUDS, LIENS } from '../content/maison.js';
export const obstacles = OBSTACLES.map((o) => [...o]);
export const portes = Object.fromEntries(OUVERTURES.filter((o) => o[1] === 'suite').map((o) => [o[0], { ouverte: false, x: o[3], z: o[4], y: o[5] }]));
/** Morceaux pleins d'un mur de pièce, ouvertures déduites. → [{ c0, c1, y0, y1 }] le long du mur */
export function morceaux(axe, fixe, c0, c1, y, h) {
  const o = OUVERTURES.filter((q) => q[2] === axe && Math.abs(q[5] - y) < 0.1 && Math.abs((axe === 'x' ? q[3] : q[4]) - fixe) < 0.16).map((q) => ({ c: axe === 'x' ? q[4] : q[3], l: q[6], h: q[7], bas: q[8] })).filter((q) => q.c > c0 && q.c < c1).sort((a, b) => a.c - b.c), R = []; let k = c0;
  for (const q of o) { if (q.c - q.l / 2 > k) R.push({ c0: k, c1: q.c - q.l / 2, y0: y, y1: y + h }); if (q.bas) R.push({ c0: q.c - q.l / 2, c1: q.c + q.l / 2, y0: y, y1: y + q.bas, allege: 1 }); R.push({ c0: q.c - q.l / 2, c1: q.c + q.l / 2, y0: y + q.bas + q.h, y1: y + h, linteau: 1 }); k = q.c + q.l / 2; }
  if (k < c1) R.push({ c0: k, c1, y0: y, y1: y + h }); return R;
}
export const COTES = (r) => [['x', r[0], r[1], r[3], 1], ['x', r[2], r[1], r[3], -1], ['z', r[1], r[0], r[2], 1], ['z', r[3], r[0], r[2], -1]];
for (const p of PIECES) for (const [axe, f, c0, c1] of COTES(p.r)) for (const m of morceaux(axe, f, c0, c1, p.y, p.h)) if (!m.linteau) { const y1 = m.allege ? m.y1 + 2 : m.y1; obstacles.push(axe === 'x' ? [f - 0.07, m.c0, f + 0.07, m.c1, m.y0, y1] : [m.c0, f - 0.07, m.c1, f + 0.07, m.y0, y1]); }
const TAU = Math.PI * 2, total = S.tours * TAU;
function helice(x, z, y) { // hauteurs possibles de la marche à cet angle, la plus proche de y
  const dx = x - S.x, dz = z - S.z, r = Math.hypot(dx, dz); if (r > S.r1 || r < S.r0) return null; let a = Math.atan2(dx, dz) - S.a0; a = ((a % TAU) + TAU) % TAU; let mieux = null;
  for (let t = a; t <= total + 0.01; t += TAU) { const h = S.y0 + (t / total) * (S.y1 - S.y0); if (mieux == null || Math.abs(h - y) < Math.abs(mieux - y)) mieux = h; } return mieux;
}
export const surSpirale = (x, z) => Math.hypot(x - S.x, z - S.z) < S.r1 + 0.05;
/** Hauteur du sol sous un point, ou null s'il n'y a rien où poser le pied. */
export function sol(x, z, y) {
  let m = null; if (surSpirale(x, z) && y > S.y0 - 1) { const h = helice(x, z, y); if (h != null && h - y < 0.5 && y - h < 0.9) m = h; if (y > S.y1 - 0.3 && m == null) return x - S.x > 0.8 && Math.abs(z - S.z) < 0.55 ? S.y1 : null; }
  for (const s of SOLS) { if (x < s[0] || x > s[2] || z < s[1] || z > s[3]) continue; if (s[4] === S.y1 && surSpirale(x, z)) continue; const h = s.length > 5 ? s[4] + ((z - s[1]) / (s[3] - s[1])) * (s[5] - s[4]) : s[4]; if (h <= y + 0.5 && h > y - 1.1 && (m == null || h > m)) m = h; }
  return m;
}
const garde = (x, z, y, nx, nz) => { // garde-corps de l'escalier rond : on entre en bas par +z, on sort en haut par +x
  const r0 = Math.hypot(x - S.x, z - S.z), r1 = Math.hypot(nx - S.x, nz - S.z), R = 1.3; if (y < S.y0 - 0.6 || (r0 < R) === (r1 < R)) return false; const a = Math.atan2(nx - S.x, nz - S.z) - S.a0, pres = (b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 0.62; return !((y < S.y0 + 0.75 && pres(0.2)) || (y > S.y1 - 0.75 && pres(total)));
};
export const bloque = (x, z, y, r = 0.24) => obstacles.some(([a, b, c, d, e, f]) => x > a - r && x < c + r && z > b - r && z < d + r && y + 0.3 < f && y + 1.5 > e) || Object.values(portes).some((p) => !p.ouverte && Math.abs(p.y - y) < 1 && Math.abs(x - p.x) < 0.1 + r && Math.abs(z - p.z) < 0.55 + r);
/** Avance en glissant. p = {x, y, z}. */
export function glisser(p, dx, dz, r = 0.24) { const ok = (x, z) => { const h = sol(x, z, p.y); return h != null && !bloque(x, z, h, r) && !garde(p.x, p.z, p.y, x, z) ? h : null; }; let h; if ((h = ok(p.x + dx, p.z)) != null) { p.x += dx; p.y = h; } if ((h = ok(p.x, p.z + dz)) != null) { p.z += dz; p.y = h; } if (S && p.y > S.y0 - 0.5 && p.y < S.y1 - 0.1 && surSpirale(p.x, p.z)) { const q = Math.hypot(p.x, p.z - S.z); if (q < 0.45 && q > 0) { p.x = (p.x / q) * 0.45; p.z = S.z + ((p.z - S.z) / q) * 0.45; } } }
export const piece = (x, z, y) => PIECES.find((p) => x >= p.r[0] && x <= p.r[2] && z >= p.r[1] && z <= p.r[3] && y > p.y - 0.9 - (p.cage ? 1 : 0) && y < p.y + 2.6) || null;
const voisins = {}; for (const l of LIENS) for (let i = 1; i < l.length; i++) { (voisins[l[i]] ??= []).push(l[i - 1]); (voisins[l[i - 1]] ??= []).push(l[i]); }
const pt = (n) => { const [x, z, y = 0] = NOEUDS[n]; return [x, z, y]; }, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) * 2.5);
/** Peut-on aller tout droit de a à b ([x, z, y]) sans buter dans un mur ou un meuble ? */
const degage = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ya = a[2] || 0, yb = b[2] || 0; for (let t = 0.3; t < l; t += 0.15) { const k = t / l; if (bloque(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, ya + (yb - ya) * k, 0.18)) return false; } return true; };
/** Le nœud le plus proche que l'on peut rejoindre tout droit ; à défaut, le plus proche. */
export const proche = (q) => { const L = Object.keys(NOEUDS).map((n) => [d(pt(n), q), n]).sort((a, b) => a[0] - b[0]); return (L.slice(0, 8).find(([, n]) => degage(q, pt(n))) || L[0])[1]; };
/** Chemin en points [x, z, y] entre deux nœuds ou positions. */
export function chemin(de, vers) {
  const A = typeof de === 'string' ? de : proche(de), B = typeof vers === 'string' ? vers : proche(vers), g = { [A]: 0 }, par = {}, vu = new Set(), file = [A];
  while (file.length) { file.sort((a, b) => g[a] - g[b]); const n = file.shift(); if (n === B) break; if (vu.has(n)) continue; vu.add(n); for (const v of voisins[n] || []) { const c = g[n] + d(pt(n), pt(v)); if (c < (g[v] ?? 1e9)) { g[v] = c; par[v] = n; file.push(v); } } }
  const r = []; for (let n = B; n; n = par[n]) r.unshift(pt(n)); if (typeof vers !== 'string') r.push(vers); if (r.length > 1 && typeof de !== 'string' && d(de, r[1]) < d(r[0], r[1]) && degage(de, r[1])) r.shift(); return r;
}
