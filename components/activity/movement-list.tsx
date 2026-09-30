'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDay, formatNumber } from '@/lib/format'
import type { ActivityMovement } from '@/lib/types'

/**
 * Tabela no desktop e lista de cartões no celular, para a descrição não espremer as colunas.
 */
export function MovementList({
  movements,
  showAuthor = false,
}: {
  movements: ActivityMovement[]
  showAuthor?: boolean
}) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-28">Data</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead className="text-right">Quantidade</TableHead>
              {showAuthor ? <TableHead>Lançado por</TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {movements.map((movement) => (
              <TableRow key={movement.id}>
                <TableCell className="text-muted-foreground text-xs">
                  {formatDay(movement.movedAt)}
                </TableCell>
                <TableCell className="max-w-56 font-medium wrap-anywhere whitespace-normal">
                  {movement.name}
                </TableCell>
                <TableCell className="text-muted-foreground max-w-md text-sm wrap-anywhere whitespace-normal">
                  {movement.description}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {formatNumber(movement.quantity)}
                </TableCell>
                {showAuthor ? (
                  <TableCell className="text-muted-foreground text-xs">
                    {movement.createdBy?.name ?? '-'}
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="space-y-2 md:hidden">
        {movements.map((movement) => (
          <li key={movement.id} className="rounded-lg border p-3">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 font-medium wrap-anywhere">{movement.name}</p>
              <span className="shrink-0 font-mono text-sm tabular-nums">
                {formatNumber(movement.quantity)}
              </span>
            </div>
            <p className="text-muted-foreground mt-1 text-sm wrap-anywhere">
              {movement.description}
            </p>
            <p className="text-muted-foreground mt-2 text-xs">
              {formatDay(movement.movedAt)}
              {showAuthor && movement.createdBy ? ` · ${movement.createdBy.name}` : ''}
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}
