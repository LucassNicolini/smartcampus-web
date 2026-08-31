import type { Metadata } from 'next'
import { CategoryForm } from '@/components/category/category-form'

export const metadata: Metadata = {
  title: 'Nova categoria',
}

export default function NewCategoryPage() {
  return (
    <CategoryForm
      title="Nova categoria"
      description="Categoria própria da universidade, com nome, cor e imagem vetorial. Complementa os 17 ODS."
    />
  )
}
