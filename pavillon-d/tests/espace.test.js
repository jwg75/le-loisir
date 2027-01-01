import test from 'node:test'; import assert from 'node:assert';
import { chemin, glisser, sol, portes, piece } from '../js/espace.js'; import { NOEUDS } from '../content/maison.js';
/** Marche vraiment, pas à pas, avec les collisions. */
export function marcher(de, vers) { const [x, z, y = 0] = NOEUDS[de], p = { x, y, z }; for (const [a, b] of chemin(de, vers)) { for (let i = 0; i < 900 && Math.hypot(a - p.x, b - p.z) > 0.12; i++) { const d = Math.hypot(a - p.x, b - p.z); glisser(p, ((a - p.x) / d) * 0.06, ((b - p.z) / d) * 0.06); } } return p; }
for (const p of Object.values(portes)) p.ouverte = true;
for (const [a, b] of [['avO', 'h1'], ['h1', 'off'], ['off', 's4b'], ['s4b', 'h1'], ['h1', 'barP'], ['h1', 's5'], ['s5', 'h1'], ['barP', 's5'], ['jN', 'jb3'], ['jb3', 'barC'], ['h1', 'per'], ['p1', 's1'], ['p1', 's2'], ['p2', 's3']])
  test(`à pied de ${a} à ${b}`, () => { const p = marcher(a, b), [x, z, y = 0] = NOEUDS[b]; assert(Math.hypot(p.x - x, p.z - z) < 0.3 && Math.abs(p.y - y) < 0.2, JSON.stringify({ p, but: [x, z, y] })); });
test('une porte fermée arrête', () => { portes.s4.ouverte = false; const p = marcher('p2', 's4'); assert(p.x < 2.1); portes.s4.ouverte = true; });
test('on ne tombe pas dans l’ouverture du toit', () => { const p = { x: -3, y: 10.5, z: 2 }; for (let i = 0; i < 80; i++) glisser(p, 0.06, 0); assert(p.x < -1.2 && p.y === 10.5); });
test('pièces', () => { assert.equal(piece(5, 9, 0).id, 'office'); assert.equal(piece(5, 3, 7).id, 'suite4'); assert.equal(sol(50, 50, 0), null); });
test('le poteau de la spirale ne pousse personne dans le hall', () => { const p = { x: -0.14, y: 0, z: 1.57 }; glisser(p, 0, 0.02); assert.ok(Math.abs(p.x + 0.14) < 0.01); });
