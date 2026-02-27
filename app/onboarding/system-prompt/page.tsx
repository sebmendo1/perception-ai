'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Loader2, ArrowLeft, ArrowRight, RefreshCw, Edit2, Check } from 'lucide-react'
import { OnboardingStorage } from '@/lib/onboarding-storage'
import { SaveProgressCard } from '@/components/onboarding/save-progress-card'
import { ExitIntentModal } from '@/components/onboarding/exit-intent-modal'
import { useExitIntent } from '@/hooks/use-exit-intent'
import { toast } from 'sonner'

export default function OnboardingStep2() {
  const router = useRouter()
  const [systemPrompt, setSystemPrompt] = useState('')
  const [appIdea, setAppIdea] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [regenerating, setRegenerating] = useState(false)
  const [initializing, setInitializing] = useState(true)
  const { showExitIntent, dismissExitIntent } = useExitIntent(true)

  const loadData = useCallback(() => {
    const data = OnboardingStorage.load()

    if (!data?.systemPrompt || !data?.appIdea) {
      toast.error('Please start from the beginning')
      router.push('/')
      return
    }

    setSystemPrompt(data.systemPrompt)
    setAppIdea(data.appIdea)
    setInitializing(false)
  }, [router])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleRegenerate = async () => {
    setRegenerating(true)
    try {
      const response = await fetch('/api/onboarding/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appIdea }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || 'Failed to regenerate prompt')
        setRegenerating(false)
        return
      }

      setSystemPrompt(data.systemPrompt)
      OnboardingStorage.save({ systemPrompt: data.systemPrompt })
      toast.success('System prompt regenerated!')
      setRegenerating(false)
    } catch (error) {
      console.error('Error regenerating prompt:', error)
      toast.error('An error occurred. Please try again.')
      setRegenerating(false)
    }
  }

  const handleContinue = async () => {
    setLoading(true)
    try {
      OnboardingStorage.save({ systemPrompt })

      const data = OnboardingStorage.load()
      const generateResponse = await fetch('/api/onboarding/generate-guardrails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appIdea,
          appType: data?.appType,
        }),
      })

      const guardrailsData = await generateResponse.json()

      if (!generateResponse.ok) {
        toast.error(guardrailsData.error || 'Failed to generate guardrails')
        setLoading(false)
        return
      }

      OnboardingStorage.save({
        guardrails: guardrailsData.guardrailsConfig,
      })

      router.push('/onboarding/guardrails')
    } catch (error) {
      console.error('Error continuing:', error)
      toast.error('An error occurred. Please try again.')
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
    <div className="mx-auto max-w-4xl space-y-6">
      <SaveProgressCard />
      
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Your AI System Prompt</CardTitle>
          <CardDescription className="text-base">
            This defines how your AI assistant behaves and responds to users
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="relative">
            <Textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={12}
              className="resize-none text-base font-mono"
              readOnly={!isEditing}
              disabled={loading || regenerating}
            />
            {!isEditing && (
              <div className="absolute inset-0 cursor-not-allowed bg-muted/5" />
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setIsEditing(!isEditing)}
              disabled={loading || regenerating}
            >
              {isEditing ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Done Editing
                </>
              ) : (
                <>
                  <Edit2 className="mr-2 h-4 w-4" />
                  Edit
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleRegenerate}
              disabled={loading || regenerating}
            >
              {regenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Regenerating...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Regenerate
                </>
              )}
            </Button>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => router.push('/')}
              disabled={loading || regenerating}
              className="flex-1"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button
              onClick={handleContinue}
              disabled={loading || regenerating}
              className="flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Guardrails...
                </>
              ) : (
                <>
                  Looks Good, Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <ExitIntentModal open={showExitIntent} onClose={dismissExitIntent} />
    </div>
  )
}
