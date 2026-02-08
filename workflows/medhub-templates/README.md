# MedStaff Connect - n8n Workflows

Automated workflows powering the MedStaff Connect healthcare platform. All workflows use **Supabase** (PostgreSQL) for data and **Gmail** for notifications.

## Workflows

| Workflow | Trigger | Schedule | Status |
|----------|---------|----------|--------|
| [Employee Onboarding](auto-onboard-pkg/) | Webhook | On new hire | Active |
| [Credential Expiry Monitor](credential-expiry-monitor/) | Cron | Daily 8am | Ready |
| [Onboarding Task Escalation](onboarding-escalation/) | Cron | Daily 9am | Ready |
| [Compliance Gap Report](compliance-gap-report/) | Cron | Monday 7am | Ready |
| [Preboarding Drip](preboarding-drip/) | Webhook | On hire (multi-day) | Ready |
| [Document Completion Tracker](document-completion-tracker/) | Webhook | On doc signed | Ready |
| [Weekly Manager Digest](manager-weekly-digest/) | Cron | Friday 4pm | Ready |

## Architecture

```
External Events                    n8n Workflows                    Supabase + Gmail
─────────────────          ─────────────────────────          ─────────────────────
                           ┌─────────────────────┐
New Hire Form ──────────►  │ Employee Onboarding  │ ──────►  Create user + tasks
                           └──────────┬──────────┘           Send welcome email
                                      │
                           ┌──────────▼──────────┐
                           │  Preboarding Drip   │ ──────►  3-email nurture sequence
                           └─────────────────────┘

DocuSign/E-Sign ─────────► ┌─────────────────────┐
                           │  Document Tracker    │ ──────►  Update doc status
                           └─────────────────────┘           Notify HR when complete

                           ┌─────────────────────┐
Daily 8am ─────────────►   │ Credential Monitor   │ ──────►  Alert staff + managers
                           └─────────────────────┘           on expiring licenses

                           ┌─────────────────────┐
Daily 9am ─────────────►   │ Task Escalation      │ ──────►  Remind assignees
                           └─────────────────────┘           Escalate to managers

                           ┌─────────────────────┐
Monday 7am ────────────►   │ Compliance Report    │ ──────►  Org-wide compliance
                           └─────────────────────┘           summary to admins

                           ┌─────────────────────┐
Friday 4pm ────────────►   │ Manager Digest       │ ──────►  Per-manager team
                           └─────────────────────┘           summary email
```

## Prerequisites

### Credentials Required

| Credential | Type | Used By |
|------------|------|---------|
| Supabase | API Key (service_role) | All workflows |
| Gmail | OAuth2 | All workflows |

### Database Tables

All workflows use existing Supabase tables — no schema changes required:
- `users` / `profiles` — Staff and manager data
- `onboarding_tasks` / `onboarding_task_templates` — Task management
- `healthcare_credentials` — Licenses, certifications, registrations
- `preboarding_records` — Document tracking and preboarding status
- `compliance_rules` — Compliance rule definitions
- `audit_logs` — Activity logging

## Setup Instructions

1. **Import workflows** into your n8n instance (File > Import from File)
2. **Configure credentials** — Add Supabase and Gmail credentials in n8n Settings > Credentials
3. **Update webhook URLs** — Copy webhook URLs from n8n and update `src/constants/n8nWebhooks.ts`
4. **Activate workflows** — Toggle each workflow to Active in n8n
5. **Test** — Run each workflow manually or send test webhook payloads

## Webhook Endpoints

| Endpoint | Method | Workflow |
|----------|--------|----------|
| `/webhook/new-employee` | POST | Employee Onboarding |
| `/webhook/preboarding-start` | POST | Preboarding Drip |
| `/webhook/document-completed` | POST | Document Completion Tracker |

## Email Styling

All emails use consistent MedStaff Connect branding:
- **Primary color**: Medical Blue (#005A9C)
- **Success**: Green (#16a34a)
- **Warning**: Amber (#d97706)
- **Critical**: Red (#dc2626)
- **Font**: System font stack (Apple, Segoe UI, Roboto)
