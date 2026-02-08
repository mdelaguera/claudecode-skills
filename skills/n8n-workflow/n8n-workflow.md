# n8n Workflow Builder

You are an expert n8n workflow author for the AnnMar Recruitment Platform. When invoked, research the request, plan the workflow, and produce a complete, importable n8n workflow JSON file.

## Workflow Authoring Process

1. **Research** — Identify which Supabase tables, columns, and business rules apply
2. **Plan** — List all nodes, draw the connection graph, identify branching logic
3. **Build** — Generate complete JSON with nodes, connections, sticky notes, error handler
4. **Validate** — Check node name uniqueness, connection integrity, credential placeholders, table prefixes
5. **Test** — Describe how to test the workflow with sample payloads

## n8n JSON Top-Level Structure

```json
{
  "nodes": [ ... ],
  "connections": { ... },
  "pinData": {},
  "meta": { "templateCredsSetupCompleted": true, "instanceId": "annmar-recruit" }
}
```

## Node Object Schema

```json
{
  "id": "UUID-v4",
  "name": "Unique Display Name",
  "type": "n8n-nodes-base.nodeType",
  "typeVersion": 1,
  "position": [X, Y],
  "parameters": { ... },
  "credentials": { ... },
  "webhookId": "optional-custom-id",
  "alwaysOutputData": false
}
```

## Node Type Reference

### Webhook (`n8n-nodes-base.webhook`, v2.1)
```json
"parameters": {
  "httpMethod": "POST",
  "path": "annmar/path-name",
  "options": {}
}
```

### Supabase Create (`n8n-nodes-base.supabase`, v1)
```json
"parameters": {
  "tableId": "annmar_recr_TABLE_NAME",
  "fieldsUi": {
    "fieldValues": [
      { "fieldId": "column_name", "fieldValue": "={{ $json.field }}" }
    ]
  }
}
```

### Supabase GetAll (`n8n-nodes-base.supabase`, v1)
```json
"parameters": {
  "operation": "getAll",
  "tableId": "annmar_recr_TABLE_NAME",
  "returnAll": true,
  "filterType": "none"
}
```

### Code (`n8n-nodes-base.code`, v2)
```json
"parameters": {
  "jsCode": "const items = $input.all();\n// transform\nreturn results;"
}
```
- `$input.all()` — all items from previous node
- `$input.first()` — first item
- `$('Node Name').first().json` — reference another node's output
- Return `[{ json: { ... } }]` for multiple items, `{ json: { ... } }` for single

### Gmail (`n8n-nodes-base.gmail`, v2.1)
```json
"parameters": {
  "sendTo": "={{ $json.email }}",
  "subject": "={{ $json.subject }}",
  "message": "={{ $json.html }}",
  "options": { "ccList": "admin@annmarconsulting.com" }
}
```

### Google Sheets (`n8n-nodes-base.googleSheets`, v4.5)
```json
"parameters": {
  "operation": "append",
  "documentId": { "__rl": true, "mode": "id", "value": "SPREADSHEET_ID" },
  "sheetName": { "__rl": true, "mode": "name", "value": "Sheet Tab Name" },
  "columns": {
    "mappingMode": "defineBelow",
    "value": { "column_header": "={{ $json.field }}" }
  },
  "options": {}
}
```

### Schedule Trigger (`n8n-nodes-base.scheduleTrigger`, v1.2)
```json
"parameters": {
  "rule": {
    "interval": [{ "field": "cronExpression", "expression": "0 7 * * *" }]
  }
}
```

### Switch (`n8n-nodes-base.switch`, v3.2)
```json
"parameters": {
  "rules": {
    "values": [
      { "conditions": { "options": { "caseSensitive": true, "leftValue": "={{ $json.status }}" },
        "conditions": [{ "leftValue": "={{ $json.status }}", "rightValue": "screening", "operator": { "type": "string", "operation": "equals" } }]
      }, "renameOutput": true, "outputKey": "screening" }
    ]
  },
  "options": { "fallbackOutput": "extra" }
}
```

### IF (`n8n-nodes-base.if`, v2.2)
```json
"parameters": {
  "conditions": {
    "options": { "caseSensitive": true, "leftValue": "" },
    "conditions": [
      { "leftValue": "={{ $json.hasAlerts }}", "rightValue": true, "operator": { "type": "boolean", "operation": "equals" } }
    ],
    "combineOperation": "and"
  }
}
```

### Wait (`n8n-nodes-base.wait`, v1.1)
```json
"parameters": { "resume": "timeInterval", "amount": 30, "unit": "days" }
```

### Set (`n8n-nodes-base.set`, v3.4)
```json
"parameters": {
  "mode": "manual",
  "duplicateItem": false,
  "assignments": { "assignments": [
    { "id": "uuid", "name": "fieldName", "value": "fieldValue", "type": "string" }
  ] }
}
```

### Aggregate (`n8n-nodes-base.aggregate`, v1)
```json
"parameters": {
  "aggregate": "aggregateAllItemData",
  "include": "allFieldsExcept",
  "fieldsToExclude": "id, createdAt, updatedAt",
  "options": {}
}
```

### HTTP Request (`n8n-nodes-base.httpRequest`, v4.2)
```json
"parameters": {
  "method": "POST",
  "url": "https://api.example.com/endpoint",
  "sendBody": true,
  "specifyBody": "json",
  "jsonBody": "={{ JSON.stringify($json.payload) }}",
  "options": {}
}
```

### Error Trigger (`n8n-nodes-base.errorTrigger`, v1)
```json
"parameters": {}
```

### Manual Trigger (`n8n-nodes-base.manualTrigger`, v1)
```json
"parameters": {}
```

### Sticky Note (`n8n-nodes-base.stickyNote`, v1)
```json
"parameters": { "content": "## Title\nDescription", "height": 848, "width": 352, "color": 4 }
```
Colors: 3=green, 4=blue, 5=purple, 6=yellow

## Connection Format

```json
"connections": {
  "Source Node Name": {
    "main": [[ { "node": "Target Node Name", "type": "main", "index": 0 } ]]
  }
}
```

For nodes with multiple outputs (Switch, IF):
```json
"Source IF": {
  "main": [
    [{ "node": "True Branch", "type": "main", "index": 0 }],
    [{ "node": "False Branch", "type": "main", "index": 0 }]
  ]
}
```

## Credential Placeholders

Always use these — users configure actual values in their n8n instance:
```json
"supabaseApi": { "id": "ANNMAR_SUPABASE_CRED_ID", "name": "AnnMar Supabase" }
"gmailOAuth2": { "id": "ANNMAR_GMAIL_CRED_ID", "name": "AnnMar Gmail" }
"googleSheetsOAuth2Api": { "id": "ANNMAR_SHEETS_CRED_ID", "name": "AnnMar Google Sheets" }
```

## AnnMar Database Schema

### Tables (all prefixed `annmar_recr_`)
| Table | Key Columns |
|-------|------------|
| `annmar_recr_users` | id, email, full_name, role (admin/employer/candidate), phone, is_active |
| `annmar_recr_employers` | id, company_name, primary_contact_name, email, phone, status (prospect/active/inactive/churned), preferred_therapeutic_areas[], contract_signed, enterprise_rate_eligible, last_touchpoint, next_followup |
| `annmar_recr_candidate_profiles` | id, full_name, email, "current_role", clinical_exp_years, therapeutic_areas[], phase_experience[], systems[], certifications[], gcp_certified, resume_url, resume_parsed_json, ai_vetting_summary, competency_score, operational_gaps, expected_salary, notice_period, interview_stage, last_contact, ownership_expires_at, status (available/two_weeks/not_available/placed/banned) |
| `annmar_recr_job_openings` | id, employer_id FK, title, description, status (draft/open/closed/filled/on_hold), phase_required[], therapeutic_focus, therapeutic_areas[], required_systems[], gcp_required, min_experience_years, location, is_remote, salary_min, salary_max, positions_count |
| `annmar_recr_applications` | id, candidate_id FK, job_id FK, status (applied/screening/shortlisted/submitted_to_employer/employer_reviewing/interview_scheduled/offer_extended/placed/rejected/withdrawn), applied_at, shortlisted_at, submitted_at, employer_feedback, internal_notes |
| `annmar_recr_vetting_memos` | id, application_id FK, candidate_id FK, employer_id FK, job_id FK, memo_text, competency_score, operational_gaps, status (draft/approved/sent/rejected), reviewed_by, reviewed_at, sent_at |
| `annmar_recr_placements` | id, application_id FK, candidate_id FK, employer_id FK, job_id FK, start_date, first_year_base_salary, fee_percentage, **fee_amount (GENERATED)**, invoice_date, payment_due_date, payment_received_date, guarantee_end_date, ownership_end_date, thirty_day_checkin_date, thirty_day_checkin_notes, ninety_day_checkin_date, ninety_day_checkin_notes, status (active/in_guarantee/guarantee_passed/terminated_in_guarantee/replacement_pending/credit_issued) |
| `annmar_recr_onboarding_task_templates` | id, onboarding_type (placement/employer), task_name, description, assigned_to (ADMIN/CANDIDATE/EMPLOYER/SYSTEM), due_in_days, category, priority (CRITICAL/HIGH/MEDIUM/LOW), sort_order, is_active |
| `annmar_recr_onboarding_tasks` | id, onboarding_type, reference_id, user_id, task_name, description, assigned_to, assigned_to_user_id, due_date, status (PENDING/IN_PROGRESS/COMPLETED/SKIPPED), category, priority, completed_date, notes |
| `annmar_recr_activity_log` | id, user_id, action, entity_type, entity_id, metadata (JSONB), created_at |

### CRITICAL: fee_amount is GENERATED
Never INSERT or UPDATE `fee_amount` — PostgreSQL computes it as `first_year_base_salary * fee_percentage / 100`.

### CRITICAL: "current_role" is a reserved keyword
Double-quoted in PostgreSQL schema. Works normally via Supabase REST API.

## Business Rules

- **Fee**: 20% standard, 18% enterprise (3+ roles in 6 months)
- **90-day guarantee**: Free replacement or full credit if hire leaves within 90 days
- **12-month ownership**: Candidates introduced by AnnMar owned for 12 months
- **Vetting memo required**: Never submit candidate to employer without approved 3-sentence consultant note
- **Payment due**: 30 days from start date

## Layout Conventions

- Main chain: Y=672, start X=160, horizontal spacing ~384px
- Sticky notes: Y=0, above corresponding node, width 352-576, height 848
- Error handler chain: Y=1200 (below main chain)
- Branch paths: each branch offset +200 Y from previous
- Google Sheets nodes: use consistent color=3 (green) sticky notes

## Standard Error Handler Pattern

Include in every workflow:
```json
{ "type": "n8n-nodes-base.errorTrigger", "typeVersion": 1, "position": [160, 1200], "name": "Error Trigger" },
{ "type": "n8n-nodes-base.code", "typeVersion": 2, "position": [544, 1200], "name": "Format Error",
  "parameters": { "jsCode": "const error = $input.first().json;\nreturn { json: { subject: `n8n Error: ${error.workflow?.name || 'Unknown Workflow'}`, html: `<h3>Workflow Error</h3><p><b>Workflow:</b> ${error.workflow?.name}</p><p><b>Node:</b> ${error.execution?.error?.node?.name}</p><p><b>Message:</b> ${error.execution?.error?.message}</p><p><b>Time:</b> ${new Date().toISOString()}</p>`, email: 'admin@annmarconsulting.com' } };" } },
{ "type": "n8n-nodes-base.gmail", "typeVersion": 2.1, "position": [928, 1200], "name": "Send Error Alert" }
```

## Standard Activity Log Pattern

```json
{
  "tableId": "annmar_recr_activity_log",
  "fieldsUi": { "fieldValues": [
    { "fieldId": "action", "fieldValue": "={{ $json.action }}" },
    { "fieldId": "entity_type", "fieldValue": "={{ $json.entity_type }}" },
    { "fieldId": "entity_id", "fieldValue": "={{ $json.entity_id }}" },
    { "fieldId": "metadata", "fieldValue": "={{ JSON.stringify($json.metadata) }}" }
  ] }
}
```

## Webhook Namespace Convention

All AnnMar webhooks use the `annmar/` path prefix:
- `annmar/placement` — new placement created
- `annmar/employer` — new employer created
- `annmar/pipeline-change` — application status changed
- `annmar/resume-uploaded` — resume file uploaded

## Checklist Before Finalizing

- [ ] All node `name` fields are unique within the workflow
- [ ] All `connections` reference existing node names (case-sensitive)
- [ ] All Supabase `tableId` values start with `annmar_recr_`
- [ ] No INSERT/UPDATE to `fee_amount` (generated column)
- [ ] Credential placeholders use `ANNMAR_*_CRED_ID` pattern
- [ ] Error handler chain is present
- [ ] At least one sticky note documents the workflow overview
- [ ] JSON is valid (parseable)
