// Le café Palier en 3D : la salle, le comptoir, l'arrière-boutique, la rue. Unités : mètres. La vitrine est vers -z, le mur du fond vers +z.
import * as T from './vendor/three.module.min.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { MENU } from '../content/menu.js';
import { hasard, fr } from './simulation.js';
export { T };
export const scene = new T.Scene(), camera = new T.PerspectiveCamera(68, 1, 0.04, 90);
export let rendu; const rnd = hasard('palier');

// ————— Textures peintes à la main dans un canevas —————
function toile(w, h, f, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t;
}
const nuance = (h, s, l, v) => `hsl(${h + (rnd() - 0.5) * v}, ${s + (rnd() - 0.5) * v}%, ${l + (rnd() - 0.5) * v}%)`;
const brique = (h, s, l, joint) => (c, w, H) => { c.fillStyle = joint; c.fillRect(0, 0, w, H); const n = 16, bh = H / n, bw = w / 6; for (let y = 0; y < n; y++) for (let x = -1; x < 7; x++) { c.fillStyle = nuance(h, s, l, 9); c.fillRect((x + (y % 2) / 2) * bw + 1.5, y * bh + 1.5, bw - 3, bh - 3); } };
const planches = (h, s, l) => (c, w, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = nuance(h, s, l, 7); c.fillRect(0, (i * H) / 8, w, H / 8 - 1.5); c.globalAlpha = 0.13; for (let k = 0; k < 26; k++) { c.fillStyle = rnd() > 0.5 ? '#000' : '#fff'; c.fillRect(rnd() * w, (i + rnd()) * (H / 8), 40 + rnd() * 180, 1); } c.globalAlpha = 1; const x = rnd() * w; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, (i * H) / 8, 2, H / 8); } };
const terrazzo = (c, w, H) => { c.fillStyle = '#e6ddcc'; c.fillRect(0, 0, w, H); for (let i = 0; i < 620; i++) { c.fillStyle = ['#b98a5a', '#8f8474', '#fbf6ea', '#a4694a', '#6f695e', '#cdbda0'][Math.floor(rnd() * 6)]; const x = rnd() * w, y = rnd() * H, r = 2 + rnd() ** 3 * 13; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.05 + rnd() * 0.5, q = r * (0.6 + rnd() * 0.6); c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } };
const carreaux = (c, w, H) => { c.fillStyle = '#c9cdbd'; c.fillRect(0, 0, w, H); const n = 10, m = 5; for (let y = 0; y < n; y++) for (let x = -1; x < m + 1; x++) { c.fillStyle = nuance(162, 34, 25, 8); c.fillRect((x + (y % 2) / 2) * (w / m) + 1.5, (y * H) / n + 1.5, w / m - 3, H / n - 3); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect((x + (y % 2) / 2) * (w / m) + 3, (y * H) / n + 3, w / m - 6, 6); } };

// ————— Matériaux —————
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.75, ...o });
export const M = {};
function materiaux() {
  Object.assign(M, {
    plancher: mat('#fff', { map: toile(1024, 1024, planches(26, 34, 36), [1, 1]), roughness: 0.55 }), brique: mat('#fff', { map: toile(768, 768, brique(14, 34, 40, '#a08d7c'), [1, 1]), roughness: 0.95 }), platre: mat('#ece5d8'), plafond: mat('#f1ece2'),
    terrazzo: mat('#fff', { map: toile(1024, 1024, terrazzo, [1, 1]), roughness: 0.32 }), tuile: mat('#fff', { map: toile(640, 640, carreaux, [1, 1]), roughness: 0.22 }),
    bois: mat('#a8713f', { roughness: 0.6 }), chene: mat('#c79a62', { roughness: 0.55 }), noyer: mat('#5f3d26', { roughness: 0.55 }), noir: mat('#1f2022', { roughness: 0.5 }), acier: mat('#c6cbce', { metalness: 0.92, roughness: 0.27 }), acierSombre: mat('#73797d', { metalness: 0.85, roughness: 0.4 }), laiton: mat('#c79c52', { metalness: 0.9, roughness: 0.32 }),
    vert: mat('#2f5a4b', { roughness: 0.45 }), rouge: mat('#a93b2a', { roughness: 0.55 }), creme: mat('#f3ead9', { roughness: 0.35 }), carton: mat('#bd9260', { roughness: 0.9 }), kraft: mat('#cdaa7a', { roughness: 0.85 }), feuille: mat('#4d7a45', { roughness: 0.8, side: T.DoubleSide }), cuir: mat('#7c3f28', { roughness: 0.5 }),
    globe: new T.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffd9a0', emissiveIntensity: 1.5 }), verre: new T.MeshPhysicalMaterial({ color: '#dfeaf0', transparent: true, opacity: 0.13, roughness: 0.03, depthWrite: false }), neige: mat('#eef3f8', { roughness: 0.95 }), asphalte: mat('#8d949c', { roughness: 1 }), cafe: mat('#2a170d', { roughness: 0.9 }),
    lait1: mat('#e9f0f6', { roughness: 0.4 }), lait2: mat('#d9b77c', { roughness: 0.5 }), lait3: mat('#a7674a', { roughness: 0.5 }),
  });
  M.plancher.metres = 1.5; M.brique.metres = 1.45; M.terrazzo.metres = 1.1; M.tuile.metres = 1.05;
}

// ————— Géométrie fixe, fusionnée par matériau (peu d'appels de dessin) —————
const lots = new Map();
export function fixe(geo, m, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1))); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (m.metres) carreler(g, m.metres); (lots.get(m) || lots.set(m, []).get(m)).push(g); }
/** Coordonnées de texture en mètres réels : une brique garde sa taille, quel que soit le mur. */
function carreler(g, k) { const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i); u[i * 2] = (a > 0.6 ? z : x) / k; u[i * 2 + 1] = (b > 0.6 ? z : y) / k; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); }
const B = (w, h, d, r = 0) => (r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d)), C = (r1, r2, h, n = 20, ouvert = false) => new T.CylinderGeometry(r1, r2, h, n, 1, ouvert);
export const boite = (m, w, h, d, x, y, z, r = 0, ry = 0) => fixe(B(w, h, d, r), m, x, y, z, ry), cyl = (m, r1, r2, h, x, y, z, n) => fixe(C(r1, r2, h, n), m, x, y, z);
function fusionner() { for (const [m, l] of lots) { const g = new T.Mesh(mergeGeometries(l), m); g.castShadow = ![M.verre, M.globe, M.plafond].includes(m); g.receiveShadow = m !== M.globe; g.matrixAutoUpdate = false; scene.add(g); } lots.clear(); }

// ————— Collisions —————
export const murs = []; const mur = (x0, z0, x1, z1) => murs.push([x0, z0, x1, z1]);
/** Déplace un disque de rayon r en glissant le long des obstacles. */
export function glisser(p, dx, dz, r = 0.24) { const libre = (x, z) => !murs.some(([a, b, c, d]) => x > a - r && x < c + r && z > b - r && z < d + r); if (libre(p.x + dx, p.z)) p.x += dx; if (libre(p.x, p.z + dz)) p.z += dz; }

export const PLACES = { file: [0, 1, 2, 3, 4].map((i) => [-1.3 - (i > 2 ? 0.15 : 0), -0.05 - i * 0.82]), attente: [[0.05, -0.12], [0.75, -0.25], [-0.45, -0.75], [0.35, -0.95], [1.3, -0.6]], porte: [2.6, -5.1], dehors: [2.6, -7.2],
  sieges: [{ x: -4.25, z: -1.35, ry: Math.PI / 2, t: 0 }, { x: -4.25, z: -2.75, ry: Math.PI / 2, t: 1 }, { x: -4.25, z: -4.15, ry: Math.PI / 2, t: 2 }, { x: 4.45, z: -1.3, ry: -Math.PI / 2, t: 3 }, { x: 4.45, z: -2.75, ry: -Math.PI / 2, t: 4 }, { x: -2.95, z: -2.75, ry: -Math.PI / 2, t: 1 }] };
export const TABLES = [[-3.55, -1.35], [-3.55, -2.75], [-3.55, -4.15], [3.75, -1.3], [3.75, -2.75]];
export const HAUT = 1.0; // dessus du comptoir

function chaise(x, z, ry, m = M.chene) { const c = Math.cos(ry), s = Math.sin(ry), p = (a, b) => [x + a * c + b * s, z - a * s + b * c]; boite(m, 0.4, 0.035, 0.38, x, 0.46, z, 0.012, ry); const [dx, dz] = p(0, -0.19); boite(m, 0.38, 0.2, 0.025, dx, 0.78, dz, 0.01, ry); for (const [a, b, h] of [[-0.17, 0.16, 0.45], [0.17, 0.16, 0.45], [-0.17, -0.18, 0.86], [0.17, -0.18, 0.86]]) { const [u, v] = p(a, b); cyl(M.noir, 0.012, 0.012, h, u, h / 2, v, 6); } }
function salle() {
  boite(M.plancher, 10, 0.1, 9.2, 0, -0.05, -0.9); boite(M.plafond, 10.2, 0.1, 9.4, 0, 3.25, -0.9);
  boite(M.brique, 0.15, 3.2, 9.2, -5.07, 1.6, -0.9); boite(M.platre, 0.15, 3.2, 9.2, 5.07, 1.6, -0.9); mur(-6, -6, -5, 8); mur(5, -6, 6, 8);
  // façade : soubassement, montants, porte
  const Z = -5.5; boite(M.vert, 6.9, 0.55, 0.16, -1.55, 0.27, Z); boite(M.vert, 1.75, 0.55, 0.16, 4.12, 0.27, Z); boite(M.vert, 10, 0.42, 0.18, 0, 3.0, Z); for (const x of [-4.95, -2.7, -0.4, 1.85, 3.3, 4.95]) boite(M.vert, 0.1, 2.9, 0.16, x, 1.45, Z); boite(M.vert, 10, 0.06, 0.12, 0, 2.3, Z);
  boite(M.verre, 6.8, 2.3, 0.02, -1.55, 1.7, Z); boite(M.verre, 1.6, 2.3, 0.02, 4.1, 1.7, Z); boite(M.noyer, 6.8, 0.05, 0.34, -1.55, 0.57, Z + 0.2); mur(-6, -6.2, 1.9, -5.3); mur(3.25, -6.2, 6, -5.3); mur(1.8, -7, 3.4, -5.45);
  // banquette et tables
  boite(M.noyer, 0.5, 0.42, 4.6, -4.72, 0.21, -2.75, 0.02); boite(M.cuir, 0.5, 0.09, 4.6, -4.72, 0.46, -2.75, 0.03); boite(M.cuir, 0.08, 0.42, 4.6, -4.94, 0.78, -2.75, 0.03); mur(-5, -5.1, -4.45, -0.4);
  TABLES.forEach(([x, z], i) => { fixe(C(0.36, 0.36, 0.035, 28), M.chene, x, 0.74, z); cyl(M.noir, 0.03, 0.03, 0.72, x, 0.37, z, 10); cyl(M.noir, 0.22, 0.24, 0.025, x, 0.013, z, 18); mur(x - 0.28, z - 0.28, x + 0.28, z + 0.28); if (i < 3) chaise(-2.92, z, -Math.PI / 2, i === 1 ? M.rouge : M.chene); else { chaise(4.45, z, -Math.PI / 2); chaise(3.08, z, Math.PI / 2, i === 3 ? M.chene : M.rouge); } });
  // globes
  for (const [x, z] of [[-3.5, -2.75], [0, -2.9], [3.3, -2.9], [-1.9, 0.95], [0.6, 0.95], [2.9, 0.95]]) { cyl(M.noir, 0.006, 0.006, 0.75, x, 2.85, z, 5); cyl(M.laiton, 0.035, 0.05, 0.06, x, 2.47, z, 12); fixe(new T.SphereGeometry(0.15, 22, 16), M.globe, x, 2.32, z); }
  // plante, tableau, tapis
  cyl(M.creme, 0.17, 0.13, 0.32, 4.55, 0.16, -4.6, 18); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.1 + rnd() * 0.32; fixe(new T.SphereGeometry(0.1, 5, 4).scale(0.6, 0.12, 1.5), M.feuille, 4.55 + Math.cos(a) * r, 0.5 + rnd() * 0.85, -4.6 + Math.sin(a) * r, a, rnd() - 0.5); }
  boite(M.noir, 1.2, 0.015, 0.75, 2.6, 0.008, -4.9); boite(M.noir, 0.02, 0.62, 0.86, 4.985, 1.75, -3.4); boite(M.creme, 0.02, 0.5, 0.72, 4.975, 1.75, -3.4);
}
const peindreMenu = (c, w, h) => { c.fillStyle = '#23272a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4efe4'; c.font = '600 54px Literata, Georgia, serif'; c.fillText('Palier', 54, 88); c.font = '400 40px "Schibsted Grotesk", sans-serif'; MENU.forEach((m, i) => { const x = i < 5 ? 54 : 560, y = 175 + (i < 5 ? i : i - 5) * 72; c.fillStyle = '#f4efe4'; c.fillText(m.nom, x, y); c.fillStyle = '#d6b27c'; c.textAlign = 'right'; c.fillText(fr(m.prix, 2), x + 420, y); c.textAlign = 'left'; }); c.fillStyle = '#a9aea8'; c.font = '400 30px "Schibsted Grotesk", sans-serif'; c.fillText('Lait d’avoine ou d’amande + 0,90', 54, 590); };
/** Les polices arrivent après la première image : on repeint l'ardoise. */
export let redessinerMenu = null;
function bar() {
  // comptoir avant
  boite(M.noyer, 6.8, 0.93, 0.6, 0, 0.465, 0.9); for (let x = -3.3; x <= 3.31; x += 0.22) boite(M.bois, 0.035, 0.86, 0.02, x, 0.47, 0.59); boite(M.terrazzo, 7, 0.07, 0.84, 0, HAUT - 0.035, 0.89, 0.02); mur(-3.45, 0.5, 5.1, 1.3); boite(M.noyer, 1.6, 0.93, 0.6, 4.2, 0.465, 0.9); boite(M.terrazzo, 1.6, 0.07, 0.84, 4.28, HAUT - 0.035, 0.89, 0.02);
  // comptoir arrière, tuiles, tablettes, menu
  boite(M.vert, 7.6, 0.88, 0.62, 1.2, 0.44, 3.25); boite(M.terrazzo, 7.7, 0.06, 0.7, 1.2, 0.91, 3.23, 0.015); mur(-2.65, 2.9, 5.1, 3.7); boite(M.tuile, 8.3, 3.2, 0.14, 0.92, 1.6, 3.65); boite(M.platre, 0.75, 3.2, 0.14, -4.65, 1.6, 3.65); boite(M.platre, 1.05, 0.95, 0.14, -3.75, 2.75, 3.65); mur(-5.1, 3.55, -4.28, 3.75); mur(-3.25, 3.55, 5.1, 3.75);
  for (const y of [1.62, 2.02]) boite(M.chene, 3.1, 0.035, 0.24, 2.9, y, 3.46, 0.008);
  for (let i = 0; i < 9; i++) { cyl(M.kraft, 0.055, 0.055, 0.19, 1.6 + i * 0.32, 2.135, 3.47, 4); boite([M.noir, M.kraft, M.rouge][i % 3], 0.12, 0.2, 0.07, 1.7 + i * 0.3, 1.74, 3.47, 0.01); }
  const ardoise = toile(1024, 640, peindreMenu); redessinerMenu = () => { peindreMenu(ardoise.image.getContext('2d'), 1024, 640); ardoise.needsUpdate = true; }; const p = new T.Mesh(new T.PlaneGeometry(1.92, 1.2), new T.MeshStandardMaterial({ map: ardoise, roughness: 0.9 })); p.position.set(-0.55, 2.15, 3.553); p.rotation.y = Math.PI; scene.add(p); boite(M.noyer, 2.02, 1.3, 0.03, -0.55, 2.15, 3.578);
  // machine à deux groupes, côté barista vers +z
  const mx = 1.85, mz = 0.86; boite(M.acier, 0.98, 0.1, 0.5, mx, HAUT + 0.07, mz, 0.02); boite(M.acier, 0.98, 0.2, 0.44, mx, HAUT + 0.46, mz - 0.02, 0.035); boite(M.acierSombre, 0.9, 0.28, 0.14, mx, HAUT + 0.24, mz - 0.13); boite(M.noir, 0.86, 0.012, 0.28, mx, HAUT + 0.125, mz + 0.08); boite(M.vert, 0.96, 0.17, 0.02, mx, HAUT + 0.46, mz - 0.245, 0.008); for (const s of [-1, 1]) { boite(M.noyer, 0.025, 0.42, 0.48, mx + s * 0.49, HAUT + 0.28, mz, 0.01); cyl(M.noir, 0.03, 0.03, 0.03, mx + s * 0.42, HAUT + 0.015, mz, 12); }
  for (const dx of [-0.23, 0.23]) { cyl(M.acier, 0.052, 0.06, 0.09, mx + dx, HAUT + 0.335, mz + 0.12, 24); cyl(M.acierSombre, 0.045, 0.045, 0.02, mx + dx, HAUT + 0.285, mz + 0.12, 24); } fixe(C(0.04, 0.04, 0.012, 24), M.creme, mx, HAUT + 0.47, mz + 0.206, 0, Math.PI / 2); boite(M.noir, 0.004, 0.032, 0.004, mx + 0.006, HAUT + 0.48, mz + 0.214); for (let i = 0; i < 10; i++) cyl(M.creme, 0.042, 0.032, 0.06, mx - 0.4 + (i % 5) * 0.2, HAUT + 0.59, mz - 0.1 + Math.floor(i / 5) * 0.13, 16);
  fixe(C(0.007, 0.007, 0.27, 8), M.acier, mx + 0.47, HAUT + 0.27, mz + 0.27, 0, 0.42, 0.12); fixe(new T.SphereGeometry(0.018, 10, 8), M.acier, mx + 0.45, HAUT + 0.4, mz + 0.215);
  // moulin
  const gx = 3.02; boite(M.noir, 0.2, 0.05, 0.3, gx, HAUT + 0.025, 0.9, 0.012); boite(M.noir, 0.17, 0.32, 0.16, gx, HAUT + 0.2, 0.84, 0.03); cyl(M.acier, 0.075, 0.05, 0.1, gx, HAUT + 0.4, 0.87, 24); cyl(M.verre, 0.105, 0.055, 0.2, gx, HAUT + 0.55, 0.87, 24); cyl(M.cafe, 0.08, 0.05, 0.12, gx, HAUT + 0.51, 0.87, 20); cyl(M.noir, 0.108, 0.108, 0.016, gx, HAUT + 0.655, 0.87, 24); cyl(M.acier, 0.022, 0.014, 0.05, gx, HAUT + 0.29, 0.96, 14);
  boite(M.noir, 0.2, 0.012, 0.16, 2.62, HAUT + 0.006, 1.1, 0.005); boite(M.acierSombre, 0.17, 0.12, 0.17, 1.1, HAUT + 0.06, 1.08, 0.015); fixe(C(0.014, 0.014, 0.17, 10), M.noir, 1.1, HAUT + 0.115, 1.08, 0, 0, Math.PI / 2);
  // vitrine à pâtisseries, caisse, zone de service
  boite(M.noyer, 1.15, 0.03, 0.5, -2.68, HAUT + 0.015, 0.86); boite(M.chene, 1.1, 0.02, 0.44, -2.68, HAUT + 0.2, 0.86); boite(M.verre, 1.15, 0.38, 0.5, -2.68, HAUT + 0.21, 0.86); boite(M.laiton, 1.15, 0.015, 0.5, -2.68, HAUT + 0.405, 0.86, 0.004); for (const x of [-3.25, -2.11]) for (const z of [0.62, 1.1]) boite(M.laiton, 0.014, 0.4, 0.014, x, HAUT + 0.2, z);
  boite(M.noir, 0.2, 0.02, 0.16, -1.3, HAUT + 0.01, 0.95, 0.008); boite(M.noir, 0.03, 0.14, 0.03, -1.3, HAUT + 0.08, 0.93); boite(M.chene, 0.95, 0.014, 0.42, -0.1, HAUT + 0.007, 0.84, 0.005);
  // arrière : filtre, eau chaude, bac à laits, tasses, évier, téléphone
  boite(M.acier, 0.32, 0.5, 0.3, -1.75, 1.19, 3.26, 0.025); boite(M.noir, 0.24, 0.06, 0.02, -1.75, 1.36, 3.1); cyl(M.acier, 0.09, 0.09, 0.26, -1.3, 1.07, 3.2, 24); cyl(M.noir, 0.095, 0.095, 0.03, -1.3, 1.21, 3.2, 24); boite(M.acier, 0.14, 0.34, 0.16, -0.75, 1.11, 3.28, 0.02); fixe(C(0.012, 0.012, 0.13, 8), M.acier, -0.75, 1.24, 3.15, 0, Math.PI / 2);
  boite(M.acierSombre, 0.95, 0.05, 0.4, 0.3, 0.955, 3.2, 0.01); boite(M.acier, 0.62, 0.02, 0.42, 2.98, 0.945, 3.2, 0.006); boite(M.noir, 0.48, 0.012, 0.3, 2.98, 0.952, 3.2); fixe(C(0.014, 0.014, 0.34, 10), M.acier, 2.98, 1.11, 3.42); fixe(C(0.012, 0.012, 0.22, 10), M.acier, 2.98, 1.27, 3.32, 0, Math.PI / 2);
  boite(M.rouge, 0.16, 0.24, 0.06, -2.35, 1.5, 3.55, 0.015); boite(M.rouge, 0.05, 0.22, 0.05, -2.35, 1.5, 3.49, 0.02);
}
function arriere() {
  boite(M.plancher, 5.4, 0.1, 3.4, -2.6, -0.05, 5.3); boite(M.plafond, 5.4, 0.1, 3.4, -2.6, 2.8, 5.3); boite(M.brique, 0.15, 3, 3.4, -5.07, 1.4, 5.3); boite(M.platre, 5.4, 3, 0.15, -2.6, 1.4, 6.95); boite(M.platre, 0.15, 3, 3.4, 0.07, 1.4, 5.3); mur(-6, 6.75, 1, 8); mur(0, 3.6, 1, 8); mur(-6, 3.6, -5, 8);
  for (const y of [0.25, 0.85, 1.45, 2.05]) boite(M.acierSombre, 2.9, 0.03, 0.45, -1.5, y, 6.6); for (const x of [-2.95, -0.05]) for (const z of [6.4, 6.8]) boite(M.acierSombre, 0.03, 2.3, 0.03, x, 1.15, z); mur(-3.05, 6.3, 0.1, 7);
  for (let i = 0; i < 7; i++) boite(M.carton, 0.34, 0.3 + (i % 3) * 0.05, 0.36, -2.72 + i * 0.41, 0.43 + (i % 3) * 0.025, 6.6, 0.01); for (let i = 0; i < 9; i++) cyl(M.kraft, 0.05, 0.035, 0.42, -2.75 + i * 0.12, 1.68, 6.6, 14); for (let i = 0; i < 8; i++) boite(i % 2 ? M.noir : M.kraft, 0.16, 0.27, 0.1, -1.4 + i * 0.18, 1.61, 6.6, 0.015);
  boite(M.cuir, 0.75, 0.4, 0.75, -4.4, 0.25, 6.1, 0.09); boite(M.cuir, 0.75, 0.55, 0.2, -4.4, 0.65, 6.45, 0.08); mur(-4.85, 5.7, -3.95, 6.8); for (let i = 0; i < 4; i++) boite([M.rouge, M.vert, M.noir, M.lait2][i], 0.13, 0.72, 0.28, -4.92, 1.2, 4.3 + i * 0.3, 0.05); boite(M.noir, 0.06, 0.85, 0.7, -0.03, 1.5, 5.2);
}
/** La rue Marie-Anne : façades, escaliers, bancs de neige. */
function rue() {
  boite(M.neige, 34, 0.1, 3.2, 0, -0.08, -7.2); boite(M.asphalte, 34, 0.08, 5, 0, -0.12, -11.2); boite(M.neige, 34, 0.1, 5, 0, -0.08, -16); for (let i = 0; i < 26; i++) { const x = -16 + i * 1.28; if (Math.abs(x - 2.6) > 1.3) fixe(new T.SphereGeometry(0.75, 9, 6).scale(1.2, 0.35 + rnd() * 0.35, 0.7), M.neige, x, -0.05, -8.6 + rnd() * 0.3); fixe(new T.SphereGeometry(0.8, 9, 6).scale(1.2, 0.35 + rnd() * 0.3, 0.7), M.neige, x, -0.05, -13.7); }
  const fen = new T.MeshStandardMaterial({ color: '#2a3340', emissive: '#ffc77d', emissiveIntensity: 0.55 }), sombre = mat('#2c3540', { roughness: 0.3 });
  [[14, 42, 38], [24, 26, 58], [8, 48, 33], [32, 14, 62], [16, 45, 42], [12, 38, 36]].forEach(([h, s, l], i) => {
    const x = -14 + i * 5.4, z = -18.4, m = mat('#fff', { map: toile(512, 512, brique(h, s, l, '#8d8175'), [2.4, 3.2]), roughness: 1 }), H = 7.4 + (i % 3) * 0.5; boite(m, 5.3, H, 3, x, H / 2, z); boite(i % 2 ? M.vert : M.noir, 5.4, 0.4, 3.2, x, H + 0.1, z); boite(M.neige, 5.4, 0.12, 3.2, x, H + 0.36, z);
    for (let e = 0; e < 3; e++) for (const dx of [-1.6, 0, 1.6]) { const porte = e < 2 && dx === 0; boite(rnd() > 0.55 ? fen : sombre, porte ? 0.85 : 0.95, porte ? 1.9 : 1.35, 0.08, x + dx, 1.5 + e * 2.4 + (porte ? -0.25 : 0), -16.88); boite(M.creme, 1.15, 0.1, 0.14, x + dx, 0.75 + e * 2.4 + (porte ? -0.25 : 0), -16.86); }
    boite(M.noir, 2.2, 0.08, 1.2, x + 0.2, 2.65, -16.3); boite(M.neige, 2.2, 0.06, 1.2, x + 0.2, 2.72, -16.3); for (let k = 0; k < 13; k++) { const a = k * 0.24 * (i % 2 ? 1 : -1), r = 1; boite(M.noir, 0.75, 0.05, 0.26, x + 1.75 + Math.sin(a) * r * 0.55, 0.2 + k * 0.2, -15.6 + Math.cos(a) * 0.6 - k * 0.035, 0, -a); } for (const dx of [-0.85, 0, 0.85]) cyl(M.noir, 0.015, 0.015, 0.9, x + 0.2 + dx, 3.1, -15.75, 5); boite(M.noir, 2.2, 0.04, 0.04, x + 0.2, 3.55, -15.75);
  });
  for (const x of [-7, 6.5]) { cyl(M.noir, 0.05, 0.07, 4.2, x, 2.1, -8.7, 8); fixe(new T.SphereGeometry(0.17, 12, 9), M.globe, x, 4.25, -8.7); }
  for (const [x, m] of [[-4.6, M.rouge], [8, M.vert]]) { boite(m, 3.8, 0.7, 1.6, x, 0.6, -12.6, 0.18); boite(M.noir, 2.1, 0.55, 1.45, x, 1.15, -12.6, 0.2); boite(M.neige, 2, 0.16, 1.4, x, 1.48, -12.6, 0.07); for (const dx of [-1.2, 1.2]) fixe(C(0.33, 0.33, 0.2, 16), M.noir, x + dx, 0.3, -11.85, 0, Math.PI / 2); }
}

// ————— Lumière et temps qu'il fait —————
const soleil = new T.DirectionalLight('#ffe2bd', 0), ciel = new T.HemisphereLight('#a9c1e2', '#6b4c33', 0.5); let flocons, nuit = new T.Color('#28405f'), jour = new T.Color('#b7d0e6'), fond = new T.Color();
/** h : heure décimale (6,5 à 12). */
export function eclairer(h) { const k = Math.min(1, Math.max(0, (h - 6.4) / 2)); fond.copy(nuit).lerp(jour, k); scene.background = fond; scene.fog.color = fond; soleil.intensity = 2.7 * k; soleil.position.set(-7 + (h - 7) * 1.6, 3.6 + k * 3.4, -11); ciel.intensity = 0.55 + 0.75 * k; M.globe.emissiveIntensity = 1.7 - 0.8 * k; }
function neiger() { const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (rnd() - 0.5) * 24; p[i * 3 + 1] = rnd() * 8; p[i * 3 + 2] = -5.9 - rnd() * 10; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const rond = toile(32, 32, (c) => { const d = c.createRadialGradient(16, 16, 1, 16, 16, 15); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = d; c.fillRect(0, 0, 32, 32); }); flocons = new T.Points(g, new T.PointsMaterial({ map: rond, size: 0.1, transparent: true, opacity: 0.9, depthWrite: false })); flocons.frustumCulled = false; scene.add(flocons); }
export function animerNeige(dt) { if (!flocons?.visible) return; const a = flocons.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (0.5 + (i % 7) * 0.07); if (y < 0) y += 8; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(y * 2 + i) * dt * 0.12); } a.needsUpdate = true; }
export const climat = { hiver: true };
export function saisonner(hiver, flocon) { climat.hiver = hiver; if (flocons) flocons.visible = flocon; M.neige.color.set(hiver ? '#eef3f8' : '#a9a99b'); M.asphalte.color.set(hiver ? '#8d949c' : '#5a5d60'); }

export function construire(canevas) {
  rendu = new T.WebGLRenderer({ canvas: canevas, antialias: true, powerPreference: 'high-performance' }); rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.05; rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
  scene.fog = new T.Fog('#28405f', 16, 42); const pm = new T.PMREMGenerator(rendu); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32;
  materiaux(); salle(); bar(); arriere(); rue(); fusionner(); neiger();
  scene.add(ciel, soleil, soleil.target); soleil.target.position.set(0, 0, -1); soleil.castShadow = true; soleil.shadow.mapSize.set(1536, 1536); Object.assign(soleil.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 26 }); soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.03;
  for (const [x, z, i] of [[-3.2, -2.6, 7], [2.6, -2.6, 7], [0.4, 1.5, 10], [-2.6, 5.2, 6]]) { const l = new T.PointLight('#ffca8f', i, 8.5, 1.7); l.position.set(x, 2.3, z); scene.add(l); }
  eclairer(6.6); scene.add(camera);
}
let ratio = Math.min(2, globalThis.devicePixelRatio || 1);
export function dimensionner(w, h) { rendu.setPixelRatio(ratio); rendu.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 80 : 68; camera.updateProjectionMatrix(); }
/** Si l'appareil peine, on baisse la finesse avant de sacrifier la fluidité. */
export function alleger() { if (ratio <= 0.75) { rendu.shadowMap.autoUpdate = false; return false; } ratio = Math.max(0.75, ratio * 0.75); return true; }
