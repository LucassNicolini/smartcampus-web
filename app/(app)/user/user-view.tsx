'use client'

import { useEffect, useState } from 'react'
import { Loader2, Plus, Search, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { useCreateUser, useDeleteUser, useUpdateUser, useUsers } from '@/hooks/use-queries'
import { ApiError } from '@/lib/api-client'
import { formatDateTime, roleLabels } from '@/lib/format'
import type { AppUser } from '@/lib/types'

function UserDialog({ user }: { user?: AppUser }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(user?.role ?? 'VIEWER')
  const [jobTitle, setJobTitle] = useState(user?.jobTitle ?? '')
  const [isActive, setIsActive] = useState(user?.isActive ?? true)

  const createUser = useCreateUser()
  const updateUser = useUpdateUser()

  useEffect(() => {
    if (!open) return
    setName(user?.name ?? '')
    setEmail(user?.email ?? '')
    setPassword('')
    setRole(user?.role ?? 'VIEWER')
    setJobTitle(user?.jobTitle ?? '')
    setIsActive(user?.isActive ?? true)
  }, [open, user])

  const submit = async () => {
    if (name.trim().length < 3) {
      toast.error('Informe o nome completo.')
      return
    }

    if (!user && password.length < 8) {
      toast.error('A senha inicial precisa de ao menos 8 caracteres.')
      return
    }

    try {
      if (user) {
        await updateUser.mutateAsync({
          id: user.id,
          body: {
            name: name.trim(),
            email: email.trim(),
            role,
            jobTitle: jobTitle.trim() ? jobTitle.trim() : null,
            isActive,
            ...(password ? { password } : {}),
          },
        })
        toast.success('Usuário atualizado.')
      } else {
        await createUser.mutateAsync({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          jobTitle: jobTitle.trim() ? jobTitle.trim() : null,
          isActive,
        })
        toast.success('Usuário criado.')
      }

      setOpen(false)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível salvar.')
    }
  }

  const isSaving = createUser.isPending || updateUser.isPending

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {user ? (
          <Button variant="outline" size="sm">
            Editar
          </Button>
        ) : (
          <Button>
            <Plus className="size-4" />
            Novo usuário
          </Button>
        )}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{user ? 'Editar usuário' : 'Novo usuário'}</DialogTitle>
          <DialogDescription>
            O usuário só terá acesso aos dados desta universidade.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="user-name">Nome</Label>
            <Input
              id="user-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Marina Souza"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="user-email">E-mail</Label>
            <Input
              id="user-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nome@universidade.edu.br"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-password">
              {user ? 'Nova senha (opcional)' : 'Senha inicial'}
            </Label>
            <Input
              id="user-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
            />
          </div>

          <div className="space-y-2">
            <Label>Perfil</Label>
            <Select value={role} onValueChange={(value) => setRole(value as AppUser['role'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="UNIVERSITY_ADMIN">{roleLabels.UNIVERSITY_ADMIN}</SelectItem>
                <SelectItem value="EDITOR">{roleLabels.EDITOR}</SelectItem>
                <SelectItem value="VIEWER">{roleLabels.VIEWER}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="user-job">Cargo</Label>
            <Input
              id="user-job"
              value={jobTitle}
              onChange={(event) => setJobTitle(event.target.value)}
              placeholder="Coordenação de Sustentabilidade"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border px-3 py-2 sm:col-span-2">
            <div>
              <Label htmlFor="user-active">Usuário ativo</Label>
              <p className="text-muted-foreground text-xs">
                Usuários inativos não conseguem entrar no sistema.
              </p>
            </div>
            <Switch id="user-active" checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={() => void submit()} disabled={isSaving}>
            {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function UserView() {
  const [search, setSearch] = useState('')
  const users = useUsers({ search: search.trim() ? search.trim() : undefined })
  const deleteUser = useDeleteUser()

  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Remover o usuário "${name}"?`)) return

    try {
      await deleteUser.mutateAsync(id)
      toast.success('Usuário removido.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível remover.')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuários"
        description="Equipe com acesso ao Smart Campus desta universidade."
        actions={<UserDialog />}
      />

      <Card>
        <CardHeader>
          <CardTitle>Equipe</CardTitle>
          <CardDescription>Perfis definem o que cada pessoa pode fazer</CardDescription>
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
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Perfil</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Último acesso</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.data.data.map((user) => (
                  <TableRow key={user.id}>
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
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <UserDialog user={user} />
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => void remove(user.id, user.name)}
                          aria-label="Remover usuário"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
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
              action={<UserDialog />}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
