export const THERAPEUTIC_AREAS = [
  'Cardiology',
  'Dermatology',
  'Endocrinology',
  'Gastroenterology',
  'General Medicine',
  'Hematology',
  'Immunology',
  'Infectious Disease',
  'Nephrology',
  'Neurology',
  'Oncology',
  'Ophthalmology',
  'Orthopedics',
  'Pulmonology',
  'Rare Disease',
  'Rheumatology',
  'Urology',
  'Vaccines',
  'Device',
] as const

export type TherapeuticArea = (typeof THERAPEUTIC_AREAS)[number]

export const CLINICAL_PHASES = ['I', 'II', 'III', 'IV'] as const
export type ClinicalPhase = (typeof CLINICAL_PHASES)[number]
