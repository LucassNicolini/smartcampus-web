import type { Metadata } from 'next'
import { ActivityForm } from '@/components/activity/activity-form'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = {
  title: 'Nova atividade',
}

export default function NewActivityPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Nova atividade"
        description="Cadastre um projeto contínuo ou uma ação pontual, marque o local no mapa e defina as medições."
      />
      <ActivityForm />
    </div>
  )
}
