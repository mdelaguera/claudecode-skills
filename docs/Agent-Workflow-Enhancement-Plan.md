# AnnMar Platform: Agent & Workflow Enhancement Plan

> **Generated:** 2026-02-07 | **Phases:** 5 | **Scope:** n8n workflow adaptation, self-orchestrating agents, persona simulation, cross-project reusable skills

---

## Phase 0: Current State Summary

### What Exists

| Layer | Status | Details |
|-------|--------|---------|
| **Phase 1 CRUD** | COMPLETE | Candidates, employers, jobs, applications + public job board + magic link auth |
| **10 n8n Workflows** | COMPLETE | placement, employer, pipeline, resume-intake, sheets-sync, guarantee-monitor, weekly-report, employer-followup, reengagement, sheets-import |
| **Webhook Integration** | ACTIVE | 2 triggers: `employer.created` (POST /api/employers), `application.status_changed` (PUT /api/applications/[id]) |
| **Gemini AI** | IN n8n ONLY | `annmar-resume-intake.json` calls Gemini 1.5 Flash for resume parsing + screening score (0-100). `@google/generative-ai` installed in Next.js but **unused** |
| **MedHub Templates** | 7 WORKFLOWS | Employee onboarding, credential expiry monitor, compliance gap report, preboarding drip, task escalation, document completion tracker, manager weekly digest |
| **Archive Pro Templates** | 15+ WORKFLOWS | newspaper-processing-poc, v1.1 GDrive trigger (parallel), v1.1 enrichments (Gemini), v2-v6 progressive AI pipeline evolution |
| **Agent SDK** | INSTALLED | `@anthropic-ai/claude-agent-sdk@0.1.77`, `@modelcontextprotocol/sdk@1.26.0` |
| **Claude Commands** | 1 EXISTS | `.claude/commands/n8n-workflow.md` |

### Template Catalog (Source Material for Adaptation)

**MedHub Templates** (in `workflows/medhub-templates/`):

| Template | Type | Key Pattern | Recruitment Adaptation |
|----------|------|------------|----------------------|
| `credential-expiry-monitor.json` | Schedule (daily 8am) | Supabase query with date filter + severity categorization (critical/warning/info) + per-user email grouping + audit log | **GCP/Certification Expiry Monitor** for candidates |
| `compliance-gap-report.json` | Schedule (Mon 7am) | Parallel Supabase queries + org-wide scoring + department breakdown + HTML report | **Pipeline Health Report** with stage conversion metrics |
| `preboarding-drip.json` | Webhook | Multi-step email drip with Wait nodes (Day 0/2/5) + document status check + conditional follow-up | **Candidate Onboarding Drip** after placement |
| `onboarding-task-escalation.json` | Schedule (daily 9am) | Overdue detection + dual output (reminder vs escalation) + manager routing | **Application SLA Escalation** for stale pipeline items |
| `document-completion-tracker.json` | Webhook | Document-by-document progress tracking + complete/partial branching + HR notification | **Resume Document Tracker** for candidate file collection |
| `manager-weekly-digest.json` | Schedule (Fri 4pm) | 4 parallel Supabase queries + per-manager personalized digest | **Admin Weekly Digest** with personalized pipeline view |
| `medhub.json` (master) | Webhook | Employee create + template tasks + aggregate + HTML email | Already adapted as `annmar-employer.json` |

**Archive Pro Templates** (in sibling project):

| Template | Key Pattern | Recruitment Adaptation |
|----------|------------|----------------------|
| `newspaper-processing-poc.json` | Contract versioning + callback to Supabase + error response | **Resume Processing Pipeline** with structured callback |
| `v1.1 GDrive Trigger` | File trigger + image conversion + Supabase storage upload | **Resume Auto-Ingest** from shared drive |
| `v1.1 Enrichments` | Gemini prompt engineering + batch article enrichment | **Candidate Profile Enrichment** with AI analysis |

---

## Phase 1: n8n Workflow Enhancement & Adaptation

**Goal:** Adapt MedHub/Archive Pro patterns to create 6 new AnnMar workflows and strengthen 3 existing ones.

### 1A. New Workflows to Create

#### 1. `annmar-certification-monitor.json`
**Copy pattern from:** `medhub-templates/credential-expiry-monitor/credential-expiry-monitor.json`
**Adaptation:**
- Replace `credentials` table with `annmar_recr_candidate_profiles`
- Query candidates where `gcp_certified = true` AND `ownership_expires_at` approaching
- Severity: `certifications[]` expiry tracking (GCP renewal reminders)
- Also monitor: `ownership_expires_at` (12-month ownership), `guarantee_end_date` from placements
- Email: candidate + AnnMar admin (CC)
- Audit: log to `annmar_recr_activity_log`

**Verification:** Import to n8n, test with mock candidate data, verify email sends.

#### 2. `annmar-pipeline-sla.json`
**Copy pattern from:** `medhub-templates/onboarding-escalation/onboarding-task-escalation.json`
**Adaptation:**
- Replace `onboarding_tasks` with `annmar_recr_applications`
- Query applications where `status NOT IN ('placed', 'rejected', 'withdrawn')` AND `updated_at < NOW() - interval`
- SLA thresholds: applied (3 days to screen), screening (5 days to shortlist), submitted (7 days for employer feedback)
- Two outputs: gentle reminder (admin) vs escalation (senior admin)
- Include: candidate name, job title, employer name, days stale

**Verification:** Create test applications with old timestamps, verify routing.

#### 3. `annmar-candidate-drip.json`
**Copy pattern from:** `medhub-templates/preboarding-drip/preboarding-drip.json`
**Adaptation:**
- Trigger: webhook from `application.status_changed` to `placed`
- Day 0: Congratulations email to candidate (start date, what to expect)
- Day 7: Check-in email (settling in? any issues?)
- Day 30: First check-in reminder to AnnMar admin (from `thirty_day_checkin_date`)
- Day 90: Guarantee period end notification
- Wait nodes between each step

**Verification:** Trigger with test placement, verify email sequence timing.

#### 4. `annmar-admin-digest.json`
**Copy pattern from:** `medhub-templates/manager-weekly-digest/manager-weekly-digest.json`
**Adaptation:**
- 4 parallel queries: applications (this week), new candidates, placements, open jobs
- Metrics: pipeline velocity (avg days per stage), conversion rate, revenue this month
- Per-admin personalized view (show their assigned candidates/applications)
- Schedule: Friday 4pm

**Verification:** Run manually, verify HTML email content matches DB state.

#### 5. `annmar-resume-drive-ingest.json`
**Copy pattern from:** Archive Pro `v1.1 GDrive Trigger`
**Adaptation:**
- Watch a shared Google Drive folder for new resume uploads (PDF/Word)
- Download + upload to Supabase Storage `annmar_recr_resumes` bucket
- Create or match candidate profile by filename/metadata
- Trigger `resume.uploaded` webhook for AI processing
- Log activity

**Verification:** Upload test PDF to Drive folder, verify it reaches Supabase Storage.

#### 6. `annmar-compliance-report.json`
**Copy pattern from:** `medhub-templates/compliance-gap-report/compliance-gap-report.json`
**Adaptation:**
- Weekly pipeline health: applications by stage, stale count, placed count
- Revenue tracking: total fee_amount from placements, enterprise vs standard rate breakdown
- Candidate pool health: available count, average competency_score, GCP certification rate
- Employer engagement: active vs prospect vs churned breakdown
- HTML report emailed to admin team

**Verification:** Compare report numbers against Supabase direct queries.

### 1B. Strengthen Existing Workflows

#### 1. Enhance `annmar-pipeline.json`
- **Add:** Error handling node (catch failed Supabase writes, log to activity_log)
- **Add:** Activity log write on every status change (audit trail)
- **Add:** Sub-workflow call to `annmar-candidate-drip.json` when status = `placed`
- **Copy pattern:** Archive Pro error response pattern (structured error JSON)

#### 2. Enhance `annmar-weekly-report.json`
- **Add:** Revenue trend chart data (compare this week vs last 4 weeks)
- **Add:** Top 5 candidates by competency_score (from AI screening)
- **Add:** Employer engagement metrics (touchpoint freshness)
- **Copy pattern:** compliance-gap-report scoring methodology

#### 3. Enhance `annmar-resume-intake.json`
- **Add:** Contract versioning pattern from Archive Pro (`contract_version: "1.0.0"`)
- **Add:** Callback to Next.js API (like Archive Pro's Supabase Edge Function callback) to update UI in real-time
- **Add:** Retry logic for Gemini API failures (HTTP node retry settings)
- **Add:** Fallback scoring when Gemini is unavailable

### 1C. Anti-Pattern Guards
- NEVER hardcode `annmar_recr_` in workflow Code nodes. Use dynamic env vars or reference upstream data.
- ALWAYS use `ANNMAR_SUPABASE_CRED_ID` placeholder for credential IDs
- ALWAYS include aggregate node before email nodes to prevent duplicate sends
- NEVER modify `fee_amount` column (it's computed by the placement workflow)

### 1D. Verification Checklist
- [ ] All 6 new workflows import cleanly into n8n
- [ ] All credential placeholders use `ANNMAR_*` naming
- [ ] All Supabase table references use `annmar_recr_` prefix
- [ ] All workflows have sticky note documentation
- [ ] Error handling exists on every workflow
- [ ] Audit logging to `annmar_recr_activity_log` on key actions

---

## Phase 2: Self-Orchestrating Agent Architecture

**Goal:** Build a Next.js backend agent system using Claude Agent SDK + MCP that serves as the AI intelligence layer (replacing n8n-only AI).

### 2A. Core Agent Infrastructure

#### Agent Registry (`src/lib/agents/registry.ts`)
Central registry that manages agent lifecycle, persona assignment, and self-improvement loops.

**Components to create:**
```
src/lib/agents/
  registry.ts           # Agent registry + lifecycle management
  types.ts              # Agent interfaces + persona types
  orchestrator.ts       # Multi-agent coordination
  validator.ts          # Self-validation framework
  memory.ts             # Agent memory/learning persistence
```

#### Agent Types

| Agent | Purpose | Trigger |
|-------|---------|---------|
| **ResumeParser** | Parse resumes via Gemini, extract structured data | `resume.uploaded` webhook |
| **ScreeningAgent** | Score candidates against screening questions | After resume parsing |
| **VettingMemoAgent** | Generate 3-sentence consultant notes | Admin triggers for application |
| **MatchingAgent** | Score candidate-job fit | New job created, new candidate profiled |
| **QualityAgent** | Validate outputs of other agents | After every agent output |

### 2B. Self-Validation Framework

Every agent output passes through a validation loop:

```
Agent produces output
  -> QualityAgent reviews (schema, completeness, accuracy)
  -> If invalid: retry with feedback (max 3 attempts)
  -> If valid: persist to Supabase + log confidence score
  -> Learning: store successful patterns in agent memory
```

**Implementation:**
```
src/lib/agents/validator.ts
  - validateResumeParseOutput(data: ParsedResume): ValidationResult
  - validateScreeningScore(score: number, gaps: string[]): ValidationResult
  - validateVettingMemo(memo: string, candidateId: string, jobId: string): ValidationResult
  - validateMatchScore(score: number, factors: MatchFactors): ValidationResult
```

**Validation rules:**
- Resume parse: all required fields present, therapeutic areas from valid enum, years > 0
- Screening score: 0-100 range, gaps reference real competencies, score consistent with gaps
- Vetting memo: exactly 3 sentences, mentions specific operational fit, no hallucinated credentials
- Match score: 0-100, factors align with job requirements

### 2C. Agent Memory & Self-Improvement

**Storage:** `annmar_recr_agent_memory` table (new migration)

```sql
CREATE TABLE annmar_recr_agent_memory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_type TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'success', 'failure', 'correction'
  input_hash TEXT NOT NULL,
  output_snapshot JSONB NOT NULL,
  feedback TEXT,
  confidence DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Learning loop:**
1. Agent processes input -> produces output
2. QualityAgent validates -> records result
3. Admin reviews (for vetting memos) -> correction feedback stored
4. Next similar input: agent retrieves past corrections as context
5. Confidence scores trend upward over time (measurable improvement)

### 2D. MCP Server for Agent Communication

Build a local MCP server that exposes agent capabilities as tools:

```
src/lib/mcp/
  server.ts             # MCP server setup
  tools/
    resume-parse.ts     # Tool: parse_resume
    screen-candidate.ts # Tool: screen_candidate
    generate-memo.ts    # Tool: generate_vetting_memo
    match-candidate.ts  # Tool: match_candidate_to_job
```

This allows n8n workflows to call agents via MCP, and Claude Code to orchestrate agents directly.

### 2E. API Routes for Agent Orchestration

```
src/app/api/agents/
  parse-resume/route.ts     # POST: trigger resume parsing agent
  screen/route.ts           # POST: trigger screening agent
  generate-memo/route.ts    # POST: trigger memo generation
  match/route.ts            # POST: trigger matching agent
  status/[id]/route.ts      # GET: check agent task status
```

### 2F. n8n Integration Points

Update `src/lib/n8n/trigger.ts` to add new events:
- `agent.task_completed` - when any agent finishes work
- `memo.ready_for_review` - when vetting memo needs admin approval
- `match.high_score_found` - when candidate-job match > 80

### 2G. Verification Checklist
- [ ] Agent registry can instantiate all 5 agent types
- [ ] QualityAgent catches malformed resume parse output
- [ ] Vetting memo validator enforces 3-sentence rule
- [ ] Agent memory table created and agents read/write to it
- [ ] API routes return proper error responses
- [ ] n8n workflows can call agent API routes

---

## Phase 3: Persona Simulation & Testing Framework

**Goal:** Create AI-powered personas that simulate real users (candidates, employers, admins) for automated testing and system validation.

### 3A. Persona Definitions

```
src/lib/testing/personas/
  types.ts              # PersonaConfig interface
  candidate-personas.ts # 5+ candidate archetypes
  employer-personas.ts  # 3+ employer archetypes
  admin-personas.ts     # 2 admin archetypes
  generator.ts          # Gemini-powered persona generation
```

#### Candidate Personas

| Persona | Profile | Behavior |
|---------|---------|----------|
| **CRC Veteran** | 8yr exp, GCP, Medidata+Veeva, Oncology, $75K | Applies to matching jobs, uploads real-formatted resume |
| **Junior CRA** | 2yr exp, Phase I only, no GCP, $45K | Applies broadly, triggers screening gaps |
| **Systems Expert** | 5yr exp, all EDC systems, no therapeutic specialty | Tests matching algorithm edge cases |
| **Passive Candidate** | Placed 6 months ago, ownership active | Tests re-engagement workflow, ownership checks |
| **Red Flag** | Banned status, tries to apply | Tests RLS and access control |

#### Employer Personas

| Persona | Profile | Behavior |
|---------|---------|----------|
| **Active CRO Site** | 3+ openings, enterprise rate, active | Creates jobs, reviews memos, gives feedback |
| **New Prospect** | No contract, first inquiry | Tests employer onboarding workflow |
| **Churned Client** | Was active, no activity 60+ days | Tests follow-up CRM workflow |

### 3B. Test Scenario Engine

```
src/lib/testing/
  scenario-runner.ts    # Orchestrates persona actions
  scenarios/
    full-pipeline.ts    # Candidate applies -> screened -> placed
    employer-onboard.ts # New employer -> job posted -> candidates matched
    guarantee-check.ts  # Placement -> 30-day -> 90-day check-ins
    re-engagement.ts    # Stale candidate -> matched -> re-engaged
    bulk-import.ts      # Sheets import -> validation -> profile creation
```

Each scenario:
1. Creates test data using persona definitions
2. Executes API calls simulating user actions
3. Verifies n8n webhooks fire correctly
4. Checks Supabase state after each step
5. Validates email content (via n8n execution logs)
6. Cleans up test data

### 3C. Persona-Powered AI Testing

Use Gemini to generate realistic test data:

```typescript
// Generate a realistic resume for a persona
async function generateTestResume(persona: CandidatePersona): Promise<Buffer> {
  // Gemini generates resume text matching persona profile
  // Convert to PDF for upload testing
}

// Generate realistic employer feedback
async function generateEmployerFeedback(persona: EmployerPersona, memo: VettingMemo): Promise<string> {
  // Gemini generates feedback matching employer personality
}
```

### 3D. Continuous Validation

```
src/lib/testing/
  health-check.ts       # System health verification
  data-integrity.ts     # Cross-table consistency checks
  workflow-validator.ts  # n8n workflow JSON validation
```

**Health checks (run on schedule):**
- All applications have valid candidate_id and job_id
- No orphaned placements (missing application)
- All placed candidates have status = 'placed'
- Guarantee dates are exactly 90 days from start_date
- Fee percentages are 18 or 20 only
- No duplicate candidate emails

### 3E. Verification Checklist
- [ ] All 5 candidate personas generate valid test data
- [ ] Full pipeline scenario completes without errors
- [ ] Health checks pass on production data
- [ ] Test data cleanup removes all test records
- [ ] Workflow validator catches invalid n8n JSON

---

## Phase 4: Cross-Project Reusable Skills & Plugins

**Goal:** Create Claude Code skills, commands, and MCP servers that work across all NuWorld projects while retaining AnnMar-specific configuration.

### 4A. Shared Claude Code Commands

Create reusable commands in a shared location and project-specific overrides:

#### Global Commands (adaptable across projects)

```
.claude/commands/
  n8n-workflow.md          # EXISTS - enhance with new patterns
  n8n-debugger.md          # NEW: workflow debugging patterns
  test-generator.md        # NEW: test generation templates
  validator-framework.md   # NEW: code/schema validation
  agent-patterns.md        # NEW: multi-agent orchestration patterns
  persona-builder.md       # NEW: test persona generation
```

#### `n8n-debugger.md` (NEW)
Contents: Webhook payload inspection, Supabase query logging, Gmail delivery verification, execution replay patterns. Reusable by Archive Pro and MedHub.

#### `test-generator.md` (NEW)
Contents: Vitest component test templates, API route test templates, Supabase integration test patterns, Zod validator test patterns. Parameterized by project (table prefix, entity names).

#### `validator-framework.md` (NEW)
Contents:
- TypeScript: unused imports, type safety, PostgREST alias patterns
- Database: table prefix enforcement, RLS policy checks, FK integrity
- API: endpoint protection, Zod validation, error response format
- n8n: workflow JSON schema, node uniqueness, credential placeholders

#### `agent-patterns.md` (NEW)
Contents:
- Agent registry pattern (register, instantiate, coordinate)
- Self-validation loop (produce -> validate -> retry -> persist)
- Memory/learning persistence (store corrections, improve over time)
- Persona generation (AI-powered test user creation)
- Multi-agent orchestration (pipeline of agents with handoff)

### 4B. Shared NPM Packages (Optional, Future)

If the patterns prove valuable, extract into internal packages:

```
@nuworld/agent-framework     # Agent registry, validator, memory
@nuworld/n8n-utils           # Workflow JSON builder, validator, deployer
@nuworld/persona-testing     # Persona engine, scenario runner, health checks
@nuworld/supabase-patterns   # Table prefix helpers, RLS audit, FK validator
```

### 4C. MCP Servers (Reusable)

#### `mcp-supabase-admin` (shared across projects)
- List tables, run read-only queries, validate schema
- Configurable per-project via env vars (URL, key, prefix)

#### `mcp-n8n-manager` (shared across projects)
- List workflows, validate JSON, check execution status
- Deploy workflows via n8n API

#### `mcp-test-runner` (shared across projects)
- Execute test suites, report results
- Persona-based scenario execution

### 4D. Project-Specific Configuration

Each project overrides shared patterns via:

```
// AnnMar-specific config
export const PROJECT_CONFIG = {
  dbPrefix: 'annmar_recr_',
  entities: ['candidates', 'employers', 'jobs', 'applications', 'placements'],
  roles: ['admin', 'employer', 'candidate'],
  webhookEvents: ['placement.created', 'employer.created', 'application.status_changed', 'resume.uploaded'],
  aiModel: 'gemini-1.5-flash',
}
```

### 4E. Installation Script

Create a setup script that installs shared skills into any project:

```bash
# Install shared Claude commands
cp -r shared-skills/.claude/commands/ .claude/commands/

# Install shared agent framework
npm install @nuworld/agent-framework

# Configure project-specific settings
npx nuworld-init --prefix=annmar_recr_ --project=annmar-recruit
```

### 4F. Verification Checklist
- [ ] All shared commands work in AnnMar project
- [ ] Commands can be copied to Archive Pro and function correctly
- [ ] MCP servers connect to Supabase with project-specific prefix
- [ ] Project config correctly parameterizes shared patterns
- [ ] No AnnMar-specific hardcoding in shared commands

---

## Phase 5: Integration Testing & Verification

**Goal:** Prove all phases work together end-to-end.

### 5A. End-to-End Test Scenarios

#### Scenario 1: Full Candidate Lifecycle
```
1. Persona "CRC Veteran" uploads resume to Google Drive
2. annmar-resume-drive-ingest detects file
3. Resume uploaded to Supabase Storage
4. resume.uploaded webhook fires
5. ResumeParser agent extracts structured data
6. ScreeningAgent scores competency (expect: ~75-85)
7. QualityAgent validates both outputs
8. Agent memory records success
9. Admin creates application for matching job
10. Pipeline status changes trigger n8n workflows
11. VettingMemoAgent generates 3-sentence memo
12. Admin approves memo, application moves to "submitted"
13. Employer persona reviews and gives positive feedback
14. Application moves to "placed"
15. annmar-candidate-drip sends Day 0 congratulations
16. Placement workflow calculates fees (20% of salary)
17. annmar-admin-digest includes this placement on Friday
18. 30-day check-in reminder fires on schedule
```

#### Scenario 2: Workflow Health
```
1. Import all 16 workflows (10 existing + 6 new) into n8n
2. Verify all credential placeholders resolved
3. Run annmar-compliance-report manually
4. Verify numbers match direct Supabase queries
5. Trigger annmar-pipeline-sla with stale test data
6. Verify escalation emails route correctly
```

#### Scenario 3: Agent Self-Improvement
```
1. Feed 10 resumes to ResumeParser agent
2. Manually correct 3 outputs
3. Feed 10 more similar resumes
4. Verify correction patterns applied (compare scores)
5. Check agent_memory table has growing correction dataset
```

### 5B. Automated Verification Commands

```bash
# Verify n8n workflow JSON validity
npm run validate:workflows

# Run agent test suite
npm run test:agents

# Run persona scenarios
npm run test:scenarios

# Health check production data
npm run health:check

# Verify shared skills work
npm run verify:skills
```

### 5C. Anti-Pattern Grep Checks

```bash
# No hardcoded table names (should use TABLE constants)
grep -r "from('annmar_recr_" src/ --include="*.ts" --include="*.tsx"

# No any types without justification
grep -r ": any" src/ --include="*.ts" --include="*.tsx" | grep -v "Record<string, any>"

# No direct Gemini calls outside agent framework
grep -r "generativelanguage.googleapis.com" src/ --include="*.ts"

# All n8n workflows have credential placeholders
grep -l "ANNMAR_" workflows/recruitment-flows/*.json
```

### 5D. Final Verification Checklist
- [ ] All 16 n8n workflows import and activate without errors
- [ ] Agent registry can instantiate all 5 agent types
- [ ] QualityAgent catches at least 3 known bad inputs
- [ ] Full pipeline scenario completes in < 5 minutes
- [ ] Agent memory shows improvement over 10+ iterations
- [ ] All persona scenarios pass
- [ ] Health checks pass on production data
- [ ] Anti-pattern greps return 0 violations
- [ ] Shared commands work in at least 2 projects
- [ ] All new API routes return proper error responses

---

## Implementation Order

| Week | Phase | Deliverables |
|------|-------|-------------|
| 1 | 1A-1B | 6 new n8n workflows + 3 enhanced workflows |
| 2 | 1C + 2A-2B | Workflow validation + agent registry + validator |
| 3 | 2C-2F | Agent memory, MCP server, API routes, n8n integration |
| 4 | 3A-3C | Persona definitions, scenario engine, AI test data |
| 5 | 3D + 4A-4C | Health checks + shared commands + MCP servers |
| 6 | 4D-4F + 5 | Project config, installation, full integration testing |

## Dependencies

```
npm install --save-dev vitest @vitest/ui @playwright/test
npm install --save-dev @types/node
```

**Existing (already installed):**
- `@anthropic-ai/claude-agent-sdk@0.1.77`
- `@modelcontextprotocol/sdk@1.26.0`
- `@google/generative-ai@^0.24.1`

**n8n Requirements:**
- n8n instance with AI Agent node (v1.19.4+)
- Gmail OAuth2 credentials
- Google Sheets OAuth2 credentials
- Google Drive OAuth2 credentials (for resume ingest)
- Supabase API credentials (service_role key)

## Risk Mitigations

| Risk | Mitigation |
|------|-----------|
| Gemini API rate limits | Batch processing, retry with exponential backoff, fallback scoring |
| n8n workflow failures | Error handler nodes on every workflow, audit logging, alert emails |
| Agent hallucination | QualityAgent validation, 3-attempt max, human-in-the-loop for memos |
| Test data contamination | Persona data uses `test_` prefix, cleanup scripts, separate test Supabase project option |
| Cross-project breakage | Shared commands parameterized by project config, not hardcoded |
