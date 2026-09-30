'use client'

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { formatCompact, formatDayBucket, formatNumber } from '@/lib/format'
import type { MovementSeriesPoint } from '@/lib/types'

const dailyConfig: ChartConfig = {
  quantity: { label: 'Quantidade', color: 'var(--chart-1)' },
}

const cumulativeConfig: ChartConfig = {
  total: { label: 'Total acumulado', color: 'var(--chart-2)' },
}

/**
 * Dois gráficos da ação: quanto foi feito em cada dia e a evolução do total realizado.
 */
export function MovementCharts({
  series,
  className,
}: {
  series: MovementSeriesPoint[]
  className?: string
}) {
  let running = 0
  const data = series.map((point) => {
    running += point.quantity
    return {
      bucket: formatDayBucket(point.bucket),
      quantity: point.quantity,
      count: point.count,
      total: running,
    }
  })

  return (
    <div className={className ?? 'grid gap-4 xl:grid-cols-2'}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quantidade por dia</CardTitle>
          <CardDescription>Soma das movimentações em cada data</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={dailyConfig} className="aspect-[16/7] w-full">
            <BarChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="bucket"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={16}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={44}
                tickFormatter={(value: number) => formatCompact(value)}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent valueFormatter={(value) => formatNumber(Number(value))} />
                }
              />
              <Bar dataKey="quantity" fill="var(--color-quantity)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Total realizado</CardTitle>
          <CardDescription>Evolução acumulada ao longo do tempo</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={cumulativeConfig} className="aspect-[16/7] w-full">
            <AreaChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
              <defs>
                <linearGradient id="fill-movement-total" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-total)" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="var(--color-total)" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="bucket"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={16}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={44}
                tickFormatter={(value: number) => formatCompact(value)}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent valueFormatter={(value) => formatNumber(Number(value))} />
                }
              />
              <Area
                dataKey="total"
                type="stepAfter"
                stroke="var(--color-total)"
                strokeWidth={2}
                fill="url(#fill-movement-total)"
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
