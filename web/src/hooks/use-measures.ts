import { useEffect, useRef, useState } from 'react'
import type { LedOrder } from '@/config/led'
import { connectToBroker } from '@/services/broker-client'
import { fetchPresence } from '@/services/history-client'
import type { BrokerConfig, ConnectionStatus, Presence } from '@/types/broker'
import type { Measure } from '@/types/measure'
import { parseMeasure } from '@/utils/parse-measure'

export function useMeasures({ host, port, prefix, username, password }: BrokerConfig) {
  const broker = useRef<ReturnType<typeof connectToBroker>>(null)
  const [status, setStatus] = useState<ConnectionStatus>('connecting')
  const [latest, setLatest] = useState<Record<string, Measure | undefined>>({})
  const [presence, setPresence] = useState<Presence | null>(null)
  const [appliedInterval, setAppliedInterval] = useState<number | null>(null)

  useEffect(() => {
    function handleMeasure(name: string, message: string) {
      const measure = parseMeasure(message)
      if (!measure) {
        console.warn(`Message illisible pour ${name}`)
        return
      }
      setLatest((current) => ({ ...current, [name]: measure }))
    }

    function handlePresence(message: string, isRetained: boolean) {
      const isOnline = message === 'en ligne'
      setPresence((current) =>
        current?.isOnline === isOnline ? current : { isOnline, since: isRetained ? null : new Date() },
      )
      if (!isRetained) return
      fetchPresence()
        .then((stored) => {
          if (stored?.isOnline !== isOnline) return
          setPresence((current) => (current?.isOnline === isOnline ? stored : current))
        })
        .catch(console.error)
    }

    try {
      const connection = connectToBroker(
        { host, port, prefix, username, password },
        {
          onStatus: setStatus,
          onMeasure: handleMeasure,
          onPresence: handlePresence,
          onInterval: (message) => setAppliedInterval(Number(message)),
        },
      )
      broker.current = connection
      return connection.disconnect
    } catch {
      setStatus('invalid')
    }
  }, [host, port, prefix, username, password])

  function sendLedOrder(order: LedOrder) {
    broker.current?.sendLedOrder(order)
  }

  function sendInterval(seconds: number) {
    broker.current?.sendInterval(seconds)
  }

  return { status, latest, presence, interval: appliedInterval, sendLedOrder, sendInterval }
}
