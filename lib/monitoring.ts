interface AbuseMetric {
  event: string
  properties: Record<string, unknown>
  timestamp: string
}

export function trackAbuseMetric(event: string, properties: Record<string, unknown>): void {
  const metric: AbuseMetric = {
    event,
    properties,
    timestamp: new Date().toISOString(),
  }
  
  console.log('[ABUSE_DETECTION]', metric)
  
  if (typeof window !== 'undefined') {
    const windowWithVa = window as typeof window & { va?: (action: string, event: string, properties: Record<string, unknown>) => void };
    if (windowWithVa.va) {
      try {
        windowWithVa.va('track', event, properties)
      } catch (error) {
        console.warn('Failed to track to Vercel Analytics:', error)
      }
    }
  }
}

export function trackConversionEvent(step: string, properties?: Record<string, unknown>): void {
  const event = `onboarding_${step}`
  
  console.log('[CONVERSION]', { event, properties, timestamp: new Date().toISOString() })
  
  if (typeof window !== 'undefined') {
    const windowWithVa = window as typeof window & { va?: (action: string, event: string, properties: Record<string, unknown>) => void };
    if (windowWithVa.va) {
      try {
        windowWithVa.va('track', event, properties || {})
      } catch (error) {
        console.warn('Failed to track conversion:', error)
      }
    }
  }
}
