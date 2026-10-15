import type { Metadata } from 'next'
import { ActivityListView } from './activity-list-view'

export const metadata: Metadata = {
  title: 'Atividades',
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category } = await searchParams
  return <ActivityListView initialCategory={category} key={category ?? 'all'} />
}
