// Petits sons d'ordinateur et de téléphone, fabriqués sur place.
import { e } from './etat.js';
let ctx; export const baisser = () => {};
export function reveiller() { const A = window.AudioContext || window.webkitAudioContext; if (A) { ctx ??= new A(); ctx.resume?.().catch?.(() => {}); } }
function note(f, a, d, v = 0.05, type = 'sine') { if (!ctx || !e.reglages.ambiance) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + a; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * e.reglages.ambiance, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + 0.05); }
export function son(n) {
  if (n === 'texto') { note(740, 0, 0.18); note(990, 0.09, 0.25); } else if (n === 'courriel') { note(520, 0, 0.5); note(780, 0.02, 0.4, 0.025); }
  else if (n === 'envoi') { note(420, 0, 0.12, 0.04); note(620, 0.06, 0.16, 0.04); } else if (n === 'sonne') for (const a of [0, 1.1]) { note(440, a, 0.75, 0.05); note(480, a, 0.75, 0.05); }
}
