'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { getSession, signIn } from 'next-auth/react'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const schema = z.object({
  email: z.string().email('Informe um e-mail válido'),
  password: z.string().min(6, 'A senha deve ter ao menos 6 caracteres'),
})

type FormValues = z.infer<typeof schema>

export function LoginForm({ className }: { className?: string }) {
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/'
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)

    const toastId = toast.loading('Entrando...')

    const fail = (message: string) => {
      setFormError(message)
      toast.error(message, { id: toastId })
    }

    try {
      const result = await signIn('credentials', {
        email: values.email,
        password: values.password,
        redirect: false,
      })

      if (!result || result.error) {
        fail('E-mail ou senha inválidos.')
        return
      }

      const session = await getSession()

      if (!session?.user) {
        fail('Não foi possível iniciar a sessão. Tente entrar novamente.')
        return
      }

      toast.success('Bem-vindo ao Smart Campus.', { id: toastId })
      window.location.assign(callbackUrl.startsWith('/') ? callbackUrl : '/')
    } catch {
      fail('Não foi possível falar com o servidor. Tente novamente.')
    }
  })

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={onSubmit} className="p-6 md:p-8" noValidate>
            <FieldGroup>
              <div className="flex flex-col items-center gap-3 text-center">
                <Image
                  src="/brand/smart-campus-logo.svg"
                  alt="Smart Campus"
                  width={200}
                  height={48}
                  className="h-12 w-auto object-contain"
                  unoptimized
                  priority
                />
                <div className="space-y-1">
                  <h1 className="text-2xl font-bold">Entrar no Smart Campus</h1>
                  <p className="text-muted-foreground text-sm text-balance">
                    Use o e-mail institucional cadastrado pela universidade
                  </p>
                </div>
              </div>

              <Field>
                <FieldLabel htmlFor="email">E-mail</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nome@universidade.edu.br"
                  aria-invalid={Boolean(errors.email)}
                  {...register('email')}
                />
                {errors.email ? <FieldError>{errors.email.message}</FieldError> : null}
              </Field>

              <Field>
                <FieldLabel htmlFor="password">Senha</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={Boolean(errors.password)}
                  {...register('password')}
                />
                {errors.password ? <FieldError>{errors.password.message}</FieldError> : null}
              </Field>

              {formError ? (
                <div className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
                  {formError}
                </div>
              ) : null}

              <Field>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
                  Entrar
                </Button>
              </Field>

              <FieldDescription className="text-center">
                <Link href="/map" className="underline underline-offset-4">
                  Ver o mapa público de projetos
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>

          <div className="bg-muted relative hidden md:block">
            <Image
              src="/brand/smart-campus-login.svg"
              alt="Campus da universidade"
              fill
              sizes="(max-width: 768px) 0px, 480px"
              className="object-cover"
              unoptimized
              priority
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
              <p className="text-sm font-semibold text-white">Smart Campus</p>
              <p className="text-xs text-white/80">
                Projetos e ações de sustentabilidade no campus
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
