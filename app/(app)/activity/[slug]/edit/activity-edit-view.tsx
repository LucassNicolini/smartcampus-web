'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ActivityForm } from '@/components/activity/activity-form'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { useActivity } from '@/hooks/use-queries'

export function ActivityEditView({ slug }: { slug: string }) {
  const activity = useActivity(slug)

  if (activity.isLoading) {
    return (
      <PageShell title="Editar atividade">
        <Skeleton className="h-64 w-full" />
      </PageShell>
    )
  }

  if (!activity.data) {
    return (
      <PageShell title="Editar atividade">
        <EmptyState
          title="Atividade não encontrada"
          description="Ela pode pertencer a outra universidade."
          action={
            <Button asChild variant="outline">
              <Link href="/activity">Voltar para atividades</Link>
            </Button>
          }
        />
      </PageShell>
    )
  }

  return (
    <ActivityForm
      activity={activity.data}
      title={activity.data.title}
      description="Dados, responsáveis, categorias e local no mapa. As medições são configuradas na aba Medições da atividade."
    />
  )
}
