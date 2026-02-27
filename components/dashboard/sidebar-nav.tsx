'use client'

import Link from 'next/link'
import { type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarNavProps {
  items: {
    href: string
    icon: LucideIcon
    label: string
    isActive: boolean
  }[]
  className?: string
}

export function SidebarNav({ items, className }: SidebarNavProps) {
  return (
    <nav className={cn('space-y-0.5', className)}>
      {items.map((item) => (
        <SidebarNavItem
          key={item.href}
          href={item.href}
          icon={item.icon}
          isActive={item.isActive}
        >
          {item.label}
        </SidebarNavItem>
      ))}
    </nav>
  )
}

interface SidebarNavItemProps {
  href: string
  icon: LucideIcon
  children: React.ReactNode
  isActive: boolean
  className?: string
}

export function SidebarNavItem({
  href,
  icon: Icon,
  children,
  isActive,
  className,
}: SidebarNavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        // Base styles
        'flex items-center gap-3 rounded-md px-3 py-1.5 text-sm font-medium',
        'transition-all duration-150',
        // Variant styles with specific opacity
        isActive
          ? 'bg-white/[0.04] text-foreground'
          : 'text-muted-foreground hover:bg-white/[0.02] hover:text-foreground active:bg-white/[0.04]',
        className
      )}
    >
      <Icon className={cn(
        'h-4 w-4',
        isActive ? 'text-foreground' : 'text-muted-foreground'
      )} />
      {children}
    </Link>
  )
}
