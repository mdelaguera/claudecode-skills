import { z } from 'zod'

export const employerCreateSchema = z.object({
  company_name: z.string().min(1, 'Company name is required'),
  primary_contact_name: z.string().optional(),
  primary_contact_title: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  status: z.enum(['prospect', 'active', 'inactive', 'churned']).default('prospect'),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
  linkedin_url: z.string().url().optional().or(z.literal('')),
  marketing_source: z.string().optional(),
  last_touchpoint: z.string().optional(),
  next_followup: z.string().optional(),
  preferred_therapeutic_areas: z.array(z.string()).default([]),
  contract_signed: z.boolean().default(false),
  contract_signed_date: z.string().optional(),
  notes: z.string().optional(),
})

export const employerUpdateSchema = employerCreateSchema.partial()

export type EmployerCreateInput = z.infer<typeof employerCreateSchema>
export type EmployerUpdateInput = z.infer<typeof employerUpdateSchema>
