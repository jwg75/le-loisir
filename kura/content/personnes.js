// Forme attendue par js/voix.js.
import { GENS } from './lots.js';
const v = ([claude, genre, debit]) => ({ claude, genre, debit, ton: 1, choix: 0 });
export const PERSONNAGES = { toi: { nom: 'Toi', voix: v(['airy', 'f', 1]) }, ...Object.fromEntries(Object.entries(GENS).flatMap(([k, g]) => [[k, { ...g, voix: v(g.voix) }], [k + '2', { ...g, voix: v(g.voix) }]])) };
