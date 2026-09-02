'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Database, Leaf } from 'lucide-react'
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
import { MetricChart } from '@/components/charts/metric-chart'
import { CampusMap } from '@/components/map/campus-map'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { StatCard } from '@/components/shared/stat-card'
import { useRealtime } from '@/hooks/use-realtime'
import {
  usePublicActivity,
  usePublicActivityDashboard,
  usePublicActivityRecords,
} from '@/hooks/use-queries'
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

export function PublicActivityView({
  universitySlug,
  activitySlug,
}: {
  universitySlug: string
  activitySlug: string
}) {
  const [granularity, setGranularity] = useState<Granularity>('day')

  const detail = usePublicActivity(universitySlug, activitySlug)
  const dashboard = usePublicActivityDashboard(universitySlug, activitySlug, { granularity })
  const records = usePublicActivityRecords(universitySlug, activitySlug)

  useRealtime({
    universitySlug,
    activitySlug,
    enabled: true,
  })

  const activity = detail.data?.activity
  const university = detail.data?.university

  if (detail.isError) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <EmptyState
          icon={Database}
          title="Atividade não encontrada"
          description="Ela pode ter sido despublicada ou pertence a outra universidade."
          action={
            <Button asChild variant="outline">
              <Link href={`/public/${universitySlug}/map`}>Voltar ao mapa</Link>
            </Button>
          }
        />
      </main>
    )
  }

  return (
    <main className="min-h-dvh">
      <header className="bg-background/85 sticky top-0 z-30 border-b backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <Button asChild variant="ghost" size="icon-sm">
            <Link href={`/public/${universitySlug}/map`} aria-label="Voltar ao mapa">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <span className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
            <Leaf className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{university?.name ?? 'Smart Campus'}</p>
            <p className="text-muted-foreground truncate text-xs">Painel público da atividade</p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {detail.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-80" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : activity ? (
          <>
            <Card>
              <CardContent className="space-y-5">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs tracking-wide uppercase">Título</p>
                  <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere">
                    {activity.title}
                  </h1>
                </div>

                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs tracking-wide uppercase">Descrição</p>
                  <p className="max-w-3xl text-sm wrap-anywhere">
                    {activity.summary ?? activity.description ?? 'Sem descrição cadastrada.'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-muted-foreground text-xs tracking-wide uppercase">
                    Categorias
                  </p>
                  {activity.categories.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {activity.categories.map((category) => (
                        <span
                          key={category.id}
                          className="flex items-center gap-1.5 rounded-md border px-2 py-1"
                        >
                          <CategoryIcon category={category} size={20} />
                          <span className="max-w-56 truncate text-xs font-medium">
                            {category.name}
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm">Nenhuma categoria vinculada.</p>
                  )}
                </div>

                <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">Tipo</p>
                    <p>{activityKindLabels[activity.kind]}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">
                      Situação
                    </p>
                    <Badge variant="secondary" className={activityStatusStyles[activity.status]}>
                      {activityStatusLabels[activity.status]}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">Local</p>
                    <p className="wrap-anywhere">
                      {activity.locationLabel ?? 'Marcado no mapa do campus'}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">Início</p>
                    <p>{formatDate(activity.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">
                      Registros
                    </p>
                    <p className="font-mono">{formatNumber(activity._count?.records ?? 0)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">
                      Medições
                    </p>
                    <p className="font-mono">{formatNumber(activity.metrics.length)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted-foreground text-sm">Agrupamento dos gráficos abaixo</p>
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
            </div>

            {dashboard.data && dashboard.data.metrics.length > 0 ? (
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
                          Último valor: {formatValueWithUnit(metric.last, metric.unit)}
                          {metric.lastRecordAt ? ` · ${formatDateTime(metric.lastRecordAt)}` : ''}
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
                title="Sem dados publicados"
                description="Esta atividade ainda não recebeu registros."
              />
            )}

            <div className="grid gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle>Últimos registros</CardTitle>
                  <CardDescription>Atualizados em tempo real</CardDescription>
                </CardHeader>
                <CardContent>
                  {records.data && records.data.data.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Medição</TableHead>
                          <TableHead className="text-right">Valor</TableHead>
                          <TableHead>Origem</TableHead>
                          <TableHead>Data</TableHead>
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
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <EmptyState icon={Database} title="Nenhum registro publicado" />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Local no campus</CardTitle>
                  <CardDescription>{activity.locationLabel ?? 'Campus'}</CardDescription>
                </CardHeader>
                <CardContent>
                  <CampusMap
                    imageUrl={university?.mapImageUrl}
                    pins={
                      activity.mapX !== null && activity.mapY !== null
                        ? [
                            {
                              id: activity.id,
                              x: activity.mapX,
                              y: activity.mapY,
                              label: activity.title,
                              color: activity.categories[0]?.colorHex ?? '#0f766e',
                              badge: activity.locationLabel,
                            },
                          ]
                        : []
                    }
                    emptyLabel="Atividade sem pin no mapa"
                    zoomable
                  />
                </CardContent>
              </Card>
            </div>

            {activity.description ? (
              <Card>
                <CardHeader>
                  <CardTitle>Sobre a atividade</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-line text-sm">{activity.description}</p>
                </CardContent>
              </Card>
            ) : null}
          </>
        ) : null}
      </div>
    </main>
  )
}
