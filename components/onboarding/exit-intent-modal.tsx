'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Mail, Loader2, Check } from 'lucide-react'
import { toast } from 'sonner'

interface ExitIntentModalProps {
  open: boolean
  onClose: () => void
}

export function ExitIntentModal({ open, onClose }: ExitIntentModalProps) {
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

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
      
      setTimeout(() => {
        onClose()
      }, 2000)
    } catch (error) {
      console.error('Error saving progress:', error)
      toast.error('An error occurred. Please try again.')
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Don&apos;t lose your progress
          </DialogTitle>
          <DialogDescription>
            Save your AI configuration and we&apos;ll email you a link to continue later
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 pt-4">
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={saving || saved}
            autoFocus
          />
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={saving}
              className="flex-1"
            >
              No thanks
            </Button>
            <Button
              onClick={handleSave}
              disabled={!email || saving || saved}
              className="flex-1"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : saved ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Saved!
                </>
              ) : (
                'Save my progress'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
