'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, Loader2, ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { IntegrationCode } from '@/components/onboarding/integration-code'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function OnboardingComplete() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [apiKey, setApiKey] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchApiKey = useCallback(async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        toast.error('Please sign in to continue')
        router.push('/')
        return
      }

      const { data: project, error } = await supabase
        .from('projects')
        .select('perception_api_key')
        .eq('user_id', user.id)
        .single()

      if (error || !project) {
        console.error('Error fetching project:', error)
        toast.error('Failed to load API key')
        return
      }

      setApiKey(project.perception_api_key)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching API key:', error)
      toast.error('An error occurred')
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    const steps = [
      { delay: 500, message: 'System prompt configured' },
      { delay: 1000, message: 'Guardrails activated' },
      { delay: 1500, message: 'API key generated' },
    ]

    steps.forEach((s, index) => {
      setTimeout(() => setStep(index + 1), s.delay)
    })

    setTimeout(() => {
      void fetchApiKey()
    }, 2000)
  }, [fetchApiKey])

  const completionSteps = [
    'System prompt configured',
    'Guardrails activated',
    'API key generated',
  ]

  if (loading || !apiKey) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="mx-auto max-w-md space-y-8 text-center">
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="relative">
                <div className="h-20 w-20 rounded-full border-4 border-primary/20 bg-primary/10 flex items-center justify-center">
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                </div>
              </div>
            </div>
            
            <h2 className="text-2xl font-bold">Setting up your dashboard...</h2>
          </div>

          <div className="space-y-3">
            {completionSteps.map((message, index) => (
              <div
                key={message}
                className={`flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all ${
                  index < step ? 'opacity-100' : 'opacity-40'
                }`}
              >
                {index < step ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30 flex-shrink-0" />
                )}
                <span className="text-sm font-medium">{message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-green-500" />
          </div>
        </div>
        <div>
          <h1 className="text-4xl font-bold mb-2">You&apos;re All Set!</h1>
          <p className="text-lg text-muted-foreground">
            Your AI guardrails are live. Here&apos;s your integration code:
          </p>
        </div>
      </div>

      <IntegrationCode apiKey={apiKey} />

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">Quick Start Guide</CardTitle>
          <CardDescription>Get started in 3 simple steps</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-3">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold flex-shrink-0">
              1
            </div>
            <div>
              <p className="font-medium">Install the SDK</p>
              <p className="text-sm text-muted-foreground">
                Run <code className="px-1.5 py-0.5 rounded bg-muted">npm install @perception-ai/sdk</code> in your project
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold flex-shrink-0">
              2
            </div>
            <div>
              <p className="font-medium">Copy the code above</p>
              <p className="text-sm text-muted-foreground">
                Replace your existing OpenAI/Anthropic client with Perception AI
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold flex-shrink-0">
              3
            </div>
            <div>
              <p className="font-medium">Configure your LLM keys</p>
              <p className="text-sm text-muted-foreground">
                Add your OpenAI or Anthropic API keys in the dashboard
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-center pt-4">
        <Button
          size="lg"
          onClick={() => router.push('/dashboard')}
          className="h-12 px-8"
        >
          Go to Dashboard
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}

