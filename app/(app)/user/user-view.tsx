'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Pencil, Plus, Search, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { DataPagination, PAGE_SIZE } from '@/components/shared/data-pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar, FilterField } from '@/components/shared/filter-bar'
import { PageShell } from '@/components/shared/page-header'
import { useUsers } from '@/hooks/use-queries'
import { formatDateTime, roleLabels } from '@/lib/format'

export function UserView() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [situation, setSituation] = useState('all')
  const [page, setPage] = useState(1)

  const users = useUsers({
    search: search.trim() ? search.trim() : undefined,
    role: role === 'all' ? undefined : role,
    isActive: situation === 'all' ? undefined : situation === 'active',
    page,
    perPage: PAGE_SIZE,
  })

  const meta = users.data?.meta

  return (
    <PageShell
      title="Usuários"
      description="Equipe com acesso ao Smart Campus desta universidade. Para retirar o acesso de alguém, edite o usuário e desative-o."
      actions={
        <Button asChild>
          <Link href="/user/new">
            <Plus className="size-4" />
            Novo usuário
          </Link>
        </Button>
      }
    >
      <FilterBar className="lg:grid-cols-3 xl:grid-cols-3">
        <FilterField label="Nome" htmlFor="user-search">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="user-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Buscar por nome ou e-mail"
              className="pl-9"
            />
          </div>
        </FilterField>

        <FilterField label="Perfil" htmlFor="user-role">
          <Select
            value={role}
            onValueChange={(value) => {
              setRole(value)
              setPage(1)
            }}
          >
            <SelectTrigger id="user-role" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os perfis</SelectItem>
              <SelectItem value="UNIVERSITY_ADMIN">{roleLabels.UNIVERSITY_ADMIN}</SelectItem>
              <SelectItem value="ACTION_MANAGER">{roleLabels.ACTION_MANAGER}</SelectItem>
              <SelectItem value="PROJECT_MANAGER">{roleLabels.PROJECT_MANAGER}</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Situação" htmlFor="user-situation">
          <Select
            value={situation}
            onValueChange={(value) => {
              setSituation(value)
              setPage(1)
            }}
          >
            <SelectTrigger id="user-situation" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as situações</SelectItem>
              <SelectItem value="active">Apenas ativos</SelectItem>
              <SelectItem value="inactive">Apenas inativos</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>
      </FilterBar>

      <Card>
        <CardHeader>
          <CardTitle>Equipe</CardTitle>
          <CardDescription>Perfis definem o que cada pessoa pode fazer</CardDescription>
        </CardHeader>
        <CardContent>
          {users.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : users.data && users.data.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Editar</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Perfil</TableHead>
                  <TableHead>Último acesso</TableHead>
                  <TableHead>Situação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.data.data.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Button asChild variant="outline" size="icon-sm" aria-label="Editar usuário">
                        <Link href={`/user/${user.id}`}>
                          <Pencil className="size-4" />
                        </Link>
                      </Button>
                    </TableCell>
                    <TableCell className="max-w-56 font-medium wrap-anywhere">
                      {user.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-64 text-sm break-all">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{roleLabels[user.role]}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Nunca acessou'}
                    </TableCell>
                    <TableCell>
                      {user.isActive ? (
                        <Badge variant="secondary">Ativo</Badge>
                      ) : (
                        <Badge variant="destructive">Inativo</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Users}
              title="Nenhum usuário encontrado"
              description="Ajuste os filtros ou cadastre a equipe responsável pelos projetos de sustentabilidade."
              action={
                <Button asChild size="sm">
                  <Link href="/user/new">Cadastrar usuário</Link>
                </Button>
              }
            />
          )}

          {meta ? (
            <DataPagination
              className="mt-4"
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              itemLabel="usuário(s)"
              onPageChange={setPage}
            />
          ) : null}
        </CardContent>
      </Card>
    </PageShell>
  )
}
