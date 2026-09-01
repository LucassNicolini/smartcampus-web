'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CalendarIcon, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { fromDateValue, toDateValue } from '@/components/shared/date-picker'
import { cn } from '@/lib/utils'

export type DateRangeValue = { from: string; to: string }

function label(range: DateRangeValue): string | null {
  const from = fromDateValue(range.from)
  const to = fromDateValue(range.to)

  if (from && to) {
    return `${format(from, 'dd/MM/yyyy', { locale: ptBR })} – ${format(to, 'dd/MM/yyyy', { locale: ptBR })}`
  }

  if (from) return `A partir de ${format(from, 'dd/MM/yyyy', { locale: ptBR })}`
  if (to) return `Até ${format(to, 'dd/MM/yyyy', { locale: ptBR })}`

  return null
}

export function DateRangePicker({
  id,
  value,
  onChange,
  placeholder = 'Selecione o período',
  disabled,
  className,
}: {
  id?: string
  value: DateRangeValue
  onChange: (value: DateRangeValue) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)

  const from = fromDateValue(value.from)
  const to = fromDateValue(value.to)
  const text = label(value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn('w-full justify-start px-3 font-normal', className)}
        >
          <CalendarIcon className="size-4 opacity-60" />
          <span className={cn('truncate', !text && 'text-muted-foreground')}>
            {text ?? placeholder}
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          locale={ptBR}
          autoFocus
          numberOfMonths={2}
          captionLayout="dropdown"
          defaultMonth={from ?? to}
          selected={{ from, to }}
          onSelect={(range) => {
            onChange({ from: toDateValue(range?.from), to: toDateValue(range?.to) })
          }}
          className="sm:[--cell-size:--spacing(9)]"
        />

        <div className="flex items-center justify-between gap-2 border-t p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              onChange({ from: '', to: '' })
              setOpen(false)
            }}
          >
            <X className="size-4" />
            Limpar
          </Button>
          <Button type="button" size="sm" onClick={() => setOpen(false)}>
            Aplicar
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
