import type { Metadata } from 'next'
import { CategoryEditView } from './category-edit-view'

export const metadata: Metadata = {
  title: 'Editar categoria',
}

export default async function CategoryEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <CategoryEditView id={id} />
}
