import { PrintableCards, cardsMetadata } from '@/components/PrintableCards'

export const metadata = cardsMetadata('de')

export default function CardsPage() {
  return <PrintableCards locale="de" />
}
