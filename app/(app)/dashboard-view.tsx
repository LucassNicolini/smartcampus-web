'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Activity as ActivityIcon,
  ArrowRight,
  CalendarClock,
  MapPinned,
  PackagePlus,
  Sprout,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
import { MovementsTimelineChart } from '@/components/charts/movements-timeline-chart'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { useActivitiesMap, useDashboardOverview, useUniversity } from '@/hooks/use-queries'
import { useSessionUser } from '@/hooks/use-api'
import { isAdministrator } from '@/lib/permissions'
import {
  activityKindLabels,
  activityStatusLabels,
  activityStatusStyles,
  formatDateTime,
  formatDay,
  formatNumber,
} from '@/lib/format'

const periodOptions = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
]

const PREVIEW_LIMIT = 5
const MOVEMENTS_PREVIEW_LIMIT = 5

export function DashboardView() {
  const [days, setDays] = useState('30')
  const { user } = useSessionUser()
  const administrator = isAdministrator(user?.role)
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
  const recentMovements = (overview.data?.recentMovements ?? []).slice(0, MOVEMENTS_PREVIEW_LIMIT)
  const topCategories = overview.data?.topCategories ?? []

  return (
    <PageShell
      title="Visão geral"
      description={
        !administrator
          ? 'Indicadores das atividades vinculadas a você'
          : university.data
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
            label="Movimentações no período"
            value={formatNumber(overview.data.totals.movementsInPeriod)}
            hint={`${formatNumber(overview.data.totals.movements)} no total`}
            icon={PackagePlus}
          />
          <StatCard
            label="No mapa do campus"
            value={formatNumber(overview.data.totals.pinnedOnMap)}
            hint="atividades com pin marcado"
            icon={MapPinned}
          />
          <StatCard
            label={administrator ? 'Equipe ativa' : 'Equipe das minhas atividades'}
            value={formatNumber(overview.data.totals.users)}
            hint={`${overview.data.totals.customCategories} categorias próprias`}
            icon={Users}
          />
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Movimentações lançadas</CardTitle>
            <CardDescription>
              Quantidade diária de movimentações das ações, pela data em que foram feitas
            </CardDescription>
          </CardHeader>
          <CardContent>
            {overview.isLoading ? (
              <Skeleton className="aspect-[16/6] w-full" />
            ) : overview.data && overview.data.movementsSeries.length > 0 ? (
              <MovementsTimelineChart series={overview.data.movementsSeries} />
            ) : (
              <EmptyState
                icon={PackagePlus}
                title="Nenhuma movimentação no período"
                description={
                  user?.role === 'PROJECT_MANAGER'
                    ? 'Os projetos são acompanhados pelas suas páginas externas.'
                    : 'Use o botão Movimentar ação na listagem de atividades para registrar o que foi feito.'
                }
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atividades por categoria</CardTitle>
            <CardDescription>
              As {PREVIEW_LIMIT} categorias mais usadas. Clique em uma delas para ver as atividades
              vinculadas.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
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
                      <Link href={`/activity?category=${category.id}`}>
                        <CategoryIcon category={category} size={18} />
                        {category.sdgNumber ? `ODS ${category.sdgNumber}` : category.name}
                        <span className="text-muted-foreground font-mono text-xs">
                          {formatNumber(category.total)}
                        </span>
                      </Link>
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState icon={ActivityIcon} title="Sem categorias em uso" />
            )}
          </CardContent>
          <CardFooter className="mt-auto border-t pt-4">
            <Button asChild variant="ghost" size="sm" className="w-full">
              <Link href={administrator ? '/category' : '/activity'}>
                {administrator
                  ? `Ver as ${topCategories.length} categorias em uso`
                  : 'Ver minhas atividades'}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardFooter>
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
            {administrator && university.data?.slug ? (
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
              pins={pins}
              emptyLabel="Nenhuma atividade marcada no mapa ainda"
              zoomable
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimas movimentações</CardTitle>
            <CardDescription>Atualizadas em tempo real</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
            {overview.isLoading ? (
              Array.from({ length: MOVEMENTS_PREVIEW_LIMIT }).map((_, index) => (
                <Skeleton key={index} className="h-12" />
              ))
            ) : recentMovements.length > 0 ? (
              <>
                {recentMovements.map((movement) => (
                  <div key={movement.id} className="flex items-start justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{movement.name}</p>
                      <p className="text-muted-foreground truncate text-xs">
                        {movement.activity ? (
                          <Link
                            href={`/activity/${movement.activity.slug}`}
                            className="hover:underline"
                          >
                            {movement.activity.title}
                          </Link>
                        ) : null}
                        {' · '}
                        {formatDay(movement.movedAt)}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm tabular-nums">
                      {formatNumber(movement.quantity)}
                    </span>
                  </div>
                ))}
              </>
            ) : (
              <EmptyState icon={CalendarClock} title="Nenhuma movimentação ainda" />
            )}
          </CardContent>
          <CardFooter className="mt-auto border-t pt-4">
            <Button asChild variant="ghost" size="sm" className="w-full">
              <Link href="/movement">
                Ver todas as movimentações
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardFooter>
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
                  <TableHead className="text-right">Movimentado</TableHead>
                  <TableHead>Criada em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivities.map((activity) => (
                  <TableRow key={activity.id}>
                    <TableCell className="max-w-72">
                      <Link
                        href={`/activity/${activity.slug}`}
                        className="line-clamp-2 font-medium wrap-anywhere hover:underline"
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
                      {activity.kind === 'ACTION'
                        ? formatNumber(activity.movementsTotal ?? 0)
                        : '-'}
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
              description={
                administrator
                  ? 'Cadastre o primeiro projeto ou ação para começar a acompanhar os indicadores.'
                  : 'Crie uma atividade ou solicite ao administrador seu vínculo como responsável.'
              }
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
