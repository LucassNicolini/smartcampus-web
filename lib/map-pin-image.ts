import { FALLBACK_MAP_IMAGE } from '@/components/map/campus-map'

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    // A imagem vem da API (outra origem); sem isso o canvas fica bloqueado para exportar.
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Não foi possível carregar a imagem do mapa.'))
    image.src = src
  })
}

function drawPin(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  const radius = size / 2
  const centerY = y - size * 0.95

  context.save()
  context.shadowColor = 'rgba(0, 0, 0, 0.35)'
  context.shadowBlur = size * 0.35
  context.shadowOffsetY = size * 0.08

  // Gota: círculo com a ponta encostando no ponto marcado.
  context.beginPath()
  context.moveTo(x, y)
  context.bezierCurveTo(
    x - radius * 0.35,
    centerY + radius * 0.9,
    x - radius,
    centerY + radius * 0.45,
    x - radius,
    centerY,
  )
  context.arc(x, centerY, radius, Math.PI, 0)
  context.bezierCurveTo(
    x + radius,
    centerY + radius * 0.45,
    x + radius * 0.35,
    centerY + radius * 0.9,
    x,
    y,
  )
  context.closePath()
  context.fillStyle = color
  context.fill()
  context.restore()

  context.lineWidth = Math.max(2, size * 0.09)
  context.strokeStyle = '#ffffff'
  context.stroke()

  context.beginPath()
  context.arc(x, centerY, radius * 0.38, 0, Math.PI * 2)
  context.fillStyle = '#ffffff'
  context.fill()
}

/**
 * Gera um PNG com a imagem do mapa do campus e o pin do projeto, no tamanho original do mapa,
 * e baixa o arquivo no navegador.
 */
export async function downloadPinnedMapImage({
  mapImageUrl,
  mapX,
  mapY,
  color,
  fileName,
}: {
  mapImageUrl?: string | null
  mapX: number
  mapY: number
  color: string
  fileName: string
}): Promise<void> {
  const image = await loadImage(mapImageUrl ?? FALLBACK_MAP_IMAGE)

  const width = image.naturalWidth || 1600
  const height = image.naturalHeight || 1000

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) throw new Error('O navegador não conseguiu gerar a imagem.')

  context.drawImage(image, 0, 0, width, height)
  drawPin(context, (mapX / 100) * width, (mapY / 100) * height, Math.max(28, width * 0.035), color)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Não foi possível gerar a imagem do mapa.')

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
