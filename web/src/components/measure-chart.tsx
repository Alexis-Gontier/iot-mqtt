import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { HISTORY_SIZE } from '@/config/history'
import type { Sensor } from '@/config/sensors'
import type { Measure } from '@/types/measure'
import { formatTime } from '@/utils/format'

const LAST_SLOT = HISTORY_SIZE - 1
const TIME_TICKS = [2, 10, 18, 26, 34]
const TICK_STYLE = { fill: 'var(--muted-foreground)' }

type MeasureChartProps = {
  sensor: Sensor
  measures: Measure[]
  isOffline: boolean
}

export function MeasureChart({ sensor, measures, isOffline }: MeasureChartProps) {
  const latest = measures.at(-1)

  if (!latest) {
    return <p className="absolute inset-0 grid place-items-center text-muted-foreground">Aucune mesure reçue</p>
  }

  const color = isOffline ? 'var(--muted-foreground)' : 'var(--chart-1)'
  const firstSlot = HISTORY_SIZE - measures.length
  const data = measures.map(({ value, receivedAt }, index) => ({
    slot: firstSlot + index,
    value,
    time: formatTime(receivedAt),
  }))

  return (
    <ChartContainer
      config={{ value: { label: sensor.label, color } }}
      className="absolute inset-0 aspect-auto tabular-nums [&_path]:transition-colors [&_path]:duration-300"
    >
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="slot"
          type="number"
          domain={[0, LAST_SLOT]}
          ticks={TIME_TICKS}
          tickFormatter={(slot: number) => data[slot - firstSlot]?.time ?? ''}
          tick={TICK_STYLE}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={32}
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
              labelFormatter={(_, payload) => payload[0]?.payload.time}
            />
          }
        />
        <g key={latest.receivedAt.getTime()} className="animate-slide-in [transform-box:view-box]">
          <Area
            dataKey="value"
            type="monotone"
            stroke="var(--color-value)"
            strokeWidth={2}
            fill="var(--color-value)"
            fillOpacity={0.12}
            isAnimationActive={false}
          />
        </g>
      </AreaChart>
    </ChartContainer>
  )
}
