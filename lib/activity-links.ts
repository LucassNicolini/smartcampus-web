import type { ActivityKind } from './types'

type LinkableActivity = { slug: string; kind: ActivityKind; externalUrl?: string | null }

/**
 * Destino do botão "Ver informações gerais": projetos abrem o link externo em nova aba;
 * ações (e projetos antigos ainda sem link) vão para a página pública da atividade.
 */
export function generalInfoLink(activity: LinkableActivity, universitySlug: string) {
  if (activity.kind === 'PROJECT' && activity.externalUrl) {
    return { href: activity.externalUrl, external: true as const }
  }

  return { href: `/public/${universitySlug}/activity/${activity.slug}`, external: false as const }
}
