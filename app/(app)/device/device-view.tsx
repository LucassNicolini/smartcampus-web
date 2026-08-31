'use client'

import Link from 'next/link'
import { Cpu, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { PageShell } from '@/components/shared/page-header'
import { useIngestTokens, useRevokeIngestToken } from '@/hooks/use-queries'
import { API_URL } from '@/lib/api-client'
import { submitWithToast } from '@/lib/feedback'
import { formatDateTime } from '@/lib/format'

export function DeviceView() {
  const tokens = useIngestTokens()
  const revokeToken = useRevokeIngestToken()

  const revoke = async (id: string) => {
    if (!window.confirm('Revogar este token? Os dispositivos deixarão de enviar dados.')) return

    await submitWithToast(() => revokeToken.mutateAsync(id), {
      loading: 'Revogando o token...',
      success: 'Token revogado.',
    })
  }

  const example = `curl -X POST ${API_URL}/ingest/records \\
  -H "x-api-key: sc_xxxxxxxx_xxxxxxxx" \\
  -H "content-type: application/json" \\
  -d '{"activitySlug":"captacao-de-chuva-bloco-a","metricKey":"rainfall","value":12.4}'`

  return (
    <PageShell
      title="Dispositivos IoT"
      description="Tokens usados pelos sensores para enviar registros diretamente para as atividades."
      actions={
        <Button asChild>
          <Link href="/device/new">
            <Plus className="size-4" />
            Novo dispositivo
          </Link>
        </Button>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle>Tokens</CardTitle>
          <CardDescription>
            Somente o hash do token é guardado no banco. Para tirar um sensor do ar, revogue o token
            dele.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tokens.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : tokens.data && tokens.data.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Ação</TableHead>
                  <TableHead>Dispositivo</TableHead>
                  <TableHead>Prefixo</TableHead>
                  <TableHead>Atividade</TableHead>
                  <TableHead>Último uso</TableHead>
                  <TableHead>Situação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tokens.data.data.map((token) => (
                  <TableRow key={token.id}>
                    <TableCell>
                      {token.revokedAt ? (
                        <span className="text-muted-foreground text-xs">-</span>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void revoke(token.id)}
                          disabled={revokeToken.isPending}
                        >
                          Revogar
                        </Button>
                      )}
                    </TableCell>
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
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Cpu}
              title="Nenhum token cadastrado"
              description="Gere um token para que os sensores do campus possam enviar medições."
              action={
                <Button asChild size="sm">
                  <Link href="/device/new">Cadastrar dispositivo</Link>
                </Button>
              }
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
    </PageShell>
  )
}
