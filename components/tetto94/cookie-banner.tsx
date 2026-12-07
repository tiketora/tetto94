// 'use client'

// import { useState, useEffect } from 'react'
// import Script from 'next/script'
// import { motion, AnimatePresence } from 'framer-motion'

// const CONSENT_KEY = 'tetto94_cookie_consent'

// export default function CookieBanner() {
//   const [status, setStatus] = useState<'pending' | 'accepted' | 'rejected' | null>(null)

//   useEffect(() => {
//     const stored = localStorage.getItem(CONSENT_KEY)
//     if (stored === 'accepted') {
//       setStatus('accepted')
//       // Restore granted state for returning users who already accepted
//       if (typeof window.gtag === 'function') {
//         window.gtag('consent', 'update', {
//           ad_storage: 'granted',
//           ad_user_data: 'granted',
//           ad_personalization: 'granted',
//           analytics_storage: 'granted',
//         })
//       }
//     } else if (stored === 'rejected') {
//       setStatus('rejected')
//       // Explicitly keep denied for returning users who rejected
//       if (typeof window.gtag === 'function') {
//         window.gtag('consent', 'update', {
//           ad_storage: 'denied',
//           ad_user_data: 'denied',
//           ad_personalization: 'denied',
//           analytics_storage: 'denied',
//         })
//       }
//     } else {
//       setStatus('pending')
//     }
//   }, [])

//   const accept = () => {
//     localStorage.setItem(CONSENT_KEY, 'accepted')
//     setStatus('accepted')
//     if (typeof window.gtag === 'function') {
//       window.gtag('consent', 'update', {
//         ad_storage: 'granted',
//         ad_user_data: 'granted',
//         ad_personalization: 'granted',
//         analytics_storage: 'granted',
//       })
//     }
//   }

//   const reject = () => {
//     localStorage.setItem(CONSENT_KEY, 'rejected')
//     setStatus('rejected')
//     if (typeof window.gtag === 'function') {
//       window.gtag('consent', 'update', {
//         ad_storage: 'denied',
//         ad_user_data: 'denied',
//         ad_personalization: 'denied',
//         analytics_storage: 'denied',
//       })
//     }
//   }

//   return (
//     <>
//       {/*
//         Step 1: Set consent DEFAULTS — must run before any config call.
//         `beforeInteractive` is reserved for scripts rendered directly in
//         app/layout.tsx; nested inside this client component it gets
//         rendered as a plain <script> tag instead of being hoisted (hence
//         the "Encountered a script tag" warning). This component itself
//         only mounts client-side after hydration, so `afterInteractive`
//         is functionally equivalent here and keeps ordering: Next.js runs
//         Script tags with the same strategy in the order they appear.
//       */}
//       <Script
//         id="google-consent-default"
//         strategy="afterInteractive"
//       >
//         {`
//           window.dataLayer = window.dataLayer || [];
//           function gtag(){dataLayer.push(arguments);}
//           gtag('consent', 'default', {
//             'ad_storage':         'denied',
//             'ad_user_data':       'denied',
//             'ad_personalization': 'denied',
//             'analytics_storage':  'denied',
//             'wait_for_update':    500
//           });
//         `}
//       </Script>

//       {/* Step 2: Load the gtag.js library */}
//       <Script
//         src="https://www.googletagmanager.com/gtag/js?id=G-HWXK50JPDE"
//         strategy="afterInteractive"
//       />

//       {/* Step 3: Initialize GA4 + Google Ads */}
//       <Script id="google-gtag-init" strategy="afterInteractive">
//         {`
//           window.dataLayer = window.dataLayer || [];
//           function gtag(){dataLayer.push(arguments);}
//           gtag('js', new Date());
//           gtag('config', 'G-HWXK50JPDE');
//           gtag('config', 'AW-18086489395');
//         `}
//       </Script>

//       {/* Banner */}
//       <AnimatePresence>
//         {status === 'pending' && (
//           <motion.div
//             initial={{ y: 120, opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             exit={{ y: 120, opacity: 0 }}
//             transition={{ duration: 0.4, ease: 'easeOut' }}
//             role="dialog"
//             aria-live="polite"
//             aria-label="Consenso cookie"
//             className="font-t94 fixed bottom-[52px] left-0 right-0 z-[9999] border-t border-white/10 bg-[#0E0E0E] lg:bottom-0"
//           >
//             <div className="mx-auto max-w-7xl px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">

//               {/* Text */}
//               <p className="flex-1 text-sm text-white/70 leading-relaxed">
//                 Questo sito utilizza cookie per migliorare la tua esperienza di navigazione.{' '}
//                 <a href="/privacy" className="text-white/70 underline underline-offset-2 hover:text-white transition-colors">
//                   Maggiori informazioni
//                 </a>
//               </p>

//               {/* Actions */}
//               <div className="flex items-center gap-5 shrink-0">
//                 <button
//                   onClick={reject}
//                   className="text-xs text-white/30 hover:text-white/60 transition-colors whitespace-nowrap"
//                 >
//                   Rifiuta
//                 </button>
//                 <button
//                   onClick={accept}
//                   className="bg-[#EB1C26] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 hover:bg-red-700 transition-colors whitespace-nowrap"
//                 >
//                   Accetta
//                 </button>
//               </div>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </>
//   )
// }


'use client'

import { useCallback, useEffect, useState } from 'react'
import Script from 'next/script'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { OPEN_CONSENT_EVENT, readConsent, saveConsent } from '@/lib/consent'

/*
  Consent Mode v2: everything starts "denied" so Google only receives
  cookieless pings (gcs=G100) and GA4 Realtime still counts active users.
  The stored choice (6 months, key t94_consent) is applied BEFORE the
  config calls, so a returning visitor is never measured with the wrong state.
*/
const CONSENT_DEFAULT_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{
  'ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied',
  'analytics_storage':'denied','wait_for_update':500
});
gtag('set','ads_data_redaction',true);
gtag('set','url_passthrough',true);
(function () {
  var KEY = 't94_consent', OLD = 'tetto94_cookie_consent', MAX = 183 * 864e5;
  function g(c){ var a=c.stats?'granted':'denied', m=c.mkt?'granted':'denied';
    return {analytics_storage:a, ad_storage:m, ad_user_data:m, ad_personalization:m}; }
  window.t94HasChoice = false;
  try {
    var old = localStorage.getItem(OLD);
    if (old && !localStorage.getItem(KEY) && (old === 'accepted' || old === 'rejected')) {
      var ok = old === 'accepted';
      localStorage.setItem(KEY, JSON.stringify({ ts: Date.now(), stats: ok, mkt: ok }));
    }
    if (old) localStorage.removeItem(OLD);
  } catch (e) {}
  try { var c = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (c && Date.now() - c.ts < MAX) { gtag('consent','update',g(c)); window.t94HasChoice = true; }
  } catch (e) {}
  window.t94SaveConsent = function (stats, mkt) {
    var c = { ts: Date.now(), stats: !!stats, mkt: !!mkt };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    gtag('consent','update',g(c)); window.t94HasChoice = true;
    document.dispatchEvent(new Event('t94-consent-done'));
  };
})();
`

const GTAG_INIT_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-HWXK50JPDE');
gtag('config', 'AW-18086489395');
`

type View = 'hidden' | 'banner' | 'panel'

function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange?: (v: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B24] ${
        checked ? 'bg-[#D81B24]' : 'bg-[#C9C9C9]'
      } ${disabled ? 'opacity-60' : ''}`}
    >
      <span
        className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  )
}

export default function CookieBanner() {
  const reduceMotion = useReducedMotion()
  const [view, setView] = useState<View>('hidden')
  const [hasChoice, setHasChoice] = useState(false)
  const [stats, setStats] = useState(false)
  const [mkt, setMkt] = useState(false)

  useEffect(() => {
    const stored = readConsent()
    if (!stored) setView('banner')
    setHasChoice(!!stored)

    const reopen = () => {
      const current = readConsent()
      setStats(!!current?.stats)
      setMkt(!!current?.mkt)
      setHasChoice(!!current)
      setView('panel')
    }
    document.addEventListener(OPEN_CONSENT_EVENT, reopen)
    return () => document.removeEventListener(OPEN_CONSENT_EVENT, reopen)
  }, [])

  const commit = useCallback((s: boolean, m: boolean) => {
    saveConsent(s, m)
    setHasChoice(true)
    setView('hidden')
  }, [])

  // X: on first visit it refuses everything; when reopened from the footer it just closes.
  const close = () => (hasChoice ? setView('hidden') : commit(false, false))

  const buttonBase =
    'flex-1 min-h-[44px] rounded-lg px-4 py-2.5 font-[family-name:var(--font-poppins)] text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B24]'

  return (
    <>
      <Script id="google-consent-default" strategy="afterInteractive">
        {CONSENT_DEFAULT_SCRIPT}
      </Script>
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-HWXK50JPDE" strategy="afterInteractive" />
      <Script id="google-gtag-init" strategy="afterInteractive">
        {GTAG_INIT_SCRIPT}
      </Script>

      <AnimatePresence>
        {view !== 'hidden' && (
          <motion.div
            key="cookie-card"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            role="dialog"
            aria-modal="false"
            aria-live="polite"
            aria-label="Consenso cookie"
            className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+88px)] z-[9999] rounded-[14px] border border-black/5 bg-white p-5 text-[#161616] shadow-[0_16px_48px_-12px_rgba(0,0,0,0.35)] md:inset-x-auto md:bottom-5 md:left-1/2 md:w-[480px] md:-translate-x-1/2"
            style={{ fontFamily: 'var(--font-geist), system-ui, sans-serif' }}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Chiudi senza accettare"
              className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full text-[#161616]/60 transition-colors hover:bg-black/5 hover:text-[#161616] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D81B24]"
            >
              <X className="size-4" />
            </button>

            {view === 'banner' ? (
              <>
                <h2 className="pr-8 font-[family-name:var(--font-poppins)] text-base font-semibold">
                  Questo sito usa i cookie
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#161616]/75">
                  Usiamo cookie tecnici e, con il tuo consenso, cookie di misurazione e marketing per capire da dove
                  arrivano le richieste e migliorare il sito. Puoi accettare, personalizzare o chiudere: chiudendo con
                  la X continui senza accettare.{' '}
                  <a href="/privacy" className="font-medium underline underline-offset-2 hover:text-[#D81B24]">
                    Cookie policy
                  </a>
                </p>
                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStats(false)
                      setMkt(false)
                      setView('panel')
                    }}
                    className={`${buttonBase} bg-[#EFEFEF] text-[#161616] hover:bg-[#E3E3E3]`}
                  >
                    Personalizza
                  </button>
                  <button
                    type="button"
                    onClick={() => commit(true, true)}
                    className={`${buttonBase} bg-[#D81B24] text-white hover:bg-[#B9161E]`}
                  >
                    Accetta
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="pr-8 font-[family-name:var(--font-poppins)] text-base font-semibold">
                  Scegli quali cookie usare
                </h2>
                <ul className="mt-3 divide-y divide-black/10">
                  <li className="flex items-center justify-between gap-4 py-3">
                    <span className="text-sm">Necessari (sempre attivi)</span>
                    <Switch checked disabled label="Necessari, sempre attivi" />
                  </li>
                  <li className="flex items-center justify-between gap-4 py-3">
                    <span className="text-sm">Statistiche</span>
                    <Switch checked={stats} onChange={setStats} label="Statistiche" />
                  </li>
                  <li className="flex items-center justify-between gap-4 py-3">
                    <span className="text-sm">Marketing</span>
                    <Switch checked={mkt} onChange={setMkt} label="Marketing" />
                  </li>
                </ul>
                <div className="mt-3 flex gap-3">
                  <button
                    type="button"
                    onClick={() => commit(false, false)}
                    className={`${buttonBase} bg-[#EFEFEF] text-[#161616] hover:bg-[#E3E3E3]`}
                  >
                    Rifiuta tutti
                  </button>
                  <button
                    type="button"
                    onClick={() => commit(stats, mkt)}
                    className={`${buttonBase} bg-[#D81B24] text-white hover:bg-[#B9161E]`}
                  >
                    Salva scelte
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
