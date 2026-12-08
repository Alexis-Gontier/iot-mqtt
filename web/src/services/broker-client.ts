import mqtt from 'mqtt'
import type { BrokerConfig, ConnectionStatus } from '@/types/broker'

type Handlers = {
  onStatus: (status: ConnectionStatus) => void
  onMessage: (name: string, message: string) => void
}

export function connectToBroker({ host, port, prefix }: BrokerConfig, { onStatus, onMessage }: Handlers) {
  const client = mqtt.connect(`ws://${host}:${port}`, {
    clientId: `web-${Math.random().toString(16).slice(2)}`,
    keepalive: 10,
    reconnectPeriod: 3000,
    connectTimeout: 5000,
  })

  client.on('connect', () => onStatus('connected'))
  client.on('close', () => {
    if (!client.disconnecting) onStatus('disconnected')
  })
  client.on('error', (error) => console.error(error.message))
  client.on('message', (topic, message) => {
    onMessage(topic.slice(prefix.length + 1), message.toString())
  })
  client.subscribe(`${prefix}/+`)

  return () => {
    client.end(true)
  }
}
