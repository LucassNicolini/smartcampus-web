import { apiRequest } from './api-client'

export type UploadTarget = 'university-map' | 'category-icon'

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

  const payload = await apiRequest<UploadedFile>('/uploads/file', {
    method: 'POST',
    body: form,
    token: input.token,
  })

  if (typeof payload?.publicUrl !== 'string') {
    throw new Error('Não foi possível obter o endereço da imagem enviada.')
  }

  return payload.publicUrl
}
