import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { NextRequest } from 'next/server'

const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null

export const rateLimiters = redis ? {
  generatePrompt: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '1 h'),
    analytics: true,
    prefix: 'ratelimit:generate-prompt',
  }),
  
  generateGuardrails: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '1 h'),
    analytics: true,
    prefix: 'ratelimit:generate-guardrails',
  }),
  
  saveDraft: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1 h'),
    analytics: true,
    prefix: 'ratelimit:save-draft',
  }),
} : null

export function getClientIdentifier(request: NextRequest): string {
  const fingerprint = request.cookies.get('client_fp')?.value
  if (fingerprint) {
    return `fp:${fingerprint}`
  }
  
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0].trim() : 
              request.headers.get('x-real-ip') || 
              'unknown'
  
  return `ip:${ip}`
}

export async function checkRateLimit(
  request: NextRequest,
  limiter: 'generatePrompt' | 'generateGuardrails' | 'saveDraft'
): Promise<{
  success: boolean
  limit?: number
  remaining?: number
  reset?: number
}> {
  if (!rateLimiters) {
    return { success: true }
  }

  const identifier = getClientIdentifier(request)
  const ratelimiter = rateLimiters[limiter]
  
  if (!ratelimiter) {
    return { success: true }
  }

  const { success, limit, reset, remaining } = await ratelimiter.limit(identifier)
  
  return { success, limit, reset, remaining }
}
