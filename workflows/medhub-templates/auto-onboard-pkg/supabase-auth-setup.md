# Supabase Auth Setup - Magic Link Authentication

## 📋 Overview

Enable magic link authentication so users can sign in via email without passwords.

---

## 🔧 Step 1: Enable Magic Link in Supabase

1. **Go to Supabase Dashboard:**
   ```
   https://supabase.com/dashboard/project/owdcpqpdmyvdseryjldf/auth/providers
   ```

2. **Enable Email Provider:**
   - Click on **"Email"** provider
   - Toggle **"Enable Email provider"** to ON
   - Toggle **"Confirm email"** to OFF (we'll send magic links instead)
   - Toggle **"Enable Magic Link"** to ON
   - Click **"Save"**

3. **Configure Email Templates:**
   - Go to **Auth → Email Templates**
   - Select **"Magic Link"** template
   - Customize the email (see template below)

---

## 📧 Step 2: Magic Link Email Template

Go to: `https://supabase.com/dashboard/project/owdcpqpdmyvdseryjldf/auth/templates`

**Subject:** `Sign in to MedStaff Connect`

**Body (HTML):**
```html
<h2>Sign in to MedStaff Connect</h2>

<p>Click the button below to sign in to your account:</p>

<a href="{{ .ConfirmationURL }}" style="display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 6px; font-weight: 600;">
  Sign In to MedStaff Connect
</a>

<p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
  Or copy and paste this link into your browser:<br>
  <a href="{{ .ConfirmationURL }}">{{ .ConfirmationURL }}</a>
</p>

<p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
  This link will expire in 1 hour.
</p>

<p style="margin-top: 20px; color: #6b7280; font-size: 14px;">
  If you didn't request this email, you can safely ignore it.
</p>
```

---

## 🔐 Step 3: Configure Row Level Security (RLS)

Run this SQL in Supabase SQL Editor to secure the users table:

```sql
-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own data
CREATE POLICY "Users can view own data"
  ON users
  FOR SELECT
  USING (auth.uid()::text = id);

-- Policy: Users can update their own data
CREATE POLICY "Users can update own data"
  ON users
  FOR UPDATE
  USING (auth.uid()::text = id);

-- Enable RLS on onboarding_tasks table
ALTER TABLE onboarding_tasks ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own tasks
CREATE POLICY "Users can view own tasks"
  ON onboarding_tasks
  FOR SELECT
  USING (auth.uid()::text = userId);

-- Policy: Users can update their own tasks
CREATE POLICY "Users can update own tasks"
  ON onboarding_tasks
  FOR UPDATE
  USING (auth.uid()::text = userId);

-- Policy: Service role can do anything (for n8n)
CREATE POLICY "Service role has full access to users"
  ON users
  FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

CREATE POLICY "Service role has full access to tasks"
  ON onboarding_tasks
  FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');
```

---

## 🔗 Step 4: Configure Redirect URLs

1. **Go to Auth Settings:**
   ```
   https://supabase.com/dashboard/project/owdcpqpdmyvdseryjldf/auth/url-configuration
   ```

2. **Add Redirect URLs:**
   - Site URL: `https://medhub.nuworld.cloud`
   - Redirect URLs:
     - `https://medhub.nuworld.cloud/auth/callback`
     - `https://medhub.nuworld.cloud/dashboard`
     - `http://localhost:3000/auth/callback` (for development)
     - `http://localhost:3000/dashboard` (for development)

---

## 📝 Step 5: Update Environment Variables

Add to `.env.local`:

```bash
# Supabase Auth (already have these)
NEXT_PUBLIC_SUPABASE_URL=https://owdcpqpdmyvdseryjldf.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Auth redirect URL
NEXT_PUBLIC_SITE_URL=https://medhub.nuworld.cloud
```

---

## ✅ Testing Checklist

- [ ] Magic link email template configured
- [ ] RLS policies created
- [ ] Redirect URLs added
- [ ] Environment variables set
- [ ] Test magic link sign-in flow
- [ ] Verify user can access dashboard
- [ ] Verify user can only see their own tasks

---

## 🔒 Security Notes

- Magic links expire after 1 hour
- Users can only access their own data (RLS enforced)
- Service role (n8n) bypasses RLS for workflow operations
- Email must exist in users table to receive magic link
- No password storage - more secure!

---

**Last Updated**: 2025-10-05  
**Status**: Ready for implementation
