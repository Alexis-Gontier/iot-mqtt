import type { BrokerConfig } from '@/types/broker'

const params = new URLSearchParams(window.location.search)

export const brokerConfig: BrokerConfig = {
  host: params.get('broker') || window.location.hostname,
  port: params.get('port') || window.location.port || (window.location.protocol === 'https:' ? '443' : '80'),
  prefix: params.get('prefixe') || 'salle/alexis-cyril/climat',
  username: sessionStorage.getItem('compte') ?? '',
  password: sessionStorage.getItem('motDePasse') ?? '',
}
