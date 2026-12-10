import { useEffect, useState } from 'react'
import { REFRESH_PERIOD, type Range } from '@/config/history'
import { fetchHistory } from '@/services/history-client'
import type { HistoryPoint } from '@/types/measure'

type History = { points: HistoryPoint[]; end: number }

export function useHistory(name: string, range: Range) {
  const [history, setHistory] = useState<History | null>(null)
  const [hasFailed, setHasFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    let timer: number | undefined

    async function refresh() {
      try {
        const points = await fetchHistory(name, range, controller.signal)
        setHistory({ points, end: Date.now() })
        setHasFailed(false)
      } catch (error) {
        if (controller.signal.aborted) return
        console.error(error)
        setHasFailed(true)
      }
      if (!controller.signal.aborted) timer = window.setTimeout(refresh, REFRESH_PERIOD)
    }

    setHistory(null)
    refresh()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [name, range])

  return { history, hasFailed }
}
