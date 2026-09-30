'use client'

import Link from 'next/link'
import { ArrowLeft, Database, Leaf } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { MovementList } from '@/components/activity/movement-list'
import { MovementCharts } from '@/components/charts/movement-charts'
import { CampusMap } from '@/components/map/campus-map'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { useRealtime } from '@/hooks/use-realtime'
import { usePublicActivity, usePublicActivityMovements } from '@/hooks/use-queries'
import {
  activityKindLabels,
  activityStatusLabels,
  activityStatusStyles,
  formatDate,
  formatNumber,
} from '@/lib/format'

export function PublicActivityView({
  universitySlug,
  activitySlug,
}: {
  universitySlug: string
  activitySlug: string
}) {
  const detail = usePublicActivity(universitySlug, activitySlug)

  useRealtime({
    universitySlug,
    activitySlug,
    enabled: true,
  })

  const activity = detail.data?.activity
  const university = detail.data?.university
  const isAction = activity?.kind === 'ACTION'

  const movements = usePublicActivityMovements(universitySlug, activitySlug, isAction)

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
                      Movimentações
                    </p>
                    <p className="font-mono">{formatNumber(activity._count?.movements ?? 0)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">
                      Total realizado
                    </p>
                    <p className="font-mono">{formatNumber(activity.movementsTotal ?? 0)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {movements.data && movements.data.series.length > 0 ? (
              <MovementCharts series={movements.data.series} />
            ) : null}

            <div className="grid gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle>Movimentações</CardTitle>
                  <CardDescription>Atualizadas em tempo real</CardDescription>
                </CardHeader>
                <CardContent>
                  {movements.data && movements.data.data.length > 0 ? (
                    <MovementList movements={movements.data.data} />
                  ) : (
                    <EmptyState
                      icon={Database}
                      title={
                        isAction
                          ? 'Nenhuma movimentação publicada'
                          : 'Projetos não recebem movimentações'
                      }
                    />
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
