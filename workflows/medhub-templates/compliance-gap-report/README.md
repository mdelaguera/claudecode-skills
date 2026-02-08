# Weekly Compliance Gap Report

**Workflow**: `compliance-gap-report.json`
**Schedule**: Every Monday at 7:00 AM

## Purpose

Generates a comprehensive weekly compliance summary showing organization-wide credential status, department breakdowns, and prioritized action items for expired or expiring credentials.

## Report Sections

1. **Organization Compliance Score** - Percentage of active credentials org-wide
2. **Department Breakdown** - Table with staff count, active/expiring/expired counts, and score per department
3. **Top Action Items** - Up to 10 prioritized items (critical = expired, warning = expiring)
4. **Dashboard Link** - Direct link to the analytics dashboard

## Node Flow

1. **Schedule Trigger** - Monday 7:00 AM
2. **Query All Credentials** - Fetches all records from `healthcare_credentials` (parallel)
3. **Query All Profiles** - Fetches user info from `profiles` (parallel)
4. **Calculate Compliance Scores** - Computes per-user and per-department compliance
5. **Generate Report HTML** - Builds formatted email with tables and score banner
6. **Send Report Email** - Gmail to compliance admin
7. **Log Report Generation** - Records in audit_logs

## Prerequisites

- Supabase credentials (service_role key)
- Gmail OAuth2 credentials
- Credential data in `healthcare_credentials`
- User profiles in `profiles` with department assignments

## Testing

1. Ensure test data exists in both tables
2. Run workflow manually
3. Verify compliance scores calculate correctly
4. Check email formatting and department breakdown accuracy
