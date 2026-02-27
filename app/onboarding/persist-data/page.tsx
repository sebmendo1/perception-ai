'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, AlertCircle } from 'lucide-react'
import { OnboardingStorage } from '@/lib/onboarding-storage'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function PersistData() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('Checking authentication...')

  useEffect(() => {
    const saveData = async () => {
      try {
        setStatus('Loading your configuration...')
        const data = OnboardingStorage.load()
        
        if (!data?.systemPrompt || !data?.guardrails) {
          setError('Configuration data not found. Please start over.')
          return
        }

        setStatus('Verifying your account...')
        const supabase = createClient()
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
          setError('Authentication failed. Please try again.')
          return
        }

        setStatus('Creating your project...')
        const { data: existingProject } = await supabase
          .from('projects')
          .select('id')
          .eq('user_id', user.id)
          .single()

        let projectId: string

        if (existingProject) {
          projectId = existingProject.id
        } else {
          const appName = data.appIdea.split('\n')[0].trim().slice(0, 50) || 'My App'
          
          console.log('Attempting to create project with:', {
            user_id: user.id,
            name: appName,
          })
          
          const { data: newProject, error: projectError } = await supabase
            .from('projects')
            .insert({
              user_id: user.id,
              name: appName,
            })
            .select('id')
            .single()

          if (projectError) {
            console.error('Error creating project:', {
              error: projectError,
              message: projectError.message,
              details: projectError.details,
              hint: projectError.hint,
              code: projectError.code,
            })
            setError(`Failed to create project: ${projectError.message || 'Unknown error'}`)
            return
          }
          
          if (!newProject) {
            console.error('No project returned but no error')
            setError('Failed to create project. Please try again.')
            return
          }

          projectId = newProject.id
        }

        setStatus('Saving your configuration...')
        const { error: configError } = await supabase
          .from('configurations')
          .update({
            system_prompt: data.systemPrompt,
            guardrails: data.guardrails,
          })
          .eq('project_id', projectId)

        if (configError) {
          console.error('Error saving configuration:', configError)
          setError('Failed to save configuration. Please try again.')
          return
        }

        setStatus('Finalizing setup...')
        OnboardingStorage.clear()

        setTimeout(() => {
          router.push('/onboarding/complete')
        }, 500)
      } catch (error) {
        console.error('Error persisting data:', error)
        setError('An unexpected error occurred. Please try again.')
      }
    }

    void saveData()
  }, [router])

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
                <h2 className="text-xl font-semibold">Something went wrong</h2>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => router.push('/')}
                  className="flex-1"
                >
                  Start Over
                </Button>
                <Button
                  onClick={() => router.push('/onboarding/create-account')}
                  className="flex-1"
                >
                  Try Again
                </Button>
              </div>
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
            <h2 className="text-2xl font-bold">Setting up your account...</h2>
            <p className="text-sm text-muted-foreground">{status}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
