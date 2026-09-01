'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ExternalLink, Loader2, Maximize2 } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { CampusMap, FALLBACK_MAP_IMAGE } from '@/components/map/campus-map'
import { ImageUploadField } from '@/components/shared/image-upload-field'
import { PageShell } from '@/components/shared/page-header'
import { useActivitiesMap, useUniversity, useUpdateUniversity } from '@/hooks/use-queries'
import { submitWithToast } from '@/lib/feedback'
import { formatNumber } from '@/lib/format'

export function UniversityView() {
  const university = useUniversity()
  const map = useActivitiesMap()
  const updateUniversity = useUpdateUniversity()

  const [form, setForm] = useState({
    name: '',
    acronym: '',
    city: '',
    state: '',
    contactEmail: '',
    logoUrl: '',
    mapImageUrl: '',
    mapImageWidth: '',
    mapImageHeight: '',
    mapDescription: '',
  })

  useEffect(() => {
    if (!university.data) return

    setForm({
      name: university.data.name,
      acronym: university.data.acronym ?? '',
      city: university.data.city ?? '',
      state: university.data.state ?? '',
      contactEmail: university.data.contactEmail ?? '',
      logoUrl: university.data.logoUrl ?? '',
      mapImageUrl: university.data.mapImageUrl ?? '',
      mapImageWidth: university.data.mapImageWidth ? String(university.data.mapImageWidth) : '',
      mapImageHeight: university.data.mapImageHeight ? String(university.data.mapImageHeight) : '',
      mapDescription: university.data.mapDescription ?? '',
    })
  }, [university.data])

  const applyMapImage = (url: string) => {
    setForm((current) => ({ ...current, mapImageUrl: url }))

    if (!url) {
      setForm((current) => ({ ...current, mapImageWidth: '', mapImageHeight: '' }))
      return
    }

    const image = new window.Image()

    image.onload = () => {
      setForm((current) => ({
        ...current,
        mapImageWidth: image.naturalWidth ? String(image.naturalWidth) : '',
        mapImageHeight: image.naturalHeight ? String(image.naturalHeight) : '',
      }))
    }

    image.src = url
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
            <CardTitle>Imagens</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Logo</Label>
              <ImageUploadField
                value={form.logoUrl}
                onChange={(url) => setForm({ ...form, logoUrl: url })}
                target="university-logo"
                label="Selecionar logo"
                hint="Aparece no topo do sistema. Prefira PNG ou SVG com fundo transparente."
                previewClassName="h-20 w-40"
              />
            </div>

            <div className="space-y-2">
              <Label>Imagem do mapa</Label>
              <ImageUploadField
                value={form.mapImageUrl}
                onChange={applyMapImage}
                target="university-map"
                label="Selecionar mapa do campus"
                hint="Prefira a proporção 16:10. Sem imagem, o sistema usa o mapa de exemplo."
                previewClassName="h-20 w-32"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mapa do campus</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="mapDescription">Descrição do mapa</Label>
              <Textarea
                id="mapDescription"
                rows={2}
                value={form.mapDescription}
                onChange={(event) => setForm({ ...form, mapDescription: event.target.value })}
                placeholder="Mapa do campus sede com blocos acadêmicos e áreas verdes"
              />
            </div>

            <div className="space-y-2">
              <Label>Mapa atual</Label>
              <Dialog>
                <DialogTrigger asChild>
                  <div
                    role="button"
                    tabIndex={0}
                    className="hover:border-primary/60 focus-visible:ring-ring relative block w-full max-w-sm cursor-pointer overflow-hidden rounded-lg border transition-colors focus-visible:ring-2 focus-visible:outline-none"
                    title="Clique para ver o mapa em tela cheia"
                  >
                    <CampusMap
                      imageUrl={form.mapImageUrl || FALLBACK_MAP_IMAGE}
                      imageWidth={form.mapImageWidth ? Number(form.mapImageWidth) : undefined}
                      imageHeight={form.mapImageHeight ? Number(form.mapImageHeight) : undefined}
                      pins={pins}
                      emptyLabel="Nenhuma atividade marcada ainda"
                      readOnly
                      className="pointer-events-none rounded-none border-0"
                    />
                    <span className="bg-background/85 text-muted-foreground absolute right-2 bottom-2 flex items-center gap-1 rounded-md px-2 py-1 text-xs shadow-sm">
                      <Maximize2 className="size-3.5" />
                      Ampliar
                    </span>
                  </div>
                </DialogTrigger>
                <DialogContent className="w-[min(96vw,72rem)] sm:max-w-none">
                  <DialogHeader>
                    <DialogTitle>Mapa do campus</DialogTitle>
                    <DialogDescription>
                      {formatNumber(pins.length)} atividade(s) marcada(s) no mapa
                    </DialogDescription>
                  </DialogHeader>
                  <CampusMap
                    imageUrl={form.mapImageUrl || FALLBACK_MAP_IMAGE}
                    imageWidth={form.mapImageWidth ? Number(form.mapImageWidth) : undefined}
                    imageHeight={form.mapImageHeight ? Number(form.mapImageHeight) : undefined}
                    pins={pins}
                    emptyLabel="Nenhuma atividade marcada ainda"
                  />
                </DialogContent>
              </Dialog>
              <p className="text-muted-foreground text-xs">
                Clique no mapa para abrir em tela cheia.
              </p>
            </div>
          </CardContent>
        </Card>
      </form>
    </PageShell>
  )
}
