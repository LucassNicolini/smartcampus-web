'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ExternalLink, MapPin, Pencil, PackagePlus } from 'lucide-react'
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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { MovementDialog } from '@/components/activity/movement-dialog'
import { CategoryIcon } from '@/components/shared/category-icon'
import { useSessionUser } from '@/hooks/use-api'
import {
  activityTypeLabels,
  activityStatusLabels,
  activityStatusStyles,
  formatDate,
  formatNumber,
} from '@/lib/format'
import { canManageActivityType } from '@/lib/permissions'
import type { Activity } from '@/lib/types'

function RowAction({
  activity,
  canMove,
  onMove,
}: {
  activity: Activity
  canMove: boolean
  onMove: () => void
}) {
  if (activity.type === 'PROJECT') {
    if (!activity.externalUrl) {
      return <span className="text-muted-foreground text-xs">Sem link</span>
    }

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button asChild variant="outline" size="icon-sm" aria-label="Abrir projeto">
            <a href={activity.externalUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-4" />
            </a>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Abrir projeto</TooltipContent>
      </Tooltip>
    )
  }

  if (!canMove) return null

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="icon-sm" aria-label="Movimentar ação" onClick={onMove}>
          <PackagePlus className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Movimentar ação</TooltipContent>
    </Tooltip>
  )
}

export function ActivityTable({ activities }: { activities: Activity[] }) {
  const { user } = useSessionUser()
  const [moving, setMoving] = useState<Activity | null>(null)

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">Editar</TableHead>
            <TableHead className="w-20">Ação</TableHead>
            <TableHead>Atividade</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Categorias</TableHead>
            <TableHead>Local</TableHead>
            <TableHead className="text-right">Movimentado</TableHead>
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
              <TableCell>
                <RowAction
                  activity={activity}
                  canMove={canManageActivityType(user?.role, 'ACTION')}
                  onMove={() => setMoving(activity)}
                />
              </TableCell>
              <TableCell className="max-w-72">
                <Link
                  href={`/activity/${activity.slug}`}
                  className="line-clamp-2 font-medium wrap-anywhere hover:underline"
                >
                  {activity.title}
                </Link>
                {activity.description ? (
                  <p className="text-muted-foreground line-clamp-1 text-xs break-all">
                    {activity.description}
                  </p>
                ) : null}
              </TableCell>
              <TableCell>{activityTypeLabels[activity.type]}</TableCell>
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
                {activity.type === 'ACTION' ? formatNumber(activity.movementsTotal ?? 0) : '-'}
              </TableCell>
              <TableCell className="text-muted-foreground text-xs">
                {formatDate(activity.startDate)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <MovementDialog
        activity={moving}
        open={Boolean(moving)}
        onOpenChange={(open) => {
          if (!open) setMoving(null)
        }}
      />
    </>
  )
}
