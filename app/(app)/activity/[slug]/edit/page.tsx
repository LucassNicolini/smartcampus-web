import type { Metadata } from 'next'
import { ActivityEditView } from './activity-edit-view'

export const metadata: Metadata = {
  title: 'Editar atividade',
}

export default async function ActivityEditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  return <ActivityEditView slug={slug} />
}
