import mqtt from 'mqtt'
import type { LedOrder } from '@/config/led'
import type { BrokerConfig, ConnectionStatus } from '@/types/broker'

type Handlers = {
  onStatus: (status: ConnectionStatus) => void
  onMeasure: (name: string, message: string) => void
  onPresence: (message: string, isRetained: boolean) => void
  onInterval: (message: string) => void
}

export function connectToBroker(
  { host, port, prefix, username, password }: BrokerConfig,
  { onStatus, onMeasure, onPresence, onInterval }: Handlers,
) {
  const base = prefix.slice(0, prefix.lastIndexOf('/'))
  const ledTopic = `${base}/led/ordre`
  const intervalTopic = `${base}/intervalle/ordre`
  const appliedIntervalTopic = `${base}/intervalle/etat`
  const presenceTopic = `${base}/presence`
  let isRefused = false
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
  const client = mqtt.connect(`${protocol}://${host}:${port}/mqtt`, {
    clientId: `web-${Math.random().toString(16).slice(2)}`,
    keepalive: 10,
    reconnectPeriod: 3000,
    connectTimeout: 5000,
    ...(username && { username, password }),
  })

  client.on('connect', () => onStatus('connected'))
  client.on('close', () => {
    if (!client.disconnecting && !isRefused) onStatus('disconnected')
  })
  client.on('error', (error) => {
    console.error(error.message)
    if ('code' in error && (error.code === 4 || error.code === 5)) {
      isRefused = true
      onStatus('refused')
    }
  })
  client.on('message', (topic, message, { retain }) => {
    if (topic === presenceTopic) onPresence(message.toString(), retain)
    else if (topic === appliedIntervalTopic) onInterval(message.toString())
    else onMeasure(topic.slice(prefix.length + 1), message.toString())
  })
  client.subscribe([`${prefix}/+`, presenceTopic, appliedIntervalTopic])

  return {
    sendLedOrder: (order: LedOrder) => {
      if (client.connected) client.publish(ledTopic, order)
    },
    sendInterval: (seconds: number) => {
      if (client.connected) client.publish(intervalTopic, String(seconds))
    },
    disconnect: () => {
      client.end(true)
    },
  }
}
