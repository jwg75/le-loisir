// Le poste espresso : moudre, tasser, verrouiller, extraire, goûter. Les chiffres viennent de simulation.js.
import { e, sauver } from './etat.js';
import * as S from './simulation.js';
import { theatre, objet, viser, cadrer, fumee, changerDecor } from './scene.js';
import { $, el, bouton, consigne } from './ui.js';
import { son, tenir } from './audio.js';
const MOULIN = [393, 648], TAPIS = [546, 886], GROUPE = [987, 572], LP = 330, HP = 102; // largeur et hauteur du porte-filtre
let img = {}; const pret = Promise.all(['porte', 'tamper', 'tasse', 'pichet'].map(async (n) => { img[n] = await objet(n); }));
export const images = img;

/** Barre d'instruments : mesures à gauche, geste en cours à droite. */
export function hud(mesures, actions) { const h = $('hud'); h.hidden = false; h.replaceChildren(el('dl', {}, mesures.map(([n, id]) => el('div', {}, el('dt', {}, n), el('dd', { id: 'm-' + id }, '')))), el('div.gestes', {}, actions)); }
export const mesure = (id, v) => { const n = $('m-' + id); if (n && n.textContent !== v) n.textContent = v; };
export const fermerHud = () => { $('hud').hidden = true; $('hud').replaceChildren(); };
/** Bouton à maintenir (pointeur ou clavier). */
export function maintenir(texte, debut, fin) {
  const b = bouton(texte, () => {}, 'plein'); let on = false; const a = (ev) => { ev.preventDefault(); if (!on && !b.disabled) { on = true; b.classList.add('tenu'); try { b.setPointerCapture?.(ev.pointerId); } catch { /* clavier */ } debut(); } }, z = () => { if (on) { on = false; b.classList.remove('tenu'); fin(); } };
  b.onpointerdown = a; b.onpointerup = b.onpointercancel = b.onlostpointercapture = z; b.onkeydown = (ev) => { if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) a(ev); }; b.onkeyup = b.onblur = z; b.oncontextmenu = (ev) => ev.preventDefault(); return b;
}
const melange = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = (c) => `rgb(${c})`;
const teinte = (k) => rgb(k < 0.5 ? melange([52, 26, 14], [142, 82, 38], k * 2) : melange([142, 82, 38], [222, 178, 110], (k - 0.5) * 2)); // brun, tigré, blond

/** Un espresso complet. accel : vitesse du temps pendant l'extraction. Résout le bilan. */
export async function tirer({ accel = 1, aide = true } = {}) {
  await pret; if (theatre.nom !== 'poste') await changerDecor('poste');
  const s = { phase: 'moudre', dose: 0, tassage: 1, pf: [...MOULIN], but: [...MOULIN], moud: false, t: 0, masse: 0, T36: 28, coule: false, angle: 0, presse: 0, aiguille: 0, grains: [], glisse: null };
  cadrer(180, 60, 1240, 1080); let bruit = null; const etapes = {}; const passer = (p) => { s.phase = p; etapes[p]?.(); };
  return new Promise((ok) => {
    const vers = (b) => { s.but = [...b]; };
    const moudre = (on) => { if (s.phase !== 'moudre' || on === s.moud) return; s.moud = on; if (on) bruit = tenir('moulin'); else { bruit?.arreter(); if (s.dose >= 12) suivantTasser.disabled = false; } };
    let suivantTasser;
    etapes.moudre = () => {
      const collet = el('div.collet', {}, bouton('Plus fin', () => tourner(-1)), el('output', { id: 'collet' }, String(e.mouture)), bouton('Plus gros', () => tourner(1)));
      suivantTasser = bouton('Au tapis', () => passer('tasser')); suivantTasser.disabled = s.dose < 12;
      hud([['Dose', 'dose']], [collet, maintenir('Moudre (maintenir)', () => moudre(true), () => moudre(false)), suivantTasser]);
      if (aide) consigne('Règle la mouture, puis maintiens « Moudre » jusqu’à 18 grammes.');
    };
    const tourner = (d) => { e.mouture = S.borne(e.mouture + d, 1, 24); $('collet').textContent = e.mouture; son('clac', 0.35); s.coup = 1; };
    etapes.tasser = () => {
      vers(TAPIS); cadrer(200, 420, 1000, 1080); son('clac', 0.6);
      hud([['Dose', 'dose']], [bouton('Tasser', () => tasser(), 'plein')]); if (aide) consigne('Tasse quand le tasseur est bien droit. Un tassage croche, l’eau trouve le raccourci.');
    };
    const tasser = () => { if (s.presse || s.phase !== 'tasser') return; s.tassage = S.arrondi(1 - Math.min(1, Math.abs(s.angle) / 0.3), 2); s.presse = 0.001; son('clac', 0.5); setTimeout(() => passer('verrouiller'), 750); };
    etapes.verrouiller = () => { cadrer(200, 380, 1240, 1080); hud([['Dose', 'dose'], ['Tassage', 'tassage']], [bouton('Verrouiller dans le groupe', () => poser(), 'plein')]); mesure('tassage', s.tassage > 0.8 ? 'bien droit' : s.tassage > 0.55 ? 'un peu croche' : 'croche'); if (aide) consigne('Glisse le porte-filtre jusqu’au groupe de gauche, ou utilise le bouton.'); };
    const poser = () => { vers(GROUPE); son('clac'); setTimeout(() => passer('extraire'), 520); };
    etapes.extraire = () => {
      s.T36 = S.dureePour36({ mouture: e.mouture, ideale: e.ideale, dose: s.dose, tassage: s.tassage }); viser(1010, 640, 2.05);
      const b = bouton('Lancer', () => { if (!s.coule) { s.coule = true; bruit = tenir('pompe'); b.textContent = 'Couper'; if (aide) consigne('Vise 36 grammes en tasse. Regarde la couleur : tigré, puis blond. Coupe à temps.'); } else if (s.t > 1.5) couper(); }, 'plein');
      hud([['Dose', 'dose'], ['Temps', 'temps'], ['En tasse', 'masse']], [b]); if (aide) consigne('Place-toi, respire, lance l’extraction.');
    };
    const couper = () => { if (s.phase !== 'extraire' || !s.coule) return; s.coule = false; bruit?.arreter(); s.phase = 'fini'; e.stock.espresso = S.arrondi(Math.max(0, e.stock.espresso - s.dose / 1000), 3); sauver(); consigne('');
      setTimeout(() => ok({ ...S.bilanEspresso({ dose: s.dose, tassage: s.tassage, T36: s.T36, temps: s.t, masse: s.masse }), mouture: e.mouture }), 900); };
    const boite = ([x, y], px, py) => px > x - 90 && px < x + 300 && py > y - 60 && py < y + 130;
    theatre.jeu = {
      pointeur(type, x, y) {
        if (s.phase === 'moudre') { if (type === 'down' && x > 260 && x < 580 && y > 60 && y < 860) moudre(true); if (type === 'up') moudre(false); }
        else if (s.phase === 'tasser' && type === 'down' && Math.abs(x - TAPIS[0]) < 200 && y > 500) tasser();
        else if (s.phase === 'verrouiller') { if (type === 'down' && boite(s.pf, x, y)) s.glisse = [x - s.pf[0], y - s.pf[1]]; if (type === 'move' && s.glisse) { s.pf = [x - s.glisse[0], y - s.glisse[1]]; s.but = [...s.pf]; } if (type === 'up' && s.glisse) { s.glisse = null; if (Math.hypot(s.pf[0] - GROUPE[0], s.pf[1] - GROUPE[1]) < 170) poser(); else vers(TAPIS); } }
      },
      dessiner(c, t, dt) {
        if (s.moud) { s.dose = Math.min(24, s.dose + dt * 3.6); for (let i = 0; i < 3; i++) s.grains.push({ x: 390 + (Math.random() - 0.5) * 20, y: 612, v: 60 + Math.random() * 60, dx: (Math.random() - 0.5) * 22 }); }
        mesure('dose', S.fr(s.dose) + ' g');
        s.grains = s.grains.filter((g) => { g.v += 700 * dt; g.y += g.v * dt; g.x += g.dx * dt; return g.y < s.pf[1] + 6; }); c.fillStyle = '#4a2c1a'; for (const g of s.grains) c.fillRect(g.x, g.y, 4, 4);
        if (!s.glisse) for (const i of [0, 1]) s.pf[i] += (s.but[i] - s.pf[i]) * (1 - Math.exp(-dt * 11));
        const [x, y] = s.pf, gx = x - LP * 0.18, dessus = s.phase === 'moudre' && s.moud ? Math.sin(t * 90) * 1.2 : 0;
        // la tasse attend sur la grille
        if (['verrouiller', 'extraire', 'fini'].includes(s.phase)) tasseSous(c, s, t);
        if (s.dose > 0.5 && !['extraire', 'fini'].includes(s.phase)) { const k = Math.min(1, s.dose / 18), mont = s.presse ? 0 : k * 20; c.fillStyle = '#4b2d1b'; c.beginPath(); c.ellipse(x, y + 8, 48, 9 + mont * 0.3, 0, 0, 7); c.fill(); if (mont) { c.beginPath(); c.moveTo(x - 46, y + 8); c.quadraticCurveTo(x, y + 4 - mont * 2, x + 46, y + 8); c.fill(); } }
        if (img.porte) c.drawImage(img.porte, gx, y + dessus, LP, HP);
        if (s.phase === 'tasser' || (s.phase === 'verrouiller' && s.presse && s.presse < 1.2)) {
          if (!s.presse) s.angle = Math.sin(t * 2.1) * 0.3 + Math.sin(t * 3.7) * 0.07; else s.presse += dt * 2; const bas = y + (s.presse ? 8 + Math.min(1, s.presse * 4) * 8 - Math.max(0, s.presse - 0.9) * 420 : -26);
          c.save(); c.translate(x, bas); c.rotate(s.angle); c.drawImage(img.tamper, -62, -230, 124, 230); c.restore();
          if (!s.presse) { c.save(); c.strokeStyle = Math.abs(s.angle) < 0.06 ? '#f7f8f6' : 'rgba(247,248,246,.4)'; c.lineWidth = 3; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(x, bas - 262); c.lineTo(x, bas - 320); c.stroke(); c.restore(); }
        }
        if (s.coule) { s.t += dt * accel; s.masse = S.masseEnTasse(s.t, s.T36); mesure('temps', S.fr(s.t) + ' s'); mesure('masse', S.fr(s.masse) + ' g'); bruit?.doser(s.masse > 0 ? 1 : 0.7, 1.12 - Math.min(0.2, s.t / 200)); if (s.t > 75 || s.masse > 70) couper(); }
        // l'aiguille du manomètre
        const bars = s.coule ? Math.min(9, s.t * 3) : 0; s.aiguille += (bars - s.aiguille) * (1 - Math.exp(-dt * 6)); const a = 2.45 + (s.aiguille / 16) * 4.3; c.save(); c.translate(1168, 450); c.fillStyle = '#efe6d2'; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); c.strokeStyle = '#1c1a1a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-Math.cos(a) * 7, -Math.sin(a) * 7); c.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); c.stroke(); c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fillStyle = '#1c1a1a'; c.fill(); c.restore();
        if (s.phase === 'moudre' || s.phase === 'tasser') { c.save(); c.fillStyle = '#141b2c'; c.beginPath(); c.roundRect(330, 745, 128, 46, 8); c.fill(); c.fillStyle = Math.abs(s.dose - 18) <= 0.4 ? '#9fe0b4' : '#f7f8f6'; c.font = '700 27px "Schibsted Grotesk", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.fr(s.dose) + ' g', 394, 769); c.restore(); }
      },
      _debug: s,
    };
    passer('moudre');
  });
}
/** La tasse sous les becs : filets, liquide qui monte, crema. */
function tasseSous(c, s, t) {
  const cx0 = 987, w = 104, h = 78, x = cx0 - w * 0.415, y = 757 - h, ex = x + w * 0.415, ey = y + h * 0.228, rx = w * 0.385, ry = h * 0.2, f = Math.min(1, s.masse / 42), k = Math.min(1, s.masse / 40);
  c.save(); c.fillStyle = '#20242c'; c.beginPath(); c.roundRect(918, 756, 140, 14, 4); c.fill(); c.drawImage(img.tasse, x, y, w, h);
  if (s.masse > 0.3) { c.save(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.clip(); const ny = ey + (1 - f) * ry * 1.5; const g = c.createRadialGradient(ex, ny, 2, ex, ny, rx); g.addColorStop(0, teinte(0.35 + k * 0.5)); g.addColorStop(0.75, teinte(0.3 + k * 0.3)); g.addColorStop(1, '#4a2614'); c.fillStyle = g; c.beginPath(); c.ellipse(ex, ny, rx * (0.72 + 0.26 * f), ry * (0.75 + 0.22 * f), 0, 0, 7); c.fill(); c.restore(); fumee(ex, ey - 4, t, 0.9, 10); }
  if (s.coule && s.masse > 0) {
    const debit = 36 / s.T36, epais = Math.min(5.5, 1.1 + debit * 1.5), fuite = s.tassage < 0.55, y0 = 660, y1 = ey + 4;
    for (const d of [-1, 1]) { const x0 = cx0 + d * 15 + 1; if (s.masse < 1.6 || debit < 0.62) { const q = (t * (2 + debit * 2) + (d > 0 ? 0.5 : 0)) % 1; c.fillStyle = teinte(k * 0.8); c.beginPath(); c.ellipse(x0 - d * 6 * q, y0 + (y1 - y0) * q * q, 2.6, 4.2, 0, 0, 7); c.fill(); if (debit >= 0.4 && s.masse > 3) { c.globalAlpha = 0.85; } else continue; }
      const gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, teinte(k)); gr.addColorStop(1, teinte(Math.max(0, k - 0.18))); c.strokeStyle = gr; c.lineCap = 'round'; c.lineWidth = epais * (1 + 0.12 * Math.sin(t * 23 + d)); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 - d * 2, (y0 + y1) / 2, x0 - d * 9 + Math.sin(t * 7) * 0.8, y1); c.stroke(); c.globalAlpha = 1; }
    if (fuite && Math.sin(t * 11) > 0.3) { c.fillStyle = teinte(0.9); for (let i = 0; i < 4; i++) c.fillRect(cx0 + (Math.sin(t * 40 + i * 9) * 46), 672 + ((t * 130 + i * 23) % 70), 2, 6); }
  }
  c.restore();
}
