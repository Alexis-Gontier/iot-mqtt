import { cn } from 'cn'
import type { Sensor } from '@/config/sensors'
import type { Measure } from '@/types/measure'
import { formatTime, formatValue } from '@/utils/format'

type SensorCardProps = {
  sensor: Sensor
  latest: Measure | undefined
  isOffline: boolean
  isSelected: boolean
  onSelect: () => void
}

export function SensorCard({ sensor, latest, isOffline, isSelected, onSelect }: SensorCardProps) {
  const Icon = sensor.icon

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={cn(
        'flex items-center justify-between gap-4 rounded-xl bg-card px-4 py-3 text-left ring-1 ring-foreground/10',
        'transition-[color,box-shadow,transform] duration-150 ease-out outline-none active:scale-[0.98]',
        'hover:ring-foreground/25 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-chart-1',
        'lg:flex-col lg:items-stretch lg:gap-3 lg:p-4',
        isOffline ? 'text-muted-foreground' : 'text-card-foreground',
      )}
    >
      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex items-center gap-2 font-medium">
          <Icon aria-hidden="true" className="size-5 text-muted-foreground" />
          {sensor.label}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {latest ? `Mesuré à ${formatTime(latest.measuredAt)}` : 'En attente de la première mesure'}
        </span>
      </span>
      <span className="text-4xl leading-none font-semibold tracking-tight whitespace-nowrap tabular-nums lg:text-value">
        {latest ? formatValue(latest.value) : '--'}
        <span className="ml-2 text-xl font-normal tracking-normal text-muted-foreground lg:text-2xl">{latest?.unit}</span>
      </span>
    </button>
  )
}
