'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { CategoryCombobox } from '@/components/activity/category-combobox'
import { ProjectKit } from '@/components/activity/project-kit'
import { UserCombobox } from '@/components/activity/user-combobox'
import { MapLocationPicker, type PickedLocation } from '@/components/map/map-location-picker'
import { DatePicker } from '@/components/shared/date-picker'
import { PageShell } from '@/components/shared/page-header'
import {
  useCategories,
  useCreateActivity,
  useUniversity,
  useUpdateActivity,
  useUpdateActivityLocation,
  useUsers,
} from '@/hooks/use-queries'
import { submitWithToast } from '@/lib/feedback'
import { useSessionUser } from '@/hooks/use-api'
import { isAdministrator, managedActivityKind } from '@/lib/permissions'
import type { Activity } from '@/lib/types'

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.includes('.')
  } catch {
    return false
  }
}

const schema = z
  .object({
    title: z
      .string()
      .min(3, 'Informe um título com ao menos 3 caracteres')
      .max(50, 'O título aceita até 50 caracteres'),
    summary: z.string().max(400, 'O resumo aceita até 400 caracteres').optional(),
    description: z.string().max(400, 'A descrição aceita até 400 caracteres').optional(),
    kind: z.enum(['PROJECT', 'ACTION']),
    status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED']),
    externalUrl: z.string().trim().max(500, 'O link aceita até 500 caracteres'),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    isPublic: z.boolean(),
  })
  .superRefine((values, context) => {
    if (values.kind !== 'PROJECT') return

    if (!values.externalUrl) {
      context.addIssue({
        code: 'custom',
        path: ['externalUrl'],
        message: 'Informe o link do projeto',
      })
      return
    }

    if (!isHttpUrl(values.externalUrl)) {
      context.addIssue({
        code: 'custom',
        path: ['externalUrl'],
        message: 'Informe um link válido começando com http:// ou https://',
      })
    }
  })

type FormValues = z.infer<typeof schema>

const FORM_ID = 'activity-form'

function toDateInput(value: string | null | undefined): string {
  if (!value) return ''
  return value.slice(0, 10)
}

export function ActivityForm({
  activity,
  title,
  description,
}: {
  activity?: Activity
  title: string
  description?: string
}) {
  const router = useRouter()
  const isEditing = Boolean(activity)
  const { user } = useSessionUser()
  const administrator = isAdministrator(user?.role)
  const allowedKind = managedActivityKind(user?.role)

  const university = useUniversity()
  const categories = useCategories('all')
  const users = useUsers({ perPage: 100 }, administrator)
  const createActivity = useCreateActivity()
  const updateActivity = useUpdateActivity()
  const updateLocation = useUpdateActivityLocation()

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    activity?.categories.map((category) => category.id) ?? [],
  )
  const [selectedResponsibles, setSelectedResponsibles] = useState<string[]>(
    activity?.responsibles?.map((user) => user.id) ?? [],
  )
  const [location, setLocation] = useState<PickedLocation | null>(
    activity?.mapX !== null && activity?.mapX !== undefined && activity?.mapY !== null
      ? {
          mapX: activity.mapX,
          mapY: activity.mapY as number,
          locationLabel: activity.locationLabel,
        }
      : null,
  )

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitted },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: activity?.title ?? '',
      summary: activity?.summary ?? '',
      description: activity?.description ?? '',
      kind: activity?.kind ?? allowedKind ?? 'PROJECT',
      status: activity?.status ?? 'ACTIVE',
      externalUrl: activity?.externalUrl ?? '',
      startDate: toDateInput(activity?.startDate),
      endDate: toDateInput(activity?.endDate),
      isPublic: activity?.isPublic ?? true,
    },
  })

  useEffect(() => {
    if (allowedKind) setValue('kind', allowedKind)
  }, [allowedKind, setValue])

  const sdgCategoriesCount = useMemo(
    () => (categories.data?.data ?? []).filter((category) => category.isSystem).length,
    [categories.data],
  )
  const customCategoriesCount = useMemo(
    () => (categories.data?.data ?? []).filter((category) => !category.isSystem).length,
    [categories.data],
  )

  const onSubmit = handleSubmit(async (values) => {
    if (selectedCategories.length === 0) {
      toast.error('Selecione ao menos uma categoria (ODS ou categoria própria).')
      return
    }

    const payload = {
      title: values.title,
      summary: values.summary?.trim() ? values.summary : null,
      description: values.description?.trim() ? values.description : null,
      kind: values.kind,
      status: values.status,
      externalUrl: values.kind === 'PROJECT' ? values.externalUrl : null,
      startDate: values.startDate ? new Date(values.startDate).toISOString() : null,
      endDate: values.endDate ? new Date(values.endDate).toISOString() : null,
      isPublic: values.isPublic,
      mapX: location?.mapX ?? null,
      mapY: location?.mapY ?? null,
      locationLabel: location?.locationLabel ?? null,
      categoryIds: selectedCategories,
      ...(administrator ? { responsibleIds: selectedResponsibles } : {}),
    }

    const result = await submitWithToast(
      () =>
        activity
          ? updateActivity.mutateAsync({ id: activity.id, body: payload })
          : createActivity.mutateAsync(payload),
      {
        loading: isEditing ? 'Salvando a atividade...' : 'Cadastrando a atividade...',
        success: isEditing ? 'Atividade atualizada.' : 'Atividade cadastrada.',
      },
    )

    if (!result.ok) return

    router.push('/activity')
  })

  const removeLocation = async () => {
    if (activity) {
      const result = await submitWithToast(
        () =>
          updateLocation.mutateAsync({
            id: activity.id,
            body: { mapX: null, mapY: null, locationLabel: null },
          }),
        { loading: 'Removendo marcação do mapa...', success: 'Marcação removida e salva.' },
      )
      if (!result.ok) return false
    }
    setLocation(null)
    return true
  }

  const isSaving = createActivity.isPending || updateActivity.isPending || updateLocation.isPending

  return (
    <PageShell
      title={title}
      description={description}
      backHref="/activity"
      actions={
        <Button type="submit" form={FORM_ID} disabled={isSaving}>
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
          {isEditing ? 'Modificar atividade' : 'Adicionar atividade'}
        </Button>
      }
    >
      <form id={FORM_ID} onSubmit={onSubmit} className="space-y-4" noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Identificação</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                maxLength={50}
                placeholder="Captação de água da chuva no Bloco A"
                aria-invalid={Boolean(errors.title)}
                {...register('title')}
              />
              {errors.title ? (
                <p className="text-destructive text-sm">{errors.title.message}</p>
              ) : null}
            </div>

            <div className="grid gap-5 sm:grid-cols-3 md:col-span-2">
              <div className="space-y-2">
                <Label htmlFor="kind">Tipo</Label>
                <Select
                  value={watch('kind')}
                  disabled={Boolean(allowedKind)}
                  onValueChange={(value) =>
                    setValue('kind', value as FormValues['kind'], { shouldValidate: isSubmitted })
                  }
                >
                  <SelectTrigger id="kind" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PROJECT">Projeto</SelectItem>
                    <SelectItem value="ACTION">Ação</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={watch('status')}
                  onValueChange={(value) => setValue('status', value as FormValues['status'])}
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Rascunho</SelectItem>
                    <SelectItem value="ACTIVE">Em andamento</SelectItem>
                    <SelectItem value="PAUSED">Pausado</SelectItem>
                    <SelectItem value="COMPLETED">Concluído</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="isPublic">Exibir no mapa público</Label>
                <Select
                  value={watch('isPublic') ? 'true' : 'false'}
                  onValueChange={(value) => setValue('isPublic', value === 'true')}
                >
                  <SelectTrigger id="isPublic" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Sim</SelectItem>
                    <SelectItem value="false">Não</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {watch('kind') === 'PROJECT' ? (
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="externalUrl">Link do projeto</Label>
                <Input
                  id="externalUrl"
                  type="url"
                  inputMode="url"
                  maxLength={500}
                  placeholder="https://site-do-projeto.edu.br"
                  aria-invalid={Boolean(errors.externalUrl)}
                  {...register('externalUrl')}
                />
                {errors.externalUrl ? (
                  <p className="text-destructive text-sm">{errors.externalUrl.message}</p>
                ) : (
                  <p className="text-muted-foreground text-xs">
                    Página onde o projeto é apresentado. O botão &quot;Ver informações gerais&quot;
                    abre este link em uma nova aba.
                  </p>
                )}
              </div>
            ) : null}

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="summary">Resumo</Label>
              <Input
                id="summary"
                maxLength={400}
                placeholder="Reaproveitamento da água da chuva captada pelo telhado"
                {...register('summary')}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                rows={5}
                maxLength={400}
                placeholder="Contexto da atividade, equipe envolvida, como é executada..."
                {...register('description')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate">Início</Label>
              <DatePicker
                id="startDate"
                value={watch('startDate') ?? ''}
                onChange={(value) => setValue('startDate', value)}
                placeholder="Sem data de início"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">Encerramento</Label>
              <DatePicker
                id="endDate"
                value={watch('endDate') ?? ''}
                onChange={(value) => setValue('endDate', value)}
                placeholder="Sem data de encerramento"
              />
            </div>
          </CardContent>
        </Card>

        {administrator ? (
          <Card>
            <CardHeader>
              <CardTitle>Responsáveis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Label htmlFor="responsibles">Equipe responsável pela atividade</Label>
              <UserCombobox
                users={users.data?.data ?? []}
                selected={selectedResponsibles}
                onChange={setSelectedResponsibles}
                isLoading={users.isLoading}
              />
              <p className="text-muted-foreground text-xs">
                Selecione quantas pessoas quiser; as escolhidas aparecem abaixo do campo.
              </p>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Categorias</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="categories">Categorias da atividade</Label>
            <CategoryCombobox
              categories={categories.data?.data ?? []}
              selected={selectedCategories}
              onChange={setSelectedCategories}
              isLoading={categories.isLoading}
            />
            <p className="text-muted-foreground text-xs">
              {customCategoriesCount > 0
                ? `${sdgCategoriesCount} ODS + ${customCategoriesCount} categoria(s) da universidade disponíveis.`
                : administrator
                  ? `${sdgCategoriesCount} ODS disponíveis. Cadastre categorias próprias na tela Categorias para vê-las aqui.`
                  : `${sdgCategoriesCount} ODS disponíveis.`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Local no campus</CardTitle>
          </CardHeader>
          <CardContent>
            <MapLocationPicker
              imageUrl={university.data?.mapImageUrl}
              value={location}
              onChange={setLocation}
              onRemove={removeLocation}
              disabled={isSaving}
            />
          </CardContent>
        </Card>

        {watch('kind') === 'PROJECT' ? (
          <ProjectKit
            title={watch('title')}
            slug={activity?.slug}
            location={location}
            color={
              (categories.data?.data ?? []).find(
                (category) => category.id === selectedCategories[0],
              )?.colorHex ?? '#0f766e'
            }
            mapImageUrl={university.data?.mapImageUrl}
          />
        ) : null}
      </form>
    </PageShell>
  )
}
