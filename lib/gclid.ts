const KEY = 'tetto94_gclid'

/** Reads ?gclid= from the URL once and keeps it for the visit. */
export function captureGclid(): void {
  if (typeof window === 'undefined') return
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('gclid')
    if (fromUrl) sessionStorage.setItem(KEY, fromUrl)
  } catch {
    // sessionStorage unavailable: lead is simply sent without gclid
  }
}

export function getGclid(): string {
  if (typeof window === 'undefined') return ''
  captureGclid()
  try {
    return sessionStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}
