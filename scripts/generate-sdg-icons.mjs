import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const sdgDir = join(root, 'public', 'sdg')
const iconsDir = join(root, 'public', 'icons')

const glyphs = {
  1: '<circle cx="0" cy="-10" r="9"/><ellipse cx="0" cy="10" rx="18" ry="7"/><ellipse cx="0" cy="20" rx="18" ry="7" opacity="0.7"/>',
  2: '<path d="M0 22 V-14" stroke-width="4" stroke="#fff" fill="none"/><path d="M0 -12 q12 4 12 16 q-12 -2 -12 -16z"/><path d="M0 -12 q-12 4 -12 16 q12 -2 12 -16z"/><path d="M0 4 q12 4 12 16 q-12 -2 -12 -16z"/>',
  3: '<path d="M-22 4 h10 l5 -12 l7 22 l6 -14 h16" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>',
  4: '<path d="M-22 -12 h20 v26 h-20z" opacity="0.85"/><path d="M2 -12 h20 v26 h-20z"/><rect x="-3" y="-16" width="6" height="34" rx="2"/>',
  5: '<circle cx="0" cy="-8" r="12" fill="none" stroke="#fff" stroke-width="5"/><rect x="-3" y="6" width="6" height="18" rx="2"/><rect x="-12" y="12" width="24" height="6" rx="2"/>',
  6: '<path d="M0 -22 C14 -6 20 2 20 10 a20 20 0 0 1 -40 0 c0 -8 6 -16 20 -32z"/>',
  7: '<circle cx="0" cy="0" r="11"/><g stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M0 -24 V-17"/><path d="M0 17 V24"/><path d="M-24 0 H-17"/><path d="M17 0 H24"/><path d="M-17 -17 l5 5"/><path d="M12 12 l5 5"/><path d="M17 -17 l-5 5"/><path d="M-12 12 l-5 5"/></g>',
  8: '<rect x="-22" y="4" width="11" height="18" rx="2"/><rect x="-6" y="-6" width="11" height="28" rx="2"/><rect x="10" y="-18" width="11" height="40" rx="2"/>',
  9: '<circle cx="0" cy="0" r="9" fill="none" stroke="#fff" stroke-width="6"/><g><rect x="-4" y="-26" width="8" height="9" rx="2"/><rect x="-4" y="17" width="8" height="9" rx="2"/><rect x="-26" y="-4" width="9" height="8" rx="2"/><rect x="17" y="-4" width="9" height="8" rx="2"/></g>',
  10: '<rect x="-20" y="-12" width="40" height="7" rx="3"/><rect x="-20" y="4" width="40" height="7" rx="3"/><path d="M0 -26 l8 9 h-16z"/><path d="M0 26 l8 -9 h-16z"/>',
  11: '<rect x="-24" y="0" width="14" height="22" rx="2"/><rect x="-6" y="-10" width="14" height="32" rx="2"/><rect x="12" y="6" width="12" height="16" rx="2"/><path d="M-6 -10 l7 -10 l7 10z"/>',
  12: '<path d="M0 -24 l10 18 h-20z"/><path d="M20 12 l-10 -18 l-8 5z" opacity="0.85"/><path d="M-20 12 l10 -18 l8 5z" opacity="0.85"/><rect x="-16" y="14" width="32" height="7" rx="3"/>',
  13: '<circle cx="0" cy="0" r="20" fill="none" stroke="#fff" stroke-width="5"/><path d="M-20 0 h40" stroke="#fff" stroke-width="4"/><path d="M0 -20 c10 8 10 32 0 40" fill="none" stroke="#fff" stroke-width="4"/><path d="M0 -20 c-10 8 -10 32 0 40" fill="none" stroke="#fff" stroke-width="4"/>',
  14: '<path d="M-24 8 q8 -8 12 0 q8 8 12 0 q8 -8 12 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-14 -12 q14 -12 26 0 q-12 12 -26 0z"/><path d="M12 -12 l10 -6 v12z"/>',
  15: '<rect x="-4" y="0" width="8" height="24" rx="2"/><circle cx="0" cy="-8" r="15"/><circle cx="-13" cy="2" r="9" opacity="0.85"/><circle cx="13" cy="2" r="9" opacity="0.85"/>',
  16: '<rect x="-3" y="-22" width="6" height="42" rx="2"/><rect x="-20" y="-24" width="40" height="6" rx="3"/><circle cx="-16" cy="-4" r="8" fill="none" stroke="#fff" stroke-width="4"/><circle cx="16" cy="-4" r="8" fill="none" stroke="#fff" stroke-width="4"/>',
  17: '<circle cx="-9" cy="0" r="14" fill="none" stroke="#fff" stroke-width="6"/><circle cx="9" cy="0" r="14" fill="none" stroke="#fff" stroke-width="6"/>',
}

const goals = [
  { number: 1, short: 'Pobreza', color: '#E5243B' },
  { number: 2, short: 'Fome zero', color: '#DDA63A' },
  { number: 3, short: 'Saude e bem-estar', color: '#4C9F38' },
  { number: 4, short: 'Educacao', color: '#C5192D' },
  { number: 5, short: 'Igualdade de genero', color: '#FF3A21' },
  { number: 6, short: 'Agua e saneamento', color: '#26BDE2' },
  { number: 7, short: 'Energia limpa', color: '#FCC30B' },
  { number: 8, short: 'Trabalho decente', color: '#A21942' },
  { number: 9, short: 'Industria e inovacao', color: '#FD6925' },
  { number: 10, short: 'Desigualdades', color: '#DD1367' },
  { number: 11, short: 'Cidades sustentaveis', color: '#FD9D24' },
  { number: 12, short: 'Consumo responsavel', color: '#BF8B2E' },
  { number: 13, short: 'Acao climatica', color: '#3F7E44' },
  { number: 14, short: 'Vida na agua', color: '#0A97D9' },
  { number: 15, short: 'Vida terrestre', color: '#56C02B' },
  { number: 16, short: 'Paz e justica', color: '#00689D' },
  { number: 17, short: 'Parcerias', color: '#19486A' },
]

const customIcons = [
  {
    name: 'custom-mobility',
    glyph:
      '<circle cx="-18" cy="14" r="11" fill="none" stroke="#fff" stroke-width="5"/><circle cx="18" cy="14" r="11" fill="none" stroke="#fff" stroke-width="5"/><path d="M-18 14 l10 -20 h16 l10 20" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><rect x="-6" y="-24" width="18" height="5" rx="2"/>',
  },
  {
    name: 'custom-circular',
    glyph:
      '<path d="M-16 -8 a20 20 0 0 1 32 0" fill="none" stroke="#fff" stroke-width="6"/><path d="M16 8 a20 20 0 0 1 -32 0" fill="none" stroke="#fff" stroke-width="6"/><path d="M16 -12 l6 8 h-14z"/><path d="M-16 12 l-6 -8 h14z"/>',
  },
  {
    name: 'custom-water',
    glyph:
      '<path d="M0 -24 C14 -6 20 2 20 10 a20 20 0 0 1 -40 0 c0 -8 6 -16 20 -34z"/><path d="M-22 20 q8 -8 12 0 q8 8 12 0" fill="none" stroke="#fff" stroke-width="4" opacity="0.8"/>',
  },
  {
    name: 'custom-energy',
    glyph: '<path d="M4 -26 l-18 26 h12 l-4 26 l20 -30 h-13z"/>',
  },
  {
    name: 'custom-waste',
    glyph:
      '<path d="M-16 -12 h32 l-4 34 h-24z" fill="none" stroke="#fff" stroke-width="5"/><rect x="-20" y="-20" width="40" height="6" rx="3"/><rect x="-5" y="-27" width="10" height="6" rx="2"/>',
  },
  {
    name: 'custom-nature',
    glyph:
      '<rect x="-3" y="2" width="6" height="24" rx="2"/><path d="M0 -26 l16 26 h-32z"/><path d="M0 -8 l12 18 h-24z"/>',
  },
  {
    name: 'custom-sensor',
    glyph:
      '<circle cx="0" cy="6" r="7"/><path d="M-12 -6 a17 17 0 0 1 24 0" fill="none" stroke="#fff" stroke-width="5"/><path d="M-20 -16 a28 28 0 0 1 40 0" fill="none" stroke="#fff" stroke-width="5"/><rect x="-3" y="12" width="6" height="14" rx="2"/>',
  },
  {
    name: 'custom-community',
    glyph:
      '<circle cx="-14" cy="-8" r="8"/><circle cx="14" cy="-8" r="8"/><circle cx="0" cy="-14" r="9"/><path d="M-26 20 q12 -16 26 -16 q14 0 26 16z"/>',
  },
  {
    name: 'custom-food',
    glyph:
      '<path d="M-16 -24 v20 a6 6 0 0 0 12 0 v-20" fill="none" stroke="#fff" stroke-width="5"/><path d="M-10 -4 v28" stroke="#fff" stroke-width="5"/><path d="M12 -24 q10 6 10 18 q0 8 -10 8 v22" fill="none" stroke="#fff" stroke-width="5"/>',
  },
  {
    name: 'custom-innovation',
    glyph:
      '<circle cx="0" cy="-6" r="14" fill="none" stroke="#fff" stroke-width="5"/><rect x="-7" y="10" width="14" height="6" rx="2"/><rect x="-5" y="19" width="10" height="5" rx="2"/><path d="M0 -26 v-6M-18 -20 l-4 -4M18 -20 l4 -4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  },
  {
    name: 'custom-climate',
    glyph:
      '<circle cx="-8" cy="-10" r="10"/><path d="M-24 10 h34 a10 10 0 0 0 0 -20 a14 14 0 0 0 -26 4 a9 9 0 0 0 -8 16z" opacity="0.85"/><path d="M-16 20 v6M0 20 v8M14 20 v5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  },
  {
    name: 'custom-health',
    glyph:
      '<path d="M0 22 C-26 4 -26 -20 -10 -20 C-3 -20 0 -14 0 -14 C0 -14 3 -20 10 -20 C26 -20 26 4 0 22z"/>',
  },
]

function wrap(text, maxChars) {
  const words = text.split(' ')
  const lines = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word

    if (candidate.length > maxChars && current) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  }

  if (current) lines.push(current)

  return lines.slice(0, 3)
}

function sdgSvg(goal) {
  const lines = wrap(goal.short, 16)
  const startY = 128 - 12 - (lines.length - 1) * 13

  const label = lines
    .map(
      (line, index) =>
        `<text x="12" y="${startY + index * 13}" font-family="Inter, Segoe UI, sans-serif" font-size="11" font-weight="600" fill="#ffffff">${line}</text>`,
    )
    .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="ODS ${goal.number}">
<rect width="128" height="128" rx="14" fill="${goal.color}"/>
<text x="12" y="34" font-family="Inter, Segoe UI, sans-serif" font-size="24" font-weight="700" fill="#ffffff">${String(goal.number).padStart(2, '0')}</text>
<g transform="translate(90 40) scale(0.72)" fill="#ffffff">${glyphs[goal.number]}</g>
${label}
</svg>
`
}

function customSvg(icon) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="${icon.name}">
<g transform="translate(64 64) scale(1.5)" fill="#ffffff">${icon.glyph}</g>
</svg>
`
}

mkdirSync(sdgDir, { recursive: true })
mkdirSync(iconsDir, { recursive: true })

for (const goal of goals) {
  writeFileSync(join(sdgDir, `sdg-${goal.number}.svg`), sdgSvg(goal), 'utf8')
}

for (const icon of customIcons) {
  writeFileSync(join(iconsDir, `${icon.name}.svg`), customSvg(icon), 'utf8')
}

process.stdout.write(
  `generated ${goals.length} SDG icons and ${customIcons.length} category icons\n`,
)
