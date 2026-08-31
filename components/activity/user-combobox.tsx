'use client'

import { useMemo, useState } from 'react'
import { Check, ChevronsUpDown, Loader2, X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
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
import { initials, roleLabels } from '@/lib/format'
import type { AppUser } from '@/lib/types'
import { cn } from '@/lib/utils'

export function UserCombobox({
  users,
  selected,
  onChange,
  isLoading,
  disabled,
}: {
  users: AppUser[]
  selected: string[]
  onChange: (ids: string[]) => void
  isLoading?: boolean
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)

  const selectedUsers = useMemo(
    () => users.filter((user) => selected.includes(user.id)),
    [users, selected],
  )

  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id])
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
                ? 'Carregando a equipe...'
                : selected.length === 0
                  ? 'Selecione um ou mais responsáveis'
                  : `${selected.length} responsável(is) selecionado(s)`}
            </span>
            {isLoading ? (
              <Loader2 className="size-4 animate-spin opacity-50" />
            ) : (
              <ChevronsUpDown className="size-4 opacity-50" />
            )}
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
          <Command>
            <CommandInput placeholder="Buscar por nome, e-mail ou cargo..." />
            <CommandList>
              <CommandEmpty>Nenhum usuário encontrado.</CommandEmpty>

              <CommandGroup heading="Equipe da universidade">
                {users.map((user) => {
                  const isSelected = selected.includes(user.id)

                  return (
                    <CommandItem
                      key={user.id}
                      value={`${user.name} ${user.email} ${user.jobTitle ?? ''}`}
                      onSelect={() => toggle(user.id)}
                    >
                      <span
                        className={cn(
                          'flex size-4 items-center justify-center rounded-[4px] border',
                          isSelected
                            ? 'bg-primary border-primary text-primary-foreground'
                            : 'border-input',
                        )}
                      >
                        {isSelected ? <Check className="size-3" /> : null}
                      </span>
                      <Avatar className="size-6">
                        {user.avatarUrl ? (
                          <AvatarImage src={user.avatarUrl} alt={user.name} />
                        ) : null}
                        <AvatarFallback className="text-[10px]">
                          {initials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="min-w-0 flex-1 truncate">{user.name}</span>
                      <span className="text-muted-foreground shrink-0 text-xs">
                        {user.jobTitle ?? roleLabels[user.role]}
                      </span>
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedUsers.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {selectedUsers.map((user) => (
            <Badge key={user.id} variant="secondary" className="gap-1.5 py-1 pr-1 pl-1.5">
              <Avatar className="size-4">
                {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={user.name} /> : null}
                <AvatarFallback className="text-[8px]">{initials(user.name)}</AvatarFallback>
              </Avatar>
              <span className="max-w-52 truncate">{user.name}</span>
              <button
                type="button"
                onClick={() => toggle(user.id)}
                className="hover:bg-background/60 rounded-sm p-0.5"
                aria-label={`Remover ${user.name}`}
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
