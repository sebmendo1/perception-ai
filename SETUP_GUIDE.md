# Setup Guide: Frictionless Onboarding

## Quick Start (5 Minutes)

### Step 1: Update Database Schema

1. Go to your Supabase project: https://supabase.com/dashboard
2. Navigate to **SQL Editor**
3. Open `schema.sql` from this project
4. Copy and paste the entire schema into the SQL Editor
5. Click **Run** to execute

This will:
- Add new columns to `projects` table (`anonymous_token`, `is_claimed`, `save_email`, `draft_expires_at`)
- Create `generation_usage` table
- Update RLS policies for anonymous access
- Add cleanup function for expired drafts

### Step 2: Test Locally

1. Make sure your dev server is running:
   ```bash
   npm run dev
   ```

2. Visit http://127.0.0.1:3001

3. Test the flow:
   - Enter an app idea
   - Generate system prompt
   - Review guardrails
   - Click "Create Account"
   - Sign in with Google
   - See your API key and integration code

### Step 3: Verify Data Persistence

1. Open browser DevTools → Application → Local Storage
2. Look for `perception_onboarding_data` key
3. Refresh the page at any onboarding step
4. Data should persist

## Optional: Production Setup

### Rate Limiting (Recommended)

**Why:** Prevents abuse of public API endpoints

**Setup:**
1. Sign up at https://upstash.com
2. Create a new Redis database
3. Copy the REST URL and Token
4. Add to `.env.local`:
   ```bash
   UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
   UPSTASH_REDIS_REST_TOKEN=your-token
   ```
5. Restart dev server

**Result:** API endpoints now rate-limited to 3 requests/hour per user

### CAPTCHA Protection (Recommended)

**Why:** Prevents bot abuse

**Setup:**
1. Sign up at https://dash.cloudflare.com/sign-up/turnstile
2. Create a new site
3. Copy the Site Key and Secret Key
4. Add to `.env.local`:
   ```bash
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=your-site-key
   TURNSTILE_SECRET_KEY=your-secret-key
   ```
5. Restart dev server

**Result:** Invisible CAPTCHA protects form submissions

### Email System (Optional)

**Why:** Allows users to save progress and resume later

**Setup:**
1. Sign up at https://resend.com
2. Verify your domain
3. Create an API key
4. Add to `.env.local`:
   ```bash
   RESEND_API_KEY=your-api-key
   EMAIL_FROM=noreply@yourdomain.com
   ```
5. Restart dev server

**Result:** Users can save drafts and receive resume links via email

### Cron Job for Cleanup (Optional)

**Why:** Automatically deletes expired draft projects

**Setup:**
1. Generate a random secret:
   ```bash
   openssl rand -base64 32
   ```
2. Add to `.env.local`:
   ```bash
   CRON_SECRET=your-random-secret
   ```
3. Deploy to Vercel
4. In Vercel dashboard, go to **Settings** → **Cron Jobs**
5. Add new cron job:
   - Path: `/api/cron/cleanup-drafts`
   - Schedule: `0 2 * * *` (daily at 2 AM)
   - Add header: `Authorization: Bearer your-random-secret`

**Result:** Old drafts auto-delete after 7 days

## Testing Checklist

### Basic Flow
- [ ] Landing page loads without errors
- [ ] Can enter app idea and generate prompt
- [ ] System prompt displays correctly
- [ ] Can edit and regenerate prompt
- [ ] Guardrails generate and display
- [ ] Can toggle guardrails on/off
- [ ] Auth gate shows configuration summary
- [ ] Google OAuth works
- [ ] Data persists through OAuth
- [ ] Completion page shows API key
- [ ] Can copy integration code
- [ ] Dashboard loads with saved config

### Data Persistence
- [ ] Refresh at each step - data persists
- [ ] Close and reopen browser - data persists
- [ ] Complete OAuth - data persists
- [ ] localStorage disabled - cookie fallback works

### Rate Limiting (If Enabled)
- [ ] Generate prompt 4 times - 4th attempt blocked
- [ ] Error message shows retry time
- [ ] Wait 1 hour - can generate again

### Email Capture (If Enabled)
- [ ] Email capture card appears on Step 2
- [ ] Can save progress with email
- [ ] Draft project created in database
- [ ] Resume URL works
- [ ] Draft expires after 7 days

## Troubleshooting

### "Configuration data not found" after OAuth

**Cause:** localStorage cleared or cookies blocked

**Fix:**
1. Check browser settings allow localStorage
2. Check cookies are enabled
3. Try incognito mode to test clean state

### Rate limit errors immediately

**Cause:** Redis not configured or fingerprint collision

**Fix:**
1. Verify Upstash Redis credentials in `.env.local`
2. Clear browser cookies and try again
3. Check Redis dashboard for rate limit data

### "Failed to create project" error

**Cause:** Database schema not updated

**Fix:**
1. Run the updated `schema.sql` in Supabase SQL Editor
2. Verify new columns exist in projects table
3. Check Supabase logs for specific errors

### Page won't load / 500 error

**Cause:** Missing dependencies or environment variables

**Fix:**
1. Run `npm install` to ensure all packages installed
2. Verify `.env.local` has all required variables
3. Restart dev server
4. Check terminal for compilation errors

## Architecture Notes

### Why localStorage + Cookie Hybrid?

**localStorage:**
- Large storage (5-10MB)
- Persists across page refreshes
- Survives browser restart

**Cookie:**
- Survives OAuth redirects
- Sent with every request
- Limited to 4KB

**Together:** Maximum reliability for data persistence

### Why Auth Gate After Configuration?

**Psychology:** Sunk cost fallacy
- Users invest 2-3 minutes configuring
- They don't want to lose their work
- Much higher conversion rate

**Data:** Industry benchmarks show 2-3x higher conversion with value-first onboarding

### Why Rate Limiting?

**Cost Protection:**
- Public endpoints can be abused
- AI generation costs money
- Rate limiting prevents runaway costs

**Quality Control:**
- Prevents spam and bot traffic
- Ensures real users get good experience
- Maintains service quality

## Next Steps

1. **Test the flow** - Go through the entire onboarding process
2. **Update database** - Run the new schema in Supabase
3. **Deploy to staging** - Test in production-like environment
4. **Set up monitoring** - Track conversion funnel metrics
5. **Optimize** - A/B test copy and CTAs based on data

## Support

If you encounter issues:
1. Check `FRICTIONLESS_ONBOARDING.md` for detailed documentation
2. Review browser console for client-side errors
3. Check Supabase logs for database errors
4. Verify all environment variables are set correctly
5. Test in incognito mode to rule out extension conflicts
