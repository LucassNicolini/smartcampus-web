'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Pencil, Plus, Search, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { useUsers } from '@/hooks/use-queries'
import { formatDateTime, roleLabels } from '@/lib/format'

export function UserView() {
  const [search, setSearch] = useState('')
  const users = useUsers({ search: search.trim() ? search.trim() : undefined })

  return (
    <PageShell
      title="Usuários"
      description="Equipe com acesso ao Smart Campus desta universidade."
      actions={
        <Button asChild>
          <Link href="/user/new">
            <Plus className="size-4" />
            Novo usuário
          </Link>
        </Button>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle>Equipe</CardTitle>
          <CardDescription>
            Perfis definem o que cada pessoa pode fazer. Para retirar o acesso de alguém, edite o
            usuário e desative-o.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-md">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nome, e-mail ou cargo"
              className="pl-9"
            />
          </div>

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
                  <TableHead>Cargo</TableHead>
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
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{user.email}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{roleLabels[user.role]}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {user.jobTitle ?? '-'}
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
              description="Cadastre a equipe responsável pelos projetos de sustentabilidade."
              action={
                <Button asChild size="sm">
                  <Link href="/user/new">Cadastrar usuário</Link>
                </Button>
              }
            />
          )}
        </CardContent>
      </Card>
    </PageShell>
  )
}
