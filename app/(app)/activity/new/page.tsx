import type { Metadata } from 'next'
import { ActivityForm } from '@/components/activity/activity-form'

export const metadata: Metadata = {
  title: 'Nova atividade',
}

export default function NewActivityPage() {
  return (
    <ActivityForm
      title="Nova atividade"
      description="Cadastre um projeto contínuo ou uma ação pontual, marque o local no mapa e defina as medições."
    />
  )
}
