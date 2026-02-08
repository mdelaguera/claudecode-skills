/**
 * n8n Webhook Trigger Utility
 *
 * Fire-and-forget webhook calls to n8n workflow automation.
 * Never blocks API responses — errors are logged silently.
 */

// ---------------------------------------------------------------------------
// Event → Environment variable mapping
// ---------------------------------------------------------------------------

const N8N_WEBHOOKS = {
  'placement.created': 'N8N_WEBHOOK_NEW_PLACEMENT',
  'employer.created': 'N8N_WEBHOOK_NEW_EMPLOYER',
  'application.status_changed': 'N8N_WEBHOOK_PIPELINE_CHANGE',
  'resume.uploaded': 'N8N_WEBHOOK_RESUME_UPLOADED',
} as const

// ---------------------------------------------------------------------------
// Payload types
// ---------------------------------------------------------------------------

export interface PlacementCreatedPayload {
  placement_id?: string
  application_id: string
  candidate_id: string
  candidate_name: string
  candidate_email: string
  employer_id: string
  employer_email?: string | null
  company_name: string
  job_id: string
  job_title: string
  start_date: string
  first_year_base_salary: number
  enterprise_rate_eligible: boolean
}

export interface EmployerCreatedPayload {
  employer_id: string
  company_name: string
  email: string | null
  primary_contact_name: string | null
  status: string
}

export interface ApplicationStatusChangedPayload {
  application_id: string
  candidate_id: string
  job_id: string
  previous_status: string
  new_status: string
  updated_at: string
}

export interface ResumeUploadedPayload {
  candidate_id: string
  resume_url: string
  file_name: string
}

type EventPayloadMap = {
  'placement.created': PlacementCreatedPayload
  'employer.created': EmployerCreatedPayload
  'application.status_changed': ApplicationStatusChangedPayload
  'resume.uploaded': ResumeUploadedPayload
}

export type N8nEvent = keyof EventPayloadMap

// ---------------------------------------------------------------------------
// Trigger function
// ---------------------------------------------------------------------------

/**
 * Fire a webhook to n8n. Non-blocking — will never throw or delay the caller.
 * If the corresponding environment variable is not set, silently returns.
 */
export function triggerN8nWebhook<E extends N8nEvent>(
  event: E,
  payload: EventPayloadMap[E],
): void {
  const envKey = N8N_WEBHOOKS[event]
  const url = process.env[envKey]

  if (!url) {
    // n8n not configured for this event — silently skip
    return
  }

  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch((err) => {
    console.error(`[n8n] Failed to trigger ${event}:`, err)
  })
}
