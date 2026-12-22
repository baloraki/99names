import { absoluteUrl, getLocalizedNamePath } from './seo'
import type { Language } from '@/types/language'
import type { NameEntry } from '@/types/name'

export type ShareCard = Readonly<{
  id: number
  slug: string
  arabic: string
  title: string
  meaning: string
  url: string
}>

export function shareCard(name: NameEntry, locale: Language): ShareCard {
  return {
    id: name.id, slug: name.slug, arabic: name.arabic,
    title: name.transliteration[locale], meaning: name.meanings[locale],
    url: absoluteUrl(getLocalizedNamePath(locale, name.slug)),
  }
}

export function shareMessage(card: ShareCard, note: string) {
  return [
    card.arabic, card.title, card.meaning, note.trim(), card.url,
  ].filter(Boolean).join('\n')
}

const WIDTH = 1080
const HEIGHT = 1920
const CENTER = WIDTH / 2
const MAX_WIDTH = 864

function lines(ctx: CanvasRenderingContext2D, value: string, y: number, size: number) {
  ctx.font = `${size}px system-ui, sans-serif`
  const rows: string[] = []
  let line = ''
  for (const word of value.trim().split(/\s+/)) {
    const next = `${line} ${word}`.trim()
    if (line && ctx.measureText(next).width > MAX_WIDTH) {
      rows.push(line)
      line = word
    } else {
      line = next
    }
  }
  rows.push(line)
  const step = Math.min(size * 1.45, 290 / rows.length)
  rows.forEach((row, i) => {
    ctx.fillText(row, CENTER, y + (i - (rows.length - 1) / 2) * step, MAX_WIDTH)
  })
}

// All drawing stays in the browser. Never send a personal note to the OG endpoint.
export async function drawCard(canvas: HTMLCanvasElement, card: ShareCard, note: string) {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Canvas unavailable')
  }
  const arabic = getComputedStyle(document.documentElement).getPropertyValue('--font-arabic').trim() || 'serif'
  const font = `132px ${arabic}`
  await document.fonts.load(font, card.arabic)
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const bg = ctx.createRadialGradient(CENTER, 670, 0, CENTER, 670, 1390)
  bg.addColorStop(0, '#174844')
  bg.addColorStop(1, '#071420')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  ctx.strokeStyle = '#d8b976'
  ctx.lineWidth = 2
  ctx.strokeRect(54, 54, WIDTH - 108, HEIGHT - 108)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#edce92'
  lines(ctx, `${String(card.id).padStart(2, '0')}   /   99`, 266, 40)
  ctx.save()
  ctx.translate(CENTER, 638)
  ctx.globalAlpha = 0.25
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 12)
    ctx.strokeRect(-222, -222, 444, 444)
  }
  ctx.restore()
  ctx.font = font
  ctx.direction = 'rtl'
  ctx.fillStyle = '#fff8e7'
  ctx.fillText(card.arabic, CENTER, 650, MAX_WIDTH)
  ctx.direction = 'ltr'
  ctx.font = 'bold 75px Georgia, serif'
  ctx.fillText(card.title, CENTER, 1030, MAX_WIDTH)
  ctx.fillStyle = '#edce92'
  lines(ctx, card.meaning, 1210, 46)
  ctx.fillStyle = '#fff8e7'
  lines(ctx, note, 1490, 40)
  ctx.fillStyle = '#edce92'
  lines(ctx, new URL(card.url).hostname, 1695, 38)
}
