'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, Search, Sprout } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { ActivityTable } from '@/components/activity/activity-table'
import { CategoryCombobox } from '@/components/activity/category-combobox'
import { DataPagination, PAGE_SIZE } from '@/components/shared/data-pagination'
import { DateRangePicker } from '@/components/shared/date-range-picker'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar, FilterField } from '@/components/shared/filter-bar'
import { PageShell } from '@/components/shared/page-header'
import { useActivities, useCategories } from '@/hooks/use-queries'
import { useSessionUser } from '@/hooks/use-api'
import { managedActivityType } from '@/lib/permissions'
import type { ActivityType } from '@/lib/types'

type TypeFilter = 'all' | ActivityType

export function ActivityListView({ initialCategory }: { initialCategory?: string }) {
  const { user } = useSessionUser()
  const allowedType = managedActivityType(user?.role)
  const [search, setSearch] = useState('')
  const [type, setType] = useState<TypeFilter>('all')
  const [status, setStatus] = useState('all')
  const [categoryIds, setCategoryIds] = useState<string[]>(initialCategory ? [initialCategory] : [])
  const [startFrom, setStartFrom] = useState('')
  const [endTo, setEndTo] = useState('')
  const [page, setPage] = useState(1)

  const categories = useCategories('all')

  const activities = useActivities({
    page,
    perPage: PAGE_SIZE,
    search: search.trim() ? search.trim() : undefined,
    type: allowedType ?? (type === 'all' ? undefined : type),
    status: status === 'all' ? undefined : status,
    categories: categoryIds.length > 0 ? categoryIds : undefined,
    startFrom: startFrom ? new Date(`${startFrom}T00:00:00`).toISOString() : undefined,
    endTo: endTo ? new Date(`${endTo}T23:59:59`).toISOString() : undefined,
  })

  const meta = activities.data?.meta

  return (
    <PageShell
      title={
        allowedType === 'ACTION'
          ? 'Minhas ações'
          : allowedType === 'PROJECT'
            ? 'Meus projetos'
            : 'Atividades'
      }
      description={
        allowedType
          ? 'Atividades vinculadas a você e suas movimentações.'
          : 'Projetos e ações da universidade, com link do projeto, movimentações das ações e localização no campus.'
      }
      actions={
        <Button asChild>
          <Link href="/activity/new">
            <Plus className="size-4" />
            Nova atividade
          </Link>
        </Button>
      }
    >
      <FilterBar>
        <FilterField label="Nome" htmlFor="activity-search" className="xl:col-span-2">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="activity-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Buscar por nome, resumo ou local"
              className="pl-9"
            />
          </div>
        </FilterField>

        <FilterField label="Tipo" htmlFor="activity-type">
          <Select
            value={allowedType ?? type}
            disabled={Boolean(allowedType)}
            onValueChange={(value) => {
              setType(value as TypeFilter)
              setPage(1)
            }}
          >
            <SelectTrigger id="activity-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="PROJECT">Projetos</SelectItem>
              <SelectItem value="ACTION">Ações</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Status" htmlFor="activity-status">
          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
          >
            <SelectTrigger id="activity-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="ACTIVE">Em andamento</SelectItem>
              <SelectItem value="PAUSED">Pausados</SelectItem>
              <SelectItem value="COMPLETED">Concluídos</SelectItem>
              <SelectItem value="DRAFT">Rascunhos</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Categorias" className="sm:col-span-2">
          <CategoryCombobox
            categories={categories.data?.data ?? []}
            selected={categoryIds}
            onChange={(ids) => {
              setCategoryIds(ids)
              setPage(1)
            }}
            isLoading={categories.isLoading}
          />
        </FilterField>

        <FilterField
          label="Início e encerramento"
          htmlFor="activity-period"
          className="sm:col-span-2"
        >
          <DateRangePicker
            id="activity-period"
            value={{ from: startFrom, to: endTo }}
            onChange={(range) => {
              setStartFrom(range.from)
              setEndTo(range.to)
              setPage(1)
            }}
            placeholder="Todo o período"
          />
        </FilterField>
      </FilterBar>

      <Card>
        <CardContent>
          {activities.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : activities.data && activities.data.data.length > 0 ? (
            <ActivityTable activities={activities.data.data} />
          ) : (
            <EmptyState
              icon={Sprout}
              title="Nenhuma atividade encontrada"
              description="Ajuste os filtros ou cadastre uma nova atividade."
              action={
                <Button asChild size="sm">
                  <Link href="/activity/new">Cadastrar atividade</Link>
                </Button>
              }
            />
          )}

          {meta ? (
            <DataPagination
              className="mt-4"
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              itemLabel="atividade(s)"
              onPageChange={setPage}
            />
          ) : null}
        </CardContent>
      </Card>
    </PageShell>
  )
}
