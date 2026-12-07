'use client'

import { OPEN_CONSENT_EVENT } from '@/lib/consent'

export default function CookiePreferencesLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => document.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className={className}
    >
      Preferenze cookie
    </button>
  )
}
