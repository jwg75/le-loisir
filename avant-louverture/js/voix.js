// Voix des personnages et écoute du joueur.
// Parole : une vraie voix fr-CA du navigateur d'abord ; sinon la voix de Claude ; sinon le texte seul.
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
const RICHE = /natural|premium|enhanced|améliorée|neural|siri|google|online/i;
const canadiennes = () => voix.filter((v) => /^fr[-_]CA/i.test(v.lang));
export function moteur() {
  const r = e.reglages.voix, ca = canadiennes();
  if (r === 'muet') return 'muet';
  if (r === 'claude' && tts) return 'claude';
  if (r === 'navigateur' && voix.some((v) => /^fr/i.test(v.lang))) return 'navigateur';
  if (ca.some((v) => RICHE.test(v.name))) return 'navigateur';
  if (tts) return 'claude';
  if (ca.length || voix.some((v) => /^fr/i.test(v.lang))) return 'navigateur';
  return 'muet';
}
export const decrireVoix = () => ({ navigateur: canadiennes().length ? `Voix canadiennes de ton appareil (${canadiennes().length})` : 'Voix françaises de ton appareil (pas d’accent canadien offert)', claude: 'Voix de Claude', muet: 'Aucune voix, texte seulement' })[moteur()];
function voixPour(pnj) {
  const p = PERSONNAGES[pnj].voix, liste = canadiennes().length ? canadiennes() : voix.filter((v) => /^fr/i.test(v.lang));
  const g = liste.filter((v) => (p.genre === 'f' ? FEM : MASC).test(v.name)), l = (g.length ? g : liste).sort((a, b) => RICHE.test(b.name) - RICHE.test(a.name));
  return { v: l[p.choix % Math.max(1, Math.min(2, l.length))], repli: !g.length };
}
export function taire() { parle++; etatVoix.actif = false; etatVoix.jusqua = 0; synth?.cancel(); try { tts?.stop(); } catch { /* déjà arrêtée */ } baisser(false); }
/** Dit une réplique. Se résout quand la voix a fini (ou tout de suite, sans voix). */
export async function dire(pnj, texte, lent = false) {
  taire(); const id = parle, m = moteur(), p = PERSONNAGES[pnj].voix; etatVoix.pnj = pnj; if (m === 'muet') { etatVoix.jusqua = Date.now() + Math.min(6000, texte.length * 52); return; } etatVoix.actif = true;
  const debit = Math.min(1.5, Math.max(0.7, p.debit * e.reglages.debit * (lent ? 0.78 : 1)));
  baisser(true);
  if (m === 'claude') { try { await tts.speak(texte, { voice: p.claude, rate: debit, language: 'fr-CA' }); } catch (x) { if (x?.code === 'not_granted') tts = null; } }
  else await new Promise((ok) => {
    const u = new SpeechSynthesisUtterance(texte.replace(/[«»]/g, '')), { v, repli } = voixPour(pnj);
    if (v) u.voice = v; u.lang = v?.lang || 'fr-CA'; u.rate = debit; u.pitch = repli && p.genre === 'm' ? p.ton * 0.75 : p.ton; u.volume = e.reglages.parole;
    const garde = setTimeout(ok, 3000 + texte.length * 130); u.onend = u.onerror = () => { clearTimeout(garde); ok(); }; synth.speak(u);
  });
  if (id === parle) { etatVoix.actif = false; baisser(false); }
}

// ————— Écoute —————
const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
let dictee = null, recoRefusee = false, active = null;
export async function brancherDictee() { try { dictee = await window.claude?.use('dictation') ?? null; } catch { dictee = null; } }
export const ecoutePossible = () => (Reco && !recoRefusee) || !!dictee;
export const arreterEcoute = () => { active?.stop(); };
/** Doit être appelé directement depuis un clic. surTexte(texte, final) ; surFin(raison|null). */
export function ecouter(surTexte, surFin) {
  taire(); let final = '';
  if (Reco && !recoRefusee) {
    const r = new Reco(); r.lang = 'fr-CA'; r.interimResults = true; r.continuous = true; let raison = null;
    r.onresult = (ev) => { let prov = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const t = ev.results[i][0].transcript; if (ev.results[i].isFinal) final += t + ' '; else prov += t; } surTexte((final + prov).replace(/\s+/g, ' ').trim(), !prov); };
    r.onerror = (ev) => { if (['not-allowed', 'service-not-allowed', 'audio-capture', 'network'].includes(ev.error)) { recoRefusee = true; raison = dictee ? 'Micro refusé par le navigateur. Réessaie : je passe par la dictée de Claude.' : 'Le micro n’est pas disponible ici. Écris ta réponse, ça marche aussi bien.'; } };
    r.onend = () => { active = null; surFin(raison); };
    active = r; try { r.start(); } catch { active = null; surFin('Le micro n’a pas démarré. Réessaie.'); }
  } else if (dictee) {
    dictee.onPartial(({ text }) => surTexte((final + text).trim(), false));
    dictee.onFinal(({ text }) => { final += text + ' '; surTexte(final.trim(), true); });
    active = { stop: () => dictee.stop().catch(() => {}).then(() => { active = null; surFin(null); }) };
    dictee.start().catch((x) => { active = null; if (x?.code === 'not_granted') dictee = null; surFin('Le micro n’est pas disponible ici. Écris ta réponse.'); });
  }
}
