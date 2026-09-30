import type { Metadata } from 'next'
import { ActivityForm } from '@/components/activity/activity-form'

export const metadata: Metadata = {
  title: 'Nova atividade',
}

export default function NewActivityPage() {
  return (
    <ActivityForm
      title="Nova atividade"
      description="Cadastre um projeto (com o link externo dele) ou uma ação, escolha as categorias e marque o local no mapa."
    />
  )
}
