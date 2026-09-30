import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Skeleton } from '@/components/ui/skeleton'
import { MovementListView } from './movement-list-view'

export const metadata: Metadata = {
  title: 'Movimentações',
}

export default function MovementPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <MovementListView />
    </Suspense>
  )
}
