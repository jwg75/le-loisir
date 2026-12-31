// La caisse : une tablette. On touche les articles, on choisit le lait et le format, on encaisse, on rend la monnaie. Puis la réception des boîtes.
import { MENU, article, ligne, SUPPLEMENT } from '../content/menu.js';
import { addition, argent, LAITS, comptant } from './simulation.js';
import { el, bouton, panneau, fermerPanneau } from './ui.js';
import { son } from './audio.js';
const maj = (t) => t[0].toUpperCase() + t.slice(1), LIEN = [['Cafés', ['espresso', 'allonge', 'filtre']], ['Avec lait', ['cortado', 'flat', 'cappuccino', 'latte']], ['À manger', ['croissant', 'croissant-amandes']]];

/** Prend une commande. Résout { lignes, total, erreurCaisse } ou null si on quitte. */
export function poinconner({ client, enComptant = false, billets = [] }) {
  const lignes = []; let choix = null, emporter = null, etape = 'saisie', rendu = 0; const corps = el('div.caisse');
  const facture = (a) => el('div.facture', {}, el('p.nom', {}, client || 'Aucun client'), lignes.length ? el('ul', {}, lignes.map((l, i) => el('li', {}, el('span', {}, article(l.id).nom, l.lait ? el('small', {}, maj(LAITS[l.lait].nom)) : null), el('span', {}, argent(l.prix)), etape === 'saisie' ? el('button.retirer', { type: 'button', 'aria-label': `Retirer ${article(l.id).nom}`, onclick: () => { lignes.splice(i, 1); dessiner(); } }, '×') : null))) : el('p.vide', {}, client ? 'Touche un article pour commencer.' : 'Personne ne commande pour l’instant.'),
    el('dl', {}, [['Sous-total', a.sous], ['TPS', a.tps], ['TVQ', a.tvq]].map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, argent(v)))), el('div.total', {}, el('dt', {}, 'Total'), el('dd', {}, argent(a.total)))));
  const dessiner = () => {
    const a = addition(lignes); let gauche;
    if (etape === 'saisie') gauche = el('div.saisie', {}, LIEN.map(([t, ids]) => el('section', {}, el('h3', {}, t), el('div.touches', {}, ids.map((id) => { const m = article(id); return el('button' + (choix === id ? '.choisi' : ''), { type: 'button', disabled: !client, onclick: () => { son('tasse', 0.15); if (m.lait) choix = id; else { choix = null; lignes.push(ligne({ id })); } dessiner(); } }, el('b', {}, m.nom), el('small', {}, argent(m.prix))); })), choix && ids.includes(choix) ? el('div.laits', { role: 'group', 'aria-label': 'Quel lait?' }, Object.entries(LAITS).map(([id, l]) => bouton(maj(l.nom) + (SUPPLEMENT[id] ? ` +${argent(SUPPLEMENT[id])}` : ''), () => { lignes.push(ligne({ id: choix, lait: id })); choix = null; dessiner(); }, 'plein'))) : null)),
      el('div.format', { role: 'group', 'aria-label': 'Format' }, [['Pour ici', false], ['Pour emporter', true]].map(([t, v]) => el('button', { type: 'button', disabled: !client, 'aria-pressed': String(emporter === v), onclick: () => { emporter = v; dessiner(); } }, t))));
    else if (etape === 'carte') gauche = el('div.paiement', {}, el('p.gros', {}, argent(a.total)), el('p', {}, 'Tends le terminal. La carte passe sans contact.'), el('div.onde', { 'aria-hidden': 'true' }));
    else { const c = comptant(a.total); gauche = el('div.paiement', {}, el('p', {}, `On te donne ${argent(c.donne)}. Le total arrondi est ${argent(c.du)}.`), el('p.gros', {}, 'À rendre : ', el('output', { id: 'a-rendre' }, argent(rendu))), el('div.monnaie', {}, [20, 10, 5, 2, 1, 0.25, 0.1, 0.05].map((v) => bouton(v >= 1 ? `${v} $` : `${Math.round(v * 100)} ¢`, () => { rendu = Math.round((rendu + v) * 100) / 100; son('tasse', 0.2); dessiner(); }))), el('div.rangee', {}, bouton('Recommencer', () => { rendu = 0; dessiner(); }), bouton('Rendre la monnaie', () => fermerPanneau({ lignes: lignes.map((l) => ({ ...l, emporter })), total: a.total, erreurCaisse: Math.round((rendu - c.rendre) * 100) / 100 }), 'plein'))); }
    corps.replaceChildren(gauche, el('div.droite', {}, facture(a), etape === 'saisie' ? Object.assign(bouton('Encaisser', () => { if (enComptant) { etape = 'comptant'; dessiner(); } else { etape = 'carte'; dessiner(); son('vibre', 0.5); setTimeout(() => fermerPanneau({ lignes: lignes.map((l) => ({ ...l, emporter })), total: a.total, erreurCaisse: 0 }), 1300); } }, 'plein'), { disabled: !lignes.length || emporter === null }) : null, billets.length && etape === 'saisie' ? el('p.vide', {}, `${billets.length} ${billets.length > 1 ? 'billets' : 'billet'} en préparation.`) : null));
  };
  dessiner(); return panneau('Caisse', corps, { fermable: true, classe: 'large tablette' }).then((r) => r || null);
}

/** Réception : résout { signe: bool, ouvertes: n }. */
export async function recevoir() {
  const boites = [{ n: 1, sacs: 'Cabane', type: 'espresso, mélange Brésil et Éthiopie', ouverte: false }, { n: 2, sacs: 'Débâcle', type: 'filtre, Éthiopie lavé, rôti pâle', ouverte: false }]; const corps = el('div.reception');
  const dessiner = () => corps.replaceChildren(
    el('div.papier', {}, el('h3', {}, 'Bon de livraison'), el('p', {}, 'Torréfaction Bassin, commande 2291'), el('table', {}, el('tbody', {}, el('tr', {}, el('th', { scope: 'row' }, 'Commandé'), el('td', {}, '12 × 1 kg Cabane, espresso, en grains')), el('tr', {}, el('th', { scope: 'row' }, 'Livré'), el('td', {}, '2 boîtes, 12 kg')))), el('p.signature', {}, 'Reçu par')),
    el('div.boites', {}, boites.map((b) => el('button' + (b.ouverte ? '.ouverte' : ''), { type: 'button', 'aria-expanded': String(b.ouverte), onclick: () => { if (!b.ouverte) { b.ouverte = true; son('clac', 0.4); dessiner(); } } }, el('b', {}, b.ouverte ? `Boîte ${b.n}, ouverte` : `Ouvrir la boîte ${b.n}`), b.ouverte ? el('span.sacs', {}, Array.from({ length: 6 }, () => el('i' + (b.sacs === 'Débâcle' ? '.pale' : ''), {}, b.sacs))) : null, b.ouverte ? el('small', {}, `6 × 1 kg ${b.sacs}. Étiquette : ${b.type}.`) : null))),
    el('div.rangee', {}, bouton('Signer', () => fermerPanneau({ signe: true, ouvertes: boites.filter((b) => b.ouverte).length })), bouton('Attends, il y a un problème', () => fermerPanneau({ signe: false, ouvertes: boites.filter((b) => b.ouverte).length }))));
  dessiner(); return panneau('Deux boîtes sur la table', corps, { fermable: false, classe: 'large' });
}
