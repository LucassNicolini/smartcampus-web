import { Skeleton } from '@/components/ui/skeleton'

export default function LoginLoading() {
  return (
    <main className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm space-y-4 md:max-w-4xl">
        <Skeleton className="h-[520px] w-full rounded-xl" />
        <Skeleton className="mx-auto h-4 w-64" />
      </div>
    </main>
  )
}
