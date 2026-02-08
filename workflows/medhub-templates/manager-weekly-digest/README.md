# Weekly Manager Digest

**Workflow**: `manager-weekly-digest.json`
**Schedule**: Every Friday at 4:00 PM

## Purpose

Sends each manager a personalized weekly email digest summarizing their team's onboarding progress, overdue tasks, credential alerts, and compliance score.

## Email Sections

1. **Metrics Banner** - Team size, overdue tasks count, compliance score
2. **New Hires Onboarding** - Progress bars showing each new hire's completion %
3. **Overdue Tasks** - List of overdue tasks with assignee and due date
4. **Credential Alerts** - Expiring/expired credentials for team members
5. **Dashboard Link** - Direct link to manager dashboard

## Node Flow

1. **Schedule Trigger** - Friday 4:00 PM
2. **4 Parallel Supabase Queries**:
   - Query All Managers (profiles with manager/admin role)
   - Query All Staff (all profiles)
   - Query All Tasks (onboarding_tasks)
   - Query All Credentials (healthcare_credentials)
3. **Build Manager Digests** - Code node that groups data per manager, calculates metrics, generates HTML
4. **Send Digest Email** - Gmail to each manager

## Prerequisites

- Supabase credentials (service_role key)
- Gmail OAuth2 credentials
- Manager-staff relationships defined via `manager_id` in profiles

## Testing

1. Ensure at least one manager exists with team members assigned
2. Run workflow manually
3. Verify each manager receives their own personalized digest
4. Check metrics accuracy against database state
