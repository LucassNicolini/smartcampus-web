'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

export type MapPoint = { x: number; y: number }

export type CampusMapPin = {
  id: string
  x: number
  y: number
  label: string
  color: string
  badge?: string | null
}

export const FALLBACK_MAP_IMAGE = '/campus-map.svg'

function PinTag({
  readOnly,
  onClick,
  className,
  style,
  label,
  children,
}: {
  readOnly: boolean
  onClick: (event: React.MouseEvent) => void
  className: string
  style: React.CSSProperties
  label: string
  children: React.ReactNode
}) {
  if (readOnly) {
    return (
      <span className={className} style={style} aria-label={label}>
        {children}
      </span>
    )
  }

  return (
    <button type="button" onClick={onClick} className={className} style={style} aria-label={label}>
      {children}
    </button>
  )
}

export function CampusMap({
  imageUrl,
  pins = [],
  draft,
  selectedId,
  onSelect,
  onPick,
  className,
  overlay,
  emptyLabel,
  readOnly = false,
}: {
  imageUrl?: string | null
  pins?: CampusMapPin[]
  draft?: MapPoint | null
  selectedId?: string | null
  onSelect?: (id: string) => void
  onPick?: (point: MapPoint) => void
  className?: string
  overlay?: React.ReactNode
  emptyLabel?: string
  readOnly?: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null)

  const source = imageUrl ?? FALLBACK_MAP_IMAGE

  useEffect(() => {
    setNaturalSize(null)
  }, [source])

  const aspect =
    naturalSize && naturalSize.width > 0 && naturalSize.height > 0
      ? `${naturalSize.width} / ${naturalSize.height}`
      : '16 / 10'

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!onPick || !containerRef.current) return

      const rect = containerRef.current.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width) * 100
      const y = ((event.clientY - rect.top) / rect.height) * 100

      onPick({
        x: Number(Math.min(100, Math.max(0, x)).toFixed(2)),
        y: Number(Math.min(100, Math.max(0, y)).toFixed(2)),
      })
    },
    [onPick],
  )

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      role={onPick ? 'button' : undefined}
      tabIndex={onPick ? 0 : undefined}
      className={cn(
        'bg-muted relative w-full overflow-hidden rounded-xl border',
        onPick && 'map-grab',
        className,
      )}
      style={{ aspectRatio: aspect }}
    >
      <Image
        src={source}
        onLoad={(event) => {
          const target = event.currentTarget

          if (target.naturalWidth && target.naturalHeight) {
            setNaturalSize({ width: target.naturalWidth, height: target.naturalHeight })
          }
        }}
        alt="Mapa do campus"
        fill
        sizes="(max-width: 1024px) 100vw, 1024px"
        className="object-cover select-none"
        priority
        unoptimized
      />

      {pins.map((pin) => {
        const isSelected = selectedId === pin.id

        return (
          <PinTag
            key={pin.id}
            readOnly={readOnly}
            onClick={(event) => {
              event.stopPropagation()
              onSelect?.(pin.id)
            }}
            className={cn(
              'group absolute -translate-x-1/2 -translate-y-full focus-visible:outline-none',
              isSelected ? 'z-30' : 'z-20',
            )}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            label={pin.label}
          >
            <span className="relative flex flex-col items-center">
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform',
                  isSelected ? 'scale-125' : 'group-hover:scale-110',
                )}
                style={{ backgroundColor: pin.color }}
              >
                <MapPin className="size-4 text-white" />
              </span>
              <span
                className="size-2 -translate-y-1 rotate-45 border-r-2 border-b-2 border-white"
                style={{ backgroundColor: pin.color }}
              />
              <span className="bg-background/95 text-foreground pointer-events-none absolute top-full left-1/2 hidden max-w-44 -translate-x-1/2 rounded-md border px-2 py-1 text-xs font-medium shadow-md group-hover:block">
                {pin.label}
                {pin.badge ? (
                  <span className="text-muted-foreground block text-[11px] font-normal">
                    {pin.badge}
                  </span>
                ) : null}
              </span>
            </span>
          </PinTag>
        )
      })}

      {draft ? (
        <span
          className="border-primary bg-primary/20 pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-full"
          style={{ left: `${draft.x}%`, top: `${draft.y}%` }}
        >
          <span className="relative flex flex-col items-center">
            <span className="bg-primary flex size-9 animate-bounce items-center justify-center rounded-full border-2 border-white shadow-xl">
              <MapPin className="size-5 text-white" />
            </span>
          </span>
        </span>
      ) : null}

      {pins.length === 0 && !draft && emptyLabel ? (
        <span className="bg-background/90 text-muted-foreground absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border px-3 py-1 text-xs">
          {emptyLabel}
        </span>
      ) : null}

      {overlay}
    </div>
  )
}
