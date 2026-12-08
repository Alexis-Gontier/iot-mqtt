import type { Measure } from '@/types/measure'

export function parseMeasure(message: string): Measure | null {
  try {
    const { valeur, unite } = JSON.parse(message)
    if (typeof valeur !== 'number' || typeof unite !== 'string') return null

    return { value: valeur, unit: unite, receivedAt: new Date() }
  } catch {
    return null
  }
}
