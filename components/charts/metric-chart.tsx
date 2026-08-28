'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts'
import { LineChart as LineChartIcon } from 'lucide-react'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { EmptyState } from '@/components/shared/empty-state'
import { formatBucket, formatCompact, formatNumber } from '@/lib/format'
import type { Granularity, MetricSummary } from '@/lib/types'

export function MetricChart({
  metric,
  granularity,
  className,
}: {
  metric: MetricSummary
  granularity: Granularity
  className?: string
}) {
  const config: ChartConfig = {
    value: { label: metric.label, color: metric.colorHex },
  }

  const data = metric.series.map((point) => ({
    bucket: formatBucket(point.bucket, granularity),
    value: point.value,
    count: point.count,
  }))

  if (data.length === 0) {
    return (
      <EmptyState
        icon={LineChartIcon}
        title="Sem registros no período"
        description="Assim que um registro for enviado, o gráfico aparece aqui automaticamente."
      />
    )
  }

  const formatValue = (value: number | string | undefined) =>
    `${formatNumber(Number(value))}${metric.unit ? ` ${metric.unit}` : ''}`

  const margin = { left: 4, right: 12, top: 8, bottom: 0 }
  const gradientId = `metric-fill-${metric.metricId}`

  return (
    <ChartContainer config={config} className={className ?? 'aspect-[16/7] w-full'}>
      {metric.chartType === 'BAR' ? (
        <BarChart data={data} margin={margin}>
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
            tickMargin={8}
            width={52}
            tickFormatter={(value: number) => formatCompact(value)}
          />
          {metric.targetValue ? (
            <ReferenceLine
              y={metric.targetValue}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
            />
          ) : null}
          <ChartTooltip content={<ChartTooltipContent valueFormatter={formatValue} />} />
          <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} />
        </BarChart>
      ) : metric.chartType === 'AREA' ? (
        <AreaChart data={data} margin={margin}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-value)" stopOpacity={0.7} />
              <stop offset="95%" stopColor="var(--color-value)" stopOpacity={0.05} />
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
            tickMargin={8}
            width={52}
            tickFormatter={(value: number) => formatCompact(value)}
          />
          {metric.targetValue ? (
            <ReferenceLine
              y={metric.targetValue}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
            />
          ) : null}
          <ChartTooltip content={<ChartTooltipContent valueFormatter={formatValue} />} />
          <Area
            dataKey="value"
            type="monotone"
            stroke="var(--color-value)"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
          />
        </AreaChart>
      ) : (
        <LineChart data={data} margin={margin}>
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
            tickMargin={8}
            width={52}
            tickFormatter={(value: number) => formatCompact(value)}
          />
          {metric.targetValue ? (
            <ReferenceLine
              y={metric.targetValue}
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
            />
          ) : null}
          <ChartTooltip content={<ChartTooltipContent valueFormatter={formatValue} />} />
          <Line
            dataKey="value"
            type="monotone"
            stroke="var(--color-value)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      )}
    </ChartContainer>
  )
}
