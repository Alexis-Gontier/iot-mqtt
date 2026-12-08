import { MeasureChart } from '@/components/measure-chart'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { sensors } from '@/config/sensors'
import type { MeasureHistory } from '@/types/measure'

type HistoryCardProps = {
  history: MeasureHistory
  isOffline: boolean
}

export function HistoryCard({ history, isOffline }: HistoryCardProps) {
  return (
    <Card className="min-h-80 flex-1 lg:min-h-0">
      <Tabs defaultValue={sensors[0]?.name} className="min-h-0 flex-1 gap-4">
        <CardHeader className="items-center max-sm:flex max-sm:flex-col max-sm:items-stretch">
          <CardTitle className="sm:self-center">
            <h2>Historique</h2>
          </CardTitle>
          <CardAction className="row-span-1 max-sm:w-full">
            <TabsList className="h-10! max-sm:w-full">
              {sensors.map(({ name, label }) => (
                <TabsTrigger key={name} value={name} className="px-2 sm:px-4">
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </CardAction>
        </CardHeader>
        <CardContent className="flex min-h-0 flex-1">
          {sensors.map((sensor) => (
            <TabsContent key={sensor.name} value={sensor.name} className="relative min-w-0 animate-in fade-in duration-300">
              <MeasureChart sensor={sensor} measures={history[sensor.name] ?? []} isOffline={isOffline} />
            </TabsContent>
          ))}
        </CardContent>
      </Tabs>
    </Card>
  )
}
