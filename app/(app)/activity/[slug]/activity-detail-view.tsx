'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Database, ExternalLink, MapPinned, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ActivityForm } from '@/components/activity/activity-form'
import { MetricManager } from '@/components/activity/metric-manager'
import { RecordFormDialog } from '@/components/activity/record-form-dialog'
import { MetricChart } from '@/components/charts/metric-chart'
import { CampusMap } from '@/components/map/campus-map'
import { MapLocationPicker, type PickedLocation } from '@/components/map/map-location-picker'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import {
  useActivity,
  useActivityDashboard,
  useDeleteRecord,
  useRecords,
  useUniversity,
  useUpdateActivityLocation,
} from '@/hooks/use-queries'
import { ApiError } from '@/lib/api-client'
import {
  activityKindLabels,
  activityStatusLabels,
  activityStatusStyles,
  aggregationLabels,
  formatDate,
  formatDateTime,
  formatNumber,
  formatValueWithUnit,
  granularityLabels,
  sourceLabels,
} from '@/lib/format'
import type { Granularity } from '@/lib/types'

export function ActivityDetailView({ slug }: { slug: string }) {
  const [granularity, setGranularity] = useState<Granularity>('day')
  const activityQuery = useActivity(slug)
  const activity = activityQuery.data
  const university = useUniversity()

  const dashboard = useActivityDashboard(activity?.id, { granularity })
  const records = useRecords({ activityId: activity?.id, perPage: 25 })
  const updateLocation = useUpdateActivityLocation()
  const deleteRecord = useDeleteRecord()

  if (activityQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!activity) {
    return (
      <EmptyState
        title="Atividade não encontrada"
        description="Ela pode ter sido removida ou pertence a outra universidade."
        action={
          <Button asChild variant="outline">
            <Link href="/activity">Voltar para atividades</Link>
          </Button>
        }
      />
    )
  }

  const location: PickedLocation | null =
    activity.mapX !== null && activity.mapY !== null
      ? { mapX: activity.mapX, mapY: activity.mapY, locationLabel: activity.locationLabel }
      : null

  const saveLocation = async (value: PickedLocation | null) => {
    if (!value) return

    try {
      await updateLocation.mutateAsync({
        id: activity.id,
        body: { mapX: value.mapX, mapY: value.mapY, locationLabel: value.locationLabel },
      })
      toast.success('Local atualizado no mapa do campus.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível salvar o local.')
    }
  }

  const removeRecord = async (id: string) => {
    if (!window.confirm('Remover este registro?')) return

    try {
      await deleteRecord.mutateAsync(id)
      toast.success('Registro removido.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível remover.')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={activity.title}
        description={activity.summary ?? undefined}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={granularity}
              onValueChange={(value) => setGranularity(value as Granularity)}
            >
              <SelectTrigger size="sm" className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(granularityLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {activity.isPublic && university.data?.slug ? (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/public/${university.data.slug}/activity/${activity.slug}`}
                  target="_blank"
                >
                  <ExternalLink className="size-4" />
                  Página pública
                </Link>
              </Button>
            ) : null}
            <RecordFormDialog activityId={activity.id} metrics={activity.metrics} />
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{activityKindLabels[activity.kind]}</Badge>
        <Badge variant="secondary" className={activityStatusStyles[activity.status]}>
          {activityStatusLabels[activity.status]}
        </Badge>
        {activity.categories.map((category) => (
          <span key={category.id} className="flex items-center gap-1.5 rounded-md border px-2 py-1">
            <CategoryIcon category={category} size={18} />
            <span className="text-xs font-medium">{category.name}</span>
          </span>
        ))}
      </div>

      <Tabs defaultValue="panel">
        <TabsList>
          <TabsTrigger value="panel">Painel</TabsTrigger>
          <TabsTrigger value="records">Registros</TabsTrigger>
          <TabsTrigger value="metrics">Medições</TabsTrigger>
          <TabsTrigger value="location">Local</TabsTrigger>
          <TabsTrigger value="settings">Informações</TabsTrigger>
        </TabsList>

        <TabsContent value="panel" className="space-y-4">
          {dashboard.isLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : dashboard.data && dashboard.data.metrics.length > 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {dashboard.data.metrics.map((metric) => (
                  <StatCard
                    key={metric.metricId}
                    label={metric.label}
                    value={formatValueWithUnit(metric.highlight, metric.unit)}
                    hint={`${aggregationLabels[metric.aggregation]} · ${formatNumber(metric.count)} registros`}
                    accent={`${metric.colorHex}22`}
                  />
                ))}
              </div>

              <div className="grid gap-4 xl:grid-cols-2">
                {dashboard.data.metrics.map((metric) => (
                  <Card key={metric.metricId}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <span
                          className="size-3 rounded-full"
                          style={{ backgroundColor: metric.colorHex }}
                        />
                        {metric.label}
                        {metric.unit ? (
                          <span className="text-muted-foreground text-xs">({metric.unit})</span>
                        ) : null}
                      </CardTitle>
                      <CardDescription>
                        Último valor: {formatValueWithUnit(metric.last, metric.unit)} ·{' '}
                        {metric.lastRecordAt
                          ? formatDateTime(metric.lastRecordAt)
                          : 'sem registros'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <MetricChart metric={metric} granularity={granularity} />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              icon={Database}
              title="Nenhuma medição configurada"
              description="Configure as medições da atividade para gerar gráficos e receber registros."
            />
          )}
        </TabsContent>

        <TabsContent value="records">
          <Card>
            <CardHeader>
              <CardTitle>Registros recebidos</CardTitle>
              <CardDescription>
                Valores enviados por dispositivos IoT ou lançados manualmente pela equipe
              </CardDescription>
            </CardHeader>
            <CardContent>
              {records.isLoading ? (
                <Skeleton className="h-48 w-full" />
              ) : records.data && records.data.data.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medição</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead>Origem</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Observação</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {records.data.data.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">{record.metric.label}</TableCell>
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
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => void removeRecord(record.id)}
                            aria-label="Remover registro"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <EmptyState
                  icon={Database}
                  title="Nenhum registro ainda"
                  description="Envie dados pela API de ingestão ou adicione um registro manual."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics">
          <MetricManager activityId={activity.id} metrics={activity.metrics} />
        </TabsContent>

        <TabsContent value="location" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Local no campus</CardTitle>
              <CardDescription>
                {activity.locationLabel ?? 'Nenhuma referência informada'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <CampusMap
                imageUrl={university.data?.mapImageUrl}
                imageWidth={university.data?.mapImageWidth}
                imageHeight={university.data?.mapImageHeight}
                pins={
                  location
                    ? [
                        {
                          id: activity.id,
                          x: location.mapX,
                          y: location.mapY,
                          label: activity.title,
                          color: activity.categories[0]?.colorHex ?? '#0f766e',
                          badge: activity.locationLabel,
                        },
                      ]
                    : []
                }
                emptyLabel="Atividade sem pin no mapa"
              />

              <MapLocationPicker
                imageUrl={university.data?.mapImageUrl}
                imageWidth={university.data?.mapImageWidth}
                imageHeight={university.data?.mapImageHeight}
                value={location}
                onChange={(value) => void saveLocation(value)}
                triggerLabel={location ? 'Alterar local no mapa' : 'Marcar local no mapa'}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-muted-foreground text-xs uppercase">Início</p>
                <p>{formatDate(activity.startDate)}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs uppercase">Encerramento</p>
                <p>{formatDate(activity.endDate)}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs uppercase">Responsável</p>
                <p>{activity.responsible?.name ?? 'Não definido'}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs uppercase">Registros</p>
                <p className="flex items-center gap-1">
                  <MapPinned className="size-3.5" />
                  {formatNumber(activity._count?.records ?? 0)}
                </p>
              </div>
              {activity.description ? (
                <div className="sm:col-span-2 lg:col-span-4">
                  <p className="text-muted-foreground text-xs uppercase">Descrição</p>
                  <p className="whitespace-pre-line">{activity.description}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <ActivityForm activity={activity} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
