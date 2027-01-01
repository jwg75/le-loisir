// Ambiance et bruitages. Rien ne joue avant le premier geste du joueur (règle des navigateurs).
import { e } from './etat.js';
const FICHIERS = ['cafe', 'rue', 'pompe', 'moulin', 'vapeur', 'porte', 'tasse', 'clac', 'cogne', 'vibre'];
const FORCE = { cafe: 2.2, rue: 0.35, pompe: 0.6, moulin: 0.5, vapeur: 1, porte: 1.6, tasse: 1.5, clac: 1.6, cogne: 1.2, vibre: 0.25 };
let ctx, maitre; const tampons = {}; let ambiance = null, voulue = null;
export async function reveiller() {
  if (ctx) { ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); maitre = ctx.createGain(); maitre.connect(ctx.destination); regler();
  await Promise.all(FICHIERS.map(async (f) => { try { tampons[f] = await ctx.decodeAudioData(await (await fetch(`assets/sons/${f}.mp3`)).arrayBuffer()); } catch { /* un son manquant ne bloque rien */ } }));
  if (voulue) fond(...voulue);
}
export const regler = () => { if (maitre) maitre.gain.setTargetAtTime(e.reglages.ambiance, ctx.currentTime, 0.1); };
function source(nom, vol, boucle) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = tampons[nom]; s.loop = boucle; g.gain.value = vol * FORCE[nom]; s.connect(g).connect(maitre); return { s, g, vol: vol * FORCE[nom] };
}
export function son(nom, vol = 1) { if (ctx && tampons[nom]) source(nom, vol, false).s.start(); }
export function fond(nom, vol = 0.3) {
  voulue = [nom, vol]; if (!ctx || !tampons[nom]) return;
  if (ambiance?.nom === nom) { ambiance.g.gain.setTargetAtTime(vol * FORCE[nom], ctx.currentTime, 0.8); return; }
  ambiance?.g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); ambiance?.s.stop(ctx.currentTime + 3);
  const a = source(nom, 0, true); a.g.gain.setTargetAtTime(vol * FORCE[nom], ctx.currentTime + 0.1, 0.8); a.s.start(); ambiance = { ...a, nom };
}
/** Son tenu (pompe, moulin, vapeur). Retourne { doser(v, vitesse), arreter() }. */
export function tenir(nom, vol = 1) {
  if (!ctx || !tampons[nom]) return { doser() {}, arreter() {} };
  const a = source(nom, 0, true); a.s.loopStart = 0.6; a.s.loopEnd = Math.max(1, a.s.buffer.duration - 0.8);
  a.g.gain.setTargetAtTime(a.vol || vol * FORCE[nom], ctx.currentTime, 0.05); a.s.start(0, 0.2); let fini = false;
  return { doser(v, r = 1) { a.g.gain.setTargetAtTime(v * FORCE[nom], ctx.currentTime, 0.08); a.s.playbackRate.setTargetAtTime(r, ctx.currentTime, 0.1); },
    arreter() { if (fini) return; fini = true; a.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); a.s.stop(ctx.currentTime + 0.6); } };
}
/** Baisse l'ambiance pendant qu'on parle. */
export const baisser = (oui) => { if (ambiance && voulue) ambiance.g.gain.setTargetAtTime(voulue[1] * FORCE[ambiance.nom] * (oui ? 0.45 : 1), ctx.currentTime, 0.3); };
/** Sonnerie du poste fixe, synthétisée : deux coups brefs. */
export function sonnerie(vol = 0.5) { if (!ctx) return; for (const d of [0, 0.45]) for (const f of [880, 1108]) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * 0.09, t + 0.02); g.gain.setValueAtTime(vol * 0.09, t + 0.28); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42); o.connect(g).connect(maitre); o.start(t); o.stop(t + 0.45); } }
