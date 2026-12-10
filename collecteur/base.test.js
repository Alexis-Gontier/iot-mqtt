import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lireDuree, ouvrirBase } from './base.js'

const T0 = Date.parse('2026-12-10T10:00:00Z')
const message = (secondes, valeur, intervalle = 2) =>
  JSON.stringify({ valeur, unite: '%', date: new Date(T0 + secondes * 1000).toISOString(), intervalle })

test('durées', () => {
  assert.equal(lireDuree('15m'), 900_000)
  assert.equal(lireDuree('1h'), 3_600_000)
  for (const faux of ['', '0h', '1', 'h', '-1h', '1h; DROP']) assert.equal(lireDuree(faux), null)
})

test('la date enregistrée est celle de la mesure, sans doublon', () => {
  const base = ouvrirBase(':memory:')
  base.ajouterMesure('humidite', message(0, 45))
  base.ajouterMesure('humidite', message(0, 45))
  assert.deepEqual(base.lireMesures(60_000, T0 + 1000), [{ mesure: 'humidite', date: T0, valeur: 45 }])
})

test('message incomplet refusé', () => {
  const base = ouvrirBase(':memory:')
  for (const faux of ['bonjour', '{}', '{"valeur":null,"unite":"%","date":"2026-12-10","intervalle":2}']) {
    assert.throws(() => base.ajouterMesure('humidite', faux))
  }
})

test('une coupure laisse un trou, un changement d\'intervalle non', () => {
  const base = ouvrirBase(':memory:')
  for (const s of [0, 2, 4]) base.ajouterMesure('humidite', message(s, 45))
  base.ajouterMesure('humidite', message(34, 45, 30))
  base.ajouterMesure('humidite', message(40, 45))
  assert.equal(base.lireMesures(300_000, T0 + 60_000).filter((p) => p.valeur === null).length, 0)
  base.ajouterMesure('humidite', message(42, 45))
  base.ajouterMesure('humidite', message(72, 45))
  assert.equal(base.lireMesures(300_000, T0 + 80_000).filter((p) => p.valeur === null).length, 1)
})

test('la présence garde l\'heure du changement', () => {
  const base = ouvrirBase(':memory:')
  assert.equal(base.lirePresence(), null)
  base.noterPresence('en ligne', 1)
  base.noterPresence('en ligne', 2)
  assert.deepEqual({ ...base.lirePresence() }, { etat: 'en ligne', depuis: 1 })
})
