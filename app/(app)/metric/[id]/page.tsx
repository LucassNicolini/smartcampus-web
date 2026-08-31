import type { Metadata } from 'next'
import { MetricEditView } from './metric-edit-view'

export const metadata: Metadata = {
  title: 'Editar tipo de medição',
}

export default async function MetricEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <MetricEditView id={id} />
}
