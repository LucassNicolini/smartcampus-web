'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ListTree, Pencil, Plus, Search, Sprout } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { CategoryIcon } from '@/components/shared/category-icon'
import { DataPagination } from '@/components/shared/data-pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar, FilterField } from '@/components/shared/filter-bar'
import { PageShell } from '@/components/shared/page-header'
import { usePagedList } from '@/hooks/use-paged-list'
import { useCategories } from '@/hooks/use-queries'
import { formatNumber } from '@/lib/format'

export function CategoryView() {
  const [search, setSearch] = useState('')
  const [situation, setSituation] = useState('all')
  const [usage, setUsage] = useState('all')
  const [origin, setOrigin] = useState('all')

  const categories = useCategories('all')

  const list = useMemo(() => {
    const term = search.trim().toLowerCase()

    return [...(categories.data?.data ?? [])]
      .filter((category) => {
        if (
          term &&
          !`${category.name} ${category.description ?? ''}`.toLowerCase().includes(term)
        ) {
          return false
        }

        if (situation === 'active' && !category.isActive) return false
        if (situation === 'inactive' && category.isActive) return false

        const total = category._count?.activities ?? 0
        if (usage === 'with' && total === 0) return false
        if (usage === 'without' && total > 0) return false

        if (origin === 'system' && !category.isSystem) return false
        if (origin === 'custom' && category.isSystem) return false

        return true
      })
      .sort((a, b) => {
        if (a.isSystem !== b.isSystem) return a.isSystem ? 1 : -1
        if (a.sdgNumber && b.sdgNumber) return a.sdgNumber - b.sdgNumber
        return a.name.localeCompare(b.name)
      })
  }, [categories.data, search, situation, usage, origin])

  const paged = usePagedList(list)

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
      <FilterBar>
        <FilterField label="Nome" htmlFor="category-search">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="category-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                paged.setPage(1)
              }}
              placeholder="Buscar por nome ou descrição"
              className="pl-9"
            />
          </div>
        </FilterField>

        <FilterField label="Situação" htmlFor="category-situation">
          <Select
            value={situation}
            onValueChange={(value) => {
              setSituation(value)
              paged.setPage(1)
            }}
          >
            <SelectTrigger id="category-situation" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="active">Ativas</SelectItem>
              <SelectItem value="inactive">Inativas</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Uso" htmlFor="category-usage">
          <Select
            value={usage}
            onValueChange={(value) => {
              setUsage(value)
              paged.setPage(1)
            }}
          >
            <SelectTrigger id="category-usage" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="with">Apenas com atividades</SelectItem>
              <SelectItem value="without">Apenas sem atividades</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Tipo" htmlFor="category-origin">
          <Select
            value={origin}
            onValueChange={(value) => {
              setOrigin(value)
              paged.setPage(1)
            }}
          >
            <SelectTrigger id="category-origin" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="system">Padrão (ODS)</SelectItem>
              <SelectItem value="custom">Criadas manualmente</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>
      </FilterBar>

      <Card>
        <CardHeader>
          <CardTitle>Categorias disponíveis</CardTitle>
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
                {paged.items.map((category) => (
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
                    <TableCell className="max-w-72">
                      <span className="flex items-center gap-2">
                        <CategoryIcon category={category} size={28} />
                        <span className="font-medium wrap-anywhere">{category.name}</span>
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
              description="Ajuste os filtros ou crie categorias específicas da sua universidade."
              action={
                <Button asChild size="sm">
                  <Link href="/category/new">Cadastrar categoria</Link>
                </Button>
              }
            />
          )}

          {list.length > 0 ? (
            <DataPagination
              className="mt-4"
              page={paged.page}
              totalPages={paged.totalPages}
              total={paged.total}
              itemLabel="categoria(s)"
              onPageChange={paged.setPage}
            />
          ) : null}
        </CardContent>
      </Card>
    </PageShell>
  )
}
