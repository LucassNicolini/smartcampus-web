'use client'

import Link from 'next/link'
import { Download, LayoutTemplate } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { submitWithToast } from '@/lib/feedback'
import { downloadPinnedMapImage } from '@/lib/map-pin-image'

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
  location: { mapX: number; mapY: number } | null
  color: string
  mapImageUrl?: string | null
}) {
  const download = async () => {
    if (!location) return

    await submitWithToast(
      () =>
        downloadPinnedMapImage({
          mapImageUrl,
          mapX: location.mapX,
          mapY: location.mapY,
          color,
          fileName: `${slug || 'projeto'}-local-no-mapa.png`,
        }),
      { loading: 'Gerando a imagem do mapa...', success: 'Imagem do local baixada.' },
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
          <Button type="button" variant="outline" onClick={() => void download()}>
            <Download className="size-4" />
            Baixar imagem do local no mapa
          </Button>
        ) : null}
        <Button asChild type="button" variant="outline">
          <Link href="/project-template" target="_blank">
            <LayoutTemplate className="size-4" />
            Abrir template de página
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
