'use client'

import { Radio } from 'lucide-react'
import type { RealtimeStatus } from '@/hooks/use-realtime'
import { cn } from '@/lib/utils'

const labels: Record<RealtimeStatus, string> = {
  idle: 'Tempo real inativo',
  connecting: 'Conectando ao tempo real',
  open: 'Tempo real conectado',
  closed: 'Tempo real reconectando',
}

const styles: Record<RealtimeStatus, string> = {
  idle: 'text-muted-foreground',
  connecting: 'text-amber-600 dark:text-amber-400',
  open: 'text-emerald-600 dark:text-emerald-400',
  closed: 'text-destructive',
}

export function RealtimeBadge({
  status,
  className,
}: {
  status: RealtimeStatus
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium',
        styles[status],
        className,
      )}
      title={labels[status]}
    >
      <Radio className={cn('size-3.5', status === 'open' && 'animate-pulse')} />
      {labels[status]}
    </span>
  )
}
