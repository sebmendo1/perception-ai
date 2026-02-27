import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { checkRateLimit } from '@/lib/rate-limit'

export async function POST(request: NextRequest) {
  try {
    const rateLimitResult = await checkRateLimit(request, 'saveDraft')
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded. Please try again later.',
          limit: rateLimitResult.limit,
          reset: rateLimitResult.reset ? new Date(rateLimitResult.reset).toISOString() : undefined,
        },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { email } = body

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email address required' },
        { status: 400 }
      )
    }

    const cookieHeader = request.headers.get('cookie') || ''
    const cookies = cookieHeader.split('; ')
    const onboardingCookie = cookies.find(c => c.startsWith('perception_onboarding_token='))
    
    if (!onboardingCookie) {
      return NextResponse.json(
        { error: 'No configuration data found' },
        { status: 400 }
      )
    }

    const token = onboardingCookie.split('=')[1]
    let onboardingData
    
    try {
      onboardingData = JSON.parse(atob(token))
    } catch {
      return NextResponse.json(
        { error: 'Invalid configuration data' },
        { status: 400 }
      )
    }

    if (!onboardingData.systemPrompt || !onboardingData.guardrails) {
      return NextResponse.json(
        { error: 'Incomplete configuration data' },
        { status: 400 }
      )
    }

    const supabase = supabaseAdmin
    const anonymousToken = crypto.randomUUID()
    const draftExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    const appName = onboardingData.appIdea?.split('\n')[0].trim().slice(0, 50) || 'Draft Project'

    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert({
        name: appName,
        anonymous_token: anonymousToken,
        is_claimed: false,
        save_email: email,
        draft_expires_at: draftExpiresAt,
      })
      .select('id')
      .single()

    if (projectError || !project) {
      console.error('Error creating draft project:', projectError)
      return NextResponse.json(
        { error: 'Failed to save draft' },
        { status: 500 }
      )
    }

    const { error: configError } = await supabase
      .from('configurations')
      .update({
        system_prompt: onboardingData.systemPrompt,
        guardrails: onboardingData.guardrails,
      })
      .eq('project_id', project.id)

    if (configError) {
      console.error('Error saving configuration:', configError)
      return NextResponse.json(
        { error: 'Failed to save configuration' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      token: anonymousToken,
      resumeUrl: `${request.nextUrl.origin}/onboarding/resume/${anonymousToken}`,
    })
  } catch (error) {
    console.error('Error in save-draft:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
