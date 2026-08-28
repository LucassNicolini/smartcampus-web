import type { Metadata } from 'next'
import { CategoryView } from './category-view'

export const metadata: Metadata = {
  title: 'Categorias',
}

export default function CategoryPage() {
  return <CategoryView />
}
