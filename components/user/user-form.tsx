'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCreateUser, useUpdateUser } from '@/hooks/use-queries'
import { PageShell } from '@/components/shared/page-header'
import { submitWithToast } from '@/lib/feedback'
import { roleLabels } from '@/lib/format'
import type { AppUser } from '@/lib/types'

export function UserForm({
  user,
  title,
  description,
}: {
  user?: AppUser
  title: string
  description?: string
}) {
  const router = useRouter()
  const isEditing = Boolean(user)

  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<AppUser['role']>(user?.role ?? 'ACTION_MANAGER')
  const [isActive, setIsActive] = useState(user?.isActive ?? true)

  const createUser = useCreateUser()
  const updateUser = useUpdateUser()

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (name.trim().length < 3) {
      toast.error('Informe o nome completo.')
      return
    }

    if (!isEditing && password.length < 8) {
      toast.error('A senha inicial precisa de ao menos 8 caracteres.')
      return
    }

    const result = await submitWithToast(
      () =>
        user
          ? updateUser.mutateAsync({
              id: user.id,
              body: {
                name: name.trim(),
                email: email.trim(),
                role,
                isActive,
                ...(password ? { password } : {}),
              },
            })
          : createUser.mutateAsync({
              name: name.trim(),
              email: email.trim(),
              password,
              role,
              isActive,
            }),
      {
        loading: isEditing ? 'Salvando o usuário...' : 'Cadastrando o usuário...',
        success: isEditing ? 'Usuário atualizado.' : 'Usuário cadastrado.',
      },
    )

    if (!result.ok) return

    router.push('/user')
  }

  const isSaving = createUser.isPending || updateUser.isPending

  return (
    <PageShell
      title={title}
      description={description}
      backHref="/user"
      actions={
        <Button type="submit" form="user-form" disabled={isSaving}>
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
          {isEditing ? 'Modificar usuário' : 'Adicionar usuário'}
        </Button>
      }
    >
      <form
        id="user-form"
        onSubmit={(event) => void submit(event)}
        className="space-y-6"
        noValidate
      >
        <Card>
          <CardHeader>
            <CardTitle>Dados do usuário</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="user-name">Nome</Label>
              <Input
                id="user-name"
                maxLength={50}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Marina Souza"
              />
            </div>

            <div className="space-y-2">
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
                {isEditing ? 'Nova senha (opcional)' : 'Senha inicial'}
              </Label>
              <Input
                id="user-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-role">Perfil</Label>
              <Select value={role} onValueChange={(value) => setRole(value as AppUser['role'])}>
                <SelectTrigger id="user-role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UNIVERSITY_ADMIN">{roleLabels.UNIVERSITY_ADMIN}</SelectItem>
                  <SelectItem value="ACTION_MANAGER">{roleLabels.ACTION_MANAGER}</SelectItem>
                  <SelectItem value="PROJECT_MANAGER">{roleLabels.PROJECT_MANAGER}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-active">Situação</Label>
              <Select
                value={isActive ? 'true' : 'false'}
                onValueChange={(value) => setIsActive(value === 'true')}
              >
                <SelectTrigger id="user-active" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Ativo</SelectItem>
                  <SelectItem value="false">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </form>
    </PageShell>
  )
}
