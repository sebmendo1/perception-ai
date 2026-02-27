'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Mail, Loader2, Check, X } from 'lucide-react'
import { toast } from 'sonner'

interface SaveProgressCardProps {
  onSaved?: () => void
}

export function SaveProgressCard({ onSaved }: SaveProgressCardProps) {
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  const handleSave = async () => {
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address')
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/onboarding/save-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || 'Failed to save progress')
        setSaving(false)
        return
      }

      setSaved(true)
      toast.success('Progress saved! Check your email for a resume link.')
      
      if (onSaved) {
        onSaved()
      }
    } catch (error) {
      console.error('Error saving progress:', error)
      toast.error('An error occurred. Please try again.')
      setSaving(false)
    }
  }

  if (dismissed || saved) {
    return null
  }

  return (
    <Card className="border-primary/20 bg-primary/5 relative">
      <Button
        variant="ghost"
        size="sm"
        className="absolute top-2 right-2 h-6 w-6 p-0"
        onClick={() => setDismissed(true)}
      >
        <X className="h-4 w-4" />
      </Button>
      <CardContent className="pt-6">
        <div className="flex items-start gap-3">
          <Mail className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <div>
              <h4 className="font-medium mb-1">Save your progress (optional)</h4>
              <p className="text-sm text-muted-foreground">
                We&apos;ll email you this configuration so you don&apos;t lose your work
              </p>
            </div>
            <div className="flex gap-2">
              <Input 
                type="email" 
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={saving}
                className="flex-1"
              />
              <Button 
                variant="outline" 
                onClick={handleSave}
                disabled={!email || saving}
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : saved ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Saved
                  </>
                ) : (
                  'Save'
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
