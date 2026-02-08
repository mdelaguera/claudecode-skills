/**
 * Centralized Supabase table and bucket names.
 * All database objects are prefixed with `annmar_recr_` to avoid
 * collisions in the shared Supabase instance.
 *
 * ALWAYS import TABLE/BUCKET from this file — never hardcode table names.
 */

export const TABLE = {
  users: 'annmar_recr_users',
  employers: 'annmar_recr_employers',
  candidate_profiles: 'annmar_recr_candidate_profiles',
  job_openings: 'annmar_recr_job_openings',
  applications: 'annmar_recr_applications',
  vetting_memos: 'annmar_recr_vetting_memos',
  placements: 'annmar_recr_placements',
  onboarding_task_templates: 'annmar_recr_onboarding_task_templates',
  onboarding_tasks: 'annmar_recr_onboarding_tasks',
  activity_log: 'annmar_recr_activity_log',
  agent_memory: 'annmar_recr_agent_memory',
} as const

export const BUCKET = {
  resumes: 'annmar_recr_resumes',
} as const
