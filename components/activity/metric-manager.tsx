'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState } from '@/components/shared/empty-state'
import {
  useAddActivityMetric,
  useDeleteActivityMetric,
  useMetricTemplates,
} from '@/hooks/use-queries'
import { ApiError } from '@/lib/api-client'
import { aggregationLabels, chartTypeLabels, formatNumber, valueTypeLabels } from '@/lib/format'
import type { ActivityMetric } from '@/lib/types'
import { Gauge } from 'lucide-react'

export function MetricManager({
  activityId,
  metrics,
}: {
  activityId: string
  metrics: ActivityMetric[]
}) {
  const [templateId, setTemplateId] = useState('')
  const templates = useMetricTemplates()
  const addMetric = useAddActivityMetric()
  const deleteMetric = useDeleteActivityMetric()

  const add = async () => {
    const template = (templates.data?.data ?? []).find((item) => item.id === templateId)
    if (!template) return

    try {
      await addMetric.mutateAsync({
        activityId,
        body: {
          templateId: template.id,
          label: template.name,
          unit: template.unit,
          valueType: template.valueType,
          aggregation: template.aggregation,
          chartType: template.chartType,
          colorHex: template.colorHex,
        },
      })
      setTemplateId('')
      toast.success('Medição adicionada à atividade.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível adicionar.')
    }
  }

  const remove = async (metric: ActivityMetric) => {
    if (
      !window.confirm(
        `Remover a medição "${metric.label}"? Os ${metric._count?.records ?? 0} registros dela serão apagados.`,
      )
    ) {
      return
    }

    try {
      await deleteMetric.mutateAsync(metric.id)
      toast.success('Medição removida.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível remover.')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Medições configuradas</CardTitle>
        <CardDescription>
          Cada medição define a chave usada pelos dispositivos IoT ao enviar registros para esta
          atividade.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-64 flex-1 space-y-2">
            <Label htmlFor="add-metric">Adicionar tipo de medição</Label>
            <Select value={templateId} onValueChange={setTemplateId}>
              <SelectTrigger id="add-metric">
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
          <Button onClick={() => void add()} disabled={!templateId || addMetric.isPending}>
            <Plus className="size-4" />
            Adicionar
          </Button>
        </div>

        {metrics.length === 0 ? (
          <EmptyState
            icon={Gauge}
            title="Nenhuma medição configurada"
            description="Sem medições a atividade não recebe registros nem gera gráficos."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Medição</TableHead>
                <TableHead>Chave (API)</TableHead>
                <TableHead>Unidade</TableHead>
                <TableHead>Tipo do valor</TableHead>
                <TableHead>Agregação</TableHead>
                <TableHead>Gráfico</TableHead>
                <TableHead className="text-right">Registros</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics.map((metric) => (
                <TableRow key={metric.id}>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <span
                        className="size-3 rounded-full"
                        style={{ backgroundColor: metric.colorHex }}
                      />
                      <span className="font-medium">{metric.label}</span>
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[11px]">
                      {metric.key}
                    </Badge>
                  </TableCell>
                  <TableCell>{metric.unit ?? '-'}</TableCell>
                  <TableCell>{valueTypeLabels[metric.valueType]}</TableCell>
                  <TableCell>{aggregationLabels[metric.aggregation]}</TableCell>
                  <TableCell>{chartTypeLabels[metric.chartType]}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatNumber(metric._count?.records ?? 0)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => void remove(metric)}
                      aria-label="Remover medição"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
