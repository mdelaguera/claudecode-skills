/**
 * ScreeningAgent — scores candidates against AnnMar's proprietary
 * screening dimensions using AI analysis of their profile.
 */

import { generateJSON } from '@/lib/ai/gemini'
import { SCREENING_DIMENSIONS } from '@/lib/constants/screening-questions'
import { getRelevantCorrections } from './memory'
import type {
  BaseAgent,
  AgentMeta,
  AgentResult,
  ScreeningInput,
  ScreeningResult,
} from './types'

export class ScreeningAgent implements BaseAgent<ScreeningInput, ScreeningResult> {
  meta: AgentMeta = {
    type: 'screening',
    version: '1.0.0',
    description: 'Scores candidates against AnnMar screening rubric (0-100)',
  }

  async execute(input: ScreeningInput): Promise<AgentResult<ScreeningResult>> {
    const corrections = await getRelevantCorrections('screening', 3)
    const correctionContext = corrections.length > 0
      ? `\n\nPast corrections to learn from:\n${corrections.map((c) => `- ${c.feedback}`).join('\n')}`
      : ''

    const { candidateProfile, jobRequirements } = input

    const jobContext = jobRequirements
      ? `\nJob being screened for: ${jobRequirements.title}
  Required therapeutic areas: ${jobRequirements.therapeutic_areas.join(', ')}
  Required phases: ${jobRequirements.phase_required.join(', ')}
  Required systems: ${jobRequirements.required_systems.join(', ')}
  GCP required: ${jobRequirements.gcp_required}
  Min experience: ${jobRequirements.min_experience_years} years`
      : '\nNo specific job — perform general screening.'

    const prompt = `You are a senior clinical research recruitment consultant at AnnMar Consulting.
Score this candidate on AnnMar's 4-dimension screening rubric (total 0-100 points).

SCORING RUBRIC:
1. Technical & Regulatory Competency (0-25 points)
   Keywords: ${SCREENING_DIMENSIONS.technical_regulatory.keywords.join(', ')}
   Questions to consider: ${SCREENING_DIMENSIONS.technical_regulatory.questions.join(' | ')}

2. Operational & Systems Vetting (0-25 points)
   Keywords: ${SCREENING_DIMENSIONS.operational_systems.keywords.join(', ')}
   Questions to consider: ${SCREENING_DIMENSIONS.operational_systems.questions.join(' | ')}

3. Soft Skills of Research (0-25 points)
   Keywords: ${SCREENING_DIMENSIONS.soft_skills.keywords.join(', ')}
   Questions to consider: ${SCREENING_DIMENSIONS.soft_skills.questions.join(' | ')}

4. Logistics & Motivation (0-25 points)
   Keywords: ${SCREENING_DIMENSIONS.logistics.keywords.join(', ')}
   Questions to consider: ${SCREENING_DIMENSIONS.logistics.questions.join(' | ')}

CANDIDATE PROFILE:
  Name: ${candidateProfile.full_name}
  Current Role: ${candidateProfile.current_role || 'Unknown'}
  Experience: ${candidateProfile.clinical_exp_years} years
  Therapeutic Areas: ${candidateProfile.therapeutic_areas.join(', ') || 'None listed'}
  Phase Experience: ${candidateProfile.phase_experience.join(', ') || 'None listed'}
  EDC/CTMS Systems: ${candidateProfile.systems.join(', ') || 'None listed'}
  Certifications: ${candidateProfile.certifications.join(', ') || 'None listed'}
  GCP Certified: ${candidateProfile.gcp_certified}
${jobContext}
${correctionContext}

SCORING GUIDELINES:
- Be generous with candidates who have strong clinical experience even if lacking some systems
- GCP certification is critical in clinical research — lack of it significantly impacts technical score
- Phase I experience shows adaptability; Phase III/IV shows trial management maturity
- Multiple EDC systems demonstrate versatility
- recommended_stage: "screened" (score >= 60), "needs_review" (40-59), "rejected" (< 40)
- competency_score MUST equal the sum of all 4 dimension scores

Respond with ONLY valid JSON:
{
  "competency_score": number (0-100, must equal sum of dimensions),
  "dimension_scores": {
    "technical_regulatory": number (0-25),
    "operational_systems": number (0-25),
    "soft_skills": number (0-25),
    "logistics": number (0-25)
  },
  "strengths": ["string array of 2-5 key strengths"],
  "operational_gaps": ["string array of gaps or empty array"],
  "ai_vetting_summary": "2-3 sentence professional summary of the candidate's fit",
  "recommended_stage": "screened" | "needs_review" | "rejected"
}`

    try {
      const { data, raw } = await generateJSON<ScreeningResult>(prompt, {
        model: 'flash',
        temperature: 0.3,
        maxOutputTokens: 2048,
        fallbackToPro: true,
      })

      return {
        success: true,
        data,
        confidence: 0.75,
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
