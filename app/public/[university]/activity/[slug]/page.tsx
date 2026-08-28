import type { Metadata } from 'next'
import { PublicActivityView } from './public-activity-view'

export const metadata: Metadata = {
  title: 'Painel da atividade',
}

export default async function PublicActivityPage({
  params,
}: {
  params: Promise<{ university: string; slug: string }>
}) {
  const { university, slug } = await params

  return <PublicActivityView universitySlug={university} activitySlug={slug} />
}
