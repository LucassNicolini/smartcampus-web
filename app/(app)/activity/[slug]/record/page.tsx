import type { Metadata } from 'next'
import { RecordCreateView } from './record-create-view'

export const metadata: Metadata = {
  title: 'Novo registro',
}

export default async function RecordCreatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  return <RecordCreateView slug={slug} />
}
