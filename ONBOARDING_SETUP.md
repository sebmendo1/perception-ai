# AI-Powered Onboarding Setup Guide

## Overview

The new onboarding flow provides a modern, prompt-first experience where users:
1. Sign in with Google
2. Describe their app idea
3. Review AI-generated system prompts
4. Configure AI safety guardrails
5. Land on their dashboard ready to use

## Google OAuth Setup

### Step 1: Configure Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure the OAuth consent screen if prompted
6. Set **Application type** to "Web application"
7. Add authorized redirect URIs:
   - Development: `http://localhost:3001/auth/callback`
   - Production: `https://your-domain.com/auth/callback`
8. Copy the **Client ID** and **Client Secret**

### Step 2: Configure Supabase

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Providers**
3. Find **Google** in the provider list
4. Toggle it to **Enabled**
5. Paste your Google OAuth **Client ID** and **Client Secret**
6. The redirect URL should be: `https://unewdylnmniaisxwbacn.supabase.co/auth/v1/callback`
7. Click **Save**

### Step 3: Test the Flow

1. Start the dev server: `npm run dev`
2. Visit `http://localhost:3001`
3. Click "Sign in with Google"
4. Complete the Google OAuth flow
5. You should be redirected to `/onboarding`

## Onboarding Flow Architecture

```
Landing Page (/)
    ↓ [Google Sign In]
Google OAuth
    ↓ [Auth Success]
Auth Callback (/auth/callback)
    ↓ [Check if project exists]
    ├─ Yes → /dashboard
    └─ No → /onboarding
         ↓
Step 1: App Idea (/onboarding)
    ↓ [AI generates system prompt]
Step 2: System Prompt (/onboarding/system-prompt)
    ↓ [AI generates guardrails]
Step 3: Guardrails (/onboarding/guardrails)
    ↓ [Save configuration]
Loading Screen (/onboarding/complete)
    ↓ [Auto-redirect after 3s]
Dashboard (/dashboard)
```

## Key Features

### 1. Minimal Landing Page
- Single sentence tagline
- Large "Sign in with Google" button
- Modern gradient background
- No distractions

### 2. AI-Generated System Prompts
The system analyzes your app description and generates contextual prompts:
- **Customer Support**: Empathetic, solution-oriented tone
- **Coding Assistant**: Technical, precise language
- **E-commerce**: Friendly, persuasive approach
- **Mental Health**: Compassionate, non-judgmental
- **Education**: Encouraging, patient teaching style

### 3. Intelligent Guardrails
Guardrails are automatically suggested based on your app type:
- **Always included**: Prompt Injection Protection
- **E-commerce apps**: Competitor Mention Blocking
- **Health/Support apps**: PII Redaction
- **Community apps**: Content Filtering

Each guardrail includes:
- Toggle switch for easy enable/disable
- Brief description visible at a glance
- Detailed accordion with:
  - How it works
  - Why it matters
  - Real examples
  - Customization options

### 4. Progress Tracking
Visual progress indicator shows:
- Current step highlighted
- Completed steps with checkmarks
- Upcoming steps dimmed

### 5. Loading Screen
Animated completion screen showing:
- System prompt configured ✓
- Guardrails activated ✓
- API key generated ✓
- Auto-redirect to dashboard

## Middleware Logic

The middleware now handles:
1. **Unauthenticated users** trying to access `/dashboard` or `/onboarding` → Redirect to `/`
2. **Authenticated users without projects** trying to access `/dashboard` → Redirect to `/onboarding`
3. **Authenticated users with projects** trying to access `/onboarding` → Redirect to `/dashboard`

## API Endpoints

### POST /api/onboarding/generate-prompt
- Input: `{ appIdea: string }`
- Output: `{ systemPrompt: string, appType: string }`
- Logic: Keyword analysis to generate contextual prompts

### POST /api/onboarding/generate-guardrails
- Input: `{ appIdea: string, appType: string }`
- Output: `{ guardrails: Guardrail[], guardrailsConfig: Record<string, boolean> }`
- Logic: App-type-specific guardrail recommendations

### POST /api/onboarding/save-config
- Input: `{ systemPrompt?: string, guardrails?: object, projectName?: string }`
- Output: `{ success: boolean }`
- Logic: Updates project and configuration tables

## Session Storage

The onboarding flow uses sessionStorage to persist data between steps:
- `onboarding_app_idea`: User's app description
- `onboarding_system_prompt`: Generated/edited system prompt
- `onboarding_app_type`: Detected app category
- `onboarding_guardrails`: Full guardrail objects with details
- `onboarding_guardrails_config`: Boolean config for each guardrail

All session data is cleared after successful completion.

## Testing the Flow

1. **New User Journey**:
   - Visit landing page → Sign in with Google → Complete onboarding → Dashboard

2. **Returning User Journey**:
   - Visit landing page → Sign in with Google → Immediately to dashboard

3. **Test Different App Types**:
   - "A customer support chatbot" → Should suggest PII redaction
   - "An e-commerce shopping assistant" → Should suggest competitor blocking
   - "A coding helper for developers" → Standard guardrails

## Removed Components

The following email/password auth components have been removed:
- `app/(auth)/login/page.tsx`
- `app/(auth)/signup/page.tsx`
- `app/(auth)/layout.tsx`
- `components/create-project-modal.tsx`
- `components/empty-project-state.tsx`

## Next Steps

After Google OAuth is configured in Supabase:
1. Test the complete flow end-to-end
2. Verify middleware redirects work correctly
3. Test with different app descriptions
4. Verify dashboard loads correctly after onboarding
5. Test the guardrails in the playground

## Troubleshooting

**Issue**: "Sign in with Google" button doesn't work
- **Solution**: Ensure Google provider is enabled in Supabase dashboard

**Issue**: Redirected to `/` after Google sign in
- **Solution**: Check that redirect URL in Google Cloud Console matches Supabase callback URL

**Issue**: Stuck in onboarding loop
- **Solution**: Clear sessionStorage and check that project was created in database

**Issue**: Middleware redirect loop
- **Solution**: Check browser console for errors, verify Supabase connection
