import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { AppShell } from '@/components/layout/app-shell'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) redirect('/login')

  return (
    <AppShell
      user={{
        name: session.user.name ?? session.user.email ?? 'Usuário',
        email: session.user.email ?? '',
        image: session.user.image,
        role: session.user.role,
        universityId: session.user.universityId,
        universitySlug: session.user.universitySlug,
        universityName: session.user.universityName,
      }}
    >
      {children}
    </AppShell>
  )
}
