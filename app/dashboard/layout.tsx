'use client'

import { useEffect, useState, useCallback } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { BarChart3, Shield, PlayCircle, Zap } from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { SidebarNav } from '@/components/dashboard/sidebar-nav'
import { ProjectPicker } from '@/components/dashboard/project-picker'
import { UserMenu } from '@/components/dashboard/user-menu'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [projectName, setProjectName] = useState<string | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  const loadUserAndProject = useCallback(async () => {
    try {
      const supabase = createClient()
      
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserEmail(user.email || null)
        
        const { data: project } = await supabase
          .from('projects')
          .select('name')
          .eq('user_id', user.id)
          .single()
        
        if (project) {
          setProjectName(project.name)
        }
      }
      
      setLoading(false)
    } catch (error) {
      console.error('Error loading user/project:', error)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    setMounted(true)
    void loadUserAndProject()
  }, [loadUserAndProject])

  const handleLogout = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      toast.success('Signed out successfully')
      router.push('/')
      router.refresh()
    } catch (error) {
      toast.error('Failed to sign out')
      console.error('Logout error:', error)
    }
  }

  const navItems = [
    {
      href: '/dashboard',
      icon: BarChart3,
      label: 'Overview',
      isActive: pathname === '/dashboard',
    },
    {
      href: '/dashboard/rules',
      icon: Shield,
      label: 'Rules Engine',
      isActive: pathname === '/dashboard/rules',
    },
    {
      href: '/dashboard/playground',
      icon: PlayCircle,
      label: 'Playground',
      isActive: pathname === '/dashboard/playground',
    },
  ]

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center gap-2 border-b border-border px-6">
            <Zap className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Perception AI</span>
          </div>

          {/* Project Picker */}
          <ProjectPicker
            projectName={projectName}
            loading={loading}
            mounted={mounted}
            className="p-4"
          />

          <Separator />

          {/* Navigation */}
          <SidebarNav items={navItems} className="flex-1 p-3" />

          {/* User Menu */}
          <div className="border-t border-border p-4">
            <UserMenu
              userEmail={userEmail}
              loading={loading}
              mounted={mounted}
              onLogout={handleLogout}
            />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
