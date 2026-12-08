export type Measure = {
  value: number
  unit: string
  receivedAt: Date
}

export type MeasureHistory = Record<string, Measure[] | undefined>
