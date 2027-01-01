// Voix des personnages et écoute du joueur.
// Parole : la voix de Claude, ou une voix canadienne neuronale si l'appareil en a une. Jamais une voix de synthèse à l'ancienne, sauf si on la choisit : mieux vaut lire.
import { e } from './etat.js';
import { PERSONNAGES } from '../content/personnages.js';
import { baisser } from './audio.js';
/** Qui parle en ce moment : la scène s'en sert pour animer la bonne personne. */
export const etatVoix = { pnj: null, actif: false, jusqua: 0 };
const synth = window.speechSynthesis; let voix = [], tts = null, parle = 0;
const relire = () => { voix = synth?.getVoices?.() || []; };
relire(); synth?.addEventListener?.('voiceschanged', relire);
export async function brancherVoix() { try { tts = await window.claude?.use('tts') ?? null; } catch { tts = null; } }
const FEM = /amélie|amelie|chantal|sylvie|audrey|aurélie|marie|virginie|denise|eloise|gabrielle|female|femme/i, MASC = /nicolas|jean|antoine|thierry|thomas|henri|claude|liam|male|homme/i;
const NATURELLE = /\(natural\)|neural/i, RICHE = /natural|premium|enhanced|améliorée|neural|siri|google|online/i;
const pour = (loc) => voix.filter((v) => v.lang.replace('_', '-').toLowerCase() === loc.toLowerCase());
/** Une voix québécoise ne se remplace jamais en silence par une voix parisienne : sans elle, on lit. */
export function moteur(loc = 'fr-FR') {
  const r = e.reglages.voix; if (r === 'muet') return 'muet'; if (r === 'claude') return tts ? 'claude' : 'muet'; if (r === 'navigateur') return pour(loc).length ? 'navigateur' : 'muet';
  if (pour(loc).some((v) => NATURELLE.test(v.name))) return 'navigateur'; return tts ? 'claude' : 'muet';
}
export const decrireVoix = () => ['fr-FR', 'fr-CA'].map((l) => `${l === 'fr-FR' ? 'Paris' : 'Québec'} : ${{ navigateur: `${pour(l).length} voix sur cet appareil`, claude: 'voix de Claude', muet: 'aucune voix naturelle, sous-titres seulement' }[moteur(l)]}`);
function voixPour(pnj) { const p = PERSONNAGES[pnj].voix, liste = pour(p.loc), g = liste.filter((v) => (p.genre === 'f' ? FEM : MASC).test(v.name)), l = (g.length ? g : liste).sort((a, b) => RICHE.test(b.name) - RICHE.test(a.name)); return { v: l[p.choix % Math.max(1, l.length)], repli: !g.length }; }
export function taire() { parle++; etatVoix.actif = false; etatVoix.jusqua = 0; synth?.cancel(); try { tts?.stop(); } catch { /* déjà arrêtée */ } baisser(false); }
/** Certaines versions n'acceptent que « fr », d'autres devinent la langue : on retient ce qui marche. */
let langue = 0;
async function lireClaude(texte, o, id, loc) {
  const LANGUES = [loc, 'fr', null];
  const propre = texte.replace(/[«»]/g, '').replace(/…/g, ', ').trim();
  for (; ;) { try { await tts.speak(propre, LANGUES[langue] ? { ...o, language: LANGUES[langue] } : o); return; } catch (x) { if (x?.code === 'not_granted') { tts = null; return; } if (id !== parle || ['busy', 'rate_limited', 'viewer_stopped', 'stopped', 'interrupted', 'replaced', 'aborted'].includes(x?.code) || langue >= LANGUES.length - 1) { console.warn('voix', x?.code || x?.message); return; } langue++; } }
}
/** Dit une réplique. Se résout quand la voix a fini (ou tout de suite, sans voix). */
export async function dire(pnj, texte, lent = false) {
  taire(); const id = parle, p = PERSONNAGES[pnj].voix, m = moteur(p.loc); etatVoix.pnj = pnj; if (m === 'muet') { etatVoix.jusqua = Date.now() + Math.min(6000, texte.length * 52); return; } etatVoix.actif = true;
  const debit = Math.min(1.5, Math.max(0.7, p.debit * e.reglages.debit  * (lent ? 0.78 : 1)));
  baisser(true);
  if (m === 'claude') { await lireClaude(texte, { voice: p.claude, rate: debit }, id, p.loc); }
  else await new Promise((ok) => {
    const u = new SpeechSynthesisUtterance(texte.replace(/[«»]/g, '')), { v, repli } = voixPour(pnj);
    if (v) u.voice = v; u.lang = v?.lang || p.loc; u.rate = debit; u.pitch = repli && p.genre === 'm' ? p.ton * 0.75 : p.ton; u.volume = e.reglages.parole;
    const garde = setTimeout(ok, 3000 + texte.length * 130); u.onend = u.onerror = () => { clearTimeout(garde); ok(); }; synth.speak(u);
  });
  if (id === parle) { etatVoix.actif = false; baisser(false); }
}

// ————— Écoute —————
// 1. Modèle local (Whisper, rien ne sort de l'appareil). 2. Dictée de Claude, sur claude.ai. 3. Reconnaissance du navigateur, qui peut envoyer le son à son éditeur : seulement si on l'a autorisée.
import { transcrire, oreillePrete } from './langue.js';
const Reco = window.SpeechRecognition || window.webkitSpeechRecognition; let dictee = null, active = null; export const micro = { niveau: 0 };
export async function brancherDictee() { try { dictee = await window.claude?.use('dictation') ?? null; } catch { dictee = null; } }
export const moyenEcoute = () => (oreillePrete() ? 'local' : dictee ? 'claude' : Reco && e.reglages.micNavigateur ? 'navigateur' : null);
/** surTexte(texte provisoire) ; promesse → texte final, ou { erreur }. Ne garde aucun son. */
export async function ecouter(surTexte) {
  taire(); const m = moyenEcoute(); if (!m) return { erreur: 'Le micro n’est pas configuré. Tu peux écrire, ou regarder les réglages.' }; let fin; const fini = new Promise((ok) => { fin = ok; });
  if (m === 'local') { let flux; try { flux = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true } }); } catch { return { erreur: 'Micro refusé. Tu peux écrire, la conversation continue.' }; } const ctx = new AudioContext(), src = ctx.createMediaStreamSource(flux), an = ctx.createAnalyser(), buf = new Float32Array(an.fftSize), rec = new MediaRecorder(flux), bouts = []; src.connect(an); rec.ondataavailable = (x) => bouts.push(x.data); const h = setInterval(() => { an.getFloatTimeDomainData(buf); micro.niveau = Math.min(1, Math.sqrt(buf.reduce((a, b) => a + b * b, 0) / buf.length) * 7); }, 60); rec.start(); let annule = false;
    active = { stop: () => rec.state !== 'inactive' && rec.stop(), annuler: () => { annule = true; rec.state !== 'inactive' && rec.stop(); } }; rec.onstop = async () => { clearInterval(h); micro.niveau = 0; flux.getTracks().forEach((t) => t.stop()); active = null; if (annule) { ctx.close(); return fin(''); } try { surTexte('…'); const a = await ctx.decodeAudioData(await new Blob(bouts).arrayBuffer()), off = new OfflineAudioContext(1, Math.ceil(a.duration * 16000), 16000), s = off.createBufferSource(); s.buffer = a; s.connect(off.destination); s.start(); fin(await transcrire((await off.startRendering()).getChannelData(0))); } catch { fin({ erreur: 'Je n’ai pas réussi à transcrire. Réessaie ou écris.' }); } ctx.close(); }; return fini; }
  if (m === 'claude') { let t = '', annule = false; dictee.onPartial(({ text }) => surTexte((t + text).trim())); dictee.onFinal(({ text }) => { t += text + ' '; surTexte(t.trim()); }); const clore = () => dictee.stop().catch(() => {}).then(() => { active = null; fin(annule ? '' : t.trim()); }); active = { stop: clore, annuler: () => { annule = true; clore(); } }; dictee.start().catch((x) => { active = null; if (x?.code === 'not_granted') dictee = null; fin({ erreur: 'Micro refusé. Tu peux écrire, la conversation continue.' }); }); return fini; }
  const r = new Reco(); let t = '', err = null, annule = false; r.lang = 'fr-FR'; r.interimResults = r.continuous = true; r.onresult = (ev) => { t = [...ev.results].map((x) => x[0].transcript).join(' '); surTexte(t); }; r.onerror = (ev) => { if (ev.error !== 'no-speech' && ev.error !== 'aborted') err = 'Le micro n’a pas répondu. Tu peux écrire.'; }; r.onend = () => { active = null; fin(annule ? '' : err ? { erreur: err } : t.trim()); }; active = { stop: () => r.stop(), annuler: () => { annule = true; r.abort(); } }; r.start(); return fini;
}
export const arreterEcoute = (annuler) => (annuler ? active?.annuler() : active?.stop()); export const enEcoute = () => !!active;
