export type Measure = {
  value: number
  unit: string
  measuredAt: Date
}

export type HistoryPoint = {
  date: number
  value: number | null
}
