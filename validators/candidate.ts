import { z } from 'zod'

export const candidateCreateSchema = z.object({
  full_name: z.string().min(1, 'Full name is required'),
  current_role: z.string().optional(),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  linkedin_url: z.string().url().optional().or(z.literal('')),
  status: z.enum(['available', 'two_weeks', 'not_available', 'placed', 'banned']).default('available'),
  clinical_exp_years: z.coerce.number().int().min(0).default(0),
  therapeutic_areas: z.array(z.string()).default([]),
  phase_experience: z.array(z.string()).default([]),
  systems: z.array(z.string()).default([]),
  certifications: z.array(z.string()).default([]),
  gcp_certified: z.boolean().default(false),
  location: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  marketing_source: z.string().optional(),
  expected_salary: z.coerce.number().positive().optional(),
  notice_period: z.string().optional(),
  interview_stage: z.enum([
    'new', 'initial_outreach', 'screened', 'submitted',
    'interviewing', 'second_interview', 'offer',
    'hired', 'not_hired', 'withdrawn',
  ]).default('new'),
  internal_notes: z.string().optional(),
})

export const candidateUpdateSchema = candidateCreateSchema.partial()

export type CandidateCreateInput = z.infer<typeof candidateCreateSchema>
export type CandidateUpdateInput = z.infer<typeof candidateUpdateSchema>
