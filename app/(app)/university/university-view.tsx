'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ExternalLink, Loader2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { CampusMap, FALLBACK_MAP_IMAGE } from '@/components/map/campus-map'
import { PageHeader } from '@/components/shared/page-header'
import { useApi } from '@/hooks/use-api'
import {
  useActivitiesMap,
  useUniversity,
  useUpdateUniversity,
  useUpdateUniversityMap,
  useUploadsConfig,
} from '@/hooks/use-queries'
import { ApiError } from '@/lib/api-client'
import { formatNumber } from '@/lib/format'
import { uploadFile } from '@/lib/upload'

export function UniversityView() {
  const university = useUniversity()
  const uploads = useUploadsConfig()
  const map = useActivitiesMap()
  const updateUniversity = useUpdateUniversity()
  const updateMap = useUpdateUniversityMap()
  const { token } = useApi()

  const [form, setForm] = useState({
    name: '',
    acronym: '',
    city: '',
    state: '',
    websiteUrl: '',
    contactEmail: '',
    primaryColor: '#0f766e',
    logoUrl: '',
  })
  const [mapForm, setMapForm] = useState({
    mapImageUrl: '',
    mapImageWidth: '',
    mapImageHeight: '',
    mapDescription: '',
  })
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (!university.data) return

    setForm({
      name: university.data.name,
      acronym: university.data.acronym ?? '',
      city: university.data.city ?? '',
      state: university.data.state ?? '',
      websiteUrl: university.data.websiteUrl ?? '',
      contactEmail: university.data.contactEmail ?? '',
      primaryColor: university.data.primaryColor,
      logoUrl: university.data.logoUrl ?? '',
    })

    setMapForm({
      mapImageUrl: university.data.mapImageUrl ?? '',
      mapImageWidth: university.data.mapImageWidth ? String(university.data.mapImageWidth) : '',
      mapImageHeight: university.data.mapImageHeight ? String(university.data.mapImageHeight) : '',
      mapDescription: university.data.mapDescription ?? '',
    })
  }, [university.data])

  const saveProfile = async () => {
    try {
      await updateUniversity.mutateAsync({
        name: form.name,
        acronym: form.acronym || null,
        city: form.city || null,
        state: form.state || null,
        websiteUrl: form.websiteUrl || null,
        contactEmail: form.contactEmail || null,
        primaryColor: form.primaryColor,
        logoUrl: form.logoUrl || null,
      })
      toast.success('Dados da universidade atualizados.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível salvar.')
    }
  }

  const saveMap = async () => {
    if (!mapForm.mapImageUrl) {
      toast.error('Informe a imagem do mapa do campus.')
      return
    }

    try {
      await updateMap.mutateAsync({
        mapImageUrl: mapForm.mapImageUrl,
        mapImageWidth: mapForm.mapImageWidth ? Number(mapForm.mapImageWidth) : undefined,
        mapImageHeight: mapForm.mapImageHeight ? Number(mapForm.mapImageHeight) : undefined,
        mapDescription: mapForm.mapDescription || undefined,
      })
      toast.success('Mapa do campus atualizado.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível salvar o mapa.')
    }
  }

  const handleUpload = async (file: File | undefined) => {
    if (!file) return

    setUploading(true)

    try {
      const url = await uploadFile({ file, target: 'university-map', token })
      setMapForm((current) => ({ ...current, mapImageUrl: url }))
      toast.success('Imagem enviada. Salve para aplicar o novo mapa.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Não foi possível enviar a imagem.')
    } finally {
      setUploading(false)
    }
  }

  if (university.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  const pins = (map.data?.data ?? [])
    .filter((activity) => activity.mapX !== null && activity.mapY !== null)
    .map((activity) => ({
      id: activity.id,
      x: activity.mapX as number,
      y: activity.mapY as number,
      label: activity.title,
      color: activity.categories[0]?.colorHex ?? '#0f766e',
      badge: activity.locationLabel,
    }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configuração da universidade"
        description="Identidade, contato e o mapa do campus usado para marcar as atividades."
        actions={
          university.data?.slug ? (
            <Button asChild variant="outline">
              <Link href={`/public/${university.data.slug}/map`} target="_blank">
                <ExternalLink className="size-4" />
                Mapa público
              </Link>
            </Button>
          ) : null
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Dados institucionais</CardTitle>
            <CardDescription>
              Identificador público: <Badge variant="outline">{university.data?.slug}</Badge>
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="acronym">Sigla</Label>
              <Input
                id="acronym"
                value={form.acronym}
                onChange={(event) => setForm({ ...form, acronym: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="primaryColor">Cor institucional</Label>
              <Input
                id="primaryColor"
                type="color"
                className="h-9 w-24 p-1"
                value={form.primaryColor}
                onChange={(event) => setForm({ ...form, primaryColor: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">Cidade</Label>
              <Input
                id="city"
                value={form.city}
                onChange={(event) => setForm({ ...form, city: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">Estado</Label>
              <Input
                id="state"
                value={form.state}
                onChange={(event) => setForm({ ...form, state: event.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="websiteUrl">Site</Label>
              <Input
                id="websiteUrl"
                value={form.websiteUrl}
                onChange={(event) => setForm({ ...form, websiteUrl: event.target.value })}
                placeholder="https://www.universidade.edu.br"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactEmail">E-mail de contato</Label>
              <Input
                id="contactEmail"
                value={form.contactEmail}
                onChange={(event) => setForm({ ...form, contactEmail: event.target.value })}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="logoUrl">URL do logo</Label>
              <Input
                id="logoUrl"
                value={form.logoUrl}
                onChange={(event) => setForm({ ...form, logoUrl: event.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <Button onClick={() => void saveProfile()} disabled={updateUniversity.isPending}>
                {updateUniversity.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                Salvar dados
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumo</CardTitle>
            <CardDescription>Conteúdo cadastrado nesta universidade</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Atividades</span>
              <span className="font-mono">
                {formatNumber(university.data?._count?.activities ?? 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Usuários</span>
              <span className="font-mono">{formatNumber(university.data?._count?.users ?? 0)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Categorias próprias</span>
              <span className="font-mono">
                {formatNumber(university.data?._count?.categories ?? 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Atividades no mapa</span>
              <span className="font-mono">{formatNumber(pins.length)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mapa do campus</CardTitle>
          <CardDescription>
            Esta imagem é usada em toda a plataforma para marcar e exibir os pins das atividades.
            Prefira imagens na proporção 16:10.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <CampusMap
            imageUrl={mapForm.mapImageUrl || FALLBACK_MAP_IMAGE}
            imageWidth={mapForm.mapImageWidth ? Number(mapForm.mapImageWidth) : undefined}
            imageHeight={mapForm.mapImageHeight ? Number(mapForm.mapImageHeight) : undefined}
            pins={pins}
            emptyLabel="Nenhuma atividade marcada ainda"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="mapImageUrl">URL da imagem do mapa</Label>
              <Input
                id="mapImageUrl"
                value={mapForm.mapImageUrl}
                onChange={(event) => setMapForm({ ...mapForm, mapImageUrl: event.target.value })}
                placeholder="/campus-map.svg"
              />
              <p className="text-muted-foreground text-xs">
                A imagem de exemplo <code className="font-mono">/campus-map.svg</code> acompanha o
                projeto. Ao configurar o bucket R2, envie o mapa real do campus.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mapImageWidth">Largura (px)</Label>
              <Input
                id="mapImageWidth"
                type="number"
                value={mapForm.mapImageWidth}
                onChange={(event) => setMapForm({ ...mapForm, mapImageWidth: event.target.value })}
                placeholder="1600"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mapImageHeight">Altura (px)</Label>
              <Input
                id="mapImageHeight"
                type="number"
                value={mapForm.mapImageHeight}
                onChange={(event) => setMapForm({ ...mapForm, mapImageHeight: event.target.value })}
                placeholder="1000"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="mapDescription">Descrição do mapa</Label>
              <Textarea
                id="mapDescription"
                rows={2}
                value={mapForm.mapDescription}
                onChange={(event) => setMapForm({ ...mapForm, mapDescription: event.target.value })}
                placeholder="Mapa do campus sede com blocos acadêmicos e áreas verdes"
              />
            </div>

            {uploads.data?.enabled ? (
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="mapFile">Enviar nova imagem para o bucket R2</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="mapFile"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(event) => void handleUpload(event.target.files?.[0])}
                    className="max-w-md"
                  />
                  {uploading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Upload className="size-4" />
                  )}
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-xs sm:col-span-2">
                Upload desabilitado: preencha as variáveis R2 no <code>.env</code> da API para
                habilitar o envio direto de imagens.
              </p>
            )}
          </div>

          <Button onClick={() => void saveMap()} disabled={updateMap.isPending}>
            {updateMap.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Salvar mapa
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
