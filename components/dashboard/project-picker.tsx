'use client'

import { FolderOpen, ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface ProjectPickerProps {
  projectName: string | null
  loading?: boolean
  mounted?: boolean
  className?: string
}

export function ProjectPicker({ 
  projectName, 
  loading = false, 
  mounted = true,
  className 
}: ProjectPickerProps) {
  if (!mounted || loading) {
    return (
      <div className={cn('space-y-2', className)}>
        <p className="text-xs font-medium text-muted-foreground px-1">PROJECT</p>
        <ProjectPickerSkeleton />
      </div>
    )
  }

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-xs font-medium text-muted-foreground px-1">PROJECT</p>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <ProjectPickerButton projectName={projectName} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel>Your Projects</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {projectName ? (
            <DropdownMenuItem className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <span className="flex-1 truncate">{projectName}</span>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem disabled>
              <span className="text-muted-foreground">No project yet</span>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled className="text-xs text-muted-foreground">
            Multiple projects coming soon
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

interface ProjectPickerButtonProps {
  projectName: string | null
  className?: string
}

function ProjectPickerButton({ projectName, className }: ProjectPickerButtonProps) {
  return (
    <button 
      className={cn(
        // Base styles
        'w-full flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2.5 text-left',
        // Transition
        'transition-colors duration-150',
        // Interactive states
        'hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1',
        // Disabled state
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      disabled={!projectName}
    >
      <FolderOpen className="h-4 w-4 text-muted-foreground flex-shrink-0" />
      {projectName ? (
        <>
          <span className="flex-1 font-medium text-sm truncate">{projectName}</span>
          <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        </>
      ) : (
        <span className="flex-1 text-sm text-muted-foreground">No project yet</span>
      )}
    </button>
  )
}

function ProjectPickerSkeleton() {
  return (
    <div className="w-full flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2.5">
      <FolderOpen className="h-4 w-4 text-muted-foreground flex-shrink-0" />
      <div className="h-4 w-32 animate-pulse rounded bg-muted" />
    </div>
  )
}
