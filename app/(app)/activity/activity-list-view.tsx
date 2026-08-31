'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, Search, Sprout } from 'lucide-react'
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
import { ActivityTable } from '@/components/activity/activity-table'
import { CategoryFilterBar } from '@/components/filters/category-filter-bar'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { useActivities, useCategories } from '@/hooks/use-queries'
import { formatNumber } from '@/lib/format'

export function ActivityListView() {
  const [search, setSearch] = useState('')
  const [kind, setKind] = useState('all')
  const [status, setStatus] = useState('all')
  const [categorySlugs, setCategorySlugs] = useState<string[]>([])
  const [page, setPage] = useState(1)

  const categories = useCategories('all')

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

  const meta = activities.data?.meta

  return (
    <PageShell
      title="Atividades"
      description="Projetos e ações da universidade, com medições e localização no campus."
      actions={
        <Button asChild>
          <Link href="/activity/new">
            <Plus className="size-4" />
            Nova atividade
          </Link>
        </Button>
      }
    >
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
            <ActivityTable activities={activities.data.data} />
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
    </PageShell>
  )
}
