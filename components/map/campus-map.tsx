'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { MapPin, ZoomIn, ZoomOut } from 'lucide-react'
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

const MIN_ZOOM = 1
const MAX_ZOOM = 3
const ZOOM_STEP = 0.5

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
  zoomable = false,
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
  zoomable?: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null)
  const [zoom, setZoom] = useState(MIN_ZOOM)

  const source = imageUrl ?? FALLBACK_MAP_IMAGE

  useEffect(() => {
    setNaturalSize(null)
    setZoom(MIN_ZOOM)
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

  const changeZoom = useCallback(
    (direction: 1 | -1) => {
      setZoom((current) => {
        const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, current + direction * ZOOM_STEP))
        if (next === current) return current

        const scroller = scrollRef.current

        if (scroller) {
          const centerX = (scroller.scrollLeft + scroller.clientWidth / 2) * (next / current)
          const centerY = (scroller.scrollTop + scroller.clientHeight / 2) * (next / current)

          requestAnimationFrame(() => {
            scroller.scrollLeft = centerX - scroller.clientWidth / 2
            scroller.scrollTop = centerY - scroller.clientHeight / 2
          })
        }

        return next
      })
    },
    [setZoom],
  )

  const content = (
    <div
      ref={containerRef}
      onClick={handleClick}
      role={onPick ? 'button' : undefined}
      tabIndex={onPick ? 0 : undefined}
      className={cn('relative', onPick && 'map-grab')}
      style={{ width: `${zoom * 100}%`, aspectRatio: aspect }}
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
              <span className="bg-background/95 text-foreground pointer-events-none absolute top-full left-1/2 hidden w-max max-w-44 -translate-x-1/2 rounded-md border px-2 py-1 text-center text-xs font-medium wrap-anywhere shadow-md group-hover:block">
                {pin.label}
                {pin.badge ? (
                  <span className="text-muted-foreground block text-[11px] font-normal wrap-anywhere">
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
    </div>
  )

  return (
    <div
      className={cn('bg-muted relative w-full overflow-hidden rounded-xl border', className)}
      style={{ aspectRatio: aspect }}
    >
      {zoomable ? (
        <div
          ref={scrollRef}
          className={cn('absolute inset-0', zoom > MIN_ZOOM ? 'overflow-auto' : 'overflow-hidden')}
        >
          {content}
        </div>
      ) : (
        content
      )}

      {zoomable ? (
        <div className="absolute top-3 right-3 z-50 flex flex-col overflow-hidden rounded-lg border shadow-sm">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              changeZoom(1)
            }}
            disabled={zoom >= MAX_ZOOM}
            title="Aumentar zoom"
            aria-label="Aumentar zoom"
            className="bg-background/90 hover:bg-background text-foreground flex size-8 items-center justify-center transition-colors disabled:opacity-40"
          >
            <ZoomIn className="size-4" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              changeZoom(-1)
            }}
            disabled={zoom <= MIN_ZOOM}
            title="Diminuir zoom"
            aria-label="Diminuir zoom"
            className="bg-background/90 hover:bg-background text-foreground flex size-8 items-center justify-center border-t transition-colors disabled:opacity-40"
          >
            <ZoomOut className="size-4" />
          </button>
        </div>
      ) : null}

      {pins.length === 0 && !draft && emptyLabel ? (
        <span className="bg-background/90 text-muted-foreground absolute bottom-3 left-1/2 z-40 -translate-x-1/2 rounded-full border px-3 py-1 text-xs">
          {emptyLabel}
        </span>
      ) : null}

      {overlay}
    </div>
  )
}
