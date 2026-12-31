import test from 'node:test'; import assert from 'node:assert/strict';
import { reperer } from '../content/lexique.js';
const ids = (t) => reperer(t).map((x) => x.id);
test('repère les expressions des répliques du devis', () => {
  assert.ok(ids('T’es-tu capable de me remplacer demain matin?').includes('tu-interro'));
  assert.ok(ids('On est pas mal dans le jus.').includes('dans-le-jus'));
  assert.ok(ids('Il reste-tu des croissants aux amandes?').includes('tu-interro'));
  assert.ok(ids('J’ai de la misère à faire mousser celui-là.').includes('misere'));
  assert.ok(ids('Ça te dérange-tu de fermer à ma place?').includes('tu-interro'));
  assert.ok(ids('Je te reviens tantôt là-dessus.').includes('je-te-reviens'));
});
test('pas de faux positifs sur le français standard', () => { assert.deepEqual(ids('Que veux-tu boire? Je préfère le thé, bien sûr.'), []); assert.deepEqual(ids('Épissure, chocolat chaud, le quartier.'), []); });
