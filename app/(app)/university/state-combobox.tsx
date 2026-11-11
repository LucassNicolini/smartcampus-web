'use client'

import { useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const states = [
  ['AC', 'Acre'],
  ['AL', 'Alagoas'],
  ['AP', 'Amapá'],
  ['AM', 'Amazonas'],
  ['BA', 'Bahia'],
  ['CE', 'Ceará'],
  ['DF', 'Distrito Federal'],
  ['ES', 'Espírito Santo'],
  ['GO', 'Goiás'],
  ['MA', 'Maranhão'],
  ['MT', 'Mato Grosso'],
  ['MS', 'Mato Grosso do Sul'],
  ['MG', 'Minas Gerais'],
  ['PA', 'Pará'],
  ['PB', 'Paraíba'],
  ['PR', 'Paraná'],
  ['PE', 'Pernambuco'],
  ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'],
  ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'],
  ['RR', 'Roraima'],
  ['SC', 'Santa Catarina'],
  ['SP', 'São Paulo'],
  ['SE', 'Sergipe'],
  ['TO', 'Tocantins'],
] as const

function normalize(value: string): string {
  return value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

export function StateCombobox({
  id,
  value,
  onChange,
}: {
  id: string
  value: string
  onChange: (value: string) => void
}) {
  const [open, setOpen] = useState(false)
  const normalizedValue = normalize(value)
  const selected = states.find(
    ([uf, name]) => uf.toLowerCase() === normalizedValue || normalize(name) === normalizedValue,
  )

  function select(value: string) {
    onChange(value)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-describedby={`${id}-selection`}
          title={selected?.[1] ?? value}
          className="w-full justify-between font-normal"
        >
          <span className={cn('truncate', !value && 'text-muted-foreground')}>
            {selected?.[0] ?? (value || 'UF')}
          </span>
          <span id={`${id}-selection`} className="sr-only">
            {selected?.[1] ?? (value || 'Nenhum estado selecionado')}
          </span>
          <ChevronsUpDown data-icon="inline-end" className="opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label="Escolher estado"
        className="max-w-(--radix-popover-content-available-width) p-0"
      >
        <Command
          filter={(uf, query, keywords) => {
            const term = normalize(query)
            if (normalize(uf) === term) return 1
            return keywords?.some((name) => normalize(name).includes(term)) ? 0.5 : 0
          }}
        >
          <CommandInput aria-label="Buscar estado" placeholder="Buscar por nome ou sigla..." />
          <CommandList>
            <CommandEmpty>Nenhum estado encontrado.</CommandEmpty>
            <CommandGroup>
              {value ? (
                <CommandItem
                  value="sem-estado"
                  keywords={['Sem estado']}
                  onSelect={() => select('')}
                >
                  Sem estado
                </CommandItem>
              ) : null}
              {states.map(([uf, name]) => (
                <CommandItem key={uf} value={uf} keywords={[name]} onSelect={() => select(uf)}>
                  <span className="flex-1">{name}</span>
                  <span className="text-muted-foreground text-xs">{uf}</span>
                  <Check className={cn(selected?.[0] !== uf && 'invisible')} aria-hidden="true" />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
