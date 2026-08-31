'use client'

import Link from 'next/link'
import { Database } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { RecordForm } from '@/components/activity/record-form'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { useActivity } from '@/hooks/use-queries'

export function RecordCreateView({ slug }: { slug: string }) {
  const activity = useActivity(slug)

  if (activity.isLoading) {
    return (
      <PageShell title="Novo registro">
        <Skeleton className="h-64 w-full" />
      </PageShell>
    )
  }

  if (!activity.data) {
    return (
      <PageShell title="Novo registro">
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

  if (activity.data.metrics.length === 0) {
    return (
      <PageShell title="Novo registro" description={activity.data.title}>
        <EmptyState
          icon={Database}
          title="Atividade sem medições configuradas"
          description="Configure as medições da atividade antes de lançar registros."
          action={
            <Button asChild variant="outline">
              <Link href={`/activity/${slug}`}>Abrir a atividade</Link>
            </Button>
          }
        />
      </PageShell>
    )
  }

  return (
    <RecordForm
      activityId={activity.data.id}
      activitySlug={activity.data.slug}
      metrics={activity.data.metrics}
      title="Novo registro"
      description={`Lançamento manual em ${activity.data.title}. O valor é publicado em tempo real nos dashboards.`}
    />
  )
}
