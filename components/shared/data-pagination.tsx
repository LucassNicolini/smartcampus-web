'use client'

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

export const PAGE_SIZE = 10

function pageWindow(page: number, totalPages: number): (number | 'gap')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1)

  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1])

  if (page <= 3) [2, 3, 4].forEach((item) => pages.add(item))
  if (page >= totalPages - 2)
    [totalPages - 1, totalPages - 2, totalPages - 3].forEach((item) => pages.add(item))

  const sorted = [...pages].filter((item) => item >= 1 && item <= totalPages).sort((a, b) => a - b)

  return sorted.flatMap((item, index) =>
    index > 0 && item - sorted[index - 1]! > 1 ? ['gap' as const, item] : [item],
  )
}

export function DataPagination({
  page,
  totalPages,
  total,
  itemLabel = 'registro(s)',
  onPageChange,
  className,
}: {
  page: number
  totalPages: number
  total: number
  itemLabel?: string
  onPageChange: (page: number) => void
  className?: string
}) {
  const go = (target: number) => {
    const next = Math.min(Math.max(1, target), Math.max(1, totalPages))
    if (next !== page) onPageChange(next)
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t pt-4',
        totalPages <= 1 && 'justify-center sm:justify-between',
        className,
      )}
    >
      <p className="text-muted-foreground text-sm">
        {totalPages > 1
          ? `Página ${page} de ${totalPages} · ${formatNumber(total)} ${itemLabel}`
          : `${formatNumber(total)} ${itemLabel}`}
      </p>

      {totalPages > 1 ? (
        <Pagination className="mx-0 w-auto justify-end">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                aria-disabled={page <= 1}
                className={cn(page <= 1 && 'pointer-events-none opacity-50')}
                onClick={(event) => {
                  event.preventDefault()
                  go(page - 1)
                }}
              />
            </PaginationItem>

            {pageWindow(page, totalPages).map((item, index) =>
              item === 'gap' ? (
                <PaginationItem key={`gap-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={item}>
                  <PaginationLink
                    href="#"
                    isActive={item === page}
                    onClick={(event) => {
                      event.preventDefault()
                      go(item)
                    }}
                  >
                    {item}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}

            <PaginationItem>
              <PaginationNext
                href="#"
                aria-disabled={page >= totalPages}
                className={cn(page >= totalPages && 'pointer-events-none opacity-50')}
                onClick={(event) => {
                  event.preventDefault()
                  go(page + 1)
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      ) : null}
    </div>
  )
}
