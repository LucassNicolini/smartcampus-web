'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Copy, Loader2 } from 'lucide-react'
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
import { useActivities, useCreateIngestToken } from '@/hooks/use-queries'
import { PageShell } from '@/components/shared/page-header'
import { submitWithToast } from '@/lib/feedback'

export function TokenForm({ title, description }: { title: string; description?: string }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [activityId, setActivityId] = useState('all')
  const [createdToken, setCreatedToken] = useState<string | null>(null)

  const activities = useActivities({ perPage: 100 })
  const createToken = useCreateIngestToken()

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (name.trim().length < 3) {
      toast.error('Informe um nome para o dispositivo.')
      return
    }

    const result = await submitWithToast(
      () =>
        createToken.mutateAsync({
          name: name.trim(),
          activityId: activityId === 'all' ? null : activityId,
        }),
      {
        loading: 'Gerando o token do dispositivo...',
        success: 'Token gerado. Copie agora, ele não será exibido novamente.',
      },
    )

    if (!result.ok) return

    setCreatedToken(result.data.token ?? null)
  }

  if (createdToken) {
    return (
      <PageShell
        title="Token gerado"
        description="Copie agora: a API guarda apenas o hash e o valor completo não é exibido de novo."
        actions={<Button onClick={() => router.push('/device')}>Concluir</Button>}
      >
        <Card>
          <CardHeader>
            <CardTitle>Token do dispositivo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted flex items-center gap-2 rounded-lg p-3">
              <code className="min-w-0 flex-1 font-mono text-xs break-all">{createdToken}</code>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={() => {
                  void navigator.clipboard.writeText(createdToken)
                  toast.success('Token copiado.')
                }}
                aria-label="Copiar token"
              >
                <Copy className="size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </PageShell>
    )
  }

  return (
    <PageShell
      title={title}
      description={description}
      actions={
        <Button type="submit" form="token-form" disabled={createToken.isPending}>
          {createToken.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
          Adicionar dispositivo
        </Button>
      }
    >
      <form
        id="token-form"
        onSubmit={(event) => void submit(event)}
        className="space-y-6"
        noValidate
      >
        <Card>
          <CardHeader>
            <CardTitle>Dados do dispositivo</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="token-name">Nome do dispositivo</Label>
              <Input
                id="token-name"
                maxLength={50}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Pluviômetro Bloco A"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="token-activity">Restringir a uma atividade</Label>
              <Select value={activityId} onValueChange={setActivityId}>
                <SelectTrigger id="token-activity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as atividades da universidade</SelectItem>
                  {(activities.data?.data ?? []).map((activity) => (
                    <SelectItem key={activity.id} value={activity.id}>
                      {activity.title}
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
