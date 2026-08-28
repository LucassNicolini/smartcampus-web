'use client'

import { ListTree, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { CategoryFormDialog } from '@/components/category/category-form-dialog'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { useCategories, useDeleteCategory } from '@/hooks/use-queries'
import { ApiError } from '@/lib/api-client'
import { formatNumber } from '@/lib/format'

export function CategoryView() {
  const categories = useCategories('all')
  const deleteCategory = useDeleteCategory()

  const system = (categories.data?.data ?? []).filter((category) => category.isSystem)
  const custom = (categories.data?.data ?? []).filter((category) => !category.isSystem)

  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Remover a categoria "${name}"?`)) return

    try {
      await deleteCategory.mutateAsync(id)
      toast.success('Categoria removida.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível remover.')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categorias"
        description="Os 17 Objetivos de Desenvolvimento Sustentável são padrão do sistema. A universidade pode criar categorias próprias."
        actions={<CategoryFormDialog />}
      />

      <Card>
        <CardHeader>
          <CardTitle>Categorias da universidade</CardTitle>
          <CardDescription>
            Disponíveis apenas para esta universidade, com imagem vetorial própria
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categories.isLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-24" />
              ))}
            </div>
          ) : custom.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {custom.map((category) => (
                <div key={category.id} className="flex gap-3 rounded-xl border p-3">
                  <CategoryIcon category={category} size={44} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate font-medium">{category.name}</p>
                    <p className="text-muted-foreground line-clamp-2 text-xs">
                      {category.description ?? 'Sem descrição'}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {formatNumber(category._count?.activities ?? 0)} atividade(s)
                    </p>
                    <div className="flex gap-2 pt-1">
                      <CategoryFormDialog category={category} />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void remove(category.id, category.name)}
                      >
                        <Trash2 className="size-4" />
                        Remover
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ListTree}
              title="Nenhuma categoria própria"
              description="Crie categorias específicas da sua universidade para complementar os ODS."
              action={<CategoryFormDialog />}
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Objetivos de Desenvolvimento Sustentável</CardTitle>
          <CardDescription>
            Categorias padrão do sistema, compartilhadas por todas as universidades
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categories.isLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="h-20" />
              ))}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {system.map((category) => (
                <div key={category.id} className="flex items-center gap-3 rounded-xl border p-3">
                  <CategoryIcon category={category} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium">{category.name}</p>
                    <p className="text-muted-foreground text-xs">
                      {formatNumber(category._count?.activities ?? 0)} atividade(s)
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0">
                    {category.sdgNumber}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
