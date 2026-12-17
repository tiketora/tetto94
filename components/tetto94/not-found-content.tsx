'use client'

import { useEffect, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  Calculator,
  Compass,
  Drone,
  MapPin,
  Phone,
  Radar,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { SERVICES, LOCATIONS } from '@/data/services'
import { trackPhoneClick, trackWhatsAppClick } from '@/lib/gtag'

const PHONE_HREF = 'tel:+393516519363'
const WHATSAPP_HREF =
  'https://wa.me/393516519363?text=Salve%2C%20vorrei%20richiedere%20un%27ispezione%20gratuita%20del%20tetto.'

const MAIN_PAGES = [
  { href: '/calcola-preventivo', label: 'Calcola il preventivo', desc: 'Stima in 2 minuti, senza impegno', icon: Calculator },
  { href: '/mappa-rischio', label: 'Mappa del rischio tetto', desc: 'Scopri quanto è esposto il tuo tetto', icon: Radar },
  { href: '/garanzie', label: 'Garanzia scritta 10 anni', desc: 'Cosa copre e come funziona', icon: ShieldCheck },
  { href: '/perche-noi', label: 'Perché Tetto94', desc: 'Dal 1994, su fune e senza ponteggi', icon: BadgeCheck },
  { href: '/ripasso-tetto-senza-ponteggi', label: 'Senza ponteggi', desc: 'Lavoriamo su fune, risparmi oltre 2.000 €', icon: Compass },
  { href: '/contatti', label: 'Contatti', desc: 'Parla con un tecnico', icon: Phone },
]

const SUGGESTION_CANDIDATES: { href: string; label: string; key: string }[] = [
  ...SERVICES.map((s) => ({ href: `/${s.slug}`, label: s.name, key: s.slug })),
  ...MAIN_PAGES.map((p) => ({ href: p.href, label: p.label, key: p.href.slice(1) })),
  { href: '/servizi', label: 'Tutti i servizi', key: 'servizi' },
  { href: '/blog', label: 'Blog', key: 'blog' },
  ...LOCATIONS.map((l) => ({ href: `/rifacimento-tetto/${l.slug}`, label: `Rifacimento tetto ${l.name}`, key: l.slug })),
]

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diagonal = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j]
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1))
      diagonal = temp
    }
  }
  return prev[b.length]
}

function findSuggestion(pathname: string) {
  const segments = pathname.toLowerCase().split('/').filter(Boolean)
  if (segments.length === 0) return null
  const needle = segments.join('-')
  let best: { href: string; label: string } | null = null
  let bestScore = Infinity
  for (const c of SUGGESTION_CANDIDATES) {
    const score = Math.min(distance(needle, c.key), segments.some((s) => s === c.key) ? 0 : Infinity, distance(segments[segments.length - 1], c.key))
    const threshold = Math.max(3, Math.floor(c.key.length * 0.35))
    if (score <= threshold && score < bestScore) {
      best = c
      bestScore = score
    }
  }
  return best
}

export default function NotFoundContent() {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const suggestion = useMemo(() => findSuggestion(pathname ?? ''), [pathname])

  useEffect(() => {
    const w = window as unknown as { gtag?: (...args: unknown[]) => void }
    w.gtag?.('event', 'page_not_found', { page_path: pathname, page_location: window.location.href })
  }, [pathname])

  const fade = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  })

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#161616] pt-[72px] text-white">
        <Image
          src="/images/hero-roof-drone.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover opacity-25"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#161616]/70 via-[#161616]/85 to-[#161616]" aria-hidden="true" />

        <div className="mx-auto flex max-w-7xl flex-col items-center px-6 pb-16 pt-14 text-center md:pb-24 md:pt-20">
          <motion.p
            {...fade(0)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/80"
          >
            <Drone className="size-4 text-[#EB1C26]" aria-hidden="true" />
            Errore 404 · Pagina non trovata
          </motion.p>

          <motion.div {...fade(0.08)} className="relative mt-8 select-none" aria-hidden="true">
            <span
              className="block text-[clamp(7rem,28vw,17rem)] font-extrabold leading-none tracking-tight text-transparent"
              style={{ WebkitTextStroke: '2px rgba(255,255,255,0.35)' }}
            >
              404
            </span>
            <motion.span
              className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#EB1C26] shadow-[0_0_0_8px_rgba(235,28,38,0.18)] md:size-20"
              animate={reduceMotion ? undefined : { y: [-10, 10, -10] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Drone className="size-7 text-white md:size-10" />
            </motion.span>
          </motion.div>

          <motion.h1 {...fade(0.16)} className="mt-6 max-w-3xl text-balance text-3xl font-bold leading-tight md:text-5xl">
            Questa pagina non è sul nostro tetto.
          </motion.h1>
          <motion.p {...fade(0.24)} className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-white/70 md:text-lg">
            L’indirizzo potrebbe essere sbagliato o la pagina è stata spostata. Il drone ha già controllato: da qui trovi
            tutto quello che Tetto94 fa dal 1994 per tetti in Veneto, Friuli ed Emilia-Romagna, senza ponteggi.
          </motion.p>

          {pathname && pathname !== '/' && (
            <motion.p {...fade(0.3)} className="mt-5 max-w-full truncate rounded-lg bg-white/5 px-4 py-2 font-mono text-sm text-white/60">
              {pathname}
            </motion.p>
          )}

          {suggestion && (
            <motion.div {...fade(0.34)} className="mt-6">
              <Link
                href={suggestion.href}
                className="group inline-flex items-center gap-3 rounded-xl border border-[#EB1C26]/50 bg-[#EB1C26]/10 px-5 py-3 text-left transition-colors hover:bg-[#EB1C26]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Sparkles className="size-5 shrink-0 text-[#EB1C26]" aria-hidden="true" />
                <span className="text-sm text-white/70">
                  Cercavi forse
                  <span className="block text-base font-semibold text-white">{suggestion.label}?</span>
                </span>
                <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </motion.div>
          )}

          <motion.div {...fade(0.4)} className="mt-8 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
            <Link
              href="/"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[10px] bg-[#EB1C26] px-7 font-semibold text-white transition-colors hover:bg-[#C4151C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Torna alla home
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link
              href="/calcola-preventivo"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[10px] border border-white/25 px-7 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Calculator className="size-5" aria-hidden="true" />
              Calcola il preventivo
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-[#F5F5F5] py-16 md:py-24" aria-labelledby="nf-servizi">
        <div className="mx-auto max-w-7xl px-6">
          <h2 id="nf-servizi" className="text-balance text-2xl font-bold text-[#161616] md:text-4xl">
            Cosa possiamo fare per il tuo tetto
          </h2>
          <p className="mt-3 max-w-2xl text-pretty text-[#5A5A5A]">
            Sopralluogo con drone gratuito, preventivo scritto entro 24 ore e garanzia scritta fino a 10 anni.
          </p>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/${s.slug}`}
                  className="group relative flex h-full min-h-[220px] flex-col justify-end overflow-hidden rounded-2xl bg-[#161616] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EB1C26] focus-visible:ring-offset-2"
                >
                  <Image
                    src={s.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover opacity-70 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#161616] via-[#161616]/50 to-transparent" aria-hidden="true" />
                  <div className="relative p-5 text-white">
                    <h3 className="text-xl font-bold">{s.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-white/75">{s.subheadline}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#EB1C26]">
                      Scopri di più
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Useful pages + zones */}
      <section className="bg-white py-16 md:py-24" aria-labelledby="nf-utili">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="nf-utili" className="text-balance text-2xl font-bold text-[#161616] md:text-3xl">
              Pagine più utili
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {MAIN_PAGES.map(({ href, label, desc, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex h-full items-start gap-4 rounded-xl border border-[#E3DED5] p-4 transition-colors hover:border-[#EB1C26] hover:bg-[#F6F4F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EB1C26]"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#EB1C26]/10 text-[#EB1C26]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-semibold text-[#161616]">{label}</span>
                      <span className="block text-sm text-[#5A5A5A]">{desc}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold text-[#161616] md:text-3xl">
              <MapPin className="size-6 text-[#EB1C26]" aria-hidden="true" />
              Dove operiamo
            </h2>
            <p className="mt-3 text-[#5A5A5A]">Interveniamo in tutto il Triveneto e in Emilia-Romagna.</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {LOCATIONS.slice(0, 16).map((l) => (
                <li key={l.slug}>
                  <Link
                    href={`/rifacimento-tetto/${l.slug}`}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-[#E3DED5] px-4 text-sm font-medium text-[#161616] transition-colors hover:border-[#EB1C26] hover:text-[#EB1C26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EB1C26]"
                  >
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-[#161616] py-14 text-white md:py-20" aria-labelledby="nf-cta">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
          <h2 id="nf-cta" className="text-balance text-2xl font-bold md:text-4xl">
            Hai un problema al tetto? Parliamone ora.
          </h2>
          <p className="mt-3 max-w-xl text-pretty text-white/70">
            Un tecnico ti risponde, senza impegno. Sopralluogo con drone gratuito.
          </p>
          <div className="mt-8 grid w-full max-w-md grid-cols-2 gap-3">
            <a
              href={PHONE_HREF}
              onClick={() => trackPhoneClick('contact_section')}
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[10px] bg-[#EB1C26] font-semibold text-white transition-colors hover:bg-[#C4151C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Phone className="size-5" aria-hidden="true" />
              Chiama ora
            </a>
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClick('contact_section')}
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[10px] bg-[#25D366] font-semibold text-white transition-colors hover:bg-[#1FB457] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
