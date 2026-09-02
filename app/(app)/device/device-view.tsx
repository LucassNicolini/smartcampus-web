'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Cpu, Plus, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
import { DataPagination } from '@/components/shared/data-pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { FilterBar, FilterField } from '@/components/shared/filter-bar'
import { PageShell } from '@/components/shared/page-header'
import { usePagedList } from '@/hooks/use-paged-list'
import { useActivities, useIngestTokens, useRevokeIngestToken } from '@/hooks/use-queries'
import { API_URL } from '@/lib/api-client'
import { submitWithToast } from '@/lib/feedback'
import { formatDateTime } from '@/lib/format'

export function DeviceView() {
  const [search, setSearch] = useState('')
  const [situation, setSituation] = useState('all')
  const [activityId, setActivityId] = useState('all')

  const tokens = useIngestTokens()
  const activities = useActivities({ perPage: 100 })
  const revokeToken = useRevokeIngestToken()

  const list = useMemo(() => {
    const term = search.trim().toLowerCase()

    return (tokens.data?.data ?? []).filter((token) => {
      if (term && !token.name.toLowerCase().includes(term)) return false

      if (situation === 'active' && token.revokedAt) return false
      if (situation === 'revoked' && !token.revokedAt) return false

      if (activityId === 'none' && token.activity) return false
      if (activityId !== 'all' && activityId !== 'none' && token.activity?.id !== activityId) {
        return false
      }

      return true
    })
  }, [tokens.data, search, situation, activityId])

  const paged = usePagedList(list)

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
      description="Tokens usados pelos sensores para enviar registros diretamente para as atividades. Somente o hash do token é guardado no banco."
      actions={
        <Button asChild>
          <Link href="/device/new">
            <Plus className="size-4" />
            Novo dispositivo
          </Link>
        </Button>
      }
    >
      <FilterBar className="lg:grid-cols-3 xl:grid-cols-3">
        <FilterField label="Nome" htmlFor="device-search">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="device-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar pelo nome do dispositivo"
              className="pl-9"
            />
          </div>
        </FilterField>

        <FilterField label="Situação" htmlFor="device-situation">
          <Select value={situation} onValueChange={setSituation}>
            <SelectTrigger id="device-situation" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as situações</SelectItem>
              <SelectItem value="active">Apenas ativos</SelectItem>
              <SelectItem value="revoked">Apenas revogados</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Atividade" htmlFor="device-activity">
          <Select value={activityId} onValueChange={setActivityId}>
            <SelectTrigger id="device-activity" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as atividades</SelectItem>
              <SelectItem value="none">Sem atividade específica</SelectItem>
              {(activities.data?.data ?? []).map((activity) => (
                <SelectItem key={activity.id} value={activity.id}>
                  {activity.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>
      </FilterBar>

      <Card>
        <CardHeader>
          <CardTitle>Tokens</CardTitle>
          <CardDescription>Para tirar um sensor do ar, revogue o token dele</CardDescription>
        </CardHeader>
        <CardContent>
          {tokens.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : list.length > 0 ? (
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
                {paged.items.map((token) => (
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
                    <TableCell className="max-w-56 font-medium wrap-anywhere">
                      {token.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        sc_{token.prefix}_...
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-56 text-xs">
                      <span className="line-clamp-2 wrap-anywhere">
                        {token.activity?.title ?? 'Todas as atividades'}
                      </span>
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
              title="Nenhum token encontrado"
              description="Ajuste os filtros ou gere um token para que os sensores do campus possam enviar medições."
              action={
                <Button asChild size="sm">
                  <Link href="/device/new">Cadastrar dispositivo</Link>
                </Button>
              }
            />
          )}

          {list.length > 0 ? (
            <DataPagination
              className="mt-4"
              page={paged.page}
              totalPages={paged.totalPages}
              total={paged.total}
              itemLabel="token(s)"
              onPageChange={paged.setPage}
            />
          ) : null}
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
