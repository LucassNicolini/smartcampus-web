'use client'

import { useState } from 'react'
import { format, isValid, parse } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CalendarIcon, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const FORMAT = 'yyyy-MM-dd'

export function toDateValue(date: Date | undefined): string {
  return date ? format(date, FORMAT) : ''
}

export function fromDateValue(value: string | null | undefined): Date | undefined {
  if (!value) return undefined

  const parsed = parse(value.slice(0, 10), FORMAT, new Date())

  return isValid(parsed) ? parsed : undefined
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = 'Selecione a data',
  disabled,
  className,
}: {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const selected = fromDateValue(value)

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
          <span className={cn('truncate', !selected && 'text-muted-foreground')}>
            {selected ? format(selected, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : placeholder}
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={ptBR}
          autoFocus
          captionLayout="dropdown"
          selected={selected}
          defaultMonth={selected}
          onSelect={(date) => {
            onChange(toDateValue(date))
            setOpen(false)
          }}
        />

        {selected ? (
          <div className="border-t p-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
            >
              <X className="size-4" />
              Limpar data
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
