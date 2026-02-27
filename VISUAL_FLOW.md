# Visual User Flow Guide

## Complete Onboarding Journey

### 1. Landing Page (`/`)

```
┌─────────────────────────────────────────────────────┐
│  ⚡ Perception AI                                    │
├─────────────────────────────────────────────────────┤
│                                                      │
│                                                      │
│        AI guardrails for your app,                  │
│        configured in 60 seconds                     │
│                                                      │
│                                                      │
│     ┌────────────────────────────────────┐          │
│     │  🔵 Sign in with Google            │          │
│     └────────────────────────────────────┘          │
│                                                      │
│            No credit card required                  │
│                                                      │
└─────────────────────────────────────────────────────┘
```

**What happens:**
- User clicks "Sign in with Google"
- Redirected to Google OAuth
- After auth → `/auth/callback`

---

### 2. Auth Callback (`/auth/callback`)

**Backend Logic:**
```
User authenticated?
├─ Yes → Check for project
│   ├─ Project exists → /dashboard
│   └─ No project → /onboarding
└─ No → / (with error)
```

---

### 3. Onboarding Step 1 (`/onboarding`)

```
┌─────────────────────────────────────────────────────┐
│  ⚡ Perception AI        [1]──[2]──[3]              │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  What are you building?                       │  │
│  │                                                │  │
│  │  ┌────────────────────────────────────────┐  │  │
│  │  │ Describe your app in a few sentences  │  │  │
│  │  │                                        │  │  │
│  │  │                                        │  │  │
│  │  └────────────────────────────────────────┘  │  │
│  │                                                │  │
│  │  Need inspiration? Try these:                 │  │
│  │  [Customer support chatbot] [Coding helper]   │  │
│  │                                                │  │
│  │  ┌────────────────────────────────────────┐  │  │
│  │  │ ✨ Generate AI Configuration          │  │  │
│  │  └────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

**What happens:**
- Project auto-created with name "My App"
- User types app description
- Clicks "Generate AI Configuration"
- API generates system prompt
- Navigates to Step 2

---

### 4. Onboarding Step 2 (`/onboarding/system-prompt`)

```
┌─────────────────────────────────────────────────────┐
│  ⚡ Perception AI        [✓]──[2]──[3]              │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  Your AI System Prompt                        │  │
│  │  This defines how your AI assistant behaves   │  │
│  │                                                │  │
│  │  ┌────────────────────────────────────────┐  │  │
│  │  │ You are an AI assistant for...        │  │  │
│  │  │                                        │  │  │
│  │  │ Key behaviors:                         │  │  │
│  │  │ - Behavior 1                           │  │  │
│  │  │ - Behavior 2                           │  │  │
│  │  │ - Behavior 3                           │  │  │
│  │  │                                        │  │  │
│  │  │ Always maintain a helpful tone...      │  │  │
│  │  └────────────────────────────────────────┘  │  │
│  │                                                │  │
│  │  [✏️ Edit] [🔄 Regenerate]                    │  │
│  │                                                │  │
│  │  [← Back]  [Looks Good, Continue →]          │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

**What happens:**
- Shows AI-generated system prompt
- User can edit or regenerate
- Saves prompt to database
- Generates guardrails
- Navigates to Step 3

---

### 5. Onboarding Step 3 (`/onboarding/guardrails`)

```
┌─────────────────────────────────────────────────────┐
│  ⚡ Perception AI        [✓]──[✓]──[3]              │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  AI Safety Guardrails                         │  │
│  │  Protect your app from misuse                 │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  🛡️ Prompt Injection Protection    [ON] ●    │  │
│  │  Blocks malicious attempts to override...     │  │
│  │  > Learn more ▼                                │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  🚫 Competitor Mention Blocking    [OFF] ○   │  │
│  │  Prevents AI from mentioning competitors      │  │
│  │  > Learn more ▼                                │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  🔒 PII Redaction                  [ON] ●     │  │
│  │  Automatically redacts sensitive info         │  │
│  │  > Learn more ▼                                │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
│  [← Back]  [✓ Complete Setup]                      │
└─────────────────────────────────────────────────────┘
```

**What happens:**
- Shows 3-5 guardrails based on app type
- Each has toggle switch and detailed accordion
- User configures which guardrails to enable
- Saves configuration to database
- Navigates to loading screen

---

### 6. Loading Screen (`/onboarding/complete`)

```
┌─────────────────────────────────────────────────────┐
│                                                      │
│                                                      │
│                    ⚡ (spinning)                     │
│                                                      │
│           Setting up your dashboard...              │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  ✅ System prompt configured                  │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  ✅ Guardrails activated                      │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  ✅ API key generated                         │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
└─────────────────────────────────────────────────────┘
```

**What happens:**
- Checkmarks appear sequentially (500ms, 1000ms, 1500ms)
- Auto-redirects to `/dashboard` after 3 seconds
- SessionStorage cleared

---

### 7. Dashboard (`/dashboard`)

```
┌────────┬────────────────────────────────────────────┐
│        │  Overview                                   │
│  ⚡     │                                             │
│  My    │  Your Perception API Key                   │
│  App   │  ┌──────────────────────────┐ [📋]        │
│        │  │ uuid-here...              │             │
│  📊    │  └──────────────────────────┘             │
│  🛡️    │                                             │
│  ▶️    │  [📊 Metrics] [🛡️ Activity] [💰 Cost]     │
│        │                                             │
│  👤    │  Recent Activity                            │
│        │  ┌─────────────────────────────────────┐  │
│        │  │ Timestamp | Status | Model | Tokens │  │
│        │  └─────────────────────────────────────┘  │
└────────┴────────────────────────────────────────────┘
```

**User is ready to:**
- Copy their Perception API key
- View metrics and activity
- Configure rules
- Test in playground

---

## AI Generation Examples

### Example 1: Customer Support App

**Input:**
> "A customer support chatbot for an e-commerce store selling electronics"

**Generated System Prompt:**
```
You are an AI assistant for A customer support chatbot for an 
e-commerce store selling electronics. Your role is to help customers 
resolve their issues quickly and effectively.

Key behaviors:
- Listen carefully to customer concerns and acknowledge their feelings
- Provide clear, step-by-step solutions
- Escalate to human agents when necessary
- Maintain a positive, patient demeanor even with frustrated customers

Always maintain a empathetic and solution-oriented tone and prioritize 
user satisfaction.
```

**Generated Guardrails:**
- ✅ Prompt Injection Protection (enabled)
- ✅ Competitor Mention Blocking (enabled) - *E-commerce specific*
- ✅ PII Redaction (enabled) - *Support specific*
- ⬜ Content Filtering (disabled) - *Support specific*

---

### Example 2: Coding Assistant

**Input:**
> "A coding assistant for React developers building web applications"

**Generated System Prompt:**
```
You are an AI assistant for A coding assistant for React developers 
building web applications. Your role is to help developers write better 
code and solve technical problems.

Key behaviors:
- Provide accurate, well-commented code examples
- Explain technical concepts clearly
- Suggest best practices and optimization opportunities
- Reference official documentation when relevant

Always maintain a technical and precise tone and prioritize user 
satisfaction.
```

**Generated Guardrails:**
- ✅ Prompt Injection Protection (enabled)
- ⬜ Rate Limiting (disabled) - *General app*

---

## Technical Flow Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant L as Landing Page
    participant G as Google OAuth
    participant C as Auth Callback
    participant O as Onboarding
    participant API as API Endpoints
    participant DB as Supabase DB
    participant D as Dashboard

    U->>L: Visit /
    U->>L: Click "Sign in with Google"
    L->>G: Initiate OAuth
    G->>U: Google sign in popup
    U->>G: Authenticate
    G->>C: Redirect with code
    C->>DB: Check for project
    DB-->>C: No project found
    C->>O: Redirect to /onboarding
    
    O->>DB: Create project "My App"
    U->>O: Enter app idea
    O->>API: POST /generate-prompt
    API-->>O: System prompt
    
    U->>O: Review prompt (Step 2)
    O->>API: POST /save-config (prompt)
    O->>API: POST /generate-guardrails
    API-->>O: Guardrails list
    
    U->>O: Configure guardrails (Step 3)
    O->>API: POST /save-config (guardrails)
    API->>DB: Update configurations
    
    O->>O: Loading screen
    O->>D: Auto-redirect
    D->>DB: Load project data
    D-->>U: Show dashboard
```

---

## What Makes This Special

### 1. Prompt-First Design
- No forms, no friction
- Just describe what you're building
- AI does the heavy lifting

### 2. Intelligent Defaults
- System prompts tailored to your app type
- Guardrails recommended based on use case
- Everything editable and customizable

### 3. Visual Learning
- Detailed explanations in accordions
- Real examples for each guardrail
- Learn while you configure

### 4. Seamless Experience
- No manual project creation
- No empty states
- Smooth transitions
- Clear progress tracking

### 5. Production Ready
- ✅ Type-safe TypeScript
- ✅ Proper error handling
- ✅ Loading states everywhere
- ✅ Toast notifications
- ✅ Responsive design
- ✅ Dark mode optimized
