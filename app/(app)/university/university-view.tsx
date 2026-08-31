'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ExternalLink, Loader2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { CampusMap, FALLBACK_MAP_IMAGE } from '@/components/map/campus-map'
import { PageShell } from '@/components/shared/page-header'
import { useApi } from '@/hooks/use-api'
import {
  useActivitiesMap,
  useUniversity,
  useUpdateUniversity,
  useUploadsConfig,
} from '@/hooks/use-queries'
import { submitWithToast } from '@/lib/feedback'
import { formatNumber } from '@/lib/format'
import { uploadFile } from '@/lib/upload'

export function UniversityView() {
  const university = useUniversity()
  const uploads = useUploadsConfig()
  const map = useActivitiesMap()
  const updateUniversity = useUpdateUniversity()
  const { token } = useApi()

  const [form, setForm] = useState({
    name: '',
    acronym: '',
    city: '',
    state: '',
    websiteUrl: '',
    contactEmail: '',
    logoUrl: '',
    mapImageUrl: '',
    mapImageWidth: '',
    mapImageHeight: '',
    mapDescription: '',
  })
  const [uploading, setUploading] = useState<'logo' | 'map' | null>(null)

  useEffect(() => {
    if (!university.data) return

    setForm({
      name: university.data.name,
      acronym: university.data.acronym ?? '',
      city: university.data.city ?? '',
      state: university.data.state ?? '',
      websiteUrl: university.data.websiteUrl ?? '',
      contactEmail: university.data.contactEmail ?? '',
      logoUrl: university.data.logoUrl ?? '',
      mapImageUrl: university.data.mapImageUrl ?? '',
      mapImageWidth: university.data.mapImageWidth ? String(university.data.mapImageWidth) : '',
      mapImageHeight: university.data.mapImageHeight ? String(university.data.mapImageHeight) : '',
      mapDescription: university.data.mapDescription ?? '',
    })
  }, [university.data])

  const handleUpload = async (file: File | undefined, target: 'logo' | 'map') => {
    if (!file) return

    setUploading(target)

    const result = await submitWithToast(
      () =>
        uploadFile({
          file,
          target: target === 'logo' ? 'university-logo' : 'university-map',
          token,
        }),
      { loading: 'Enviando a imagem...', success: 'Imagem enviada. Salve para aplicar.' },
    )

    if (result.ok) {
      setForm((current) =>
        target === 'logo'
          ? { ...current, logoUrl: result.data }
          : { ...current, mapImageUrl: result.data },
      )
    }

    setUploading(null)
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (form.name.trim().length < 3) {
      toast.error('Informe o nome da universidade.')
      return
    }

    await submitWithToast(
      () =>
        updateUniversity.mutateAsync({
          name: form.name.trim(),
          acronym: form.acronym || null,
          city: form.city || null,
          state: form.state || null,
          websiteUrl: form.websiteUrl || null,
          contactEmail: form.contactEmail || null,
          logoUrl: form.logoUrl || null,
          mapImageUrl: form.mapImageUrl || null,
          mapImageWidth: form.mapImageWidth ? Number(form.mapImageWidth) : null,
          mapImageHeight: form.mapImageHeight ? Number(form.mapImageHeight) : null,
          mapDescription: form.mapDescription || null,
        }),
      { loading: 'Salvando a universidade...', success: 'Universidade atualizada.' },
    )
  }

  if (university.isLoading) {
    return (
      <PageShell title="Configuração da universidade">
        <Skeleton className="h-64 w-full" />
      </PageShell>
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
    <PageShell
      title="Configuração da universidade"
      description="Dados institucionais, logo e o mapa do campus usado para marcar as atividades."
      actions={
        <>
          {university.data?.slug ? (
            <Button asChild variant="outline" type="button">
              <Link href={`/public/${university.data.slug}/map`} target="_blank">
                <ExternalLink className="size-4" />
                Mapa público
              </Link>
            </Button>
          ) : null}
          <Button type="submit" form="university-form" disabled={updateUniversity.isPending}>
            {updateUniversity.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Modificar universidade
          </Button>
        </>
      }
    >
      <form
        id="university-form"
        onSubmit={(event) => void submit(event)}
        className="space-y-4"
        noValidate
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Dados institucionais
                <Badge variant="outline">{university.data?.slug}</Badge>
              </CardTitle>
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
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="contactEmail">E-mail de contato</Label>
                <Input
                  id="contactEmail"
                  value={form.contactEmail}
                  onChange={(event) => setForm({ ...form, contactEmail: event.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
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
                <span className="font-mono">
                  {formatNumber(university.data?._count?.users ?? 0)}
                </span>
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
            <CardTitle>Logo</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
            <div className="space-y-2">
              <Label htmlFor="logoUrl">URL do logo</Label>
              <Input
                id="logoUrl"
                value={form.logoUrl}
                onChange={(event) => setForm({ ...form, logoUrl: event.target.value })}
                placeholder="/brand/smart-campus-logo.svg"
              />
              {uploads.data?.enabled ? (
                <div className="flex items-center gap-2">
                  <Input
                    id="logoFile"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(event) => void handleUpload(event.target.files?.[0], 'logo')}
                    className="max-w-md"
                    disabled={uploading !== null}
                  />
                  {uploading === 'logo' ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Upload className="size-4" />
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground text-xs">
                  Upload desabilitado: preencha as variáveis R2 no <code>.env</code> da API para
                  enviar imagens.
                </p>
              )}
            </div>

            {form.logoUrl ? (
              <div className="bg-muted flex h-24 w-48 items-center justify-center rounded-lg border p-3">
                <Image
                  src={form.logoUrl}
                  alt={form.name}
                  width={180}
                  height={60}
                  className="h-full w-auto object-contain"
                  unoptimized
                />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mapa do campus</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <CampusMap
              imageUrl={form.mapImageUrl || FALLBACK_MAP_IMAGE}
              imageWidth={form.mapImageWidth ? Number(form.mapImageWidth) : undefined}
              imageHeight={form.mapImageHeight ? Number(form.mapImageHeight) : undefined}
              pins={pins}
              emptyLabel="Nenhuma atividade marcada ainda"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="mapImageUrl">URL da imagem do mapa</Label>
                <Input
                  id="mapImageUrl"
                  value={form.mapImageUrl}
                  onChange={(event) => setForm({ ...form, mapImageUrl: event.target.value })}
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
                  value={form.mapImageWidth}
                  onChange={(event) => setForm({ ...form, mapImageWidth: event.target.value })}
                  placeholder="1600"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mapImageHeight">Altura (px)</Label>
                <Input
                  id="mapImageHeight"
                  type="number"
                  value={form.mapImageHeight}
                  onChange={(event) => setForm({ ...form, mapImageHeight: event.target.value })}
                  placeholder="1000"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="mapDescription">Descrição do mapa</Label>
                <Textarea
                  id="mapDescription"
                  rows={2}
                  value={form.mapDescription}
                  onChange={(event) => setForm({ ...form, mapDescription: event.target.value })}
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
                      onChange={(event) => void handleUpload(event.target.files?.[0], 'map')}
                      className="max-w-md"
                      disabled={uploading !== null}
                    />
                    {uploading === 'map' ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Upload className="size-4" />
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </form>
    </PageShell>
  )
}
