import { getDict } from '@/lib/i18n'
import type { Language } from '@/types/language'

// Only register licensed, reviewed local recordings. No synthetic recitation or external requests.
const recordings: Readonly<Partial<Record<string, `/audio/${string}.mp3`>>> = {}

export function PronunciationAudio({ slug, language }: { slug: string; language: Language }) {
  const src = recordings[slug]
  if (!src) {
    return null
  }
  return (
    <audio key={slug} preload="none" className="max-w-full" data-no-swipe controls
      src={src} aria-label={getDict(language).learn.audioLabel} />
  )
}
