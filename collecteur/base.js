import { DatabaseSync } from 'node:sqlite'

const UNITES = { m: 60_000, h: 3_600_000, j: 86_400_000 }
const POINTS_PAR_COURBE = 300

export function lireDuree(texte) {
  const [, nombre, unite] = /^([1-9]\d{0,3})([mhj])$/.exec(texte) ?? []
  return nombre ? nombre * UNITES[unite] : null
}

export function ouvrirBase(chemin) {
  const base = new DatabaseSync(chemin)
  base.exec(`
    CREATE TABLE IF NOT EXISTS mesures (
      mesure TEXT NOT NULL,
      date INTEGER NOT NULL, -- heure de la mesure, donnée par la carte (ms)
      valeur REAL NOT NULL,
      unite TEXT NOT NULL,
      intervalle INTEGER NOT NULL, -- secondes entre deux mesures à ce moment-là
      PRIMARY KEY (mesure, date)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS presences (date INTEGER NOT NULL, etat TEXT NOT NULL);
  `)

  const ajouter = base.prepare('INSERT OR IGNORE INTO mesures VALUES (?, ?, ?, ?, ?)')
  const lire = base.prepare(`
    SELECT mesure, CAST(avg(date) AS INTEGER) AS date, avg(valeur) AS valeur, max(intervalle) AS intervalle
    FROM mesures WHERE date >= :debut GROUP BY mesure, date / :tranche ORDER BY mesure, date
  `)
  const ajouterPresence = base.prepare('INSERT INTO presences VALUES (?, ?)')
  const lirePresence = base.prepare('SELECT etat, date AS depuis FROM presences ORDER BY rowid DESC LIMIT 1')

  return {
    ajouterMesure(mesure, message) {
      const { valeur, unite, date, intervalle } = JSON.parse(message)
      const instant = Date.parse(date)
      if (!Number.isFinite(valeur) || typeof unite !== 'string' || Number.isNaN(instant) || !Number.isInteger(intervalle)) {
        throw new Error('message incomplet')
      }
      ajouter.run(mesure, instant, valeur, unite, intervalle)
    },
    lireMesures(duree, maintenant = Date.now()) {
      const tranche = Math.ceil(duree / POINTS_PAR_COURBE)
      const points = []
      for (const { intervalle, ...point } of lire.all({ debut: maintenant - duree, tranche })) {
        const ecart = Math.max(tranche, intervalle * 1000)
        const avant = points.at(-1)
        if (avant?.mesure === point.mesure && point.date - avant.date > 2.5 * Math.max(ecart, avant.ecart)) {
          points.push({ mesure: point.mesure, date: avant.date + 1, valeur: null })
        }
        points.push({ ...point, ecart })
      }
      return points.map(({ mesure, date, valeur }) => ({ mesure, date, valeur }))
    },
    noterPresence(etat, date = Date.now()) {
      if (lirePresence.get()?.etat !== etat) ajouterPresence.run(date, etat)
    },
    lirePresence: () => lirePresence.get() ?? null,
    fermer: () => base.close(),
  }
}
