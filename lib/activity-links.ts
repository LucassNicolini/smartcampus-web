import type { ActivityType } from './types'

type LinkableActivity = { slug: string; type: ActivityType; externalUrl?: string | null }

/**
 * Destino do botão "Ver informações gerais", sempre aberto em nova aba:
 * projetos usam o link externo; ações e projetos sem link usam a página pública.
 */
export function generalInfoLink(activity: LinkableActivity, universitySlug: string) {
  if (activity.type === 'PROJECT' && activity.externalUrl) {
    return { href: activity.externalUrl, external: true as const }
  }

  return { href: `/public/${universitySlug}/activity/${activity.slug}`, external: false as const }
}
