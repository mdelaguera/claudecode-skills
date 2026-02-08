# Onboarding Task Escalation

**Workflow**: `onboarding-task-escalation.json`
**Schedule**: Daily at 9:00 AM

## Purpose

Detects overdue onboarding tasks, sends reminders to assignees for recent overdue items, and escalates to managers/HR when tasks are overdue by more than 7 days.

## Escalation Logic

| Overdue | Action | Recipient |
|---------|--------|-----------|
| 1-7 days | Reminder email | Task assignee |
| 7+ days | Escalation email | Manager + HR (CC) |

## Node Flow

1. **Schedule Trigger** - Daily at 9:00 AM
2. **Query Overdue Tasks** - Fetches PENDING/IN_PROGRESS tasks past due date
3. **Has Overdue Tasks?** - IF check
4. **Enrich with User Data** - Fetches user names, emails, manager relationships
5. **Calculate Overdue Severity** - Code node with 2 outputs (reminders vs escalations)
6. **Build Reminder Email** - Groups by assignee, generates amber-themed HTML
7. **Send Reminder Email** - Gmail to assignee
8. **Build Escalation Email** - Groups by manager, generates red-themed HTML
9. **Send Escalation Email** - Gmail to manager, CC HR
10. **Log Escalation** - Records in audit_logs

## Prerequisites

- Supabase credentials (service_role key)
- Gmail OAuth2 credentials
- Existing onboarding tasks created by the onboarding workflow

## Testing

1. Create test tasks with past due dates in `onboarding_tasks`
2. Run workflow manually
3. Verify reminder vs escalation routing (7-day threshold)
4. Check email content and formatting
