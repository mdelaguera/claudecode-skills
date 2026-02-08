import { z } from 'zod'

export const jobCreateSchema = z.object({
  employer_id: z.string().uuid('Valid employer is required'),
  title: z.string().min(1, 'Job title is required'),
  description: z.string().optional(),
  phase_required: z.array(z.string()).default([]),
  therapeutic_focus: z.string().optional(),
  therapeutic_areas: z.array(z.string()).default([]),
  required_systems: z.array(z.string()).default([]),
  gcp_required: z.boolean().default(true),
  min_experience_years: z.coerce.number().int().min(0).default(0),
  location: z.string().optional(),
  is_remote: z.boolean().default(false),
  salary_min: z.coerce.number().positive().optional(),
  salary_max: z.coerce.number().positive().optional(),
  status: z.enum(['draft', 'open', 'closed', 'filled', 'on_hold']).default('draft'),
  positions_count: z.coerce.number().int().min(1).default(1),
})

export const jobUpdateSchema = jobCreateSchema.partial()

export type JobCreateInput = z.infer<typeof jobCreateSchema>
export type JobUpdateInput = z.infer<typeof jobUpdateSchema>
