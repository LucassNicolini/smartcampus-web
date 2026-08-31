'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Database } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { useActivities, useRecords } from '@/hooks/use-queries'
import { formatDateTime, formatNumber, formatValueWithUnit, sourceLabels } from '@/lib/format'

export function RecordListView() {
  const searchParams = useSearchParams()
  const [activityId, setActivityId] = useState(searchParams.get('activity') ?? 'all')
  const [page, setPage] = useState(1)

  const activities = useActivities({ perPage: 100 })
  const records = useRecords({
    activityId: activityId === 'all' ? undefined : activityId,
    page,
    perPage: 20,
  })

  const meta = records.data?.meta

  return (
    <PageShell
      title="Registros"
      description="Todos os valores recebidos pelas atividades da universidade, por sensores IoT ou lançados manualmente."
    >
      <Card>
        <CardHeader>
          <CardTitle>Histórico</CardTitle>
          <CardDescription>
            {formatNumber(meta?.total ?? 0)} registro(s) no filtro atual
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-md">
            <Select
              value={activityId}
              onValueChange={(value) => {
                setActivityId(value)
                setPage(1)
              }}
            >
              <SelectTrigger>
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
          </div>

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
              title="Nenhum registro encontrado"
              description="Envie medições pela API de ingestão ou lance registros manualmente na atividade."
            />
          )}

          {meta && meta.totalPages > 1 ? (
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground text-sm">
                Página {meta.page} de {meta.totalPages} · {formatNumber(meta.total)} registros
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Próxima
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </PageShell>
  )
}
