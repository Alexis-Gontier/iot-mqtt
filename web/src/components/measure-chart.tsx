import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import type { Sensor } from '@/config/sensors'
import type { HistoryPoint } from '@/types/measure'
import { formatHour, formatTime } from '@/utils/format'

const TICK_STYLE = { fill: 'var(--muted-foreground)' }

type MeasureChartProps = {
  sensor: Sensor
  points: HistoryPoint[]
  start: number
  end: number
  isOffline: boolean
}

export function MeasureChart({ sensor, points, start, end, isOffline }: MeasureChartProps) {
  if (points.length === 0) {
    return <p className="absolute inset-0 grid place-items-center text-muted-foreground">Aucune mesure sur cette durée</p>
  }

  const color = isOffline ? 'var(--muted-foreground)' : 'var(--chart-1)'
  const ticks = [1, 3, 5, 7].map((eighth) => start + ((end - start) * eighth) / 8)

  return (
    <ChartContainer
      config={{ value: { label: sensor.label, color } }}
      className="absolute inset-0 aspect-auto tabular-nums [&_path]:transition-colors [&_path]:duration-300"
    >
      <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="date"
          type="number"
          domain={[start, end]}
          allowDataOverflow
          ticks={ticks}
          tickFormatter={formatHour}
          tick={TICK_STYLE}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis
          width={52}
          domain={[
            (lowest: number) => Math.min(sensor.min, Math.floor(lowest)),
            (highest: number) => Math.max(sensor.max, Math.ceil(highest)),
          ]}
          tick={TICK_STYLE}
          tickCount={5}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              className="min-w-48"
              indicator="line"
              labelFormatter={(_, payload) => formatTime(new Date(payload[0]?.payload.date))}
            />
          }
        />
        <Area
          dataKey="value"
          type="linear"
          connectNulls={false}
          stroke="var(--color-value)"
          strokeWidth={2}
          fill="var(--color-value)"
          fillOpacity={0.12}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  )
}
