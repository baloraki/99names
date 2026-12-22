import { PrintableCards, cardsMetadata } from '@/components/PrintableCards'

export const metadata = cardsMetadata('tr')

export default function CardsPage() {
  return <PrintableCards locale="tr" />
}
