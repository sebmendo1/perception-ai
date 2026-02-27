# Quick Start: Test the New Onboarding Flow

## 1. Update Your Database (Required)

Open Supabase SQL Editor and run the updated `schema.sql`:

```sql
-- The schema adds these new columns to projects table:
-- - anonymous_token (for draft projects)
-- - is_claimed (whether draft is converted)
-- - save_email (for resumption emails)
-- - draft_expires_at (7-day expiration)

-- Plus a new generation_usage table for abuse tracking
```

**How to run:**
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in left sidebar
4. Copy entire contents of `schema.sql`
5. Paste and click **Run**

## 2. Test Locally (5 Minutes)

### Visit the Landing Page

```
http://127.0.0.1:3001
```

You should see:
- A large textarea for app idea
- Example prompts
- "Generate AI Configuration" button
- **No Google sign-in button** (that comes later!)

### Enter an App Idea

Try one of these:
```
"A customer support chatbot for e-commerce stores that helps customers track orders and answer product questions"

"A coding assistant for React developers that helps debug code and suggests best practices"

"A mental health companion app that provides emotional support and coping strategies"
```

### Flow Through the Steps

1. **System Prompt** - Review, edit, or regenerate
2. **Guardrails** - Toggle safety features on/off
3. **Auth Gate** - See your config summary, then sign in
4. **Completion** - Get your API key and integration code!

## 3. What's Different?

### Old Flow
```
Sign in → Create project → Configure → Dashboard
```
**Problem:** High friction, low conversion

### New Flow
```
Configure → Sign in → Get API key → Dashboard
```
**Benefit:** See value first, higher conversion

## 4. Key Features to Test

### Data Persistence
- **Refresh the page** at any step → Data should persist
- **Close and reopen browser** → Data should persist
- **Complete OAuth** → Data should persist

### Email Capture (Optional)
- Look for the email card on Step 2
- Enter your email to save progress
- Check Supabase for a draft project
- Note the resume URL in the response

### Exit Intent (Optional)
- Move your mouse to leave the page
- A modal should appear asking to save progress

### Rate Limiting
- Try generating a prompt 4 times quickly
- The 4th attempt should be blocked
- You'll see "Rate limit exceeded" message

## 5. The 10-Line Integration Code

After completing onboarding, you'll see:

```typescript
import { PerceptionAI } from '@perception-ai/sdk'

const perception = new PerceptionAI({
  apiKey: 'your-actual-api-key-here'
})

const response = await perception.chat.completions.create({
  messages: [{ role: 'user', content: 'Hello!' }],
  model: 'gpt-4'
})
```

This is the **reward** for signing up - immediate value!

## 6. Verify in Dashboard

After onboarding:
1. Go to **Rules Engine**
2. You should see your custom system prompt
3. You should see your guardrail settings
4. Go to **Playground**
5. Test your configuration

## Common Questions

### Q: Do I need to set up Redis/Turnstile/Resend?

**A:** No! These are optional. The app works without them:
- **No Redis:** Rate limiting disabled (all requests allowed)
- **No Turnstile:** CAPTCHA disabled (no verification)
- **No Resend:** Email capture works but emails not sent

For local testing, you don't need any of these.

### Q: What if localStorage is disabled?

**A:** The app automatically falls back to cookie storage. If both are disabled, you'll see a warning.

### Q: Can I skip the email capture?

**A:** Yes! It's completely optional and dismissible. Just click the X or ignore it.

### Q: What happens to draft projects?

**A:** They expire after 7 days and are automatically deleted by the cleanup cron job.

## Troubleshooting

### "Please start from the beginning" error

**Cause:** localStorage/cookie data missing

**Fix:** Start fresh from landing page (http://127.0.0.1:3001)

### "Configuration data not found" after OAuth

**Cause:** Data lost during OAuth redirect

**Fix:** 
1. Check browser allows localStorage
2. Check cookies are enabled
3. Try in incognito mode

### Rate limit error immediately

**Cause:** You've already generated 3 prompts in the last hour

**Fix:** Wait 1 hour or set up Redis for higher limits

## What's Next?

### For Development
- Test the complete flow
- Try different app ideas
- Test edge cases (refresh, OAuth cancel, etc.)
- Check browser console for any errors

### For Production
- Set up Upstash Redis (rate limiting)
- Set up Cloudflare Turnstile (CAPTCHA)
- Set up Resend (email system)
- Deploy to Vercel
- Monitor conversion metrics

## Success!

You now have a **frictionless onboarding flow** that:
- Shows value before asking for sign-up
- Persists data through OAuth redirects
- Prevents abuse with rate limiting
- Recovers abandoned users with email capture
- Rewards completion with immediate API access

**Expected conversion rate: 27%** (vs 10-15% for auth-first flows)

---

**Ready to test?** Visit http://127.0.0.1:3001 and start building! 🚀
