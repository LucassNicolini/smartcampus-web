import type { Metadata } from 'next'
import { ActivityListView } from './activity-list-view'

export const metadata: Metadata = {
  title: 'Atividades',
}

export default function ActivityPage() {
  return <ActivityListView />
}
