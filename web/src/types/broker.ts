export type BrokerConfig = {
  host: string
  port: string
  prefix: string
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'invalid'
