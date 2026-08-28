'use client'

import { useState } from 'react'
import { Copy, Cpu, Loader2, Plus, Trash2 } from 'lucide-react'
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
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import {
  useActivities,
  useCreateIngestToken,
  useDeleteIngestToken,
  useIngestTokens,
  useRevokeIngestToken,
} from '@/hooks/use-queries'
import { API_URL, ApiError } from '@/lib/api-client'
import { formatDateTime } from '@/lib/format'

function TokenDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [activityId, setActivityId] = useState('all')
  const [createdToken, setCreatedToken] = useState<string | null>(null)

  const activities = useActivities({ perPage: 100 })
  const createToken = useCreateIngestToken()

  const submit = async () => {
    if (name.trim().length < 3) {
      toast.error('Informe um nome para o dispositivo.')
      return
    }

    try {
      const token = await createToken.mutateAsync({
        name: name.trim(),
        activityId: activityId === 'all' ? null : activityId,
      })

      setCreatedToken(token.token ?? null)
      setName('')
      toast.success('Token criado. Copie agora, ele não será exibido novamente.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível criar o token.')
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value)
        if (!value) setCreatedToken(null)
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" />
          Novo token
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo token de dispositivo</DialogTitle>
          <DialogDescription>
            Use o token no header <code className="font-mono">x-api-key</code> ao enviar registros
            pela rota de ingestão.
          </DialogDescription>
        </DialogHeader>

        {createdToken ? (
          <div className="space-y-3">
            <p className="text-sm font-medium">Token gerado</p>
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
            <p className="text-muted-foreground text-xs">
              Guarde com segurança: o valor completo não é armazenado pela API.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="token-name">Nome do dispositivo</Label>
              <Input
                id="token-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Pluviômetro Bloco A"
              />
            </div>

            <div className="space-y-2">
              <Label>Restringir a uma atividade</Label>
              <Select value={activityId} onValueChange={setActivityId}>
                <SelectTrigger>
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
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Fechar
          </Button>
          {createdToken ? null : (
            <Button onClick={() => void submit()} disabled={createToken.isPending}>
              {createToken.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              Gerar token
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function DeviceView() {
  const tokens = useIngestTokens()
  const revokeToken = useRevokeIngestToken()
  const deleteToken = useDeleteIngestToken()

  const revoke = async (id: string) => {
    if (!window.confirm('Revogar este token? Os dispositivos deixarão de enviar dados.')) return

    try {
      await revokeToken.mutateAsync(id)
      toast.success('Token revogado.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível revogar.')
    }
  }

  const remove = async (id: string) => {
    if (!window.confirm('Excluir definitivamente este token?')) return

    try {
      await deleteToken.mutateAsync(id)
      toast.success('Token excluído.')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Não foi possível excluir.')
    }
  }

  const example = `curl -X POST ${API_URL}/ingest/records \\
  -H "x-api-key: sc_xxxxxxxx_xxxxxxxx" \\
  -H "content-type: application/json" \\
  -d '{"activitySlug":"captacao-de-chuva-bloco-a","metricKey":"rainfall","value":12.4}'`

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dispositivos IoT"
        description="Tokens usados pelos sensores para enviar registros diretamente para as atividades."
        actions={<TokenDialog />}
      />

      <Card>
        <CardHeader>
          <CardTitle>Tokens</CardTitle>
          <CardDescription>Somente o hash do token é guardado no banco</CardDescription>
        </CardHeader>
        <CardContent>
          {tokens.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : tokens.data && tokens.data.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dispositivo</TableHead>
                  <TableHead>Prefixo</TableHead>
                  <TableHead>Atividade</TableHead>
                  <TableHead>Último uso</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {tokens.data.data.map((token) => (
                  <TableRow key={token.id}>
                    <TableCell className="font-medium">{token.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        sc_{token.prefix}_...
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {token.activity?.title ?? 'Todas as atividades'}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {token.lastUsedAt ? formatDateTime(token.lastUsedAt) : 'Nunca usado'}
                    </TableCell>
                    <TableCell>
                      {token.revokedAt ? (
                        <Badge variant="destructive">Revogado</Badge>
                      ) : (
                        <Badge variant="secondary">Ativo</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        {token.revokedAt ? null : (
                          <Button variant="ghost" size="sm" onClick={() => void revoke(token.id)}>
                            Revogar
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => void remove(token.id)}
                          aria-label="Excluir token"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Cpu}
              title="Nenhum token cadastrado"
              description="Gere um token para que os sensores do campus possam enviar medições."
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Como enviar um registro</CardTitle>
          <CardDescription>
            A cada registro recebido, os dashboards conectados são atualizados por WebSocket
          </CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted scrollbar-thin overflow-x-auto rounded-lg p-4 font-mono text-xs">
            {example}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
