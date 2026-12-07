'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, MapPinned, Search } from 'lucide-react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { CategoryFilterBar } from '@/components/filters/category-filter-bar'
import { CampusMap } from '@/components/map/campus-map'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { UnoescBrand } from '@/components/shared/unoesc-brand'
import { usePublicActivities, usePublicCategories, usePublicUniversity } from '@/hooks/use-queries'
import { useRealtime } from '@/hooks/use-realtime'
import { generalInfoLink } from '@/lib/activity-links'
import { activityTypeLabels, activityStatusLabels, formatDate, formatNumber } from '@/lib/format'
import type { ActivityType, MapActivity } from '@/lib/types'

type TypeFilter = 'all' | ActivityType

// Informações gerais sempre abrem em uma nova aba.
function GeneralInfoLink({
  activity,
  universitySlug,
  children,
  ...props
}: {
  activity: MapActivity
  universitySlug: string
  children: React.ReactNode
} & Omit<React.ComponentProps<'a'>, 'href'>) {
  const link = generalInfoLink(activity, universitySlug)

  if (link.external) {
    return (
      <a {...props} href={link.href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  }

  return (
    <Link {...props} href={link.href} target="_blank" rel="noopener noreferrer">
      {children}
    </Link>
  )
}

export function PublicMapView({ universitySlug }: { universitySlug: string }) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState<TypeFilter>('all')
  const [categories, setCategories] = useState<string[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const typeParam = type === 'all' ? undefined : type

  const university = usePublicUniversity(universitySlug)

  // Novas atividades, pins movidos e movimentações chegam pelo WebSocket, sem recarregar a página.
  useRealtime({ universitySlug })
  const categoryList = usePublicCategories(universitySlug, { type: typeParam })

  const filterCategories = useMemo(
    () => (categoryList.data?.data ?? []).filter((category) => category.total > 0),
    [categoryList.data],
  )

  // Ao trocar o tipo, categorias que ficaram sem atividade saem da seleção.
  const activeCategories = useMemo(() => {
    if (!categoryList.data) return categories
    const available = new Set(filterCategories.map((category) => category.slug))
    return categories.filter((slug) => available.has(slug))
  }, [categories, categoryList.data, filterCategories])

  const activities = usePublicActivities(universitySlug, {
    search: search.trim() ? search.trim() : undefined,
    categories: activeCategories.length > 0 ? activeCategories : undefined,
    type: typeParam,
  })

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
          <div className="min-w-0 flex-1">
            <UnoescBrand />
            <p className="text-muted-foreground mt-1 truncate text-xs">
              Projetos e ações de sustentabilidade no campus
            </p>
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
          <Select value={type} onValueChange={(value) => setType(value as TypeFilter)}>
            <SelectTrigger className="w-40" aria-label="Tipo de atividade">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="PROJECT">Projetos</SelectItem>
              <SelectItem value="ACTION">Ações</SelectItem>
            </SelectContent>
          </Select>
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
            selected={activeCategories}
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
                      {activityTypeLabels[activity.type]} · {activity.locationLabel ?? 'Campus'}
                    </p>
                  </div>
                  {activity.type === 'ACTION' ? (
                    <Badge variant="outline">{formatNumber(activity._count?.movements ?? 0)}</Badge>
                  ) : null}
                </div>

                <p className="text-muted-foreground line-clamp-2 text-sm wrap-anywhere">
                  {activity.description ?? 'Sem descrição cadastrada.'}
                </p>

                <div className="flex flex-wrap gap-1">
                  {activity.categories.map((category) => (
                    <CategoryIcon key={category.id} category={category} size={22} />
                  ))}
                </div>

                <Button asChild size="sm">
                  <GeneralInfoLink activity={activity} universitySlug={universitySlug}>
                    Informações gerais
                  </GeneralInfoLink>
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
                  <p className="text-sm wrap-anywhere whitespace-pre-line">
                    {selected.description ?? 'Sem descrição cadastrada.'}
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
                    <p>{activityTypeLabels[selected.type]}</p>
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
                  {selected.type === 'ACTION' ? (
                    <div>
                      <p className="text-muted-foreground text-xs tracking-wide uppercase">
                        Movimentações
                      </p>
                      <p className="font-mono">{formatNumber(selected._count?.movements ?? 0)}</p>
                    </div>
                  ) : null}
                </div>
              </div>

              <DialogFooter>
                <Button asChild>
                  <GeneralInfoLink activity={selected} universitySlug={universitySlug}>
                    Ver informações gerais
                    <ArrowRight className="size-4" />
                  </GeneralInfoLink>
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </main>
  )
}
