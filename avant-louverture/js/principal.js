import { e, charger, sauver, effacer, brancherNuage, jourVerrouille } from './etat.js';
import { brancherIA, bulletin, iaExiste } from './ia.js';
import { brancherVoix, brancherDictee } from './voix.js';
import { $, el, bouton, fermerBulle, lieu, consigne, panneau, fermerPanneau } from './ui.js';
import { reveiller, fond } from './audio.js';
import * as T from './scene.js';
import { jouer } from './regie.js';
import { CHAPITRE1 } from '../content/chapitre1.js';
import { composerJournee } from '../content/journees.js';
import { hasard, meteoNormale, saison } from './simulation.js';
import './panneaux.js';

const APERCU = true; // aperçu publié : le premier quart s'arrête avant la leçon d'espresso
const delai = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms, undefined))]);
charger();
const ia = brancherIA(), nuage = brancherNuage(); brancherVoix(); brancherDictee();

async function titre() {
  document.body.classList.add('au-titre'); fermerBulle(); consigne(''); T.poserPoints([]);
  const s = saison(); await T.changerDecor(s === 'hiver' || e.jour === 1 ? 'rue' : s === 'automne' ? 'bar_automne' : 'bar_ete', { neige: s === 'hiver' || e.jour === 1 ? 1 : 0 });
  const z = $('titre-corps'); $('titre').hidden = false;
  if (jourVerrouille()) { z.replaceChildren(el('p', {}, `Le café est fermé pour toi aujourd’hui, ${e.prenom}. Ton prochain quart commence demain, à six heures et demie.`), el('p.discret', {}, e.bilans.at(-1)?.mot || '')); return; }
  if (e.prenom) { z.replaceChildren(el('p', {}, e.etape ? `Jour ${e.jour}. Ton quart est commencé.` : `Jour ${e.jour}. Le Palier ouvre à sept heures.`), bouton(e.etape ? 'Reprendre' : 'Commencer la journée', partir, 'plein')); return; }
  const f = el('form', { id: 'inscription', onsubmit: (ev) => { ev.preventDefault(); const p = $('prenom').value.trim(); if (!p) return; e.prenom = p.slice(0, 40); e.genre = new FormData(f).get('genre'); sauver(); partir(); } },
    el('label', { for: 'prenom' }, 'Ton prénom'), el('input', { id: 'prenom', name: 'prenom', autocomplete: 'given-name', required: true, maxlength: 40 }),
    el('fieldset', {}, el('legend', {}, 'On te parle'), [['f', 'au féminin'], ['m', 'au masculin'], ['n', 'sans accorder']].map(([v, t], i) => el('label', {}, el('input', { type: 'radio', name: 'genre', value: v, id: 'g-' + v, checked: i === 2 }), t))),
    el('button.plein', { type: 'submit' }, 'Pousser la porte'));
  z.replaceChildren(el('p', {}, 'Six heures du matin, l’hiver, Plateau-Mont-Royal. Un café cherche quelqu’un. Tout se passe en français, à voix haute ou au clavier, comme tu veux.'), f);
}
async function partir() {
  reveiller(); $('titre').hidden = true; document.body.classList.remove('au-titre'); await delai(ia, 6000);
  if (e.jour > 1 && !e.meteo) { consigne('Tu regardes dehors…'); const vrai = iaExiste() ? await delai(bulletin(), 25000) : null; e.meteo = vrai ? { ...vrai, note: vrai.evenement } : meteoNormale(new Date(), hasard(e.graine + e.jour)); sauver(); consigne(''); }
  if (e.jour === 1 && APERCU) {
    const fin = CHAPITRE1.etapes.findIndex((x) => x.type === 'espresso'); if ((e.etape || 0) < fin) await jouer({ ...CHAPITRE1, etapes: CHAPITRE1.etapes.slice(0, fin) });
    e.etape = fin; sauver(); const encore = await panneau('Fin de l’aperçu', el('div', {}, el('p', {}, 'La suite du quart (l’espresso, le lait, la caisse, les clients, le téléphone) arrive dans la prochaine version. Ta partie est gardée : tu reprendras ici.'), el('div.rangee', {}, bouton('Recommencer du début', () => fermerPanneau(true)), bouton('Fermer', () => fermerPanneau(false), 'plein'))), { fermable: false }); if (encore) effacer();
    fond('rue', 0.4); lieu('', ''); await titre(); return;
  }
  await jouer(e.jour === 1 ? CHAPITRE1 : composerJournee(e, e.meteo)); fond('rue', 0.4); lieu('', ''); T.theatre.tasses = []; await titre();
}
titre();
// Une partie plus avancée trouvée sur un autre appareil remplace l'écran titre, jamais une scène en cours.
nuage.then((plusRecent) => { if (plusRecent && !$('titre').hidden) titre(); });
addEventListener('pagehide', sauver);
window.__palier = { T, get e() { return e; } }; // pour les essais automatisés
