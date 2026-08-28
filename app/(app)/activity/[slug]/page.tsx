import type { Metadata } from 'next'
import { ActivityDetailView } from './activity-detail-view'

export const metadata: Metadata = {
  title: 'Atividade',
}

export default async function ActivityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  return <ActivityDetailView slug={slug} />
}
