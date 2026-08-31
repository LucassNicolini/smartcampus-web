'use client'

import { useRouter } from 'next/navigation'
import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { formatNumber } from '@/lib/format'
import type { DashboardOverview } from '@/lib/types'

const config: ChartConfig = {
  total: { label: 'Atividades', color: 'var(--chart-1)' },
}

export function CategoryDistributionChart({
  categories,
  limit = 8,
  className,
  linkToActivities = false,
}: {
  categories: DashboardOverview['topCategories']
  limit?: number
  className?: string
  linkToActivities?: boolean
}) {
  const router = useRouter()

  const data = categories.slice(0, limit).map((category) => ({
    id: category.id,
    name: category.sdgNumber ? `ODS ${category.sdgNumber}` : category.name,
    fullName: category.name,
    total: category.total,
    color: category.colorHex,
  }))

  return (
    <ChartContainer config={config} className={className ?? 'aspect-[16/9] w-full'}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 32 }}>
        <XAxis type="number" hide />
        <YAxis
          dataKey="name"
          type="category"
          tickLine={false}
          axisLine={false}
          width={72}
          tickMargin={6}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              valueFormatter={(value) => formatNumber(Number(value))}
              labelFormatter={(label) =>
                data.find((item) => item.name === label)?.fullName ?? String(label ?? '')
              }
            />
          }
        />
        <Bar
          dataKey="total"
          radius={[0, 6, 6, 0]}
          barSize={18}
          className={linkToActivities ? 'cursor-pointer' : undefined}
          onClick={(entry: { id?: string; payload?: { id?: string } }) => {
            const id = entry?.id ?? entry?.payload?.id
            if (!linkToActivities || !id) return
            router.push(`/category/${id}/activity`)
          }}
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
          <LabelList dataKey="total" position="right" className="fill-foreground text-xs" />
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
