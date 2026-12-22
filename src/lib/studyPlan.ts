import { absoluteUrl, getLocalizedHomePath } from './seo'
import type { Language } from '@/types/language'

const titles = {
  en: 'One name a day',
  de: 'Ein Name pro Tag',
  tr: 'Her gün bir isim',
} as const

// Floating local time keeps 09:00 stable across daylight saving changes.
export function studyCalendar(locale: Language, remaining: number, now: Date) {
  const first = new Date(now)
  first.setHours(9, 0, 0, 0)
  if (first <= now) {
    first.setDate(first.getDate() + 1)
  }
  const date = [first.getFullYear(), first.getMonth() + 1, first.getDate()]
    .map(n => String(n).padStart(2, '0')).join('')
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
  const summary = `LearnHusna · ${titles[locale]}`
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LearnHusna//Study//EN',
    'BEGIN:VEVENT', `UID:study-${locale}-${date}@learnhusna.cc`, `DTSTAMP:${stamp}`,
    `DTSTART:${date}T090000`, 'DURATION:PT5M', `RRULE:FREQ=DAILY;COUNT=${remaining}`,
    `SUMMARY:${summary}`, `URL:${absoluteUrl(getLocalizedHomePath(locale))}#plan`,
    'BEGIN:VALARM', 'TRIGGER:PT0S', 'ACTION:DISPLAY', `DESCRIPTION:${summary}`,
    'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}
