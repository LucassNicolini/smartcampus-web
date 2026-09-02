import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <header
      className={cn(
        'bg-background/95 sticky top-0 z-30 flex shrink-0 flex-wrap items-center gap-3 border-b px-4 py-3 backdrop-blur',
        className,
      )}
    >
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-1 !h-8" />

      <div className="min-w-56 flex-1">
        <h1 className="line-clamp-2 text-base leading-tight font-semibold tracking-tight wrap-anywhere">
          {title}
        </h1>
        {description ? (
          <p className="text-muted-foreground mt-0.5 line-clamp-2 text-sm leading-snug wrap-anywhere">
            {description}
          </p>
        ) : null}
      </div>

      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}

export function PageShell({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <>
      <PageHeader title={title} description={description} actions={actions} />
      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">{children}</div>
    </>
  )
}
