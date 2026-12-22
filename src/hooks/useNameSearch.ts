'use client'

import { useSyncExternalStore } from 'react'
import { useDebounce } from '@/hooks/useDebounce'
import { searchNames } from '@/lib/search'
import type { Language } from '@/types/language'
import type { NameEntry } from '@/types/name'

const SEARCH_CHANGED = 'learnhusna:search'

function subscribe(notify: () => void) {
  window.addEventListener('popstate', notify)
  window.addEventListener(SEARCH_CHANGED, notify)
  return () => {
    window.removeEventListener('popstate', notify)
    window.removeEventListener(SEARCH_CHANGED, notify)
  }
}

function readSearch() {
  return new URLSearchParams(window.location.search).get('search') ?? ''
}

function setSearchTerm(value: string) {
  const url = new URL(window.location.href)
  if (value) {
    url.searchParams.set('search', value)
  } else {
    url.searchParams.delete('search')
  }
  window.history.replaceState(null, '', url)
  window.dispatchEvent(new Event(SEARCH_CHANGED))
}

// Render the complete unfiltered list at build time. Restore deep links after hydration.
export function useNameSearch(names: NameEntry[], locale: Language) {
  const searchTerm = useSyncExternalStore(subscribe, readSearch, () => '')
  const debouncedSearchTerm = useDebounce(searchTerm, 180)
  const filteredNames = searchNames(names, debouncedSearchTerm, locale)
  return { searchTerm, setSearchTerm, debouncedSearchTerm, filteredNames }
}
