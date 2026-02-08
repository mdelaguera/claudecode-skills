# Document Completion Tracker

**Workflow**: `document-completion-tracker.json`
**Trigger**: Webhook POST `/document-completed`

## Purpose

Tracks individual preboarding document completions (from DocuSign, e-signature, or manual verification), updates the preboarding record, and notifies HR when all required documents are verified.

## Webhook Payload

```json
POST /webhook/document-completed
{
  "employee_id": "uuid",
  "document_type": "i9 | w4 | directDeposit | emergencyContact | backgroundCheck",
  "status": "verified",
  "signed_at": "2026-02-06T10:30:00Z"
}
```

## Required Documents

| Document | Description |
|----------|-------------|
| i9 | Form I-9 (Employment Eligibility Verification) |
| w4 | Form W-4 (Federal Tax Withholding) |
| directDeposit | Direct Deposit Authorization |
| emergencyContact | Emergency Contact Information |
| backgroundCheck | Background Check Clearance |

## Node Flow

1. **Document Completed Webhook** - POST /document-completed
2. **Query Preboarding Record** - Fetches current record from `preboarding_records`
3. **Check Completion** - Updates doc status, checks if all 5 required docs are verified
4. **All Documents Complete?** - IF routing
   - **TRUE path**: Update status to `docs_complete` → Query employee profile → Build HR notification → Send email to HR
   - **FALSE path**: Update partial progress → Log to audit_logs

## HR Notification

When all documents are complete, HR receives an email with:
- 100% completion badge
- Employee details (name, email, department, title, start date)
- List of verified documents
- Next steps checklist (IT provisioning, orientation, buddy assignment)

## Integration

This workflow should be called by:
- DocuSign webhook events (envelope.completed)
- The existing `webhook-integrations` Edge Function for `esignature` events
- Manual verification triggers from the admin dashboard

## Testing

1. Send a test POST with a single document completion
2. Verify `preboarding_records.documents` is updated
3. Send completions for all 5 documents
4. Verify HR notification email is sent on the final document
