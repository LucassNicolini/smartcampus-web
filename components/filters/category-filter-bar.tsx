'use client'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { CategoryIcon } from '@/components/shared/category-icon'
import type { PublicCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

function countLabel(total: number): string {
  return total > 99 ? '99+' : String(total)
}

export function CategoryFilterBar({
  categories,
  selected,
  onChange,
  className,
}: {
  categories: PublicCategory[]
  selected: string[]
  onChange: (slugs: string[]) => void
  className?: string
}) {
  const toggle = (slug: string) => {
    onChange(
      selected.includes(slug) ? selected.filter((item) => item !== slug) : [...selected, slug],
    )
  }

  return (
    <div className={cn('bg-card/95 rounded-xl border p-3 shadow-sm backdrop-blur', className)}>
      <div className="mb-2 flex min-h-8 items-center justify-between gap-3">
        <p className="text-muted-foreground text-xs">
          {selected.length === 0
            ? 'Clique em uma categoria para filtrar o mapa; passe o mouse para ver o nome'
            : `${selected.length} categoria(s) selecionada(s)`}
        </p>
        {selected.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => onChange([])}>
            <X className="size-4" />
            Limpar
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-3 pt-1.5 pr-1.5">
        {categories.map((category) => {
          const isActive = selected.includes(category.slug)
          const label = `${category.name}: ${category.total} atividade${category.total === 1 ? '' : 's'}`

          return (
            <Tooltip key={category.id}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => toggle(category.slug)}
                  aria-pressed={isActive}
                  aria-label={label}
                  className={cn(
                    'focus-visible:ring-ring relative rounded-lg p-0.5 transition-all focus-visible:ring-2 focus-visible:outline-none',
                    isActive
                      ? 'ring-primary ring-offset-background ring-2 ring-offset-2'
                      : 'opacity-90 hover:scale-105 hover:opacity-100',
                    selected.length > 0 && !isActive && 'opacity-60',
                  )}
                >
                  <CategoryIcon category={category} size={44} nativeTitle={false} />
                  <span
                    aria-hidden
                    className="border-background bg-destructive absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 px-1 text-[10px] leading-none font-semibold text-white tabular-nums shadow-sm"
                  >
                    {countLabel(category.total)}
                  </span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-56 text-center">
                {category.name}
              </TooltipContent>
            </Tooltip>
          )
        })}
      </div>
    </div>
  )
}
