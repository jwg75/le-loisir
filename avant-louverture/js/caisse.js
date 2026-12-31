// La caisse et la table de livraison : deux panneaux où l'on peut vraiment se tromper.
import { e, sauver } from './etat.js';
import { MENU, article, ligne, SUPPLEMENT } from '../content/menu.js';
import { addition, argent, LAITS } from './simulation.js';
import { el, bouton, panneau, fermerPanneau } from './ui.js';
import { son } from './audio.js';

/** Poinçonner une commande. Résout la liste des articles saisis. */
export async function poinconner(client) {
  const lignes = []; let choix = null, emporter = null; const corps = el('div.caisse');
  const dessiner = () => {
    const a = addition(lignes);
    corps.replaceChildren(
      el('div.touches', {}, MENU.map((m) => bouton(m.nom, () => { son('tasse', 0.15); if (m.lait) { choix = m.id; dessiner(); } else { lignes.push(ligne({ id: m.id })); dessiner(); } }, choix === m.id ? 'choisi' : '')),
        choix ? el('div.laits', {}, el('p', {}, `${article(choix).nom} : quel lait?`), Object.entries(LAITS).map(([id, l]) => bouton(l.nom[0].toUpperCase() + l.nom.slice(1) + (SUPPLEMENT[id] ? ` + ${argent(SUPPLEMENT[id])}` : ''), () => { lignes.push(ligne({ id: choix, lait: id })); choix = null; dessiner(); }))) : null),
      el('div.facture', {}, el('p.nom', {}, client),
        lignes.length ? el('ul', {}, lignes.map((l, i) => el('li', {}, el('span', {}, article(l.id).nom, l.lait ? el('small', {}, LAITS[l.lait].nom) : null), el('span', {}, argent(l.prix)), bouton('×', () => { lignes.splice(i, 1); dessiner(); }, 'retirer')))) : el('p.vide', {}, 'Rien encore. Touche un article.'),
        el('div.format', { role: 'group', 'aria-label': 'Format' }, [['Pour ici', false], ['Pour emporter', true]].map(([t, v]) => el('button', { type: 'button', 'aria-pressed': String(emporter === v), onclick: () => { emporter = v; dessiner(); } }, t))),
        el('dl', {}, [['Sous-total', a.sous], ['TPS 5 %', a.tps], ['TVQ 9,975 %', a.tvq]].map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, argent(v)))), el('div.total', {}, el('dt', {}, 'Total'), el('dd', {}, argent(a.total)))),
        Object.assign(bouton('Encaisser', () => fermerPanneau(lignes.map((l) => ({ ...l, emporter }))), 'plein'), { disabled: !lignes.length || emporter === null })));
    corps.querySelectorAll('.retirer').forEach((b, i) => b.setAttribute('aria-label', `Retirer ${article(lignes[i].id).nom}`));
  };
  dessiner(); const r = await panneau('Caisse', corps, { fermable: false, classe: 'large' }); sauver(); return r;
}

/** Réception : résout { signe: bool, ouvertes: n }. */
export async function recevoir() {
  const boites = [{ n: 1, sacs: 'Cabane', type: 'espresso, mélange Brésil et Éthiopie', ouverte: false }, { n: 2, sacs: 'Débâcle', type: 'filtre, Éthiopie lavé, rôti pâle', ouverte: false }]; const corps = el('div.reception');
  const dessiner = () => corps.replaceChildren(
    el('div.papier', {}, el('h3', {}, 'Bon de livraison'), el('p', {}, 'Torréfaction Bassin, commande 2291'), el('table', {}, el('tbody', {}, el('tr', {}, el('th', { scope: 'row' }, 'Commandé'), el('td', {}, '12 × 1 kg Cabane, espresso, en grains')), el('tr', {}, el('th', { scope: 'row' }, 'Livré'), el('td', {}, '2 boîtes, 12 kg')), el('tr', {}, el('th', { scope: 'row' }, 'Remarques'), el('td', {}, '')))), el('p.signature', {}, 'Reçu par')),
    el('div.boites', {}, boites.map((b) => el('button' + (b.ouverte ? '.ouverte' : ''), { type: 'button', 'aria-expanded': String(b.ouverte), onclick: () => { if (!b.ouverte) { b.ouverte = true; son('clac', 0.4); dessiner(); } } }, el('b', {}, b.ouverte ? `Boîte ${b.n}, ouverte` : `Ouvrir la boîte ${b.n}`), b.ouverte ? el('span.sacs', {}, Array.from({ length: 6 }, () => el('i' + (b.sacs === 'Débâcle' ? '.pale' : ''), {}, b.sacs))) : null, b.ouverte ? el('small', {}, `6 × 1 kg ${b.sacs}. Étiquette : ${b.type}.`) : null))),
    el('div.rangee', {}, bouton('Signer', () => fermerPanneau({ signe: true, ouvertes: boites.filter((b) => b.ouverte).length })), bouton('Attends, il y a un problème', () => fermerPanneau({ signe: false, ouvertes: boites.filter((b) => b.ouverte).length }))));
  dessiner(); return panneau('Deux boîtes sur la table', corps, { fermable: false, classe: 'large' });
}
