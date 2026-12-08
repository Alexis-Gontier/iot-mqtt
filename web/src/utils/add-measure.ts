import { HISTORY_SIZE } from '@/config/history'
import type { Measure, MeasureHistory } from '@/types/measure'

export function addMeasure(history: MeasureHistory, name: string, measure: Measure): MeasureHistory {
  const measures = [...(history[name] ?? []), measure].slice(-HISTORY_SIZE)
  return { ...history, [name]: measures }
}
