'use client'

import { useEffect, useState } from 'react'
import { MapPinned, Trash2 } from 'lucide-react'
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
  imageWidth,
  imageHeight,
  value,
  onChange,
  triggerLabel = 'Marcar no mapa do campus',
  disabled,
}: {
  imageUrl?: string | null
  imageWidth?: number | null
  imageHeight?: number | null
  value: PickedLocation | null
  onChange: (value: PickedLocation | null) => void
  triggerLabel?: string
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<MapPoint | null>(
    value ? { x: value.mapX, y: value.mapY } : null,
  )
  const [label, setLabel] = useState(value?.locationLabel ?? '')

  useEffect(() => {
    if (!open) return
    setDraft(value ? { x: value.mapX, y: value.mapY } : null)
    setLabel(value?.locationLabel ?? '')
  }, [open, value])

  const confirm = () => {
    if (!draft) return
    onChange({ mapX: draft.x, mapY: draft.y, locationLabel: label.trim() ? label.trim() : null })
    setOpen(false)
  }

  return (
    <div className="space-y-2">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button type="button" variant="outline" disabled={disabled}>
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
            imageWidth={imageWidth}
            imageHeight={imageHeight}
            draft={draft}
            onPick={setDraft}
            emptyLabel="Clique para marcar o local"
          />

          <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="location-label">Referência do local</Label>
              <Input
                id="location-label"
                value={label}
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
            <Button type="button" variant="ghost" onClick={() => setDraft(null)} disabled={!draft}>
              <Trash2 className="size-4" />
              Limpar
            </Button>
            <Button type="button" onClick={confirm} disabled={!draft}>
              Confirmar local
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {value ? (
        <p className="text-muted-foreground text-sm">
          Local marcado{value.locationLabel ? `: ${value.locationLabel}` : ''}{' '}
          <span className="font-mono text-xs">
            (x {value.mapX.toFixed(1)}% · y {value.mapY.toFixed(1)}%)
          </span>
          <button
            type="button"
            className="text-destructive ml-2 underline underline-offset-4"
            onClick={() => onChange(null)}
          >
            remover
          </button>
        </p>
      ) : (
        <p className="text-muted-foreground text-sm">
          Nenhum local marcado. A atividade não aparecerá no mapa público.
        </p>
      )}
    </div>
  )
}
