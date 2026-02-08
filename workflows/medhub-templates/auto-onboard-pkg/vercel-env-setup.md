# Vercel Environment Variables Setup

## 🔴 Error You're Seeing

```
Error: either NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY 
env variables or supabaseUrl and supabaseKey are required!
```

## ✅ Solution: Add Environment Variables to Vercel

### Step 1: Get Your Supabase Keys

1. Go to [supabase.com](https://supabase.com/dashboard)
2. Open your project
3. Click **Settings** (gear icon) → **API**
4. Copy these values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGc...` (long string starting with eyJ)

### Step 2: Add to Vercel

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click on your **v0-medhub** project
3. Click **Settings** tab
4. Click **Environment Variables** in the left sidebar
5. Add these 3 variables:

#### Variable 1: NEXT_PUBLIC_SUPABASE_URL
- **Key**: `NEXT_PUBLIC_SUPABASE_URL`
- **Value**: Your Supabase Project URL (e.g., `https://owdcpqpdmyvdseryjldf.supabase.co`)
- **Environment**: Check all (Production, Preview, Development)
- Click **Save**

#### Variable 2: NEXT_PUBLIC_SUPABASE_ANON_KEY
- **Key**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Value**: Your Supabase anon public key (starts with `eyJhbGc...`)
- **Environment**: Check all (Production, Preview, Development)
- Click **Save**

#### Variable 3: DATABASE_URL
- **Key**: `DATABASE_URL`
- **Value**: Your Supabase connection string (see below)
- **Environment**: Check all (Production, Preview, Development)
- Click **Save**

### Step 3: Get DATABASE_URL

1. In Supabase, go to **Settings** → **Database**
2. Scroll to **Connection string** section
3. Select **URI** tab
4. Copy the connection string (looks like):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```
5. Replace `[YOUR-PASSWORD]` with your actual database password
6. Paste this as the `DATABASE_URL` value in Vercel

### Step 4: Redeploy

1. In Vercel, go to **Deployments** tab
2. Click the **three dots** (⋮) on the latest deployment
3. Click **Redeploy**
4. Check **Use existing Build Cache**
5. Click **Redeploy**

✅ Your deployment should now succeed!

---

## 📋 Quick Reference

### All Required Environment Variables

```bash
# Supabase Public (for client-side)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...

# Database Connection (for Prisma)
DATABASE_URL=postgresql://postgres:password@db.xxxxx.supabase.co:5432/postgres
```

---

## 🔒 Security Notes

✅ **Safe to expose:**
- `NEXT_PUBLIC_SUPABASE_URL` - Public URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Public key (protected by RLS)

❌ **NEVER expose:**
- `service_role` key - Keep this in n8n only!
- Database password - Only in `DATABASE_URL`

---

## 🐛 Still Having Issues?

### Issue: "Dynamic server usage" error

This is a warning, not a fatal error. It's related to the `/admin/workflows` page trying to fetch data at build time.

**Solution 1: Make the page dynamic**
Add this to the top of `app/(auth)/admin/workflows/page.tsx`:
```typescript
export const dynamic = 'force-dynamic';
```

**Solution 2: Remove the workflows page temporarily**
If you're not using it yet, you can delete or rename the file.

### Issue: Still can't deploy

1. Check all 3 environment variables are set correctly
2. Verify no typos in variable names (they're case-sensitive!)
3. Make sure you clicked "Save" for each variable
4. Try a fresh deployment (not using cache)

---

## ✅ Verification

After successful deployment, test these URLs:

- **Homepage**: https://medhub.nuworld.cloud
- **Sign-in**: https://medhub.nuworld.cloud/sign-in
- **Dashboard**: https://medhub.nuworld.cloud/dashboard
- **Onboarding Form**: https://medhub.nuworld.cloud/admin/onboarding/trigger

All pages should load without errors!
