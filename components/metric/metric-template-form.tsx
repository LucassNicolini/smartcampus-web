'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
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
import { useCreateMetricTemplate, useUpdateMetricTemplate } from '@/hooks/use-queries'
import { PageShell } from '@/components/shared/page-header'
import { submitWithToast } from '@/lib/feedback'
import { aggregationLabels, chartTypeLabels, valueTypeLabels } from '@/lib/format'
import type { MetricTemplate } from '@/lib/types'

export function MetricTemplateForm({
  template,
  title,
  description: pageDescription,
}: {
  template?: MetricTemplate
  title: string
  description?: string
}) {
  const router = useRouter()
  const isEditing = Boolean(template)

  const [name, setName] = useState(template?.name ?? '')
  const [description, setDescription] = useState(template?.description ?? '')
  const [unit, setUnit] = useState(template?.unit ?? '')
  const [valueType, setValueType] = useState<string>(template?.valueType ?? 'NUMBER')
  const [aggregation, setAggregation] = useState<string>(template?.aggregation ?? 'SUM')
  const [chartType, setChartType] = useState<string>(template?.chartType ?? 'LINE')
  const [colorHex, setColorHex] = useState(template?.colorHex ?? '#0f766e')

  const createTemplate = useCreateMetricTemplate()
  const updateTemplate = useUpdateMetricTemplate()

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (name.trim().length < 2) {
      toast.error('Informe o nome do tipo de medição.')
      return
    }

    const body = {
      name: name.trim(),
      description: description.trim() ? description.trim() : null,
      unit: unit.trim() ? unit.trim() : null,
      valueType,
      aggregation,
      chartType,
      colorHex,
    }

    const result = await submitWithToast(
      () =>
        template
          ? updateTemplate.mutateAsync({ id: template.id, body })
          : createTemplate.mutateAsync(body),
      {
        loading: isEditing ? 'Salvando o tipo de medição...' : 'Cadastrando o tipo de medição...',
        success: isEditing ? 'Tipo de medição atualizado.' : 'Tipo de medição cadastrado.',
      },
    )

    if (!result.ok) return

    router.push('/metric')
  }

  const isSaving = createTemplate.isPending || updateTemplate.isPending

  return (
    <PageShell
      title={title}
      description={pageDescription}
      actions={
        <Button type="submit" form="metric-template-form" disabled={isSaving}>
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
          {isEditing ? 'Modificar tipo de medição' : 'Adicionar tipo de medição'}
        </Button>
      }
    >
      <form
        id="metric-template-form"
        onSubmit={(event) => void submit(event)}
        className="space-y-6"
        noValidate
      >
        <Card>
          <CardHeader>
            <CardTitle>Dados do tipo de medição</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="template-name">Nome</Label>
              <Input
                id="template-name"
                maxLength={50}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Volume de chuva"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="template-description">Descrição</Label>
              <Textarea
                id="template-description"
                maxLength={400}
                rows={2}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Volume captado pelo telhado do bloco, em milímetros"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="template-unit">Unidade</Label>
              <Input
                id="template-unit"
                value={unit}
                onChange={(event) => setUnit(event.target.value)}
                placeholder="mm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="template-color">Cor</Label>
              <Input
                id="template-color"
                type="color"
                className="h-9 w-20 p-1"
                value={colorHex}
                onChange={(event) => setColorHex(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="template-value-type">Tipo do valor</Label>
              <Select value={valueType} onValueChange={setValueType}>
                <SelectTrigger id="template-value-type">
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

            <div className="space-y-2">
              <Label htmlFor="template-aggregation">Agregação</Label>
              <Select value={aggregation} onValueChange={setAggregation}>
                <SelectTrigger id="template-aggregation">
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

            <div className="space-y-2">
              <Label htmlFor="template-chart">Gráfico sugerido</Label>
              <Select value={chartType} onValueChange={setChartType}>
                <SelectTrigger id="template-chart">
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
          </CardContent>
        </Card>
      </form>
    </PageShell>
  )
}
