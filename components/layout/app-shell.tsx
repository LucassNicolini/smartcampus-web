'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  Cpu,
  ExternalLink,
  Gauge,
  LayoutDashboard,
  Leaf,
  ListTree,
  LogOut,
  Menu,
  Building2,
  Sprout,
  Users,
  X,
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { RealtimeBadge } from '@/components/shared/realtime-badge'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { useApi } from '@/hooks/use-api'
import { useRealtime } from '@/hooks/use-realtime'
import { initials, roleLabels } from '@/lib/format'
import type { UserRole } from '@/lib/types'
import { cn } from '@/lib/utils'

export type ShellUser = {
  name: string
  email: string
  image?: string | null
  role: UserRole
  universityId: string | null
  universitySlug: string | null
  universityName: string | null
}

const navigation = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/activity', label: 'Atividades', icon: Sprout },
  { href: '/category', label: 'Categorias', icon: ListTree },
  { href: '/metric', label: 'Tipos de medição', icon: Gauge },
  { href: '/device', label: 'Dispositivos IoT', icon: Cpu },
  { href: '/user', label: 'Usuários', icon: Users },
  { href: '/university', label: 'Universidade', icon: Building2 },
]

export function AppShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { token } = useApi()

  const { status } = useRealtime({
    universityId: user.universityId,
    token,
    enabled: Boolean(user.universityId && token),
  })

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

  const sidebar = (
    <div className="bg-sidebar text-sidebar-foreground flex h-full w-64 flex-col border-r">
      <div className="flex h-16 items-center gap-2 px-5">
        <span className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-lg">
          <Leaf className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Smart Campus</p>
          <p className="text-muted-foreground truncate text-xs">
            {user.universityName ?? 'Plataforma'}
          </p>
        </div>
      </div>

      <Separator />

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive(item.href)
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
            )}
          >
            <item.icon className="size-4" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="space-y-3 p-3">
        {user.universitySlug ? (
          <Link
            href={`/public/${user.universitySlug}/map`}
            target="_blank"
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors"
          >
            <ExternalLink className="size-4" />
            Mapa público
          </Link>
        ) : null}
        <RealtimeBadge status={status} className="px-3" />
      </div>
    </div>
  )

  return (
    <div className="flex min-h-dvh">
      <aside className="hidden lg:block">{sidebar}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="relative z-10">{sidebar}</div>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-3 right-3 z-10 text-white"
            onClick={() => setMobileOpen(false)}
            aria-label="Fechar menu"
          >
            <X className="size-5" />
          </Button>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background/80 sticky top-0 z-40 flex h-16 items-center gap-3 border-b px-4 backdrop-blur sm:px-6">
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu"
          >
            <Menu className="size-4" />
          </Button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.universityName ?? 'Smart Campus'}</p>
            <p className="text-muted-foreground truncate text-xs">
              {roleLabels[user.role]} · {user.email}
            </p>
          </div>

          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Menu do usuário">
                <Avatar className="size-8">
                  {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                  <AvatarFallback>{initials(user.name)}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <span className="block text-sm font-medium">{user.name}</span>
                <span className="text-muted-foreground block text-xs">{user.email}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/university">Configurações da universidade</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => void signOut({ redirectTo: '/login' })}
              >
                <LogOut className="size-4" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
