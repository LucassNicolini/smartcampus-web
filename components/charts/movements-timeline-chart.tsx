'use client'

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { formatCompact, formatDayBucket, formatNumber } from '@/lib/format'

const config: ChartConfig = {
  total: { label: 'Movimentações', color: 'var(--chart-1)' },
}

export function MovementsTimelineChart({
  series,
  className,
}: {
  series: { bucket: string; total: number }[]
  className?: string
}) {
  const data = series.map((point) => ({
    bucket: formatDayBucket(point.bucket),
    total: point.total,
  }))

  return (
    <ChartContainer config={config} className={className ?? 'aspect-[16/6] w-full'}>
      <AreaChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
        <defs>
          <linearGradient id="fill-movements" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-total)" stopOpacity={0.7} />
            <stop offset="95%" stopColor="var(--color-total)" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="bucket" tickLine={false} axisLine={false} tickMargin={8} minTickGap={20} />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={44}
          tickFormatter={(value: number) => formatCompact(value)}
        />
        <ChartTooltip
          content={<ChartTooltipContent valueFormatter={(value) => formatNumber(Number(value))} />}
        />
        <Area
          dataKey="total"
          type="monotone"
          stroke="var(--color-total)"
          strokeWidth={2}
          fill="url(#fill-movements)"
        />
      </AreaChart>
    </ChartContainer>
  )
}
