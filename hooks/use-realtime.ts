'use client'

import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { buildWsUrl } from '@/lib/api-client'
import { realtimeInvalidations } from '@/lib/query-keys'
import type { RealtimeEvent } from '@/lib/types'

export type RealtimeStatus = 'idle' | 'connecting' | 'open' | 'closed'

export type UseRealtimeOptions = {
  universityId?: string | null
  universitySlug?: string | null
  activityId?: string | null
  activitySlug?: string | null
  token?: string | null
  enabled?: boolean
  onEvent?: (event: RealtimeEvent) => void
}

export function useRealtime(options: UseRealtimeOptions) {
  const {
    universityId,
    universitySlug,
    activityId,
    activitySlug,
    token,
    enabled = true,
    onEvent,
  } = options

  const queryClient = useQueryClient()
  const [status, setStatus] = useState<RealtimeStatus>('idle')
  const [lastEvent, setLastEvent] = useState<RealtimeEvent | null>(null)
  const onEventRef = useRef(onEvent)

  useEffect(() => {
    onEventRef.current = onEvent
  }, [onEvent])

  useEffect(() => {
    const hasTarget = Boolean(universityId ?? universitySlug ?? activityId ?? activitySlug)

    if (!enabled || !hasTarget || typeof window === 'undefined') {
      setStatus('idle')
      return
    }

    let socket: WebSocket | null = null
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null
    let disposed = false

    const connect = () => {
      if (disposed) return

      setStatus('connecting')

      const url = buildWsUrl({
        universityId: universityId ?? undefined,
        universitySlug: universitySlug ?? undefined,
        activityId: activityId ?? undefined,
        activitySlug: activitySlug ?? undefined,
        token: token ?? undefined,
      })

      socket = new WebSocket(url)

      socket.onopen = () => {
        if (!disposed) setStatus('open')
      }

      socket.onmessage = (message) => {
        let parsed: RealtimeEvent

        try {
          parsed = JSON.parse(message.data as string) as RealtimeEvent
        } catch {
          return
        }

        if (
          parsed.event === 'connected' ||
          parsed.event === 'subscriptions' ||
          parsed.event === 'pong'
        ) {
          return
        }

        setLastEvent(parsed)
        onEventRef.current?.(parsed)

        const keys = realtimeInvalidations[parsed.event]

        if (!keys) {
          void queryClient.invalidateQueries()
          return
        }

        for (const key of keys) {
          void queryClient.invalidateQueries({ queryKey: key })
        }
      }

      socket.onclose = () => {
        if (disposed) return
        setStatus('closed')
        reconnectTimer = setTimeout(connect, 4000)
      }

      socket.onerror = () => {
        socket?.close()
      }
    }

    connect()

    return () => {
      disposed = true
      if (reconnectTimer) clearTimeout(reconnectTimer)
      socket?.close()
    }
  }, [enabled, universityId, universitySlug, activityId, activitySlug, token, queryClient])

  return { status, lastEvent }
}
