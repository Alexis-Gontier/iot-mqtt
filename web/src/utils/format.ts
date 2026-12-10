const valueFormat = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  useGrouping: false,
})

export function formatValue(value: number) {
  return valueFormat.format(value)
}

const timeFormat = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'medium' })

const dateTimeFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'medium' })

export function formatTime(date: Date) {
  const isToday = date.toDateString() === new Date().toDateString()
  return (isToday ? timeFormat : dateTimeFormat).format(date)
}

const hourFormat = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' })

export function formatHour(timestamp: number) {
  return hourFormat.format(timestamp)
}
