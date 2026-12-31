// Toi : marcher, regarder, viser, prendre, tenir. Souris et clavier, ou pouces sur un téléphone.
import { T, scene, camera, glisser } from './monde.js';
import { $ } from './ui.js';
export const moi = { pos: new T.Vector3(3.1, 0, -4.7), lacet: 0.7, tangage: -0.05, libre: false, objet: null, vise: null, verrou: false, tactile: matchMedia('(pointer: coarse)').matches, tenu: null, marche: 0, hauteur: 1.62, reperer: null };
const touches = new Set(), cibles = new Set(), cv = $('scene'); let manette = null, glisse = null;
const ray = new T.Raycaster(), centre = new T.Vector2(0, 0), inv = new T.MeshBasicMaterial();
/** Déclare une chose qu'on peut viser. nom() → texte ou null ; agir() ; tenir(dt) ; tenir2(dt) ; extras : [[texte, touche, f]]. */
export function cible(id, [w, h, d], [x, y, z], o, parent = scene) { const b = new T.Mesh(new T.BoxGeometry(w, h, d), inv); b.visible = false; b.position.set(x, y, z); parent.add(b); b.updateMatrixWorld(true); const c = Object.defineProperties({ id, zone: b, portee: 2.3 }, Object.getOwnPropertyDescriptors(o)); /* les accesseurs restent vivants */ b.userData.cible = c; cibles.add(c); return c; }
export function ciblePersonne(p, o) { const c = { id: 'pnj-' + p.id, zone: p.zone, portee: 3.4, ...o }; p.zone.userData.cible = c; cibles.add(c); return c; }
export const oublier = (c) => cibles.delete(c);
export const trouver = (id) => [...cibles].find((c) => c.id === id);

// ————— La main —————
const main = new T.Group(); main.position.set(0.25, -0.23, -0.5); const manche = new T.MeshStandardMaterial({ color: '#22304a', roughness: 0.85 }), peau = new T.MeshStandardMaterial({ color: '#c9946f', roughness: 0.65 });
{ const a = new T.Mesh(new T.CapsuleGeometry(0.042, 0.3, 4, 12), manche); a.position.set(0.09, -0.12, 0.17); a.rotation.set(1.05, 0, 0.35); const p = new T.Mesh(new T.SphereGeometry(0.043, 14, 10), peau); p.scale.set(0.95, 0.75, 1.25); p.position.set(0.025, -0.03, 0.03); const d = [0, 1, 2, 3].map((i) => { const f = new T.Mesh(new T.CapsuleGeometry(0.0095, 0.04, 3, 8), peau); f.position.set(-0.012, -0.012 - i * 0.017, 0.005); f.rotation.z = 1.35; return f; }), pc = new T.Mesh(new T.CapsuleGeometry(0.011, 0.04, 3, 8), peau); pc.position.set(0.0, 0.016, 0.03); pc.rotation.set(0.9, 0, 0.9); main.add(a, p, ...d, pc); }
const prise = new T.Group(); prise.position.set(-0.045, -0.03, -0.02); main.add(prise); main.visible = false; camera.add(main);
let geste = 0; export const bouger = () => { geste = 1; };
/** Met un objet dans la main (ou null). L'objet fournit son maillage. */
export function tenirObjet(o) { prise.clear(); moi.objet = o; if (o) { prise.add(o.maille); o.maille.position.set(0, 0, 0); o.maille.rotation.set(0, o.type === 'pf' ? 0.25 : 0, 0); } main.visible = !!o; bouger(); }

// ————— Commandes —————
const cle = { KeyW: 'av', ArrowUp: 'av', KeyS: 'ar', ArrowDown: 'ar', KeyA: 'g', KeyD: 'd', ArrowLeft: 'tg', ArrowRight: 'td' };
export const raccourcis = {}; // rempli ailleurs : code → fonction
const ecrit = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
export function relacher() { touches.clear(); if (moi.tenu) finir(); manette = null; }
function presser(n = 1) { const c = moi.vise; if (!moi.libre || !c) return; const f = n === 2 ? c.tenir2 : c.tenir; if (f) { moi.tenu = { c, n }; c.debut?.(n); } else if (n === 1) { bouger(); c.agir?.(); } }
function finir() { const t = moi.tenu; moi.tenu = null; t?.c.fin?.(t.n); }
addEventListener('keydown', (ev) => { if (ev.repeat || ecrit() || ev.ctrlKey || ev.metaKey || ev.altKey) return; if (cle[ev.code]) { if (moi.libre) { touches.add(cle[ev.code]); if (ev.code.startsWith('Arrow')) ev.preventDefault(); } return; } if (!moi.libre) return; if (ev.code === 'KeyE' || ev.code === 'Space') { if (ev.target.tagName === 'BUTTON' && ev.code === 'Space') return; ev.preventDefault(); presser(1); } else if (ev.code === 'KeyF') presser(2); else { const x = moi.vise?.extras?.find((q) => q[1] === ev.code); if (x) x[2](); else raccourcis[ev.code]?.(); } });
addEventListener('keyup', (ev) => { touches.delete(cle[ev.code]); if (moi.tenu && ((['KeyE', 'Space'].includes(ev.code) && moi.tenu.n === 1) || (ev.code === 'KeyF' && moi.tenu.n === 2))) finir(); });
addEventListener('blur', relacher);
export async function capturer() { if (moi.tactile || document.pointerLockElement === cv || !cv.requestPointerLock) return; moi.lache = performance.now(); try { await cv.requestPointerLock(); } catch { /* refusé : on regarde en glissant la souris */ } }
export const liberer = () => { moi.lache = performance.now(); if (document.pointerLockElement) document.exitPointerLock(); };
document.addEventListener('pointerlockchange', () => { moi.verrou = document.pointerLockElement === cv; document.body.classList.toggle('verrou', moi.verrou); });
document.addEventListener('pointerlockerror', () => {});
const tourner = (dx, dy, k) => { moi.lacet -= dx * k; moi.tangage = Math.max(-1.25, Math.min(1.1, moi.tangage - dy * k)); };
addEventListener('mousemove', (ev) => { if (moi.verrou && moi.libre) tourner(Math.max(-90, Math.min(90, ev.movementX)), Math.max(-90, Math.min(90, ev.movementY)), 0.0021); });
cv.addEventListener('contextmenu', (ev) => ev.preventDefault());
cv.addEventListener('pointerdown', (ev) => {
  if (!moi.libre) return; document.activeElement?.blur?.();
  if (ev.pointerType === 'mouse') { if (moi.verrou) { presser(ev.button === 2 ? 2 : 1); return; } capturer(); glisse = { id: ev.pointerId, x: ev.clientX, y: ev.clientY }; return; }
  try { cv.setPointerCapture(ev.pointerId); } catch { /* simulé */ } if (ev.clientX < innerWidth * 0.42 && !manette) manette = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: 0, dy: 0 }; else glisse = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
});
addEventListener('pointermove', (ev) => { if (manette?.id === ev.pointerId) { manette.dx = Math.max(-1, Math.min(1, (ev.clientX - manette.x) / 52)); manette.dy = Math.max(-1, Math.min(1, (ev.clientY - manette.y) / 52)); } else if (glisse?.id === ev.pointerId && !moi.verrou) { tourner(ev.clientX - glisse.x, ev.clientY - glisse.y, 0.0052); glisse.x = ev.clientX; glisse.y = ev.clientY; } });
const lacher = (ev) => { if (manette?.id === ev.pointerId) manette = null; if (glisse?.id === ev.pointerId) glisse = null; if (moi.tenu && moi.verrou) finir(); }; addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
/** Boutons à l'écran (téléphone) : même effet que E et F. */
export function brancherBouton(b, n) { b.onpointerdown = (ev) => { ev.preventDefault(); presser(n); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => { if (moi.tenu?.n === n) finir(); }; b.oncontextmenu = (ev) => ev.preventDefault(); }

const d = new T.Vector3(); let regardVers = null; /** Tourne doucement les yeux vers un point, le temps d'une conversation. */
export const regarderVers = (v) => { regardVers = v; };
let choc = 0;
export function mettreAJour(dt) {
  if (moi.libre) {
    let ax = (touches.has('d') ? 1 : 0) - (touches.has('g') ? 1 : 0), az = (touches.has('ar') ? 1 : 0) - (touches.has('av') ? 1 : 0); if (manette) { ax = manette.dx; az = manette.dy; } moi.lacet += ((touches.has('tg') ? 1 : 0) - (touches.has('td') ? 1 : 0)) * dt * 2;
    const n = Math.hypot(ax, az); if (n > 0.08) { const k = (Math.min(1, n) / n) * 2.5 * dt, s = Math.sin(moi.lacet), c = Math.cos(moi.lacet); glisser(moi.pos, (ax * c + az * s) * k, (az * c - ax * s) * k); moi.marche += dt * 8.5 * Math.min(1, n); }
  }
  if (regardVers) { d.copy(regardVers).sub(camera.position); let q = Math.atan2(-d.x, -d.z) - moi.lacet; q = ((q + Math.PI * 3) % (Math.PI * 2)) - Math.PI; const k = 1 - Math.exp(-dt * 6); moi.lacet += q * k; moi.tangage += (Math.atan2(d.y - 0.05, Math.hypot(d.x, d.z)) - moi.tangage) * k; }
  camera.position.set(moi.pos.x, moi.hauteur + Math.sin(moi.marche * 2) * 0.012, moi.pos.z); camera.rotation.set(moi.tangage, moi.lacet, 0, 'YXZ'); camera.updateMatrixWorld(true);
  geste = Math.max(0, geste - dt * 4); choc += dt; const act = moi.tenu ? Math.sin(choc * 34) * 0.0025 : 0; main.position.set(0.25 + Math.sin(moi.marche) * 0.007, -0.23 + Math.sin(moi.marche * 2) * 0.006 - Math.sin(geste * Math.PI) * 0.05 + act, -0.5 - Math.sin(geste * Math.PI) * 0.05);
  // ce qu'on vise
  let v = null; if (moi.libre) { ray.setFromCamera(centre, camera); ray.far = 3.6; let mieux = 9; for (const x of ray.intersectObjects([...cibles].map((c) => c.zone), false)) { const c = x.object.userData.cible; if (moi.tenu?.c === c) { v = c; break; } if (x.distance > c.portee || !c.nom?.()) continue; /* objets superposés : celui dont le centre est le plus près du regard */ x.object.getWorldPosition(d); if ((d.z > 3.62) !== (camera.position.z > 3.62)) continue; /* pas à travers le mur du fond */ d.sub(camera.position); const angle = d.angleTo(ray.ray.direction) + (c.zone.geometry.parameters.height > 1 ? 0.3 : 0); if (angle < mieux) { mieux = angle; v = c; } } }
  if (moi.tenu && moi.tenu.c !== v) finir(); moi.vise = v; if (moi.tenu) { const c = moi.tenu.c; if (moi.tenu.n === 2) c.tenir2?.(dt); else c.tenir?.(dt); }
}
