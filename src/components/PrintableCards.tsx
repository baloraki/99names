import Link from 'next/link'
import { names } from '@/data/names'
import { buildMetadata, getLocalizedStaticPath, getLocalizedNamePath, staticPageAlternates } from '@/lib/seo'
import type { Language } from '@/types/language'
import { PrintButton } from './PrintButton'

const copy = {
  de: {
    title: '99 Namen Allahs zum Ausdrucken – Lernkarten als PDF',
    intro: 'Neun Karten pro A4-Seite mit Arabisch, Umschrift und deutscher Bedeutung. Öffne eine Karte für Quellen und Erklärungen. Wähle im Druckdialog „Als PDF speichern“.',
    action: 'Drucken oder als PDF speichern',
    note: 'Lernhilfe · Kurzfassungen ohne fachliche Prüfung',
  },
  en: {
    title: '99 Names of Allah – Printable PDF flashcards',
    intro: 'Nine cards per A4 sheet with Arabic, transliteration and English meanings. Open a card for sources and explanations. Choose “Save as PDF” in the print dialog.',
    action: 'Print or save as PDF',
    note: 'Study aid · Short meanings without scholarly review',
  },
  tr: {
    title: 'Esmaül Hüsna PDF – Allah’ın 99 ismi ve anlamları',
    intro: 'Her A4 sayfasında Arapça yazılış, okunuş ve Türkçe anlam içeren dokuz kart bulunur. Kaynaklar ve açıklamalar için karta dokun. Yazdırma ekranında “PDF olarak kaydet” seçeneğini seç.',
    action: 'Yazdır veya PDF olarak kaydet',
    note: 'Öğrenme kartları · Kısa anlamlar âlim incelemesinden geçmemiştir',
  },
} as const

export function cardsMetadata(locale: Language) {
  return buildMetadata({
    title: copy[locale].title,
    description: copy[locale].intro,
    path: getLocalizedStaticPath('cards', locale),
    alternates: staticPageAlternates('cards'),
    locale,
  })
}

const PER_SHEET = 9
const sheets = Array.from({ length: Math.ceil(names.length / PER_SHEET) }, (_, i) =>
  names.slice(i * PER_SHEET, (i + 1) * PER_SHEET))

export function PrintableCards({ locale }: { locale: Language }) {
  const text = copy[locale]
  return (
    <div className="print-cards">
      <div className="mb-8 space-y-4 print:hidden">
        <h1 className="text-3xl font-semibold">{text.title}</h1>
        <p className="max-w-3xl leading-7 text-muted">{text.intro}</p>
        <PrintButton label={text.action} />
      </div>
      {sheets.map((sheet, index) => (
        <section className="card-sheet mb-6" key={sheet[0].id}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {sheet.map((name) => (
              <Link key={name.slug} href={getLocalizedNamePath(locale, name.slug)} prefetch={false}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-gold/30 bg-surface p-5 text-center hover:border-gold">
                <span className="text-xs text-muted">LearnHusna · {name.id}/99</span>
                <span className="font-arabic text-4xl leading-relaxed" lang="ar" dir="rtl">{name.arabic}</span>
                <strong className="text-lg">{name.transliteration[locale]}</strong>
                <span className="text-sm">{name.meanings[locale]}</span>
              </Link>
            ))}
          </div>
          <p className="my-3 text-center text-xs text-muted">learnhusna.cc · {text.note} · {index + 1}/{sheets.length}</p>
        </section>
      ))}
    </div>
  )
}
