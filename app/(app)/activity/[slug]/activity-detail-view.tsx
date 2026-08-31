'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Database, ExternalLink, MapPinned, Pencil, Plus } from 'lucide-react'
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
import { MetricManager } from '@/components/activity/metric-manager'
import { MetricChart } from '@/components/charts/metric-chart'
import { CampusMap } from '@/components/map/campus-map'
import { MapLocationPicker, type PickedLocation } from '@/components/map/map-location-picker'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import {
  useActivity,
  useActivityDashboard,
  useRecords,
  useUniversity,
  useUpdateActivityLocation,
} from '@/hooks/use-queries'
import { submitWithToast } from '@/lib/feedback'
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

const RECORDS_PREVIEW = 6

export function ActivityDetailView({ slug }: { slug: string }) {
  const [granularity, setGranularity] = useState<Granularity>('day')
  const activityQuery = useActivity(slug)
  const activity = activityQuery.data
  const university = useUniversity()

  const dashboard = useActivityDashboard(activity?.id, { granularity })
  const records = useRecords({ activityId: activity?.id, perPage: RECORDS_PREVIEW })
  const updateLocation = useUpdateActivityLocation()

  if (activityQuery.isLoading) {
    return (
      <PageShell title="Atividade">
        <Skeleton className="h-64 w-full" />
      </PageShell>
    )
  }

  if (!activity) {
    return (
      <PageShell title="Atividade">
        <EmptyState
          title="Atividade não encontrada"
          description="Ela pode pertencer a outra universidade."
          action={
            <Button asChild variant="outline">
              <Link href="/activity">Voltar para atividades</Link>
            </Button>
          }
        />
      </PageShell>
    )
  }

  const location: PickedLocation | null =
    activity.mapX !== null && activity.mapY !== null
      ? { mapX: activity.mapX, mapY: activity.mapY, locationLabel: activity.locationLabel }
      : null

  const saveLocation = async (value: PickedLocation | null) => {
    if (!value) return

    await submitWithToast(
      () =>
        updateLocation.mutateAsync({
          id: activity.id,
          body: { mapX: value.mapX, mapY: value.mapY, locationLabel: value.locationLabel },
        }),
      { loading: 'Salvando o local no mapa...', success: 'Local atualizado no mapa do campus.' },
    )
  }

  const totalRecords = records.data?.meta.total ?? activity._count?.records ?? 0

  return (
    <PageShell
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
          <Button asChild variant="outline" size="sm">
            <Link href={`/activity/${activity.slug}/edit`}>
              <Pencil className="size-4" />
              Editar
            </Link>
          </Button>
          {activity.metrics.length > 0 ? (
            <Button asChild size="sm">
              <Link href={`/activity/${activity.slug}/record`}>
                <Plus className="size-4" />
                Novo registro
              </Link>
            </Button>
          ) : null}
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{activityKindLabels[activity.kind]}</Badge>
        <Badge variant="secondary" className={activityStatusStyles[activity.status]}>
          {activityStatusLabels[activity.status]}
        </Badge>
        {activity.categories.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.id}/activity`}
            className="hover:bg-accent/50 flex items-center gap-1.5 rounded-md border px-2 py-1"
          >
            <CategoryIcon category={category} size={18} />
            <span className="text-xs font-medium">{category.name}</span>
          </Link>
        ))}
      </div>

      {activity.responsibles.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground text-xs tracking-wide uppercase">
            Responsáveis
          </span>
          {activity.responsibles.map((person) => (
            <Badge key={person.id} variant="outline" className="gap-1.5">
              {person.name}
              {person.jobTitle ? (
                <span className="text-muted-foreground">· {person.jobTitle}</span>
              ) : null}
            </Badge>
          ))}
        </div>
      ) : null}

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
              <CardTitle>Últimos registros</CardTitle>
              <CardDescription>
                {formatNumber(totalRecords)} registro(s) recebido(s) de dispositivos IoT ou lançados
                manualmente pela equipe
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {records.isLoading ? (
                <Skeleton className="h-48 w-full" />
              ) : records.data && records.data.data.length > 0 ? (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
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
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  {totalRecords > RECORDS_PREVIEW ? (
                    <div className="flex justify-center">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/record?activity=${activity.id}`}>
                          Ver os {formatNumber(totalRecords)} registros
                        </Link>
                      </Button>
                    </div>
                  ) : null}
                </>
              ) : (
                <EmptyState
                  icon={Database}
                  title="Nenhum registro ainda"
                  description="Envie dados pela API de ingestão ou adicione um registro manual."
                  action={
                    activity.metrics.length > 0 ? (
                      <Button asChild size="sm">
                        <Link href={`/activity/${activity.slug}/record`}>Novo registro</Link>
                      </Button>
                    ) : null
                  }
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
              <CardDescription>
                Use o botão Editar no topo da tela para alterar estes dados
              </CardDescription>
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
                <p className="text-muted-foreground text-xs uppercase">Responsáveis</p>
                {activity.responsibles.length > 0 ? (
                  <p>{activity.responsibles.map((person) => person.name).join(', ')}</p>
                ) : (
                  <p>Não definido</p>
                )}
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
        </TabsContent>
      </Tabs>
    </PageShell>
  )
}
