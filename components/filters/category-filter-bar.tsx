'use client'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CategoryIcon } from '@/components/shared/category-icon'
import type { PublicCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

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
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-muted-foreground text-xs">
          {selected.length === 0
            ? 'Nenhuma categoria selecionada: mostrando todas as atividades da universidade'
            : `${selected.length} categoria(s) selecionada(s)`}
        </p>
        {selected.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => onChange([])}>
            <X className="size-4" />
            Limpar
          </Button>
        ) : null}
      </div>

      <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-1">
        {categories.map((category) => {
          const isActive = selected.includes(category.slug)

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => toggle(category.slug)}
              className={cn(
                'flex min-w-40 shrink-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-all',
                isActive
                  ? 'border-primary bg-primary/10 shadow-sm'
                  : 'hover:bg-accent/60 border-transparent bg-muted/60',
              )}
              aria-pressed={isActive}
            >
              <CategoryIcon category={category} size={28} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium">{category.name}</span>
                <span className="text-muted-foreground block text-[11px]">
                  {category.total} atividade{category.total === 1 ? '' : 's'}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
