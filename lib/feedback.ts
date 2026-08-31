import { toast } from 'sonner'
import { ApiError } from '@/lib/api-client'

export type SubmitResult<T> = { ok: true; data: T } | { ok: false }

export async function submitWithToast<T>(
  action: () => Promise<T>,
  messages: { loading: string; success: string | ((data: T) => string); error?: string },
): Promise<SubmitResult<T>> {
  const toastId = toast.loading(messages.loading)

  try {
    const data = await action()
    toast.success(
      typeof messages.success === 'function' ? messages.success(data) : messages.success,
      { id: toastId },
    )

    return { ok: true, data }
  } catch (error) {
    const message =
      error instanceof ApiError || error instanceof Error
        ? error.message
        : (messages.error ?? 'Não foi possível concluir a operação.')

    toast.error(message, { id: toastId })

    return { ok: false }
  }
}
