import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Presence } from '@/types/broker'
import { formatTime } from '@/utils/format'

type StationCardProps = {
  isConnected: boolean
  presence: Presence | null
  interval: number | null
  onInterval: (seconds: number) => void
}

function getState(isConnected: boolean, presence: Presence | null) {
  if (!isConnected) return { label: 'État inconnu', dotColor: 'bg-muted-foreground' }
  if (!presence) return { label: 'En attente', dotColor: 'bg-muted-foreground' }
  return presence.isOnline
    ? { label: 'En ligne', dotColor: 'bg-chart-1' }
    : { label: 'Hors ligne', dotColor: 'bg-destructive' }
}

export function StationCard({ isConnected, presence, interval, onInterval }: StationCardProps) {
  const { label, dotColor } = getState(isConnected, presence)
  const canSend = isConnected && presence?.isOnline === true

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onInterval(Number(new FormData(event.currentTarget).get('secondes')))
  }

  return (
    <section aria-label="Station" className="flex flex-col justify-between gap-3 rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10 lg:p-4">
      <div role="status">
        <p className="flex items-center gap-2 text-xl font-semibold">
          <span aria-hidden="true" className={`size-2.5 rounded-full ${dotColor}`} />
          {label}
        </p>
        <p className="text-muted-foreground tabular-nums">
          {isConnected && presence?.since ? `Depuis ${formatTime(presence.since)}` : 'Depuis un moment inconnu'}
        </p>
      </div>
      <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
        <p role="status">
          Intervalle appliqué : <strong className="tabular-nums">{canSend && interval ? `${interval} s` : '--'}</strong>
        </p>
        <div className="flex gap-2">
          <Input
            name="secondes"
            type="number"
            min="2"
            max="3600"
            required
            disabled={!canSend}
            aria-label="Nouvel intervalle, en secondes"
            placeholder="2 à 3600 s"
            className="h-10"
          />
          <Button type="submit" variant="outline" className="h-10 px-4" disabled={!canSend}>
            Appliquer
          </Button>
        </div>
      </form>
    </section>
  )
}
