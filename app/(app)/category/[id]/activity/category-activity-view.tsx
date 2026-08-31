'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Sprout } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ActivityTable } from '@/components/activity/activity-table'
import { CategoryIcon } from '@/components/shared/category-icon'
import { DataPagination, PAGE_SIZE } from '@/components/shared/data-pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { useActivities, useCategory } from '@/hooks/use-queries'
import { formatNumber } from '@/lib/format'

export function CategoryActivityView({ id }: { id: string }) {
  const [page, setPage] = useState(1)
  const category = useCategory(id)
  const activities = useActivities({
    page,
    perPage: PAGE_SIZE,
    categories: category.data ? [category.data.slug] : undefined,
  })

  if (category.isLoading) {
    return (
      <PageShell title="Atividades da categoria">
        <Skeleton className="h-64 w-full" />
      </PageShell>
    )
  }

  if (!category.data) {
    return (
      <PageShell title="Atividades da categoria">
        <EmptyState
          title="Categoria não encontrada"
          description="Ela pode pertencer a outra universidade."
          action={
            <Button asChild variant="outline">
              <Link href="/category">Voltar para categorias</Link>
            </Button>
          }
        />
      </PageShell>
    )
  }

  const total = activities.data?.meta.total ?? 0

  return (
    <PageShell
      title={category.data.name}
      description={
        category.data.description ?? 'Projetos e ações da universidade vinculados a esta categoria.'
      }
      actions={
        <span className="flex items-center gap-2">
          <CategoryIcon category={category.data} size={36} />
          {category.data.isSystem ? (
            <Badge variant="outline">ODS {category.data.sdgNumber}</Badge>
          ) : (
            <Badge variant="secondary">Categoria própria</Badge>
          )}
        </span>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle>Atividades vinculadas</CardTitle>
          <CardDescription>
            {formatNumber(total)} atividade(s) usando esta categoria nesta universidade
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activities.isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : activities.data && activities.data.data.length > 0 ? (
            <ActivityTable activities={activities.data.data} />
          ) : (
            <EmptyState
              icon={Sprout}
              title="Nenhuma atividade nesta categoria"
              description="Vincule esta categoria a um projeto ou ação para acompanhar os indicadores por aqui."
              action={
                <Button asChild size="sm">
                  <Link href="/activity/new">Cadastrar atividade</Link>
                </Button>
              }
            />
          )}

          {activities.data ? (
            <DataPagination
              className="mt-4"
              page={activities.data.meta.page}
              totalPages={activities.data.meta.totalPages}
              total={activities.data.meta.total}
              itemLabel="atividade(s)"
              onPageChange={setPage}
            />
          ) : null}
        </CardContent>
      </Card>
    </PageShell>
  )
}
