import { API_URL, ApiError } from './api-client'

export type UploadTarget = 'university-map' | 'university-logo' | 'category-icon' | 'activity-cover'

export type UploadedFile = {
  key: string
  publicUrl: string
  storage: 'r2' | 'local'
  contentType: string
  size: number
}

export async function uploadFile(input: {
  file: File
  target: UploadTarget
  token: string | null
}): Promise<string> {
  const form = new FormData()
  form.append('target', input.target)
  form.append('file', input.file, input.file.name)

  const response = await fetch(`${API_URL}/uploads/file`, {
    method: 'POST',
    headers: input.token ? { authorization: `Bearer ${input.token}` } : undefined,
    body: form,
  })

  const payload = (await response.json().catch(() => null)) as
    | UploadedFile
    | { message?: string }
    | null

  if (!response.ok || !payload || !('publicUrl' in payload)) {
    throw new ApiError(
      payload && 'message' in payload && payload.message
        ? payload.message
        : 'Não foi possível enviar a imagem',
      response.status,
    )
  }

  return payload.publicUrl
}
