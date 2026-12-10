import { SettingsDialog } from '@/components/settings-dialog'
import { StatusBadge } from '@/components/status-badge'
import type { BrokerConfig, ConnectionStatus } from '@/types/broker'

type HeaderProps = {
  status: ConnectionStatus
  config: BrokerConfig
}

export function Header({ status, config }: HeaderProps) {
  return (
    <header data-chrome className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b bg-background/70 px-4 py-2 backdrop-blur-lg backdrop-saturate-150">
      <h1 className="font-semibold tracking-tight">Station météo</h1>
      <div className="flex items-center gap-2 max-sm:w-full max-sm:justify-between">
        <StatusBadge status={status} />
        <SettingsDialog config={config} />
      </div>
    </header>
  )
}
