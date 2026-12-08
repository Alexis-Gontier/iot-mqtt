import { Header } from '@/components/header'
import { HistoryCard } from '@/components/history-card'
import { SensorCard } from '@/components/sensor-card'
import { brokerConfig } from '@/config/broker'
import { sensors } from '@/config/sensors'
import { useMeasures } from '@/hooks/use-measures'

export function App() {
  const { status, history } = useMeasures(brokerConfig)
  const isOffline = status === 'disconnected' || status === 'invalid'

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <Header status={status} config={brokerConfig} />
      <main className="flex min-h-0 flex-1 flex-col gap-4 p-4">
        <div className="grid gap-4 lg:grid-cols-3">
          {sensors.map((sensor) => (
            <SensorCard
              key={sensor.name}
              sensor={sensor}
              latest={history[sensor.name]?.at(-1)}
              isOffline={isOffline}
            />
          ))}
        </div>
        <HistoryCard history={history} isOffline={isOffline} />
      </main>
    </div>
  )
}
