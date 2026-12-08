export const numberFormat = {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  useGrouping: false,
} as const

const timeFormat = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'medium' })

export function formatTime(date: Date) {
  return timeFormat.format(date)
}
