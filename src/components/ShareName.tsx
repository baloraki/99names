'use client'

import { useEffect, useRef, useState } from 'react'
import { downloadBlob } from '@/lib/download'
import { drawCard, shareMessage, type ShareCard } from '@/lib/shareCard'
import type { Language } from '@/types/language'

const labels = {
  de: {
    share: 'Namen teilen', download: 'Story als PNG', note: 'Persönlicher Gruss (optional)',
    friday: 'Einen gesegneten Freitag!', copy: 'Text kopieren', copied: 'Kopiert',
    error: 'Bild konnte nicht erstellt werden.', failed: 'Bitte den Text manuell kopieren.',
  },
  en: {
    share: 'Share this name', download: 'Save story as PNG', note: 'Personal message (optional)',
    friday: 'Jumu’ah Mubarak!', copy: 'Copy text', copied: 'Copied',
    error: 'Could not create the image.', failed: 'Please copy the text manually.',
  },
  tr: {
    share: 'İsmi paylaş', download: 'Hikâyeyi PNG olarak indir', note: 'Kişisel mesaj (isteğe bağlı)',
    friday: 'Hayırlı cumalar!', copy: 'Metni kopyala', copied: 'Kopyalandı',
    error: 'Görsel oluşturulamadı.', failed: 'Lütfen metni elle kopyala.',
  },
} as const

export function ShareName({ card, locale }: { card: ShareCard; locale: Language }) {
  const [open, setOpen] = useState(false)
  const text = labels[locale]
  return (
    <details className="mt-6 border-t border-gold/30 pt-4" onToggle={e => setOpen(e.currentTarget.open)}>
      <summary className="cursor-pointer font-semibold">{text.share}</summary>
      {open && <Editor key={card.url} card={card} locale={locale} />}
    </details>
  )
}

function Editor({ card, locale }: { card: ShareCard; locale: Language }) {
  const text = labels[locale]
  const canvas = useRef<HTMLCanvasElement>(null)
  const [note, setNote] = useState('')
  const [status, setStatus] = useState('')
  const [image, setImage] = useState<Blob | null>(null)
  const message = shareMessage(card, note)

  useEffect(() => {
    const surface = canvas.current
    if (!surface) {
      return
    }
    let cancelled = false
    async function render(target: HTMLCanvasElement) {
      try {
        const buffer = document.createElement('canvas')
        await drawCard(buffer, card, note)
        if (cancelled) {
          return
        }
        target.getContext('2d')?.drawImage(buffer, 0, 0)
        buffer.toBlob(blob => {
          if (!cancelled) {
            setImage(blob)
            if (!blob) {
              setStatus(text.error)
            }
          }
        })
      } catch {
        if (!cancelled) {
          setStatus(text.error)
        }
      }
    }
    void render(surface)
    return () => { cancelled = true }
  }, [card, note, text])

  function edit(value: string) {
    if (value !== note) {
      setImage(null)
      setStatus('')
      setNote(value)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setStatus(text.copied)
    } catch {
      setStatus(text.failed)
    }
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-6">
      <canvas width={1080} height={1920} ref={canvas} role="img" aria-label={message}
        className="mx-auto aspect-[9/16] w-40 rounded-lg" />
      <div className="min-w-0 flex-1 basis-64 space-y-4">
        <label className="block text-sm">{text.note}
          <input value={note} maxLength={100} onChange={e => edit(e.target.value)}
            className="mt-2 block w-full rounded-lg border border-gold/40 bg-background p-3 text-base" />
        </label>
        <button type="button" className="underline underline-offset-4" onClick={() => edit(text.friday)}>{text.friday}</button>
        <div className="flex flex-wrap gap-2">
          <a className="btn-primary" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <button type="button" className="btn-secondary" onClick={copy}>{text.copy}</button>
          <button type="button" className="btn-secondary" disabled={!image}
            onClick={() => image && downloadBlob(image, `LearnHusna-${card.slug}-${locale}.png`)}>{text.download}</button>
        </div>
        <p role="status" className="text-sm">{status}</p>
        {status === text.failed && <textarea className="w-full bg-background" readOnly value={message} aria-label={text.copy} />}
      </div>
    </div>
  )
}
