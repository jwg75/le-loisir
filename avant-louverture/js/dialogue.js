// Mène une conversation : ouverture, réponse libre du joueur, réplique du personnage, jusqu'à ce que la scène soit jouée.
import { e, sauver, memoriser, ajuster } from './etat.js';
import { repondre, iaExiste } from './ia.js';
import { parler, remontrer, penser, demander, continuer, fermerBulle, reconnaitre, annoncer } from './ui.js';
const valeur = (t) => (typeof t === 'function' ? t(e) : t);
export async function converser(conv) {
  const c = { ...conv, brief: valeur(conv.brief), secours: conv.secours || [] }, { pnj } = c, max = c.max || 5;
  const repris = e.convo?.id === c.id && c.id ? e.convo : null;
  const tours = repris?.tours || [], atteints = new Set(repris?.atteints || []); let essais = tours.filter((t) => t.moi != null).length, issu = tours.map((t) => t.moi).filter(Boolean);
  const garder = () => { if (c.id) e.convo = { id: c.id, tours, atteints: [...atteints] }; sauver(); };
  const ajouter = (t) => { tours.push(t); e.journal.push({ ...t, pnj }); };
  let ouverture = valeur(c.ouverture);
  if (repris?.tours.length) { const d = tours.findLast((t) => t.dit); if (d) parler(pnj, d.dit); }
  else {
    if (c.precedent) { tours.push({ pnj, dit: c.precedent }); remontrer(pnj, c.precedent); } // réplique déjà affichée juste avant
    else {
      if (!ouverture) { penser(pnj); ouverture = (await repondre({ pnj, conv: c, tours, restants: c.buts || [] }))?.replique || c.secours[0]; if (!conv.ouverture && !iaExiste()) c.secours = c.secours.slice(1); }
      parler(pnj, ouverture); ajouter({ pnj, dit: ouverture });
    }
    garder();
  }
  for (;;) {
    const r = await demander({ pistes: c.pistes, partir: c.libre || (essais > 0 && !c.id), sortie: c.sortie });
    if (r.partir) break;
    essais++; issu.push(r.texte); ajouter({ moi: r.texte, pnj }); reconnaitre(r.texte); ajuster(/\b(pardon|répéte[rz]?|répète|comprends? pas|moins vite|plus lentement)\b/i.test(r.texte) ? -0.07 : r.texte.split(/\s+/).length >= 8 ? 0.03 : 0.008); garder(); penser(pnj);
    const restants = (c.buts || []).filter((b) => !atteints.has(b.id)), derniers = essais >= max;
    let rep = await repondre({ pnj, conv: c, tours, restants, derniers });
    if (rep) {
      rep.atteints.forEach((id) => atteints.add(id)); memoriser(pnj, rep.souvenirs); e.relations[pnj] = Math.max(-6, Math.min(10, (e.relations[pnj] || 0) + rep.lien));
      for (const o of rep.langue) { e.observations.push({ ...o, pnj }); if (o.type === 'erreur') ajuster(-0.015); if (o.type === 'erreur' && o.mieux) { e.erreurs.push({ dit: o.extrait, mieux: o.mieux, pourquoi: o.pourquoi || '', jour: e.jour }); e.erreurs = e.erreurs.slice(-40); } }
    } else {
      if (iaExiste() && !converser.averti) { converser.averti = true; annoncer('L’improvisation est en pause un instant. La scène continue avec les répliques écrites.'); }
      const repeter = /\b(pardon|répéter|répète|répétez|comprends? pas|quoi)\b/i.test(r.texte) && r.texte.length < 60;
      if (repeter && tours.filter((t) => t.dit).length) rep = { replique: 'Oui, oui, je répète. ' + tours.findLast((t) => t.dit).dit, fin: false };
      else { const i = Math.min(c.i ?? essais - 1, c.secours.length - 1); c.i = i + 1; if (restants[0]) atteints.add(restants[0].id); rep = { replique: c.secours[i] || 'C’est bon, on s’en reparle.', fin: c.i >= c.secours.length }; }
    }
    parler(pnj, rep.replique); ajouter({ pnj, dit: rep.replique });
    const manque = (c.buts || []).some((b) => !b.facultatif && !atteints.has(b.id)); garder();
    if (derniers || (rep.fin && (!manque || essais >= max - 1 || !iaExiste())) || (!manque && !/\?\s*$/.test(rep.replique) && essais >= Math.min(2, max))) { await continuer(); break; }
  }
  e.convo = null; fermerBulle(); sauver();
  return { atteints, dits: issu, tours };
}
export async function direEtAttendre(pnj, texte, note = true) { parler(pnj, texte); if (note) e.journal.push({ pnj, dit: texte }); await continuer(); fermerBulle(); }
