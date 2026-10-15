import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { isAdministrator } from '@/lib/permissions'

export async function AdminOnlyLayout({ children }: { children: ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect('/login')
  if (!isAdministrator(session.user.role)) redirect('/')
  return children
}
