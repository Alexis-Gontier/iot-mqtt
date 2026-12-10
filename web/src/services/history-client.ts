import type { Range } from '@/config/history'
import type { Presence } from '@/types/broker'
import type { HistoryPoint } from '@/types/measure'

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal })
  if (!response.ok) throw new Error(`${path} : erreur ${response.status}`)
  return response.json()
}

export async function fetchHistory(name: string, range: Range, signal: AbortSignal): Promise<HistoryPoint[]> {
  const points = await getJson<{ mesure: string; date: number; valeur: number | null }[]>(
    `/mesures?depuis=${range.value}`,
    signal,
  )
  return points.filter(({ mesure }) => mesure === name).map(({ date, valeur }) => ({ date, value: valeur }))
}

export async function fetchPresence(): Promise<Presence | null> {
  const presence = await getJson<{ etat: string; depuis: number } | null>('/presence')
  return presence && { isOnline: presence.etat === 'en ligne', since: new Date(presence.depuis) }
}
