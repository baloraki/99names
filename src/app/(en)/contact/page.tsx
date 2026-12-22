import type { Metadata } from 'next'
import { ContactPageClient } from '@/components/ContactPageClient'
import { buildMetadata, staticPageAlternates } from '@/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Contact LearnHusna',
  description: 'Contact the 99 Names learning aid team about content review, corrections, source notes or technical feedback.',
  path: '/contact',
  locale: 'en',
  alternates: staticPageAlternates('contact'),
})

export default function ContactPage() {
  return <ContactPageClient />
}
