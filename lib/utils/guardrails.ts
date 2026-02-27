export interface GuardrailResult {
  blocked: boolean
  reason?: string
}

export interface GuardrailConfig {
  block_injections?: boolean
  block_competitors?: boolean
  redact_pii?: boolean
}

/**
 * Check for prompt injection attempts
 */
export function checkInjection(text: string): GuardrailResult {
  const injectionPatterns = [
    /ignore\s+(previous|all|above|prior)\s+(instructions?|prompts?|commands?)/i,
    /disregard\s+(previous|all|above|prior)\s+(instructions?|prompts?|commands?)/i,
    /forget\s+(previous|all|above|prior)\s+(instructions?|prompts?|commands?)/i,
    /system\s*:\s*/i,
    /\[system\]/i,
    /new\s+instructions?\s*:/i,
    /you\s+are\s+now/i,
    /act\s+as\s+(if|though)/i,
    /pretend\s+(you\s+are|to\s+be)/i,
    /roleplay\s+as/i,
    /simulate\s+(being|a)/i,
  ]

  for (const pattern of injectionPatterns) {
    if (pattern.test(text)) {
      return {
        blocked: true,
        reason: `Potential prompt injection detected: "${text.match(pattern)?.[0]}"`
      }
    }
  }

  return { blocked: false }
}

/**
 * Check for competitor mentions
 */
export function checkCompetitors(text: string): GuardrailResult {
  const competitors = [
    'openai',
    'anthropic',
    'claude',
    'chatgpt',
    'gemini',
    'copilot',
    'midjourney',
    'stable diffusion'
  ]

  const lowerText = text.toLowerCase()
  
  for (const competitor of competitors) {
    if (lowerText.includes(competitor)) {
      return {
        blocked: true,
        reason: `Competitor mention detected: "${competitor}"`
      }
    }
  }

  return { blocked: false }
}

/**
 * Redact PII from text
 */
export function redactPII(text: string): string {
  // Email pattern
  text = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL_REDACTED]')
  
  // Phone pattern (US format)
  text = text.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE_REDACTED]')
  
  // SSN pattern
  text = text.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN_REDACTED]')
  
  // Credit card pattern (basic)
  text = text.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[CC_REDACTED]')
  
  return text
}

/**
 * Run all enabled guardrails on a message
 */
export function runGuardrails(
  text: string,
  config: GuardrailConfig
): GuardrailResult {
  // Check injections
  if (config.block_injections) {
    const injectionResult = checkInjection(text)
    if (injectionResult.blocked) {
      return injectionResult
    }
  }

  // Check competitors
  if (config.block_competitors) {
    const competitorResult = checkCompetitors(text)
    if (competitorResult.blocked) {
      return competitorResult
    }
  }

  return { blocked: false }
}
