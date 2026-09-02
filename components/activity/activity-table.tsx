'use client'

import Link from 'next/link'
import { MapPin, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CategoryIcon } from '@/components/shared/category-icon'
import {
  activityKindLabels,
  activityStatusLabels,
  activityStatusStyles,
  formatDate,
  formatNumber,
} from '@/lib/format'
import type { Activity } from '@/lib/types'

export function ActivityTable({ activities }: { activities: Activity[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-20">Editar</TableHead>
          <TableHead>Atividade</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Categorias</TableHead>
          <TableHead>Local</TableHead>
          <TableHead className="text-right">Medições</TableHead>
          <TableHead className="text-right">Registros</TableHead>
          <TableHead>Início</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {activities.map((activity) => (
          <TableRow key={activity.id}>
            <TableCell>
              <Button asChild variant="outline" size="icon-sm" aria-label="Editar atividade">
                <Link href={`/activity/${activity.slug}/edit`}>
                  <Pencil className="size-4" />
                </Link>
              </Button>
            </TableCell>
            <TableCell className="max-w-72">
              <Link
                href={`/activity/${activity.slug}`}
                className="line-clamp-2 font-medium wrap-anywhere hover:underline"
              >
                {activity.title}
              </Link>
              {activity.summary ? (
                <p className="text-muted-foreground line-clamp-1 text-xs break-all">
                  {activity.summary}
                </p>
              ) : null}
            </TableCell>
            <TableCell>{activityKindLabels[activity.kind]}</TableCell>
            <TableCell>
              <Badge variant="secondary" className={activityStatusStyles[activity.status]}>
                {activityStatusLabels[activity.status]}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex gap-1">
                {activity.categories.slice(0, 4).map((category) => (
                  <CategoryIcon key={category.id} category={category} size={22} />
                ))}
                {activity.categories.length > 4 ? (
                  <span className="text-muted-foreground text-xs">
                    +{activity.categories.length - 4}
                  </span>
                ) : null}
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground max-w-40 text-xs">
              {activity.mapX !== null && activity.mapY !== null ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5 shrink-0" />
                  <span className="truncate">{activity.locationLabel ?? 'Marcado no mapa'}</span>
                </span>
              ) : (
                'Sem pin'
              )}
            </TableCell>
            <TableCell className="text-right font-mono tabular-nums">
              {activity.metrics.length}
            </TableCell>
            <TableCell className="text-right font-mono tabular-nums">
              {formatNumber(activity._count?.records ?? 0)}
            </TableCell>
            <TableCell className="text-muted-foreground text-xs">
              {formatDate(activity.startDate)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
