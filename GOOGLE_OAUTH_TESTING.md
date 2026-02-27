# Google OAuth Testing Guide

## Prerequisites ✅

- ✅ Google Cloud Console OAuth credentials configured
- ✅ Supabase Google provider enabled
- ✅ Dev server running on port 3001
- ✅ All onboarding pages built
- ✅ All API endpoints created

## Testing the Complete Flow

### Step 1: Test Landing Page

**URL**: `http://localhost:3001`

**Expected:**
- Minimal landing page with gradient background
- Perception AI logo in top-left
- Centered hero: "AI guardrails for your app, configured in 60 seconds"
- Large "Sign in with Google" button with Google icon
- "No credit card required" subtext

**Test:**
1. Visit `http://localhost:3001`
2. Verify the design matches the minimal, prompt-first approach
3. Click "Sign in with Google" button
4. Should see loading state ("Signing in...")

---

### Step 2: Google OAuth Flow

**Expected:**
- Google sign-in popup/redirect
- User selects Google account
- Grants permissions
- Redirected to `/auth/callback`

**Test:**
1. Complete Google sign-in
2. Should briefly see callback processing
3. **For new users**: Redirect to `/onboarding`
4. **For returning users**: Redirect to `/dashboard`

---

### Step 3: Onboarding - App Idea (New Users Only)

**URL**: `http://localhost:3001/onboarding`

**Expected:**
- Progress indicator showing Step 1 of 3 highlighted
- Card with heading "What are you building?"
- Large textarea (5 rows)
- 3 example prompts as clickable buttons
- "Generate AI Configuration" button (disabled until 10+ chars)

**Test:**
1. Type a short description (< 10 chars)
   - Button should remain disabled
2. Type a full description (e.g., "A customer support chatbot for e-commerce")
   - Button should become enabled
3. Click an example prompt button
   - Textarea should populate with example
4. Click "Generate AI Configuration"
   - Should show loading state
   - Should navigate to `/onboarding/system-prompt`

---

### Step 4: Onboarding - System Prompt Review

**URL**: `http://localhost:3001/onboarding/system-prompt`

**Expected:**
- Progress indicator showing Step 2 of 3 highlighted
- Heading "Your AI System Prompt"
- Large textarea with AI-generated prompt (read-only initially)
- "Edit" button to make editable
- "Regenerate" button
- "Back" and "Looks Good, Continue" buttons

**Test:**
1. Verify the generated prompt is contextual to your app idea
   - Customer support → empathetic tone
   - Coding assistant → technical language
   - E-commerce → sales-focused
2. Click "Edit" button
   - Textarea should become editable
   - Button changes to "Done Editing"
3. Make changes to the prompt
4. Click "Regenerate"
   - Should show loading state
   - Should generate a new prompt
5. Click "Looks Good, Continue"
   - Should show "Generating Guardrails..." loading state
   - Should navigate to `/onboarding/guardrails`

---

### Step 5: Onboarding - Guardrails Configuration

**URL**: `http://localhost:3001/onboarding/guardrails`

**Expected:**
- Progress indicator showing Step 3 of 3 highlighted
- Heading "AI Safety Guardrails"
- 3-5 guardrail cards based on app type
- Each card has:
  - Title and description
  - Toggle switch (some on, some off by default)
  - "Active" badge if enabled
  - "Learn more" accordion

**Test:**
1. Verify guardrails match your app type:
   - E-commerce → Competitor Blocking included
   - Support/Health → PII Redaction included
   - Support/Community → Content Filtering included
2. Click "Learn more" on a guardrail
   - Accordion should expand
   - Should show detailed explanation
   - Should show examples
3. Toggle a guardrail on/off
   - Switch should update
   - "Active" badge should appear/disappear
4. Click "Back"
   - Should return to system prompt page
5. Click "Complete Setup"
   - Should show "Saving..." loading state
   - Should navigate to `/onboarding/complete`

---

### Step 6: Loading Screen

**URL**: `http://localhost:3001/onboarding/complete`

**Expected:**
- Full-screen centered layout
- Spinning loader icon
- "Setting up your dashboard..." message
- 3 checkmarks appearing sequentially:
  1. "System prompt configured" ✓ (after 500ms)
  2. "Guardrails activated" ✓ (after 1000ms)
  3. "API key generated" ✓ (after 1500ms)
- Auto-redirect to `/dashboard` after 3 seconds

**Test:**
1. Watch the checkmarks appear in sequence
2. Wait for auto-redirect
3. Should land on `/dashboard`

---

### Step 7: Dashboard (Post-Onboarding)

**URL**: `http://localhost:3001/dashboard`

**Expected:**
- Sidebar shows project name "My App"
- User email displayed in footer dropdown
- "Your Perception API Key" card with copy button
- Metrics cards (will be 0 for new project)
- Recent Activity table (empty for new project)

**Test:**
1. Verify project name appears in sidebar
2. Click copy button on API key
   - Should show success toast
   - Should copy to clipboard
3. Click user dropdown in sidebar footer
   - Should show email
   - Should have "Sign Out" option
4. Navigate to "Rules Engine"
   - Should show your configured system prompt
   - Should show guardrails with correct toggle states
5. Navigate to "Playground"
   - Should show chat interface
   - Should show Perception Inspector
   - Try sending a test message

---

### Step 8: Test Returning User Flow

**Test:**
1. Sign out from dashboard
2. Return to `http://localhost:3001`
3. Click "Sign in with Google"
4. Complete Google OAuth
5. **Should skip onboarding** and go directly to `/dashboard`
6. Verify your project data is still there

---

## Common Issues & Solutions

### Issue: "Sign in with Google" button doesn't work

**Check:**
- Browser console for errors
- Supabase dashboard → Authentication → Providers → Google is enabled
- Google Cloud Console → Credentials → Authorized redirect URIs includes your callback

**Solution:**
- Verify redirect URL in Google Console: `http://localhost:3001/auth/callback`
- Check Supabase logs for auth errors

---

### Issue: Redirected back to landing page after Google sign-in

**Check:**
- Browser console for errors
- `/auth/callback` route exists
- Supabase connection is working

**Solution:**
- Check browser network tab for failed requests
- Verify `.env.local` has correct Supabase credentials
- Check Supabase logs

---

### Issue: Stuck in onboarding loop

**Check:**
- SessionStorage in browser dev tools
- Database to see if project was created
- Browser console for errors

**Solution:**
- Clear sessionStorage: `sessionStorage.clear()`
- Check Supabase dashboard → Table Editor → projects table
- Verify project was created with your user_id

---

### Issue: "Generate AI Configuration" button doesn't work

**Check:**
- Browser console for errors
- Network tab for API request
- `/api/onboarding/generate-prompt` endpoint

**Solution:**
- Check API response in network tab
- Verify endpoint returns valid JSON
- Check server logs for errors

---

## Verification Checklist

Before testing, verify:

- [ ] Dev server is running (`npm run dev`)
- [ ] Supabase URL and keys in `.env.local`
- [ ] Google OAuth enabled in Supabase
- [ ] Redirect URL configured in Google Cloud Console
- [ ] Database schema is applied (tables exist)

## Database Verification

Check your Supabase dashboard:

1. **Authentication → Users**: Should see your Google account after sign-in
2. **Table Editor → projects**: Should see project created during onboarding
3. **Table Editor → configurations**: Should see config with your system prompt and guardrails
4. **Table Editor → telemetry_logs**: Will populate when you use the playground

## Success Criteria

✅ New user can sign in with Google
✅ New user is redirected to onboarding
✅ App idea generates contextual system prompt
✅ System prompt can be edited and regenerated
✅ Guardrails are generated based on app type
✅ Guardrails can be toggled on/off
✅ Loading screen displays with animated checkmarks
✅ Dashboard loads with project data
✅ Returning user skips onboarding
✅ User can sign out and sign back in

## Next Steps After Testing

1. **Customize AI Generation**: Replace mock logic with real AI API calls if desired
2. **Add More Guardrails**: Extend the generation logic for more app types
3. **Enhance Loading Animation**: Add more sophisticated animations
4. **Add Project Naming**: Allow users to name their project during onboarding
5. **Add Onboarding Skip**: Allow users to skip and use defaults

## Current Status

🎉 **Implementation Complete!**

- ✅ All 10 todos completed
- ✅ Production build successful
- ✅ TypeScript compilation passing
- ✅ ESLint passing
- ✅ Google OAuth configured
- ✅ Ready for testing

**Dev server running on**: `http://localhost:3001`

Start testing by visiting the landing page!
