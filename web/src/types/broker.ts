export type BrokerConfig = {
  host: string
  port: string
  prefix: string
  username: string
  password: string
}

export type Presence = {
  isOnline: boolean
  since: Date | null
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'refused' | 'invalid'
