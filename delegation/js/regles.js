// Logique pure de la journée : ce qui marche, ce qui bloque, et ce qui arrive deux semaines plus tard. Aucun affichage.
export const CODE = 'VIS-0215';
export const PLAFONDS = { vols: 2400, hotel: 240, route: 700 };
const plat = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
export const nomsExacts = (noms = []) => [['MORITA', 'KENJI'], ['FUJIMOTO', 'AYA'], ['SANO', 'DAICHI']].every((m) => noms.some((n) => { const x = plat(n).split(/[^A-Z]+/).filter(Boolean); return x.length === 2 && m.every((k) => x.includes(k)); }));
export const codeValide = (c) => plat(c).replace(/\s/g, '') === CODE;
/** Le premier problème d'une réservation, ou null. */
export function probleme(e, quoi) {
  if (quoi === 'vols') { const v = e.vols; if (!v) return 'absent'; if (!nomsExacts(v.noms)) return 'noms'; if (v.prix > PLAFONDS.vols && !e.drap.derogation) return 'approbation'; if (v.id === 'court') return 'escale'; if (v.arrMin > 1080) return 'tard'; return null; }
  if (quoi === 'hotel') { const h = e.hotel; if (!h) return 'absent'; if (h.du !== 15 || h.au !== 19 || h.chambres !== 3) return 'dates'; if (h.prix > PLAFONDS.hotel && !e.drap.derogation) return 'approbation'; if (!h.ascenseur) return 'escalier'; if (h.marche > 10) return 'loin'; return null; }
  if (quoi === 'route') { const r = e.minibus; if (!r) return 'absent'; if (r.id === 'auto') return 'conducteur'; if (r.prix > PLAFONDS.route && !e.drap.derogation) return 'approbation'; return null; }
  if (quoi === 'souper') { const s = e.souper; if (!s.ok) return 'absent'; if (s.nombre && s.nombre !== 5) return 'nombre'; if (s.heure && s.heure !== '19 h') return 'heure'; if (!e.drap.resto_vege) return 'vege'; return null; }
  const r = e.reunions[quoi]; if (!r) return 'absent';
  if (r.salle === 'bouleau' || r.salle === 'epinette') return 'petite';
  if (quoi === 'demarrage') { if (r.jour !== 16) return 'jour'; if (r.debut < 600) return 'tot'; if (r.debut >= 720) return 'dentiste'; if (r.duree < 90) return 'courte'; }
  if (quoi === 'bilan' && (r.jour !== 18 || r.debut < 720 || r.debut + r.duree > 900)) return 'jour';
  return null;
}
export const RUBRIQUES = [['vols', 'Vols'], ['hotel', 'Hôtel'], ['souper', 'Souper du lundi'], ['demarrage', 'Rencontre du mardi'], ['route', 'Transport du mercredi'], ['bilan', 'Bilan du jeudi'], ['itineraire', 'Itinéraire envoyé']];
/** Le dossier montre ce qui est réservé ou en attente, jamais « mauvais choix » : ça, on le découvre par les gens. */
export const statut = (e, q) => { if (q === 'itineraire') return e.drap.itineraire ? 'fait' : 'rien'; const p = probleme(e, q); return p === 'absent' ? 'rien' : p === 'approbation' ? 'attente' : 'fait'; };
export const complet = (e) => RUBRIQUES.every(([q]) => statut(e, q) === 'fait');

export const SALLES = { erable: { nom: 'Érable', places: 10, ecran: true }, bouleau: { nom: 'Bouleau', places: 4, ecran: true }, epinette: { nom: 'Épinette', places: 6, ecran: false } };
export const JOURS = { 15: 'Lundi 15', 16: 'Mardi 16', 17: 'Mercredi 17', 18: 'Jeudi 18', 19: 'Vendredi 19' };
export function occupations(e, jour) {
  const o = { 15: [['erable', 780, 900, 'Ventes']], 16: [[e.drap.salle_cedee ? 'bouleau' : 'erable', 540, 720, 'Marc-Antoine Roy'], ['bouleau', 780, 900, 'Ressources humaines'], ['epinette', 540, 600, 'Production']], 17: [['bouleau', 600, 720, 'Finances']], 18: [['erable', 540, 660, 'Production'], ['epinette', 780, 840, 'Ventes']], 19: [['erable', 600, 720, 'Direction']] }[jour].map(([salle, a, b, qui]) => ({ salle, a, b, qui }));
  for (const [id, r] of Object.entries(e.reunions)) if (r.jour === jour) o.push({ salle: r.salle, a: r.debut, b: r.debut + r.duree, qui: id === 'bilan' ? 'Bilan, Tokyo' : 'Démarrage, Tokyo', moi: id });
  return o;
}
/** Qui occupe déjà la salle à cette heure-là? */
export const conflit = (e, id, r) => occupations(e, r.jour).find((o) => o.moi !== id && o.salle === r.salle && r.debut < o.b && r.debut + r.duree > o.a)?.qui || null;

/** Lit une réservation de restaurant dans une phrase, quand l'IA n'est pas là pour le faire. */
export function lireSouper(texte) {
  const s = texte.toLowerCase().replace(/lundi (?:le )?(?:15|quinze)|(?:15|quinze) février/g, ''), out = {};
  const h = s.match(/\b(\d{1,2}) ?(?:h|heures)(?: ?(30|et demie))?|\b(sept|huit|dix-neuf|vingt) heures( et demie| trente)?/);
  if (h) { let n = h[1] ? +h[1] : { sept: 7, huit: 8, 'dix-neuf': 19, vingt: 20 }[h[3]]; if (n < 12) n += 12; out.heure = `${n} h${h[2] || h[4] ? ' 30' : ''}`; }
  const m = (h ? s.replace(h[0], '') : s).match(/\b(\d{1,2}|deux|trois|quatre|cinq|six|sept|huit)\b/);
  if (m) out.nombre = { deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8 }[m[1]] ?? +m[1];
  return out;
}

/** La semaine du 15 février, telle qu'elle se passe vraiment selon tes choix. */
export function epilogue(e) {
  const p = (q) => probleme(e, q), L = [];
  L.push(['Lundi', { absent: 'À dix jours du départ, il n’y avait toujours pas de billets. Naoko a passé une soirée au téléphone et a payé le triple.', noms: 'À Haneda, un nom ne correspondait pas au passeport. Quarante minutes de discussion au comptoir, puis ils ont embarqué les derniers.', approbation: 'Solange n’a jamais eu sa raison, et les billets ont été annulés. Naoko en a trouvé d’autres à la dernière minute.', escale: 'À Toronto, M. Morita a vu l’avion partir de l’autre côté de la vitre. Ils sont arrivés à 22 h 15.', tard: 'Ils sont arrivés à 20 h 40, épuisés. M. Sano s’est endormi dans le taxi.' }[p('vols')] ?? 'Les trois sont arrivés à l’heure, avec leurs bagages. Luc les attendait avec un carton où leurs noms étaient bien écrits.']);
  const retard = ['escale', 'tard', 'absent'].includes(p('vols'));
  L.push(['Lundi soir', retard && e.souper.ok ? 'Chez Odile, Luc et Naoko ont mangé à deux devant trois chaises vides. Karim a gardé la soupe au chaud aussi longtemps qu’il a pu.' : { absent: 'Personne n’avait réservé. Ils ont mangé des sous-marins à l’hôtel. M. Morita a trouvé ça « très local ».', nombre: 'La table n’avait pas le bon nombre de places. Karim a ajouté ce qu’il fallait, au milieu du passage.', heure: 'La réservation n’était pas à l’heure que Luc avait dite. On a pris l’apéro longtemps.', vege: 'Personne n’avait averti Karim pour Mme Fujimoto. Elle a mangé trois accompagnements avec le sourire.' }[p('souper')] ?? 'La table de cinq était prête à 19 h. Le chef avait préparé un plat de courge et de champignons pour Mme Fujimoto. Elle a demandé la recette.']);
  L.push(['À l’hôtel', { absent: 'Pas de chambres. Jade a trouvé deux canapés-lits et un miracle.', dates: 'La réservation ne correspondait pas au séjour. L’hôtel a fini par s’arranger, à l’heure où tout le monde voulait dormir.', approbation: 'La dépense n’était pas approuvée. Luc a sorti sa propre carte de crédit et en parle encore.', escalier: 'Trois étages, pas d’ascenseur, un genou blessé. M. Morita n’a rien dit. Haruka, si.', loin: 'Vingt-six minutes à pied dans la sloche. Dès le deuxième jour, tout le monde prenait des taxis.' }[p('hotel')] ?? 'Une chambre calme, un ascenseur, six à neuf minutes de marche. M. Morita a dormi neuf heures.']);
  L.push(['Mardi', { absent: 'Aucune salle. La rencontre a eu lieu dans la cuisinette, à côté du micro-ondes.', petite: 'Huit personnes dans une salle trop petite. M. Sano a suivi la présentation depuis le corridor.', jour: 'La rencontre n’était pas le bon jour. Luc a parlé de mémoire, sans ses diapos.', tot: 'À 9 h, il était 23 h à Tokyo. Deux personnes ont lutté contre le sommeil avec beaucoup de dignité.', dentiste: 'Luc a fait sa présentation avec la moitié du visage gelée par le dentiste.', courte: 'Il aurait fallu plus de temps. La discussion a continué debout dans le corridor.' }[p('demarrage')] ?? 'La grande salle, l’écran, dix heures passées. À la fin, M. Morita a posé quatre questions. Naoko dit que c’est très bon signe.']);
  L.push(['Mercredi', { absent: 'Il n’y avait pas de transport. La visite de l’usine s’est faite par vidéo, sur le téléphone de Luc.', conducteur: 'Luc a conduit la fourgonnette dans la poudrerie. Personne n’a parlé entre Louiseville et Trois-Rivières.', approbation: 'Deux taxis, neuf cent vingt dollars. Solange a imprimé la facture et l’a posée sur ton bureau, sans un mot.' }[p('route')] ?? 'Le chauffeur connaissait la 40 par cœur, même dans la poudrerie. Ils ont visité l’usine et rapporté chacun une rame de papier.']);
  if (p('bilan')) L.push(['Jeudi', 'Le bilan s’est fait entre deux portes, parce que la réunion n’était pas bien placée à l’horaire.']);
  const n = L.length - ['vols', 'souper', 'hotel', 'demarrage', 'route', 'bilan'].filter((q) => p(q)).length + (p('bilan') ? 1 : 0);
  L.push(['En avril', n >= 6 || (n >= 5 && !p('bilan')) ? 'Tokyo a choisi Trois-Rivières pour la nouvelle machine. Dans son courriel, M. Morita remercie « la personne qui a pensé à tout ».' : n >= 3 ? 'Tokyo demande une deuxième visite avant de décider. Luc veut que ce soit toi qui l’organises.' : 'La décision est reportée à l’automne. Naoko t’a apporté un café. « L’an passé, c’était pire », dit-elle.']);
  return L;
}
