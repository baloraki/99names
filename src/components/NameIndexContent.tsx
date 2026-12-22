"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { useNameSearch } from '@/hooks/useNameSearch'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { LearningProgressWidget } from '@/components/LearningProgressWidget'
import { names } from '@/data/names'
import { getLocalizedNamePath, getLocalizedNamesPath } from '@/lib/seo'
import { breadcrumbJsonLd, itemListJsonLd } from '@/lib/structuredData'
import type { Language } from '@/types/language'
import { StudyLinks } from './StudyLinks'

const copy = {
  en: {
    eyebrow: 'Asma ul Husna reference',
    title: '99 Names of Allah with Meaning',
    intro: 'Search by name, number or meaning. Open a card to read the Arabic, explore its meaning and find a personal dua example.',
    source: 'Source-aware note: this is a learning aid using a common study sequence. It should be reviewed by qualified people before public religious reliance.',
    breadcrumbs: ['Home', 'Names'],
    open: 'Open meaning',
  },
  de: {
    eyebrow: 'Asma ul Husna Deutsch',
    title: 'Die 99 Namen Allahs mit Bedeutung',
    intro: 'Suche nach Name, Nummer oder Bedeutung. Jede Karte zeigt dir die arabische Schreibweise, eine Erklärung und ein Dua-Beispiel.',
    source: 'Quellenbewusster Hinweis: Diese App ist eine Lernhilfe und ersetzt keine fachkundige religiöse Prüfung.',
    breadcrumbs: ['Start', 'Namen'],
    open: 'Bedeutung öffnen',
  },
  tr: {
    eyebrow: 'Esmaül Hüsna anlamları',
    title: "Allah'ın 99 İsmi ve Anlamları",
    intro: 'İsme, numaraya veya anlama göre ara. Arapça yazılışı, açıklamayı ve dua örneğini görmek için bir kart seç.',
    source: 'Kaynak bilinci notu: Bu uygulama bir öğrenme yardımcısıdır ve uzman dini incelemenin yerine geçmez.',
    breadcrumbs: ['Ana Sayfa', 'İsimler'],
    open: 'Anlamı aç',
  },
} as const

export function NameIndexContent({ locale }: { locale: Language }) {
  const { searchTerm, setSearchTerm, debouncedSearchTerm, filteredNames } = useNameSearch(names, locale)
  const text = copy[locale]
  const listPath = getLocalizedNamesPath(locale)
  const breadcrumbItems = [
    { href: locale === 'en' ? '/' : `/${locale}`, label: text.breadcrumbs[0] },
    { href: listPath, label: text.breadcrumbs[1] },
  ]

  return (
    <div lang={locale} className="space-y-8">
      <JsonLd data={itemListJsonLd(filteredNames, locale)} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems.map((item) => ({ name: item.label, path: item.href })))} />
      <Breadcrumbs items={breadcrumbItems} />
      <section className="space-y-5">
        <p className="text-sm uppercase tracking-[0.22em] text-gold">{text.eyebrow}</p>
        <h1 className="max-w-4xl text-4xl font-semibold leading-tight md:text-5xl">{text.title}</h1>
        <p className="leading-7 text-muted">{text.intro}</p>
        <StudyLinks locale={locale} />
      </section>
      <section className="space-y-4">
        <div className="sticky top-[4.25rem] z-20 rounded-lg border border-white/10 bg-background/95 p-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:top-[4.5rem]">
          <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-surface px-3 py-2">
            <span aria-hidden="true" className="text-gold-muted">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </span>
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={locale === 'de' ? 'Namen suchen …' : locale === 'tr' ? 'İsim ara…' : 'Search names…'}
              className="w-full bg-transparent text-base text-primary outline-none placeholder:text-muted"
              aria-label={locale === 'de' ? 'Namen durchsuchen' : locale === 'tr' ? 'İsimlerde ara' : 'Search names'}
            />
            {searchTerm.trim().length > 0 ? (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="rounded-md p-1 text-muted transition hover:bg-white/10 hover:text-primary focus:outline-none focus:ring-2 focus:ring-gold"
                aria-label={locale === 'de' ? 'Suche löschen' : locale === 'tr' ? 'Aramayı temizle' : 'Clear search'}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            ) : null}
          </div>
        </div>

        {filteredNames.length === 0 ? (
          <div className="rounded-lg border border-white/10 bg-surface p-6 text-sm text-muted">
            <p className="mb-1 text-base font-medium text-primary">
              {locale === 'de' ? 'Keine Namen gefunden für' : locale === 'tr' ? 'İsim bulunamadı:' : 'No names found for'} &quot;{debouncedSearchTerm}&quot;.
            </p>
            <p>
              {locale === 'de'
                ? 'Versuche nach einer anderen Bedeutung, Transliteration oder arabischen Schreibweise zu suchen.'
                : locale === 'tr'
                  ? 'Farklı bir anlam, transliterasyon veya Arapça yazılış aramayı deneyin.'
                  : 'Try searching for a different meaning, transliteration, or Arabic spelling.'}
            </p>
          </div>
        ) : null}
      </section>
      <motion.ol layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false}>
          {filteredNames.map((name) => (
            <motion.li
              key={name.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              transition={{ duration: 0.3 }}
            >
              <Link
                href={getLocalizedNamePath(locale, name.slug)}
                className="group block h-full rounded-lg border border-white/10 bg-surface p-4 shadow-[0_18px_60px_rgba(0,0,0,0.22)] transition hover:border-gold/50 hover:bg-surface-soft focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-background"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-gold-muted">#{name.id.toString().padStart(2, '0')}</span>
                  <span className="text-xs font-semibold text-gold">{text.open}</span>
                </div>
                <span className="mt-4 block text-right font-arabic text-4xl leading-tight text-primary" lang="ar" dir="rtl">
                  {name.arabic}
                </span>
                <span className="mt-4 block text-xl font-semibold text-primary">{name.transliteration[locale]}</span>
                <span className="mt-1 block text-sm leading-6 text-muted">{name.meanings[locale]}</span>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ol>
      <p className="text-sm text-muted">{text.source}</p>
      <LearningProgressWidget locale={locale} />
    </div>
  )
}
