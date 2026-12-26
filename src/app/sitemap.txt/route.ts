import { generateSitemap } from '@/lib/sitemap'

// A plain-text alternative for Search Console. Pre-render at build time so
// crawler requests do not need a function invocation or XML parsing.
export const dynamic = 'force-static'

export function GET() {
  const urls = [...new Set(generateSitemap().map((entry) => entry.url))]

  return new Response(`${urls.join('\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
