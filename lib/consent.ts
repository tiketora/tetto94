export const CONSENT_KEY = 't94_consent'
export const LEGACY_CONSENT_KEY = 'tetto94_cookie_consent'
export const CONSENT_MAX_AGE_MS = 183 * 864e5
export const OPEN_CONSENT_EVENT = 't94-open-consent'

export interface StoredConsent {
  ts: number
  stats: boolean
  mkt: boolean
}

declare global {
  interface Window {
    t94HasChoice?: boolean
    t94SaveConsent?: (stats: boolean, mkt: boolean) => void
    dataLayer?: unknown[]
  }
}

export function readConsent(): StoredConsent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY)
    if (!raw) return null
    const c = JSON.parse(raw) as StoredConsent | null
    if (c && typeof c.ts === 'number' && Date.now() - c.ts < CONSENT_MAX_AGE_MS) return c
  } catch {}
  return null
}

function consentState(stats: boolean, mkt: boolean) {
  const a = stats ? 'granted' : 'denied'
  const m = mkt ? 'granted' : 'denied'
  return { analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m }
}

/** Saves the choice for 6 months and updates Google Consent Mode. */
export function saveConsent(stats: boolean, mkt: boolean): void {
  if (typeof window.t94SaveConsent === 'function') {
    window.t94SaveConsent(stats, mkt)
    return
  }
  // Fallback if the inline consent script has not run yet.
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ ts: Date.now(), stats, mkt }))
  } catch {}
  const layer = (window.dataLayer = window.dataLayer || [])
  // gtag.js only accepts the `arguments` object, not a plain array.
  ;(function (..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments)
  })('consent', 'update', consentState(stats, mkt))
  window.t94HasChoice = true
  document.dispatchEvent(new Event('t94-consent-done'))
}
