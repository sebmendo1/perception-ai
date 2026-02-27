'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, CheckCircle2, ArrowLeft } from 'lucide-react'
import { OnboardingStorage } from '@/lib/onboarding-storage'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function CreateAccount() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [initializing, setInitializing] = useState(true)
  const [summary, setSummary] = useState({
    appIdea: '',
    promptLength: 0,
    guardrailsCount: 0,
  })

  const loadSummary = useCallback(() => {
    const data = OnboardingStorage.load()

    if (!data?.systemPrompt || !data?.guardrails) {
      toast.error('Please complete the configuration first')
      router.push('/')
      return
    }

    setSummary({
      appIdea: data.appIdea.split('\n')[0].slice(0, 100),
      promptLength: data.systemPrompt.length,
      guardrailsCount: Object.values(data.guardrails).filter(Boolean).length,
    })
    setInitializing(false)
  }, [router])

  useEffect(() => {
    loadSummary()
  }, [loadSummary])

  const handleGoogleSignIn = async () => {
    setLoading(true)
    try {
      const data = OnboardingStorage.load()
      if (!data) {
        toast.error('Configuration data lost. Please start over.')
        router.push('/')
        return
      }

      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        toast.error('Failed to sign in with Google')
        console.error('Google sign in error:', error)
        setLoading(false)
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.')
      console.error('Sign in error:', error)
      setLoading(false)
    }
  }

  if (initializing) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Your Configuration is Ready</CardTitle>
          <CardDescription className="text-base">
            Create your account to get your API key and start using Perception AI
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-6">
            <h3 className="font-semibold text-lg">What you&apos;ve configured:</h3>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">App Idea</p>
                  <p className="text-sm text-muted-foreground">{summary.appIdea}...</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Custom System Prompt</p>
                  <p className="text-sm text-muted-foreground">
                    {summary.promptLength} characters, tailored to your app
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">AI Safety Guardrails</p>
                  <p className="text-sm text-muted-foreground">
                    {summary.guardrailsCount} guardrails enabled
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <Button
              size="lg"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full h-14 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Create Account with Google
                </>
              )}
            </Button>

            <p className="text-sm text-muted-foreground text-center">
              Free forever • No credit card required • Get your API key instantly
            </p>
          </div>

          <div className="pt-4">
            <Button
              variant="ghost"
              onClick={() => router.push('/onboarding/guardrails')}
              disabled={loading}
              className="w-full"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Guardrails
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
