// Le fil d'une journée : l'écran titre, l'entrevue, la leçon de Maude, la pancarte qu'on tourne, le quart, la fermeture. Et la boucle d'images.
import { e, charger, sauver, brancherNuage, jourVerrouille } from './etat.js';
import { brancherIA, bulletin, iaExiste } from './ia.js';
import { brancherVoix, brancherDictee } from './voix.js';
import { $, el, bouton, fermerBulle, consigne, panneau, fermerPanneau, soustitre, finSoustitre, annoncer, typo } from './ui.js';
import { reveiller, fond, son } from './audio.js';
import { hasard, meteoNormale, saison } from './simulation.js';
import * as W from './monde.js'; import * as P from './gens.js'; import * as J from './joueur.js'; import * as BAR from './bar.js'; import * as Q from './service.js'; import * as TEL from './telephone.js';
import { carnet, horaire, reglages } from './panneaux.js'; import { bilan } from './bilan.js';
import { CHAPITRE1 } from '../content/chapitre1.js'; import { LECON, APRES_TIR, FERMETURE } from '../content/quart.js';
const { T, scene, camera } = W, { moi } = J, { q } = Q, { bar } = BAR;
const delai = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms, undefined))]), attendre = (ms) => new Promise((r) => setTimeout(r, ms)), jusqua = (f) => new Promise((ok) => { const g = () => (f() ? ok() : setTimeout(g, 120)); g(); });
charger(); const ia = brancherIA(), nuage = brancherNuage(); brancherVoix(); brancherDictee();
let mode = 'titre', libre = false, passer = false, collegue = null, repere = null;

// ————— Décor, poste, pancarte —————
W.construire($('scene')); BAR.installer(); Q.installerService(); const taille = () => W.dimensionner(innerWidth, innerHeight); taille(); addEventListener('resize', taille);
const pancarte = new T.Group(); { const face = (t, fondC) => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = fondC; x.fillRect(0, 0, 512, 256); x.fillStyle = '#f4efe4'; x.font = '600 104px Literata, Georgia, serif'; x.textAlign = 'center'; x.fillText(t, 256, 164); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; return new T.Mesh(new T.PlaneGeometry(0.42, 0.21), new T.MeshStandardMaterial({ map: m, roughness: 0.6 })); }; const a = face('Ouvert', '#2f5a4b'), b = face('Fermé', '#7a2d22'); b.rotation.y = Math.PI; a.position.z = 0.004; b.position.z = -0.004; pancarte.add(a, b); pancarte.position.set(2.6, 1.55, -5.4); scene.add(pancarte); }
let tour = Math.PI; J.cible('pancarte', [0.6, 0.45, 0.3], [2.6, 1.55, -5.36], { portee: 2.6, nom: () => mode === 'avant' ? 'Tourner la pancarte : on ouvre' : mode === 'fermer' ? 'Tourner la pancarte : on ferme' : null, agir() { tour = mode === 'avant' ? 0 : Math.PI; son('clac', 0.6); mode = mode === 'avant' ? 'quart' : 'fini'; } });

// ————— Repère : montre où aller, jamais quoi répondre —————
const montrer = (id) => { repere = id && J.trouver(id)?.zone; }; const pt = new T.Vector3();
function dessinerRepere() { const n = $('repere'); if (!repere || !moi.libre || !repere.parent) { n.hidden = true; return; } repere.getWorldPosition(pt); const loin = pt.distanceTo(camera.position); pt.y += (repere.geometry.parameters.height || 0.2) / 2 + 0.07; pt.project(camera); const derriere = pt.z > 1; let x = pt.x, y = pt.y; if (derriere) { x = -x; y = -0.6; } const dehors = derriere || Math.abs(x) > 0.94 || Math.abs(y) > 0.86; if (dehors) { const k = Math.max(Math.abs(x) / 0.92, Math.abs(y) / 0.7, derriere ? 0.01 : 0); if (derriere) x = Math.sign(x || 1) * 0.92; else { x /= k; y /= k; } } n.hidden = false; n.className = dehors ? (x > 0 ? 'droite' : 'gauche') : ''; n.style.transform = `translate(${((x + 1) / 2) * innerWidth}px, ${((1 - y) / 2) * innerHeight}px)`; n.style.opacity = loin < 0.7 ? 0.4 : 1; }

// ————— Ce qu'on peut faire, écrit au centre de l'image —————
let memo = ''; const lettre = { KeyZ: 'Z', KeyX: 'X' };
function dessinerInvite() {
  const c = moi.libre ? moi.vise : null, n1 = c?.nom?.() || '', n2 = c?.nom2?.() || '', ex = c?.extras || [], k = [n1, n2, ex.length, moi.tactile, moi.objet?.type].join('|'); $('viseur').hidden = !moi.libre; $('viseur').classList.toggle('actif', !!n1);
  if (k !== memo) { memo = k; $('invite').hidden = !n1; $('invite').replaceChildren(...(n1 ? [el('p', {}, moi.tactile ? null : el('kbd', {}, 'E'), n1)] : []), ...(n2 ? [el('p', {}, moi.tactile ? null : el('kbd', {}, 'F'), n2)] : []), ...(ex.length ? [el('div.extras', {}, ex.map(([t, touche, f]) => bouton(moi.tactile ? t : `${lettre[touche]}  ${t}`, f)))] : [])); $('a1').hidden = !moi.tactile || !n1; $('a2').hidden = !n2 || !moi.tactile; }
  const j = moi.libre ? bar.jauge : null, z = $('jauge'); z.hidden = !j; if (!j) return; $('jauge-texte').textContent = typo(j.texte); z.className = j.type + (j.juste ? ' juste' : ''); $('jauge-v').style.cssText = j.type === 'niveau' ? `left:${50 + j.v * 48}%` : `width:${j.v * 100}%`; const r = JSON.stringify(j.reperes || []); if (z.dataset.r !== r) { z.dataset.r = r; $('jauge-r').replaceChildren(...(j.reperes || []).map(([x, t]) => el('span', { style: `left:${x * 100}%` }, t))); }
}
J.brancherBouton($('a1'), 1); J.brancherBouton($('a2'), 2);

// ————— Téléphone, carnet, pause —————
const interrompre = (f) => (q.occupe || !moi.libre ? null : Q.panneauLibre(f));
function telephone() { if (TEL.tel.ouvert) { TEL.fermer(); return; } if (!moi.libre) return; moi.libre = false; J.relacher(); J.liberer(); TEL.ouvrir(); }
TEL.tel.surFermeture = () => { if (!q.occupe && mode !== 'titre') { moi.libre = true; J.capturer(); } };
const COMMANDES = () => el('ul.touches-aide', {}, (moi.tactile ? [['Pouce gauche', 'Marcher'], ['Pouce droit', 'Regarder'], ['Bouton', 'Agir, ou tenir pour moudre, chauffer, verser']] : [['W A S D', 'Marcher'], ['Souris', 'Regarder'], ['E ou clic', 'Agir, ou tenir pour moudre, chauffer, verser'], ['F ou clic droit', 'Enrouler le lait'], ['P', 'Téléphone'], ['C', 'Carnet'], ['Échap', 'Pause']]).map(([a, b]) => el('li', {}, el('kbd', {}, a), b)));
async function pause() { if (!moi.libre || mode === 'titre') return; await Q.panneauLibre(async () => { for (;;) { const r = await panneau('Pause', el('div', {}, COMMANDES(), el('div.rangee', {}, bouton('Reprendre', () => fermerPanneau(), 'plein'), bouton('Horaire et paye', () => fermerPanneau('h')), bouton('Réglages', () => fermerPanneau('r')), mode === 'quart' ? bouton('Finir le quart maintenant', () => fermerPanneau('f')) : null))); if (r === 'h') await horaire(); else if (r === 'r') await reglages(); else { if (r === 'f') { q.fini = true; q.ouvert = false; BAR.dire('fin'); } break; } } }); }
Object.assign(J.raccourcis, { KeyP: telephone, KeyC: () => interrompre(carnet), KeyK: () => { passer = true; } });
$('b-tel').onclick = telephone; $('b-carnet').onclick = () => interrompre(carnet); $('b-pause').onclick = pause; $('passer').onclick = () => { passer = true; };
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) return; const voulu = performance.now() - (moi.lache || 0) < 3000; /* c'est le jeu qui a rendu la souris, pas la touche Échap */ if (voulu) { if (moi.libre) J.capturer(); } else if (moi.libre && document.hasFocus()) pause(); });

// ————— Titre —————
function titre() {
  mode = 'titre'; document.body.classList.add('au-titre'); fermerBulle(); finSoustitre(); consigne(''); montrer(null); moi.libre = false; J.liberer(); J.tenirObjet(null); TEL.fermer(); for (const p of [...P.gens.values()]) P.retirer(p); W.eclairer(7.1); tour = Math.PI; const h = saison() === 'hiver' || e.jour === 1; W.saisonner(h, h); q.hiver = h;
  const z = $('titre-corps'); $('titre').hidden = false; const verrou = jourVerrouille(), note = el('p.discret', {}, moi.tactile ? 'Mieux en tenant le téléphone à l’horizontale. Un quart dure environ un quart d’heure.' : 'Clavier et souris. Un quart dure environ un quart d’heure.');
  if (e.prenom) { z.replaceChildren(el('p', {}, verrou ? `Ta journée est faite, ${e.prenom}. La prochaine commence demain. Tu peux quand même reprendre un quart libre, sans faire avancer l’histoire.` : `Jour ${e.jour}. Le Palier ouvre à sept heures.`), el('div.rangee', {}, bouton(verrou ? 'Faire un quart libre' : 'Commencer le quart', () => partir({ libre: verrou }), 'plein'), !verrou && e.jour === 1 && !e.drapeaux.essai ? bouton('Passer l’entrevue d’abord', () => partir({ entrevue: true })) : null), note); return; }
  let entrevue = false; const f = el('form', { id: 'inscription', onsubmit: (ev) => { ev.preventDefault(); const p = $('prenom').value.trim(); if (!p) return; e.prenom = p.slice(0, 40); e.genre = new FormData(f).get('genre'); sauver(); partir({ entrevue }); } },
    el('label', { for: 'prenom' }, 'Ton prénom'), el('input', { id: 'prenom', name: 'prenom', autocomplete: 'given-name', required: true, maxlength: 40 }), el('fieldset', {}, el('legend', {}, 'On te parle'), [['f', 'au féminin'], ['m', 'au masculin'], ['n', 'sans accorder']].map(([v, t], i) => el('label', {}, el('input', { type: 'radio', name: 'genre', value: v, checked: i === 2 }), t))),
    el('div.rangee', {}, el('button.plein', { type: 'submit', onclick: () => { entrevue = false; } }, 'Aller derrière le bar'), el('button', { type: 'submit', onclick: () => { entrevue = true; } }, 'Passer l’entrevue d’abord')));
  z.replaceChildren(el('p', {}, 'L’hiver, le Plateau, sept heures moins vingt. C’est toi qui tiens le comptoir ce matin. Tout se passe en français, à voix haute ou au clavier.'), f, note);
}

// ————— Le déroulement —————
async function partir({ libre: l = false, entrevue = false } = {}) {
  reveiller(); libre = l; $('titre').hidden = true; document.body.classList.remove('au-titre'); mode = 'prologue'; Object.assign(q, { ouvert: false, t: 0, h: 6.7, file: [], clients: [], billets: [], sales: [], ventes: 0, pourboires: 0, servis: 0, partis: 0, appel: null, fini: false, vus: new Set() }); TEL.tel.enLigne = []; TEL.pastille(); Q.dessinerBillets(); BAR.garnir(); W.eclairer(6.7); Q.hud(); fond('cafe', 0.08); await delai(ia, 4000);
  if (e.jour > 1 && !e.meteo) { const v = iaExiste() ? await delai(bulletin(), 9000) : null; e.meteo = v ? { ...v, note: v.evenement } : meteoNormale(new Date(), hasard(e.graine + e.jour)); sauver(); }
  if (entrevue) await passerEntrevue();
  collegue = P.creer(e.jour === 1 ? 'maude' : ['theo', 'maude', 'clement', 'maude', 'clement', 'idriss', 'maude'][new Date().getDay()]); const id = collegue.id;
  Object.assign(moi, { lacet: -0.12, tangage: -0.12, hauteur: 1.62 }); moi.pos.set(1.35, 0, 2.05); P.placer(collegue, 0.2, 2.25, Math.PI / 2); J.ciblePersonne(collegue, { nom: () => (mode === 'quart' || mode === 'avant' ? `Parler à ${nomDe(id)}` : null), agir: () => Q.jaser(collegue, { id: null, pnj: id, lieu: 'derrière le bar ou dans l’entrepôt, pendant le quart', brief: `Le joueur vient te voir pendant son quart. Il peut te demander un conseil ou jaser. Tu connais le métier : espresso 18 g, 36 g en tasse, 25 à 32 secondes; trop vite, on moud plus fin; trop lent, on moud plus gros; lait étiré jusqu’à 40 degrés puis enroulé jusqu’à 60. Le moulin est présentement à ${e.mouture} et le bon réglage est autour de ${e.ideale}. Réponds court et concret.`, buts: [{ id: 'jase', texte: 'il a eu sa réponse' }], pistes: ['Demander un conseil sur l’espresso', 'Demander comment ça va', 'Dire que c’est tranquille, ou que ça déborde'], secours: [`Si ça coule trop vite, baisse la mouture d’un ou deux crans. Vise autour de ${e.ideale}, à matin.`, 'Lâche pas. Je suis pas loin si ça déborde.'], ouverture: 'Oui? T’as besoin de quelque chose?', max: 4, libre: true }) });
  moi.libre = true; J.capturer(); BAR.dire('debut');
  if (e.jour === 1 && !e.drapeaux.lecon) await lecon(); else { soustitre(id, 'Salut! Tout est prêt. Quand tu veux, tu tournes la pancarte pis on ouvre.'); if (libre || e.jour > 1) await attendre(900); }
  mode = 'avant'; consigne('Quand tu te sens d’attaque, va tourner la pancarte de la porte'); montrer('pancarte'); await jusqua(() => mode === 'quart'); q.t = 0; son('porte', 0.3); consigne(''); montrer(null); soustitre(id, 'C’est parti! Je suis en arrière à faire l’inventaire. Crie si t’as besoin.'); P.marcher(collegue, [[-2.2, 2.3], [-3.9, 2.4], [-3.75, 4.2], [-3.3, 5.3]], Math.PI * 0.85);
  let fini = false; BAR.evenements.addEventListener('fin', () => { fini = true; }, { once: true }); Q.preparerQuart(); await jusqua(() => fini); mode = 'attente'; consigne(''); montrer(null); if (TEL.tel.ouvert) TEL.fermer(); if (moi.objet) J.tenirObjet(null);
  await P.marcher(collegue, [[-3.75, 4.2], [-3.9, 2.4], [-1.9, 2.2]], Math.PI / 2); soustitre(id, FERMETURE); mode = 'fermer'; consigne('Va tourner la pancarte'); montrer('pancarte'); await jusqua(() => mode === 'fini'); consigne(''); montrer(null);
  if (e.jour === 1 && !libre) await offre(); moi.libre = false; J.liberer(); await bilan(libre); fond('rue', 0.3); titre();
}
const nomDe = (id) => ({ maude: 'Maude', clement: 'Clément', idriss: 'Idriss', theo: 'Théo' })[id], etape = (id) => CHAPITRE1.etapes.find((x) => x.id === id);
async function passerEntrevue() { const g = P.creer('genevieve'); P.asseoir(g, -4.25, -2.75, Math.PI / 2); moi.pos.set(-2.85, 0, -2.75); Object.assign(moi, { lacet: Math.PI / 2, tangage: -0.08, hauteur: 1.24 }); q.occupe = true; await soustitre('genevieve', 'Entre, entre, tu vas geler. Moi, c’est Geneviève. Assis-toi, je t’ai fait un filtre.'); await Q.jaser(g, etape('entrevue-parle')); moi.libre = false; J.liberer(); e.drapeaux.essai = true; sauver(); moi.hauteur = 1.62; P.retirer(g); }
async function offre() { const g = P.creer('genevieve'); P.placer(g, 1.2, -3.9, Math.PI); const v = moi.pos; P.placer(g, v.x - 1.3, v.z + 0.7, Math.atan2(1.3, -0.7)); await Q.jaser(g, { ...etape('offre'), id: null, lieu: 'près de la porte du café, fin de l’essai', ouverture: 'Bon, viens ici deux minutes. Avant que je te dise ce que j’en pense, moi, je veux savoir : toi, t’as trouvé ça comment, ta matinée?', faits: e.faits }); e.drapeaux.embauche = true; sauver(); }

async function lecon() {
  passer = false; $('passer').hidden = false; $('passer').textContent = moi.tactile ? 'Passer la leçon' : 'Passer la leçon (K)'; const fait = new Set(), ouvre = new AbortController(), sur = (n, f) => BAR.evenements.addEventListener(n, (ev) => f(ev.detail), { signal: ouvre.signal }); let tir = null;
  sur('pris', (o) => fait.add(o.type)); sur('dose', (o) => { if (o?.dose > 15.5) fait.add('dose'); }); sur('tasse', () => fait.add('tasse')); sur('verrou', (o) => { if (o.tassage != null) fait.add('verrou'); }); for (const n of ['tassePosee', 'coule', 'laitVerse']) sur(n, () => fait.add(n)); sur('coupe', (b) => { tir = b; fait.add('coupe'); }); sur('vapeur', (o) => { if (o?.lait?.temp > 48) fait.add('laitChaud'); }); sur('verse', (t) => { if (t.lait.niveau > 0.4) fait.add('latte'); });
  await soustitre('maude', 'Salut! Moi, c’est Maude. On ouvre dans vingt minutes, faque je te montre un latté, pis après, c’est toi qui conduis.');
  for (const x of LECON) { if (passer) break; if (fait.has(x.but)) continue; consigne(x.consigne); montrer(x.cible); if (x.dit) soustitre('maude', x.dit); if (x.aussi) { montrer(x.aussi[0]); jusqua(() => passer || fait.has('tassePosee') || moi.objet?.type === 'tasse').then(() => { if (!fait.has('tassePosee') && !passer) montrer(x.cible); }); } await jusqua(() => passer || fait.has(x.but)); if (x.but === 'coupe' && tir) await soustitre('maude', APRES_TIR[tir.dose > 20.5 ? 'dose' : tir.bon ? 'bon' : tir.cause] || 'OK. On va goûter ça, pis on ajuste.'); }
  ouvre.abort(); $('passer').hidden = true; finSoustitre(); consigne(''); montrer(null); if (!passer) { e.competences.espresso ??= { texte: 'Tirer un espresso : moudre, tasser, extraire, goûter', jour: e.jour }; e.competences.lait ??= { texte: 'Étirer et enrouler le lait, puis verser', jour: e.jour }; const t = [...bar.groupes.map((g) => g.tasse), moi.objet].find((o) => o?.lait); await soustitre('maude', t && bar.tirs.at(-1)?.bon ? 'Regarde-toi donc aller! Celui-là, tu peux le boire.' : 'C’est ton premier. Le dixième va être meilleur, je te le jure. Bois-le, ou jette-le à l’évier.'); }
  e.drapeaux.lecon = true; sauver();
}
/** Les premières commandes : une indication à la fois, tirée de l'état réel du comptoir. */
function guider() {
  if (mode !== 'quart' || q.occupe || !q.ouvert) return; const liv = q.clients.find((x) => x.id === 'stephane' && x.pret && !x.jase); if (!liv && (e.jour > 1 || q.servis > 2)) { if (guider.actif) { guider.actif = false; consigne(''); montrer(null); } return; } guider.actif = true; const c = q.file[0], b = q.billets.find((x) => !x.pret && x.client); let t = '', r = null; const o = moi.objet;
  if (o && ['tasse', 'patisserie'].includes(o.type) && b && b.lignes.some((l, i) => { if (b.faits.has(i)) return false; const y = BAR.identifier(o, [l]); return y.id === l.id && (y.lait || '') === (l.lait || ''); })) { t = 'Pose-la sur la planche de service'; r = 'service'; }
  else if (c?.arrive && !c.dit) { t = 'Quelqu’un attend au comptoir'; r = 'pnj-' + c.id; } else if (c?.dit) { t = 'Entre la commande dans la caisse'; r = 'caisse'; }
  else if (b) { const l = b.lignes.find((_, i) => !b.faits.has(i)); const g = l.emporter ? 'gobelets' : 'tasses'; if (['croissant', 'croissant-amandes'].includes(l.id)) { t = 'Prends la pâtisserie dans la vitrine'; r = l.id; } else if (l.id === 'filtre') { t = o?.type === 'tasse' ? 'Remplis au distributeur de filtre' : l.emporter ? 'Filtre : prends un gobelet' : 'Filtre : prends une tasse'; r = o?.type === 'tasse' ? 'filtre' : g; } else t = `Prépare : ${TEL.decrire(l)}`; }
  if (liv && !o && !c && !b) { t = 'Stéphane attend dans l’entrepôt, pour la livraison'; r = 'pnj-stephane'; }
  consigne(t); montrer(r);
}
setInterval(guider, 400);

// ————— La boucle —————
let avant = performance.now(), lent = 0, images = 0;
function image(t) {
  requestAnimationFrame(image); const brut = (t - avant) / 1000, dt = Math.min(window.__pasMax || 0.05, brut); avant = t; if (dt <= 0) return;
  if (mode === 'titre') { const s = Math.sin(t / 9000); camera.position.set(3.4 + s * 0.5, 1.75, -4.5); camera.lookAt(-0.6, 1.25, 1.2); } else { J.mettreAJour(dt); if (!q.occupe) BAR.avancer(dt); Q.vivre(dt); } if (mode === 'titre') for (const p of P.gens.values()) P.animer(p, dt, camera);
  let d = (tour - pancarte.rotation.y); pancarte.rotation.y += d * Math.min(1, dt * 6); W.animerNeige(dt); dessinerInvite(); dessinerRepere(); W.rendu.render(scene, camera);
  if (document.hasFocus() && brut < 0.5) { images++; lent += brut; if (lent > 3) { if (images / lent < 34 && !window.__sansAllegement) { W.alleger(); taille(); } images = 0; lent = 0; } }
}
titre(); requestAnimationFrame(image); nuage.then((r) => { if (r && mode === 'titre') titre(); }); addEventListener('pagehide', sauver); (document.fonts?.ready || Promise.resolve()).then(() => W.redessinerMenu?.());
window.__cafe = { moi, q, bar, W, P, J, Q, TEL, BAR, T, get e() { return e; }, get mode() { return mode; } }; // pour les essais automatisés
