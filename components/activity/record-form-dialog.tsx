'use client'

import { useState } from 'react'
import { Loader2, Plus } from 'lucide-react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCreateRecord } from '@/hooks/use-queries'
import { ApiError } from '@/lib/api-client'
import type { ActivityMetric } from '@/lib/types'

export function RecordFormDialog({
  activityId,
  metrics,
}: {
  activityId: string
  metrics: ActivityMetric[]
}) {
  const [open, setOpen] = useState(false)
  const [metricId, setMetricId] = useState(metrics[0]?.id ?? '')
  const [value, setValue] = useState('')
  const [recordedAt, setRecordedAt] = useState('')
  const [note, setNote] = useState('')

  const createRecord = useCreateRecord()
  const metric = metrics.find((item) => item.id === metricId)

  const submit = async () => {
    if (!metric) {
      toast.error('Selecione a medição.')
      return
    }

    if (value === '') {
      toast.error('Informe o valor do registro.')
      return
    }

    const parsedValue =
      metric.valueType === 'BOOLEAN'
        ? value === 'true'
        : metric.valueType === 'TEXT'
          ? value
          : Number(value)

    if (typeof parsedValue === 'number' && Number.isNaN(parsedValue)) {
      toast.error('O valor informado não é numérico.')
      return
    }

    try {
      await createRecord.mutateAsync({
        activityId,
        metricId: metric.id,
        value: parsedValue,
        recordedAt: recordedAt ? new Date(recordedAt).toISOString() : undefined,
        note: note.trim() ? note.trim() : null,
      })

      toast.success('Registro adicionado. Os dashboards já foram atualizados.')
      setValue('')
      setNote('')
      setRecordedAt('')
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível salvar o registro.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={metrics.length === 0}>
          <Plus className="size-4" />
          Novo registro
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adicionar registro</DialogTitle>
          <DialogDescription>
            O valor é gravado na medição escolhida e publicado em tempo real nos dashboards.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="metric">Medição</Label>
            <Select value={metricId} onValueChange={setMetricId}>
              <SelectTrigger id="metric">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {metrics.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.label}
                    {item.unit ? ` (${item.unit})` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="value">Valor {metric?.unit ? `(${metric.unit})` : ''}</Label>
            {metric?.valueType === 'BOOLEAN' ? (
              <Select value={value} onValueChange={setValue}>
                <SelectTrigger id="value">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Sim</SelectItem>
                  <SelectItem value="false">Não</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <Input
                id="value"
                type={metric?.valueType === 'TEXT' ? 'text' : 'number'}
                step={metric?.valueType === 'INTEGER' ? '1' : 'any'}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder={metric?.valueType === 'TEXT' ? 'Descrição' : '0'}
              />
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="recordedAt">Data e hora da medição</Label>
            <Input
              id="recordedAt"
              type="datetime-local"
              value={recordedAt}
              onChange={(event) => setRecordedAt(event.target.value)}
            />
            <p className="text-muted-foreground text-xs">
              Deixe em branco para usar a data e hora atuais.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Observação</Label>
            <Textarea
              id="note"
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Coleta realizada com a turma de Engenharia Ambiental"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={() => void submit()} disabled={createRecord.isPending}>
            {createRecord.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Salvar registro
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
