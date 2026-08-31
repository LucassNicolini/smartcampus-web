'use client'

import { useEffect, useState } from 'react'
import { PAGE_SIZE } from '@/components/shared/data-pagination'

export function usePagedList<T>(items: T[], perPage: number = PAGE_SIZE) {
  const [page, setPage] = useState(1)

  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / perPage))

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const current = Math.min(page, totalPages)
  const start = (current - 1) * perPage

  return {
    page: current,
    setPage,
    totalPages,
    total,
    items: items.slice(start, start + perPage),
  }
}
