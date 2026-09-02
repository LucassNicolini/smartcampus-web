'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Gauge, Pencil, Plus, RotateCcw, Search } from 'lucide-react'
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
import { useMetricTemplates, useRestoreMetricTemplates } from '@/hooks/use-queries'
import { submitWithToast } from '@/lib/feedback'
import { aggregationLabels, chartTypeLabels, formatNumber, valueTypeLabels } from '@/lib/format'

export function MetricView() {
  const [search, setSearch] = useState('')
  const [unit, setUnit] = useState('all')
  const [valueType, setValueType] = useState('all')
  const [aggregation, setAggregation] = useState('all')
  const [usage, setUsage] = useState('all')

  const templates = useMetricTemplates()
  const restore = useRestoreMetricTemplates()

  const units = useMemo(
    () =>
      Array.from(
        new Set(
          (templates.data?.data ?? [])
            .map((template) => template.unit)
            .filter((item): item is string => Boolean(item)),
        ),
      ).sort(),
    [templates.data],
  )

  const list = useMemo(() => {
    const term = search.trim().toLowerCase()

    return (templates.data?.data ?? []).filter((template) => {
      if (term && !`${template.name} ${template.slug}`.toLowerCase().includes(term)) return false
      if (unit === 'none' && template.unit) return false
      if (unit !== 'all' && unit !== 'none' && template.unit !== unit) return false
      if (valueType !== 'all' && template.valueType !== valueType) return false
      if (aggregation !== 'all' && template.aggregation !== aggregation) return false

      const total = template._count?.metrics ?? 0
      if (usage === 'with' && total === 0) return false
      if (usage === 'without' && total > 0) return false

      return true
    })
  }, [templates.data, search, unit, valueType, aggregation, usage])

  const paged = usePagedList(list)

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
      <FilterBar className="lg:grid-cols-3 xl:grid-cols-5">
        <FilterField label="Nome" htmlFor="metric-search">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="metric-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nome ou chave"
              className="pl-9"
            />
          </div>
        </FilterField>

        <FilterField label="Unidade" htmlFor="metric-unit">
          <Select value={unit} onValueChange={setUnit}>
            <SelectTrigger id="metric-unit" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as unidades</SelectItem>
              <SelectItem value="none">Sem unidade</SelectItem>
              {units.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Tipo do valor" htmlFor="metric-value-type">
          <Select value={valueType} onValueChange={setValueType}>
            <SelectTrigger id="metric-value-type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {Object.entries(valueTypeLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Agregação" htmlFor="metric-aggregation">
          <Select value={aggregation} onValueChange={setAggregation}>
            <SelectTrigger id="metric-aggregation" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as agregações</SelectItem>
              {Object.entries(aggregationLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterField>

        <FilterField label="Uso" htmlFor="metric-usage">
          <Select value={usage} onValueChange={setUsage}>
            <SelectTrigger id="metric-usage" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="with">Apenas com atividades</SelectItem>
              <SelectItem value="without">Apenas sem atividades</SelectItem>
            </SelectContent>
          </Select>
        </FilterField>
      </FilterBar>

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
          ) : list.length > 0 ? (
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
                {paged.items.map((template) => (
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
                    <TableCell className="max-w-64">
                      <span className="flex items-center gap-2">
                        <span
                          className="size-3 rounded-full"
                          style={{ backgroundColor: template.colorHex }}
                        />
                        <span className="font-medium wrap-anywhere">{template.name}</span>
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
              title="Nenhum tipo de medição encontrado"
              description="Ajuste os filtros, restaure os padrões do sistema ou cadastre os tipos usados pela sua universidade."
              action={
                <Button asChild size="sm">
                  <Link href="/metric/new">Cadastrar tipo de medição</Link>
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
              itemLabel="tipo(s) de medição"
              onPageChange={paged.setPage}
            />
          ) : null}
        </CardContent>
      </Card>
    </PageShell>
  )
}
