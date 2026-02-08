# New Hire Preboarding Drip

**Workflow**: `preboarding-drip.json`
**Trigger**: Webhook POST `/preboarding-start`

## Purpose

Multi-step email sequence that nurtures new hires through the preboarding period. Sends welcome info, document collection requests, and either a reminder or Day 1 confirmation based on document completion status.

## Email Sequence

| Day | Email | Content |
|-----|-------|---------|
| 0 | Welcome | Portal access, magic link login, what to expect |
| 2 | Document Request | I-9, W-4, direct deposit, emergency contact checklist |
| 5 | Follow-up | Reminder (if docs incomplete) OR Day 1 confirmation (if complete) |

## Webhook Payload

```json
POST /webhook/preboarding-start
{
  "employeeId": "uuid",
  "name": "Jane Smith",
  "email": "jane@example.com",
  "position": "Registered Nurse",
  "department": "Emergency",
  "startDate": "2026-03-01"
}
```

## Node Flow

1. **Preboarding Webhook** - POST /preboarding-start
2. **Store Preboarding Record** - Creates record in `preboarding_records`
3. **Build Welcome Email** - Generates welcome HTML with login instructions
4. **Send Welcome Email** - Gmail delivery
5. **Wait 2 Days** - n8n Wait node
6. **Build Document Request Email** - Generates document checklist email
7. **Send Document Request** - Gmail delivery
8. **Wait 3 Days** - n8n Wait node
9. **Check Document Status** - Queries `preboarding_records` for current doc status
10. **Check Completion & Build Email** - If all docs verified: Day 1 email. If incomplete: reminder email
11. **Send Follow-up Email** - Gmail delivery

## Prerequisites

- Supabase credentials (service_role key)
- Gmail OAuth2 credentials
- `preboarding_records` table in database
- n8n configured for Wait node support (executions must persist)

## Integration

This workflow is designed to be triggered after the existing onboarding workflow completes. Call the webhook from `workflowAutomationService.ts` or chain it from the onboarding workflow's final node.

## Testing

1. Send a test POST to the webhook URL with sample payload
2. Verify welcome email arrives immediately
3. Wait for (or manually advance) the 2-day timer
4. Verify document request email
5. Test both paths: complete docs vs incomplete docs
