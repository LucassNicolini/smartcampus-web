import Image from 'next/image'
import { cn } from '@/lib/utils'

export type CategoryIconInput = {
  name: string
  colorHex: string
  iconUrl?: string | null
  sdgNumber?: number | null
}

export function CategoryIcon({
  category,
  size = 32,
  className,
  nativeTitle = true,
}: {
  category: CategoryIconInput
  size?: number
  className?: string
  nativeTitle?: boolean
}) {
  return (
    <span
      className={cn('relative inline-flex shrink-0 overflow-hidden rounded-md', className)}
      style={{ width: size, height: size, backgroundColor: category.colorHex }}
      title={nativeTitle ? category.name : undefined}
    >
      {category.iconUrl ? (
        <Image
          src={category.iconUrl}
          alt={category.name}
          width={size}
          height={size}
          className="size-full object-cover"
          unoptimized
        />
      ) : (
        <span className="flex size-full items-center justify-center text-xs font-semibold text-white">
          {category.sdgNumber ?? category.name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  )
}
