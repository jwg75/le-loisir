// Les gens : silhouettes simples, reconnaissables à leurs vêtements et à leur allure. Ils marchent, s'assoient, regardent, parlent.
import { T, scene, M } from './monde.js';
import { sol, chemin } from './espace.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { ALLURES } from '../content/personnages.js';
const cache = new Map(), mt = (c, r = 0.8) => { const k = c + r; if (!cache.has(k)) cache.set(k, new T.MeshStandardMaterial({ color: c, roughness: r })); return cache.get(k); };
const G = { tete: new T.SphereGeometry(0.108, 24, 18), oeil: new T.SphereGeometry(0.0135, 10, 8), nez: new T.SphereGeometry(0.017, 8, 6), jambe: new T.CapsuleGeometry(0.066, 0.37, 4, 10), bras: new T.CapsuleGeometry(0.044, 0.25, 5, 12), main: new T.SphereGeometry(0.043, 10, 8), pied: new T.BoxGeometry(0.1, 0.07, 0.23), trait: new T.BoxGeometry(0.036, 0.007, 0.008), bouche: new T.TorusGeometry(0.036, 0.0032, 6, 14, 1.1).rotateZ(Math.PI + 1.02).translate(0, 0.031, 0) };
const m = (g, mat, x, y, z, p) => { const o = new T.Mesh(g, mat); o.position.set(x, y, z); o.castShadow = true; p?.add(o); return o; };
export const gens = new Map();
/** Fusionne les morceaux d'un membre en un seul maillage, la couleur portée par les sommets : une dizaine d'appels de dessin par personne. */
const COULEUR = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: T.DoubleSide });
function compacter(groupe, garder) {
  const l = groupe.children.filter((o) => o.isMesh && !garder.includes(o)); if (!l.length) return;
  const geos = l.map((o) => { o.updateMatrix(); const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrix); g.deleteAttribute('uv'); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) o.material.color.toArray(c, i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); groupe.remove(o); return g; });
  const x = new T.Mesh(mergeGeometries(geos), COULEUR); x.castShadow = true; groupe.add(x);
}
export function creer(id, allure) {
  const a = { peau: '#d9a884', cheveux: '#4a3020', coupe: 'court', haut: '#4b5a6b', bas: '#2b2f38', taille: 1, ...(allure || ALLURES[id]) };
  const racine = new T.Group(), corps = new T.Group(); racine.add(corps); const peau = mt(a.peau, 0.65), haut = mt(a.haut), bas = mt(a.bas), chev = mt(a.cheveux, 0.9), large = a.manteau ? 1.14 : 1;
  // jambes articulées
  const membre = (geo, matiere, x, y, bout, boutMat, ecart) => { const h = new T.Group(); h.position.set(x, y, 0); corps.add(h); m(geo, matiere, 0, -ecart / 2, 0, h); const g = new T.Group(); g.position.y = -ecart; h.add(g); m(geo, matiere, 0, -ecart / 2 + 0.02, 0, g); m(bout, boutMat, 0, bout === G.pied ? -ecart + 0.0 : -ecart + 0.0, bout === G.pied ? 0.045 : 0, g); return { h, g }; };
  const jG = membre(G.jambe, bas, -0.085, 0.83, G.pied, mt('#2a2420'), 0.4), jD = membre(G.jambe, bas, 0.085, 0.83, G.pied, mt('#2a2420'), 0.4);
  const profil = [[0.001, 0], [0.145, 0.01], [0.15, 0.1], [0.14, 0.24], [0.158, 0.4], [0.163, 0.47], [0.148, 0.53], [0.1, 0.575], [0.052, 0.605]].map(([x, y]) => new T.Vector2(x * large, y)); const torse = m(new T.LatheGeometry(profil, 20).scale(1.12, 1, 0.76), haut, 0, 0.8, 0, corps);
  if (a.manteau) m(new T.CylinderGeometry(0.165, 0.2, 0.34, 20).scale(1.1, 1, 0.8), haut, 0, 0.72, 0, corps);
  if (a.tablier) { m(new T.CylinderGeometry(0.163, 0.178, 0.52, 18, 1, true, -1.15, 2.3).scale(1.13, 1, 0.8), mt(a.tablier), 0, 0.86, 0.006, corps).material.side = T.DoubleSide; }
  if (a.bande) m(new T.CylinderGeometry(0.176, 0.176, 0.05, 20).scale(1.16 * large, 1, 0.8 * large), mt(a.bande, 0.4), 0, 1.06, 0, corps);
  if (a.gilet) { m(new T.LatheGeometry(profil.slice(1, 7), 20, 0.42, Math.PI * 2 - 0.84).scale(1.17, 1, 0.82), mt('#15161a', 0.7), 0, 0.802, 0, corps); for (const [x, y] of [[-0.05, 0.98], [0.05, 0.98], [-0.05, 0.9], [0.05, 0.9]]) m(G.nez, mt('#c49a4c', 0.3), x, y, 0.133, corps); }
  if (a.jupe) m(new T.CylinderGeometry(0.15, 0.25, 0.5, 18, 1, true).scale(1.1, 1, 0.85), mt(a.jupe), 0, 0.6, 0, corps);
  if (a.foulard) { m(new T.TorusGeometry(0.075, 0.035, 8, 18).rotateX(Math.PI / 2).scale(1.05, 1.1, 1), mt(a.foulard, 0.95), 0, 1.4, 0, corps); m(new T.BoxGeometry(0.07, 0.24, 0.025), mt(a.foulard, 0.95), 0.05, 1.27, 0.125, corps); }
  if (a.sac) m(new T.BoxGeometry(...(a.sac === 'livraison' ? [0.42, 0.44, 0.32] : [0.27, 0.36, 0.14])), mt(a.sac === 'livraison' ? '#1d4f56' : '#3b3f3a'), 0, 1.14, a.sac === 'livraison' ? -0.3 : -0.2, corps);
  const bG = membre(G.bras, haut, -0.19 * large, 1.3, G.main, peau, 0.27), bD = membre(G.bras, haut, 0.19 * large, 1.3, G.main, peau, 0.27); bG.h.rotation.z = -0.13; bD.h.rotation.z = 0.13;
  // tête
  const tete = new T.Group(); tete.position.y = 1.55; corps.add(tete); m(new T.CylinderGeometry(0.043, 0.05, 0.12, 12), peau, 0, -0.12, 0, tete); m(G.tete, peau, 0, 0, 0, tete).scale.set(0.9, 1.16, 0.96); m(G.nez, peau, 0, -0.012, 0.104, tete).scale.set(0.9, 1.35, 1.1);
  const yeux = [-0.036, 0.036].map((x) => m(G.oeil, mt('#1c1613', 0.25), x, 0.016, 0.094, tete)); for (const x of [-0.037, 0.037]) { m(G.trait, chev, x, 0.043, 0.1, tete).rotation.z = -x * 2.4; m(G.nez, peau, x * 2.68, 0, 0, tete); }
  const bouche = m(G.bouche, mt('#6b3a30'), 0, -0.056, 0.0965, tete);
  if (a.coupe !== 'chauve') { m(new T.SphereGeometry(0.116, 22, 14, 0, Math.PI * 2, 0, 1.45), chev, 0, 0.012, -0.012, tete).scale.set(0.95, 1.17, 1); m(new T.SphereGeometry(0.115, 20, 12, Math.PI, Math.PI, 0.5, 1.5), chev, 0, 0.0, -0.01, tete).scale.set(0.96, 1.12, 1); }
  if (a.coupe === 'carre') m(new T.CylinderGeometry(0.114, 0.124, 0.17, 20, 1, true, 0.85, Math.PI * 2 - 1.7), chev, 0, -0.05, -0.006, tete).material.side = T.DoubleSide;
  if (a.coupe === 'long') m(new T.CylinderGeometry(0.114, 0.125, 0.3, 20, 1, true, 1, Math.PI * 2 - 2), chev, 0, -0.11, -0.01, tete).material.side = T.DoubleSide;
  if (a.coupe === 'chignon') m(new T.SphereGeometry(0.05, 12, 10), chev, 0, 0.125, -0.06, tete); if (a.coupe === 'frise') for (let i = 0; i < 34; i++) { const u = i * 2.4, v = 0.12 + (i / 34) * 1.35; m(new T.SphereGeometry(0.031, 7, 6), chev, Math.sin(v) * Math.cos(u) * 0.112, 0.02 + Math.cos(v) * 0.13, Math.sin(v) * Math.sin(u) * 0.112 - 0.02, tete); }
  if (a.frange) m(new T.SphereGeometry(0.117, 18, 8, 0.45, Math.PI - 0.9, 0.75, 0.42), chev, 0, 0.012, -0.002, tete).scale.set(0.95, 1.12, 1);
  if (a.barbe) m(new T.SphereGeometry(0.109, 18, 10, 0.25, Math.PI - 0.5, 1.92, 0.85), mt(a.barbe, 0.95), 0, 0.004, 0.004, tete).scale.set(0.92, 1.16, 0.99); if (a.moustache) m(new T.CapsuleGeometry(0.012, 0.045, 3, 8).rotateZ(Math.PI / 2), mt(a.moustache, 0.95), 0, -0.039, 0.104, tete);
  if (a.lunettes) { for (const x of [-0.037, 0.037]) m(new T.TorusGeometry(0.026, 0.0035, 6, 18), mt(a.lunettes, 0.35), x, 0.014, 0.108, tete); m(new T.BoxGeometry(0.022, 0.004, 0.004), mt(a.lunettes, 0.35), 0, 0.018, 0.11, tete); }
  if (a.tuque) { m(new T.SphereGeometry(0.124, 20, 12, 0, Math.PI * 2, 0, 1.4), mt(a.tuque, 0.98), 0, 0.028, -0.006, tete).scale.set(0.97, 1.2, 1.02); m(new T.TorusGeometry(0.114, 0.018, 8, 22).rotateX(Math.PI / 2), mt(a.tuque, 0.98), 0, 0.055, -0.006, tete); }
  if (a.casque) { m(new T.SphereGeometry(0.13, 18, 12, 0, Math.PI * 2, 0, 1.35), mt(a.casque, 0.35), 0, 0.03, -0.01, tete).scale.set(0.95, 1.05, 1.2); }
  for (const g of [corps, tete, jG.h, jG.g, jD.h, jD.g, bG.h, bG.g, bD.h, bD.g]) compacter(g, [bouche, ...yeux]);
  // zone sensible au regard
  const porte = new T.Group(); porte.position.set(0, 1.06, 0.36); corps.add(porte);
  racine.scale.setScalar(a.taille); scene.add(racine);
  const p = { id, racine, corps, tete, porte, plateau: null, allure: a, bouche, yeux, jG, jD, bG, bD, chemin: [], vitesse: 1.15, pas: 0, assis: false, parle: 0, cap: 0, capVoulu: 0, regard: null, cligne: Math.random() * 4, arrivee: null, t: Math.random() * 9 };
  gens.set(id, p); return p;
}
export function retirer(p) { scene.remove(p.racine); gens.delete(p.id); p.racine.traverse((o) => { if (o.isMesh && !Object.values(G).includes(o.geometry)) o.geometry.dispose(); }); }
export const placer = (p, x, z, cap = 0, y = 0) => { p.racine.position.set(x, sol(x, z, y) ?? y, z); p.chemin = []; p.arrivee = null; p.cap = p.capVoulu = cap; p.racine.rotation.y = cap; };
/** Marche vers une suite de points [x, z]. Résout à l'arrivée ; un nouvel ordre annule le précédent. */
export function marcher(p, points, cap = null) { lever(p); p.arrivee?.(false); p.chemin = points.map((q) => [q[0], q[1]]); p.capFin = cap; return new Promise((ok) => { p.arrivee = ok; }); }
/** Va quelque part dans la maison : nœud du plan ou position [x, z, y]. */
export const aller = (p, vers, cap = null) => { const q = p.racine.position, c = chemin([q.x, q.z, q.y], vers); return marcher(p, c, cap); };
export function asseoir(p, x, z, cap, y = 0) { placer(p, x, z, cap, y); p.assis = true; } export function lever(p) { p.assis = false; }
const v = new T.Vector3();
export function animer(p, dt, camera) {
  p.t += dt; const r = p.racine; let bouge = false;
  if (p.chemin.length) {
    const [x, z] = p.chemin[0], dx = x - r.position.x, dz = z - r.position.z, d = Math.hypot(dx, dz), pas = p.vitesse * dt; if (d <= pas) { r.position.x = x; r.position.z = z; p.chemin.shift(); if (!p.chemin.length) { if (p.capFin != null) p.capVoulu = p.capFin; const f = p.arrivee; p.arrivee = null; f?.(true); } } else { r.position.x += (dx / d) * pas; r.position.z += (dz / d) * pas; p.capVoulu = Math.atan2(dx, dz); } r.position.y = sol(r.position.x, r.position.z, r.position.y) ?? r.position.y; bouge = true; }
  bouge ||= !!p.enMarche;
  const face = p.regard && !p.assis && !p.chemin.length && camera ? Math.atan2(camera.x - r.position.x, camera.z - r.position.z) : p.capVoulu; let e = (face - p.cap) % (Math.PI * 2); if (e > Math.PI) e -= Math.PI * 2; if (e < -Math.PI) e += Math.PI * 2; p.cap += e * Math.min(1, dt * 8); r.rotation.y = p.cap;
  const k = Math.min(1, dt * 10); p.pas += bouge ? dt * p.vitesse * 5.6 : 0; const b = bouge ? Math.sin(p.pas) : 0, tend = (o, c, val) => { o.rotation[c] += (val - o.rotation[c]) * k; };
  if (p.assis) { p.corps.position.y += (-0.36 - p.corps.position.y) * k; for (const j of [p.jG, p.jD]) { tend(j.h, 'x', -1.5); tend(j.g, 'x', 1.5); } tend(p.bG.h, 'x', -0.55); tend(p.bD.h, 'x', -0.55); tend(p.bG.g, 'x', -0.95); tend(p.bD.g, 'x', -0.95); }
  else { p.corps.position.y += ((bouge ? Math.abs(Math.cos(p.pas)) * 0.022 : Math.sin(p.t * 1.5) * 0.003) - p.corps.position.y) * k; tend(p.jG.h, 'x', b * 0.52); tend(p.jD.h, 'x', -b * 0.52); tend(p.jG.g, 'x', bouge ? Math.max(0, -Math.sin(p.pas + 0.9)) * 0.8 : 0); tend(p.jD.g, 'x', bouge ? Math.max(0, Math.sin(p.pas + 0.9)) * 0.8 : 0); const g = p.parle > 0 ? Math.sin(p.t * 3.1) * 0.22 + 0.25 : 0; tend(p.bG.h, 'x', -b * 0.42); tend(p.bD.h, 'x', b * 0.42 - g); tend(p.bG.g, 'x', -0.2); tend(p.bD.g, 'x', -0.2 - g * 2.4); if (p.plateau) { tend(p.bG.h, 'x', -0.35); tend(p.bD.h, 'x', -0.35); tend(p.bG.g, 'x', -1.25); tend(p.bD.g, 'x', -1.25); } if (p.geste > 0) { p.geste -= dt; tend(p.bD.h, 'x', -1.35); tend(p.bD.g, 'x', -0.7 + Math.sin(p.t * 22) * 0.25); } }
  // la tête suit la caméra quand on est proche et dans l'axe
  let ty = Math.sin(p.t * 0.35) * 0.16, tx = p.assis ? 0.18 : 0; if (camera) { v.copy(camera).sub(r.position); const d = Math.hypot(v.x, v.z); let q = Math.atan2(v.x, v.z) - p.cap; q = ((q + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if (!bouge && d < (p.parle > 0 || p.regard ? 9 : 2.6) && Math.abs(q) < 1.25) { ty = q * 0.85; tx = -Math.atan2(camera.y - (1.55 + p.corps.position.y) * r.scale.y, d) * 0.7; } }
  p.tete.rotation.y += (ty - p.tete.rotation.y) * Math.min(1, dt * 5); p.tete.rotation.x += (tx + (p.parle > 0 ? Math.sin(p.t * 4.3) * 0.03 : 0) - p.tete.rotation.x) * Math.min(1, dt * 5);
  p.bouche.scale.y = p.parle > 0 ? 1 + Math.abs(Math.sin(p.t * 13) * Math.sin(p.t * 7.3)) * 3.6 : 1; p.cligne -= dt; if (p.cligne < 0) p.cligne = 2 + Math.random() * 4; const c = p.cligne < 0.12 ? 0.12 : 1; p.yeux[0].scale.y = p.yeux[1].scale.y = c;
}
