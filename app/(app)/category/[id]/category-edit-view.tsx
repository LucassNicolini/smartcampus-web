'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CategoryForm } from '@/components/category/category-form'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { useCategory } from '@/hooks/use-queries'

export function CategoryEditView({ id }: { id: string }) {
  const category = useCategory(id)

  if (category.isLoading) {
    return (
      <PageShell title="Editar categoria" backHref="/category">
        <Skeleton className="h-64 w-full" />
      </PageShell>
    )
  }

  if (!category.data) {
    return (
      <PageShell title="Editar categoria" backHref="/category">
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

  if (category.data.isSystem) {
    return (
      <PageShell
        title={category.data.name}
        backHref="/category"
        description="Categoria padrão do sistema: os 17 ODS são compartilhados por todas as universidades e não podem ser alterados."
      >
        <EmptyState
          title="Categoria padrão do sistema"
          description="Só as categorias próprias da universidade podem ser editadas."
          action={
            <Button asChild variant="outline">
              <Link href={`/category/${category.data.id}/activity`}>
                Ver atividades da categoria
              </Link>
            </Button>
          }
        />
      </PageShell>
    )
  }

  return (
    <CategoryForm
      category={category.data}
      title={category.data.name}
      description="Categoria própria da universidade: altere o nome, a cor, a descrição e a imagem."
    />
  )
}
