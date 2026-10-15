'use client'

import { useEffect, useState } from 'react'
import { Loader2, MapPinned, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CampusMap, type MapPoint } from '@/components/map/campus-map'

export type PickedLocation = { mapX: number; mapY: number; locationLabel: string | null }

export function MapLocationPicker({
  imageUrl,
  value,
  onChange,
  onRemove,
  triggerLabel = 'Marcar no mapa do campus',
  disabled,
}: {
  imageUrl?: string | null
  value: PickedLocation | null
  onChange: (value: PickedLocation | null) => void | boolean | Promise<void | boolean>
  onRemove?: () => void | boolean | Promise<void | boolean>
  triggerLabel?: string
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState<'save' | 'remove' | null>(null)
  const busy = Boolean(disabled || pending)
  const [draft, setDraft] = useState<MapPoint | null>(
    value ? { x: value.mapX, y: value.mapY } : null,
  )
  const [label, setLabel] = useState(value?.locationLabel ?? '')

  useEffect(() => {
    if (!open) return
    setDraft(value ? { x: value.mapX, y: value.mapY } : null)
    setLabel(value?.locationLabel ?? '')
  }, [open, value])

  const confirm = async () => {
    if (!draft || busy) return
    setPending('save')
    try {
      const result = await onChange({
        mapX: draft.x,
        mapY: draft.y,
        locationLabel: label.trim() ? label.trim() : null,
      })
      if (result !== false) setOpen(false)
    } finally {
      setPending(null)
    }
  }

  const remove = async () => {
    if (busy) return
    setPending('remove')
    try {
      const result = await (onRemove ? onRemove() : onChange(null))
      if (result === false) return
      setDraft(null)
      setLabel('')
      setOpen(false)
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="space-y-2">
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!busy) setOpen(nextOpen)
        }}
      >
        <DialogTrigger asChild>
          <Button type="button" variant="outline" disabled={busy}>
            <MapPinned className="size-4" />
            {triggerLabel}
          </Button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Onde a atividade foi realizada?</DialogTitle>
            <DialogDescription>
              Clique no mapa do campus para posicionar o pin. A posição é salva em porcentagem,
              então o pin continua correto em qualquer tamanho de tela.
            </DialogDescription>
          </DialogHeader>

          <CampusMap
            imageUrl={imageUrl}
            draft={draft}
            onPick={busy ? undefined : setDraft}
            emptyLabel="Clique para marcar o local"
            zoomable
          />

          <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="location-label">Referência do local</Label>
              <Input
                id="location-label"
                maxLength={50}
                value={label}
                disabled={busy}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="Bloco A - telhado norte"
              />
            </div>
            <div className="text-muted-foreground text-sm">
              {draft ? (
                <span className="font-mono">
                  x {draft.x.toFixed(1)}% · y {draft.y.toFixed(1)}%
                </span>
              ) : (
                'Nenhum ponto selecionado'
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-destructive/25 bg-destructive/5 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => void remove()}
              disabled={busy || (!draft && !value)}
            >
              {pending === 'remove' ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              {pending === 'remove' ? 'Removendo...' : 'Remover marcação'}
            </Button>
            <Button type="button" onClick={() => void confirm()} disabled={!draft || busy}>
              {pending === 'save' ? <Loader2 className="size-4 animate-spin" /> : null}
              {pending === 'save' ? 'Salvando...' : 'Confirmar local'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {value ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-muted-foreground text-sm">
            Local marcado{value.locationLabel ? `: ${value.locationLabel}` : ''}{' '}
            <span className="font-mono text-xs">
              (x {value.mapX.toFixed(1)}% · y {value.mapY.toFixed(1)}%)
            </span>
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-destructive/25 bg-destructive/5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => void remove()}
            disabled={busy}
          >
            {pending === 'remove' ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            {pending === 'remove' ? 'Removendo...' : 'Remover marcação'}
          </Button>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">
          Nenhum local marcado. A atividade não aparecerá no mapa público.
        </p>
      )}
    </div>
  )
}
