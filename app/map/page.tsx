import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Leaf, MapPinned } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState } from '@/components/shared/empty-state'
import { SERVER_API_URL } from '@/lib/api-client'

export const metadata: Metadata = {
  title: 'Mapas públicos',
}

export const dynamic = 'force-dynamic'

type PublicUniversity = {
  id: string
  slug: string
  name: string
  acronym: string | null
  city: string | null
  state: string | null
  primaryColor: string
  _count: { activities: number }
}

async function fetchUniversities(): Promise<PublicUniversity[]> {
  try {
    const response = await fetch(`${SERVER_API_URL}/public/universities`, { cache: 'no-store' })

    if (!response.ok) return []

    const payload = (await response.json()) as { data: PublicUniversity[] }

    return payload.data
  } catch {
    return []
  }
}

export default async function MapIndexPage() {
  const universities = await fetchUniversities()

  if (universities.length === 1) {
    redirect(`/public/${universities[0]!.slug}/map`)
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center gap-2">
        <span className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
          <Leaf className="size-5" />
        </span>
        <div>
          <p className="text-sm font-semibold">Smart Campus</p>
          <p className="text-muted-foreground text-xs">Mapas públicos de projetos e ações</p>
        </div>
      </div>

      {universities.length === 0 ? (
        <EmptyState
          icon={MapPinned}
          title="Nenhuma universidade publicada"
          description="Rode o seed da API para cadastrar a primeira universidade ou verifique se a API está no ar."
          action={
            <Button asChild variant="outline">
              <Link href="/login">Entrar no sistema</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {universities.map((university) => (
            <Card key={university.id}>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <span
                    className="size-3 rounded-full"
                    style={{ backgroundColor: university.primaryColor }}
                  />
                  <p className="font-medium">{university.name}</p>
                </div>
                <p className="text-muted-foreground text-xs">
                  {[university.city, university.state].filter(Boolean).join(' · ') || 'Campus'} ·{' '}
                  {university._count.activities} atividade(s)
                </p>
                <Button asChild size="sm">
                  <Link href={`/public/${university.slug}/map`}>Ver mapa do campus</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  )
}
