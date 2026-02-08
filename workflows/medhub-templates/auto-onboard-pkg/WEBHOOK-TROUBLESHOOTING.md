# 🔧 Webhook Troubleshooting Guide

## Issue: Form Submits But Workflow Doesn't Trigger

### Quick Checklist

- [ ] Workflow is **activated** (toggle switch ON in n8n)
- [ ] Webhook node is in **production mode** (not test mode)
- [ ] Correct webhook URL is used in the form
- [ ] Form is sending data as JSON (Content-Type: application/json)
- [ ] n8n instance is accessible from the internet (if using n8n Cloud, this is automatic)

---

## Step 1: Verify Workflow is Active

### In n8n:
1. Open your workflow
2. Look for the toggle switch at the top
3. Make sure it's **ON** (blue/green)
4. If it's OFF (gray), click it to activate

**Important:** Workflows must be ACTIVE to receive webhook calls!

---

## Step 2: Check Webhook Mode

### The Problem:
n8n webhooks have two modes:
- **Test Mode** - Only works when you click "Listen for Test Event"
- **Production Mode** - Always listening (requires active workflow)

### The Fix:
1. Click on the Webhook node
2. Look at the webhook URL shown
3. You should see TWO URLs:
   - **Test URL:** `https://your-n8n.app/webhook-test/new-employee`
   - **Production URL:** `https://your-n8n.app/webhook/new-employee`

4. **Use the PRODUCTION URL** (without `-test`)

---

## Step 3: Verify Webhook URL

### Get the Correct URL:

**In n8n:**
1. Open your workflow
2. Click the Webhook node
3. Copy the **Production URL** (the one WITHOUT `-test`)

**Example Production URL:**
```
https://your-n8n-instance.app/webhook/new-employee
```

**NOT the test URL:**
```
https://your-n8n-instance.app/webhook-test/new-employee
```

### Update Your Form:

Make sure your form is posting to the **production** webhook URL.

---

## Step 4: Check Form Data Format

### The webhook expects JSON data:

**Correct Format:**
```javascript
fetch('https://your-n8n.app/webhook/new-employee', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    userId: 'user_123',
    name: 'John Doe',
    email: 'john@example.com',
    role: 'STAFF',
    department: 'Medical',
    position: 'Nurse',
    hireDate: '2025-10-15',
    // ... other fields
  })
})
```

**Common Mistakes:**
- ❌ Sending as form-data instead of JSON
- ❌ Not setting Content-Type header
- ❌ Wrapping data in extra `body` object

---

## Step 5: Test the Webhook Directly

### Using curl:

```bash
curl -X POST https://your-n8n.app/webhook/new-employee \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test_123",
    "name": "Test User",
    "email": "test@example.com",
    "role": "STAFF",
    "department": "Test",
    "position": "Tester",
    "hireDate": "2025-10-15"
  }'
```

### Using Postman:
1. Create new POST request
2. URL: Your production webhook URL
3. Headers: `Content-Type: application/json`
4. Body: Raw JSON (copy example above)
5. Click Send

**Expected Response:**
- Status: 200 OK
- Body: Success message or workflow output

---

## Step 6: Check n8n Executions

### View Execution History:

1. In n8n, click **"Executions"** in the left sidebar
2. Look for recent executions
3. Check if your webhook call appears

**If you see executions:**
- ✅ Webhook is working
- Check for errors in the execution

**If you DON'T see executions:**
- ❌ Webhook isn't being triggered
- Go back to Steps 1-3

---

## Step 7: Check n8n Instance Accessibility

### For n8n Cloud:
- ✅ Should work automatically
- Webhooks are publicly accessible

### For Self-Hosted n8n:

**Check if n8n is accessible:**
```bash
curl https://your-n8n-domain.com/healthz
```

**Common Issues:**
- ❌ Firewall blocking port 5678
- ❌ No SSL certificate (webhooks require HTTPS)
- ❌ DNS not pointing to your server
- ❌ n8n not running

**Fix:**
1. Ensure n8n is running
2. Configure reverse proxy (nginx/caddy)
3. Set up SSL certificate (Let's Encrypt)
4. Open firewall ports (443 for HTTPS)

---

## Step 8: Check Webhook Path

### Verify the path matches:

**In n8n Webhook node:**
- Path: `new-employee`

**In your form:**
- URL should end with: `/webhook/new-employee`

**Full URL format:**
```
https://[your-n8n-domain]/webhook/[path]
```

**Example:**
```
https://n8n.yourcompany.com/webhook/new-employee
```

---

## Common Error Messages

### "Workflow is not active"
**Fix:** Activate the workflow (toggle switch)

### "Webhook path not found"
**Fix:** Check the path in webhook node matches URL

### "Invalid JSON"
**Fix:** Ensure Content-Type is application/json

### "CORS error"
**Fix:** Add CORS headers in webhook response settings

### "Timeout"
**Fix:** Check if n8n instance is accessible

---

## Debugging Tips

### 1. Enable Webhook Response

In the Webhook node:
- Set "Response Mode" to "When Last Node Finishes"
- This returns workflow output to the form
- Helps debug what's happening

### 2. Add a Simple Test Node

After the webhook, add a **Set** node:
```javascript
{
  "received": "{{ $json }}",
  "timestamp": "{{ $now }}"
}
```

This confirms data is reaching the workflow.

### 3. Check Browser Console

When submitting the form:
1. Open browser DevTools (F12)
2. Go to Network tab
3. Submit form
4. Look for the POST request
5. Check:
   - Status code (should be 200)
   - Request payload
   - Response

### 4. Check n8n Logs

**For self-hosted:**
```bash
docker logs n8n
# or
pm2 logs n8n
```

Look for webhook-related errors.

---

## Still Not Working?

### Checklist:
1. ✅ Workflow is ACTIVE
2. ✅ Using PRODUCTION webhook URL (not test URL)
3. ✅ Sending JSON with correct Content-Type
4. ✅ n8n instance is accessible
5. ✅ Webhook path matches
6. ✅ No errors in n8n executions

### Get Help:

**Check n8n Community:**
- [n8n Community Forum](https://community.n8n.io)
- Search for "webhook not triggering"

**Common Solutions:**
- Restart n8n instance
- Re-save and re-activate workflow
- Clear browser cache
- Try from different network (to rule out firewall)

---

## Working Example

### Complete Form Submission Code:

```javascript
async function submitOnboarding(formData) {
  try {
    const response = await fetch('https://your-n8n.app/webhook/new-employee', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId: formData.userId,
        name: formData.name,
        email: formData.email,
        role: formData.role,
        department: formData.department,
        position: formData.position,
        hireDate: formData.hireDate,
        dateOfBirth: formData.dateOfBirth,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
        emergencyContact: formData.emergencyContact,
        emergencyPhone: formData.emergencyPhone,
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log('Success:', result);
    return result;
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
}
```

---

## Quick Test Script

Save this as `test-webhook.js`:

```javascript
const webhookUrl = 'https://your-n8n.app/webhook/new-employee';

const testData = {
  userId: 'test_' + Date.now(),
  name: 'Test Employee',
  email: 'test@example.com',
  role: 'STAFF',
  department: 'Test',
  position: 'Tester',
  hireDate: '2025-10-15',
  dateOfBirth: '1990-01-01',
  phone: '555-0000',
  address: '123 Test St',
  city: 'Testville',
  state: 'TS',
  zip: '12345',
  emergencyContact: 'Test Contact',
  emergencyPhone: '555-0001'
};

fetch(webhookUrl, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(testData)
})
.then(res => res.json())
.then(data => console.log('Success:', data))
.catch(err => console.error('Error:', err));
```

Run in browser console or with Node.js.

---

**Need more help?** Check the n8n documentation: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/
