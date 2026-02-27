'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Zap, Loader2, Sparkles, FileText, Github, LogOut, LayoutDashboard } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { OnboardingStorage } from '@/lib/onboarding-storage'
import { initializeFingerprint } from '@/lib/fingerprint'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

type InputMode = 'description' | 'github'

export default function Home() {
  const router = useRouter()
  const [inputMode, setInputMode] = useState<InputMode>('description')
  const [appIdea, setAppIdea] = useState('')
  const [githubUrl, setGithubUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  const checkAuth = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    setUserEmail(user?.email ?? null)
    setAuthLoading(false)
  }, [])

  useEffect(() => {
    void initializeFingerprint()
  }, [])

  useEffect(() => {
    void checkAuth()
  }, [checkAuth])

  const handleLogout = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      setUserEmail(null)
      toast.success('Signed out successfully')
      router.refresh()
    } catch (error) {
      toast.error('Failed to sign out')
      console.error('Logout error:', error)
    }
  }

  const handleGenerate = async () => {
    const input = inputMode === 'description' ? appIdea : githubUrl
    
    if (input.length < 10) {
      toast.error(inputMode === 'description' 
        ? 'Please provide more details about your app'
        : 'Please provide a valid GitHub repository URL'
      )
      return
    }

    if (inputMode === 'github' && !githubUrl.includes('github.com')) {
      toast.error('Please provide a valid GitHub URL')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/onboarding/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          appIdea: input,
          inputMode,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || 'Failed to generate prompt')
        setLoading(false)
        return
      }

      OnboardingStorage.save({
        appIdea: input,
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


  return (
    <div className="relative min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <header className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Zap className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">Perception AI</span>
        </Link>

        <div className="flex items-center gap-3">
          {authLoading ? (
            <div className="h-9 w-24 rounded-md bg-muted/50 animate-pulse" aria-hidden />
          ) : userEmail ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-2 rounded-lg border border-border bg-card/80 backdrop-blur-sm px-3 py-2 hover:bg-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  aria-label="Open account menu"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                    {userEmail[0].toUpperCase()}
                  </div>
                  <span className="text-sm font-medium max-w-[140px] truncate hidden sm:inline">
                    {userEmail.split('@')[0]}
                  </span>
                  <span className="text-muted-foreground text-xs hidden md:inline max-w-[160px] truncate">
                    {userEmail}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-xs text-muted-foreground">Signed in as</p>
                  <p className="text-sm font-medium truncate">{userEmail}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="cursor-pointer">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-muted-foreground">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link href="/login">
                Log in
              </Link>
            </Button>
          )}
        </div>
      </header>

      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="mx-auto max-w-3xl space-y-8 w-full">
          <div className="space-y-4 text-center">
            <h1 className="text-6xl font-bold tracking-tight">
              AI guardrails for your app,
              <br />
              <span className="text-primary">configured in 60 seconds</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Describe your app and we&apos;ll generate the perfect AI configuration
            </p>
          </div>

          <div className="space-y-6">
            {/* Pill-style selector */}
            <div className="flex gap-3 justify-center mb-8">
              <button
                onClick={() => setInputMode('description')}
                disabled={loading}
                className={`
                  flex items-center justify-center gap-2 px-6 h-11 rounded-full text-sm font-medium transition-all
                  ${inputMode === 'description' 
                    ? 'bg-white text-black shadow-lg' 
                    : 'bg-transparent border-[1.5px] border-border text-foreground hover:bg-accent'
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
              >
                <FileText className="h-4 w-4" />
                Describe Your App
              </button>
              <button
                onClick={() => setInputMode('github')}
                disabled={loading}
                className={`
                  flex items-center justify-center gap-2 px-6 h-11 rounded-full text-sm font-medium transition-all
                  ${inputMode === 'github' 
                    ? 'bg-white text-black shadow-lg' 
                    : 'bg-transparent border-[1.5px] border-border text-foreground hover:bg-accent'
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
              >
                <Github className="h-4 w-4" />
                Paste GitHub Repo
              </button>
            </div>

            {/* Description input */}
            {inputMode === 'description' && (
              <Textarea
                value={appIdea}
                onChange={(e) => setAppIdea(e.target.value)}
                placeholder="Describe your app in a few sentences... What does it do? Who is it for?"
                rows={6}
                className="resize-none text-lg bg-card/50 backdrop-blur-sm border-2 focus:border-primary transition-colors h-[120px]"
                disabled={loading}
              />
            )}

            {/* GitHub URL input */}
            {inputMode === 'github' && (
              <div className="flex flex-col gap-3 bg-card/50 backdrop-blur-sm border-2 border-primary rounded-lg p-4 transition-colors" style={{ minHeight: '140px' }}>
                <Textarea
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/your-org/your-repo"
                  rows={2}
                  className="resize-none text-lg bg-transparent border-none focus:ring-0 focus:outline-none font-mono p-0 h-fit"
                  disabled={loading}
                />
                <div className="flex-1 rounded-lg border border-primary/20 bg-primary/5 p-3">
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">Note:</strong> We&apos;ll analyze your repository structure and generate tailored AI guardrails and system prompts for your project.
                  </p>
                </div>
              </div>
            )}

            <Button
              onClick={handleGenerate}
              disabled={(inputMode === 'description' ? appIdea.length < 10 : githubUrl.length < 10) || loading}
              className="w-full h-14 text-lg font-semibold"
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

            <p className="text-sm text-muted-foreground text-center">
              No credit card required • See your configuration before signing up
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

