export const ranges = [
  { value: '15m', label: '15 min', duration: 15 * 60_000 },
  { value: '1h', label: '1 h', duration: 3_600_000 },
  { value: '6h', label: '6 h', duration: 6 * 3_600_000 },
  { value: '24h', label: '24 h', duration: 24 * 3_600_000 },
] as const

export type Range = (typeof ranges)[number]

export const REFRESH_PERIOD = 3000
