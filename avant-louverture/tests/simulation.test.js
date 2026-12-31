import test from 'node:test'; import assert from 'node:assert/strict';
import * as S from '../js/simulation.js';
const tir = (r, stop = 36) => { const T36 = S.dureePour36(r); let t = 0; while (S.masseEnTasse(t, T36) < stop && t < 90) t += 0.1; return S.bilanEspresso({ ...r, T36, temps: t, masse: S.masseEnTasse(t, T36) }); };
test('bon réglage = 25 à 32 s et bon goût', () => { const b = tir({ mouture: 12, ideale: 12, dose: 18, tassage: 1 }); assert.ok(b.bon); assert.ok(b.temps >= 25 && b.temps <= 32); });
test('trop grossier coule vite et goûte acide; plus fin ralentit', () => { const g = tir({ mouture: 16, ideale: 12, dose: 18, tassage: 1 }); assert.equal(g.cause, 'trop-grossier'); assert.ok(g.temps < 16); assert.match(g.gout, /acide/); });
test('trop fin étouffe', () => { const f = tir({ mouture: 9, ideale: 12, dose: 18, tassage: 1 }); assert.equal(f.cause, 'trop-fin'); assert.ok(f.temps > 40); });
test('plus de dose = plus lent; tassage croche = plus vite', () => { const b = { mouture: 12, ideale: 12, dose: 18, tassage: 1 }; assert.ok(S.dureePour36({ ...b, dose: 20 }) > S.dureePour36(b)); assert.ok(S.dureePour36({ ...b, tassage: 0.2 }) < S.dureePour36(b)); });
test('couper trop tard délave', () => assert.equal(tir({ mouture: 12, ideale: 12, dose: 18, tassage: 1 }, 50).cause, 'arrete-trop-tard'));
test('lait : étirer froid puis plonger donne une belle texture', () => {
  for (const type of Object.keys(S.LAITS)) { let l = S.laitNeuf(type); while (l.air < 15) l = S.etuver(l, 0.25, 0.1); while (l.temp < 56) l = S.etuver(l, 0.6, 0.1); assert.ok(S.bilanLait(l).bon, type + JSON.stringify(S.bilanLait(l))); } });
test('lait : fautes reconnues', () => { let l = S.laitNeuf('avoine'); while (l.temp < 70) l = S.etuver(l, 0.6, 0.1); assert.deepEqual(S.bilanLait(l).problemes, ['brule', 'plat']); l = S.laitNeuf('2 %'); while (l.temp < 30) l = S.etuver(l, 0.05, 0.1); assert.ok(S.bilanLait(l).problemes.includes('bulles')); });
test('taxes du Québec', () => { const a = S.addition([{ prix: 5.5 }, { prix: 4.25 }]); assert.equal(a.tps, 0.49); assert.equal(a.tvq, 0.97); assert.equal(a.total, 11.21); });
test('écarts de commande', () => { const v = [{ id: 'latte', lait: 'avoine', emporter: true }]; assert.equal(S.ecarts(v, v).length, 0); assert.equal(S.ecarts(v, [{ id: 'latte', lait: '2 %', emporter: true }])[0].type, 'lait'); assert.equal(S.ecarts(v, [])[0].type, 'oubli'); assert.equal(S.ecarts([], v)[0].type, 'surplus'); });
test('répétition espacée', () => { let e = S.revoir(null, true, 1); assert.equal(e.prochain, 2); e = S.revoir(e, true, 2); assert.equal(e.prochain, 4); e = S.revoir(e, false, 4); assert.equal(e.prochain, 5); assert.deepEqual(S.aRevoir({ a: e }, 4), []); assert.deepEqual(S.aRevoir({ a: e }, 5), ['a']); });
test('hasard stable', () => { assert.equal(S.hasard('x')(), S.hasard('x')()); });
test('comptant : arrondi aux cinq cents et monnaie juste', () => { assert.deepEqual(S.comptant(7.36), { du: 7.35, donne: 10, rendre: 2.65 }); assert.deepEqual(S.comptant(20), { du: 20, donne: 20, rendre: 0 }); });
test('articles manquants : le format et le lait comptent', () => { const l = { id: 'latte', lait: 'avoine', emporter: true }; assert.deepEqual(S.manquants([l], [l]), []); assert.deepEqual(S.manquants([l, l], [l]), [l]); assert.deepEqual(S.manquants([l], [{ ...l, emporter: false }]), [l]); });
