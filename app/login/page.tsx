import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Leaf, MapPinned, Radio } from 'lucide-react'
import { LoginForm } from '@/components/auth/login-form'
import { Skeleton } from '@/components/ui/skeleton'
import { DEFAULT_UNIVERSITY } from '@/lib/api-client'

export const metadata: Metadata = {
  title: 'Entrar',
}

const highlights = [
  {
    icon: MapPinned,
    title: 'Mapa do campus',
    description: 'Cada projeto marcado com um pin no mapa da sua universidade.',
  },
  {
    icon: Radio,
    title: 'Dados em tempo real',
    description: 'Sensores IoT enviam registros e os dashboards atualizam sozinhos.',
  },
  {
    icon: Leaf,
    title: 'ODS da ONU',
    description: 'Atividades categorizadas pelos 17 Objetivos de Desenvolvimento Sustentável.',
  },
]

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="bg-sidebar text-sidebar-foreground relative hidden flex-col justify-between p-10 lg:flex">
        <div className="flex items-center gap-2">
          <span className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
            <Leaf className="size-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Smart Campus</span>
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl leading-tight font-semibold tracking-tight">
              Sustentabilidade do campus, medida e visível.
            </h1>
            <p className="text-muted-foreground max-w-md text-sm">
              Uma única plataforma para todas as universidades: cada instituição enxerga apenas os
              seus próprios projetos, ações e indicadores.
            </p>
          </div>

          <ul className="space-y-5">
            {highlights.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span className="bg-sidebar-accent text-sidebar-accent-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
                  <item.icon className="size-4" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <Link
          href={`/public/${DEFAULT_UNIVERSITY}/map`}
          className="text-muted-foreground hover:text-foreground text-sm underline underline-offset-4 transition-colors"
        >
          Ver o mapa público de projetos
        </Link>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <Suspense fallback={<Skeleton className="h-96 w-full max-w-md" />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  )
}
