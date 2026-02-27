export interface OnboardingData {
  appIdea: string
  systemPrompt: string
  appType: string
  guardrails: Record<string, boolean>
  timestamp: number
  inputMode?: 'description' | 'github'
  sourceType?: string
}

export class OnboardingStorage {
  private static STORAGE_KEY = 'perception_onboarding_data'
  private static COOKIE_NAME = 'perception_onboarding_token'
  
  static save(data: Partial<OnboardingData>): void {
    const existing = this.load() || {}
    const merged = { ...existing, ...data, timestamp: Date.now() }
    
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(merged))
    } catch (e) {
      console.warn('localStorage unavailable:', e)
    }
    
    try {
      const token = btoa(JSON.stringify(merged)).slice(0, 4000)
      document.cookie = `${this.COOKIE_NAME}=${token}; path=/; max-age=3600; SameSite=Lax`
    } catch (e) {
      console.warn('Cookie storage failed:', e)
    }
  }
  
  static load(): OnboardingData | null {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY)
      if (data) return JSON.parse(data)
    } catch (e) {
      console.warn('localStorage read failed:', e)
    }
    
    const cookie = document.cookie
      .split('; ')
      .find(row => row.startsWith(`${this.COOKIE_NAME}=`))
    
    if (cookie) {
      try {
        const token = cookie.split('=')[1]
        return JSON.parse(atob(token))
      } catch (e) {
        console.warn('Cookie parse failed:', e)
      }
    }
    
    return null
  }
  
  static clear(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY)
    } catch (e) {
      console.warn('localStorage clear failed:', e)
    }
    
    document.cookie = `${this.COOKIE_NAME}=; path=/; max-age=0`
  }
  
  static has(): boolean {
    return this.load() !== null
  }
}
