'use client'

import Link from 'next/link'
import { ArrowRight, FileCheck2, Receipt, ShieldCheck } from 'lucide-react'
import { T94Button } from '@/components/tetto94/ds/t94-button'
import { T94Section, T94Heading } from '@/components/tetto94/ds/t94-section'
import { trackCTAClick } from '@/lib/gtag'

/** Scrolls smoothly to the lead form with the given id and focuses its first field. */
export function scrollToForm(formId: string) {
  const form = document.getElementById(formId)
  if (!form) return
  form.scrollIntoView({ behavior: 'smooth', block: 'center' })
  const field = form.querySelector<HTMLElement>('input, select, textarea')
  window.setTimeout(() => field?.focus({ preventScroll: true }), 500)
}

interface LPCtaButtonProps {
  formId: string
  source: 'lp_hero' | 'lp_footer'
  className?: string
}

export function LPCtaButton({ formId, source, className }: LPCtaButtonProps) {
  return (
    <T94Button
      className={className}
      onClick={() => {
        trackCTAClick(source)
        scrollToForm(formId)
      }}
    >
      Richiedi un sopralluogo gratuito
      <ArrowRight className="size-5" aria-hidden="true" />
    </T94Button>
  )
}

export function LPTaxBlock() {
  return (
    <T94Section labelledBy="lp-tax-title">
      <div className="mx-auto flex max-w-[44rem] flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-t94-red/10">
          <Receipt className="size-6 text-t94-red" aria-hidden="true" />
        </span>
        <T94Heading id="lp-tax-title">Detrazione fiscale fino al 50%</T94Heading>
        <p className="t94-lead">
          Per il rifacimento del tetto e gli interventi straordinari puoi detrarre il 50% delle spese sulla prima casa
          (36% sugli altri immobili), in 10 anni. Ti aiutiamo noi con la documentazione.
        </p>
      </div>
    </T94Section>
  )
}

const GUARANTEE_ITEMS = [
  { title: 'Materiali', text: 'se un materiale installato da Tetto94 presenta un difetto, lo sostituiamo senza costi.' },
  { title: 'Manodopera', text: 'un errore di posa o di lavorazione viene corretto interamente a nostro carico.' },
  {
    title: 'Infiltrazioni post-intervento',
    text: 'se si verifica una nuova infiltrazione nella stessa area trattata, torniamo per risolverla senza alcun costo aggiuntivo.',
  },
]

export function LPGuaranteeBlock() {
  return (
    <T94Section tone="grey" labelledBy="lp-guarantee-title">
      <div className="mx-auto flex max-w-[44rem] flex-col items-center gap-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-t94-red/10">
          <ShieldCheck className="size-6 text-t94-red" aria-hidden="true" />
        </span>
        <T94Heading id="lp-guarantee-title">Garanzia scritta: se il problema torna, torniamo noi</T94Heading>
        <ul className="flex w-full flex-col gap-3 text-left">
          {GUARANTEE_ITEMS.map((item) => (
            <li key={item.title} className="rounded-[14px] border border-t94-border bg-white p-5">
              <p className="t94-body">
                <strong className="font-semibold text-t94-dark">{item.title}:</strong> {item.text}
              </p>
            </li>
          ))}
        </ul>
        <div className="w-full max-w-[22rem] rounded-[14px] border border-t94-border bg-white p-5 text-left">
          <div className="mb-4 flex items-center gap-3 border-b border-t94-border pb-4">
            <FileCheck2 className="size-7 text-t94-red" aria-hidden="true" />
            <div>
              <p className="t94-body font-semibold leading-none text-t94-dark">Certificato di Garanzia</p>
              <p className="t94-small mt-1">Rilasciato da Tetto94</p>
            </div>
          </div>
          <dl className="t94-small flex flex-col gap-2">
            <div className="flex justify-between gap-4">
              <dt>Durata garanzia</dt>
              <dd className="font-semibold text-t94-dark">10 anni</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Copertura</dt>
              <dd className="font-semibold text-t94-dark">Materiali + Manodopera</dd>
            </div>
          </dl>
        </div>
        <Link
          href="/garanzie"
          className="t94-body inline-flex min-h-[48px] items-center gap-2 font-semibold text-t94-dark underline decoration-t94-border decoration-2 underline-offset-[6px] transition-colors hover:decoration-t94-red"
        >
          Leggi cosa copre la garanzia
          <ArrowRight className="size-5 text-t94-red" aria-hidden="true" />
        </Link>
        <LPCtaButton formId="lp-form-bottom" source="lp_footer" className="w-full sm:w-auto" />
      </div>
    </T94Section>
  )
}

export function LPPriceNote({ example = true }: { example?: boolean }) {
  return (
    <p className="t94-small">
      {example ? (
        <>
          Esempio: un ponteggio per 100 m² di facciata costa circa €2.400 tra montaggio, primo mese e smontaggio
          (fonte:{' '}
          <a
            href="https://studiomadera.it/news/720-costo-ponteggio"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-t94-red"
          >
            Studio Madera
          </a>
          , costo ponteggio al mq 2026). Con Tetto94 questo costo non c&apos;è.{' '}
        </>
      ) : null}
      Il preventivo definitivo viene fornito dopo il sopralluogo gratuito con drone. Nessun costo nascosto.
    </p>
  )
}
