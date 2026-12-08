import NumberFlow from '@number-flow/react'
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import type { Sensor } from '@/config/sensors'
import type { Measure } from '@/types/measure'
import { formatTime, numberFormat } from '@/utils/format'

type SensorCardProps = {
  sensor: Sensor
  latest: Measure | undefined
  isOffline: boolean
}

export function SensorCard({ sensor, latest, isOffline }: SensorCardProps) {
  const Icon = sensor.icon

  return (
    <Card className={`transition-colors duration-300 ${isOffline ? 'text-muted-foreground' : ''}`}>
      <CardHeader>
        <CardTitle>
          <h2>{sensor.label}</h2>
        </CardTitle>
        <CardAction>
          <Icon aria-hidden="true" className="size-6 text-muted-foreground" />
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="min-h-[1.2em] text-value leading-none [--number-flow-mask-height:0.1em] font-semibold tracking-tight whitespace-nowrap tabular-nums">
          {latest ? <NumberFlow value={latest.value} locales="fr-FR" format={numberFormat} /> : '--'}
          <span className="ml-2 text-2xl font-normal tracking-normal text-muted-foreground">{latest?.unit}</span>
        </p>
      </CardContent>
      <CardFooter className="py-2 text-muted-foreground tabular-nums">
        {latest ? `Reçu à ${formatTime(latest.receivedAt)}` : 'En attente de la première mesure'}
      </CardFooter>
    </Card>
  )
}
