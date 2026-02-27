'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Loader2, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { OnboardingStorage } from '@/lib/onboarding-storage'
import { createClient } from '@/lib/supabase/client'

export default function ResumeDraft() {
  const router = useRouter()
  const params = useParams()
  const token = params.token as string
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('Loading your configuration...')

  useEffect(() => {
    const loadDraft = async () => {
      try {
        const supabase = createClient()

        setStatus('Retrieving your draft...')
        const { data: project, error: projectError } = await supabase
          .from('projects')
          .select('id, is_claimed, save_email')
          .eq('anonymous_token', token)
          .single()

        if (projectError || !project) {
          setError('Draft not found or has expired')
          return
        }

        if (project.is_claimed) {
          setError('This draft has already been claimed. Please sign in to access your project.')
          return
        }

        setStatus('Loading configuration...')
        const { data: config, error: configError } = await supabase
          .from('configurations')
          .select('system_prompt, guardrails')
          .eq('project_id', project.id)
          .single()

        if (configError || !config) {
          setError('Configuration not found')
          return
        }

        setStatus('Restoring your progress...')
        OnboardingStorage.save({
          appIdea: `Draft project (${project.save_email || 'saved'})`,
          systemPrompt: config.system_prompt,
          appType: 'general',
          guardrails: config.guardrails as Record<string, boolean>,
        })

        setTimeout(() => {
          router.push('/onboarding/system-prompt')
        }, 500)
      } catch (error) {
        console.error('Error loading draft:', error)
        setError('An unexpected error occurred')
      }
    }

    if (token) {
      void loadDraft()
    } else {
      setError('Invalid resume link')
    }
  }, [token, router])

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-semibold">Unable to Resume</h2>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
              <Button
                onClick={() => router.push('/')}
                className="w-full"
              >
                Start Fresh
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="mx-auto max-w-md space-y-8 text-center">
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="relative">
              <div className="h-20 w-20 rounded-full border-4 border-primary/20 bg-primary/10 flex items-center justify-center">
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Resuming your progress...</h2>
            <p className="text-sm text-muted-foreground">{status}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
