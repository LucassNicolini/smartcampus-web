'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { useApi } from '@/hooks/use-api'
import { useRealtime } from '@/hooks/use-realtime'
import type { UserRole } from '@/lib/types'

export type ShellUser = {
  name: string
  email: string
  image?: string | null
  role: UserRole
  universityId: string | null
  universitySlug: string | null
  universityName: string | null
}

export function AppShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  const router = useRouter()
  const { status: sessionStatus } = useSession()
  const { token } = useApi()

  useEffect(() => {
    if (sessionStatus === 'unauthenticated') router.replace('/login')
  }, [sessionStatus, router])

  const { status } = useRealtime({
    universityId: user.universityId,
    token,
    enabled: Boolean(user.universityId && token),
  })

  return (
    <SidebarProvider>
      <AppSidebar user={user} realtimeStatus={status} />
      <SidebarInset className="min-w-0">{children}</SidebarInset>
    </SidebarProvider>
  )
}
