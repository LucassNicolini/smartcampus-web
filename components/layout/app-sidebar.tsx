'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  Building2,
  ChevronsUpDown,
  ExternalLink,
  LayoutDashboard,
  ListTree,
  LogOut,
  PackagePlus,
  Sprout,
  Users,
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import { initials, roleLabels } from '@/lib/format'
import { isAdministrator, managedActivityKind } from '@/lib/permissions'
import { UnoescBrand } from '@/components/shared/unoesc-brand'
import type { ShellUser } from '@/components/layout/app-shell'

const groups = [
  {
    label: 'Acompanhamento',
    items: [
      { href: '/', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/activity', label: 'Atividades', icon: Sprout },
      { href: '/movement', label: 'Movimentações', icon: PackagePlus },
    ],
  },
  {
    label: 'Cadastros',
    items: [
      { href: '/category', label: 'Categorias', icon: ListTree },
      { href: '/user', label: 'Usuários', icon: Users },
      { href: '/university', label: 'Universidade', icon: Building2 },
    ],
  },
]

export function AppSidebar({ user }: { user: ShellUser }) {
  const pathname = usePathname()

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              tooltip="Unoesc"
              className="group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
            >
              <Link href="/" aria-label="Unoesc — página inicial">
                <UnoescBrand
                  className="w-full group-data-[collapsible=icon]:justify-center"
                  nameClassName="group-data-[collapsible=icon]:hidden"
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {groups
          .filter((group) => group.label !== 'Cadastros' || isAdministrator(user.role))
          .map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive(item.href)} tooltip={item.label}>
                      <Link href={item.href}>
                        <item.icon />
                        <span>
                          {item.href === '/activity' && managedActivityKind(user.role)
                            ? user.role === 'ACTION_MANAGER'
                              ? 'Minhas ações'
                              : 'Meus projetos'
                            : item.label}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}

        {user.universitySlug && isAdministrator(user.role) ? (
          <SidebarGroup className="mt-auto">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Mapa público">
                  <Link href={`/public/${user.universitySlug}/map`} target="_blank">
                    <ExternalLink />
                    <span>Mapa público</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        ) : null}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
                >
                  <Avatar className="size-8 shrink-0 rounded-lg">
                    {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                    <AvatarFallback className="rounded-lg">{initials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="truncate text-xs">{roleLabels[user.role]}</span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4 shrink-0 group-data-[collapsible=icon]:hidden" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="end" className="w-56">
                <DropdownMenuLabel>
                  <span className="block text-sm font-medium">{user.name}</span>
                  <span className="text-muted-foreground block text-xs">{user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isAdministrator(user.role) ? (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/university">Configuração da universidade</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                ) : null}
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => void signOut({ redirectTo: '/login' })}
                >
                  <LogOut className="size-4" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
