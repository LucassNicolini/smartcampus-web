'use client'

import Link from 'next/link'
import { ListTree, Pencil, Plus, Sprout } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CategoryIcon } from '@/components/shared/category-icon'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { useCategories } from '@/hooks/use-queries'
import { formatNumber } from '@/lib/format'

export function CategoryView() {
  const categories = useCategories('all')

  const list = [...(categories.data?.data ?? [])].sort((a, b) => {
    if (a.isSystem !== b.isSystem) return a.isSystem ? 1 : -1
    if (a.sdgNumber && b.sdgNumber) return a.sdgNumber - b.sdgNumber
    return a.name.localeCompare(b.name)
  })

  return (
    <PageShell
      title="Categorias"
      description="Os 17 Objetivos de Desenvolvimento Sustentável são padrão do sistema e não podem ser alterados. A universidade pode criar categorias próprias."
      actions={
        <Button asChild>
          <Link href="/category/new">
            <Plus className="size-4" />
            Nova categoria
          </Link>
        </Button>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle>Categorias disponíveis</CardTitle>
          <CardDescription>
            Clique em Atividades para ver todos os projetos e ações vinculados à categoria
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categories.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : list.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Editar</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Origem</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead className="text-right">Atividades</TableHead>
                  <TableHead>Situação</TableHead>
                  <TableHead className="w-28" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      {category.isSystem ? (
                        <span className="text-muted-foreground text-xs">Padrão</span>
                      ) : (
                        <Button
                          asChild
                          variant="outline"
                          size="icon-sm"
                          aria-label="Editar categoria"
                        >
                          <Link href={`/category/${category.id}`}>
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2">
                        <CategoryIcon category={category} size={28} />
                        <span className="font-medium">{category.name}</span>
                      </span>
                    </TableCell>
                    <TableCell>
                      {category.isSystem ? (
                        <Badge variant="outline">ODS {category.sdgNumber}</Badge>
                      ) : (
                        <Badge variant="secondary">Própria</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-sm truncate text-xs">
                      {category.description ?? '-'}
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatNumber(category._count?.activities ?? 0)}
                    </TableCell>
                    <TableCell>
                      {category.isActive ? (
                        <Badge variant="secondary">Ativa</Badge>
                      ) : (
                        <Badge variant="destructive">Inativa</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/category/${category.id}/activity`}>
                          <Sprout className="size-4" />
                          Atividades
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={ListTree}
              title="Nenhuma categoria encontrada"
              description="Crie categorias específicas da sua universidade para complementar os ODS."
              action={
                <Button asChild size="sm">
                  <Link href="/category/new">Cadastrar categoria</Link>
                </Button>
              }
            />
          )}
        </CardContent>
      </Card>
    </PageShell>
  )
}
