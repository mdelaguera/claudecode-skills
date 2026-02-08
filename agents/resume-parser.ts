/**
 * ResumeParser Agent — extracts structured candidate data from resume text
 * using Gemini AI. Maps to AnnMar's clinical research domain vocabulary.
 */

import { generateJSON } from '@/lib/ai/gemini'
import { getRelevantCorrections } from './memory'
import type {
  BaseAgent,
  AgentMeta,
  AgentResult,
  ResumeParserInput,
  ParsedResume,
} from './types'

export class ResumeParserAgent implements BaseAgent<ResumeParserInput, ParsedResume> {
  meta: AgentMeta = {
    type: 'resume-parser',
    version: '1.0.0',
    description: 'Extracts structured clinical research candidate data from resume text',
  }

  async execute(input: ResumeParserInput): Promise<AgentResult<ParsedResume>> {
    const corrections = await getRelevantCorrections('resume-parser', 3)
    const correctionContext = corrections.length > 0
      ? `\n\nPast corrections to learn from:\n${corrections.map((c) => `- ${c.feedback}`).join('\n')}`
      : ''

    const prompt = `You are an expert clinical research recruitment specialist at AnnMar Consulting.
Parse the following resume text and extract structured data for a clinical research professional.

IMPORTANT RULES:
- Map therapeutic areas to these exact values: Cardiology, Dermatology, Endocrinology, Gastroenterology, General Medicine, Hematology, Immunology, Infectious Disease, Nephrology, Neurology, Oncology, Ophthalmology, Orthopedics, Pulmonology, Rare Disease, Rheumatology, Urology, Vaccines, Device
- Map clinical trial phases to: I, II, III, IV
- Map EDC/CTMS systems to: Medidata Rave, Veeva Vault, Oracle Inform, Oracle Siebel CTMS, Medrio, Castor EDC, REDCap, OpenClinica, Clario, Signant Health, Florence eBinders
- Map certifications to: GCP, CCRC, CCRA, ACRP-CP, SOCRA CCRP, RAC, CQA
- Set gcp_certified to true if GCP/Good Clinical Practice certification is mentioned
- Estimate clinical_exp_years from work history dates
- If a field cannot be determined, use null for strings/numbers, empty array for arrays, false for booleans
${correctionContext}

Resume text:
---
${input.resumeText}
---

Respond with ONLY valid JSON matching this structure:
{
  "full_name": "string",
  "email": "string or null",
  "phone": "string or null",
  "current_role": "string or null (most recent job title)",
  "clinical_exp_years": number,
  "therapeutic_areas": ["string array from valid list"],
  "phase_experience": ["string array: I, II, III, IV"],
  "systems": ["string array from valid list"],
  "certifications": ["string array from valid list"],
  "gcp_certified": boolean,
  "location": "string or null",
  "expected_salary": null,
  "notice_period": null,
  "education": ["string array of degrees"],
  "work_history": [{"title": "string", "company": "string", "startDate": "YYYY-MM or null", "endDate": "YYYY-MM or null", "description": "brief summary"}],
  "raw_skills": ["other skills mentioned not in the above categories"]
}`

    try {
      const { data, raw } = await generateJSON<ParsedResume>(prompt, {
        model: 'flash',
        temperature: 0.2,
        maxOutputTokens: 4096,
        fallbackToPro: true,
      })

      return {
        success: true,
        data,
        confidence: 0.8,
        model: raw.model,
        tokenUsage: {
          prompt: raw.promptTokens || 0,
          completion: raw.completionTokens || 0,
        },
      }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : String(err),
        confidence: 0,
      }
    }
  }
}
