import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { systemPrompt, guardrails, projectName } = body

    const { data: project } = await supabase
      .from('projects')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      )
    }

    if (projectName) {
      const { error: projectError } = await supabase
        .from('projects')
        .update({ name: projectName })
        .eq('id', project.id)

      if (projectError) {
        console.error('Error updating project name:', projectError)
      }
    }

    if (systemPrompt !== undefined || guardrails !== undefined) {
      const updateData: { system_prompt?: string; guardrails?: object } = {}
      
      if (systemPrompt !== undefined) {
        updateData.system_prompt = systemPrompt
      }
      
      if (guardrails !== undefined) {
        updateData.guardrails = guardrails
      }

      const { error: configError } = await supabase
        .from('configurations')
        .update(updateData)
        .eq('project_id', project.id)

      if (configError) {
        console.error('Error updating configuration:', configError)
        return NextResponse.json(
          { error: 'Failed to save configuration' },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in save-config:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
