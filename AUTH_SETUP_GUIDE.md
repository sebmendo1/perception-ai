# Perception AI - Authentication & Project Creation Guide

## Overview

Perception AI now has complete authentication and project creation functionality! Users can sign up, log in, create projects, and start using the platform immediately.

## What's New

### Authentication System
- Email/password authentication via Supabase Auth
- Protected routes with automatic redirects
- Login and signup pages with form validation
- Session management with cookies
- Logout functionality

### Project Creation
- Create projects directly from the UI
- Multiple entry points (empty states on all pages)
- Modal dialog with validation
- Automatic API key generation
- Auto-configuration setup via database trigger

### Enhanced Dashboard
- Real project name displayed in sidebar
- User email and avatar in footer
- Dropdown menu with logout
- Active navigation state highlighting
- API key display with copy button

## Quick Start Flow

### 1. First Time User

```
1. Visit http://localhost:3000
2. Click "Get Started" or "Sign Up"
3. Enter email and password
4. Click "Create Account"
5. Automatically redirected to dashboard
6. See "Create Your First Project" screen
7. Click "Create Project"
8. Enter project name
9. Dashboard loads with your new project!
```

### 2. Returning User

```
1. Visit http://localhost:3000
2. Click "Sign In"
3. Enter credentials
4. Automatically redirected to dashboard
5. See your project and all data
```

## Step-by-Step Setup

### Step 1: Enable Email Auth in Supabase

1. Go to your Supabase Dashboard
2. Navigate to **Authentication → Providers**
3. Find **Email** provider
4. Toggle **Enable Email provider** to ON
5. **Disable "Confirm email"** for easier testing (optional)
   - Go to **Authentication → Settings**
   - Uncheck "Enable email confirmations"
   - This allows instant signup without email verification

### Step 2: Execute Database Schema (If Not Done)

If you haven't already, run the `schema.sql` in Supabase SQL Editor.

### Step 3: Start the Application

```bash
cd my-next-app
npm run dev
```

### Step 4: Create Your Account

1. Open http://localhost:3000
2. Click "Get Started"
3. Enter your email and password
4. Click "Create Account"

### Step 5: Create Your First Project

1. You'll see the "Create Your First Project" screen
2. Click "Create Project"
3. Enter a project name (e.g., "My AI App")
4. Click "Create Project"

### Step 6: Start Using Perception AI

- **Overview**: See your API key and copy it
- **Rules Engine**: Configure system prompts and guardrails
- **Playground**: Test your AI with live pipeline inspection

## Features

### Landing Page (New!)
- Hero section with value proposition
- Feature showcase cards
- Call-to-action buttons
- Professional branding

### Login Page
- Email/password form
- Link to signup
- Forgot password link (placeholder)
- Error handling with toast notifications

### Signup Page
- Email/password registration
- Password confirmation
- Minimum 6 characters validation
- Link to login
- Duplicate email detection

### Protected Routes
- `/dashboard/*` requires authentication
- Automatic redirect to `/login` if not authenticated
- Automatic redirect to `/dashboard` if already authenticated

### Project Creation Modal
- Clean dialog interface
- Project name validation (3-50 characters)
- Character counter
- Enter key to submit
- Loading states
- Toast notifications

### Empty States
- Appears on all dashboard pages when no project exists
- Large icon and clear messaging
- Primary CTA button
- Opens project creation modal
- Auto-refreshes after project creation

### Dashboard Enhancements
- **Sidebar**: Shows actual project name (or "No project yet")
- **Footer**: User dropdown with email and logout
- **Navigation**: Active state highlighting
- **Overview**: API key display with copy button

## User Flow Diagram

```
┌─────────────┐
│ Landing Page│
└──────┬──────┘
       │
       ├──────► Sign Up ──────┐
       │                      │
       └──────► Sign In ───────┤
                               │
                               ▼
                        ┌──────────────┐
                        │  Dashboard   │
                        └──────┬───────┘
                               │
                        ┌──────▼───────┐
                        │ Has Project? │
                        └──────┬───────┘
                               │
                    ┌──────────┴──────────┐
                    │                     │
                   NO                    YES
                    │                     │
                    ▼                     ▼
            ┌───────────────┐    ┌──────────────┐
            │ Empty State   │    │ Show Project │
            │ + Create      │    │ Dashboard    │
            │   Button      │    └──────────────┘
            └───────┬───────┘
                    │
                    ▼
            ┌───────────────┐
            │ Create Modal  │
            └───────┬───────┘
                    │
                    ▼
            ┌───────────────┐
            │ Project       │
            │ Created!      │
            └───────┬───────┘
                    │
                    ▼
            ┌───────────────┐
            │ Dashboard     │
            │ with Data     │
            └───────────────┘
```

## API Endpoints

### POST /api/projects
Create a new project for the authenticated user.

**Request:**
```json
{
  "name": "My Project"
}
```

**Response:**
```json
{
  "project": {
    "id": "uuid",
    "user_id": "uuid",
    "name": "My Project",
    "perception_api_key": "uuid",
    "created_at": "timestamp"
  },
  "success": true
}
```

**Errors:**
- 401: Not authenticated
- 400: Invalid name or user already has a project
- 500: Server error

### GET /api/projects
Get the current user's project.

**Response:**
```json
{
  "project": {
    "id": "uuid",
    "name": "My Project",
    "perception_api_key": "uuid"
  }
}
```

## Testing Checklist

### Authentication Flow
- [ ] Visit landing page at http://localhost:3000
- [ ] Click "Get Started" → redirects to /signup
- [ ] Enter email and password → creates account
- [ ] Automatically redirected to /dashboard
- [ ] Try accessing /login while logged in → redirects to /dashboard
- [ ] Click logout → redirects to /login
- [ ] Try accessing /dashboard while logged out → redirects to /login
- [ ] Log back in → returns to /dashboard

### Project Creation Flow
- [ ] New user sees "Create Your First Project" screen
- [ ] Click "Create Project" → modal opens
- [ ] Try submitting empty name → shows error
- [ ] Try name with 2 chars → shows error
- [ ] Enter valid name → creates successfully
- [ ] Modal closes automatically
- [ ] Dashboard refreshes and shows project
- [ ] Project name appears in sidebar
- [ ] API key appears in Overview page
- [ ] Click copy button → copies to clipboard
- [ ] Try creating another project → shows "already have project" error

### Dashboard Functionality
- [ ] Overview page shows metrics (all zeros initially)
- [ ] Rules Engine loads configuration
- [ ] Can edit system prompt and save
- [ ] Can toggle guardrails and save
- [ ] Can add OpenAI API key
- [ ] Playground loads with chat interface
- [ ] Can select different models
- [ ] Can send messages (after adding OpenAI key)
- [ ] Pipeline inspector updates in real-time

### Navigation
- [ ] Click Overview → highlights in sidebar
- [ ] Click Rules Engine → highlights in sidebar
- [ ] Click Playground → highlights in sidebar
- [ ] All pages load correctly
- [ ] No console errors

## Troubleshooting

### "Email not confirmed" error
**Solution**: Disable email confirmations in Supabase:
- Dashboard → Authentication → Settings
- Uncheck "Enable email confirmations"

### Can't create project
**Solution**: Check browser console for errors. Make sure:
- You're logged in
- You don't already have a project
- Project name is 3-50 characters

### Middleware redirect loop
**Solution**: Clear browser cookies and try again:
```javascript
// In browser console:
document.cookie.split(";").forEach(c => {
  document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
});
```

### "Unauthorized" errors in dashboard
**Solution**: 
- Sign out and sign in again
- Check that middleware.ts is working
- Verify Supabase credentials in .env.local

## Security Notes

### Current Implementation
- Passwords hashed by Supabase Auth
- Session cookies are httpOnly and secure
- Row Level Security enforces data isolation
- Service role key only used in API gateway

### Future Enhancements
- OAuth providers (Google, GitHub)
- Two-factor authentication
- Password reset functionality
- Email verification
- Session timeout configuration

## Development Tips

### Testing with Multiple Users
```bash
# Use different browsers or incognito windows
# Each user will have their own isolated project
```

### Resetting Your Project
```sql
-- In Supabase SQL Editor
DELETE FROM projects WHERE user_id = 'your-user-id';
-- Configuration and keys will cascade delete
```

### Checking Auth Status
```javascript
// In browser console on any page
const supabase = createClient()
const { data } = await supabase.auth.getUser()
console.log(data.user)
```

## Next Steps

Now that you have authentication and project creation:

1. **Add Your OpenAI Key**: Go to Rules Engine → LLM Provider Keys
2. **Customize System Prompt**: Edit the default prompt in Rules Engine
3. **Test in Playground**: Send messages and watch the pipeline
4. **Monitor Usage**: Check Overview for telemetry logs
5. **Integrate Your App**: Use your Perception API key in your application

## Code Examples

### Creating a Project Programmatically
```typescript
const response = await fetch('/api/projects', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'My Project' })
})
const { project } = await response.json()
console.log(project.perception_api_key)
```

### Using the Perception API
```typescript
const response = await fetch('http://localhost:3000/api/v1/chat', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${perception_api_key}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    messages: [{ role: 'user', content: 'Hello!' }],
    model: 'gpt-4o-mini'
  })
})
```

## Success!

You now have a complete authentication and project creation system! Users can:
- ✅ Sign up and log in
- ✅ Create projects with one click
- ✅ Access their dashboard immediately
- ✅ Configure AI settings
- ✅ Test in the playground
- ✅ Monitor usage and costs

Happy building! 🚀
