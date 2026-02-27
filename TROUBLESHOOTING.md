# Troubleshooting Internal Server Errors

## Common Issues and Solutions

### Issue 1: Server Not Responding

**Symptoms:**
- Pages load indefinitely
- API requests timeout
- 500 Internal Server Error

**Check:**
1. Is the dev server running?
   ```bash
   # Check if process is running
   ps aux | grep "next dev"
   ```

2. Which port is it using?
   - Check terminal output for: "using available port XXXX"
   - Update your browser URL to match

**Solution:**
```bash
# Kill all node processes and restart
pkill -f "next dev"
npm run dev
```

---

### Issue 2: Supabase Connection Errors

**Symptoms:**
- "Unauthorized" errors
- "Failed to fetch" errors
- API routes returning 500

**Check:**
1. `.env.local` has correct values:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://unewdylnmniaisxwbacn.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ```

2. Supabase project is active (visit dashboard)

3. Database tables exist:
   - projects
   - configurations
   - provider_keys
   - telemetry_logs

**Solution:**
- Verify environment variables
- Run `schema.sql` in Supabase SQL Editor if tables don't exist
- Restart dev server after changing `.env.local`

---

### Issue 3: Google OAuth Not Working

**Symptoms:**
- "Sign in with Google" button does nothing
- Redirected back to landing page
- "auth_failed" or "no_code" in URL

**Check:**
1. Supabase Dashboard → Authentication → Providers → Google is **Enabled**
2. Google Cloud Console → Credentials:
   - Authorized redirect URIs includes: `https://unewdylnmniaisxwbacn.supabase.co/auth/v1/callback`
   - Application type is "Web application"

**Solution:**
- Enable Google provider in Supabase
- Add correct redirect URI in Google Console
- Wait 1-2 minutes for changes to propagate

---

### Issue 4: Onboarding Page Errors

**Symptoms:**
- "Please start from the beginning" toast
- Blank page or loading forever
- API calls failing

**Check:**
1. Browser console for errors
2. Network tab for failed requests
3. SessionStorage for onboarding data

**Solution:**
```javascript
// Clear sessionStorage in browser console
sessionStorage.clear()
// Then refresh and start over
```

---

### Issue 5: Middleware Redirect Loop

**Symptoms:**
- Page keeps redirecting
- "Too many redirects" error
- Can't access any page

**Check:**
1. Browser console for redirect errors
2. Check if user is authenticated but has no project

**Solution:**
- Clear cookies and sessionStorage
- Sign out and sign in again
- Check database for project creation

---

## Debugging Steps

### Step 1: Check Dev Server

```bash
# In terminal, check if server is running
cd my-next-app
npm run dev
```

Look for:
- ✅ "Ready in XXXms"
- ✅ "Local: http://localhost:XXXX"
- ❌ Any error messages

### Step 2: Check Browser Console

1. Open browser DevTools (F12 or Cmd+Option+I)
2. Go to Console tab
3. Look for red error messages
4. Share the full error stack trace

### Step 3: Check Network Tab

1. Open DevTools → Network tab
2. Perform the action that causes the error
3. Look for red/failed requests
4. Click on the failed request
5. Check:
   - Request URL
   - Status code
   - Response body
   - Request headers

### Step 4: Check Supabase Logs

1. Go to Supabase Dashboard
2. Navigate to Logs → API Logs
3. Look for failed requests
4. Check error messages

---

## Specific Error Solutions

### Error: "Failed to create project"

**Cause:** Database insert failed

**Check:**
- Supabase logs for error details
- RLS policies are correct
- User is authenticated

**Solution:**
```sql
-- In Supabase SQL Editor, verify RLS policies
SELECT * FROM projects WHERE user_id = auth.uid();
```

### Error: "Failed to generate system prompt"

**Cause:** API endpoint error

**Check:**
- `/api/onboarding/generate-prompt` endpoint exists
- Request body has `appIdea` field
- appIdea is at least 10 characters

**Solution:**
- Check browser network tab for request/response
- Verify API route file exists and is properly exported

### Error: "Failed to save configuration"

**Cause:** Configuration update failed

**Check:**
- Project exists in database
- Configuration table has entry for project
- User owns the project (RLS)

**Solution:**
```sql
-- In Supabase SQL Editor
SELECT * FROM configurations WHERE project_id = 'your-project-id';
```

---

## Quick Diagnostic Commands

```bash
# Check if server is running
lsof -i :3001
lsof -i :3002

# Check for TypeScript errors
npm run build

# Check for linting errors
npx eslint app --ext .ts,.tsx

# Restart dev server fresh
rm -rf .next
npm run dev
```

---

## If All Else Fails

1. **Clear everything:**
   ```bash
   rm -rf .next
   rm -rf node_modules
   npm install
   npm run dev
   ```

2. **Check Supabase connection:**
   ```bash
   # Test connection (replace with your URL)
   curl https://unewdylnmniaisxwbacn.supabase.co/rest/v1/
   ```

3. **Verify environment variables:**
   ```bash
   cat .env.local
   # Should show all three Supabase keys
   ```

---

## Getting Help

When reporting an error, please provide:

1. **Exact error message** from browser console
2. **Failed request details** from Network tab:
   - URL
   - Status code
   - Response body
3. **What you were doing** when error occurred
4. **Which page** you were on
5. **Dev server logs** from terminal

This will help diagnose the issue quickly!
