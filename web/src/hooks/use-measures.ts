import { useEffect, useState } from 'react'
import { connectToBroker } from '@/services/broker-client'
import type { BrokerConfig, ConnectionStatus } from '@/types/broker'
import type { MeasureHistory } from '@/types/measure'
import { addMeasure } from '@/utils/add-measure'
import { parseMeasure } from '@/utils/parse-measure'

export function useMeasures({ host, port, prefix }: BrokerConfig) {
  const [status, setStatus] = useState<ConnectionStatus>('connecting')
  const [history, setHistory] = useState<MeasureHistory>({})

  useEffect(() => {
    function handleMessage(name: string, message: string) {
      const measure = parseMeasure(message)
      if (!measure) {
        console.warn(`Message illisible pour ${name}`)
        return
      }
      setHistory((current) => addMeasure(current, name, measure))
    }

    try {
      return connectToBroker({ host, port, prefix }, { onStatus: setStatus, onMessage: handleMessage })
    } catch {
      setStatus('invalid')
    }
  }, [host, port, prefix])

  return { status, history }
}
