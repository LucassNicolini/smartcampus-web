import type { Metadata } from 'next'
import { PublicMapView } from './public-map-view'

export const metadata: Metadata = {
  title: 'Mapa de projetos',
}

export default async function PublicMapPage({
  params,
}: {
  params: Promise<{ university: string }>
}) {
  const { university } = await params

  return <PublicMapView universitySlug={university} />
}
