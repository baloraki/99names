import { renderToStaticMarkup } from 'react-dom/server'
import { act, render, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { names } from '@/data/names'
import { verses } from '@/data/verses'
import { useNameSearch } from '@/hooks/useNameSearch'
import { getEquivalentLocalizedPath, getLocalizedNamePath, getLocalizedStaticPath, locales } from '@/lib/seo'
import { shareCard, shareMessage } from '@/lib/shareCard'
import { generateSitemap } from '@/lib/sitemap'
import { storage } from '@/lib/storage'
import { studyCalendar } from '@/lib/studyPlan'
import { NameIndexContent } from './NameIndexContent'
import { NameProgressActions } from './NameProgressActions'
import { PrintableCards } from './PrintableCards'
import { SeoNamesSearchSection } from './SeoNamesSearchSection'

afterEach(() => {
  window.history.replaceState(null, '', '/')
  window.localStorage.clear()
})

describe.each(locales)('discovery in %s', locale => {
  it('exposes every detail link before hydration, even on a filtered deep link', () => {
    window.history.replaceState(null, '', '/?search=rahman')
    const pages = [
      <NameIndexContent key="names" locale={locale} />,
      <SeoNamesSearchSection key="dua" variant="dua" names={names} locale={locale} />,
      <SeoNamesSearchSection key="reflections" variant="reflections" names={names} locale={locale} />,
      <PrintableCards key="cards" locale={locale} />,
    ]
    for (const page of pages) {
      const html = renderToStaticMarkup(page)
      const links = new Set(Array.from(html.matchAll(/href="([^"]+)"/g), match => match[1]))
      for (const name of names) {
        expect(links.has(getLocalizedNamePath(locale, name.slug))).toBe(true)
      }
    }
  })

  it('links printable pages across locales without a fabricated modification date', () => {
    const path = getLocalizedStaticPath('cards', locale)
    expect(getEquivalentLocalizedPath('/printable-cards', locale)).toBe(path)
    const entries = generateSitemap().filter(item => new URL(item.url).pathname === path)
    expect(entries).toHaveLength(1)
    expect(entries[0].lastModified).toBeUndefined()
    expect(entries[0].alternates?.languages?.[locale]).toBe(entries[0].url)
  })

  it('shares the localized detail URL with no private search or progress data', () => {
    const card = shareCard(names[0], locale)
    const url = new URL(card.url)
    expect(url.pathname).toBe(getLocalizedNamePath(locale, names[0].slug))
    expect(url.search).toBe('')
    expect(shareMessage(card, ' Hi ')).toBe(
      [names[0].arabic, names[0].transliteration[locale], names[0].meanings[locale], 'Hi', card.url].join('\n'),
    )
  })
})

it('restores search and preserves other parameters and anchors when clearing', async () => {
  window.history.replaceState(null, '', '/de/namen?x=1&search=rahman#list')
  const { result } = renderHook(() => useNameSearch(names, 'de'))
  expect(result.current.filteredNames.map(name => name.id)).toEqual([1])
  act(() => result.current.setSearchTerm('Al Malik'))
  await waitFor(() => expect(result.current.filteredNames.map(name => name.id)).toEqual([3]))
  act(() => result.current.setSearchTerm(''))
  expect(window.location.search).toBe('?x=1')
  expect(window.location.hash).toBe('#list')
  act(() => {
    window.history.replaceState(null, '', '/de/namen?search=rahim')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  expect(result.current.searchTerm).toBe('rahim')
})

it('preserves learned names and favorites across direct visits', async () => {
  storage.setProgress({ learnedIds: [1], favoriteIds: [2], updatedAt: new Date().toISOString() })
  render(<NameProgressActions name={names[2]} language="en" />)
  await waitFor(() => expect(storage.getProgress().lastViewedSlug).toBe(names[2].slug))
  expect(storage.getProgress()).toMatchObject({ learnedIds: [1], favoriteIds: [2] })
})

it('starts the reminder at the next local 9 am and limits the series', () => {
  const calendar = studyCalendar('tr', 7, new Date(2026, 11, 31, 11))
  expect(calendar).toContain('DTSTART:20270101T090000\r\n')
  expect(calendar).toContain('RRULE:FREQ=DAILY;COUNT=7\r\n')
  expect(calendar).toContain('/tr#plan\r\n')
  expect(studyCalendar('de', 99, new Date(2026, 0, 1, 8))).toContain('DTSTART:20260101T090000')
})

it('includes the end of 7:180 and distinguishes the excerpt from 2:255', () => {
  expect(verses.araf.endsWith('مَا كَانُوا يَعْمَلُونَ')).toBe(true)
  expect(verses.kursiOpening.endsWith('هُوَ …')).toBe(true)
})
