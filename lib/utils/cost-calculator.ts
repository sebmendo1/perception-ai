interface TokenUsage {
  promptTokens: number
  completionTokens: number
  totalTokens: number
}

interface ModelPricing {
  input: number  // per 1M tokens
  output: number // per 1M tokens
}

// Pricing as of Feb 2026 (update quarterly)
const MODEL_PRICING: Record<string, ModelPricing> = {
  // OpenAI
  'gpt-4o': { input: 2.50, output: 10.00 },
  'gpt-4o-mini': { input: 0.15, output: 0.60 },
  'gpt-4-turbo': { input: 10.00, output: 30.00 },
  'gpt-4': { input: 30.00, output: 60.00 },
  'gpt-3.5-turbo': { input: 0.50, output: 1.50 },
  
  // Anthropic
  'claude-3-5-sonnet-20241022': { input: 3.00, output: 15.00 },
  'claude-3-5-haiku-20241022': { input: 0.80, output: 4.00 },
  'claude-3-opus-20240229': { input: 15.00, output: 75.00 },
  'claude-3-sonnet-20240229': { input: 3.00, output: 15.00 },
  'claude-3-haiku-20240307': { input: 0.25, output: 1.25 },
}

/**
 * Calculate cost in USD based on token usage and model
 */
export function calculateCost(usage: TokenUsage, model: string): number {
  const pricing = MODEL_PRICING[model]
  
  if (!pricing) {
    console.warn(`Unknown model pricing for: ${model}. Using default rates.`)
    // Default fallback pricing
    return (usage.promptTokens * 0.50 + usage.completionTokens * 1.50) / 1_000_000
  }

  const inputCost = (usage.promptTokens / 1_000_000) * pricing.input
  const outputCost = (usage.completionTokens / 1_000_000) * pricing.output
  
  return inputCost + outputCost
}

/**
 * Get pricing info for a model
 */
export function getModelPricing(model: string): ModelPricing | null {
  return MODEL_PRICING[model] || null
}

/**
 * Format cost as USD string
 */
export function formatCost(cost: number): string {
  return `$${cost.toFixed(6)}`
}
