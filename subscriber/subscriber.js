import { readFileSync } from 'node:fs'
import { hostname } from 'node:os'
import { parseArgs } from 'node:util'
import mqtt from 'mqtt'

const { values: args } = parseArgs({
  options: {
    broker: { type: 'string', default: 'localhost' },
    port: { type: 'string', default: '8883' },
    prefixe: { type: 'string', default: 'salle/alexis-cyril/climat' },
  },
})

const client = mqtt.connect({
  protocol: 'mqtts',
  ca: readFileSync('/certificats/ca.crt'),
  username: 'console-alexis-cyril',
  password: process.env.MDP,
  host: args.broker,
  port: Number(args.port),
  clientId: `afficheur-${hostname()}`,
  reconnectPeriod: 3000,
  connectTimeout: 5000,
  resubscribe: false,
})

function subscribe() {
  console.log('Connecté au broker')
  client.subscribe(`${args.prefixe}/+`, (error) => {
    if (error) console.error(`Abonnement impossible : ${error.message}`)
  })
}

function displayMessage(topic, message) {
  try {
    const { valeur, unite } = JSON.parse(message.toString())
    if (typeof valeur !== 'number' || !unite) throw new Error('Message incomplet')
    const time = new Date().toLocaleTimeString('fr-FR')
    const name = topic.split('/').pop()
    console.log(`[${time}] ${name} : ${valeur} ${unite}`)
  } catch {
    console.error(`Message illisible sur ${topic}`)
  }
}

function showError(error) {
  console.error(`Erreur : ${error.message || error.code}`)
}

function showDisconnected() {
  if (client.disconnecting) return
  console.error(`Broker ${args.broker}:${args.port} injoignable`)
}

function stop() {
  console.log('Arrêt')
  client.end(!client.connected, () => process.exit(0))
}

client.on('connect', subscribe)
client.on('message', displayMessage)
client.on('error', showError)
client.on('close', showDisconnected)
process.on('SIGINT', stop)
