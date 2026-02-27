# Dashboard Components

Atomic, reusable components for the dashboard sidebar with proper variant handling.

## Components

### 1. SidebarNav (`sidebar-nav.tsx`)

Navigation component for dashboard tabs with built-in state variants.

**Usage:**
```tsx
<SidebarNav
  items={[
    { href: '/dashboard', icon: BarChart3, label: 'Overview', isActive: true },
    { href: '/dashboard/rules', icon: Shield, label: 'Rules Engine', isActive: false },
  ]}
/>
```

**Features:**
- Atomic design with `SidebarNavItem` sub-component
- Built-in variants for default, hover, active, and selected states
- Uses `cn()` utility for className composition
- Type-safe with TypeScript interfaces

**Variants:**
- **Selected:** `bg-muted text-foreground`
- **Hover:** `hover:bg-muted/60 hover:text-foreground`
- **Active (click):** `active:bg-muted`
- **Default:** `text-muted-foreground`

---

### 2. ProjectPicker (`project-picker.tsx`)

Interactive project selector with dropdown menu.

**Usage:**
```tsx
<ProjectPicker
  projectName="My Project"
  loading={false}
  mounted={true}
/>
```

**Features:**
- Dropdown menu with project list
- Hover and focus states
- Loading skeleton for hydration safety
- Disabled state when no project
- Green active indicator for current project

**Sub-components:**
- `ProjectPickerButton` - Interactive button with variants
- `ProjectPickerSkeleton` - Loading state

**Variants:**
- **Default:** `bg-background border-border`
- **Hover:** `hover:bg-muted/50`
- **Focus:** `focus:ring-2 focus:ring-ring`
- **Disabled:** `disabled:opacity-50 disabled:cursor-not-allowed`

---

### 3. UserMenu (`user-menu.tsx`)

User account dropdown with avatar and menu items.

**Usage:**
```tsx
<UserMenu
  userEmail="user@example.com"
  loading={false}
  mounted={true}
  onLogout={handleLogout}
/>
```

**Features:**
- Avatar with user initial
- Email display with username
- Dropdown menu with account options
- Loading skeleton for hydration safety
- Sign out functionality

**Sub-components:**
- `UserMenuButton` - Interactive trigger button
- `UserAvatar` - Circular avatar with initial
- `UserMenuSkeleton` - Loading state

**Variants:**
- **Default:** Clean, minimal appearance
- **Hover:** `hover:bg-muted`
- **Focus:** `focus:ring-2 focus:ring-ring`

---

## Atomic Design Principles

### Component Structure

Each component follows atomic design:

1. **Atoms** - Basic building blocks (buttons, avatars, icons)
2. **Molecules** - Combinations of atoms (nav items, menu buttons)
3. **Organisms** - Complex components (full navigation, project picker)

### Variant System

All interactive components use a consistent variant pattern:

```tsx
className={cn(
  // Base styles
  'base classes here',
  // Transition
  'transition-colors duration-150',
  // Variants
  isActive
    ? 'active variant classes'
    : 'default variant classes with hover:...',
  // Custom className
  className
)}
```

### State Management

Components handle three types of state:

1. **Visual State** - default, hover, active, focus, disabled
2. **Loading State** - skeleton loaders during data fetch
3. **Mounted State** - prevents hydration mismatches

---

## Hydration Safety

All components that depend on client-side data use the `mounted` prop:

```tsx
if (!mounted || loading) {
  return <Skeleton />
}

return <InteractiveComponent />
```

This prevents React hydration errors by ensuring:
- Server renders static skeleton
- Client renders same skeleton initially
- Interactive component only renders after mount

---

## Styling Conventions

### Colors
- **Primary:** Brand color for accents
- **Muted:** Background for selected/hover states
- **Foreground:** Text color for active states
- **Muted-foreground:** Text color for inactive states

### Spacing
- **Gap:** `gap-2` for tight spacing, `gap-3` for comfortable spacing
- **Padding:** `px-3 py-1.5` for nav items, `p-2` for buttons
- **Margin:** `space-y-0.5` for nav lists

### Borders
- **Radius:** `rounded-md` for most elements, `rounded-lg` for larger areas
- **Width:** `border` (1px) for subtle borders
- **Color:** `border-border` for consistent theming

### Transitions
- **Duration:** `duration-150` for quick, responsive feel
- **Easing:** Default ease for natural motion
- **Properties:** `transition-colors` or `transition-all`

---

## Usage in Dashboard Layout

```tsx
import { SidebarNav } from '@/components/dashboard/sidebar-nav'
import { ProjectPicker } from '@/components/dashboard/project-picker'
import { UserMenu } from '@/components/dashboard/user-menu'

export default function DashboardLayout({ children }) {
  // ... state management
  
  const navItems = [
    { href: '/dashboard', icon: BarChart3, label: 'Overview', isActive: pathname === '/dashboard' },
    { href: '/dashboard/rules', icon: Shield, label: 'Rules Engine', isActive: pathname === '/dashboard/rules' },
    { href: '/dashboard/playground', icon: PlayCircle, label: 'Playground', isActive: pathname === '/dashboard/playground' },
  ]

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-64 border-r border-border bg-card">
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center gap-2 border-b border-border px-6">
            <Zap className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">Perception AI</span>
          </div>

          <ProjectPicker projectName={projectName} loading={loading} mounted={mounted} className="p-4" />
          <Separator />
          <SidebarNav items={navItems} className="flex-1 p-3" />
          
          <div className="border-t border-border p-4">
            <UserMenu userEmail={userEmail} loading={loading} mounted={mounted} onLogout={handleLogout} />
          </div>
        </div>
      </aside>
      
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-8">{children}</div>
      </main>
    </div>
  )
}
```

---

## Benefits

### Code Quality
- ✅ Separation of concerns
- ✅ Reusable components
- ✅ Type-safe interfaces
- ✅ Consistent styling

### Maintainability
- ✅ Easy to modify variants
- ✅ Single source of truth for styles
- ✅ Clear component hierarchy
- ✅ Self-documenting code

### Performance
- ✅ No hydration errors
- ✅ Optimized re-renders
- ✅ Smooth transitions
- ✅ Loading states

### Developer Experience
- ✅ Clear prop interfaces
- ✅ Composable components
- ✅ Consistent patterns
- ✅ Easy to extend

---

## Future Enhancements

### Navigation
- Add badge support for notifications
- Add keyboard shortcuts
- Add collapsible sections
- Add nested navigation

### Project Picker
- Add project creation from dropdown
- Add project search/filter
- Add recent projects
- Add project icons

### User Menu
- Add profile picture support
- Add status indicators
- Add quick actions
- Add keyboard navigation

---

## Testing

All components are tested with:
- ✅ Build passes
- ✅ Lint passes
- ✅ TypeScript compiles
- ✅ No hydration errors
- ✅ Proper state handling
