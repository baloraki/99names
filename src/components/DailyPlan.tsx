'use client'

import Link from 'next/link'
import { useState } from 'react'
import { names } from '@/data/names'
import { useAppState } from '@/hooks/useAppState'
import { downloadBlob } from '@/lib/download'
import { getLocalizedNamePath, getLocalizedSeoPath } from '@/lib/seo'
import { studyCalendar } from '@/lib/studyPlan'
import type { Language } from '@/types/language'

const copy = {
  de: {
    title: '99 Tage · Ein Name pro Tag', open: 'Namen lernen', another: 'Anderes Dua',
    remind: 'Kalenderdatei für 9 Uhr', days: 'Tage', done: 'Alle Namen gelernt · Zum Quiz',
    hint: 'Markiere einen Namen als gelernt, um hier mit dem nächsten weiterzumachen.',
  },
  en: {
    title: '99 days · One name a day', open: 'Learn this name', another: 'Another dua',
    remind: 'Calendar file for 9 am', days: 'days', done: 'All names learned · Take the quiz',
    hint: 'Mark a name as learned to continue here with the next one.',
  },
  tr: {
    title: '99 gün · Her gün bir isim', open: 'İsmi öğren', another: 'Başka dua',
    remind: 'Saat 09.00 için takvim dosyası', days: 'gün', done: 'Tüm isimler tamam · Teste geç',
    hint: 'Burada sıradaki isme geçmek için öğrendiğin ismi işaretle.',
  },
} as const

export function DailyPlan({ locale }: { locale: Language }) {
  const { progress } = useAppState()
  const [preview, setPreview] = useState<number | null>(null)
  const text = copy[locale]
  const open = names.filter(name => !progress.learnedIds.includes(name.id))
  const current = preview === null ? open[0] : names[preview]

  function remind() {
    const data = studyCalendar(locale, open.length, new Date())
    downloadBlob(new Blob([data], { type: 'text/calendar;charset=utf-8' }), 'LearnHusna.ics')
  }

  return (
    <section id="plan" className="scroll-mt-32 space-y-4 rounded-xl border border-gold/30 bg-surface p-6">
      <h2 className="text-xl font-semibold">{text.title}</h2>
      {current ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-lg font-semibold">{current.transliteration[locale]} · {current.meanings[locale]}</p>
            <p className="font-arabic text-4xl" dir="rtl" lang="ar">{current.arabic}</p>
          </div>
          <p className="leading-7">{current.duaUsage[locale]}</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link className="btn-primary" href={getLocalizedNamePath(locale, current.slug)}>{text.open}</Link>
            <button type="button" className="btn-secondary" onClick={() => setPreview(current.id % names.length)}>{text.another}</button>
            {open.length > 0 && (
              <button type="button" className="text-sm underline underline-offset-4" onClick={remind}>
                {text.remind} · {open.length} {text.days}
              </button>
            )}
          </div>
          <p className="text-sm text-muted">{text.hint}</p>
        </>
      ) : (
        <Link className="btn-primary" href={getLocalizedSeoPath('quiz', locale)}>{text.done}</Link>
      )}
    </section>
  )
}
