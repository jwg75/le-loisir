// Le théâtre : ce que voient tes yeux. Un canevas, des lieux filmés ou photographiés en 1920 × 1080, un regard qui bouge.
// Une personne n'est jamais une découpe posée sur un décor : chaque rencontre a son plan complet, filmé en boucle (écoute / parole).
import { PERSONNAGES } from '../content/personnages.js';
import { PLANS, FILMS, VISAGES } from '../content/plans.js';
import { etatVoix } from './voix.js';
export const L = 1920, H = 1080;
const cv = document.getElementById('scene'), cx = cv.getContext('2d'), boite = document.getElementById('points');
const calme = matchMedia('(prefers-reduced-motion: reduce)');

// ————— Images et films —————
const images = new Map();
export function image(src) {
  if (!images.has(src)) images.set(src, new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { console.warn('image', src); ok(null); }; i.src = src; }));
  return images.get(src);
}
export const decor = (n) => image(`assets/scenes/${n}.webp`), objet = (n) => image(`assets/objets/${n}.webp`);
const films = new Map();
/** Un film court, muet. Se résout avec la vidéo prête, ou null (navigateur sans décodeur, fichier absent). */
export function film(nom, boucle = false) {
  if (!FILMS.has(nom)) return Promise.resolve(null);
  if (!films.has(nom)) films.set(nom, new Promise((ok) => {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.loop = boucle; const garde = setTimeout(() => ok(null), 15000);
    v.onloadeddata = () => { clearTimeout(garde); ok(v); }; v.onerror = () => { clearTimeout(garde); ok(null); }; v.src = `assets/films/${nom}.mp4`; v.load();
  }));
  return films.get(nom);
}
const jouer = (v) => v?.play().catch(() => {});
const prete = (v) => v && v.readyState >= 2;
/** Dessine une image ou une vidéo plein cadre dans l'espace 1920 × 1080. */
export function pleinCadre(c, m) { const mw = m.videoWidth || m.width, mh = m.videoHeight || m.height, s = Math.max(L / mw, H / mh); c.drawImage(m, (L - mw * s) / 2, (H - mh * s) / 2, mw * s, mh * s); }

// ————— État —————
export const theatre = { nom: null, img: null, avant: null, fondu: 1, acteurs: new Map(), plan: null, ancien: null, neige: 0, pluie: 0, jeu: null, tasses: [], points: [], vitesse: 1, film: null, noir: 0 };
const cam = { x: L / 2, y: H / 2, z: 1.02 }, but = { x: L / 2, y: H / 2, z: 1.02 }; let w = 1, h = 1, dpr = 1, souris = { x: 0, y: 0 }, regard = { x: 0, y: 0 }, tire = null, voile = 0, voileBut = 0, appel = 0;
const etroit = () => w / h < 1.2;
export function viser(x = L / 2, y = H / 2, z = 1.02) { Object.assign(but, { x, y, z }); }
export function cadrer(x0, y0, x1, y1) { const s0 = Math.max(w / L, h / H); viser((x0 + x1) / 2, (y0 + y1) / 2, Math.max(1, Math.min(w / (x1 - x0), h / (y1 - y0)) / s0)); }
const echelle = () => Math.max(w / L, h / H) * cam.z;
function origine() { const s = echelle(), x = Math.min(Math.max(cam.x + regard.x, w / 2 / s), L - w / 2 / s), y = Math.min(Math.max(cam.y + regard.y, h / 2 / s), H - h / 2 / s); return [w / 2 - x * s, h / 2 - y * s, s]; }
export const versEcran = (x, y) => { const [ox, oy, s] = origine(); return [ox + x * s, oy + y * s]; };
export const versDecor = (px, py) => { const [ox, oy, s] = origine(); return [(px - ox) / s, (py - oy) / s]; };
export const attendre = (ms) => new Promise((r) => setTimeout(r, calme.matches ? ms / 4 : ms));

/** Marcher vers un autre endroit : le regard avance, un battement d'ombre, puis on y est. */
export async function changerDecor(nom, { neige = 0, pluie = 0, marche = true } = {}) {
  const tour = ++appel, change = theatre.nom && theatre.nom !== nom, chargement = decor(nom); poserPoints([]);
  if (change && marche && !calme.matches) { viser(cam.x, H * 0.54, 1.16); voileBut = 1; await Promise.all([chargement, attendre(300)]); }
  const img = await chargement; if (tour !== appel) return;
  Object.assign(theatre, { nom, img, neige, pluie, jeu: null, plan: null, ancien: null, film: null }); theatre.acteurs.clear();
  Object.assign(cam, { x: L / 2, y: H / 2, z: calme.matches ? 1.02 : 1.09 }); viser(); voileBut = 0;
  if (!calme.matches) film(nom, true).then((v) => { if (theatre.nom === nom && v) { theatre.film = v; jouer(v); } });
}
/** Le plan le plus juste pour cette personne à cet endroit. */
function planDe(id) { const n = theatre.nom || '', liste = [`${n}_${id}`, ...(n.startsWith('bar') ? [`bar_jour_${id}`, `bar_aube_${id}`] : [])]; return liste.find((x) => PLANS.has(x)) || [...PLANS].find((x) => x.endsWith('_' + id)) || null; }
async function montrer(id) {
  const nom = planDe(id); if (!nom || theatre.plan?.nom === nom) return; const ici = theatre.nom, img = await image(`assets/plans/${nom}.webp`); if (!img || theatre.nom !== ici || !theatre.acteurs.has(id)) return;
  const plan = { id, nom, img, p: calme.matches ? 1 : 0, ecoute: null, parole: null, cur: null, prec: null, k: 1 }; theatre.ancien = theatre.plan; theatre.plan = plan; cadrerVisage();
  if (!calme.matches) { film(nom + '_ecoute').then((v) => { plan.ecoute = v; }); film(nom + '_parle').then((v) => { plan.parole = v; }); }
}
function cadrerVisage() { const p = theatre.plan; if (!p) return; const [x, y] = VISAGES[p.nom] || [960, 330]; viser(etroit() ? x : L / 2, etroit() ? H / 2 : y + 200, etroit() ? 1.02 : 1.03); }
export async function entrer(id, { par: mode = 'fondu' } = {}) { theatre.acteurs.set(id, { id }); if (mode === 'porte') await attendre(900); await montrer(id); await attendre(350); }
export async function sortir(id, vite = false) { if (!theatre.acteurs.delete(id)) return; if (theatre.plan?.id === id) { theatre.ancien = theatre.plan; theatre.ancien.sort = 1; theatre.plan = null; viser(); } if (!vite) await attendre(450); }
export function regarder(id) { if (theatre.acteurs.has(id)) montrer(id); }

// ————— Points d'intérêt : on regarde autour avec la souris, ou en glissant le doigt —————
export function poserPoints(liste, surClic) {
  theatre.points = liste; boite.replaceChildren(...liste.map((p) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'point' + (p.fort ? ' fort' : '') + (p.vu ? ' vu' : ''); b.innerHTML = '<i></i><span></span>'; b.lastChild.textContent = p.nom; b.onclick = () => { if (b.classList.contains('loin')) viser(p.x, H / 2, 1.02); else surClic(p, b); }; /* hors champ : on tourne d'abord la tête */ b.onfocus = () => { if (etroit()) viser(p.x, H / 2, 1.02); }; p.el = b; return b; }));
}
function mesurer() { dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth || 1; h = cv.clientHeight || 1; cv.width = w * dpr; cv.height = h * dpr; if (theatre.plan) cadrerVisage(); }
const oeil = new ResizeObserver(mesurer); oeil.observe(cv); mesurer();
addEventListener('pointermove', (ev) => { if (ev.pointerType === 'mouse') souris = { x: ev.clientX / innerWidth - 0.5, y: ev.clientY / innerHeight - 0.5 }; });
for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) cv.addEventListener(t, (ev) => {
  const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top, type = t === 'pointercancel' ? 'up' : t.slice(7);
  if (type === 'down') { try { cv.setPointerCapture(ev.pointerId); } catch { /* pointeur simulé */ } }
  if (theatre.jeu?.pointeur) { const [x, y] = versDecor(px, py); theatre.jeu.pointeur(type, x, y); return; }
  if (theatre.plan || theatre.jeu) return;
  if (type === 'down') tire = [px, but.x]; else if (type === 'up') tire = null; else if (tire) { const s = echelle(), m = w / 2 / s; but.x = Math.min(L - m, Math.max(m, tire[1] - (px - tire[0]) / s)); }
});

// ————— Rendu —————
const flocons = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() ** 2, p: Math.random() * 7 }));
const flocon = document.createElement('canvas'); flocon.width = flocon.height = 32; { const c = flocon.getContext('2d'), g = c.createRadialGradient(16, 16, 1, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.4, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
function precipiter(t) { // seulement dehors, quand aucun film ne montre déjà le temps qu'il fait
  const pluie = theatre.pluie > 0; cx.save(); cx.fillStyle = '#fff'; cx.strokeStyle = 'rgba(225,232,240,.28)'; cx.lineWidth = 1;
  for (const f of flocons) { const y = ((f.y + t * (pluie ? 1.4 : 0.05 + 0.07 * f.z)) % 1) * H, x = ((f.x + (pluie ? 0 : Math.sin(t * 0.4 + f.p) * 0.02 + t * 0.01 * f.z)) % 1) * L; if (pluie) { cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - 3, y + 26 + 20 * f.z); cx.stroke(); } else { const r = 2.4 + 9 * f.z ** 2; cx.globalAlpha = 0.75 - 0.35 * f.z; cx.drawImage(flocon, x - r, y - r, r * 2, r * 2); } }
  cx.restore();
}
function dessinerPlan(p, a, dt) {
  const parle = etatVoix.pnj === p.id && (etatVoix.actif || Date.now() < etatVoix.jusqua), voulu = (parle ? p.parole || p.ecoute : p.ecoute) || null;
  if (prete(voulu) && p.cur !== voulu) { p.prec = p.cur; p.cur = voulu; p.k = p.prec ? 0 : 0.01; voulu.currentTime = 0; jouer(voulu); }
  if (p.cur?.ended) { p.cur.currentTime = 0; jouer(p.cur); }
  p.k = Math.min(1, p.k + dt / 0.28); cx.save(); cx.globalAlpha = a;
  const fond = prete(p.prec) ? p.prec : p.img; if (p.k < 1 || !prete(p.cur)) pleinCadre(cx, fond); if (prete(p.cur)) { cx.globalAlpha = a * p.k; pleinCadre(cx, p.cur); }
  if (p.k >= 1 && p.prec) { p.prec.pause(); p.prec = null; } cx.restore();
}
let avant = 0;
function rendre(ms) {
  requestAnimationFrame(rendre); const t = ms / 1000, dt = Math.min(0.05, t - avant || 0.016); avant = t;
  const k = 1 - Math.exp(-dt * (tire ? 18 : 3.4)); for (const c of ['x', 'y', 'z']) cam[c] += (but[c] - cam[c]) * k;
  // Le regard suit la souris quand on est libre de ses mouvements ; il respire à peine le reste du temps.
  const libre = !calme.matches && !theatre.jeu, amp = theatre.plan ? 10 : theatre.points.length ? 90 : 30, s0 = echelle(), jeux = Math.max(0, (L - w / s0) / 2);
  const bx = libre ? souris.x * 2 * Math.min(amp, jeux) + Math.sin(t * 0.7) * 2.4 + Math.sin(t * 1.9) * 0.9 : 0, by = libre ? souris.y * amp * 0.4 + Math.sin(t * 1.25) * 2.2 : 0; regard.x += (bx - regard.x) * 0.06; regard.y += (by - regard.y) * 0.06;
  voile += (voileBut - voile) * (1 - Math.exp(-dt * 11));
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#0d0c0b'; cx.fillRect(0, 0, cv.width, cv.height); if (!theatre.img) return;
  const [ox, oy, s] = origine(); cx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr); cx.globalAlpha = 1;
  const p = theatre.plan, v = theatre.ancien; if (p) p.p = Math.min(1, p.p + dt / 0.5);
  if (!p || p.p < 1 || v) { pleinCadre(cx, prete(theatre.film) ? theatre.film : theatre.img); if (theatre.nom === 'rue' || theatre.nom === 'terrasse') if ((theatre.neige || theatre.pluie) && !prete(theatre.film)) precipiter(t); }
  if (v) { if (!p) { v.sort -= dt / 0.45; if (v.sort > 0) dessinerPlan(v, v.sort, dt); else { v.cur?.pause(); theatre.ancien = null; } } else { if (p.p < 1) dessinerPlan(v, 1, dt); else { v.cur?.pause(); theatre.ancien = null; } } }
  if (p) dessinerPlan(p, p.p, dt);
  for (let n = 0; n < theatre.vitesse; n++) theatre.jeu?.dessiner?.(cx, t, dt); // vitesse > 1 : essais automatisés seulement
  if (voile > 0.01) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = voile; cx.fillStyle = '#0d0c0b'; cx.fillRect(0, 0, cv.width, cv.height); cx.globalAlpha = 1; }
  for (const q of theatre.points) if (q.el) { const [x, y] = versEcran(q.x, q.y), dedans = x > 24 && x < w - 24, demi = q.el.lastChild.offsetWidth / 2 + 8; q.el.style.transform = `translate(${Math.min(w - 20, Math.max(20, x))}px, ${Math.min(h - 40, Math.max(70, y))}px)`; q.el.classList.toggle('loin', !dedans); q.el.lastChild.style.marginLeft = `${Math.max(demi - x, 0) - Math.max(x + demi - w, 0)}px`; }
}
requestAnimationFrame(rendre);
/** Vapeur : les films la montrent déjà. */
export const fumee = () => {};
export const nomDe = (id) => PERSONNAGES[id]?.nom || id;
