'use client'

import { UnoescBrand } from '@/components/shared/unoesc-brand'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { formErrorMap } from '@/lib/form-validation'
import { cn } from '@/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { getSession, signIn } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email('Informe um e-mail válido'),
  password: z.string().min(6, 'A senha deve ter ao menos 6 caracteres'),
})

type FormValues = z.infer<typeof schema>

export function LoginForm({ className }: { className?: string }) {
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/'
  const [formError, setFormError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema, { errorMap: formErrorMap }),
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
                <UnoescBrand logoClassName="size-12" nameClassName="w-36" />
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
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="pr-10"
                    aria-invalid={Boolean(errors.password)}
                    {...register('password')}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-1/2 right-1 size-8 -translate-y-1/2"
                    aria-label={showPassword ? 'Ocultar senha' : 'Visualizar senha'}
                    aria-controls="password"
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                </div>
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
                  Ver o mapa público das atividades
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>

          <div className="relative hidden border-l border-zinc-300 bg-[#E6E6E7] md:block">
            <div className="absolute inset-0 flex items-center justify-center p-8">
              <Image
                src="/brand/unoesc-logo.png"
                alt="Unoesc"
                width={444}
                height={351}
                className="h-32 w-auto object-contain lg:h-40"
                unoptimized
                priority
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
