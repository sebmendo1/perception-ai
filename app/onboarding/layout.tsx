'use client'

import { Zap } from 'lucide-react'
import { ProgressSteps } from '@/components/onboarding/progress-steps'
import { usePathname } from 'next/navigation'

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  
  let currentStep = 1
  if (pathname.includes('/system-prompt')) {
    currentStep = 2
  } else if (pathname.includes('/guardrails')) {
    currentStep = 3
  } else if (pathname.includes('/complete')) {
    currentStep = 4
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="border-b border-border/50 bg-background/50 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Perception AI</span>
          </div>
          {currentStep <= 3 && (
            <div className="hidden md:block">
              <ProgressSteps currentStep={currentStep} />
            </div>
          )}
        </div>
      </header>
      <main className="container mx-auto px-4 py-12">
        {currentStep <= 3 && (
          <div className="mb-8 md:hidden">
            <ProgressSteps currentStep={currentStep} />
          </div>
        )}
        {children}
      </main>
    </div>
  )
}
