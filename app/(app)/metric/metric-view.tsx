'use client'

import { useState } from 'react'
import { Gauge, Loader2, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import {
  useCreateMetricTemplate,
  useDeleteMetricTemplate,
  useMetricTemplates,
  useRestoreMetricTemplates,
} from '@/hooks/use-queries'
import { ApiError } from '@/lib/api-client'
import { aggregationLabels, chartTypeLabels, formatNumber, valueTypeLabels } from '@/lib/format'

function TemplateDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [unit, setUnit] = useState('')
  const [valueType, setValueType] = useState('NUMBER')
  const [aggregation, setAggregation] = useState('SUM')
  const [chartType, setChartType] = useState('LINE')
  const [colorHex, setColorHex] = useState('#0f766e')

  const createTemplate = useCreateMetricTemplate()

  const submit = async () => {
    if (name.trim().length < 2) {
      toast.error('Informe o nome do tipo de medição.')
      return
    }

    try {
      await createTemplate.mutateAsync({
        name: name.trim(),
        description: description.trim() ? description.trim() : null,
        unit: unit.trim() ? unit.trim() : null,
        valueType,
        aggregation,
        chartType,
        colorHex,
      })

      toast.success('Tipo de medição criado.')
      setOpen(false)
      setName('')
      setDescription('')
      setUnit('')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível salvar.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" />
          Novo tipo de medição
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Novo tipo de medição</DialogTitle>
          <DialogDescription>
            Os tipos de medição formam o catálogo da universidade e são reaproveitados ao configurar
            cada atividade.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="template-name">Nome</Label>
            <Input
              id="template-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Volume de chuva"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="template-description">Descrição</Label>
            <Textarea
              id="template-description"
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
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
            <Label>Tipo do valor</Label>
            <Select value={valueType} onValueChange={setValueType}>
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

          <div className="space-y-2">
            <Label>Agregação</Label>
            <Select value={aggregation} onValueChange={setAggregation}>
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

          <div className="space-y-2">
            <Label>Gráfico sugerido</Label>
            <Select value={chartType} onValueChange={setChartType}>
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
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={() => void submit()} disabled={createTemplate.isPending}>
            {createTemplate.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function MetricView() {
  const templates = useMetricTemplates()
  const deleteTemplate = useDeleteMetricTemplate()
  const restore = useRestoreMetricTemplates()

  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Remover o tipo de medição "${name}"?`)) return

    try {
      await deleteTemplate.mutateAsync(id)
      toast.success('Tipo de medição removido.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível remover.')
    }
  }

  const restoreDefaults = async () => {
    try {
      const result = await restore.mutateAsync()
      toast.success(`${result.created} tipo(s) padrão recriado(s).`)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível restaurar.')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tipos de medição"
        description="Catálogo de grandezas que as atividades desta universidade podem receber: chuva, energia, vento, resíduos e o que mais for necessário."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void restoreDefaults()}
              disabled={restore.isPending}
            >
              <RotateCcw className="size-4" />
              Restaurar padrões
            </Button>
            <TemplateDialog />
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Catálogo</CardTitle>
          <CardDescription>
            A chave usada pela API de ingestão é gerada a partir do nome do tipo de medição
          </CardDescription>
        </CardHeader>
        <CardContent>
          {templates.isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : templates.data && templates.data.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Chave</TableHead>
                  <TableHead>Unidade</TableHead>
                  <TableHead>Tipo do valor</TableHead>
                  <TableHead>Agregação</TableHead>
                  <TableHead>Gráfico</TableHead>
                  <TableHead className="text-right">Em uso</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.data.data.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell>
                      <span className="flex items-center gap-2">
                        <span
                          className="size-3 rounded-full"
                          style={{ backgroundColor: template.colorHex }}
                        />
                        <span className="font-medium">{template.name}</span>
                      </span>
                      {template.description ? (
                        <p className="text-muted-foreground max-w-sm truncate text-xs">
                          {template.description}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {template.slug}
                      </Badge>
                    </TableCell>
                    <TableCell>{template.unit ?? '-'}</TableCell>
                    <TableCell>{valueTypeLabels[template.valueType]}</TableCell>
                    <TableCell>{aggregationLabels[template.aggregation]}</TableCell>
                    <TableCell>{chartTypeLabels[template.chartType]}</TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatNumber(template._count?.metrics ?? 0)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => void remove(template.id, template.name)}
                        aria-label="Remover tipo de medição"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Gauge}
              title="Nenhum tipo de medição"
              description="Restaure os padrões do sistema ou cadastre os tipos usados pela sua universidade."
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
