'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { MetricTemplateForm } from '@/components/metric/metric-template-form'
import { EmptyState } from '@/components/shared/empty-state'
import { PageShell } from '@/components/shared/page-header'
import { useMetricTemplates } from '@/hooks/use-queries'

export function MetricEditView({ id }: { id: string }) {
  const templates = useMetricTemplates()
  const template = (templates.data?.data ?? []).find((item) => item.id === id)

  if (templates.isLoading) {
    return (
      <PageShell title="Editar tipo de medição">
        <Skeleton className="h-64 w-full" />
      </PageShell>
    )
  }

  if (!template) {
    return (
      <PageShell title="Editar tipo de medição">
        <EmptyState
          title="Tipo de medição não encontrado"
          description="Ele pode pertencer a outra universidade."
          action={
            <Button asChild variant="outline">
              <Link href="/metric">Voltar para tipos de medição</Link>
            </Button>
          }
        />
      </PageShell>
    )
  }

  return (
    <MetricTemplateForm
      template={template}
      title={template.name}
      description={`Chave usada pela API de ingestão: ${template.slug}. A chave não muda ao renomear o tipo.`}
    />
  )
}
