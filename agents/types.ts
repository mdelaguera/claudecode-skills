/**
 * Type definitions for the AnnMar agent system.
 * All agents implement BaseAgent and produce typed outputs
 * validated by the QualityAgent.
 */

// ─── Agent Identity ───────────────────────────────────────────

export type AgentType =
  | 'resume-parser'
  | 'screening'
  | 'vetting-memo'
  | 'matching'
  | 'quality'

export interface AgentMeta {
  type: AgentType
  version: string
  description: string
}

// ─── Agent Lifecycle ──────────────────────────────────────────

export type AgentTaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'retrying'

export interface AgentTask<TInput = unknown, TOutput = unknown> {
  id: string
  agentType: AgentType
  status: AgentTaskStatus
  input: TInput
  output?: TOutput
  error?: string
  attempts: number
  maxAttempts: number
  confidence?: number
  startedAt: string
  completedAt?: string
}

// ─── Base Agent Interface ─────────────────────────────────────

export interface BaseAgent<TInput, TOutput> {
  meta: AgentMeta
  execute(input: TInput): Promise<AgentResult<TOutput>>
}

export interface AgentResult<T> {
  success: boolean
  data?: T
  error?: string
  confidence: number // 0-1 scale
  model?: string
  tokenUsage?: { prompt: number; completion: number }
}

// ─── Resume Parser Types ──────────────────────────────────────

export interface ResumeParserInput {
  resumeText: string
  candidateId?: string
  fileName?: string
}

export interface ParsedResume {
  full_name: string
  email: string | null
  phone: string | null
  current_role: string | null
  clinical_exp_years: number
  therapeutic_areas: string[]
  phase_experience: string[]
  systems: string[]
  certifications: string[]
  gcp_certified: boolean
  location: string | null
  expected_salary: number | null
  notice_period: string | null
  education: string[]
  work_history: WorkEntry[]
  raw_skills: string[]
}

export interface WorkEntry {
  title: string
  company: string
  startDate: string | null
  endDate: string | null
  description: string
}

// ─── Screening Agent Types ────────────────────────────────────

export interface ScreeningInput {
  candidateProfile: {
    full_name: string
    current_role: string | null
    clinical_exp_years: number
    therapeutic_areas: string[]
    phase_experience: string[]
    systems: string[]
    certifications: string[]
    gcp_certified: boolean
  }
  jobRequirements?: {
    title: string
    therapeutic_areas: string[]
    phase_required: string[]
    required_systems: string[]
    gcp_required: boolean
    min_experience_years: number
  }
}

export interface ScreeningResult {
  competency_score: number // 0-100
  dimension_scores: {
    technical_regulatory: number // 0-25
    operational_systems: number // 0-25
    soft_skills: number // 0-25
    logistics: number // 0-25
  }
  strengths: string[]
  operational_gaps: string[]
  ai_vetting_summary: string
  recommended_stage: 'screened' | 'rejected' | 'needs_review'
}

// ─── Vetting Memo Agent Types ─────────────────────────────────

export interface VettingMemoInput {
  candidateProfile: {
    full_name: string
    current_role: string | null
    clinical_exp_years: number
    therapeutic_areas: string[]
    phase_experience: string[]
    systems: string[]
    certifications: string[]
    gcp_certified: boolean
    competency_score: number | null
    operational_gaps: string | null
  }
  jobDetails: {
    title: string
    description: string | null
    therapeutic_areas: string[]
    phase_required: string[]
    required_systems: string[]
    employer_name: string
  }
  screeningResult?: ScreeningResult
}

export interface VettingMemoResult {
  consultant_note: string // Exactly 3 sentences
  memo_text: string // Full formatted memo
  key_fit_factors: string[]
  risk_factors: string[]
}

// ─── Matching Agent Types ─────────────────────────────────────

export interface MatchingInput {
  candidateProfile: {
    id: string
    full_name: string
    therapeutic_areas: string[]
    phase_experience: string[]
    systems: string[]
    certifications: string[]
    gcp_certified: boolean
    clinical_exp_years: number
    expected_salary: number | null
    location: string | null
  }
  jobOpenings: {
    id: string
    title: string
    employer_name: string
    therapeutic_areas: string[]
    phase_required: string[]
    required_systems: string[]
    gcp_required: boolean
    min_experience_years: number
    salary_min: number | null
    salary_max: number | null
    location: string | null
    is_remote: boolean
  }[]
}

export interface MatchResult {
  matches: CandidateJobMatch[]
}

export interface CandidateJobMatch {
  job_id: string
  job_title: string
  employer_name: string
  match_score: number // 0-100
  factors: {
    therapeutic_overlap: number // 0-20
    phase_match: number // 0-20
    systems_match: number // 0-20
    experience_fit: number // 0-15
    gcp_match: number // 0-10
    salary_fit: number // 0-10
    location_fit: number // 0-5
  }
  summary: string
}

// ─── Quality Agent Types ──────────────────────────────────────

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
  confidence: number // 0-1
}

// ─── Agent Memory Types ───────────────────────────────────────

export interface AgentMemoryEntry {
  id?: string
  agent_type: AgentType
  event_type: 'success' | 'failure' | 'correction'
  input_hash: string
  output_snapshot: Record<string, unknown>
  feedback?: string
  confidence: number
  created_at?: string
}
