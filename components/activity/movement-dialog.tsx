'use client'

import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Loader2 } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DatePicker, toDateValue } from '@/components/shared/date-picker'
import { useCreateMovement } from '@/hooks/use-queries'
import { submitWithToast } from '@/lib/feedback'
import { formErrorMap } from '@/lib/form-validation'

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Informe um nome com ao menos 3 caracteres')
    .max(80, 'O nome aceita até 80 caracteres'),
  description: z
    .string()
    .trim()
    .min(3, 'Informe uma descrição com ao menos 3 caracteres')
    .max(400, 'A descrição aceita até 400 caracteres'),
  quantity: z
    .string()
    .trim()
    .min(1, 'Informe a quantidade')
    .refine(
      (value) => Number(value.replace(',', '.')) > 0,
      'A quantidade precisa ser maior que zero',
    ),
  movedAt: z.string().min(1, 'Informe a data em que a ação foi feita'),
})

type FormValues = z.infer<typeof schema>

const FORM_ID = 'movement-form'

function emptyValues(): FormValues {
  return { name: '', description: '', quantity: '', movedAt: toDateValue(new Date()) }
}

export function MovementDialog({
  activity,
  open,
  onOpenChange,
}: {
  activity: { id: string; title: string } | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createMovement = useCreateMovement()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema, { errorMap: formErrorMap }),
    defaultValues: emptyValues(),
  })

  useEffect(() => {
    if (open) reset(emptyValues())
  }, [open, reset])

  const onSubmit = handleSubmit(async (values) => {
    if (!activity) return

    const result = await submitWithToast(
      () =>
        createMovement.mutateAsync({
          activityId: activity.id,
          body: {
            name: values.name,
            description: values.description,
            quantity: Number(values.quantity.replace(',', '.')),
            movedAt: values.movedAt,
          },
        }),
      { loading: 'Lançando a movimentação...', success: 'Movimentação adicionada.' },
    )

    if (result.ok) onOpenChange(false)
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Movimentar ação</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            Registre o que foi feito em {activity?.title ?? 'esta ação'}.
          </DialogDescription>
        </DialogHeader>

        <form id={FORM_ID} onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="movement-name">Nome</Label>
            <Input
              id="movement-name"
              maxLength={80}
              placeholder="Plantio de mudas"
              aria-invalid={Boolean(errors.name)}
              {...register('name')}
            />
            {errors.name ? <p className="text-destructive text-sm">{errors.name.message}</p> : null}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="movement-description">Descrição</Label>
            <Textarea
              id="movement-description"
              rows={4}
              maxLength={400}
              placeholder="Mudas nativas plantadas no canteiro ao lado do Bloco A"
              aria-invalid={Boolean(errors.description)}
              {...register('description')}
            />
            {errors.description ? (
              <p className="text-destructive text-sm">{errors.description.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="movement-quantity">Quantidade</Label>
            <Input
              id="movement-quantity"
              inputMode="decimal"
              placeholder="0"
              aria-invalid={Boolean(errors.quantity)}
              {...register('quantity')}
            />
            {errors.quantity ? (
              <p className="text-destructive text-sm">{errors.quantity.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="movement-date">Data</Label>
            <DatePicker
              id="movement-date"
              value={watch('movedAt')}
              onChange={(value) => setValue('movedAt', value, { shouldValidate: true })}
              placeholder="Selecione a data"
            />
            {errors.movedAt ? (
              <p className="text-destructive text-sm">{errors.movedAt.message}</p>
            ) : null}
          </div>
        </form>

        <DialogFooter>
          <Button type="submit" form={FORM_ID} disabled={createMovement.isPending || !activity}>
            {createMovement.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Adicionar movimentação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
