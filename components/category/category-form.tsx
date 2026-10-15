'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Check, ImageIcon, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCreateCategory, useUpdateCategory } from '@/hooks/use-queries'
import { CategoryIcon } from '@/components/shared/category-icon'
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
      toast.error('Selecione ou envie uma imagem para a categoria.')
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
  const galleryIcon = iconGallery.find((icon) => icon.url === iconUrl)
  const preview = { name: name.trim() || 'Categoria', colorHex, iconUrl }

  return (
    <PageShell
      title={title}
      description={pageDescription}
      backHref="/category"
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
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
              <div className="space-y-2">
                <Label htmlFor="category-name">Nome</Label>
                <Input
                  id="category-name"
                  maxLength={50}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Mobilidade sustentável"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category-active">Situação</Label>
                <Select
                  value={isActive ? 'true' : 'false'}
                  onValueChange={(value) => setIsActive(value === 'true')}
                >
                  <SelectTrigger id="category-active" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Ativo</SelectItem>
                    <SelectItem value="false">Inativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-description">Descrição</Label>
              <Textarea
                id="category-description"
                maxLength={400}
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Iniciativas de transporte ativo e eletrificação da frota do campus"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Imagem e cor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted/40 flex flex-wrap items-center gap-4 rounded-xl border p-4">
              <span
                className="flex size-20 shrink-0 items-center justify-center rounded-2xl shadow-sm"
                style={{ backgroundColor: colorHex }}
              >
                {iconUrl ? (
                  <Image
                    src={iconUrl}
                    alt="Imagem escolhida"
                    width={48}
                    height={48}
                    className="size-12 object-contain"
                    loading="eager"
                    unoptimized
                  />
                ) : (
                  <ImageIcon className="size-7 text-white/70" />
                )}
              </span>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium wrap-anywhere">
                    {galleryIcon
                      ? galleryIcon.label
                      : iconUrl
                        ? 'Imagem própria'
                        : 'Nenhuma imagem escolhida'}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    A imagem sempre aparece sobre a cor da categoria. Veja como ela fica nos
                    tamanhos usados nas listas, no mapa e nos cartões das atividades.
                  </p>
                </div>

                {iconUrl ? (
                  <div className="flex items-end gap-3">
                    <CategoryIcon category={preview} size={32} />
                    <CategoryIcon category={preview} size={24} />
                    <CategoryIcon category={preview} size={18} />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-color">Cor da categoria</Label>
              <div className="flex items-center gap-3">
                <Input
                  id="category-color"
                  type="color"
                  className="h-9 w-20 p-1"
                  value={colorHex}
                  onChange={(event) => setColorHex(event.target.value)}
                />
                <span className="text-muted-foreground font-mono text-sm">{colorHex}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-0.5">
                <Label>Galeria</Label>
                <p className="text-muted-foreground text-xs">
                  Clique em uma imagem para usá-la na categoria.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {iconGallery.map((icon) => {
                  const isActiveIcon = iconUrl === icon.url

                  return (
                    <button
                      key={icon.url}
                      type="button"
                      onClick={() => setIconUrl(icon.url)}
                      aria-pressed={isActiveIcon}
                      className={cn(
                        'relative flex flex-col items-center gap-2 rounded-xl border p-3 transition-all',
                        isActiveIcon
                          ? 'border-primary ring-primary/30 bg-primary/5 ring-2'
                          : 'hover:border-primary/40 hover:bg-accent/40',
                      )}
                    >
                      {isActiveIcon ? (
                        <span className="bg-primary text-primary-foreground absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full">
                          <Check className="size-3" />
                        </span>
                      ) : null}
                      <span
                        className="flex size-14 items-center justify-center rounded-xl shadow-sm"
                        style={{ backgroundColor: colorHex }}
                      >
                        <Image
                          src={icon.url}
                          alt={icon.label}
                          width={32}
                          height={32}
                          className="size-8 object-contain"
                          loading="eager"
                          unoptimized
                        />
                      </span>
                      <span className="text-center text-xs font-medium wrap-anywhere">
                        {icon.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="space-y-0.5">
                <Label>Imagem própria</Label>
                <p className="text-muted-foreground text-xs">
                  Prefere uma imagem sua? Envie um arquivo do computador em SVG, PNG ou WEBP. Ele
                  substitui a imagem escolhida na galeria.
                </p>
              </div>
              <ImageUploadField
                value={galleryIcon ? '' : iconUrl}
                onChange={setIconUrl}
                target="category-icon"
                label="Selecionar imagem"
              />
            </div>
          </CardContent>
        </Card>
      </form>
    </PageShell>
  )
}
