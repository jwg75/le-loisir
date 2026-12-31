// La régie lit une journée (une suite d'étapes) et la joue. Elle ne contient aucun texte de scénario, sauf les réactions liées aux gestes du bar.
import { e, sauver, noterFait, memoriser } from './etat.js';
import * as S from './simulation.js';
import { PERSONNAGES } from '../content/personnages.js';
import { article, enMots } from '../content/menu.js';
import { EVENEMENTS } from '../content/journees.js';
import * as T from './scene.js';
import { $, el, bouton, lieu, consigne, recit, panneau, fermerPanneau, annoncer, continuer, parler, fermerBulle, annoter, demander } from './ui.js';
import { converser, direEtAttendre } from './dialogue.js';
import { tirer, fermerHud, hud } from './poste.js';
import { choisirLait, etuver, verser } from './lait.js';
import { poinconner, recevoir } from './caisse.js';
import { repondre, faireBilan, jugerReprise, iaPrete } from './ia.js';
import { son, fond } from './audio.js';
import { dire, moteur, taire } from './voix.js';
import { LEXIQUE } from '../content/lexique.js';
import { carnet, horaire } from './panneaux.js';
const valeur = (t) => (typeof t === 'function' ? t(e) : t);
const vu = (id) => { e.drapeaux['vu-' + id] = 1; };
let decorCourant = null, derniereReplique = null;

async function poserScene(s) { fermerHud(); fermerBulle(); consigne(''); nav([]); decorCourant = s; lieu(s.heure, s.lieu); fond(s.son || 'cafe', s.volume ?? 0.5); await T.changerDecor(s.scene, s); await T.attendre(650); }
async function revenir(gens = []) { fermerHud(); consigne(''); await T.changerDecor(decorCourant.scene, decorCourant); lieu(decorCourant.heure, decorCourant.lieu); for (const [id, x, petit] of gens) await T.entrer(id, { x, petit }); }
const NOMS = { bar_aube: 'Le bar', cafe: 'Le bar', poste: 'Poste espresso', cuisine: 'Cuisine', entrepot: 'Entrepôt', personnel: 'Salle du personnel', terrasse: 'Terrasse' };
function nav(items) { const n = $('lieux'); n.hidden = !items.length; n.replaceChildren(...items); }

const ETAPES = {
  scene: poserScene,
  async recit(s) { await recit(valeur(s.texte)); },
  async son(s) { son(s.son); await T.attendre(700); },
  async dit(s) { vu(s.pnj); derniereReplique = valeur(s.texte); await direEtAttendre(s.pnj, derniereReplique); },
  async entre(s) { vu(s.pnj); if (s.par === 'porte') son('porte'); await T.entrer(s.pnj, s); },
  async drapeau(s) { e.drapeaux[s.cle] = s.valeur; },
  async competence(s) { if (!e.competences[s.id]) { e.competences[s.id] = { texte: s.texte, jour: e.jour }; annoncer('Ajouté à ton métier : ' + s.texte); } },
  async parle(s) {
    vu(s.pnj); const r = await converser({ ...s, id: `${s.id}-${e.jour}`, precedent: s.sansOuverture ? derniereReplique : null, faits: s.faits ? [`Extractions de la matinée : ${e.drapeaux.tirs || 'aucune'}`] : [] });
    if (s.evenement) { const v = EVENEMENTS.find((x) => x.id === s.evenement); (e.evenementsVus[v.id] = e.jour); v.suite?.(e); noterFait(`Aujourd’hui, scène avec ${PERSONNAGES[s.pnj].nom} (${v.id.replaceAll('-', ' ')}).`); }
    return r;
  },
  async telephone(s) {
    son('vibre'); const p = PERSONNAGES[s.de];
    await panneau('Nouveau message', el('div.telephone', {}, el('p.contact', {}, p.nom + ', café Palier'), s.messages.map((m) => el('p.texto', {}, annoter(m)))), { classe: 'tel' });
  },
  async vocal(s) {
    son('vibre'); const p = PERSONNAGES[s.de], txt = el('p.texto', { hidden: moteur() !== 'muet' }, annoter(s.texte)); vu(s.de); e.journal.push({ pnj: s.de, dit: s.texte });
    await panneau('Message vocal', el('div.telephone', {}, el('p.contact', {}, p.nom), moteur() === 'muet' ? null : el('div.rangee', {}, bouton('Écouter', () => dire(s.de, s.texte), 'plein'), bouton('Lire', () => { txt.hidden = false; })), txt), { classe: 'tel' }); taire();
  },
  explore: (s) => new Promise((ok) => {
    consigne(s.consigne); const rendre = () => T.poserPoints(s.points.map((p) => ({ ...p, fort: p.sortie })), async (p) => { const o = s.points.find((x) => x.nom === p.nom); T.poserPoints([]); if (o.son) son(o.son); if (o.sortie) { consigne(''); await T.attendre(900); ok(); return; } T.viser(o.x, o.y, 1.5); await recit(valeur(o.texte), o.nom); o.vu = true; T.viser(); rendre(); }); rendre();
  }),
  visite: (s) => new Promise((ok) => {
    const vus = new Set(e.drapeaux.visite || []); let ici = 'bar_aube', occupe = false;
    const barre = () => nav([...Object.keys(s.lieux).map((k) => el('button' + (vus.has(k) ? '.vu' : ''), { type: 'button', disabled: occupe, 'aria-pressed': String(ici === k), onclick: () => aller(k) }, NOMS[k])), ...(s.requis.every((k) => vus.has(k)) ? [bouton('Revenir au bar', () => { if (occupe) return; T.poserPoints([]); nav([]); consigne(''); delete e.drapeaux.visite; ok(); }, 'plein')] : [])]);
    const aller = async (k) => {
      if (occupe || ici === k) return; occupe = true; ici = k; barre(); T.poserPoints([]); consigne(''); const l = s.lieux[k]; await T.changerDecor(k, { neige: k === 'terrasse' ? 1 : 0 }); $('lieu').textContent = NOMS[k];
      if (l.pnj && !vus.has(k)) { vu(l.pnj); await T.entrer(l.pnj, { x: { poste: 1690, entrepot: 1320, cuisine: 700, personnel: 1120 }[k] || 960 }); await direEtAttendre(l.pnj, valeur(l.texte)); await T.sortir(l.pnj, false); }
      vus.add(k); e.drapeaux.visite = [...vus]; sauver(); points(l); occupe = false; barre(); consigne('Regarde ce qui t’intrigue, ou change de pièce.');
    };
    const points = (l) => T.poserPoints(l.points || [], async (p) => { T.poserPoints([]); occupe = true; barre(); T.viser(p.x, p.y, 1.55); await recit(valeur(p.texte), p.nom); if (p.panneau === 'horaire') await horaire(); T.viser(); (l.points.find((x) => x.nom === p.nom)).vu = true; occupe = false; barre(); points(l); });
    consigne(s.consigne); barre();
  }),
  libre: (s) => new Promise((ok) => {
    const vus = new Set(); let ici = null, occupe = false; const gens = { ...s.gens }; if (S.saison() !== 'hiver' && e.jour > 1) delete gens.terrasse;
    const barre = () => nav([...Object.keys(gens).map((k) => el('button' + (vus.has(k) ? '.vu' : ''), { type: 'button', disabled: occupe, 'aria-pressed': String(ici === k), onclick: () => aller(k) }, NOMS[k])), bouton('Reprendre le service', () => { if (occupe) return; T.poserPoints([]); nav([]); consigne(''); ok(); }, 'plein')]);
    const aller = async (k) => {
      if (occupe) return; occupe = true; ici = k; barre(); T.poserPoints([]); consigne(''); const g = gens[k], sc = k === 'cafe' ? decorCourant.scene : k; await T.changerDecor(sc, k === 'terrasse' ? { neige: 1 } : decorCourant.scene === sc ? decorCourant : {}); $('lieu').textContent = NOMS[k]; vu(g.pnj); await T.entrer(g.pnj, { x: g.x });
      if (!vus.has(k)) T.poserPoints([{ x: g.x, y: 330, nom: 'Jaser avec ' + PERSONNAGES[g.pnj].nom, fort: true }], async () => { T.poserPoints([]); occupe = true; barre(); vus.add(k); const r = await converser({ ...g, lieu: `${NOMS[k].toLowerCase()}, pendant la pause`, id: null }); if (r.dits.length) noterFait(`Pendant la pause, le joueur a jasé avec ${PERSONNAGES[g.pnj].nom}.`); occupe = false; barre(); consigne('Tu as encore du temps, si tu veux.'); });
      occupe = false; barre();
    };
    consigne(s.consigne); barre();
  }),
  espresso: leconEspresso, client: servirClient, livraison: receptionner, bilan,
};

// ————— Leçon et réglage du matin —————
const CONSEILS = {
  'trop-grossier': 'Ça coule encore trop vite. L’eau passe entre les grains sans rien ramasser : c’est sous-extrait, faque c’est acide. Descends la mouture d’un cran ou deux, pis touche à rien d’autre.',
  'trop-fin': 'Là, t’étouffes la machine. Trop fin, l’eau reste pognée dans la galette, ça surextrait : amer, sec. Remonte d’un cran.',
  tassage: 'Regarde la galette : c’est croche. L’eau est toujours paresseuse, elle prend le chemin facile. Refais pareil, mais tasse droit.',
  'arrete-trop-tard': 'La mouture est pas pire, mais t’as laissé couler. Après trente-six grammes, tu ramasses juste de l’eau pis de l’amertume. Coupe plus tôt.',
  'arrete-trop-tot': 'T’as coupé trop vite. Laisse-la se rendre à trente-six grammes, même si t’as les nerfs.',
};
const enChiffres = (b) => `${S.fr(b.dose)} g de café, ${S.fr(b.masse)} g en tasse en ${S.fr(b.temps)} secondes, mouture à ${b.mouture}`;
async function gouter(b) { await recit(`${S.fr(b.dose)} grammes, ${S.fr(b.masse)} en tasse, ${S.fr(b.temps)} secondes. Tu goûtes : ${b.gout}.`, 'Tu goûtes'); }
async function leconEspresso(s) {
  const journal = [], fixer = () => { e.drapeaux.tirs = journal.join(' puis '); };
  if (s.mode === 'jour') {
    if (e.drapeaux.reglageJour !== e.jour) { const r = S.hasard(e.graine + 'm' + e.jour); e.ideale = S.borne(e.ideale + Math.round((r() - 0.5) * 6) || e.ideale + 2, 7, 16); e.drapeaux.reglageJour = e.jour; }
    await recit('Personne encore. Le café a vieilli d’une nuit, l’air est plus sec : le réglage d’hier n’est peut-être plus bon. Fais un espresso, goûte, ajuste.');
    for (;;) { const b = await tirer({ accel: 1.35, aide: e.jour < 4 }); fermerHud(); journal.push(enChiffres(b)); await gouter(b); if (b.bon) { await recit(`C’est ça. Tu notes le chiffre au feutre sur le ruban : ${b.mouture}.`); break; } const r = await choix('On ouvre dans quelques minutes.', ['Recommencer', 'Ouvrir comme ça']); if (r === 1) break; }
    noterFait(`Réglage du matin par le joueur : ${journal.at(-1)}.`); fixer(); return;
  }
  const M = s.pnj; e.mouture = 16; e.ideale = 11;
  await poserPoste(M);
  await direEtAttendre(M, 'La recette : dix-huit grammes de café moulu, trente-six grammes en tasse, entre vingt-cinq et trente secondes. Retiens ces trois chiffres-là, c’est notre point de départ.');
  await direEtAttendre(M, 'J’ai touché à rien. Moulin tel quel, dix-huit grammes, tasse droit, pis coupe à trente-six. On va voir ce que ça nous dit.');
  for (let n = 1; ; n++) {
    await T.sortir(M, true); const b = await tirer({ aide: n < 3 }); fermerHud(); journal.push(enChiffres(b)); fixer(); await gouter(b); await poserPoste(M);
    if (b.bon) { noterFait(`Le joueur a réussi un bon espresso au tir ${n} : ${enChiffres(b)}.`); await direEtAttendre(M, n === 1 ? 'Du premier coup? Coudonc, t’as-tu déjà travaillé ailleurs, toi?' : 'Oh! Goûte ça. C’est rond, c’est sucré, ça finit pas en claque. C’est ça, un espresso équilibré.'); break; }
    if (n === 1) {
      const juste = b.cause === 'trop-grossier' ? 'moudre plus fin' : b.cause === 'trop-fin' ? 'moudre plus gros' : b.cause === 'tassage' ? 'tasser droit' : 'couper au bon moment (36 g)';
      await converser({ id: `diag-${e.jour}`, pnj: M, lieu: 'devant la machine, l’espresso raté entre vous deux', ouverture: `Bon. ${Math.round(b.temps)} secondes, pis ça goûte ce que ça goûte. Décris-moi ça : qu’est-ce que tu sens en bouche, pis d’après toi, on change quoi?`,
        brief: `Le tir est raté. Résultat : ${enChiffres(b)}. Goût : ${b.gout}. La bonne correction est : ${juste}. Fais-la trouver à la personne au lieu de la donner. Si elle dit le contraire, demande-lui ce que ça ferait à la vitesse de l’eau. Explique ensuite le principe en une phrase : plus fin = plus de surface et plus de résistance, donc plus lent et plus extrait. Un seul réglage à la fois.`,
        faits: [enChiffres(b), 'goût : ' + b.gout], buts: [{ id: 'gout', texte: 'il a décrit le goût' }, { id: 'correction', texte: `il a proposé la bonne correction : ${juste}` }], pistes: ['Décrire le goût : acide, amer, aqueux, sec…', 'Dire si ça a coulé trop vite ou trop lentement', 'Proposer un seul changement'],
        secours: ['Exact, on le sent sur les côtés de la langue. Pis si l’eau passe trop vite, tu moudrais plus fin ou plus gros?', 'Plus fin, oui. Plus c’est fin, plus l’eau travaille fort pour passer, plus elle ramasse de sucre. Un seul changement à la fois, sinon on sait pus ce qui a marché. Envoye, refais-en un.'], max: 5 });
    } else if (n >= 5) { e.mouture = e.ideale; sauver(); await direEtAttendre(M, `Attends, je triche. Je te mets le moulin à ${e.ideale}. Regarde bien couler celui-là, imprime-toi la vitesse dans l’œil.`); }
    else await direEtAttendre(M, CONSEILS[b.cause] || CONSEILS['trop-grossier']);
  }
  await direEtAttendre(M, 'Pis demain, ça va être à refaire. Le café vieillit, l’air change, la machine a ses humeurs. C’est pour ça qu’on goûte à tous les matins.'); await T.sortir(M, true);
}
async function poserPoste(M) { fermerHud(); if (T.theatre.nom !== 'poste') await T.changerDecor('poste'); T.theatre.jeu = null; T.viser(); await T.entrer(M, { x: 1700 }); await T.attendre(300); }
function choix(texte, options) { return new Promise((ok) => { consigne(texte); hud([], options.map((o, i) => bouton(o, () => { fermerHud(); consigne(''); ok(i); }, i ? '' : 'plein'))); }); }

// ————— Service —————
async function preparer(l, lecon) {
  const g = article(l.id).gestes, res = { note: 85, lait: l.lait }; if (!g.length) { e.stock[l.id] = Math.max(0, (e.stock[l.id] ?? 1) - 1); return res; }
  if (g[0] === 'filtre') { await T.attendre(500); son('tasse'); annoncer('Tu verses le filtre du thermos. Il a été infusé à 6 h 50, il est encore bon.'); return res; }
  for (;;) { const b = await tirer({ accel: 1.7, aide: false }); fermerHud(); res.note = b.note; if (b.bon) break; if (await choix(`${S.fr(b.temps)} s, ${S.fr(b.masse)} g : ${b.gout}.`, ['Refaire l’espresso', 'Servir quand même']) === 1) break; }
  if (l.id === 'allonge') annoncer('Tu allonges l’espresso avec de l’eau chaude.');
  if (g.includes('lait')) {
    if (lecon) { await poserPoste('maude'); await direEtAttendre('maude', 'Bon, le lait. Deux temps : d’abord, t’étires, la buse juste en dessous de la surface, ça fait un bruit de papier qui déchire. Quand le pichet est tiède, tu plonges pis tu fais tourner.'); await direEtAttendre('maude', 'Le lait d’avoine, ça pardonne moins. Passé soixante-deux degrés, ça goûte le gruau. T’arrêtes quand ta main veut lâcher.'); await T.sortir('maude', true); }
    let b; for (;;) { res.lait = await choisirLait(); b = await etuver(res.lait, { aide: lecon || e.jour < 4 }); fermerHud(); if (b.bon) { annoncer(`${b.temp} °C : ${b.mots}.`); break; } if (await choix(`${b.temp} °C : ${b.mots}.`, ['Recommencer le lait', 'Verser quand même']) === 1) break; }
    const v = await verser(b, { aide: lecon || e.jour < 4 }); fermerHud(); res.note = Math.round((res.note + b.note) / 2); res.motif = v.motif;
    if (lecon) { await poserPoste('maude'); await direEtAttendre('maude', { net: 'Attends minute, c’est un vrai motif, ça. Bouge pas, je prends une photo.', nuage: 'C’est… un nuage. Un beau nuage. La texture est là, le dessin va venir.', libre: 'C’est abstrait, mais c’est luisant. Moi, j’appelle ça « le chien couché ».', aucun: 'Le motif est resté au fond, mais la texture se tient. La prochaine fois, approche le bec plus tôt.' }[v.motif]); await T.sortir('maude', true); }
  }
  return res;
}
async function servirClient(s) {
  const id = `client-${s.pnj}-${e.jour}`, nom = PERSONNAGES[s.pnj].nom; vu(s.pnj); let av = e.sous?.id === id ? e.sous : null;
  if (!av) {
    son('porte'); await T.entrer(s.pnj, { x: 960, par: 'porte' }); const r = await converser({ ...s, id, lieu: 'au comptoir du café, face au joueur qui sert' }); noterFait(`${nom} a commandé : ${s.commande.map(enMots).join(' et ')}${s.cache && !r.atteints.has('format') ? ' (le joueur n’a pas demandé si c’était pour ici)' : ''}.`);
    const saisie = await poinconner(nom); av = e.sous = { id, saisie }; sauver();
  }
  const faits = []; let note = 0; for (const l of av.saisie) { const r = await preparer(l, s.lecon === 'lait' && l.lait && !e.competences.lait); note += r.note; faits.push({ ...l, ...(l.lait ? { lait: r.lait } : {}) }); } note /= Math.max(1, av.saisie.length);
  await revenir([[s.pnj, 960]]); son('tasse'); const boisson = av.saisie.find((l) => article(l.id).gestes.length), tasse = { x: 820, plein: true, lait: !!boisson?.lait }; if (boisson) T.theatre.tasses.push(tasse);
  let ecarts = S.ecarts(s.commande, faits); const total = S.addition(av.saisie).total;
  if (ecarts.length) {
    const t = ecarts.map((x) => ({ lait: `le lait : c’est du ${S.LAITS[x.recu]?.nom}, il fallait du ${S.LAITS[x.voulu]?.nom}`, format: `le format : la commande était ${x.voulu}`, oubli: `il manque : ${article(x.id).nom}`, surplus: `en trop : ${article(x.id).nom}` })[x.type]).join(' ; ');
    noterFait(`Erreur de commande pour ${nom} : ${t}.`);
    const x = ecarts[0], plainte = { lait: 'Euh, scuse, mais ça goûte pas ce que j’ai demandé. C’est-tu le bon lait, ça?', format: x.voulu === 'pour ici' ? 'Ah, tu l’as mis pour emporter? Je pensais m’asseoir un peu, moi.' : 'Ah, c’est dans une tasse. C’était pour emporter, je peux pas rester.', oubli: 'Il manquerait pas quelque chose, dans ma commande?', surplus: 'J’ai pas demandé ça, je pense. C’est-tu à moi?' }[x.type];
    await converser({ id: null, pnj: s.pnj, lieu: 'au comptoir, la commande vient d’être servie', ouverture: s.pnj === 'helene' ? 'Pardon, je crois qu’il y a une petite erreur dans ma commande.' : plainte, brief: `On vient de te servir et il y a une erreur : ${t}. Tu réagis selon ton caractère. Si le joueur reconnaît l’erreur et propose de corriger, tu acceptes simplement.`, buts: [{ id: 'repare', texte: 'il a reconnu l’erreur et proposé une solution' }], pistes: ['T’excuser simplement', 'Dire que tu refais ça tout de suite', 'Demander ce qui ne va pas'], secours: ['C’est correct, ça arrive à tout le monde. Merci de le refaire.'], max: 3 });
    note -= 25; e.relations[s.pnj] = (e.relations[s.pnj] || 0) - 0.5; annoncer('Tu corriges la commande. Ça prend une minute, et ça se rattrape.');
  } else {
    const q = note > 78 ? 'très bon' : note > 50 ? 'correct, sans plus' : 'raté'; let mot = null;
    if (iaPrete()) { const p = repondre({ pnj: s.pnj, conv: { lieu: 'au comptoir, tu viens de goûter ce qu’on t’a servi', brief: `Le joueur te sert exactement ce que tu as demandé (${s.commande.map(enMots).join(' et ')}). Objectivement, c’est ${q}. Réagis en UNE phrase, honnêtement mais selon ton caractère, puis tu vas t’asseoir ou tu pars. Pas de question.` }, tours: e.journal.filter((x) => x.pnj === s.pnj).slice(-6), restants: [], derniers: true }); parler(s.pnj, 'Merci!'); mot = (await p)?.replique; }
    await direEtAttendre(s.pnj, mot || { 'très bon': 'Ah ouin. OK. C’est vraiment bon, ça. Merci!', 'correct, sans plus': 'Merci! C’est chaud, c’est tout ce que je demande.', raté: 'Hmm. C’est… spécial. C’est correct, là, je vais le boire pareil.' }[s.pnj === 'helene' && q === 'très bon' ? 'correct, sans plus' : q]);
    if (note > 78) e.relations[s.pnj] = (e.relations[s.pnj] || 0) + 0.5; noterFait(`${nom} a reçu la bonne commande. Qualité dans la tasse : ${q}.`);
  }
  const pourboire = Math.round(total * (note > 78 ? 0.2 : note > 50 ? 0.15 : 0.08) * 100) / 100; e.pourboires = S.arrondi(e.pourboires + pourboire, 2); annoncer(`${nom} laisse ${S.argent(pourboire)} de pourboire.`);
  tasse.plein = false; if (s.commande[0].emporter) T.theatre.tasses = T.theatre.tasses.filter((x) => x !== tasse); else { tasse.x = 220 + (T.theatre.tasses.length * 97) % 560; }
  if (T.theatre.tasses.length > 6) T.theatre.tasses.shift();
  if (s.lecon === 'lait' && !e.competences.lait) e.competences.lait = { texte: 'Étirer et enrouler le lait, puis verser', jour: e.jour };
  e.competences.caisse ??= { texte: 'Prendre une commande et la poinçonner', jour: e.jour };
  await T.sortir(s.pnj); e.sous = null; sauver();
}
async function receptionner(s) {
  const r = await recevoir();
  if (r.signe) {
    noterFait(`Livraison : le joueur a signé le bon ${r.ouvertes === 2 ? 'même s’il avait vu l’erreur' : 'sans vérifier toutes les boîtes'}. Six kilos de Débâcle (filtre) au lieu de Cabane (espresso).`); await direEtAttendre(s.pnj, 'Parfait, t’es une perle! Bonne journée, là. Tiens-toi au chaud.'); await T.sortir(s.pnj); son('porte');
    await recit(r.ouvertes === 2 ? 'La porte de la ruelle se referme. Il reste la deuxième boîte : six sacs de Débâcle, un rôti pâle pour le filtre. Pas de l’espresso. Et ta signature est au bas du bon.' : 'La porte se referme. Tu ouvres les boîtes. Dans la deuxième : six sacs de Débâcle, un rôti pâle pour le filtre. Pas de l’espresso. Et ta signature est au bas du bon.'); e.drapeaux.livraison = 'signe'; e.stock.espresso += 6; sauver(); return;
  }
  const saitQuoi = r.ouvertes === 2, c = await converser({ id: 'livraison-1', pnj: s.pnj, lieu: 'dans l’entrepôt, porte ouverte sur la ruelle, camion en double file', ouverture: 'Un problème? Ben voyons donc. Qu’est-ce qui cloche?',
    brief: 'Bassin s’est trompé : 12 kg de Cabane (espresso) commandés, mais la boîte 2 contient 6 kg de Débâcle (rôti pâle pour filtre). Tu n’en savais rien. Laisse la personne t’expliquer précisément; si c’est flou, demande de quelle boîte et de quel café on parle. Tu es gêné et pressé. Selon ce qu’elle demande : tu peux rapporter la boîte et revenir demain matin avec le bon café (échange), ou laisser la boîte et faire faire un crédit (il faut l’écrire sur le bon). Si elle ne propose rien, demande-lui ce qui l’arrange. À la fin, tu signes la note sur le bon.',
    faits: ['Bon de livraison : 2 boîtes, 12 kg. Commande : 12 kg de Cabane. Reçu : 6 kg de Cabane, 6 kg de Débâcle.', saitQuoi ? 'Les deux boîtes sont ouvertes devant vous.' : 'Toutes les boîtes ne sont pas encore ouvertes; propose de les ouvrir ensemble.'],
    buts: [{ id: 'probleme', texte: 'il a expliqué l’erreur précisément' }, { id: 'echange', texte: 'ils se sont entendus sur un échange demain', facultatif: true }, { id: 'credit', texte: 'ils se sont entendus sur un crédit', facultatif: true }, { id: 'entente', texte: 'une solution claire est convenue (échange, crédit ou autre)' }], pistes: ['Nommer la boîte et le café qui ne va pas', 'Rappeler ce qui était commandé', 'Demander un échange demain, ou un crédit', 'Faire écrire l’entente sur le bon'],
    secours: ['Ah ben, tabarouette. C’est leur nouveau système, ça mélange toute depuis lundi. Qu’est-ce qui t’arrangerait : que je revienne demain avec le bon, ou qu’on te fasse un crédit?', 'Y a pas de trouble. J’écris ça sur le bon, je signe à côté, comme ça, y pourront pas dire que c’est toi. T’as l’œil, en tout cas. Geneviève va être contente.'], max: 7 });
  const credit = c.atteints.has('credit') || (!c.atteints.has('echange') && c.dits.some((t) => /cr[ée]dit|rembours/i.test(t))); e.drapeaux.livraison = credit ? 'credit' : 'echange'; e.stock.espresso += 6;
  noterFait(`Livraison : le joueur a repéré l’erreur avant de signer. Entente avec Stéphane : ${credit ? 'crédit' : 'échange demain matin'}.`); memoriser(s.pnj, ['a repéré l’erreur de boîte avant de signer']); await T.sortir(s.pnj); son('porte');
}

// ————— Fin de quart —————
async function bilan() {
  await T.changerDecor(S.saison() === 'hiver' || e.jour === 1 ? 'personnel' : decorCourant.scene); fond('cafe', 0.1); lieu(e.jour === 1 ? '11 h 50' : '12 h 05', 'La salle du personnel'); T.viser(1450, 700, 1.25);
  const h = e.jour === 1 ? 5.25 : 5.5, paye = S.arrondi(h * 18.5, 2); if (e.drapeaux.paye !== e.jour) { e.heures += h; e.salaire = S.arrondi(e.salaire + paye, 2); e.drapeaux.paye = e.jour; sauver(); }
  const p = iaPrete() ? faireBilan() : Promise.resolve(null); await recit('Tu t’effondres dans le fauteuil rouge. Tes mains sentent le café. Tu sors ton carnet.');
  let r = await Promise.race([p, new Promise((ok) => setTimeout(() => ok('attends'), 300))]); if (r === 'attends') { consigne('Tu repasses la matinée dans ta tête…'); r = await p; consigne(''); }
  const jour = { ...bilanLocal(), ...(r && typeof r === 'object' ? r : {}) }, arr = (x) => (Array.isArray(x) ? x.filter((y) => y && typeof y === 'object') : []);
  const sec = (t, l, f) => (l.length ? el('section', {}, el('h3', {}, t), el('ul', {}, l.map((x) => el('li', {}, f(x))))) : null), s = (x) => String(x ?? '');
  const met = Object.values(e.competences).filter((c) => c.jour === e.jour), rep = jour.reprise && PERSONNAGES[jour.reprise.pnj] && jour.reprise.replique ? jour.reprise : null;
  const corps = el('div.bilan', {}, el('p.mot', {}, s(jour.mot)), el('p.vide', {}, `${S.fr(h, 2)} heures, ${S.argent(paye)}. Pourboires en banque : ${S.argent(e.pourboires)}.`),
    sec('Entendu aujourd’hui', arr(jour.expressions), (x) => [el('b', {}, s(x.texte)), ' ', s(x.sens)]), sec('Ce qui a bien passé', arr(jour.bons), (x) => [el('q', {}, s(x.extrait)), ' ', s(x.pourquoi)]),
    sec('Plus naturel', arr(jour.ameliorations), (x) => [el('span.dit', {}, s(x.dit)), el('b', {}, s(x.mieux)), el('small', {}, `${x.genre === 'faute' ? 'À corriger' : 'Question de style'}. ${s(x.pourquoi)}`)]),
    sec('Ici et en France', arr(jour.differences), (x) => [el('b', {}, s(x.ici)), ' ici, ', el('b', {}, s(x.europe)), ' là-bas. ', s(x.note)]), sec('Au bar', met, (c) => [c.texte]),
    !r ? el('p.vide', {}, 'Bilan fait à partir de tes notes. L’analyse détaillée de tes phrases demande les conversations improvisées.') : null,
    el('div.rangee', {}, rep ? bouton('Reprendre un moment difficile', () => fermerPanneau('reprise')) : null, bouton('Rentrer chez toi', () => fermerPanneau('fin'), 'plein')));
  for (;;) { const c = await panneau(`Fin du quart, jour ${e.jour}`, corps, { fermable: false, classe: 'large' }); if (c !== 'reprise') break; await reprendre(rep); }
  for (const f of e.faits.filter((x) => /^(Livraison|Erreur|Le joueur a réussi)/.test(x))) for (const id of ['genevieve', 'maude']) memoriser(id, [f.replace('le joueur', e.prenom)]); // l'équipe s'en souviendra
  e.bilans.push({ jour: e.jour, date: S.dateLocale(), mot: s(jour.mot).slice(0, 300) }); e.bilans = e.bilans.slice(-120); e.dernierJourReel = S.dateLocale(); e.jour++; e.etape = 0; e.journal = []; e.faits = e.faits.slice(-3).map((f) => (f.startsWith('Hier') ? f : 'Hier ou avant : ' + f)); e.observations = []; e.meteo = null; e.convo = e.sous = null; delete e.drapeaux.tirs; for (const k of ['2 %', 'avoine', 'amande']) e.stock[k] = Math.max(e.stock[k], 6); e.stock.croissant = e.stock['croissant-amandes'] = 12; if (e.stock.espresso < 3) e.stock.espresso += 12; sauver();
}
function bilanLocal() {
  const mots = Object.entries(e.lexique).filter(([id, v]) => LEXIQUE[id] && v.dernier === e.jour).slice(0, 5), dits = e.journal.filter((x) => x.moi), long = [...dits].sort((a, b) => b.moi.length - a.moi.length)[0], court = dits.filter((x) => x.moi.length > 1).sort((a, b) => a.moi.length - b.moi.length)[0], k = court ? e.journal.indexOf(court) : -1;
  return { mot: `Tu as pris la parole ${dits.length} fois ce matin. ${e.drapeaux.livraison === 'signe' && e.jour === 1 ? 'La livraison t’a échappé, ça arrive à tout le monde une fois.' : 'Le café tourne, et tu commences à en connaître les bruits.'}`,
    expressions: mots.map(([id, v]) => ({ texte: v.mot || LEXIQUE[id].sens, sens: `${LEXIQUE[id].sens}. ${LEXIQUE[id].note}` })), ameliorations: e.observations.filter((o) => o.type === 'erreur').slice(0, 4).map((o) => ({ dit: o.extrait, mieux: o.mieux, pourquoi: o.pourquoi || '', genre: 'faute' })),
    bons: e.observations.filter((o) => o.type === 'reussite').slice(0, 3).map((o) => ({ extrait: o.extrait, pourquoi: o.pourquoi || '' })).concat(long && !e.observations.length ? [{ extrait: long.moi, pourquoi: 'Ta réplique la plus développée de la journée.' }] : []),
    differences: [{ ici: '« pour emporter »', europe: '« à emporter »', note: 'La question du comptoir : « Pour ici ou pour emporter? »' }], reprise: k > 0 && e.journal[k - 1].dit ? { pnj: court.pnj, contexte: 'Ta réponse la plus courte de la journée. Tu peux lui en donner un peu plus.', replique: e.journal[k - 1].dit } : null };
}
async function reprendre(rep) {
  await T.entrer(rep.pnj, { x: 1050 }); await recit(rep.contexte, 'On y retourne'); parler(rep.pnj, rep.replique); const i = e.journal.findIndex((x) => x.dit === rep.replique), avant = i >= 0 ? e.journal[i + 1]?.moi : '';
  const r = await demander({ partir: true }); if (r.texte) { const j = await jugerReprise(rep, avant, r.texte); if (j?.reaction) { parler(rep.pnj, String(j.reaction)); await continuer(); await recit(`${j.retour || ''}${j.option ? ` Autre façon : « ${j.option} »` : ''}`, 'Dans ton carnet'); } else await recit(avant ? `Ce matin, tu avais dit : « ${avant} » Compare les deux. Laquelle te ressemble le plus?` : 'C’est dit. La deuxième fois est toujours plus facile.', 'Dans ton carnet'); }
  fermerBulle(); await T.sortir(rep.pnj, true); T.viser(1450, 700, 1.25);
}

/** Joue la journée à partir de l'étape sauvegardée. */
export async function jouer(journee) {
  const etapes = journee.etapes; let i = Math.min(e.etape || 0, etapes.length - 1);
  if (i > 0 && etapes[i].type !== 'scene') { // reprise : on remonte au décor en cours et on replace les gens
    let d = i; while (d > 0 && etapes[d].type !== 'scene') d--; if (etapes[d].type === 'scene') await poserScene(etapes[d]); for (let k = d + 1; k < i; k++) { if (etapes[k].type === 'entre') await T.entrer(etapes[k].pnj, { ...etapes[k], par: 'fondu' }); if (etapes[k].type === 'dit') derniereReplique = valeur(etapes[k].texte); }
  }
  for (; i < etapes.length; i++) { e.etape = i; sauver(); await ETAPES[etapes[i].type](etapes[i]); if (etapes[i].type === 'bilan') return; }
}
