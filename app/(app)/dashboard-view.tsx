'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Activity as ActivityIcon,
  ArrowRight,
  CalendarClock,
  Database,
  MapPinned,
  Sprout,
  Users,
} from 'lucide-react'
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
import { CampusMap } from '@/components/map/campus-map'
import { CategoryDistributionChart } from '@/components/charts/category-distribution-chart'
import { RecordsTimelineChart } from '@/components/charts/records-timeline-chart'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { useActivitiesMap, useDashboardOverview, useUniversity } from '@/hooks/use-queries'
import {
  activityKindLabels,
  activityStatusLabels,
  activityStatusStyles,
  formatDateTime,
  formatNumber,
  formatRelative,
  formatValueWithUnit,
} from '@/lib/format'

const periodOptions = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
]

const PREVIEW_LIMIT = 5
const RECORDS_PREVIEW_LIMIT = 6

export function DashboardView() {
  const [days, setDays] = useState('30')
  const overview = useDashboardOverview(Number(days))
  const university = useUniversity()
  const map = useActivitiesMap()

  const pins = (map.data?.data ?? [])
    .filter((activity) => activity.mapX !== null && activity.mapY !== null)
    .map((activity) => ({
      id: activity.id,
      x: activity.mapX as number,
      y: activity.mapY as number,
      label: activity.title,
      color: activity.categories[0]?.colorHex ?? '#0f766e',
      badge: activity.locationLabel,
    }))

  const recentActivities = (overview.data?.recentActivities ?? []).slice(0, PREVIEW_LIMIT)
  const recentRecords = (overview.data?.recentRecords ?? []).slice(0, RECORDS_PREVIEW_LIMIT)
  const topCategories = overview.data?.topCategories ?? []

  return (
    <PageShell
      title="Visão geral"
      description={
        university.data
          ? `Indicadores de sustentabilidade de ${university.data.name}`
          : 'Indicadores de sustentabilidade do campus'
      }
      actions={
        <div className="flex items-center gap-2">
          <Select value={days} onValueChange={setDays}>
            <SelectTrigger className="w-44" size="sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {periodOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button asChild size="sm">
            <Link href="/activity/new">Nova atividade</Link>
          </Button>
        </div>
      }
    >
      {overview.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28" />
          ))}
        </div>
      ) : overview.data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Atividades"
            value={formatNumber(overview.data.totals.activities)}
            hint={`${overview.data.totals.projects} projeto${overview.data.totals.projects === 1 ? '' : 's'} · ${overview.data.totals.actions} ${overview.data.totals.actions === 1 ? 'ação' : 'ações'}`}
            icon={Sprout}
          />
          <StatCard
            label="Registros no período"
            value={formatNumber(overview.data.totals.recordsInPeriod)}
            hint={`${formatNumber(overview.data.totals.records)} no total`}
            icon={Database}
          />
          <StatCard
            label="No mapa do campus"
            value={formatNumber(overview.data.totals.pinnedOnMap)}
            hint="atividades com pin marcado"
            icon={MapPinned}
          />
          <StatCard
            label="Equipe ativa"
            value={formatNumber(overview.data.totals.users)}
            hint={`${overview.data.totals.customCategories} categorias próprias`}
            icon={Users}
          />
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Registros recebidos</CardTitle>
            <CardDescription>
              Volume diário de medições enviadas por sensores e lançadas manualmente
            </CardDescription>
          </CardHeader>
          <CardContent>
            {overview.isLoading ? (
              <Skeleton className="aspect-[16/6] w-full" />
            ) : overview.data && overview.data.recordsSeries.length > 0 ? (
              <RecordsTimelineChart series={overview.data.recordsSeries} />
            ) : (
              <EmptyState
                icon={Database}
                title="Nenhum registro no período"
                description="Envie medições pela API de ingestão ou lance registros manualmente na atividade."
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atividades por categoria</CardTitle>
            <CardDescription>
              As {PREVIEW_LIMIT} categorias mais usadas. Clique em uma delas para ver os projetos
              vinculados.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {overview.isLoading ? (
              <Skeleton className="aspect-[16/9] w-full" />
            ) : topCategories.length > 0 ? (
              <>
                <CategoryDistributionChart
                  categories={topCategories}
                  limit={PREVIEW_LIMIT}
                  linkToActivities
                />

                <div className="flex flex-wrap gap-1.5">
                  {topCategories.slice(0, PREVIEW_LIMIT).map((category) => (
                    <Button key={category.id} asChild variant="outline" size="sm">
                      <Link href={`/category/${category.id}/activity`}>
                        <CategoryIcon category={category} size={18} />
                        {category.sdgNumber ? `ODS ${category.sdgNumber}` : category.name}
                        <span className="text-muted-foreground font-mono text-xs">
                          {formatNumber(category.total)}
                        </span>
                      </Link>
                    </Button>
                  ))}
                </div>

                {topCategories.length > PREVIEW_LIMIT ? (
                  <Button asChild variant="ghost" size="sm" className="w-full">
                    <Link href="/category">
                      Ver as {topCategories.length} categorias em uso
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                ) : null}
              </>
            ) : (
              <EmptyState icon={ActivityIcon} title="Sem categorias em uso" />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle>Mapa do campus</CardTitle>
              <CardDescription>
                {pins.length} atividade(s) posicionada(s) no mapa da universidade
              </CardDescription>
            </div>
            {university.data?.slug ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/public/${university.data.slug}/map`} target="_blank">
                  Ver mapa público
                </Link>
              </Button>
            ) : null}
          </CardHeader>
          <CardContent>
            <CampusMap
              imageUrl={university.data?.mapImageUrl}
              imageWidth={university.data?.mapImageWidth}
              imageHeight={university.data?.mapImageHeight}
              pins={pins}
              emptyLabel="Nenhuma atividade marcada no mapa ainda"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimos registros</CardTitle>
            <CardDescription>Chegando em tempo real</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {overview.isLoading ? (
              Array.from({ length: RECORDS_PREVIEW_LIMIT }).map((_, index) => (
                <Skeleton key={index} className="h-12" />
              ))
            ) : recentRecords.length > 0 ? (
              <>
                {recentRecords.map((record) => (
                  <div key={record.id} className="flex items-start justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{record.metric.label}</p>
                      <p className="text-muted-foreground truncate text-xs">
                        {record.activity?.title} · {formatRelative(record.recordedAt)}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm tabular-nums">
                      {record.textValue ??
                        formatValueWithUnit(record.numericValue, record.metric.unit)}
                    </span>
                  </div>
                ))}

                <Button asChild variant="ghost" size="sm" className="w-full">
                  <Link href="/record">
                    Ver todos os registros
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </>
            ) : (
              <EmptyState icon={CalendarClock} title="Nenhum registro ainda" />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div className="space-y-1">
            <CardTitle>Atividades recentes</CardTitle>
            <CardDescription>
              Os {PREVIEW_LIMIT} últimos projetos e ações cadastrados
            </CardDescription>
          </div>
          {overview.data && overview.data.totals.activities > PREVIEW_LIMIT ? (
            <Button asChild variant="outline" size="sm">
              <Link href="/activity">
                Ver as {formatNumber(overview.data.totals.activities)} atividades
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          ) : null}
        </CardHeader>
        <CardContent>
          {overview.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : recentActivities.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Atividade</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Categorias</TableHead>
                  <TableHead className="text-right">Registros</TableHead>
                  <TableHead>Criada em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivities.map((activity) => (
                  <TableRow key={activity.id}>
                    <TableCell>
                      <Link
                        href={`/activity/${activity.slug}`}
                        className="font-medium hover:underline"
                      >
                        {activity.title}
                      </Link>
                    </TableCell>
                    <TableCell>{activityKindLabels[activity.kind]}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={activityStatusStyles[activity.status]}>
                        {activityStatusLabels[activity.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {activity.categories.slice(0, 4).map((category) => (
                          <CategoryIcon key={category.id} category={category} size={22} />
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatNumber(activity._count?.records ?? 0)}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {formatDateTime(activity.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Sprout}
              title="Nenhuma atividade cadastrada"
              description="Cadastre o primeiro projeto ou ação para começar a acompanhar os indicadores."
              action={
                <Button asChild size="sm">
                  <Link href="/activity/new">Cadastrar atividade</Link>
                </Button>
              }
            />
          )}
        </CardContent>
      </Card>
    </PageShell>
  )
}
