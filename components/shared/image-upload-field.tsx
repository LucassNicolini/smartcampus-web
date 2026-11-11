'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { ImageIcon, Loader2, X } from 'lucide-react'
import { useApi } from '@/hooks/use-api'
import { submitWithToast } from '@/lib/feedback'
import { uploadFile, type UploadTarget } from '@/lib/upload'
import { cn } from '@/lib/utils'

const ACCEPT = 'image/png,image/jpeg,image/webp,image/svg+xml'

export function ImageUploadField({
  value,
  onChange,
  target,
  label = 'Selecionar imagem',
  hint,
  previewClassName,
  className,
}: {
  value: string
  onChange: (url: string) => void
  target: UploadTarget
  label?: string
  hint?: string
  previewClassName?: string
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const { token } = useApi()

  const send = async (file: File | undefined) => {
    if (!file) return

    setUploading(true)

    const result = await submitWithToast(() => uploadFile({ file, target, token }), {
      loading: `Enviando ${file.name}...`,
      success: 'Imagem enviada.',
      error: 'Não foi possível enviar a imagem.',
    })

    if (result.ok) onChange(result.data)

    setUploading(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className={cn('space-y-2', className)}>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(event) => void send(event.target.files?.[0])}
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className={cn('relative size-20 shrink-0', previewClassName)}>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            title={value ? 'Clique para trocar a imagem' : label}
            className="bg-muted hover:border-primary/60 relative flex size-full items-center justify-center overflow-hidden rounded-lg border border-dashed transition-colors disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="text-muted-foreground size-5 animate-spin" />
            ) : value ? (
              <Image
                src={value}
                alt="Imagem selecionada"
                fill
                sizes="160px"
                className="object-contain p-1"
                unoptimized
              />
            ) : (
              <ImageIcon className="text-muted-foreground size-5" />
            )}
          </button>

          {value && !uploading ? (
            <button
              type="button"
              onClick={() => onChange('')}
              title="Remover imagem"
              aria-label="Remover imagem"
              className="bg-background text-muted-foreground hover:bg-destructive hover:text-destructive-foreground absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border shadow-sm transition-colors"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <p className="text-muted-foreground max-w-xs text-xs">
          {hint ??
            'Clique no quadro para escolher a imagem no computador (PNG, JPEG, WEBP ou SVG).'}
        </p>
      </div>
    </div>
  )
}
