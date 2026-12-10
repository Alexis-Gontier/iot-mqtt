import { useState } from 'react'
import { Header } from '@/components/header'
import { HistoryCard } from '@/components/history-card'
import { LedCard } from '@/components/led-card'
import { SensorCard } from '@/components/sensor-card'
import { StationCard } from '@/components/station-card'
import { brokerConfig } from '@/config/broker'
import { sensors } from '@/config/sensors'
import { useMeasures } from '@/hooks/use-measures'

export function App() {
  const { status, latest, presence, interval, sendLedOrder, sendInterval } = useMeasures(brokerConfig)
  const [selectedName, setSelectedName] = useState(sensors[0]?.name)
  const selected = sensors.find((sensor) => sensor.name === selectedName)
  const isConnected = status === 'connected'
  const isOffline = !isConnected || presence?.isOnline === false

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <Header status={status} config={brokerConfig} />
      <main className="flex min-h-0 flex-1 flex-col gap-4 p-4">
        <div className="grid gap-2 lg:grid-cols-3 lg:gap-4">
          {sensors.map((sensor) => (
            <SensorCard
              key={sensor.name}
              sensor={sensor}
              latest={latest[sensor.name]}
              isOffline={isOffline}
              isSelected={sensor.name === selected?.name}
              onSelect={() => setSelectedName(sensor.name)}
            />
          ))}
          <StationCard isConnected={isConnected} presence={presence} interval={interval} onInterval={sendInterval} />
        </div>
        {selected && <HistoryCard sensor={selected} isOffline={isOffline} />}
      </main>
      <LedCard isConnected={isConnected} hasAccount={brokerConfig.username !== ''} onOrder={sendLedOrder} />
    </div>
  )
}
