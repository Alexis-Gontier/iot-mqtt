import { Badge } from '@/components/ui/badge'
import type { ConnectionStatus } from '@/types/broker'

const statuses = {
  connecting: { label: 'Connexion en cours…', variant: 'secondary', dotColor: 'bg-muted-foreground' },
  connected: { label: 'Page connectée', variant: 'secondary', dotColor: 'bg-chart-1' },
  disconnected: { label: 'Page déconnectée, nouvel essai…', variant: 'destructive', dotColor: 'bg-destructive' },
  refused: { label: 'Compte absent ou refusé', variant: 'destructive', dotColor: 'bg-destructive' },
  invalid: { label: 'Adresse invalide', variant: 'destructive', dotColor: 'bg-destructive' },
} as const satisfies Record<ConnectionStatus, object>

export function StatusBadge({ status }: { status: ConnectionStatus }) {
  const { label, variant, dotColor } = statuses[status]

  return (
    <Badge role="status" variant={variant} className="h-10 gap-2 px-4">
      <span aria-hidden="true" className={`size-2 rounded-full ${dotColor}`} />
      {label}
    </Badge>
  )
}
