'use client'

import { Button } from '@/components/ui/button'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Não foi possível carregar esta página</h1>
      <p className="text-muted-foreground">Tente carregar a página novamente.</p>
      <Button onClick={reset}>Tentar novamente</Button>
    </main>
  )
}
