# Credential Expiry Monitor

**Workflow**: `credential-expiry-monitor.json`
**Schedule**: Daily at 8:00 AM

## Purpose

Scans all healthcare credentials (medical licenses, board certifications, DEA registrations, etc.) for upcoming expirations and sends email alerts to affected staff and their managers.

## Severity Levels

| Severity | Threshold | Action |
|----------|-----------|--------|
| CRITICAL | <= 30 days | Red alert, immediate renewal required |
| WARNING  | <= 60 days | Amber alert, begin renewal process |
| INFO     | <= 90 days | Blue alert, plan for renewal |

## Node Flow

1. **Schedule Trigger** - Runs daily at 8:00 AM
2. **Query Expiring Credentials** - Fetches credentials expiring within 90 days from `healthcare_credentials`
3. **Has Expiring Credentials?** - IF check, exits early if none found
4. **Categorize by Severity** - Assigns critical/warning/info based on days remaining
5. **Query User Profiles** - Fetches user and manager emails from `profiles`
6. **Generate Alert Emails** - Groups credentials by user, generates HTML email per user
7. **Send Alert Email** - Sends via Gmail to staff (TO), manager (CC)
8. **Log to Audit** - Records alert in `audit_logs` table

## Prerequisites

- Supabase credentials (service_role key)
- Gmail OAuth2 credentials
- `healthcare_credentials` table populated with credential data
- `profiles` table with user emails and manager relationships

## Email Content

Each email includes:
- Color-coded severity badges
- Credential details table (name, type, issuer, expiry date, days remaining)
- Renewal instructions with dashboard link
- CC to manager or compliance admin

## Testing

1. Import workflow into n8n
2. Click "Execute Workflow" to run manually
3. Verify credentials query returns data
4. Check email delivery and formatting
5. Confirm audit_logs entry created
