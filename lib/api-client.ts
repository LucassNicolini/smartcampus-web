export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333/api/v1'

export const SERVER_API_URL = process.env.API_URL ?? API_URL

export const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:3333/ws'

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(message: string, status: number, code = 'REQUEST_ERROR', details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

type QueryValue = string | number | boolean | undefined | null | string[]

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  token?: string | null
  query?: Record<string, QueryValue>
  signal?: AbortSignal
  baseUrl?: string
}

export function buildQueryString(query?: Record<string, QueryValue>): string {
  if (!query) return ''

  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      if (value.length === 0) continue
      params.set(key, value.join(','))
      continue
    }
    params.set(key, String(value))
  }

  const serialized = params.toString()

  return serialized ? `?${serialized}` : ''
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, query, signal, baseUrl } = options
  const formData = body instanceof FormData

  const headers: Record<string, string> = { accept: 'application/json' }

  if (body !== undefined && !formData) headers['content-type'] = 'application/json'
  if (token) headers.authorization = `Bearer ${token}`

  const response = await fetch(`${baseUrl ?? API_URL}${path}${buildQueryString(query)}`, {
    method,
    headers,
    body: formData ? body : JSON.stringify(body),
    signal,
    cache: 'no-store',
  })

  if (response.status === 204) return undefined as T

  const text = await response.text()
  const payload = text ? safeParse(text) : null

  if (!response.ok) {
    const error = payload as { message?: string; code?: string; details?: unknown } | null
    const code = typeof error?.code === 'string' ? error.code : undefined

    throw new ApiError(
      code && typeof error?.message === 'string' && error.message.trim()
        ? error.message
        : `Não foi possível concluir a solicitação (${response.status}).`,
      response.status,
      code,
      error?.details,
    )
  }

  return payload as T
}

function safeParse(value: string): unknown {
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

export function buildWsUrl(params: Record<string, string | undefined | null>): string {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value)
  }

  const serialized = search.toString()

  return serialized ? `${WS_URL}?${serialized}` : WS_URL
}
