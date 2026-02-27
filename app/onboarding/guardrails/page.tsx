'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, ArrowLeft, ArrowRight } from 'lucide-react'
import { GuardrailCard } from '@/components/onboarding/guardrail-card'
import { OnboardingStorage } from '@/lib/onboarding-storage'
import { toast } from 'sonner'

interface Guardrail {
  id: string
  title: string
  description: string
  details: string
  enabled: boolean
  examples?: string[]
}

export default function OnboardingStep3() {
  const router = useRouter()
  const [guardrails, setGuardrails] = useState<Guardrail[]>([])
  const [initializing, setInitializing] = useState(true)

  const loadData = useCallback(async () => {
    const data = OnboardingStorage.load()

    if (!data?.systemPrompt) {
      toast.error('Please start from the beginning')
      router.push('/')
      return
    }

    if (!data.guardrails) {
      try {
        const response = await fetch('/api/onboarding/generate-guardrails', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            appIdea: data.appIdea,
            appType: data.appType,
          }),
        })

        const guardrailsData = await response.json()

        if (!response.ok) {
          toast.error('Failed to load guardrails')
          router.push('/')
          return
        }

        const guardrailsList = guardrailsData.guardrails as Guardrail[]
        setGuardrails(guardrailsList)
        
        const guardrailsConfig: Record<string, boolean> = {}
        guardrailsList.forEach((g) => {
          guardrailsConfig[g.id] = g.enabled
        })
        OnboardingStorage.save({ guardrails: guardrailsConfig })
      } catch (error) {
        console.error('Error loading guardrails:', error)
        toast.error('An error occurred')
        router.push('/')
        return
      }
    } else {
      const response = await fetch('/api/onboarding/generate-guardrails', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appIdea: data.appIdea,
          appType: data.appType,
        }),
      })

      const guardrailsData = await response.json()
      const guardrailsList = guardrailsData.guardrails as Guardrail[]
      
      const updatedGuardrails = guardrailsList.map((g) => ({
        ...g,
        enabled: data.guardrails[g.id] ?? g.enabled,
      }))
      
      setGuardrails(updatedGuardrails)
    }

    setInitializing(false)
  }, [router])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const handleToggle = (id: string, enabled: boolean) => {
    setGuardrails((prev) =>
      prev.map((g) => (g.id === id ? { ...g, enabled } : g))
    )
    
    const data = OnboardingStorage.load()
    if (data) {
      const updatedGuardrails = { ...data.guardrails, [id]: enabled }
      OnboardingStorage.save({ guardrails: updatedGuardrails })
    }
  }

  const handleContinue = () => {
    const guardrailsConfig: Record<string, boolean> = {}
    guardrails.forEach((g) => {
      guardrailsConfig[g.id] = g.enabled
    })

    OnboardingStorage.save({ guardrails: guardrailsConfig })
    router.push('/onboarding/create-account')
  }

  if (initializing) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Card className="mb-6">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">AI Safety Guardrails</CardTitle>
          <CardDescription className="text-base">
            Protect your app from misuse with intelligent safety controls
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="space-y-4">
        {guardrails.map((guardrail) => (
          <GuardrailCard
            key={guardrail.id}
            id={guardrail.id}
            title={guardrail.title}
            description={guardrail.description}
            details={guardrail.details}
            enabled={guardrail.enabled}
            onToggle={handleToggle}
            examples={guardrail.examples}
          />
        ))}
      </div>

      <div className="mt-8 flex gap-3">
        <Button
          variant="outline"
          onClick={() => router.push('/onboarding/system-prompt')}
          className="flex-1"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <Button
          onClick={handleContinue}
          className="flex-1"
          size="lg"
        >
          Create Account to Get API Key
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}
