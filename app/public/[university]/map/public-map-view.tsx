'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Leaf, MapPinned, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { CategoryFilterBar } from '@/components/filters/category-filter-bar'
import { CampusMap } from '@/components/map/campus-map'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { usePublicActivities, usePublicCategories, usePublicUniversity } from '@/hooks/use-queries'
import { activityKindLabels, activityStatusLabels, formatDate, formatNumber } from '@/lib/format'

export function PublicMapView({ universitySlug }: { universitySlug: string }) {
  const [search, setSearch] = useState('')
  const [categories, setCategories] = useState<string[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const university = usePublicUniversity(universitySlug)
  const categoryList = usePublicCategories(universitySlug)
  const activities = usePublicActivities(universitySlug, {
    search: search.trim() ? search.trim() : undefined,
    categories: categories.length > 0 ? categories : undefined,
  })

  const filterCategories = useMemo(
    () => (categoryList.data?.data ?? []).filter((category) => category.total > 0),
    [categoryList.data],
  )

  const pins = useMemo(
    () =>
      (activities.data?.data ?? [])
        .filter((activity) => activity.mapX !== null && activity.mapY !== null)
        .map((activity) => ({
          id: activity.id,
          x: activity.mapX as number,
          y: activity.mapY as number,
          label: activity.title,
          color: activity.categories[0]?.colorHex ?? '#0f766e',
          badge: activity.locationLabel,
        })),
    [activities.data],
  )

  const selected = (activities.data?.data ?? []).find((activity) => activity.id === selectedId)

  if (university.isError) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <EmptyState
          icon={MapPinned}
          title="Universidade não encontrada"
          description="Confira o endereço informado. Cada universidade tem o seu próprio mapa público."
        />
      </main>
    )
  }

  return (
    <main className="min-h-dvh">
      <header className="bg-background/85 sticky top-0 z-30 border-b backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <span className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
            <Leaf className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            {university.isLoading ? (
              <Skeleton className="h-5 w-48" />
            ) : (
              <>
                <p className="truncate text-sm font-semibold">{university.data?.name}</p>
                <p className="text-muted-foreground truncate text-xs">
                  Projetos e ações de sustentabilidade no campus
                </p>
              </>
            )}
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/login">Entrar</Link>
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-64 flex-1">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar atividade pelo nome"
              className="pl-9"
            />
          </div>
          <Badge variant="secondary">
            {formatNumber(activities.data?.data.length ?? 0)} atividade(s)
          </Badge>
        </div>

        {university.data?.mapDescription ? (
          <p className="text-muted-foreground text-xs">{university.data.mapDescription}</p>
        ) : null}

        {activities.isLoading || university.isLoading ? (
          <Skeleton className="aspect-[16/10] w-full" />
        ) : (
          <CampusMap
            imageUrl={university.data?.mapImageUrl}
            pins={pins}
            selectedId={selectedId}
            onSelect={setSelectedId}
            emptyLabel="Nenhuma atividade encontrada com os filtros atuais"
            zoomable
          />
        )}

        {categoryList.isLoading ? (
          <Skeleton className="h-28 w-full" />
        ) : filterCategories.length > 0 ? (
          <CategoryFilterBar
            categories={filterCategories}
            selected={categories}
            onChange={setCategories}
          />
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(activities.data?.data ?? []).map((activity) => (
            <Card key={activity.id} className="gap-3 py-4">
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="line-clamp-2 font-medium wrap-anywhere">{activity.title}</p>
                    <p className="text-muted-foreground text-xs">
                      {activityKindLabels[activity.kind]} · {activity.locationLabel ?? 'Campus'}
                    </p>
                  </div>
                  <Badge variant="outline">{formatNumber(activity._count?.records ?? 0)}</Badge>
                </div>

                <p className="text-muted-foreground line-clamp-2 text-sm wrap-anywhere">
                  {activity.summary ?? 'Sem resumo cadastrado.'}
                </p>

                <div className="flex flex-wrap gap-1">
                  {activity.categories.map((category) => (
                    <CategoryIcon key={category.id} category={category} size={22} />
                  ))}
                </div>

                <Button asChild size="sm">
                  <Link href={`/public/${universitySlug}/activity/${activity.slug}`}>
                    Informações gerais
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent>
          {selected ? (
            <>
              <DialogHeader className="space-y-1">
                <p className="text-muted-foreground text-xs tracking-wide uppercase">Título</p>
                <DialogTitle className="wrap-anywhere">{selected.title}</DialogTitle>
                <DialogDescription className="sr-only">
                  Informações públicas da atividade {selected.title}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs tracking-wide uppercase">Descrição</p>
                  <p className="text-sm wrap-anywhere">
                    {selected.summary ?? 'Sem descrição cadastrada.'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-muted-foreground text-xs tracking-wide uppercase">
                    Categorias
                  </p>
                  {selected.categories.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {selected.categories.map((category) => (
                        <span
                          key={category.id}
                          className="flex items-center gap-1.5 rounded-md border px-2 py-1"
                        >
                          <CategoryIcon category={category} size={18} />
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

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">Tipo</p>
                    <p>{activityKindLabels[selected.kind]}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">
                      Situação
                    </p>
                    <p>{activityStatusLabels[selected.status]}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">Local</p>
                    <p className="wrap-anywhere">
                      {selected.locationLabel ?? 'Marcado no mapa do campus'}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">Início</p>
                    <p>{formatDate(selected.startDate ?? null)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">
                      Registros
                    </p>
                    <p className="font-mono">{formatNumber(selected._count?.records ?? 0)}</p>
                  </div>
                </div>

                {selected.metrics && selected.metrics.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="text-muted-foreground text-xs tracking-wide uppercase">
                      Medições
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.metrics.map((metric) => (
                        <Badge key={metric.id} variant="secondary">
                          {metric.label}
                          {metric.unit ? ` (${metric.unit})` : ''}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <DialogFooter>
                <Button asChild>
                  <Link href={`/public/${universitySlug}/activity/${selected.slug}`}>
                    Ver informações gerais
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </main>
  )
}
