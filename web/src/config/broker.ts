import type { BrokerConfig } from '@/types/broker'

const params = new URLSearchParams(window.location.search)

export const brokerConfig: BrokerConfig = {
  host: params.get('broker') || window.location.hostname,
  port: params.get('port') || '9001',
  prefix: params.get('prefixe') || 'salle/alexis-cyril/climat',
}
