'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { UserForm } from '@/components/user/user-form'
import { useUser } from '@/hooks/use-queries'
import { roleLabels } from '@/lib/format'

export function UserEditView({ id }: { id: string }) {
  const user = useUser(id)

  if (user.isLoading) {
    return (
      <PageShell title="Editar usuário" backHref="/user">
        <Skeleton className="h-64 w-full" />
      </PageShell>
    )
  }

  if (!user.data) {
    return (
      <PageShell title="Editar usuário" backHref="/user">
        <EmptyState
          title="Usuário não encontrado"
          description="Ele pode pertencer a outra universidade."
          action={
            <Button asChild variant="outline">
              <Link href="/user">Voltar para usuários</Link>
            </Button>
          }
        />
      </PageShell>
    )
  }

  return (
    <UserForm
      user={user.data}
      title={user.data.name}
      description={`${roleLabels[user.data.role]} · ${user.data.email}. Deixe a senha em branco para mantê-la.`}
    />
  )
}
