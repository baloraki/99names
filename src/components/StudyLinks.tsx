import Link from 'next/link'
import { getLocalizedSeoPath, getLocalizedStaticPath } from '@/lib/seo'
import type { Language } from '@/types/language'

const labels = {
  de: ['Was ist Asma ul Husna?', 'Lernkarten als PDF'],
  tr: ['Esmaül Hüsna nedir?', 'PDF öğrenme kartları'],
  en: ['What is Asma ul Husna?', 'Printable PDF cards'],
} as const

export function StudyLinks({ locale }: { locale: Language }) {
  const [about, cards] = labels[locale]
  return (
    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium underline underline-offset-4">
      <Link href={getLocalizedSeoPath('asma', locale)}>{about}</Link>
      <Link href={getLocalizedStaticPath('cards', locale)}>{cards}</Link>
    </div>
  )
}
