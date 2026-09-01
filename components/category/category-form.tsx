'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useCreateCategory, useUpdateCategory } from '@/hooks/use-queries'
import { ImageUploadField } from '@/components/shared/image-upload-field'
import { PageShell } from '@/components/shared/page-header'
import { submitWithToast } from '@/lib/feedback'
import { iconGallery } from '@/lib/icon-gallery'
import type { Category } from '@/lib/types'
import { cn } from '@/lib/utils'

export function CategoryForm({
  category,
  title,
  description: pageDescription,
}: {
  category?: Category
  title: string
  description?: string
}) {
  const router = useRouter()
  const isEditing = Boolean(category)

  const [name, setName] = useState(category?.name ?? '')
  const [description, setDescription] = useState(category?.description ?? '')
  const [colorHex, setColorHex] = useState(category?.colorHex ?? '#0f766e')
  const [iconUrl, setIconUrl] = useState(category?.iconUrl ?? iconGallery[0]?.url ?? '')
  const [isActive, setIsActive] = useState(category?.isActive ?? true)

  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()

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
      isActive,
    }

    const result = await submitWithToast(
      () =>
        category
          ? updateCategory.mutateAsync({ id: category.id, body })
          : createCategory.mutateAsync(body),
      {
        loading: isEditing ? 'Salvando a categoria...' : 'Cadastrando a categoria...',
        success: isEditing ? 'Categoria atualizada.' : 'Categoria cadastrada.',
      },
    )

    if (!result.ok) return

    router.push('/category')
  }

  const isSaving = createCategory.isPending || updateCategory.isPending

  return (
    <PageShell
      title={title}
      description={pageDescription}
      actions={
        <Button type="submit" form="category-form" disabled={isSaving}>
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
          {isEditing ? 'Modificar categoria' : 'Adicionar categoria'}
        </Button>
      }
    >
      <form
        id="category-form"
        onSubmit={(event) => void submit(event)}
        className="space-y-6"
        noValidate
      >
        <Card>
          <CardHeader>
            <CardTitle>Dados da categoria</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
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

            <div className="flex items-center justify-between rounded-lg border px-3 py-2">
              <div>
                <Label htmlFor="category-active">Categoria ativa</Label>
                <p className="text-muted-foreground text-xs">
                  Categorias inativas não aparecem para vincular a novas atividades.
                </p>
              </div>
              <Switch id="category-active" checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Imagem vetorial</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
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
                  style={{ backgroundColor: colorHex }}
                >
                  <Image src={icon.url} alt={icon.label} width={32} height={32} unoptimized />
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <Label>Imagem própria</Label>
              <ImageUploadField
                value={iconUrl}
                onChange={setIconUrl}
                target="category-icon"
                label="Selecionar imagem"
                hint="Escolha um arquivo do computador (SVG, PNG ou WEBP) ou use um dos ícones acima."
              />
            </div>
          </CardContent>
        </Card>
      </form>
    </PageShell>
  )
}
