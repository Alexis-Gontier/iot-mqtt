import { useState } from 'react'
import { MeasureChart } from '@/components/measure-chart'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { type Range, ranges } from '@/config/history'
import type { Sensor } from '@/config/sensors'
import { useHistory } from '@/hooks/use-history'

type HistoryCardProps = {
  sensor: Sensor
  isOffline: boolean
}

export function HistoryCard({ sensor, isOffline }: HistoryCardProps) {
  const [range, setRange] = useState<Range>(ranges[0])
  const { history, hasFailed } = useHistory(sensor.name, range)

  return (
    <Card className="min-h-96 flex-1 lg:min-h-0">
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle>
          <h2>Historique · {sensor.label}</h2>
        </CardTitle>
        <div role="group" aria-label="Durée affichée" className="flex gap-1 max-sm:w-full">
          {ranges.map((choice) => (
            <Button
              key={choice.value}
              variant={choice === range ? 'secondary' : 'ghost'}
              aria-pressed={choice === range}
              className="h-10 px-3 max-sm:flex-1"
              onClick={() => setRange(choice)}
            >
              {choice.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-2">
        {hasFailed && (
          <p role="alert" className="text-destructive">
            Historique injoignable, nouvel essai…
          </p>
        )}
        <div key={sensor.name} className="relative min-h-0 min-w-0 flex-1 animate-in fade-in duration-150">
          {history && (
            <MeasureChart
              sensor={sensor}
              points={history.points}
              start={history.end - range.duration}
              end={history.end}
              isOffline={isOffline}
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
