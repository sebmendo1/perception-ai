export async function generateFingerprint(): Promise<string> {
  try {
    const FingerprintJS = await import('@fingerprintjs/fingerprintjs')
    const fp = await FingerprintJS.default.load()
    const result = await fp.get()
    return result.visitorId
  } catch (error) {
    console.warn('Fingerprint generation failed:', error)
    return `fallback_${Date.now()}_${Math.random().toString(36).slice(2)}`
  }
}

export function setFingerprintCookie(fingerprint: string): void {
  const maxAge = 30 * 24 * 60 * 60
  document.cookie = `client_fp=${fingerprint}; path=/; max-age=${maxAge}; SameSite=Lax`
}

export function getFingerprintFromCookie(): string | null {
  const cookie = document.cookie
    .split('; ')
    .find(row => row.startsWith('client_fp='))
  
  if (cookie) {
    return cookie.split('=')[1]
  }
  
  return null
}

export async function initializeFingerprint(): Promise<string> {
  const existing = getFingerprintFromCookie()
  if (existing) {
    return existing
  }
  
  const fingerprint = await generateFingerprint()
  setFingerprintCookie(fingerprint)
  return fingerprint
}
