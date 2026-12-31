// Le lait : choisir, étirer, enrouler, puis verser. Le motif obéit au « marbrage » : chaque goutte repousse toutes les autres, comme dans une vraie tasse.
import { e, sauver } from './etat.js';
import * as S from './simulation.js';
import { theatre, viser, cadrer, fumee, changerDecor, L, H } from './scene.js';
import { el, bouton, consigne } from './ui.js';
import { images, hud, mesure, maintenir } from './poste.js';
import { tenir, son } from './audio.js';

export function choisirLait(texte = 'Ouvre le frigo. Quel lait?') {
  consigne(texte); return new Promise((ok) => hud([], Object.entries(S.LAITS).map(([id, l]) => bouton(`${l.nom[0].toUpperCase() + l.nom.slice(1)}`, () => { son('tasse', 0.4); consigne(''); ok(id); }, e.stock[id] < 1 ? 'epuise' : 'plein'))));
}
const BUSE = [1664, 714], PL = 230, PH = 219;
export async function etuver(type, { aide = true } = {}) {
  if (theatre.nom !== 'poste') await changerDecor('poste');
  cadrer(1130, 330, 1900, 960); let l = S.laitNeuf(type), haut = 0.05, vu = 0.05, on = false, prise = null, bruit = null, tour = 0; e.stock[type] = S.arrondi(Math.max(0, e.stock[type] - 0.25), 2);
  return new Promise((ok) => {
    const jauge = el('input', { type: 'range', id: 'hauteur', min: 0, max: 100, value: 5, 'aria-label': 'Profondeur de la buse', oninput: (ev) => { haut = ev.target.value / 100; } });
    const vapeur = bouton('Ouvrir la vapeur', () => { on = !on; vapeur.textContent = on ? 'Fermer la vapeur' : 'Ouvrir la vapeur'; if (on) bruit = tenir('vapeur', 0.6); else { bruit?.arreter(); bruit = null; if (l.temp > 25) fini(); } }, 'plein');
    hud([['Température', 'temp'], ['La main te dit', 'main']], [el('label.jauge', {}, 'Buse : surface', jauge, 'fond'), vapeur]);
    if (aide) consigne('Buse juste sous la surface : ça chuinte, le lait s’étire. Vers 38°, plonge pour l’enrouler. Ferme avant que ça brûle.');
    const fini = () => { consigne(''); theatre.jeu.pointeur = null; sauver(); setTimeout(() => ok(S.bilanLait(l)), 700); };
    theatre.jeu = {
      pointeur(t, x, y) { if (t === 'down' && x > 1480 && x < 1860 && y > 560) prise = [y, haut]; if (t === 'move' && prise) { haut = S.borne(prise[1] + (prise[0] - y) / 120, 0, 1); jauge.value = haut * 100; } if (t === 'up') prise = null; },
      dessiner(c, t, dt) {
        vu += (haut - vu) * (1 - Math.exp(-dt * 9));
        if (on) { l = S.etuver(l, vu, dt); tour += dt * (vu > 0.36 ? 7 : 2.5); const crie = vu < 0.12; bruit?.doser(crie ? 1.5 : vu <= 0.36 ? 1 : 0.55, crie ? 1.35 : 1.05 - Math.min(0.25, l.temp / 300)); }
        mesure('temp', Math.round(l.temp) + ' °C'); mesure('main', l.temp < 30 ? 'encore frais' : l.temp < 40 ? 'tiède : plonge' : l.temp < 52 ? 'chaud' : l.temp < S.LAITS[type].max - 3 ? 'à peine tenable : ferme!' : 'ça brûle');
        const px = BUSE[0] - PL * 0.4, py = BUSE[1] - 18 - vu * 46 + (on ? Math.sin(t * 60) * 0.5 : 0);
        c.save(); c.fillStyle = 'rgba(30,24,20,.2)'; c.beginPath(); c.ellipse(BUSE[0] + 10, py + PH + 8, 105, 14, 0, 0, 7); c.fill(); c.drawImage(images.pichet, px, py, PL, PH); c.restore();
        if (on) fumee(BUSE[0], py + 14, t, 0.6 + l.temp / 70, 24);
        // la loupe : la surface vue d'en haut
        const lx = 1330, ly = 640, r = 158; c.save(); c.beginPath(); c.arc(lx, ly, r + 12, 0, 7); c.fillStyle = '#aeb4b8'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#1b1a1c'; c.stroke(); c.beginPath(); c.arc(lx, ly, r, 0, 7); c.clip();
        const g = c.createRadialGradient(lx - 50, ly - 60, 10, lx, ly, r); g.addColorStop(0, '#fffdf7'); g.addColorStop(1, type === 'avoine' ? '#e9dcc3' : '#efe8da'); c.fillStyle = g; c.fillRect(lx - r, ly - r, r * 2, r * 2);
        if (on || tour) { c.strokeStyle = 'rgba(150,125,95,.28)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { c.beginPath(); for (let q = 0; q < 34; q++) { const a = tour + i * 1.26 + q * 0.13, d = r * (0.97 - q * 0.026) * (vu > 0.36 ? 1 : 0.8); c[q ? 'lineTo' : 'moveTo'](lx + Math.cos(a) * d, ly + Math.sin(a) * d); } c.stroke(); } }
        const n = Math.round(l.bulles * 60 + (on && vu <= 0.36 ? 22 : 0) * (1 - l.bulles * 0.5)); for (let i = 0; i < n; i++) { const a = i * 2.4 + tour * (0.7 + (i % 5) * 0.06), d = r * Math.sqrt((i * 0.618) % 1) * 0.96, q = 2.5 + ((i * 7) % 9) * (0.35 + l.bulles * 1.5); c.beginPath(); c.arc(lx + Math.cos(a) * d, ly + Math.sin(a) * d, q, 0, 7); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); c.strokeStyle = 'rgba(120,98,72,.45)'; c.lineWidth = 1.4; c.stroke(); }
        c.globalAlpha = Math.min(0.55, l.air / 45) * (1 - l.bulles); const br = c.createLinearGradient(lx - r, ly - r, lx + r, ly + r); br.addColorStop(0.25, 'rgba(255,255,255,0)'); br.addColorStop(0.42, '#fff'); br.addColorStop(0.55, 'rgba(255,255,255,0)'); c.fillStyle = br; c.fillRect(lx - r, ly - r, r * 2, r * 2); c.restore();
      }, _debug: { get l() { return l; }, set haut(v) { haut = v; jauge.value = v * 100; }, vapeur },
    };
  });
}

// ————— Verser —————
// Le comptoir de terrazzo vu d'en haut, peint une seule fois.
let comptoir = null;
function peindreComptoir() {
  if (comptoir) return comptoir; comptoir = document.createElement('canvas'); comptoir.width = L; comptoir.height = H; const c = comptoir.getContext('2d'), rnd = S.hasard('terrazzo');
  const g = c.createLinearGradient(0, 0, L, H); g.addColorStop(0, '#f0e4cb'); g.addColorStop(0.55, '#e0d0b2'); g.addColorStop(1, '#b9a688'); c.fillStyle = g; c.fillRect(0, 0, L, H);
  for (let i = 0; i < 26; i++) { c.globalAlpha = 0.07; c.fillStyle = i % 2 ? '#fff8e6' : '#8d7456'; c.beginPath(); c.ellipse(rnd() * L, rnd() * H, 120 + rnd() * 300, 50 + rnd() * 130, rnd() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 520; i++) { const x = rnd() * L, y = rnd() * H, r = 3 + rnd() ** 3 * 26, n = 5 + Math.floor(rnd() * 3), a0 = rnd() * 6; c.globalAlpha = 0.55 + rnd() * 0.35; c.fillStyle = ['#c98f56', '#a9704a', '#8c8375', '#fbf3e2', '#b8a68c', '#6f6455'][Math.floor(rnd() * 6)]; c.beginPath(); for (let k = 0; k < n; k++) { const q = r * (0.65 + rnd() * 0.5), a = a0 + (k / n) * 6.283; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8); } c.closePath(); c.fill(); if (r > 11) { c.globalAlpha = 0.35; c.strokeStyle = '#3a2d22'; c.lineWidth = 1.2; c.stroke(); } }
  c.globalAlpha = 1; return comptoir;
}
const R = 268, CX = 960, CY = 510, PTS = 72;
export async function verser(lait, { aide = true, accel = 1 } = {}) {
  if (theatre.nom !== 'poste') await changerDecor('poste');
  viser(L / 2, H / 2, 1); cadrer(520, 60, 1400, 960);
  const formes = [], pos = { x: CX, y: CY + 60 }; let on = false, rempli = 0.32, minut = 0, pair = 0, phase = 'fond', bord = null, trait = null, image = null;
  const epais = lait.air > 30, mince = lait.air < 11;
  const goutte = (x, y, r, couleur) => { for (const f of formes) for (const p of f.p) { const dx = p[0] - x, dy = p[1] - y, k = Math.sqrt(1 + (r * r) / Math.max(1, dx * dx + dy * dy)); p[0] = x + dx * k; p[1] = y + dy * k; } const irr = epais ? 0.18 : 0.015; formes.push({ couleur, p: Array.from({ length: PTS }, (_, i) => { const a = (i / PTS) * Math.PI * 2, q = r * (1 + Math.sin(i * 5.3) * irr); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }) }); };
  const tirer = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0); if (d < 2) return; const mx = (x1 - x0) / d, my = (y1 - y0) / d; for (const f of formes) for (const p of f.p) { const n = Math.abs((p[0] - x1) * my - (p[1] - y1) * mx), k = d * 0.85 * Math.exp(-n / 11) * Math.exp(-Math.hypot(p[0] - x1, p[1] - y1) / 90); p[0] += mx * k; p[1] += my * k; } };
  return new Promise((ok) => {
    const servir = bouton('Servir', () => fini(), 'plein'); servir.disabled = true;
    const tenu = maintenir('Verser (maintenir)', () => { on = true; }, () => { on = false; });
    hud([['Tasse', 'tasse']], [tenu, servir]); if (aide) consigne('Verse de haut pour commencer : le lait plonge sous la crema.');
    const fini = () => { consigne(''); theatre.jeu.pointeur = null; const m = document.createElement('canvas'); m.width = m.height = 150; const c = m.getContext('2d'); c.translate(75, 75); c.scale(75 / (R + 14), 75 / (R + 14)); c.translate(-CX, -CY); tasse(c, 0);
      let blanc = 0, sym = 0, n = 0; try { const d = c.getImageData(0, 0, 150, 150).data, est = (x, y) => d[(y * 150 + x) * 4 + 2] > 165; for (let y = 12; y < 138; y += 2) for (let x = 12; x < 75; x += 2) { if (Math.hypot(x - 75, y - 75) > 62) continue; const a = est(x, y), b = est(149 - x, y); n++; blanc += (a + b) / 2; if (a || b) sym += a && b ? 1 : 0; } } catch { /* sans lecture, note neutre */ }
      const part = blanc / Math.max(1, n), accordance = sym / Math.max(1, blanc * 1.3); image = m.toDataURL('image/jpeg', 0.72); e.photos.push({ j: e.jour, image }); e.photos = e.photos.slice(-12); sauver();
      const motif = part < 0.06 ? 'aucun' : accordance > 0.72 && part < 0.75 ? 'net' : part > 0.75 ? 'nuage' : 'libre'; ok({ motif, couverture: S.arrondi(part, 2), symetrie: S.arrondi(Math.min(1, accordance), 2), image }); };
    function tasse(c, t) {
      c.save(); c.fillStyle = 'rgba(40,30,22,.25)'; c.beginPath(); c.ellipse(CX + 26, CY + 34, R + 34, R + 30, 0, 0, 7); c.fill();
      c.fillStyle = '#e9e0cc'; c.strokeStyle = '#231d1b'; c.lineWidth = 6; c.beginPath(); c.roundRect(CX + R - 20, CY - 38, 122, 76, 34); c.fill(); c.stroke();
      const g = c.createLinearGradient(CX - R, CY - R, CX + R, CY + R); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#d9ccb2'); c.fillStyle = g; c.beginPath(); c.arc(CX, CY, R + 24, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(110,80,50,.35)'; for (let i = 0; i < 46; i++) { const a = i * 2.39; c.fillRect(CX + Math.cos(a) * (R + 13 + (i % 3) * 3), CY + Math.sin(a) * (R + 13 + (i % 3) * 3), 2.4, 2.4); }
      const rr = R * (0.72 + 0.28 * Math.min(1, rempli)); c.beginPath(); c.arc(CX, CY, R, 0, 7); c.fillStyle = '#cfc1a5'; c.fill(); c.beginPath(); c.arc(CX, CY, rr, 0, 7); c.clip();
      const b = c.createRadialGradient(CX - 60, CY - 70, 20, CX, CY, rr); const cl = Math.min(1, rempli); b.addColorStop(0, `rgb(${150 + cl * 28},${88 + cl * 28},${44 + cl * 22})`); b.addColorStop(1, '#7a431f'); c.fillStyle = b; c.fillRect(CX - R, CY - R, R * 2, R * 2);
      for (const f of formes) { c.beginPath(); f.p.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.globalAlpha = mince ? 0.4 : 1; c.fillStyle = f.couleur; c.fill(); } c.globalAlpha = 1;
      if (epais) { c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 90; i++) { const a = i * 2.4, d = rr * Math.sqrt((i * 0.618) % 1); c.beginPath(); c.arc(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 2 + (i % 4), 0, 7); c.fill(); } }
      const br = c.createLinearGradient(CX - R, CY - R, CX + R * 0.4, CY + R * 0.4); br.addColorStop(0.2, 'rgba(255,255,255,.0)'); br.addColorStop(0.32, 'rgba(255,255,255,.16)'); br.addColorStop(0.44, 'rgba(255,255,255,0)'); c.fillStyle = br; c.fillRect(CX - R, CY - R, R * 2, R * 2); c.restore();
    }
    theatre.jeu = {
      pointeur(t, x, y) {
        const dans = Math.hypot(x - CX, y - CY) < R - 6; if (phase !== 'trait') { if (dans) { pos.x = x; pos.y = y; } if (t === 'down' && dans) on = true; if (t === 'up') on = false; }
        else { if (t === 'down') trait = [x, y]; if (t === 'move' && trait) { tirer(trait[0], trait[1], x, y); trait = [x, y]; } if (t === 'up') trait = null; }
      },
      dessiner(c, t, dt) {
        c.drawImage(peindreComptoir(), 0, 0);
        if (on && phase !== 'trait') {
          rempli = Math.min(1, rempli + dt * 0.085 * accel); minut += dt * accel;
          if (phase === 'fond' && rempli > 0.56) { phase = 'dessin'; if (aide) consigne('Approche le bec : maintenant, ça dessine. Bouge doucement de gauche à droite, puis recule.'); }
          if (phase === 'dessin' && minut > 0.085) { minut = 0; pair++; goutte(pos.x, pos.y, pair % 4 === 3 ? 13 : epais ? 34 : 27, pair % 4 === 3 ? '#8d5228' : '#fbf6ea'); }
          if (phase === 'fond' && minut > 0.3) { minut = 0; goutte(pos.x, pos.y, 10, 'rgba(214,160,104,.5)'); }
          if (rempli >= 1) { phase = 'trait'; on = false; tenu.disabled = true; servir.disabled = false; son('tasse', 0.6); if (aide) consigne('Dernier geste : un trait fin au travers du motif. Ou sers ça comme ça, c’est beau aussi.'); }
        }
        mesure('tasse', Math.round(rempli * 100) + ' %'); tasse(c, t);
        if (on) { c.save(); c.strokeStyle = '#fffaf0'; c.lineCap = 'round'; c.lineWidth = phase === 'fond' ? 9 : 16; c.beginPath(); c.moveTo(pos.x + 60, pos.y - (phase === 'fond' ? 250 : 130)); c.quadraticCurveTo(pos.x + 8, pos.y - 90, pos.x, pos.y); c.stroke(); c.restore(); }
        if (images.pichet && phase !== 'trait') { const dy = on ? (phase === 'fond' ? 330 : 200) : 390; bord ??= dy; bord += (dy - bord) * 0.1; c.save(); c.translate(pos.x + 78, pos.y - bord); c.rotate(on ? -0.55 : -0.12); c.drawImage(images.pichet, -30, -20, 300, 286); c.restore(); }
      }, _debug: { pos, get phase() { return phase; }, get formes() { return formes.length; } },
    };
  });
}
