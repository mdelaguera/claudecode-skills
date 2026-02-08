/**
 * n8n Event Payload Builders
 *
 * Convenience functions to construct typed webhook payloads
 * from database entities.
 */

import type {
  PlacementCreatedPayload,
  EmployerCreatedPayload,
  ApplicationStatusChangedPayload,
  ResumeUploadedPayload,
} from './trigger'

import type { Employer, Placement } from '@/types/database'

// ---------------------------------------------------------------------------
// Placement Created
// ---------------------------------------------------------------------------

export function buildPlacementPayload(
  placement: Partial<Placement> & {
    application_id: string
    candidate_id: string
    employer_id: string
    job_id: string
    start_date: string
    first_year_base_salary: number
  },
  meta: {
    candidate_name: string
    candidate_email: string
    employer_email?: string | null
    company_name: string
    job_title: string
    enterprise_rate_eligible: boolean
  },
): PlacementCreatedPayload {
  return {
    placement_id: placement.id,
    application_id: placement.application_id,
    candidate_id: placement.candidate_id,
    candidate_name: meta.candidate_name,
    candidate_email: meta.candidate_email,
    employer_id: placement.employer_id,
    employer_email: meta.employer_email,
    company_name: meta.company_name,
    job_id: placement.job_id,
    job_title: meta.job_title,
    start_date: placement.start_date,
    first_year_base_salary: placement.first_year_base_salary,
    enterprise_rate_eligible: meta.enterprise_rate_eligible,
  }
}

// ---------------------------------------------------------------------------
// Employer Created
// ---------------------------------------------------------------------------

export function buildEmployerPayload(
  employer: Employer,
): EmployerCreatedPayload {
  return {
    employer_id: employer.id,
    company_name: employer.company_name,
    email: employer.email,
    primary_contact_name: employer.primary_contact_name,
    status: employer.status,
  }
}

// ---------------------------------------------------------------------------
// Application Status Changed
// ---------------------------------------------------------------------------

export function buildStatusChangePayload(
  applicationId: string,
  candidateId: string,
  jobId: string,
  previousStatus: string,
  newStatus: string,
): ApplicationStatusChangedPayload {
  return {
    application_id: applicationId,
    candidate_id: candidateId,
    job_id: jobId,
    previous_status: previousStatus,
    new_status: newStatus,
    updated_at: new Date().toISOString(),
  }
}

// ---------------------------------------------------------------------------
// Resume Uploaded
// ---------------------------------------------------------------------------

export function buildResumePayload(
  candidateId: string,
  resumeUrl: string,
  fileName: string,
): ResumeUploadedPayload {
  return {
    candidate_id: candidateId,
    resume_url: resumeUrl,
    file_name: fileName,
  }
}
