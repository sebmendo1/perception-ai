'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Loader2, Sparkles } from 'lucide-react'
import { OnboardingStorage } from '@/lib/onboarding-storage'
import { toast } from 'sonner'

export default function OnboardingStep1() {
  const router = useRouter()
  const [appIdea, setAppIdea] = useState('')
  const [loading, setLoading] = useState(false)
  const [initializing, setInitializing] = useState(true)

  const loadExistingData = useCallback(() => {
    const existingData = OnboardingStorage.load()
    if (existingData?.appIdea) {
      setAppIdea(existingData.appIdea)
    }
    setInitializing(false)
  }, [])

  useEffect(() => {
    loadExistingData()
  }, [loadExistingData])

  const handleGenerate = async () => {
    if (appIdea.length < 10) {
      toast.error('Please provide more details about your app')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/onboarding/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appIdea }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || 'Failed to generate prompt')
        setLoading(false)
        return
      }

      OnboardingStorage.save({
        appIdea,
        systemPrompt: data.systemPrompt,
        appType: data.appType,
      })

      router.push('/onboarding/system-prompt')
    } catch (error) {
      console.error('Error generating prompt:', error)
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
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">What are you building?</CardTitle>
          <CardDescription className="text-base">
            Describe your app and we&apos;ll generate the perfect AI configuration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Textarea
            value={appIdea}
            onChange={(e) => setAppIdea(e.target.value)}
            placeholder="Describe your app in a few sentences..."
            rows={5}
            className="resize-none text-base"
            disabled={loading}
          />

          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">
              Need inspiration? Try these:
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                'A customer support chatbot for e-commerce',
                'A coding assistant for React developers',
                'A mental health companion app',
              ].map((example) => (
                <Button
                  key={example}
                  variant="outline"
                  size="sm"
                  onClick={() => setAppIdea(example)}
                  disabled={loading}
                  className="text-xs"
                >
                  {example}
                </Button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={appIdea.length < 10 || loading}
            className="w-full h-12 text-base"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating AI Configuration...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Generate AI Configuration
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
