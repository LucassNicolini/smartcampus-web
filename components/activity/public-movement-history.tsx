'use client'

import { useId, useState } from 'react'
import { Database } from 'lucide-react'
import { MovementList } from '@/components/activity/movement-list'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatNumber } from '@/lib/format'
import type { ActivityMovement } from '@/lib/types'

const PREVIEW_LIMIT = 5

export function PublicMovementHistory({ movements }: { movements: ActivityMovement[] }) {
  const id = useId()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const invalidRange = Boolean(from && to && from > to)
  const filtered =
    from && to && !invalidRange
      ? movements.filter((movement) => {
          const day = movement.movedAt.slice(0, 10)
          return day >= from && day <= to
        })
      : movements

  return (
    <div className="space-y-4">
      <MovementList movements={movements.slice(0, PREVIEW_LIMIT)} />
      {movements.length > PREVIEW_LIMIT ? (
        <Dialog
          onOpenChange={(open) => {
            if (open) {
              setFrom('')
              setTo('')
            }
          }}
        >
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full sm:w-auto">
              Ver todas as movimentações
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle>Todas as movimentações</DialogTitle>
              <DialogDescription>
                Histórico completo desta ação. Preencha as duas datas para filtrar o período.
              </DialogDescription>
            </DialogHeader>

            <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <div className="space-y-2">
                <Label htmlFor={`${id}-from`}>Data inicial</Label>
                <Input
                  id={`${id}-from`}
                  type="date"
                  value={from}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-to`}>Data final</Label>
                <Input
                  id={`${id}-to`}
                  type="date"
                  value={to}
                  aria-invalid={invalidRange}
                  aria-describedby={invalidRange ? `${id}-error` : undefined}
                  onChange={(event) => setTo(event.target.value)}
                />
              </div>
              <Button
                variant="outline"
                disabled={!from && !to}
                onClick={() => {
                  setFrom('')
                  setTo('')
                }}
              >
                Limpar filtro
              </Button>
            </div>

            {invalidRange ? (
              <p id={`${id}-error`} role="alert" className="text-destructive text-sm">
                A data final deve ser igual ou posterior à data inicial.
              </p>
            ) : (
              <>
                <p role="status" className="text-muted-foreground text-sm">
                  {formatNumber(filtered.length)} movimentação(ões)
                </p>
                {filtered.length > 0 ? (
                  <MovementList movements={filtered} />
                ) : (
                  <EmptyState icon={Database} title="Nenhuma movimentação neste período" />
                )}
              </>
            )}
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  )
}
