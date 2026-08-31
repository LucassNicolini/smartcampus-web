'use client'

import Link from 'next/link'
import { Gauge, Pencil, Plus, RotateCcw } from 'lucide-react'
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
import { useMetricTemplates, useRestoreMetricTemplates } from '@/hooks/use-queries'
import { submitWithToast } from '@/lib/feedback'
import { aggregationLabels, chartTypeLabels, formatNumber, valueTypeLabels } from '@/lib/format'

export function MetricView() {
  const templates = useMetricTemplates()
  const restore = useRestoreMetricTemplates()

  const restoreDefaults = async () => {
    await submitWithToast(() => restore.mutateAsync(), {
      loading: 'Restaurando os tipos padrão...',
      success: (data) => `${data.created} tipo(s) padrão recriado(s).`,
    })
  }

  return (
    <PageShell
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
          <Button asChild>
            <Link href="/metric/new">
              <Plus className="size-4" />
              Novo tipo de medição
            </Link>
          </Button>
        </div>
      }
    >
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
                  <TableHead className="w-20">Editar</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Chave</TableHead>
                  <TableHead>Unidade</TableHead>
                  <TableHead>Tipo do valor</TableHead>
                  <TableHead>Agregação</TableHead>
                  <TableHead>Gráfico</TableHead>
                  <TableHead className="text-right">Em uso</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.data.data.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell>
                      <Button
                        asChild
                        variant="outline"
                        size="icon-sm"
                        aria-label="Editar tipo de medição"
                      >
                        <Link href={`/metric/${template.id}`}>
                          <Pencil className="size-4" />
                        </Link>
                      </Button>
                    </TableCell>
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
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Gauge}
              title="Nenhum tipo de medição"
              description="Restaure os padrões do sistema ou cadastre os tipos usados pela sua universidade."
              action={
                <Button asChild size="sm">
                  <Link href="/metric/new">Cadastrar tipo de medição</Link>
                </Button>
              }
            />
          )}
        </CardContent>
      </Card>
    </PageShell>
  )
}
