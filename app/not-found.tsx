import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="text-muted-foreground">Confira o endereço ou volte à página inicial.</p>
      <Button asChild>
        <Link href="/">Voltar à página inicial</Link>
      </Button>
    </main>
  )
}
