'use client'

import { LogOut, User, Settings } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface UserMenuProps {
  userEmail: string | null
  loading?: boolean
  mounted?: boolean
  onLogout: () => void
  className?: string
}

export function UserMenu({ 
  userEmail, 
  loading = false,
  mounted = true,
  onLogout,
  className 
}: UserMenuProps) {
  if (!mounted) {
    return <UserMenuSkeleton className={className} />
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <UserMenuButton userEmail={userEmail} loading={loading} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>
          <User className="mr-2 h-4 w-4" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface UserMenuButtonProps {
  userEmail: string | null
  loading?: boolean
  className?: string
}

function UserMenuButton({ userEmail, loading, className }: UserMenuButtonProps) {
  return (
    <button 
      className={cn(
        // Base styles
        'flex w-full items-center gap-3 rounded-lg p-2',
        // Transition
        'transition-colors duration-150',
        // Interactive states
        'hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1',
        className
      )}
    >
      <UserAvatar userEmail={userEmail} />
      <div className="flex-1 text-left">
        <p className="text-sm font-medium">
          {loading ? '...' : userEmail ? userEmail.split('@')[0] : 'User'}
        </p>
        <p className="text-xs text-muted-foreground truncate">
          {loading ? '...' : userEmail || 'user@example.com'}
        </p>
      </div>
    </button>
  )
}

interface UserAvatarProps {
  userEmail: string | null
  className?: string
}

function UserAvatar({ userEmail, className }: UserAvatarProps) {
  return (
    <div className={cn(
      'flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground',
      className
    )}>
      <span className="text-sm font-medium">
        {userEmail ? userEmail[0].toUpperCase() : 'U'}
      </span>
    </div>
  )
}

function UserMenuSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('flex w-full items-center gap-3 rounded-lg p-2', className)}>
      <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
      <div className="flex-1">
        <div className="h-4 w-20 rounded bg-muted animate-pulse mb-1" />
        <div className="h-3 w-32 rounded bg-muted animate-pulse" />
      </div>
    </div>
  )
}
