'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Database } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar, FilterField } from '@/components/shared/filter-bar'
import { PageShell } from '@/components/shared/page-header'
import { useActivities, useRecords } from '@/hooks/use-queries'
import { formatDateTime, formatNumber, formatValueWithUnit, sourceLabels } from '@/lib/format'

function dateInput(offsetInDays: number): string {
  const date = new Date()
  date.setDate(date.getDate() + offsetInDays)

  return date.toISOString().slice(0, 10)
}

export function RecordListView() {
  const searchParams = useSearchParams()
  const [activityId, setActivityId] = useState(searchParams.get('activity') ?? 'all')
  const [from, setFrom] = useState(() => dateInput(-1))
  const [to, setTo] = useState(() => dateInput(1))
  const [page, setPage] = useState(1)

  const activities = useActivities({ perPage: 100 })
  const records = useRecords({
    activityId: activityId === 'all' ? undefined : activityId,
    from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
    to: to ? new Date(`${to}T23:59:59`).toISOString() : undefined,
    page,
    perPage: PAGE_SIZE,
  })

  const meta = records.data?.meta

  return (
    <PageShell
      title="Registros"
      description="Histórico dos valores recebidos pelas atividades da universidade, por sensores IoT ou lançados manualmente. O período começa no dia anterior e vai até o dia seguinte."
    >
      <FilterBar className="lg:grid-cols-3 xl:grid-cols-3">
        <FilterField label="Atividade" htmlFor="record-activity">
          <Select
            value={activityId}
            onValueChange={(value) => {
              setActivityId(value)
              setPage(1)
            }}
          >
            <SelectTrigger id="record-activity" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as atividades</SelectItem>
              {(activities.data?.data ?? []).map((activity) => (
                <SelectItem key={activity.id} value={activity.id}>
                  {activity.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Data inicial" htmlFor="record-from">
          <Input
            id="record-from"
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value)
              setPage(1)
            }}
          />
        </FilterField>

        <FilterField label="Data final" htmlFor="record-to">
          <Input
            id="record-to"
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value)
              setPage(1)
            }}
          />
        </FilterField>
      </FilterBar>

      <Card>
        <CardHeader>
          <CardTitle>Histórico</CardTitle>
          <CardDescription>
            {formatNumber(meta?.total ?? 0)} registro(s) no período selecionado
          </CardDescription>
        </CardHeader>
        <CardContent>
          {records.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : records.data && records.data.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Atividade</TableHead>
                  <TableHead>Medição</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead>Origem</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Observação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.data.data.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      {record.activity ? (
                        <Link
                          href={`/activity/${record.activity.slug}`}
                          className="font-medium hover:underline"
                        >
                          {record.activity.title}
                        </Link>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>{record.metric.label}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {record.textValue ??
                        (record.boolValue === null
                          ? formatValueWithUnit(record.numericValue, record.metric.unit)
                          : record.boolValue
                            ? 'Sim'
                            : 'Não')}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{sourceLabels[record.source]}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {formatDateTime(record.recordedAt)}
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-xs truncate text-xs">
                      {record.note ?? '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Database}
              title="Nenhum registro no período"
              description="Ajuste as datas do filtro, envie medições pela API de ingestão ou lance registros manualmente na atividade."
            />
          )}

          {meta ? (
            <DataPagination
              className="mt-4"
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              itemLabel="registro(s)"
              onPageChange={setPage}
            />
          ) : null}
        </CardContent>
      </Card>
    </PageShell>
  )
}
