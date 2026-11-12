'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ExternalLink, PackageOpen, PackagePlus, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MovementDialog } from '@/components/activity/movement-dialog'
import { MovementList } from '@/components/activity/movement-list'
import { ProjectKit } from '@/components/activity/project-kit'
import { MovementCharts } from '@/components/charts/movement-charts'
import { CampusMap } from '@/components/map/campus-map'
import { MapLocationPicker, type PickedLocation } from '@/components/map/map-location-picker'
import { CategoryIcon } from '@/components/shared/category-icon'
import { DataPagination } from '@/components/shared/data-pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { useSessionUser } from '@/hooks/use-api'
import {
  useActivity,
  useActivityMovements,
  useUniversity,
  useUpdateActivityLocation,
} from '@/hooks/use-queries'
import { submitWithToast } from '@/lib/feedback'
import {
  activityTypeLabels,
  activityStatusLabels,
  activityStatusStyles,
  formatDate,
  formatNumber,
} from '@/lib/format'
import { canManageActivityType } from '@/lib/permissions'

const MOVEMENTS_PER_PAGE = 10

export function ActivityDetailView({ slug }: { slug: string }) {
  const [movementsPage, setMovementsPage] = useState(1)
  const [isMoving, setIsMoving] = useState(false)
  const activityQuery = useActivity(slug)
  const activity = activityQuery.data
  const university = useUniversity()
  const { user } = useSessionUser()

  const isAction = activity?.type === 'ACTION'
  const movements = useActivityMovements(isAction ? activity?.id : undefined, {
    page: movementsPage,
    perPage: MOVEMENTS_PER_PAGE,
  })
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

  const canMove = isAction && canManageActivityType(user?.role, 'ACTION')

  const location: PickedLocation | null =
    activity.mapX !== null && activity.mapY !== null
      ? { mapX: activity.mapX, mapY: activity.mapY, locationLabel: activity.locationLabel }
      : null

  const saveLocation = async (value: PickedLocation | null) => {
    const result = await submitWithToast(
      () =>
        updateLocation.mutateAsync({
          id: activity.id,
          body: {
            mapX: value?.mapX ?? null,
            mapY: value?.mapY ?? null,
            locationLabel: value?.locationLabel ?? null,
          },
        }),
      {
        loading: value ? 'Salvando o local no mapa...' : 'Removendo marcação do mapa...',
        success: value ? 'Local atualizado no mapa do campus.' : 'Marcação removida e salva.',
      },
    )
    return result.ok
  }

  const totalMovements = movements.data?.meta.total ?? activity._count?.movements ?? 0
  const totalQuantity = movements.data?.totalQuantity ?? activity.movementsTotal ?? 0

  return (
    <PageShell
      title={activity.title}
      description={activity.description ?? undefined}
      actions={
        <div className="flex flex-wrap items-center gap-2">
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
          {activity.type === 'PROJECT' && activity.externalUrl ? (
            <Button asChild size="sm">
              <a href={activity.externalUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-4" />
                Abrir projeto
              </a>
            </Button>
          ) : null}
          {canMove ? (
            <Button size="sm" onClick={() => setIsMoving(true)}>
              <PackagePlus className="size-4" />
              Movimentar ação
            </Button>
          ) : null}
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{activityTypeLabels[activity.type]}</Badge>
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
            <span className="max-w-56 truncate text-xs font-medium">{category.name}</span>
          </Link>
        ))}
      </div>

      {activity.responsibles.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground text-xs tracking-wide uppercase">
            Responsáveis
          </span>
          {activity.responsibles.map((person) => (
            <Badge key={person.id} variant="outline">
              {person.name}
            </Badge>
          ))}
        </div>
      ) : null}

      <Tabs defaultValue={isAction ? 'movements' : 'settings'}>
        <TabsList>
          {isAction ? <TabsTrigger value="movements">Movimentações</TabsTrigger> : null}
          <TabsTrigger value="settings">Informações</TabsTrigger>
          <TabsTrigger value="location">Local</TabsTrigger>
        </TabsList>

        {isAction ? (
          <TabsContent value="movements" className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <StatCard
                label="Total realizado"
                value={formatNumber(totalQuantity)}
                hint="Soma das quantidades de todas as movimentações"
                icon={PackageOpen}
              />
              <StatCard
                label="Movimentações"
                value={formatNumber(totalMovements)}
                hint="Lançamentos feitos pela equipe"
                icon={PackagePlus}
              />
            </div>

            {movements.data ? (
              <MovementCharts
                series={movements.data.series}
                startDate={activity.startDate}
                createdAt={activity.createdAt}
              />
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle>Movimentações</CardTitle>
                <CardDescription>
                  Da data mais recente para a mais antiga. Movimentações lançadas não são editadas
                  nem excluídas.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {movements.isLoading ? (
                  <Skeleton className="h-48 w-full" />
                ) : movements.data && movements.data.data.length > 0 ? (
                  <>
                    <MovementList movements={movements.data.data} showAuthor />
                    <DataPagination
                      page={movements.data.meta.page}
                      totalPages={movements.data.meta.totalPages}
                      total={movements.data.meta.total}
                      itemLabel="movimentação(ões)"
                      onPageChange={setMovementsPage}
                    />
                    <div className="flex justify-center">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/movement?activity=${activity.id}`}>
                          Ver na tela de movimentações
                        </Link>
                      </Button>
                    </div>
                  </>
                ) : (
                  <EmptyState
                    icon={PackageOpen}
                    title="Nenhuma movimentação ainda"
                    description="Use o botão Movimentar ação para registrar o que foi feito."
                    action={
                      canMove ? (
                        <Button size="sm" onClick={() => setIsMoving(true)}>
                          Movimentar ação
                        </Button>
                      ) : null
                    }
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ) : null}

        <TabsContent value="settings" className="space-y-4">
          {activity.type === 'PROJECT' ? (
            <ProjectKit
              title={activity.title}
              slug={activity.slug}
              location={location}
              color={activity.categories[0]?.colorHex ?? '#0f766e'}
              mapImageUrl={university.data?.mapImageUrl}
            />
          ) : null}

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
              {activity.type === 'PROJECT' ? (
                <div className="min-w-0">
                  <p className="text-muted-foreground text-xs uppercase">Link do projeto</p>
                  {activity.externalUrl ? (
                    <a
                      href={activity.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary block truncate hover:underline"
                    >
                      {activity.externalUrl}
                    </a>
                  ) : (
                    <p>Não informado</p>
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-muted-foreground text-xs uppercase">Total realizado</p>
                  <p className="font-mono">{formatNumber(activity.movementsTotal ?? 0)}</p>
                </div>
              )}
              {activity.description ? (
                <div className="sm:col-span-2 lg:col-span-4">
                  <p className="text-muted-foreground text-xs uppercase">Descrição</p>
                  <p className="whitespace-pre-line">{activity.description}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>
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
                zoomable
              />

              <MapLocationPicker
                imageUrl={university.data?.mapImageUrl}
                value={location}
                onChange={saveLocation}
                disabled={updateLocation.isPending}
                triggerLabel={location ? 'Alterar local no mapa' : 'Marcar local no mapa'}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {isAction ? (
        <MovementDialog
          activity={{ id: activity.id, title: activity.title }}
          open={isMoving}
          onOpenChange={setIsMoving}
        />
      ) : null}
    </PageShell>
  )
}
