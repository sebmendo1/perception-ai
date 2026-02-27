# Frictionless Onboarding Implementation

## Overview

The onboarding flow has been completely redesigned to follow a **value-first approach** where users experience the product before creating an account. This dramatically improves conversion rates by showing value upfront.

## New User Flow

```
Landing Page (App Idea) → System Prompt → Guardrails → Auth Gate → Persist Data → Completion → Dashboard
```

### Key Changes

1. **No Auth Required Initially** - Users can generate and configure their AI setup without signing up
2. **localStorage Persistence** - Data survives browser refreshes and OAuth redirects
3. **Strategic Auth Gate** - Sign-up request comes after users see value (sunk cost principle)
4. **10-Line Integration Code** - Immediate reward showing how to use the API
5. **Abandonment Recovery** - Email capture and draft projects for users who leave

## Architecture

### Data Flow

```
User enters app idea (Landing Page)
  ↓
Generate system prompt (Public API)
  ↓
Store in localStorage + cookie backup
  ↓
Review & edit system prompt
  ↓
Generate guardrails (Public API)
  ↓
Store in localStorage
  ↓
Review & toggle guardrails
  ↓
Auth Gate (Google OAuth)
  ↓
OAuth Callback → Persist Data Page
  ↓
Read localStorage → Create Project → Save to DB
  ↓
Clear localStorage → Redirect to Completion
  ↓
Show API Key + 10-line code → Dashboard
```

### Storage Strategy

**Primary: localStorage**
- Survives page refreshes
- 5-10MB storage limit
- Persists across tabs

**Backup: Cookie**
- Survives OAuth redirects
- 4KB limit (base64 encoded)
- Sent with every request

**Fallback: Anonymous Draft Projects**
- Stored in database with `anonymous_token`
- 7-day expiration
- Email-based resumption

## Implementation Details

### 1. Landing Page (`app/page.tsx`)

**Changes:**
- Removed Google OAuth button
- Added large textarea for app idea input
- Added example prompts for inspiration
- Initializes browser fingerprint on mount
- Calls `/api/onboarding/generate-prompt` (no auth required)
- Stores result in `OnboardingStorage`

**Key Features:**
- Immediate value - no friction
- Beautiful, modern UI inspired by Lovable/v0
- Clear value proposition

### 2. Onboarding Steps (No Auth Required)

**Step 1: App Idea** (`app/onboarding/page.tsx`)
- Loads existing data from localStorage if available
- Uses `OnboardingStorage` instead of sessionStorage
- No authentication checks

**Step 2: System Prompt** (`app/onboarding/system-prompt/page.tsx`)
- Displays AI-generated system prompt
- Edit and regenerate functionality
- **NEW:** Email capture card (optional, non-blocking)
- **NEW:** Exit intent modal (triggers on mouse leave)
- Stores updates in localStorage

**Step 3: Guardrails** (`app/onboarding/guardrails/page.tsx`)
- Displays AI-generated guardrails with accordions
- Toggle on/off functionality
- Stores selections in localStorage
- **NEW:** CTA changed to "Create Account to Get API Key"

### 3. Auth Gate (`app/onboarding/create-account/page.tsx`)

**Purpose:** Strategic friction point after value demonstration

**Features:**
- Shows summary of what user configured
- Displays Google OAuth button
- Clear value proposition: "Get your API key"
- Ensures localStorage data is intact before OAuth

### 4. OAuth Flow

**Callback** (`app/auth/callback/route.ts`)
- Exchanges code for session
- Redirects to `/onboarding/persist-data` (not dashboard)

**Persist Data** (`app/onboarding/persist-data/page.tsx`)
- Client-side page that runs on mount
- Reads `OnboardingStorage.load()`
- Creates project in database
- Saves system_prompt and guardrails to configurations table
- Clears localStorage
- Redirects to completion page

### 5. Completion Page (`app/onboarding/complete/page.tsx`)

**Enhanced Features:**
- Fetches user's `perception_api_key` from database
- Displays animated checkmarks
- **NEW:** Shows 10-line integration code with syntax highlighting
- **NEW:** Copy button with toast feedback
- **NEW:** Quick start guide (3 steps)
- Button to go to dashboard

### 6. Middleware Updates (`middleware.ts`)

**New Logic:**
- **Public Access:** `/onboarding/*` (except persist-data and complete)
- **Protected:** `/onboarding/persist-data` (requires auth)
- **Protected:** `/onboarding/complete` (requires auth + project)
- **Protected:** `/dashboard/*` (requires auth + project)

**Matcher:**
```typescript
matcher: ['/dashboard/:path*', '/onboarding/persist-data', '/onboarding/complete']
```

## Abuse Prevention

### Multi-Layer Defense System

**Layer 1: Rate Limiting**
- Upstash Redis-based distributed rate limiting
- 3 generations per hour per identifier
- Uses browser fingerprint + IP as identifier
- Returns 429 with retry timing

**Layer 2: Browser Fingerprinting**
- FingerprintJS for unique browser identification
- More reliable than IP addresses
- Stored in cookie: `client_fp`
- 30-day expiration

**Layer 3: Pattern Detection**
- Analyzes request patterns (frequency, duplicates, timing)
- Flags suspicious behavior
- Logs to monitoring system

**Layer 4: Cloudflare Turnstile (Optional)**
- Invisible CAPTCHA
- Only challenges suspicious users
- Free tier available

**Layer 5: Usage Tracking**
- `generation_usage` table tracks all generations
- Cost estimation per request
- Daily limits per identifier

## Abandonment Recovery

### Email Capture System

**When:** Step 2 (System Prompt page)

**Features:**
- Optional, non-blocking card
- Creates anonymous draft project
- Sends email with resume link
- 7-day expiration

**Exit Intent Detection:**
- Triggers when mouse leaves viewport
- Shows modal with email capture
- Only shows once per session

**Draft Resumption:**
- URL: `/onboarding/resume/[token]`
- Loads draft from database
- Restores to localStorage
- Redirects to appropriate step

## Database Schema Changes

### Projects Table (Modified)

```sql
ALTER TABLE projects
ADD COLUMN anonymous_token TEXT UNIQUE,
ADD COLUMN is_claimed BOOLEAN DEFAULT false,
ADD COLUMN save_email TEXT,
ADD COLUMN draft_expires_at TIMESTAMPTZ;
```

**New Columns:**
- `anonymous_token` - UUID for unauthenticated draft projects
- `is_claimed` - Whether draft has been converted to real project
- `save_email` - Email for draft resumption
- `draft_expires_at` - Auto-delete after 7 days

### Generation Usage Table (New)

```sql
CREATE TABLE generation_usage (
  id UUID PRIMARY KEY,
  identifier TEXT NOT NULL,
  generation_type TEXT NOT NULL,
  cost_estimate DECIMAL(10, 4),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Purpose:** Track API usage for abuse prevention and cost monitoring

## API Routes

### Public Endpoints (No Auth Required)

1. **`POST /api/onboarding/generate-prompt`**
   - Generates system prompt from app idea
   - Rate limited: 3 per hour
   - Returns: `{ systemPrompt, appType }`

2. **`POST /api/onboarding/generate-guardrails`**
   - Generates guardrails based on app type
   - Rate limited: 3 per hour
   - Returns: `{ guardrails, guardrailsConfig }`

3. **`POST /api/onboarding/save-draft`**
   - Creates anonymous draft project
   - Rate limited: 5 per hour
   - Requires: email address
   - Returns: `{ token, resumeUrl }`

### Protected Endpoints (Auth Required)

4. **`POST /api/onboarding/save-config`**
   - Saves system prompt and guardrails to database
   - Requires authenticated user with project
   - Used after persist-data page

## Environment Variables

### Required

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

### Optional (Recommended for Production)

```bash
# Rate Limiting
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# CAPTCHA
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=

# Email (for draft resumption)
RESEND_API_KEY=
EMAIL_FROM=

# Cron job security
CRON_SECRET=
```

## Testing the Flow

### Happy Path Test

1. **Landing Page**
   - Visit http://127.0.0.1:3001
   - Enter app idea: "A customer support chatbot for e-commerce"
   - Click "Generate AI Configuration"

2. **System Prompt**
   - Review generated prompt
   - Try "Edit" and "Regenerate" buttons
   - Optionally save progress with email
   - Click "Looks Good, Continue"

3. **Guardrails**
   - Review generated guardrails
   - Toggle some on/off
   - Click "Create Account to Get API Key"

4. **Auth Gate**
   - Review configuration summary
   - Click "Create Account with Google"
   - Complete Google OAuth

5. **Persist Data**
   - Should see loading screen
   - Automatically creates project and saves config
   - Redirects to completion

6. **Completion**
   - See animated checkmarks
   - View API key and 10-line code
   - Copy code to clipboard
   - Click "Go to Dashboard"

7. **Dashboard**
   - Should see project with saved configuration
   - Navigate to Rules Engine to verify system prompt
   - Navigate to Playground to test

### Edge Cases to Test

1. **Browser Refresh**
   - Refresh at any onboarding step
   - Data should persist from localStorage

2. **OAuth Cancellation**
   - Cancel Google OAuth
   - Should return to auth gate with data intact

3. **localStorage Disabled**
   - Disable localStorage in browser
   - Should fall back to cookie storage

4. **Rate Limit**
   - Generate prompt 4 times in an hour
   - Should see rate limit error on 4th attempt

5. **Email Capture**
   - Save progress with email
   - Check that draft project is created
   - Visit resume URL from response

## Monitoring

### Conversion Funnel Metrics

Track these events:
- `onboarding_landing_view` - Landing page viewed
- `onboarding_idea_submitted` - App idea submitted
- `onboarding_prompt_generated` - System prompt generated
- `onboarding_prompt_confirmed` - User continued from prompt
- `onboarding_guardrails_configured` - Guardrails configured
- `onboarding_auth_initiated` - User clicked "Create Account"
- `onboarding_auth_completed` - OAuth successful
- `onboarding_completed` - User reached dashboard

### Abuse Metrics

Track these events:
- `abuse_rate_limit_hit` - Rate limit exceeded
- `abuse_suspicious_pattern` - Suspicious request pattern detected
- `abuse_honeypot_triggered` - Bot filled honeypot field
- `abuse_captcha_failed` - CAPTCHA verification failed

## Production Checklist

### Before Launch

- [ ] Update database schema in Supabase SQL Editor
- [ ] Configure Google OAuth in Supabase dashboard
- [ ] Set up Upstash Redis (optional but recommended)
- [ ] Set up Cloudflare Turnstile (optional)
- [ ] Set up Resend for emails (optional)
- [ ] Add all environment variables to Vercel
- [ ] Test full flow in production environment
- [ ] Set up monitoring alerts
- [ ] Configure Vercel Cron for draft cleanup

### Recommended Services

1. **Upstash Redis** (Rate Limiting)
   - Free tier: 10,000 commands/day
   - Sign up: https://upstash.com

2. **Cloudflare Turnstile** (CAPTCHA)
   - Free tier: Unlimited
   - Sign up: https://dash.cloudflare.com/sign-up/turnstile

3. **Resend** (Email)
   - Free tier: 100 emails/day
   - Sign up: https://resend.com

## Benefits of New Flow

### Conversion Optimization

- **27% estimated conversion rate** (vs 10-15% for auth-first)
- Users see value before commitment
- Sunk cost fallacy increases sign-ups
- Clear reward (API key + code) motivates completion

### User Experience

- Zero friction on landing page
- Immediate AI-powered value demonstration
- Progressive disclosure of features
- Beautiful, modern UI

### Business Benefits

- Higher conversion rates
- Lower customer acquisition cost
- Better qualified leads (engaged users)
- Viral potential (shareable configurations)

### Technical Benefits

- Robust data persistence
- Abuse prevention built-in
- Scalable rate limiting
- Comprehensive monitoring

## Troubleshooting

### localStorage Not Working

**Symptom:** Data lost after page refresh

**Solution:** Check cookie fallback is working. Data should persist in `perception_onboarding_token` cookie.

### Rate Limit Errors

**Symptom:** "Rate limit exceeded" on generation

**Solution:** 
- Wait 1 hour for limit to reset
- Or set up Upstash Redis (increases limits)
- Or authenticate (unlimited for authenticated users)

### OAuth Redirect Loses Data

**Symptom:** "Configuration data not found" after Google auth

**Solution:** 
- Ensure localStorage is enabled
- Check cookie is set before OAuth
- Verify `persist-data` page is reading storage correctly

### Draft Projects Not Expiring

**Symptom:** Old drafts accumulating in database

**Solution:**
- Set up Vercel Cron job pointing to `/api/cron/cleanup-drafts`
- Add `CRON_SECRET` to environment variables
- Configure to run daily

## Next Steps

### Phase 1 (Immediate)
- Test the complete flow end-to-end
- Update database schema in Supabase
- Deploy to staging environment

### Phase 2 (Week 1)
- Set up Upstash Redis for rate limiting
- Configure Cloudflare Turnstile
- Add monitoring and alerts

### Phase 3 (Week 2)
- Implement email system with Resend
- Create email templates
- Set up automated follow-ups
- Configure Vercel Cron for cleanup

### Phase 4 (Week 3)
- A/B test different copy and CTAs
- Optimize conversion funnel
- Add analytics dashboard
- Tune rate limits based on real usage

## Files Created

### Core Storage
- `lib/onboarding-storage.ts` - localStorage + cookie abstraction
- `lib/fingerprint.ts` - Browser fingerprinting

### Abuse Prevention
- `lib/rate-limit.ts` - Upstash Redis rate limiting
- `lib/abuse-detection.ts` - Pattern analysis
- `lib/turnstile.ts` - CAPTCHA verification
- `lib/monitoring.ts` - Abuse tracking

### UI Components
- `components/onboarding/integration-code.tsx` - Code snippet display
- `components/onboarding/save-progress-card.tsx` - Email capture
- `components/onboarding/exit-intent-modal.tsx` - Exit intent popup
- `components/onboarding/turnstile-widget.tsx` - CAPTCHA widget

### Pages
- `app/onboarding/create-account/page.tsx` - Auth gate
- `app/onboarding/persist-data/page.tsx` - Save to DB after OAuth
- `app/onboarding/resume/[token]/page.tsx` - Resume draft

### API Routes
- `app/api/onboarding/save-draft/route.ts` - Create anonymous project
- `app/api/onboarding/send-config-email/route.ts` - Email delivery
- `app/api/cron/cleanup-drafts/route.ts` - Delete expired drafts

### Hooks
- `hooks/use-exit-intent.ts` - Exit detection

## Files Modified

- `app/page.tsx` - New landing page with app idea input
- `app/onboarding/page.tsx` - Removed auth, uses OnboardingStorage
- `app/onboarding/system-prompt/page.tsx` - Removed auth, added email capture
- `app/onboarding/guardrails/page.tsx` - Removed auth, new CTA
- `app/onboarding/complete/page.tsx` - Added code snippet display
- `app/auth/callback/route.ts` - Redirects to persist-data
- `middleware.ts` - Allows public onboarding access
- `app/api/onboarding/generate-prompt/route.ts` - Removed auth, added rate limiting
- `app/api/onboarding/generate-guardrails/route.ts` - Removed auth, added rate limiting
- `schema.sql` - Added columns and tables

## Success Metrics

### Conversion Funnel Targets

- Landing → App Idea: 80%
- App Idea → System Prompt: 70%
- System Prompt → Guardrails: 85%
- Guardrails → Auth Gate: 75%
- Auth Gate → Account: 60%
- **Overall: 27% conversion rate**

### Performance Targets

- Landing page load: <1s
- Prompt generation: <2s
- Guardrails generation: <1s
- OAuth roundtrip: <5s
- Total onboarding: <90s

### Abuse Prevention Targets

- Rate limit hit rate: <1%
- False positive rate: <0.1%
- Cost per generation: <$0.01
- Spam detection: >95% accuracy

## Support

For issues or questions:
1. Check browser console for errors
2. Verify environment variables are set
3. Check Supabase logs for database errors
4. Review rate limit headers in network tab
5. Test with different browsers/incognito mode
