import { z } from 'zod'

export const applicationCreateSchema = z.object({
  candidate_id: z.string().uuid('Valid candidate is required'),
  job_id: z.string().uuid('Valid job is required'),
  status: z.enum([
    'applied', 'screening', 'shortlisted', 'submitted_to_employer',
    'employer_reviewing', 'interview_scheduled', 'offer_extended',
    'placed', 'rejected', 'withdrawn',
  ]).default('applied'),
  internal_notes: z.string().optional(),
})

export const applicationUpdateSchema = z.object({
  status: z.enum([
    'applied', 'screening', 'shortlisted', 'submitted_to_employer',
    'employer_reviewing', 'interview_scheduled', 'offer_extended',
    'placed', 'rejected', 'withdrawn',
  ]).optional(),
  employer_feedback: z.string().optional(),
  internal_notes: z.string().optional(),
})

export type ApplicationCreateInput = z.infer<typeof applicationCreateSchema>
export type ApplicationUpdateInput = z.infer<typeof applicationUpdateSchema>
