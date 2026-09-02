'use client'

import { useMemo, useState } from 'react'
import { Check, ChevronsUpDown, Loader2, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CategoryIcon } from '@/components/shared/category-icon'
import type { Category } from '@/lib/types'
import { cn } from '@/lib/utils'

export function CategoryCombobox({
  categories,
  selected,
  onChange,
  isLoading,
  disabled,
}: {
  categories: Category[]
  selected: string[]
  onChange: (ids: string[]) => void
  isLoading?: boolean
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)

  const sdgCategories = useMemo(
    () => categories.filter((category) => category.isSystem),
    [categories],
  )
  const customCategories = useMemo(
    () => categories.filter((category) => !category.isSystem),
    [categories],
  )

  const selectedCategories = useMemo(
    () => categories.filter((category) => selected.includes(category.id)),
    [categories, selected],
  )

  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id])
  }

  const renderItem = (category: Category) => {
    const isSelected = selected.includes(category.id)

    return (
      <CommandItem
        key={category.id}
        value={`${category.name} ${category.slug}`}
        onSelect={() => toggle(category.id)}
        className="items-start"
      >
        <span
          className={cn(
            'flex size-4 items-center justify-center rounded-[4px] border',
            isSelected ? 'bg-primary border-primary text-primary-foreground' : 'border-input',
          )}
        >
          {isSelected ? <Check className="size-3" /> : null}
        </span>
        <CategoryIcon category={category} size={22} />
        <span className="min-w-0 flex-1 wrap-anywhere">{category.name}</span>
      </CommandItem>
    )
  }

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled || isLoading}
            className="w-full justify-between font-normal"
          >
            <span className={cn('truncate', selected.length === 0 && 'text-muted-foreground')}>
              {isLoading
                ? 'Carregando categorias...'
                : selected.length === 0
                  ? 'Selecione uma ou mais categorias'
                  : `${selected.length} categoria(s) selecionada(s)`}
            </span>
            {isLoading ? (
              <Loader2 className="size-4 animate-spin opacity-50" />
            ) : (
              <ChevronsUpDown className="size-4 opacity-50" />
            )}
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-(--radix-popover-trigger-width) min-w-0 p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar categoria..." />
            <CommandList>
              <CommandEmpty>Nenhuma categoria encontrada.</CommandEmpty>

              <CommandGroup heading="Objetivos de Desenvolvimento Sustentável">
                {sdgCategories.map(renderItem)}
              </CommandGroup>

              {customCategories.length > 0 ? (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Categorias da universidade">
                    {customCategories.map(renderItem)}
                  </CommandGroup>
                </>
              ) : null}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedCategories.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {selectedCategories.map((category) => (
            <Badge key={category.id} variant="secondary" className="gap-1.5 py-1 pr-1 pl-1.5">
              <CategoryIcon category={category} size={16} />
              <span className="max-w-52 truncate">{category.name}</span>
              <button
                type="button"
                onClick={() => toggle(category.id)}
                className="hover:bg-background/60 rounded-sm p-0.5"
                aria-label={`Remover ${category.name}`}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : null}
    </div>
  )
}
