'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Loader2, Plus, Trash2 } from 'lucide-react'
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
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { CategoryCombobox } from '@/components/activity/category-combobox'
import { UserCombobox } from '@/components/activity/user-combobox'
import { MapLocationPicker, type PickedLocation } from '@/components/map/map-location-picker'
import { DatePicker } from '@/components/shared/date-picker'
import { PageShell } from '@/components/shared/page-header'
import {
  useCategories,
  useCreateActivity,
  useMetricTemplates,
  useUniversity,
  useUpdateActivity,
  useUsers,
  type ActivityMetricInput,
} from '@/hooks/use-queries'
import { submitWithToast } from '@/lib/feedback'
import { aggregationLabels, chartTypeLabels, valueTypeLabels } from '@/lib/format'
import type { Activity } from '@/lib/types'

const schema = z.object({
  title: z
    .string()
    .min(3, 'Informe um título com ao menos 3 caracteres')
    .max(50, 'O título aceita até 50 caracteres'),
  summary: z.string().max(400, 'O resumo aceita até 400 caracteres').optional(),
  description: z.string().max(400, 'A descrição aceita até 400 caracteres').optional(),
  kind: z.enum(['PROJECT', 'ACTION']),
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED']),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isPublic: z.boolean(),
})

type FormValues = z.infer<typeof schema>

const emptyMetric: ActivityMetricInput = {
  label: '',
  unit: '',
  valueType: 'NUMBER',
  aggregation: 'SUM',
  chartType: 'LINE',
  colorHex: '#0f766e',
}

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

  const university = useUniversity()
  const categories = useCategories('all')
  const templates = useMetricTemplates()
  const users = useUsers({ perPage: 100 })
  const createActivity = useCreateActivity()
  const updateActivity = useUpdateActivity()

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
  const [metrics, setMetrics] = useState<ActivityMetricInput[]>([])
  const [templateToAdd, setTemplateToAdd] = useState<string>('')

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: activity?.title ?? '',
      summary: activity?.summary ?? '',
      description: activity?.description ?? '',
      kind: activity?.kind ?? 'PROJECT',
      status: activity?.status ?? 'ACTIVE',
      startDate: toDateInput(activity?.startDate),
      endDate: toDateInput(activity?.endDate),
      isPublic: activity?.isPublic ?? true,
    },
  })

  const sdgCategoriesCount = useMemo(
    () => (categories.data?.data ?? []).filter((category) => category.isSystem).length,
    [categories.data],
  )
  const customCategoriesCount = useMemo(
    () => (categories.data?.data ?? []).filter((category) => !category.isSystem).length,
    [categories.data],
  )

  const addTemplateMetric = () => {
    const template = (templates.data?.data ?? []).find((item) => item.id === templateToAdd)
    if (!template) return

    setMetrics((current) => [
      ...current,
      {
        templateId: template.id,
        label: template.name,
        unit: template.unit,
        valueType: template.valueType,
        aggregation: template.aggregation,
        chartType: template.chartType,
        colorHex: template.colorHex,
      },
    ])
    setTemplateToAdd('')
  }

  const updateMetric = (index: number, patch: Partial<ActivityMetricInput>) => {
    setMetrics((current) =>
      current.map((metric, position) => (position === index ? { ...metric, ...patch } : metric)),
    )
  }

  const onSubmit = handleSubmit(async (values) => {
    if (selectedCategories.length === 0) {
      toast.error('Selecione ao menos uma categoria (ODS ou categoria própria).')
      return
    }

    if (!isEditing && metrics.some((metric) => !metric.label.trim())) {
      toast.error('Todas as medições precisam de um nome.')
      return
    }

    const payload = {
      title: values.title,
      summary: values.summary?.trim() ? values.summary : null,
      description: values.description?.trim() ? values.description : null,
      kind: values.kind,
      status: values.status,
      startDate: values.startDate ? new Date(values.startDate).toISOString() : null,
      endDate: values.endDate ? new Date(values.endDate).toISOString() : null,
      isPublic: values.isPublic,
      mapX: location?.mapX ?? null,
      mapY: location?.mapY ?? null,
      locationLabel: location?.locationLabel ?? null,
      categoryIds: selectedCategories,
      responsibleIds: selectedResponsibles,
    }

    const result = await submitWithToast(
      () =>
        activity
          ? updateActivity.mutateAsync({ id: activity.id, body: payload })
          : createActivity.mutateAsync({
              ...payload,
              metrics: metrics.map((metric, index) => ({ ...metric, position: index })),
            }),
      {
        loading: isEditing ? 'Salvando a atividade...' : 'Cadastrando a atividade...',
        success: isEditing ? 'Atividade atualizada.' : 'Atividade cadastrada.',
      },
    )

    if (!result.ok) return

    router.push('/activity')
  })

  const isSaving = createActivity.isPending || updateActivity.isPending

  return (
    <PageShell
      title={title}
      description={description}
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

            <div className="space-y-2">
              <Label htmlFor="kind">Tipo</Label>
              <Select
                value={watch('kind')}
                onValueChange={(value) => setValue('kind', value as FormValues['kind'])}
              >
                <SelectTrigger id="kind">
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
                <SelectTrigger id="status">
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

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="summary">Resumo</Label>
              <Input
                id="summary"
                maxLength={400}
                placeholder="Sensor IoT que mede o volume de chuva captado pelo telhado"
                {...register('summary')}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                rows={5}
                maxLength={400}
                placeholder="Contexto do projeto, equipe envolvida, metodologia de coleta..."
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

            <div className="flex items-center justify-between rounded-lg border px-3 py-2 md:col-span-2">
              <div>
                <Label htmlFor="isPublic">Exibir no mapa público</Label>
                <p className="text-muted-foreground text-xs">
                  Somente atividades públicas aparecem para visitantes.
                </p>
              </div>
              <Switch
                id="isPublic"
                checked={watch('isPublic')}
                onCheckedChange={(checked) => setValue('isPublic', checked)}
              />
            </div>
          </CardContent>
        </Card>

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
                : `${sdgCategoriesCount} ODS disponíveis. Cadastre categorias próprias na tela Categorias para vê-las aqui.`}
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
            />
          </CardContent>
        </Card>

        {isEditing ? null : (
          <Card>
            <CardHeader>
              <CardTitle>Medições da atividade</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-60 flex-1 space-y-2">
                  <Label htmlFor="template">Usar um tipo de medição já cadastrado</Label>
                  <Select value={templateToAdd} onValueChange={setTemplateToAdd}>
                    <SelectTrigger id="template">
                      <SelectValue placeholder="Selecione um tipo de medição" />
                    </SelectTrigger>
                    <SelectContent>
                      {(templates.data?.data ?? []).map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                          {template.unit ? ` (${template.unit})` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={addTemplateMetric}
                  disabled={!templateToAdd}
                >
                  <Plus className="size-4" />
                  Adicionar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setMetrics((current) => [...current, { ...emptyMetric }])}
                >
                  Medição personalizada
                </Button>
              </div>

              {metrics.length === 0 ? (
                <p className="text-muted-foreground rounded-lg border border-dashed px-4 py-6 text-center text-sm">
                  Nenhuma medição adicionada. Sem medições a atividade não recebe registros.
                </p>
              ) : (
                <div className="space-y-3">
                  {metrics.map((metric, index) => (
                    <div key={index} className="grid gap-3 rounded-lg border p-3 lg:grid-cols-12">
                      <div className="space-y-1.5 lg:col-span-3">
                        <Label>Nome</Label>
                        <Input
                          maxLength={50}
                          value={metric.label}
                          onChange={(event) => updateMetric(index, { label: event.target.value })}
                          placeholder="Volume de chuva"
                        />
                      </div>
                      <div className="space-y-1.5 lg:col-span-1">
                        <Label>Unidade</Label>
                        <Input
                          value={metric.unit ?? ''}
                          onChange={(event) => updateMetric(index, { unit: event.target.value })}
                          placeholder="mm"
                        />
                      </div>
                      <div className="space-y-1.5 lg:col-span-2">
                        <Label>Tipo do valor</Label>
                        <Select
                          value={metric.valueType}
                          onValueChange={(value) => updateMetric(index, { valueType: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(valueTypeLabels).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5 lg:col-span-2">
                        <Label>Agregação</Label>
                        <Select
                          value={metric.aggregation}
                          onValueChange={(value) => updateMetric(index, { aggregation: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(aggregationLabels).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5 lg:col-span-2">
                        <Label>Gráfico</Label>
                        <Select
                          value={metric.chartType}
                          onValueChange={(value) => updateMetric(index, { chartType: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(chartTypeLabels).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-end justify-between gap-2 lg:col-span-2">
                        <div className="space-y-1.5">
                          <Label>Meta</Label>
                          <Input
                            type="number"
                            step="any"
                            value={metric.targetValue ?? ''}
                            onChange={(event) =>
                              updateMetric(index, {
                                targetValue: event.target.value ? Number(event.target.value) : null,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Cor</Label>
                          <Input
                            type="color"
                            className="h-9 w-14 p-1"
                            value={metric.colorHex}
                            onChange={(event) =>
                              updateMetric(index, { colorHex: event.target.value })
                            }
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setMetrics((current) =>
                              current.filter((_, position) => position !== index),
                            )
                          }
                          aria-label="Remover medição"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </form>
    </PageShell>
  )
}
