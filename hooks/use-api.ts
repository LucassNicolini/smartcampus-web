'use client'

import { useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { apiRequest, type RequestOptions } from '@/lib/api-client'

export function useAccessToken(): string | null {
  const { data } = useSession()

  return data?.accessToken ?? null
}

export function useSessionUser() {
  const { data, status } = useSession()

  return { user: data?.user ?? null, status }
}

export function useApi() {
  const token = useAccessToken()

  const request = useCallback(
    <T>(path: string, options: RequestOptions = {}) => apiRequest<T>(path, { ...options, token }),
    [token],
  )

  return { token, request, isReady: Boolean(token) }
}
