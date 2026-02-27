'use client'

import { useEffect, useState } from 'react'

export function useExitIntent(enabled: boolean = true) {
  const [showExitIntent, setShowExitIntent] = useState(false)
  const [hasShown, setHasShown] = useState(false)

  useEffect(() => {
    if (!enabled || hasShown) return

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !hasShown) {
        setShowExitIntent(true)
        setHasShown(true)
      }
    }

    document.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [enabled, hasShown])

  const dismissExitIntent = () => {
    setShowExitIntent(false)
  }

  return { showExitIntent, dismissExitIntent }
}
