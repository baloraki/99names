import { describe, expect, it } from 'vitest'
import { GET, dynamic } from '@/app/sitemap.txt/route'
import { generateSitemap } from '@/lib/sitemap'
import { SITE_URL } from '@/lib/seo'

describe('plain-text sitemap', () => {
  it('is statically generated and returns one canonical URL per line', async () => {
    const response = GET()
    const body = await response.text()
    const urls = body.trimEnd().split('\n')
    const expected = generateSitemap().map((entry) => entry.url)

    expect(dynamic).toBe('force-static')
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('text/plain; charset=utf-8')
    expect(body).toBe(`${urls.join('\n')}\n`)
    expect(urls).toEqual([...new Set(expected)])
    expect(urls.length).toBe(expected.length)

    for (const url of urls) {
      expect(new URL(url).origin).toBe(SITE_URL)
      expect(url).not.toMatch(/\s/)
    }
  })
})
