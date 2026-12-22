import { PrintableCards, cardsMetadata } from '@/components/PrintableCards'

export const metadata = cardsMetadata('en')

export default function CardsPage() {
  return <PrintableCards locale="en" />
}
