/**
 * Self-validation framework for agent outputs.
 * Every agent output passes through validation before persisting.
 */

import { THERAPEUTIC_AREAS, CLINICAL_PHASES } from '@/lib/constants'
import { EDC_CTMS_SYSTEMS, CERTIFICATIONS } from '@/lib/constants/systems'
import type {
  ParsedResume,
  ScreeningResult,
  VettingMemoResult,
  CandidateJobMatch,
  ValidationResult,
} from './types'

/**
 * Validate ResumeParser output.
 */
export function validateResumeParseOutput(data: unknown): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Output is not an object'], warnings: [], confidence: 0 }
  }

  const resume = data as Partial<ParsedResume>

  // Required fields
  if (!resume.full_name || typeof resume.full_name !== 'string') {
    errors.push('Missing or invalid full_name')
  }

  if (typeof resume.clinical_exp_years !== 'number' || resume.clinical_exp_years < 0) {
    errors.push('clinical_exp_years must be a non-negative number')
  }

  if (resume.clinical_exp_years && resume.clinical_exp_years > 50) {
    warnings.push(`Unusually high clinical_exp_years: ${resume.clinical_exp_years}`)
  }

  // Array fields
  if (!Array.isArray(resume.therapeutic_areas)) {
    errors.push('therapeutic_areas must be an array')
  } else {
    const validAreas = THERAPEUTIC_AREAS as readonly string[]
    const invalid = resume.therapeutic_areas.filter((a) => !validAreas.includes(a))
    if (invalid.length > 0) {
      warnings.push(`Unknown therapeutic areas: ${invalid.join(', ')}`)
    }
  }

  if (!Array.isArray(resume.phase_experience)) {
    errors.push('phase_experience must be an array')
  } else {
    const validPhases = CLINICAL_PHASES as readonly string[]
    const invalid = resume.phase_experience.filter((p) => !validPhases.includes(p))
    if (invalid.length > 0) {
      warnings.push(`Unknown phases: ${invalid.join(', ')}`)
    }
  }

  if (!Array.isArray(resume.systems)) {
    errors.push('systems must be an array')
  } else {
    const validSystems = EDC_CTMS_SYSTEMS as readonly string[]
    const invalid = resume.systems.filter((s) => !validSystems.includes(s))
    if (invalid.length > 0) {
      warnings.push(`Unknown systems (may need mapping): ${invalid.join(', ')}`)
    }
  }

  if (!Array.isArray(resume.certifications)) {
    errors.push('certifications must be an array')
  } else {
    const validCerts = CERTIFICATIONS as readonly string[]
    const invalid = resume.certifications.filter((c) => !validCerts.includes(c))
    if (invalid.length > 0) {
      warnings.push(`Unknown certifications: ${invalid.join(', ')}`)
    }
  }

  if (typeof resume.gcp_certified !== 'boolean') {
    errors.push('gcp_certified must be a boolean')
  }

  // Work history
  if (!Array.isArray(resume.work_history)) {
    warnings.push('work_history is missing — less structured parse')
  }

  const confidence = errors.length === 0
    ? Math.max(0.5, 1 - warnings.length * 0.1)
    : 0

  return { valid: errors.length === 0, errors, warnings, confidence }
}

/**
 * Validate ScreeningAgent output.
 */
export function validateScreeningResult(data: unknown): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Output is not an object'], warnings: [], confidence: 0 }
  }

  const result = data as Partial<ScreeningResult>

  // Score range
  if (typeof result.competency_score !== 'number' ||
      result.competency_score < 0 || result.competency_score > 100) {
    errors.push('competency_score must be 0-100')
  }

  // Dimension scores
  if (!result.dimension_scores || typeof result.dimension_scores !== 'object') {
    errors.push('dimension_scores is required')
  } else {
    const dims = result.dimension_scores
    for (const [key, max] of [
      ['technical_regulatory', 25],
      ['operational_systems', 25],
      ['soft_skills', 25],
      ['logistics', 25],
    ] as const) {
      const val = dims[key]
      if (typeof val !== 'number' || val < 0 || val > max) {
        errors.push(`dimension_scores.${key} must be 0-${max}`)
      }
    }

    // Check sum matches total
    if (errors.length === 0 && result.competency_score !== undefined) {
      const sum = dims.technical_regulatory + dims.operational_systems +
                  dims.soft_skills + dims.logistics
      if (Math.abs(sum - result.competency_score) > 2) {
        warnings.push(
          `Dimension sum (${sum}) doesn't match competency_score (${result.competency_score})`
        )
      }
    }
  }

  // Arrays
  if (!Array.isArray(result.strengths) || result.strengths.length === 0) {
    warnings.push('strengths array is empty or missing')
  }
  if (!Array.isArray(result.operational_gaps)) {
    errors.push('operational_gaps must be an array')
  }

  // Summary
  if (!result.ai_vetting_summary || typeof result.ai_vetting_summary !== 'string') {
    errors.push('ai_vetting_summary is required')
  }

  // Stage
  const validStages = ['screened', 'rejected', 'needs_review']
  if (!result.recommended_stage || !validStages.includes(result.recommended_stage)) {
    errors.push(`recommended_stage must be one of: ${validStages.join(', ')}`)
  }

  const confidence = errors.length === 0
    ? Math.max(0.6, 1 - warnings.length * 0.1)
    : 0

  return { valid: errors.length === 0, errors, warnings, confidence }
}

/**
 * Validate VettingMemoAgent output.
 */
export function validateVettingMemo(data: unknown): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Output is not an object'], warnings: [], confidence: 0 }
  }

  const memo = data as Partial<VettingMemoResult>

  // 3-sentence rule
  if (!memo.consultant_note || typeof memo.consultant_note !== 'string') {
    errors.push('consultant_note is required')
  } else {
    const sentences = memo.consultant_note
      .split(/[.!?]+/)
      .filter((s) => s.trim().length > 0)
    if (sentences.length < 2 || sentences.length > 4) {
      errors.push(
        `consultant_note must be exactly 3 sentences (found ~${sentences.length})`
      )
    }
  }

  if (!memo.memo_text || typeof memo.memo_text !== 'string') {
    errors.push('memo_text is required')
  }

  if (!Array.isArray(memo.key_fit_factors) || memo.key_fit_factors.length === 0) {
    warnings.push('key_fit_factors is empty or missing')
  }

  if (!Array.isArray(memo.risk_factors)) {
    warnings.push('risk_factors is missing')
  }

  const confidence = errors.length === 0
    ? Math.max(0.7, 1 - warnings.length * 0.1)
    : 0

  return { valid: errors.length === 0, errors, warnings, confidence }
}

/**
 * Validate MatchingAgent output per match entry.
 */
export function validateMatchScore(data: unknown): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Output is not an object'], warnings: [], confidence: 0 }
  }

  const match = data as Partial<CandidateJobMatch>

  if (typeof match.match_score !== 'number' ||
      match.match_score < 0 || match.match_score > 100) {
    errors.push('match_score must be 0-100')
  }

  if (!match.factors || typeof match.factors !== 'object') {
    errors.push('factors object is required')
  } else {
    const limits: [string, number][] = [
      ['therapeutic_overlap', 20],
      ['phase_match', 20],
      ['systems_match', 20],
      ['experience_fit', 15],
      ['gcp_match', 10],
      ['salary_fit', 10],
      ['location_fit', 5],
    ]
    let sum = 0
    for (const [key, max] of limits) {
      const val = (match.factors as Record<string, number>)[key]
      if (typeof val !== 'number' || val < 0 || val > max) {
        errors.push(`factors.${key} must be 0-${max}`)
      } else {
        sum += val
      }
    }

    if (errors.length === 0 && match.match_score !== undefined) {
      if (Math.abs(sum - match.match_score) > 2) {
        warnings.push(`Factor sum (${sum}) doesn't match match_score (${match.match_score})`)
      }
    }
  }

  if (!match.summary || typeof match.summary !== 'string') {
    warnings.push('summary is missing')
  }

  const confidence = errors.length === 0
    ? Math.max(0.6, 1 - warnings.length * 0.1)
    : 0

  return { valid: errors.length === 0, errors, warnings, confidence }
}
