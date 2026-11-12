'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { PackageOpen, Search } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataPagination, PAGE_SIZE } from '@/components/shared/data-pagination'
import { DateRangePicker } from '@/components/shared/date-range-picker'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar, FilterField } from '@/components/shared/filter-bar'
import { PageShell } from '@/components/shared/page-header'
import { useActivities, useMovements, useUsers } from '@/hooks/use-queries'
import { formatDay, formatNumber } from '@/lib/format'
import { useSessionUser } from '@/hooks/use-api'
import { isAdministrator, managedActivityType } from '@/lib/permissions'

export function MovementListView() {
  const { user } = useSessionUser()
  const administrator = isAdministrator(user?.role)
  const searchParams = useSearchParams()
  const [search, setSearch] = useState('')
  const [activityId, setActivityId] = useState(searchParams.get('activity') ?? 'all')
  const [createdById, setCreatedById] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)

  const actions = useActivities({
    type: managedActivityType(user?.role) ?? 'ACTION',
    perPage: 100,
    sort: 'title',
  })
  const users = useUsers({ perPage: 100 }, administrator)

  const movements = useMovements({
    page,
    perPage: PAGE_SIZE,
    search: search.trim() ? search.trim() : undefined,
    activityId: activityId === 'all' ? undefined : activityId,
    createdById: createdById === 'all' ? undefined : createdById,
    // A data da movimentação é gravada sem hora, então o fim do período vai até o último instante do dia.
    from: from || undefined,
    to: to ? `${to}T23:59:59.999Z` : undefined,
  })

  const meta = movements.data?.meta

  return (
    <PageShell
      title="Movimentações"
      description={
        administrator
          ? 'Tudo o que foi lançado nas ações da universidade, da data mais recente para a mais antiga.'
          : 'Movimentações das atividades vinculadas a você, da data mais recente para a mais antiga.'
      }
    >
      <FilterBar>
        <FilterField label="Nome" htmlFor="movement-search">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="movement-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Buscar por nome, descrição ou ação"
              className="pl-9"
            />
          </div>
        </FilterField>

        <FilterField
          label={user?.role === 'PROJECT_MANAGER' ? 'Projeto' : 'Ação'}
          htmlFor="movement-activity"
        >
          <Select
            value={activityId}
            onValueChange={(value) => {
              setActivityId(value)
              setPage(1)
            }}
          >
            <SelectTrigger id="movement-activity" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {(actions.data?.data ?? []).map((activity) => (
                <SelectItem key={activity.id} value={activity.id}>
                  {activity.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        {administrator ? (
          <FilterField label="Lançado por" htmlFor="movement-user">
            <Select
              value={createdById}
              onValueChange={(value) => {
                setCreatedById(value)
                setPage(1)
              }}
            >
              <SelectTrigger id="movement-user" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {(users.data?.data ?? []).map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>
        ) : null}

        <FilterField label="Data da movimentação" htmlFor="movement-period">
          <DateRangePicker
            id="movement-period"
            value={{ from, to }}
            onChange={(range) => {
              setFrom(range.from)
              setTo(range.to)
              setPage(1)
            }}
            placeholder="Todo o período"
          />
        </FilterField>
      </FilterBar>

      <Card>
        <CardHeader>
          <CardTitle>Histórico</CardTitle>
        </CardHeader>
        <CardContent>
          {movements.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : movements.data && movements.data.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Data</TableHead>
                  <TableHead>Atividade</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">Quantidade</TableHead>
                  <TableHead>Lançado por</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.data.data.map((movement) => (
                  <TableRow key={movement.id}>
                    <TableCell className="text-muted-foreground text-xs">
                      {formatDay(movement.movedAt)}
                    </TableCell>
                    <TableCell className="max-w-56">
                      {movement.activity ? (
                        <Link
                          href={`/activity/${movement.activity.slug}`}
                          className="line-clamp-2 font-medium wrap-anywhere whitespace-normal hover:underline"
                        >
                          {movement.activity.title}
                        </Link>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell className="max-w-56 wrap-anywhere whitespace-normal">
                      {movement.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-md text-sm wrap-anywhere whitespace-normal">
                      {movement.description}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatNumber(movement.quantity)}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {movement.createdBy?.name ?? '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={PackageOpen}
              title="Nenhuma movimentação encontrada"
              description={
                user?.role === 'PROJECT_MANAGER'
                  ? 'As movimentações das atividades vinculadas a você aparecem nesta tela.'
                  : 'Ajuste os filtros ou use o botão Movimentar ação na listagem de atividades.'
              }
            />
          )}

          {meta ? (
            <DataPagination
              className="mt-4"
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              itemLabel="movimentação(ões)"
              onPageChange={setPage}
            />
          ) : null}
        </CardContent>
      </Card>
    </PageShell>
  )
}
