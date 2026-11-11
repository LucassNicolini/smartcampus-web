import { MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

export function MapPinContent({
  label,
  color,
  badge,
  selected = false,
  showLabel = false,
}: {
  label: string
  color: string
  badge?: string | null
  selected?: boolean
  showLabel?: boolean
}) {
  return (
    <span className="relative flex flex-col items-center">
      <span
        data-pin-part="head"
        className={cn(
          'flex size-8 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform',
          selected ? 'scale-125' : showLabel ? 'scale-110' : 'group-hover:scale-110',
        )}
        style={{ backgroundColor: color }}
      >
        <MapPin className="size-4 text-white" />
      </span>
      <span
        data-pin-part="tip"
        className="size-2 -translate-y-1 rotate-45 border-r-2 border-b-2 border-white"
        style={{ backgroundColor: color }}
      />
      <span
        data-pin-part="label"
        className={cn(
          'bg-background/95 text-foreground pointer-events-none absolute top-full left-1/2 w-max max-w-44 -translate-x-1/2 rounded-md border px-2 py-1 text-center text-xs font-medium wrap-anywhere shadow-md',
          showLabel ? 'block' : 'hidden group-hover:block',
        )}
      >
        <span data-pin-text>{label}</span>
        {badge ? (
          <span
            data-pin-text
            className="text-muted-foreground block text-[11px] font-normal wrap-anywhere"
          >
            {badge}
          </span>
        ) : null}
      </span>
    </span>
  )
}
