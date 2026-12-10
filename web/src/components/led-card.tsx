import { Button } from '@/components/ui/button'
import { type LedOrder, ledOrders } from '@/config/led'
import { useState } from 'react'

type LedCardProps = {
  isConnected: boolean
  hasAccount: boolean
  onOrder: (order: LedOrder) => void
}

function getHint(isConnected: boolean, hasAccount: boolean, lastOrder: LedOrder | null) {
  if (!hasAccount) return 'Entrer le compte de la page dans les réglages'
  if (!isConnected) return 'Non connecté au broker : aucun ordre envoyé'
  return lastOrder ? `Ordre « ${lastOrder} » envoyé` : 'Prêt à envoyer un ordre'
}

export function LedCard({ isConnected, hasAccount, onOrder }: LedCardProps) {
  const [lastOrder, setLastOrder] = useState<LedOrder | null>(null)

  return (
    <div
      role="group"
      aria-label="Commande de la LED"
      data-chrome
      className="sticky bottom-0 z-10 flex flex-col gap-2 border-t bg-background/70 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg backdrop-saturate-150 sm:flex-row sm:items-center sm:justify-between"
    >
      <p role="status" className="text-muted-foreground">
        <span className="font-medium text-foreground">LED</span> · {getHint(isConnected, hasAccount, lastOrder)}
      </p>
      <div className="flex gap-2">
        {ledOrders.map(({ order, label }) => (
          <Button
            key={order}
            variant="outline"
            className="h-12 flex-1 px-5 sm:flex-none"
            disabled={!isConnected || !hasAccount}
            onClick={() => {
              onOrder(order)
              setLastOrder(order)
            }}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  )
}
