import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Skeleton } from '@/components/ui/skeleton'
import { RecordListView } from './record-list-view'

export const metadata: Metadata = {
  title: 'Registros',
}

export default function RecordPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <RecordListView />
    </Suspense>
  )
}
