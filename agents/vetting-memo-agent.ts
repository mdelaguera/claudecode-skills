/**
 * VettingMemoAgent — generates the AnnMar "Consultative Edge" vetting memo.
 * Each memo contains exactly 3 sentences explaining why a candidate
 * fits a specific site's operational needs.
 */

import { generateJSON } from '@/lib/ai/gemini'
import { getRelevantCorrections } from './memory'
import type {
  BaseAgent,
  AgentMeta,
  AgentResult,
  VettingMemoInput,
  VettingMemoResult,
} from './types'

export class VettingMemoAgent implements BaseAgent<VettingMemoInput, VettingMemoResult> {
  meta: AgentMeta = {
    type: 'vetting-memo',
    version: '1.0.0',
    description: 'Generates 3-sentence consultant vetting memos for candidate-job submissions',
  }

  async execute(input: VettingMemoInput): Promise<AgentResult<VettingMemoResult>> {
    const corrections = await getRelevantCorrections('vetting-memo', 3)
    const correctionContext = corrections.length > 0
      ? `\n\nPast corrections to learn from:\n${corrections.map((c) => `- ${c.feedback}`).join('\n')}`
      : ''

    const { candidateProfile, jobDetails, screeningResult } = input

    const screeningContext = screeningResult
      ? `\nScreening Score: ${screeningResult.competency_score}/100
  Strengths: ${screeningResult.strengths.join(', ')}
  Gaps: ${screeningResult.operational_gaps.join(', ') || 'None identified'}`
      : ''

    const prompt = `You are a senior clinical research recruitment consultant writing a "Vetting Memo" for AnnMar Consulting.

THE ANNMAR VETTING MEMO FORMAT:
A Vetting Memo is AnnMar's competitive differentiator. Unlike generic recruitment, we provide employers with a professional consultant's analysis explaining WHY a candidate is an operational fit for their specific site needs.

CRITICAL RULES:
1. The consultant_note must be EXACTLY 3 sentences
2. Sentence 1: Candidate's strongest qualification for THIS specific role
3. Sentence 2: Specific operational capabilities that match the employer's needs
4. Sentence 3: Honest assessment of any development areas with positive framing
5. NEVER hallucinate credentials — only reference what's in the profile
6. Use clinical research terminology (GCP, ALCOA-C, TMF, EDC, etc.)
7. Write in third person professional tone ("Ms. Rodriguez brings..." not "I recommend...")

CANDIDATE:
  Name: ${candidateProfile.full_name}
  Current Role: ${candidateProfile.current_role || 'Not specified'}
  Experience: ${candidateProfile.clinical_exp_years} years clinical research
  Therapeutic Areas: ${candidateProfile.therapeutic_areas.join(', ')}
  Phase Experience: ${candidateProfile.phase_experience.join(', ')}
  Systems: ${candidateProfile.systems.join(', ')}
  Certifications: ${candidateProfile.certifications.join(', ')}
  GCP Certified: ${candidateProfile.gcp_certified}
  Competency Score: ${candidateProfile.competency_score ?? 'Not scored'}
  Known Gaps: ${candidateProfile.operational_gaps || 'None identified'}
${screeningContext}

JOB:
  Title: ${jobDetails.title}
  Employer: ${jobDetails.employer_name}
  Therapeutic Areas: ${jobDetails.therapeutic_areas.join(', ')}
  Phase Required: ${jobDetails.phase_required.join(', ')}
  Systems Required: ${jobDetails.required_systems.join(', ')}
  Description: ${jobDetails.description || 'No additional details'}
${correctionContext}

Respond with ONLY valid JSON:
{
  "consultant_note": "Exactly 3 sentences. Professional. Specific to this role.",
  "memo_text": "Full formatted memo including header, consultant note, qualifications summary, and recommendation",
  "key_fit_factors": ["3-5 specific reasons this candidate fits this role"],
  "risk_factors": ["0-3 honest risk factors or empty array if none"]
}`

    try {
      const { data, raw } = await generateJSON<VettingMemoResult>(prompt, {
        model: 'flash',
        temperature: 0.4,
        maxOutputTokens: 2048,
        fallbackToPro: true,
      })

      return {
        success: true,
        data,
        confidence: 0.7,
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
