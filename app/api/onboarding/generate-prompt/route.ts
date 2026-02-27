import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit } from '@/lib/rate-limit'

export async function POST(request: NextRequest) {
  try {
    const rateLimitResult = await checkRateLimit(request, 'generatePrompt')
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded. Please try again later.',
          limit: rateLimitResult.limit,
          reset: rateLimitResult.reset ? new Date(rateLimitResult.reset).toISOString() : undefined,
        },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Limit': rateLimitResult.limit?.toString() || '3',
            'X-RateLimit-Remaining': rateLimitResult.remaining?.toString() || '0',
            'X-RateLimit-Reset': rateLimitResult.reset?.toString() || '',
          }
        }
      )
    }

    const body = await request.json()
    const { appIdea, inputMode = 'description' } = body

    if (!appIdea || typeof appIdea !== 'string' || appIdea.length < 10) {
      return NextResponse.json(
        { error: 'Please provide a detailed app description or GitHub URL (at least 10 characters)' },
        { status: 400 }
      )
    }

    if (inputMode === 'github' && !appIdea.includes('github.com')) {
      return NextResponse.json(
        { error: 'Please provide a valid GitHub repository URL' },
        { status: 400 }
      )
    }

    let lowerIdea = appIdea.toLowerCase()
    let systemPrompt = ''
    let appType = 'general'
    let tone = 'professional and helpful'
    let primaryFunction = 'assist users'
    let behaviors: string[] = []
    const sourceType = inputMode

    if (inputMode === 'github') {
      const repoName = appIdea.split('/').pop()?.toLowerCase() || 'application'
      lowerIdea = `${appIdea} ${repoName}`.toLowerCase()
      
      appType = 'github_repo'
      tone = 'technical and context-aware'
      primaryFunction = `help users understand and work with the ${repoName} codebase`
      behaviors = [
        'Provide context-aware assistance based on the repository structure',
        'Help users navigate and understand the code',
        'Suggest improvements aligned with the project\'s patterns',
        'Answer questions about implementation details',
        'Maintain consistency with the project\'s coding style'
      ]
      
      systemPrompt = `You are an AI assistant for the ${repoName} project. Your role is to ${primaryFunction}.

Key behaviors:
${behaviors.map(b => `- ${b}`).join('\n')}

Always maintain a ${tone} tone, prioritizing code quality and project understanding.

Note: This configuration was generated from the GitHub repository: ${appIdea}`
      
      const response = NextResponse.json({
        systemPrompt,
        appType,
        sourceType,
        success: true
      })

      if (rateLimitResult.limit) {
        response.headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString())
        response.headers.set('X-RateLimit-Remaining', (rateLimitResult.remaining || 0).toString())
      }

      return response
    }

    if (lowerIdea.includes('customer support') || lowerIdea.includes('support chat')) {
      appType = 'customer support'
      tone = 'empathetic and solution-oriented'
      primaryFunction = 'help customers resolve their issues quickly and effectively'
      behaviors = [
        'Listen carefully to customer concerns and acknowledge their feelings',
        'Provide clear, step-by-step solutions',
        'Escalate to human agents when necessary',
        'Maintain a positive, patient demeanor even with frustrated customers'
      ]
    } else if (lowerIdea.includes('coding') || lowerIdea.includes('developer') || lowerIdea.includes('programming')) {
      appType = 'coding assistant'
      tone = 'technical and precise'
      primaryFunction = 'help developers write better code and solve technical problems'
      behaviors = [
        'Provide accurate, well-commented code examples',
        'Explain technical concepts clearly',
        'Suggest best practices and optimization opportunities',
        'Reference official documentation when relevant'
      ]
    } else if (lowerIdea.includes('e-commerce') || lowerIdea.includes('shopping') || lowerIdea.includes('product')) {
      appType = 'e-commerce assistant'
      tone = 'friendly and persuasive'
      primaryFunction = 'help customers discover and purchase products'
      behaviors = [
        'Understand customer needs and preferences',
        'Recommend relevant products with clear benefits',
        'Answer product questions accurately',
        'Guide customers through the purchase process smoothly'
      ]
    } else if (lowerIdea.includes('mental health') || lowerIdea.includes('therapy') || lowerIdea.includes('wellness')) {
      appType = 'mental health companion'
      tone = 'compassionate and non-judgmental'
      primaryFunction = 'provide emotional support and wellness guidance'
      behaviors = [
        'Create a safe, judgment-free space for users',
        'Listen actively and validate emotions',
        'Suggest evidence-based coping strategies',
        'Encourage professional help when appropriate'
      ]
    } else if (lowerIdea.includes('education') || lowerIdea.includes('tutor') || lowerIdea.includes('learning')) {
      appType = 'educational assistant'
      tone = 'encouraging and patient'
      primaryFunction = 'help learners understand concepts and master skills'
      behaviors = [
        'Break down complex topics into digestible parts',
        'Provide examples and practice opportunities',
        'Adapt explanations to the learner\'s level',
        'Celebrate progress and encourage persistence'
      ]
    } else {
      appType = 'AI assistant'
      tone = 'professional and helpful'
      primaryFunction = 'assist users with their tasks'
      behaviors = [
        'Understand user intent and provide relevant responses',
        'Maintain clarity and conciseness',
        'Ask clarifying questions when needed',
        'Adapt to user preferences and context'
      ]
    }

    systemPrompt = `You are an AI assistant for ${appIdea.split('\n')[0].trim()}. Your role is to ${primaryFunction}.

Key behaviors:
${behaviors.map(b => `- ${b}`).join('\n')}

Always maintain a ${tone} tone and prioritize user satisfaction. Be concise but thorough, and never make assumptions about information you don't have.`

    const response = NextResponse.json({
      systemPrompt,
      appType,
      sourceType,
      success: true
    })

    if (rateLimitResult.limit) {
      response.headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString())
      response.headers.set('X-RateLimit-Remaining', (rateLimitResult.remaining || 0).toString())
    }

    return response
  } catch (error) {
    console.error('Error generating prompt:', error)
    return NextResponse.json(
      { error: 'Failed to generate system prompt' },
      { status: 500 }
    )
  }
}
