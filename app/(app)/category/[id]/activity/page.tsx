import type { Metadata } from 'next'
import { CategoryActivityView } from './category-activity-view'

export const metadata: Metadata = {
  title: 'Atividades da categoria',
}

export default async function CategoryActivityPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <CategoryActivityView id={id} />
}
