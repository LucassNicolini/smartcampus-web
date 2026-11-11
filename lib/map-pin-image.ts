import { FALLBACK_MAP_IMAGE } from '@/components/map/campus-map'

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    // A imagem do mapa pode vir de outra origem.
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Não foi possível carregar a imagem do mapa.'))
    image.src = src
  })
}

function drawLabel(
  context: CanvasRenderingContext2D,
  label: HTMLElement,
  x: number,
  y: number,
  scale: number,
) {
  const rect = label.getBoundingClientRect()
  const style = getComputedStyle(label)

  context.save()
  context.beginPath()
  context.roundRect(x, y, rect.width, rect.height, parseFloat(style.borderTopLeftRadius))
  context.fillStyle = style.backgroundColor
  context.shadowColor = 'rgb(0 0 0 / 0.15)'
  context.shadowBlur = 6 * scale
  context.shadowOffsetY = 3 * scale
  context.fill()
  context.restore()
  context.strokeStyle = style.borderTopColor
  context.lineWidth = parseFloat(style.borderTopWidth)
  context.stroke()

  // Lê as quebras produzidas pelo próprio rótulo do mapa, inclusive em palavras longas.
  const range = document.createRange()
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  for (const element of label.querySelectorAll<HTMLElement>('[data-pin-text]')) {
    const text = element.firstChild
    if (!(text instanceof Text)) continue
    const lines = new Map<number, string>()
    let offset = 0
    for (const character of text.data) {
      range.setStart(text, offset)
      offset += character.length
      range.setEnd(text, offset)
      const bounds = range.getBoundingClientRect()
      const center = bounds.top + bounds.height / 2
      lines.set(center, (lines.get(center) ?? '') + character)
    }

    const textStyle = getComputedStyle(element)
    context.fillStyle = textStyle.color
    context.font = `${textStyle.fontWeight} ${textStyle.fontSize} ${textStyle.fontFamily}`
    for (const [center, line] of lines) {
      context.fillText(line.trim(), x + rect.width / 2, y + center - rect.top)
    }
  }
}

async function drawMarker(
  context: CanvasRenderingContext2D,
  marker: HTMLElement,
  x: number,
  y: number,
) {
  const head = marker.querySelector<HTMLElement>('[data-pin-part="head"]')
  const tip = marker.querySelector<HTMLElement>('[data-pin-part="tip"]')
  const label = marker.querySelector<HTMLElement>('[data-pin-part="label"]')
  const glyph = head?.querySelector('svg')
  if (!head || !tip || !label || !glyph) throw new Error('Não foi possível encontrar o pin.')

  const markerRect = marker.getBoundingClientRect()
  const headRect = head.getBoundingClientRect()
  const tipRect = tip.getBoundingClientRect()
  const labelRect = label.getBoundingClientRect()
  const glyphRect = glyph.getBoundingClientRect()
  const headStyle = getComputedStyle(head)
  const tipStyle = getComputedStyle(tip)
  const iconSvg = glyph.cloneNode(true) as SVGSVGElement
  iconSvg.setAttribute('stroke', getComputedStyle(glyph).color)
  const icon = await loadImage(
    `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(iconSvg))}`,
  )

  const anchorX = markerRect.left + markerRect.width / 2
  const anchorY = markerRect.bottom
  const { width, height } = context.canvas
  const scale = width / 1200
  context.save()
  context.translate(x, y)
  context.scale(scale, scale)

  const radius = headRect.width / 2
  const rim = (parseFloat(headStyle.borderTopWidth) * headRect.width) / head.offsetWidth
  context.save()
  context.beginPath()
  context.arc(
    headRect.left + radius - anchorX,
    headRect.top + radius - anchorY,
    radius - rim / 2,
    0,
    Math.PI * 2,
  )
  context.fillStyle = headStyle.backgroundColor
  context.strokeStyle = headStyle.borderTopColor
  context.lineWidth = rim
  context.shadowColor = 'rgb(0 0 0 / 0.2)'
  context.shadowBlur = 10 * scale
  context.shadowOffsetY = 4 * scale
  context.fill()
  context.restore()
  context.strokeStyle = headStyle.borderTopColor
  context.lineWidth = rim
  context.stroke()
  context.drawImage(
    icon,
    glyphRect.left - anchorX,
    glyphRect.top - anchorY,
    glyphRect.width,
    glyphRect.height,
  )

  const tipX = tipRect.left + tipRect.width / 2 - anchorX
  const tipY = tipRect.top + tipRect.height / 2 - anchorY
  const halfTip = tipRect.width / 2
  context.beginPath()
  context.moveTo(tipX - halfTip, tipY)
  context.lineTo(tipX, tipY - halfTip)
  context.lineTo(tipX + halfTip, tipY)
  context.lineTo(tipX, tipY + halfTip)
  context.closePath()
  context.fillStyle = tipStyle.backgroundColor
  context.fill()
  const tipBorder = parseFloat(tipStyle.borderBottomWidth)
  context.beginPath()
  context.moveTo(tipX - halfTip + tipBorder / 2, tipY)
  context.lineTo(tipX, tipY + halfTip - tipBorder / Math.SQRT2)
  context.lineTo(tipX + halfTip - tipBorder / 2, tipY)
  context.strokeStyle = tipStyle.borderBottomColor
  context.lineWidth = tipBorder
  context.stroke()

  const margin = 4
  const left = Math.min(
    Math.max(labelRect.left - anchorX, margin - x / scale),
    (width - x) / scale - labelRect.width - margin,
  )
  const below = labelRect.top - anchorY
  const top =
    below + labelRect.height + margin <= (height - y) / scale
      ? below
      : Math.max(margin - y / scale, headRect.top - anchorY - labelRect.height - margin)
  drawLabel(context, label, left, top, scale)
  context.restore()
}

/** Baixa o mapa no tamanho original, com o pin e o rótulo que aparecem no mapa público. */
export async function downloadPinnedMapImage({
  mapImageUrl,
  mapX,
  mapY,
  marker,
  fileName,
}: {
  mapImageUrl?: string | null
  mapX: number
  mapY: number
  marker: HTMLElement
  fileName: string
}): Promise<void> {
  const [image] = await Promise.all([
    loadImage(mapImageUrl ?? FALLBACK_MAP_IMAGE),
    document.fonts.ready,
  ])
  const { naturalWidth: width, naturalHeight: height } = image

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) throw new Error('O navegador não conseguiu gerar a imagem.')

  context.drawImage(image, 0, 0, width, height)
  await drawMarker(context, marker, (mapX / 100) * width, (mapY / 100) * height)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Não foi possível gerar a imagem do mapa.')

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
