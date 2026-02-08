# Claude Code Skills & Agents

Reusable Claude Code skills, AI agent framework, n8n workflow templates, and domain utilities built for the NuWorld project ecosystem.

## Repository Structure

```
claudecode-skills/
├── agents/              # Self-orchestrating AI agent framework
│   ├── types.ts         # Agent interfaces & typed I/O definitions
│   ├── registry.ts      # Agent lifecycle, execution loop, validation
│   ├── validator.ts     # Domain-specific output validation per agent
│   ├── memory.ts        # Self-improvement via correction storage
│   ├── index.ts         # Auto-registration & re-exports
│   ├── resume-parser.ts # Gemini-powered resume extraction
│   ├── screening-agent.ts  # 4-dimension candidate scoring (0-100)
│   ├── vetting-memo-agent.ts # 3-sentence consultant memo generation
│   └── matching-agent.ts    # 7-factor candidate-job fit scoring
├── ai/
│   └── gemini.ts        # Google Gemini client (retry, fallback, JSON parsing)
├── skills/
│   └── n8n-workflow/
│       └── n8n-workflow.md  # Claude Code slash command for building n8n workflows
├── n8n/
│   ├── trigger.ts       # Type-safe webhook trigger (fire-and-forget)
│   └── events.ts        # Payload builder functions per event type
├── workflows/
│   ├── recruitment-flows/   # 16 production n8n workflows
│   └── medhub-templates/    # 7 reusable template workflows
├── validators/          # Zod v4 schemas per entity
├── constants/           # Domain constants (therapeutic areas, systems, certs)
├── supabase/
│   ├── tables.ts        # Centralized table name constants (prefix pattern)
│   └── admin.ts         # Service role client factory
├── testing/
│   └── seed-data.ts     # 28 realistic dummy records with cleanup tag
├── migrations/
│   └── 004_agent_memory.sql  # Agent memory table + RLS policies
└── docs/
    └── Agent-Workflow-Enhancement-Plan.md  # 5-phase implementation plan
```

## Agent Framework

The agent system provides a self-orchestrating AI layer powered by Google Gemini:

### Agents

| Agent | Purpose | Model | Validation |
|-------|---------|-------|------------|
| **ResumeParser** | Extract structured data from resume text | Gemini 1.5 Flash | Field presence, enum mapping, array types |
| **ScreeningAgent** | Score candidates on 4-dimension rubric (0-100) | Gemini 1.5 Flash | Score ranges, dimension sums, stage recommendation |
| **VettingMemoAgent** | Generate 3-sentence consultant memos | Gemini 1.5 Flash | Sentence count, field presence, no hallucination |
| **MatchingAgent** | Score candidate-job fit (7 weighted factors) | Deterministic + Flash | Factor ranges, score sums, summary presence |

### Self-Validation Loop

```
Agent produces output
  → Validator checks (schema, completeness, domain rules)
  → Invalid? Retry with feedback (max 3 attempts)
  → Valid? Persist to agent_memory + return result
  → Learning: corrections stored for future context
```

### Usage

```typescript
import { initializeAgents, executeAgent } from './agents'
import type { ScreeningInput, ScreeningResult } from './agents'

initializeAgents()

const task = await executeAgent<ScreeningInput, ScreeningResult>('screening', {
  candidateProfile: { /* ... */ },
  jobRequirements: { /* ... */ },
})

if (task.status === 'completed') {
  console.log(task.output.competency_score) // 0-100
  console.log(task.output.dimension_scores)
  console.log(task.output.ai_vetting_summary)
}
```

## Gemini AI Client

Wrapper around `@google/generative-ai` with:

- Automatic retry (configurable, default 3 attempts)
- Model fallback (Flash → Pro on failure)
- JSON extraction from fenced code blocks
- Token usage tracking

```typescript
import { generateJSON } from './ai/gemini'

const { data, raw } = await generateJSON<MyType>(prompt, {
  model: 'flash',        // 'flash' | 'pro'
  temperature: 0.3,
  fallbackToPro: true,
})
```

## n8n Workflows

### Recruitment Flows (16 workflows)

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `annmar-placement.json` | Webhook | Placement onboarding: fee calc, tasks, emails |
| `annmar-employer.json` | Webhook | Employer onboarding: dedup, tasks, welcome email |
| `annmar-pipeline.json` | Webhook | Application status change automation (10 stages) |
| `annmar-resume-intake.json` | Webhook | AI resume parsing, screening, profile upsert |
| `annmar-sheets-sync.json` | Schedule (15 min) | Sync all entities to Google Sheets |
| `annmar-guarantee-monitor.json` | Schedule (daily) | Monitor guarantee/ownership expiry |
| `annmar-weekly-report.json` | Schedule (Mon 8 AM) | Pipeline stats, revenue, HTML report |
| `annmar-employer-followup.json` | Schedule (daily) | CRM follow-ups for prospects/inactive |
| `annmar-reengagement.json` | Schedule (weekly) | Re-engage stale candidates |
| `annmar-sheets-import.json` | Manual | Bulk import from Google Sheets |
| `annmar-pipeline-sla.json` | Schedule (daily) | 24/48/72hr stage breach detection |
| `annmar-candidate-drip.json` | Webhook | 3-email nurture sequence for placements |
| `annmar-admin-digest.json` | Schedule (daily) | Morning summary email to admin |
| `annmar-resume-drive-ingest.json` | Google Drive trigger | Auto-ingest resumes from shared folder |
| `annmar-compliance-report.json` | Schedule (monthly) | GCP/regulatory audit report |
| `annmar-certification-monitor.json` | Schedule (daily) | Credential expiry alerts |

### MedHub Templates (7 reusable templates)

Generic n8n workflow templates adaptable to any Supabase + n8n project:

- Employee onboarding automation
- Credential expiry monitoring
- Compliance gap reporting
- Preboarding drip campaigns
- Task escalation
- Document completion tracking
- Manager weekly digest

## Skills (Claude Code Commands)

### `/n8n-workflow`

Expert n8n workflow builder with full node type reference, connection format, credential placeholders, layout conventions, and validation checklist. Produces complete, importable workflow JSON files.

## Domain Constants

Clinical research recruitment vocabulary:
- **Therapeutic areas**: Oncology, Cardiology, Neurology, etc. (19 areas)
- **Clinical phases**: I, II, III, IV
- **EDC/CTMS systems**: Medidata Rave, Veeva Vault, Oracle Inform, etc. (11 systems)
- **Certifications**: GCP, CCRC, CCRA, ACRP-CP, SOCRA CCRP, RAC, CQA

## Testing Utilities

`seed-data.ts` provides 28 realistic clinical research dummy records:
- 5 employers (CROs and research sites)
- 8 candidates (varying experience 1-15 years, scores 45-97)
- 6 job openings (across therapeutic areas)
- 8 applications (all pipeline stages)
- 1 active placement with fee tracking

All records tagged with `[TEST_SEED]` for easy cleanup.

## Environment Variables

```bash
GEMINI_API_KEY=your-gemini-api-key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
N8N_WEBHOOK_NEW_PLACEMENT=https://your-n8n.com/webhook/annmar/placement
N8N_WEBHOOK_NEW_EMPLOYER=https://your-n8n.com/webhook/annmar/employer
N8N_WEBHOOK_PIPELINE_CHANGE=https://your-n8n.com/webhook/annmar/pipeline-change
N8N_WEBHOOK_RESUME_UPLOADED=https://your-n8n.com/webhook/annmar/resume-uploaded
```

## License

Proprietary — NuWorld Projects
