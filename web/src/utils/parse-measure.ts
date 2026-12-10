import type { Measure } from '@/types/measure'

export function parseMeasure(message: string): Measure | null {
  try {
    const { valeur, unite, date } = JSON.parse(message)
    if (typeof valeur !== 'number' || typeof unite !== 'string') return null
    const measuredAt = new Date(date)
    if (Number.isNaN(measuredAt.getTime())) return null

    return { value: valeur, unit: unite, measuredAt }
  } catch {
    return null
  }
}
