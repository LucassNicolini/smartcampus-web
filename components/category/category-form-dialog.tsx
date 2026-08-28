'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Loader2, Plus, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useApi } from '@/hooks/use-api'
import { useCreateCategory, useUpdateCategory, useUploadsConfig } from '@/hooks/use-queries'
import { ApiError } from '@/lib/api-client'
import { iconGallery } from '@/lib/icon-gallery'
import type { Category } from '@/lib/types'
import { uploadFile } from '@/lib/upload'
import { cn } from '@/lib/utils'

export function CategoryFormDialog({ category }: { category?: Category }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(category?.name ?? '')
  const [description, setDescription] = useState(category?.description ?? '')
  const [colorHex, setColorHex] = useState(category?.colorHex ?? '#0f766e')
  const [iconUrl, setIconUrl] = useState(category?.iconUrl ?? iconGallery[0]?.url ?? '')
  const [uploading, setUploading] = useState(false)

  const { token } = useApi()
  const uploads = useUploadsConfig()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()

  useEffect(() => {
    if (!open) return
    setName(category?.name ?? '')
    setDescription(category?.description ?? '')
    setColorHex(category?.colorHex ?? '#0f766e')
    setIconUrl(category?.iconUrl ?? iconGallery[0]?.url ?? '')
  }, [open, category])

  const handleUpload = async (file: File | undefined) => {
    if (!file) return

    setUploading(true)

    try {
      const url = await uploadFile({ file, target: 'category-icon', token })
      setIconUrl(url)
      toast.success('Imagem vetorial enviada.')
    } catch (error) {
      toast.error(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : 'Não foi possível enviar a imagem.',
      )
    } finally {
      setUploading(false)
    }
  }

  const submit = async () => {
    if (name.trim().length < 2) {
      toast.error('Informe o nome da categoria.')
      return
    }

    if (!iconUrl) {
      toast.error('Selecione ou envie uma imagem vetorial para a categoria.')
      return
    }

    const body = {
      name: name.trim(),
      description: description.trim() ? description.trim() : null,
      colorHex,
      iconUrl,
    }

    try {
      if (category) {
        await updateCategory.mutateAsync({ id: category.id, body })
        toast.success('Categoria atualizada.')
      } else {
        await createCategory.mutateAsync(body)
        toast.success('Categoria criada.')
      }

      setOpen(false)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível salvar.')
    }
  }

  const isSaving = createCategory.isPending || updateCategory.isPending

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {category ? (
          <Button variant="outline" size="sm">
            Editar
          </Button>
        ) : (
          <Button>
            <Plus className="size-4" />
            Nova categoria
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{category ? 'Editar categoria' : 'Nova categoria'}</DialogTitle>
          <DialogDescription>
            Categorias próprias complementam os 17 ODS e valem apenas para esta universidade. Toda
            categoria precisa de uma imagem vetorial.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <div className="space-y-2">
              <Label htmlFor="category-name">Nome</Label>
              <Input
                id="category-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Mobilidade sustentável"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-color">Cor</Label>
              <Input
                id="category-color"
                type="color"
                className="h-9 w-20 p-1"
                value={colorHex}
                onChange={(event) => setColorHex(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-description">Descrição</Label>
            <Textarea
              id="category-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Iniciativas de transporte ativo e eletrificação da frota do campus"
            />
          </div>

          <div className="space-y-2">
            <Label>Imagem vetorial</Label>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
              {iconGallery.map((icon) => (
                <button
                  key={icon.url}
                  type="button"
                  onClick={() => setIconUrl(icon.url)}
                  title={icon.label}
                  className={cn(
                    'flex aspect-square items-center justify-center rounded-lg border p-1 transition-all',
                    iconUrl === icon.url
                      ? 'border-primary ring-primary/40 ring-2'
                      : 'hover:bg-accent/50',
                  )}
                  style={{ backgroundColor: iconUrl === icon.url ? `${colorHex}22` : undefined }}
                >
                  <Image src={icon.url} alt={icon.label} width={32} height={32} unoptimized />
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="space-y-2">
              <Label htmlFor="category-icon-url">Ou informe a URL de um SVG</Label>
              <Input
                id="category-icon-url"
                value={iconUrl}
                onChange={(event) => setIconUrl(event.target.value)}
                placeholder="/icons/custom-mobility.svg"
              />
            </div>

            {uploads.data?.enabled ? (
              <div className="space-y-2">
                <Label htmlFor="category-icon-file">Enviar para o bucket</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="category-icon-file"
                    type="file"
                    accept="image/svg+xml,image/png,image/webp"
                    onChange={(event) => void handleUpload(event.target.files?.[0])}
                    className="max-w-56"
                  />
                  {uploading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Upload className="size-4" />
                  )}
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-xs">
                Configure as variáveis R2 na API para habilitar o upload de imagens.
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={() => void submit()} disabled={isSaving}>
            {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
