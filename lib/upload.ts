import { apiRequest } from './api-client'

export type UploadTarget =
  | 'university-map'
  | 'university-logo'
  | 'university-login-image'
  | 'university-favicon'
  | 'category-icon'
  | 'activity-cover'

export type PresignResponse = {
  uploadUrl: string
  key: string
  publicUrl: string
  expiresIn: number
}

export async function uploadFile(input: {
  file: File
  target: UploadTarget
  token: string | null
}): Promise<string> {
  const presign = await apiRequest<PresignResponse>('/uploads/presign', {
    method: 'POST',
    token: input.token,
    body: {
      target: input.target,
      fileName: input.file.name,
      contentType: input.file.type,
      size: input.file.size,
    },
  })

  const response = await fetch(presign.uploadUrl, {
    method: 'PUT',
    headers: { 'content-type': input.file.type },
    body: input.file,
  })

  if (!response.ok) {
    throw new Error('Não foi possível enviar o arquivo para o bucket')
  }

  return presign.publicUrl
}
