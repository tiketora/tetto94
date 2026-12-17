import type { Metadata } from 'next'
import Navbar from '@/components/tetto94/navbar'
import Footer from '@/components/tetto94/footer'
import WhatsAppButton from '@/components/tetto94/whatsapp-button'
import MobileStickyBar from '@/components/tetto94/mobile-sticky-bar'
import NotFoundContent from '@/components/tetto94/not-found-content'

export const metadata: Metadata = {
  title: 'Pagina non trovata | Tetto94',
  description:
    'La pagina che cerchi non esiste più o l’indirizzo è sbagliato. Scopri i servizi Tetto94 per il tuo tetto e contattaci per un sopralluogo gratuito.',
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main" className="font-t94">
        <NotFoundContent />
      </main>
      <Footer />
      <WhatsAppButton />
      <MobileStickyBar />
    </>
  )
}
