'use client'

import { MapPinContent } from '@/components/map/map-pin-content'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { submitWithToast } from '@/lib/feedback'
import { downloadPinnedMapImage } from '@/lib/map-pin-image'
import { Download, Github, LayoutTemplate } from 'lucide-react'
import Link from 'next/link'
import { useRef } from 'react'

/**
 * Materiais para quem monta a página externa do projeto: a imagem do local no mapa
 * (só quando o pin já foi marcado) e o template de página do Smart Campus.
 */
export function ProjectKit({
  title,
  slug,
  location,
  color,
  mapImageUrl,
}: {
  title: string
  slug?: string
  location: { mapX: number; mapY: number; locationLabel?: string | null } | null
  color: string
  mapImageUrl?: string | null
}) {
  const markerRef = useRef<HTMLDivElement>(null)

  const download = async () => {
    const marker = markerRef.current
    if (!location || !marker) return

    await submitWithToast(
      () =>
        downloadPinnedMapImage({
          mapImageUrl,
          mapX: location.mapX,
          mapY: location.mapY,
          marker,
          fileName: `${slug || 'projeto'}-local-no-mapa.png`,
        }),
      {
        loading: 'Gerando a imagem do mapa...',
        success: 'Imagem do local baixada.',
        error: 'Não foi possível baixar a imagem do local no mapa.',
      },
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Materiais do projeto</CardTitle>
        <CardDescription>
          Use na página externa de {title.trim() || 'seu projeto'} para seguir o padrão do Smart
          Campus.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {location ? (
          <>
            <Button type="button" variant="outline" onClick={() => void download()}>
              <Download className="size-4" />
              Baixar imagem da atividade no mapa
            </Button>
            <div
              ref={markerRef}
              aria-hidden="true"
              className="pointer-events-none invisible fixed top-0 -left-[1000px] w-max"
            >
              <MapPinContent
                color={color}
                label={title.trim() || 'Seu projeto'}
                badge={location.locationLabel}
                showLabel
              />
            </div>
          </>
        ) : null}
        <Button asChild type="button" variant="outline">
          <Link href="/project-template" target="_blank">
            <LayoutTemplate className="size-4" />
            Abrir template de página
          </Link>
        </Button>
        <Button asChild variant="outline">
          <a
            href="https://github.com/LucassNicolini/smartcampus-project-template"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github data-icon="inline-start" aria-hidden="true" />
            Clonar template
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}
