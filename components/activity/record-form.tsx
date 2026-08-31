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
import { useCreateRecord } from '@/hooks/use-queries'
import { PageShell } from '@/components/shared/page-header'
import { submitWithToast } from '@/lib/feedback'
import type { ActivityMetric } from '@/lib/types'

export function RecordForm({
  activityId,
  activitySlug,
  metrics,
  title,
  description,
}: {
  activityId: string
  activitySlug: string
  metrics: ActivityMetric[]
  title: string
  description?: string
}) {
  const router = useRouter()
  const [metricId, setMetricId] = useState(metrics[0]?.id ?? '')
  const [value, setValue] = useState('')
  const [recordedAt, setRecordedAt] = useState('')
  const [note, setNote] = useState('')

  const createRecord = useCreateRecord()
  const metric = metrics.find((item) => item.id === metricId)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()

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

    const result = await submitWithToast(
      () =>
        createRecord.mutateAsync({
          activityId,
          metricId: metric.id,
          value: parsedValue,
          recordedAt: recordedAt ? new Date(recordedAt).toISOString() : undefined,
          note: note.trim() ? note.trim() : null,
        }),
      {
        loading: 'Gravando o registro...',
        success: 'Registro adicionado. Os dashboards já foram atualizados.',
      },
    )

    if (!result.ok) return

    router.push(`/activity/${activitySlug}`)
  }

  return (
    <PageShell
      title={title}
      description={description}
      actions={
        <Button type="submit" form="record-form" disabled={createRecord.isPending}>
          {createRecord.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
          Adicionar registro
        </Button>
      }
    >
      <form
        id="record-form"
        onSubmit={(event) => void submit(event)}
        className="space-y-6"
        noValidate
      >
        <Card>
          <CardHeader>
            <CardTitle>Dados do registro</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="record-metric">Medição</Label>
              <Select value={metricId} onValueChange={setMetricId}>
                <SelectTrigger id="record-metric">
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
              <Label htmlFor="record-value">Valor {metric?.unit ? `(${metric.unit})` : ''}</Label>
              {metric?.valueType === 'BOOLEAN' ? (
                <Select value={value} onValueChange={setValue}>
                  <SelectTrigger id="record-value">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Sim</SelectItem>
                    <SelectItem value="false">Não</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id="record-value"
                  type={metric?.valueType === 'TEXT' ? 'text' : 'number'}
                  step={metric?.valueType === 'INTEGER' ? '1' : 'any'}
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  placeholder={metric?.valueType === 'TEXT' ? 'Descrição' : '0'}
                />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="record-date">Data e hora da medição</Label>
              <Input
                id="record-date"
                type="datetime-local"
                value={recordedAt}
                onChange={(event) => setRecordedAt(event.target.value)}
              />
              <p className="text-muted-foreground text-xs">
                Deixe em branco para usar a data e hora atuais.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="record-note">Observação</Label>
              <Textarea
                id="record-note"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Coleta realizada com a turma de Engenharia Ambiental"
              />
            </div>
          </CardContent>
        </Card>
      </form>
    </PageShell>
  )
}
