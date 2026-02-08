# 🚀 Employee Onboarding Automation Workflow

**Automate your entire employee onboarding process with this complete n8n workflow!**

## 📦 What's Included

- ✅ Complete n8n workflow (JSON file ready to import)
- ✅ 18 pre-configured onboarding task templates
- ✅ Beautiful welcome email with dynamic task list
- ✅ Supabase database schema
- ✅ Next.js onboarding form
- ✅ Step-by-step setup guide (this document)

---

## 🎯 What This Workflow Does

1. **Receives** new employee data from your onboarding form
2. **Creates** user account in your database
3. **Generates** 18 personalized onboarding tasks with due dates
4. **Sends** beautiful welcome email with top priority tasks
5. **CC's** manager/admin on welcome email (optional)

**Result:** Complete hands-off onboarding automation that saves hours of manual work!

---

## 📋 Prerequisites (What You Need)

Before starting, make sure you have:

- [ ] **n8n account** (Cloud or Self-hosted) - [Get n8n](https://n8n.io)
- [ ] **Supabase account** (Free tier works!) - [Get Supabase](https://supabase.com)
- [ ] **Gmail account** for sending emails
- [ ] **Basic understanding** of copy/paste and following instructions

**Time to complete:** 30-45 minutes

---

## 🔧 Part 1: Database Setup (Supabase)

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Fill in:
   - **Name:** `employee-onboarding` (or your choice)
   - **Database Password:** Create a strong password (save it!)
   - **Region:** Choose closest to you
4. Click **"Create new project"** and wait 2-3 minutes

### Step 2: Get Your API Keys

1. In your Supabase project, click **"Settings"** (gear icon)
2. Click **"API"** in the left sidebar
3. **Copy and save these** (you'll need them later):
   - **Project URL:** `https://xxxxx.supabase.co`
   - **anon public key:** `eyJhbGc...` (long string)
   - **service_role key:** `eyJhbGc...` (different long string)

⚠️ **IMPORTANT:** Keep the `service_role` key secret! Never share it publicly.

### Step 3: Create Database Tables

1. In Supabase, click **"SQL Editor"** in the left sidebar
2. Click **"New query"**
3. Copy the entire SQL from `database-schema.sql` (provided in package)
4. Paste it into the SQL editor
5. Click **"Run"** (or press Ctrl+Enter)
6. You should see: **"Success. No rows returned"**

✅ **Done!** Your database tables are created.

### Step 4: Set Database Defaults

1. Still in SQL Editor, click **"New query"**
2. Copy the entire SQL from `fix-id-defaults.sql` (provided in package)
3. Paste and click **"Run"**
4. Copy the SQL from `fix-timestamp-defaults.sql` (provided in package)
5. Paste and click **"Run"**

✅ **Done!** Your database is ready for n8n.

### Step 5: Seed Task Templates

1. In SQL Editor, click **"New query"**
2. Copy the entire SQL from `seed-task-templates.sql` (provided in package)
3. Paste and click **"Run"**
4. You should see: **"Success. 18 rows affected"**

✅ **Done!** Your 18 onboarding task templates are loaded.

---

## 🔄 Part 2: n8n Workflow Setup

### Step 1: Import the Workflow

1. Open your n8n instance
2. Click **"Workflows"** in the left sidebar
3. Click **"Add workflow"** (+ button)
4. Click the **three dots** (⋮) in the top right
5. Click **"Import from File"**
6. Select `employee-onboarding-workflow.json` (provided in package)
7. Click **"Import"**

✅ **Done!** The workflow is now in your n8n.

### Step 2: Configure Supabase Credentials

1. In the workflow, find any **Supabase node** (there are several)
2. Click on it to open settings
3. Click **"Credentials"** dropdown
4. Click **"Create New"**
5. Fill in:
   - **Credential Name:** `Supabase - Employee Onboarding`
   - **Host:** Your Project URL (from Step 2 above)
   - **Service Role Secret:** Your service_role key (from Step 2 above)
6. Click **"Save"**

**Now apply this credential to ALL Supabase nodes:**
- Query Onboarding Task Templates
- Create Onboarding Tasks

💡 **Tip:** Click each Supabase node and select your saved credential from the dropdown.

### Step 3: Configure Gmail Credentials

1. Find the **"Send Welcome Email"** node
2. Click on it to open settings
3. Click **"Credentials"** dropdown
4. Click **"Create New"**
5. Choose **"OAuth2"** (recommended) or **"Service Account"**

**For OAuth2 (easier):**
1. Click **"Connect my account"**
2. Sign in with your Gmail account
3. Allow n8n access
4. Click **"Save"**

**For Service Account (advanced):**
- Follow [n8n Gmail docs](https://docs.n8n.io/integrations/builtin/credentials/google/)

✅ **Done!** Gmail is connected.

### Step 4: Activate the Webhook

1. Find the **"New Employee Webhook"** node (first node)
2. Click on it
3. Click **"Listen for Test Event"** button
4. You'll see a webhook URL like: `https://your-n8n.app/webhook/new-employee`
5. **Copy this URL** - you'll need it for your form

✅ **Done!** Your webhook is ready to receive data.

### Step 5: Test the Workflow

1. Click **"Execute Workflow"** button (play icon) at the bottom
2. The workflow should show **"Waiting for webhook call..."**
3. Keep this window open - we'll test it in Part 3

---

## 📝 Part 3: Onboarding Form Setup

### Option A: Use the Provided Next.js Form

1. Deploy the Next.js app (instructions in `nextjs-deployment.md`)
2. Update the webhook URL in the form
3. Test by submitting a new employee

### Option B: Use Your Own Form

Your form needs to POST this JSON to the webhook URL:

```json
{
  "userId": "user_1234567890",
  "name": "John Doe",
  "email": "john.doe@company.com",
  "role": "STAFF",
  "department": "Medical",
  "position": "Physician Assistant",
  "hireDate": "2025-10-15",
  "dateOfBirth": "1990-01-15",
  "phone": "555-123-4567",
  "address": "123 Main Street",
  "city": "Springfield",
  "state": "IL",
  "zip": "62701",
  "emergencyContact": "Jane Doe",
  "emergencyPhone": "555-987-6543"
}
```

**Required Fields:**
- userId (must be unique)
- name
- email
- role (must be: ADMIN, PROVIDER, or STAFF)
- department
- position
- hireDate (format: YYYY-MM-DD)

**Optional Fields:**
- All other fields can be included or omitted

### Option C: Test with Postman/Insomnia

1. Open Postman or Insomnia
2. Create a **POST** request
3. URL: Your webhook URL from Step 4 above
4. Body: Raw JSON (copy the example above)
5. Click **"Send"**
6. Check n8n - you should see the workflow execute!

---

## ✅ Part 4: Verify Everything Works

### Test Checklist

Run through this checklist to make sure everything works:

**1. Submit Test Employee**
- [ ] Fill out the onboarding form (or send test POST request)
- [ ] Check n8n workflow executes successfully (all nodes green)

**2. Check Database**
- [ ] Go to Supabase → Table Editor → `users`
- [ ] Verify new user was created
- [ ] Go to `onboarding_tasks` table
- [ ] Verify 18 tasks were created

**3. Check Email**
- [ ] Open the test employee's email inbox
- [ ] Verify welcome email was received
- [ ] Check that it shows 4 critical tasks
- [ ] Verify dates are formatted as MM-DD-YYYY
- [ ] Click "View All Tasks in Dashboard" button

**4. Check Workflow Execution**
- [ ] In n8n, click **"Executions"** in left sidebar
- [ ] Click on the most recent execution
- [ ] All 7 nodes should be green (successful)
- [ ] Click each node to see the data that passed through

---

## 🎨 Customization Guide

### Change Task Templates

**To add/edit/remove tasks:**

1. Go to Supabase → Table Editor → `onboarding_task_templates`
2. Click **"Insert row"** or edit existing rows
3. Fill in:
   - **taskName:** What the task is called
   - **description:** Details about the task
   - **assignedTo:** EMPLOYEE, MANAGER, HR, IT, or ADMIN
   - **dueInDays:** How many days after hire date
   - **category:** HR, IT, Compliance, or Training
   - **priority:** LOW, MEDIUM, HIGH, or CRITICAL
   - **isRequired:** true or false
   - **order:** Display order (1, 2, 3, etc.)

**Example:**
```
taskName: "Complete Benefits Enrollment"
description: "Choose health insurance and other benefits"
assignedTo: EMPLOYEE
dueInDays: 14
category: HR
priority: HIGH
isRequired: true
order: 5
```

### Change Email Content

1. In n8n, find the **"Prepare Email HTML"** node
2. Click to open it
3. Scroll down to the `emailHTML` variable
4. Edit the HTML text:
   - Change welcome message
   - Update company name
   - Modify instructions
   - Change colors (search for color codes like `#3b82f6`)

### Change Email Sender

1. In n8n, find **"Send Welcome Email"** node
2. Update the **"From Name"** field
3. Update the **"CC"** field (or remove it)

### Change Number of Tasks Shown in Email

1. In n8n, find **"Prepare Email HTML"** node
2. Find this line: `.slice(0, 4);`
3. Change `4` to any number you want
4. Also update this line: `const remainingTasks = tasks.length - 4;`
5. Change the `4` to match your number

---

## 🐛 Troubleshooting

### Problem: Workflow doesn't trigger

**Solution:**
- Check that webhook URL is correct in your form
- Make sure workflow is **activated** (toggle switch in n8n)
- Click "Listen for Test Event" on webhook node before testing

### Problem: "Permission denied for schema public"

**Solution:**
- You're using the `anon` key instead of `service_role` key
- Go to Supabase credentials in n8n
- Replace with your `service_role` key

### Problem: "null value in column id violates not-null constraint"

**Solution:**
- Run the `fix-id-defaults.sql` script in Supabase
- This sets up auto-generation for ID fields

### Problem: "null value in column updatedAt violates not-null constraint"

**Solution:**
- Run the `fix-timestamp-defaults.sql` script in Supabase
- This sets up auto-generation for timestamp fields

### Problem: No email received

**Solution:**
- Check Gmail credentials are connected in n8n
- Check spam/junk folder
- Verify email address in test data is correct
- Check n8n execution log for errors

### Problem: Email sent 18 times instead of once

**Solution:**
- Make sure you have the **"Aggregate Tasks"** node
- It should come BEFORE the "Prepare Email HTML" node
- Check workflow diagram in this guide

### Problem: Tasks not showing in email

**Solution:**
- Verify task templates exist in Supabase (should be 18)
- Check that "Query Onboarding Task Templates" node executed
- Check "Generate Tasks with Due Dates" node has output
- Look at "Prepare Email HTML" node execution data

---

## 📊 Understanding the Workflow

### Workflow Diagram

```
1. New Employee Webhook
   ↓ (receives form data)
2. Create User
   ↓ (saves to database)
3. Query Onboarding Task Templates
   ↓ (gets 18 templates)
4. Generate Tasks with Due Dates
   ↓ (calculates due dates)
5. Create Onboarding Tasks
   ↓ (saves 18 tasks to database)
6. Aggregate Tasks
   ↓ (combines into one item)
7. Prepare Email HTML
   ↓ (generates beautiful email)
8. Send Welcome Email
   ↓ (sends to employee)
```

### What Each Node Does

**1. New Employee Webhook**
- Receives data from your onboarding form
- Validates the data structure
- Passes data to next node

**2. Create User**
- Inserts new user into `users` table
- Includes all personal and employment info
- Auto-generates user ID and timestamps

**3. Query Onboarding Task Templates**
- Fetches all 18 task templates from database
- These are the "master" tasks that apply to everyone

**4. Generate Tasks with Due Dates**
- Takes each template
- Calculates due date based on hire date
- Assigns tasks to appropriate person (employee, manager, etc.)

**5. Create Onboarding Tasks**
- Inserts all 18 personalized tasks into database
- Each task is linked to the new employee
- Tasks are now ready to be tracked

**6. Aggregate Tasks**
- Combines all 18 tasks into a single item
- Prevents email from being sent 18 times
- Prepares data for email generation

**7. Prepare Email HTML**
- Filters top 4 CRITICAL priority tasks
- Generates beautiful HTML email
- Formats dates as MM-DD-YYYY
- Includes user info and task details

**8. Send Welcome Email**
- Sends email via Gmail
- Includes personalized welcome message
- Shows top 4 priority tasks
- Links to dashboard
- CC's admin/manager (optional)

---

## 🔒 Security Best Practices

### Protect Your API Keys

✅ **DO:**
- Store API keys in n8n credentials (encrypted)
- Use `service_role` key only in n8n (server-side)
- Use `anon` key in public forms/websites
- Rotate keys if compromised

❌ **DON'T:**
- Share `service_role` key publicly
- Commit keys to GitHub
- Use `service_role` key in frontend code

### Database Security

1. **Enable Row Level Security (RLS):**
   - Run the SQL from `enable-rls.sql` (provided in package)
   - This ensures users can only see their own data

2. **Restrict API Access:**
   - In Supabase → Settings → API
   - Enable "Email confirmations"
   - Set up allowed redirect URLs

### Webhook Security

1. **Add Authentication:**
   - In n8n webhook node, enable "Authentication"
   - Choose "Header Auth"
   - Add a secret token
   - Update your form to include this token

2. **Validate Data:**
   - The workflow includes basic validation
   - Add more checks in "Create User" node if needed

---

## 📈 Scaling & Performance

### For Small Teams (1-10 employees/month)

- ✅ Free Supabase tier works great
- ✅ n8n Cloud starter plan is sufficient
- ✅ No optimization needed

### For Medium Teams (10-50 employees/month)

- ✅ Consider Supabase Pro ($25/month)
- ✅ n8n Pro plan recommended
- ✅ Add error handling and retry logic

### For Large Teams (50+ employees/month)

- ✅ Supabase Pro or Team plan
- ✅ n8n Enterprise or self-hosted
- ✅ Add queue system for bulk imports
- ✅ Set up monitoring and alerts

---

## 🎓 Learning Resources

### n8n Resources
- [n8n Documentation](https://docs.n8n.io)
- [n8n Community Forum](https://community.n8n.io)
- [n8n YouTube Channel](https://youtube.com/@n8n-io)

### Supabase Resources
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase YouTube Channel](https://youtube.com/@Supabase)
- [SQL Tutorial](https://www.postgresqltutorial.com)

### General Automation
- [Automation Basics](https://zapier.com/learn/automation)
- [Webhook Guide](https://requestbin.com/blog/working-with-webhooks)

---

## 💬 Support & Updates

### Getting Help

**Included Support:**
- Email support for setup questions
- Bug fixes for workflow issues
- Documentation updates

**Not Included:**
- Custom development
- Integration with other tools
- Training sessions

### Updates

This workflow package includes:
- ✅ Lifetime access to current version
- ✅ Free bug fixes and security updates
- ✅ Documentation improvements

Future major versions may require upgrade purchase.

---

## 📜 License & Usage

### What You Can Do

✅ Use in your own company/organization  
✅ Modify and customize for your needs  
✅ Use for unlimited employees  
✅ Deploy on your own infrastructure  

### What You Cannot Do

❌ Resell or redistribute this workflow  
❌ Share with other companies  
❌ Claim as your own creation  
❌ Remove attribution from code  

---

## 🎉 You're All Set!

Congratulations! You've successfully set up your automated employee onboarding workflow.

### Next Steps

1. **Test with real data** - Run a few test employees through
2. **Customize the tasks** - Adjust templates for your company
3. **Update the email** - Make it match your brand
4. **Train your team** - Show HR how to use the form
5. **Monitor executions** - Check n8n regularly for any errors

### Quick Reference

**Supabase Dashboard:** `https://supabase.com/dashboard`  
**n8n Dashboard:** `https://your-n8n-instance.app`  
**Webhook URL:** `https://your-n8n.app/webhook/new-employee`  

---

**Questions? Issues? Feedback?**  
Email: support@yourcompany.com  
Documentation: [Link to your docs]  

**Enjoy your automated onboarding! 🚀**
