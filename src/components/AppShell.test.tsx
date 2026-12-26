import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { AnchorHTMLAttributes, ImgHTMLAttributes } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { storage } from '@/lib/storage'
import { AppShell } from './AppShell'

const navigationMock = vi.hoisted(() => ({
  pathname: '/de',
  push: vi.fn(),
}))

vi.mock('next/image', () => ({
  default: ({ alt, priority, unoptimized, ...props }: ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean; unoptimized?: boolean }) => {
    void priority
    void unoptimized
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={alt ?? ''} />
  },
}))

vi.mock('next/link', () => ({
  default: ({ children, href, prefetch, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean }) => {
    void prefetch
    return <a href={href} {...props}>{children}</a>
  },
}))

vi.mock('next/navigation', () => ({
  usePathname: () => navigationMock.pathname,
  useRouter: () => ({ push: navigationMock.push }),
}))

const originalClipboard = navigator.clipboard
const originalShare = navigator.share

afterEach(() => {
  navigationMock.pathname = '/de'
  navigationMock.push.mockClear()
  vi.restoreAllMocks()
  window.localStorage.clear()
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    value: 0,
  })
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: 768,
  })
  Reflect.deleteProperty(document.documentElement, 'scrollHeight')
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: originalClipboard,
  })
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value: originalShare,
  })
})

describe('AppShell', () => {
  it.each([
    { routeLanguage: 'en' as const, pathname: '/' },
    { routeLanguage: 'de' as const, pathname: '/de' },
    { routeLanguage: 'tr' as const, pathname: '/tr' },
  ])('renders real cross-language home links without JavaScript ($routeLanguage)', ({ routeLanguage, pathname }) => {
    navigationMock.pathname = pathname
    const html = renderToStaticMarkup(
      <AppShell routeLanguage={routeLanguage}><div>Content</div></AppShell>,
    )
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const footer = doc.querySelector('footer')
    expect(footer?.querySelector('a[hreflang="en"]')?.getAttribute('href')).toBe('/')
    expect(footer?.querySelector('a[hreflang="de"]')?.getAttribute('href')).toBe('/de')
    expect(footer?.querySelector('a[hreflang="tr"]')?.getAttribute('href')).toBe('/tr')
  })

  it('links directly to equivalent localized detail pages and stores the chosen language', () => {
    navigationMock.pathname = '/de/namen/ar-rahman'
    render(<AppShell routeLanguage="de"><div>Inhalt</div></AppShell>)

    const english = screen.getByRole('link', { name: 'English' })
    expect(english).toHaveAttribute('href', '/names/ar-rahman')
    expect(screen.getByRole('link', { name: 'Türkçe' })).toHaveAttribute('href', '/tr/esmaul-husna/ar-rahman')
    fireEvent.click(english)
    expect(storage.getLanguage()).toBe('en')
  })

  it('renders the language switcher only once', async () => {
    render(
      <AppShell routeLanguage="de">
        <div>Inhalt</div>
      </AppShell>,
    )

    await waitFor(() => {
      expect(screen.getAllByRole('combobox', { name: 'Sprache' })).toHaveLength(1)
    })
  })

  it('links to the localized settings route in German navigation', async () => {
    navigationMock.pathname = '/de/einstellungen'

    render(
      <AppShell routeLanguage="de">
        <div>Einstellungen</div>
      </AppShell>,
    )

    await waitFor(() => {
      expect(screen.getAllByRole('combobox', { name: 'Sprache' })).toHaveLength(1)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Menü öffnen' }))

    expect(screen.getAllByRole('link', { name: 'Namen' })).toHaveLength(2)
    for (const link of screen.getAllByRole('link', { name: 'Namen' })) {
      expect(link).toHaveAttribute('href', '/de/namen')
    }
    expect(screen.getAllByRole('link', { name: 'Einstellungen' })).toHaveLength(2)
    for (const settingsLink of screen.getAllByRole('link', { name: 'Einstellungen' })) {
      expect(settingsLink).toHaveAttribute('href', '/de/einstellungen')
      expect(settingsLink).toHaveAttribute('aria-current', 'page')
    }
    expect(screen.getByRole('link', { name: 'Über uns' })).toHaveAttribute('href', '/de/uber-uns')
    expect(screen.getByRole('link', { name: 'Kontakt' })).toHaveAttribute('href', '/de/kontakt')
    expect(screen.getByRole('link', { name: 'Datenschutz' })).toHaveAttribute('href', '/de/datenschutz')
    expect(screen.getByRole('link', { name: 'Impressum' })).toHaveAttribute('href', '/de/impressum')
  })

  it('marks active and inactive navigation links with proper aria-current states', async () => {
    navigationMock.pathname = '/names'

    render(
      <AppShell routeLanguage="en">
        <div>Names</div>
      </AppShell>,
    )

    await waitFor(() => {
      expect(screen.getByRole('banner')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    for (const link of screen.getAllByRole('link', { name: 'Names' })) {
      expect(link).toHaveAttribute('aria-current', 'page')
    }

    for (const link of screen.getAllByRole('link', { name: 'Home' })) {
      expect(link).not.toHaveAttribute('aria-current')
    }
  })

  it('keeps English content routes bound to the English navigation when the route is English', async () => {
    navigationMock.pathname = '/names'

    render(
      <AppShell routeLanguage="en">
        <div>Names</div>
      </AppShell>,
    )

    await waitFor(() => {
      expect(screen.getAllByRole('combobox', { name: 'Language' })).toHaveLength(1)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    expect(screen.getAllByRole('link', { name: 'Names' })).toHaveLength(2)
    for (const link of screen.getAllByRole('link', { name: 'Names' })) {
      expect(link).toHaveAttribute('href', '/names')
    }
    for (const link of screen.getAllByRole('link', { name: 'Settings' })) {
      expect(link).toHaveAttribute('href', '/settings')
    }
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about')
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact')
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy')
    expect(screen.getByRole('link', { name: 'Imprint' })).toHaveAttribute('href', '/imprint')
    expect(screen.getByRole('contentinfo')).not.toHaveClass('hidden')
  })

  it('updates static footer links when routeLanguage changes', async () => {
    const { rerender } = render(
      <AppShell routeLanguage="en">
        <div>Content</div>
      </AppShell>,
    )

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about')
    })

    rerender(
      <AppShell routeLanguage="de">
        <div>Inhalt</div>
      </AppShell>,
    )

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Über uns' })).toHaveAttribute('href', '/de/uber-uns')
    })
  })

  it('keeps the burger in the mobile header and preserves header scroll behavior', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
      callback(0)
      return 1
    })
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 600,
    })
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    })
    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 0,
    })

    render(
      <AppShell routeLanguage="en">
        <div>Content</div>
      </AppShell>,
    )

    const header = screen.getByRole('banner')
    const menuButton = screen.getByRole('button', { name: 'Open menu' })

    expect(header).not.toHaveClass('app-header-hidden')
    expect(header).toContainElement(menuButton)

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 120,
    })
    fireEvent.scroll(window)

    await waitFor(() => {
      expect(header).toHaveClass('app-header-hidden')
    })
    expect(header).toContainElement(menuButton)

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 80,
    })
    fireEvent.scroll(window)

    await waitFor(() => {
      expect(header).not.toHaveClass('app-header-hidden')
      expect(header).toContainElement(menuButton)
    })

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 1400,
    })
    fireEvent.scroll(window)

    await waitFor(() => {
      expect(header).toHaveClass('app-header-hidden')
      expect(header).toContainElement(menuButton)
    })
  })

  it('keeps the mobile menu open when a scroll event fires after tapping the burger', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
      callback(0)
      return 1
    })
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 2000,
    })

    render(
      <AppShell routeLanguage="en">
        <div>Content</div>
      </AppShell>,
    )

    const header = screen.getByRole('banner')

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getAllByRole('button', { name: 'Close menu' })[0]).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument()

    Object.defineProperty(window, 'scrollY', {
      configurable: true,
      value: 120,
    })
    fireEvent.scroll(window)

    await waitFor(() => {
      expect(header).not.toHaveClass('app-header-hidden')
      expect(screen.getAllByRole('button', { name: 'Close menu' })[0]).toBeInTheDocument()
    })
  })

  it('copies the current page link when native sharing is unavailable', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    })
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    render(
      <AppShell routeLanguage="de">
        <div>Inhalt</div>
      </AppShell>,
    )

    fireEvent.click(screen.getAllByRole('button', { name: 'Teilen' })[0])

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(window.location.href)
    })
    expect(await screen.findByText('Kopiert')).toBeInTheDocument()
  })
})
