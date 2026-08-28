'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MapPin, Search, Sprout, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
import { CategoryFilterBar } from '@/components/filters/category-filter-bar'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { useActivities, useCategories, useDeleteActivity } from '@/hooks/use-queries'
import { ApiError } from '@/lib/api-client'
import {
  activityKindLabels,
  activityStatusLabels,
  activityStatusStyles,
  formatDate,
  formatNumber,
} from '@/lib/format'

export function ActivityListView() {
  const [search, setSearch] = useState('')
  const [kind, setKind] = useState('all')
  const [status, setStatus] = useState('all')
  const [categorySlugs, setCategorySlugs] = useState<string[]>([])
  const [page, setPage] = useState(1)

  const categories = useCategories('all')
  const deleteActivity = useDeleteActivity()

  const activities = useActivities({
    page,
    perPage: 20,
    search: search.trim() ? search.trim() : undefined,
    kind: kind === 'all' ? undefined : kind,
    status: status === 'all' ? undefined : status,
    categories: categorySlugs.length > 0 ? categorySlugs : undefined,
  })

  const filterCategories = (categories.data?.data ?? []).map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    colorHex: category.colorHex,
    iconUrl: category.iconUrl,
    sdgNumber: category.sdgNumber,
    isSystem: category.isSystem,
    total: category._count?.activities ?? 0,
  }))

  const remove = async (id: string, title: string) => {
    if (!window.confirm(`Remover a atividade "${title}"? Os registros também serão apagados.`)) {
      return
    }

    try {
      await deleteActivity.mutateAsync(id)
      toast.success('Atividade removida.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível remover.')
    }
  }

  const meta = activities.data?.meta

  return (
    <div className="space-y-6">
      <PageHeader
        title="Atividades"
        description="Projetos e ações da universidade, com medições e localização no campus."
        actions={
          <Button asChild>
            <Link href="/activity/new">Nova atividade</Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-60 flex-1">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Buscar por nome, resumo ou local"
              className="pl-9"
            />
          </div>

          <Select
            value={kind}
            onValueChange={(value) => {
              setKind(value)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              <SelectItem value="PROJECT">Projetos</SelectItem>
              <SelectItem value="ACTION">Ações</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="ACTIVE">Em andamento</SelectItem>
              <SelectItem value="PAUSED">Pausados</SelectItem>
              <SelectItem value="COMPLETED">Concluídos</SelectItem>
              <SelectItem value="DRAFT">Rascunhos</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <CategoryFilterBar
        categories={filterCategories}
        selected={categorySlugs}
        onChange={(slugs) => {
          setCategorySlugs(slugs)
          setPage(1)
        }}
      />

      <Card>
        <CardContent>
          {activities.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : activities.data && activities.data.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Atividade</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Categorias</TableHead>
                  <TableHead>Local</TableHead>
                  <TableHead className="text-right">Medições</TableHead>
                  <TableHead className="text-right">Registros</TableHead>
                  <TableHead>Início</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {activities.data.data.map((activity) => (
                  <TableRow key={activity.id}>
                    <TableCell>
                      <Link
                        href={`/activity/${activity.slug}`}
                        className="font-medium hover:underline"
                      >
                        {activity.title}
                      </Link>
                      {activity.summary ? (
                        <p className="text-muted-foreground max-w-sm truncate text-xs">
                          {activity.summary}
                        </p>
                      ) : null}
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
                        {activity.categories.length > 4 ? (
                          <span className="text-muted-foreground text-xs">
                            +{activity.categories.length - 4}
                          </span>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {activity.mapX !== null && activity.mapY !== null ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          {activity.locationLabel ?? 'Marcado no mapa'}
                        </span>
                      ) : (
                        'Sem pin'
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {activity.metrics.length}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatNumber(activity._count?.records ?? 0)}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {formatDate(activity.startDate)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => void remove(activity.id, activity.title)}
                        aria-label="Remover atividade"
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
              icon={Sprout}
              title="Nenhuma atividade encontrada"
              description="Ajuste os filtros ou cadastre uma nova atividade."
              action={
                <Button asChild size="sm">
                  <Link href="/activity/new">Cadastrar atividade</Link>
                </Button>
              }
            />
          )}

          {meta && meta.totalPages > 1 ? (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-muted-foreground text-sm">
                Página {meta.page} de {meta.totalPages} · {formatNumber(meta.total)} atividades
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
    </div>
  )
}
