import { createServer } from 'node:http'
import mqtt from 'mqtt'
import { lireDuree, ouvrirBase } from './base.js'

const prefixe = process.env.PREFIXE
const topicPresence = `${prefixe.slice(0, prefixe.lastIndexOf('/'))}/presence`
const base = ouvrirBase('/data/mesures.db')

const client = mqtt.connect('mqtt://broker:1883', {
  username: 'collecteur-alexis-cyril',
  password: process.env.MDP,
  reconnectPeriod: 3000,
  reconnectOnConnackError: true,
})
client.on('connect', () => console.log('Connecté au broker'))
client.on('error', (erreur) => console.error(`Erreur : ${erreur.message || erreur.code}`))
client.on('message', (topic, contenu) => {
  try {
    if (topic === topicPresence) base.noterPresence(contenu.toString())
    else base.ajouterMesure(topic.slice(prefixe.length + 1), contenu.toString())
  } catch (erreur) {
    console.error(`Message ignoré sur ${topic} : ${erreur.message}`)
  }
})
client.subscribe([`${prefixe}/+`, topicPresence])

const serveur = createServer((requete, reponse) => {
  const { pathname, searchParams } = new URL(requete.url, 'http://collecteur')
  const repondre = (code, corps) => {
    reponse.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    reponse.end(JSON.stringify(corps))
  }

  if (pathname === '/presence') return repondre(200, base.lirePresence())
  if (pathname !== '/mesures') return repondre(404, { erreur: 'adresse inconnue' })

  const duree = lireDuree(searchParams.get('depuis') ?? '1h')
  if (!duree) return repondre(400, { erreur: 'depuis : un nombre suivi de m, h ou j, par exemple 1h' })
  repondre(200, base.lireMesures(duree))
})
serveur.listen(3000)

process.on('SIGINT', () => {
  client.end(true)
  base.fermer()
  process.exit(0)
})
