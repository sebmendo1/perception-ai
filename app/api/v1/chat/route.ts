import { streamText } from 'ai'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { runGuardrails, redactPII } from '@/lib/utils/guardrails'
import { calculateCost } from '@/lib/utils/cost-calculator'
import { NextRequest } from 'next/server'

export const runtime = 'edge'

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface ChatRequest {
  messages: ChatMessage[]
  model?: string
  user_id?: string
  session_id?: string
}

export async function POST(req: NextRequest) {
  const startTime = Date.now()

  try {
    // Extract API key from Authorization header
    const authHeader = req.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return Response.json(
        { error: 'Missing or invalid Authorization header' },
        { status: 401 }
      )
    }

    const perceptionApiKey = authHeader.substring(7)

    // Parse request body
    const body: ChatRequest = await req.json()
    const { messages, model: requestedModel, session_id } = body

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return Response.json(
        { error: 'Invalid messages array' },
        { status: 400 }
      )
    }

    // Step 1: Validate API key and fetch project configuration
    const { data: project, error: projectError } = await supabaseAdmin
      .from('projects')
      .select(`
        id,
        name,
        configurations (
          system_prompt,
          guardrails
        ),
        provider_keys (
          provider_name,
          api_key
        )
      `)
      .eq('perception_api_key', perceptionApiKey)
      .single()

    if (projectError || !project) {
      return Response.json(
        { error: 'Invalid Perception API key' },
        { status: 401 }
      )
    }

    // Extract configuration
    const config = Array.isArray(project.configurations) 
      ? project.configurations[0] 
      : project.configurations

    if (!config) {
      return Response.json(
        { error: 'Project configuration not found' },
        { status: 500 }
      )
    }

    const systemPrompt = config.system_prompt || 'You are a helpful AI assistant.'
    const guardrails = config.guardrails || {}

    // Step 2: Pre-flight guardrails check
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')
    
    if (lastUserMessage) {
      let messageContent = lastUserMessage.content

      // Redact PII if enabled
      if (guardrails.redact_pii) {
        messageContent = redactPII(messageContent)
        lastUserMessage.content = messageContent
      }

      // Run guardrails
      const guardrailResult = runGuardrails(messageContent, guardrails)
      
      if (guardrailResult.blocked) {
        // Log blocked request
        await supabaseAdmin.from('telemetry_logs').insert({
          project_id: project.id,
          session_id: session_id || null,
          latency_ms: Date.now() - startTime,
          total_tokens: 0,
          prompt_tokens: 0,
          completion_tokens: 0,
          cost_usd: 0,
          status: 'blocked',
          flag_reason: guardrailResult.reason,
          model: requestedModel || 'unknown',
        })

        return Response.json(
          { 
            error: 'Blocked by Perception AI',
            reason: guardrailResult.reason 
          },
          { status: 400 }
        )
      }
    }

    // Step 3: Get provider API key
    const providerKeys = Array.isArray(project.provider_keys)
      ? project.provider_keys
      : [project.provider_keys]

    // Determine which provider to use based on requested model
    let provider: 'openai' | 'anthropic' = 'openai'
    const modelName = requestedModel || 'gpt-4o-mini'

    if (modelName.includes('claude') || modelName.includes('anthropic')) {
      provider = 'anthropic'
    }

    const providerKey = providerKeys.find(k => k.provider_name === provider)

    if (!providerKey || !providerKey.api_key) {
      return Response.json(
        { error: `No API key configured for provider: ${provider}` },
        { status: 500 }
      )
    }

    // Step 4: Inject system prompt
    const modifiedMessages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...messages.filter(m => m.role !== 'system')
    ]

    // Step 5: Route to LLM via Vercel AI SDK
    // Create provider instances with custom API keys
    const { createOpenAI } = await import('@ai-sdk/openai')
    const { createAnthropic } = await import('@ai-sdk/anthropic')

    let modelInstance

    if (provider === 'openai') {
      const customOpenAI = createOpenAI({
        apiKey: providerKey.api_key,
      })
      modelInstance = customOpenAI(modelName)
    } else if (provider === 'anthropic') {
      const customAnthropic = createAnthropic({
        apiKey: providerKey.api_key,
      })
      modelInstance = customAnthropic(modelName)
    } else {
      return Response.json(
        { error: `Unsupported provider: ${provider}` },
        { status: 500 }
      )
    }

    // Step 6: Stream response with telemetry
    const result = streamText({
      // @ts-expect-error - LanguageModelV3 is compatible with streamText at runtime
      model: modelInstance,
      messages: modifiedMessages,
      onFinish: async ({ usage }) => {
        // Step 7: Log telemetry (non-blocking)
        const latency = Date.now() - startTime
        const cost = calculateCost(
          {
            promptTokens: usage.promptTokens,
            completionTokens: usage.completionTokens,
            totalTokens: usage.totalTokens,
          },
          modelName
        )

        await supabaseAdmin.from('telemetry_logs').insert({
          project_id: project.id,
          session_id: session_id || null,
          latency_ms: latency,
          total_tokens: usage.totalTokens,
          prompt_tokens: usage.promptTokens,
          completion_tokens: usage.completionTokens,
          cost_usd: cost,
          status: 'success',
          flag_reason: null,
          model: modelName,
        })
      },
    })

    // Step 8: Return streaming response
    return result.toDataStreamResponse()

  } catch (error) {
    console.error('API Gateway Error:', error)
    
    return Response.json(
      { 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
