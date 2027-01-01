// Anglais à la demande et transcription. Ordre : traductions écrites, modèle local installé, puis modèle de conversation. Le journal intime ne passe jamais par un service distant.
import { plat } from './analyse.js';
let cat = {}, mots = {}, pipeT = null, pipeO = null, infos = null, distant = null; const cache = new Map();
export const etatLangue = { catalogue: 0, traducteur: 'absent', oreille: 'absente' };
const cle = (t) => t.replace(/[’`]/g, "'").replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
export async function brancherLangue() {
  try { const d = await (await fetch('content/anglais.json')).json(); for (const [f, a] of Object.entries(d.phrases)) cat[cle(f)] = a; for (const [f, a] of Object.entries(d.mots)) mots[plat(f)] = a; etatLangue.catalogue = Object.keys(cat).length + Object.keys(mots).length; } catch { /* le jeu reste jouable */ }
  try { const r = await fetch('modeles/pret.json'); if (r.ok) { infos = await r.json(); if (infos.traducteur) etatLangue.traducteur = 'installé'; if (infos.oreille) etatLangue.oreille = 'installée'; } } catch { /* modèles non installés */ }
}
export const brancherDistant = (f) => { distant = f; }; export const oreillePrete = () => etatLangue.oreille !== 'absente';
let lib = null; const moteurLocal = async () => { if (!lib) { lib = await import('../modeles/transformers.min.js'); const v = lib.env; v.allowRemoteModels = false; v.allowLocalModels = true; v.localModelPath = new URL('modeles/', document.baseURI).href; v.backends.onnx.wasm.wasmPaths = new URL('modeles/ort/', document.baseURI).href; v.backends.onnx.wasm.numThreads = 1; } return lib; };
export async function traducteurLocal(t) { pipeT ??= (await moteurLocal()).pipeline('translation', 'opus-mt-fr-en', { dtype: 'q8', device: 'wasm' }); const p = await pipeT; etatLangue.traducteur = 'prêt'; return (await p(t))[0].translation_text; }
/** Son 16 kHz mono → texte français. Le son n'est pas gardé. */
export async function transcrire(onde) { pipeO ??= (await moteurLocal()).pipeline('automatic-speech-recognition', 'whisper-base', { dtype: 'q8', device: 'wasm' }); const p = await pipeO; etatLangue.oreille = 'prête'; return (await p(onde, { language: 'french', task: 'transcribe' })).text.trim(); }
const ecrit = (t) => cat[cle(t)] ?? cat[cle(t).replace(/[.!?…]+$/, '')] ?? null;
export const phrases = (t) => (t.match(/[^.!?…\n]+[.!?…]*\s?»?|\n+/g) || [t]).filter((x) => x.length);
/** → { en, source:'écrit'|'mot'|'local'|'modèle', approx } ou null. */
export async function traduire(texte, { contexte = '', prive = false } = {}) {
  const t = texte.trim(); if (!t) return null; const c = ecrit(t); if (c) return { en: c, source: 'écrit' }; const k = t + '|' + contexte; if (cache.has(k)) return cache.get(k);
  const court = t.split(/\s+/).length <= 3, m = mots[plat(t).replace(/^(l'|d'|j'|qu'|n'|s'|c'|m'|t')/, '').replace(/[.,;:!?«»]/g, '').trim()] || mots[plat(t).replace(/[.,;:!?«»]/g, '').trim()]; if (court && m) return { en: m, source: 'mot' };
  const P = phrases(t), L = P.map((p) => (/^\n+$/.test(p) ? p : ecrit(p))); let r = null; if (P.length > 1 && L.every((x) => x != null)) r = { en: L.map((x) => (/^\n+$/.test(x) ? x : x + ' ')).join('').trim(), source: 'écrit' };
  if (!r && etatLangue.traducteur !== 'absent') { try { const R = []; for (let i = 0; i < P.length; i++) R.push(L[i] ?? (/[a-zà-ÿ]/i.test(P[i]) ? await traducteurLocal(P[i].trim()) : P[i])); r = { en: R.map((x) => (/^\n+$/.test(x) ? x : x + ' ')).join('').trim(), source: 'local', approx: court }; } catch (x) { console.warn('traducteur', x.message); etatLangue.traducteur = 'absent'; } }
  if (!r && distant && !prive) { const en = await distant(t, contexte); if (en) r = { en, source: 'modèle', approx: court }; }
  if (!r) { const W = t.split(/(\s+)/).map((w) => mots[plat(w).replace(/[.,;:!?«»]/g, '').replace(/^(l'|d'|j'|qu'|n'|s'|c')/, '')] || null).filter(Boolean); if (W.length && !court) r = { en: W.join(' · '), source: 'mot', approx: true }; } if (r) cache.set(k, r); return r;
}
