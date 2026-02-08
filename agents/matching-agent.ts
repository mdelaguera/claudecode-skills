/**
 * MatchingAgent — scores candidate-job fit based on multiple factors.
 * Uses a combination of deterministic scoring and AI analysis.
 */

import { generateJSON } from '@/lib/ai/gemini'
import type {
  BaseAgent,
  AgentMeta,
  AgentResult,
  MatchingInput,
  MatchResult,
  CandidateJobMatch,
} from './types'

export class MatchingAgent implements BaseAgent<MatchingInput, MatchResult> {
  meta: AgentMeta = {
    type: 'matching',
    version: '1.0.0',
    description: 'Scores candidate-job fit across 7 weighted factors',
  }

  async execute(input: MatchingInput): Promise<AgentResult<MatchResult>> {
    const { candidateProfile, jobOpenings } = input

    if (jobOpenings.length === 0) {
      return { success: true, data: { matches: [] }, confidence: 1 }
    }

    // For small batches, do deterministic scoring for speed
    if (jobOpenings.length <= 3) {
      const matches = jobOpenings.map((job) =>
        this.scoreMatch(candidateProfile, job)
      )
      return {
        success: true,
        data: { matches: matches.sort((a, b) => b.match_score - a.match_score) },
        confidence: 0.85,
      }
    }

    // For larger batches, use AI to find best matches and provide summaries
    const jobsList = jobOpenings
      .map(
        (j, i) =>
          `[${i}] ${j.title} at ${j.employer_name}: ` +
          `${j.therapeutic_areas.join('/')}, Phase ${j.phase_required.join('/')}, ` +
          `${j.required_systems.join('/')}, ${j.min_experience_years}yr min, ` +
          `${j.is_remote ? 'Remote' : j.location}, ` +
          `${j.salary_min ? `$${j.salary_min}-$${j.salary_max}` : 'Salary TBD'}`
      )
      .join('\n')

    const prompt = `You are a clinical research recruitment matching specialist.
Score this candidate against each job opening.

CANDIDATE:
  Name: ${candidateProfile.full_name}
  Therapeutic Areas: ${candidateProfile.therapeutic_areas.join(', ')}
  Phase: ${candidateProfile.phase_experience.join(', ')}
  Systems: ${candidateProfile.systems.join(', ')}
  Certifications: ${candidateProfile.certifications.join(', ')}
  GCP: ${candidateProfile.gcp_certified}
  Experience: ${candidateProfile.clinical_exp_years} years
  Expected Salary: ${candidateProfile.expected_salary ? `$${candidateProfile.expected_salary}` : 'Flexible'}
  Location: ${candidateProfile.location || 'Flexible'}

JOB OPENINGS:
${jobsList}

SCORING (total 100):
- therapeutic_overlap (0-20): overlap of candidate areas with job areas
- phase_match (0-20): candidate has required phase experience
- systems_match (0-20): candidate knows required EDC/CTMS
- experience_fit (0-15): years meet or exceed minimum
- gcp_match (0-10): GCP certified when required
- salary_fit (0-10): candidate expectations within range
- location_fit (0-5): location/remote alignment

match_score = sum of all factors

Return ONLY valid JSON:
{
  "matches": [
    {
      "job_index": number,
      "match_score": number (0-100),
      "factors": {
        "therapeutic_overlap": number,
        "phase_match": number,
        "systems_match": number,
        "experience_fit": number,
        "gcp_match": number,
        "salary_fit": number,
        "location_fit": number
      },
      "summary": "1-2 sentence match explanation"
    }
  ]
}`

    try {
      const { data, raw } = await generateJSON<{
        matches: (CandidateJobMatch & { job_index: number })[]
      }>(prompt, {
        model: 'flash',
        temperature: 0.2,
        maxOutputTokens: 4096,
        fallbackToPro: true,
      })

      const matches: CandidateJobMatch[] = data.matches.map((m) => {
        const job = jobOpenings[m.job_index] || jobOpenings[0]
        return {
          job_id: job.id,
          job_title: job.title,
          employer_name: job.employer_name,
          match_score: m.match_score,
          factors: m.factors,
          summary: m.summary,
        }
      })

      return {
        success: true,
        data: { matches: matches.sort((a, b) => b.match_score - a.match_score) },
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

  /**
   * Deterministic scoring for small batches — no AI call needed.
   */
  private scoreMatch(
    candidate: MatchingInput['candidateProfile'],
    job: MatchingInput['jobOpenings'][0]
  ): CandidateJobMatch {
    const therapeuticOverlap = this.arrayOverlapScore(
      candidate.therapeutic_areas,
      job.therapeutic_areas,
      20
    )
    const phaseMatch = this.arrayOverlapScore(
      candidate.phase_experience,
      job.phase_required,
      20
    )
    const systemsMatch = this.arrayOverlapScore(
      candidate.systems,
      job.required_systems,
      20
    )

    let experienceFit = 0
    if (candidate.clinical_exp_years >= job.min_experience_years) {
      experienceFit = 15
    } else if (candidate.clinical_exp_years >= job.min_experience_years - 2) {
      experienceFit = 8
    }

    const gcpMatch = !job.gcp_required ? 10 : candidate.gcp_certified ? 10 : 0

    let salaryFit = 5 // default if no data
    if (candidate.expected_salary && job.salary_min && job.salary_max) {
      if (
        candidate.expected_salary >= job.salary_min &&
        candidate.expected_salary <= job.salary_max
      ) {
        salaryFit = 10
      } else if (
        candidate.expected_salary < job.salary_min &&
        candidate.expected_salary >= job.salary_min * 0.9
      ) {
        salaryFit = 7
      } else if (candidate.expected_salary > job.salary_max) {
        salaryFit = 2
      }
    }

    let locationFit = 3 // default
    if (job.is_remote) {
      locationFit = 5
    } else if (
      candidate.location &&
      job.location &&
      candidate.location.toLowerCase().includes(job.location.split(',')[0].toLowerCase())
    ) {
      locationFit = 5
    }

    const matchScore =
      therapeuticOverlap + phaseMatch + systemsMatch +
      experienceFit + gcpMatch + salaryFit + locationFit

    const factors = {
      therapeutic_overlap: therapeuticOverlap,
      phase_match: phaseMatch,
      systems_match: systemsMatch,
      experience_fit: experienceFit,
      gcp_match: gcpMatch,
      salary_fit: salaryFit,
      location_fit: locationFit,
    }

    const summaryParts: string[] = []
    if (therapeuticOverlap >= 15) summaryParts.push('strong therapeutic alignment')
    if (phaseMatch >= 15) summaryParts.push('matching phase experience')
    if (systemsMatch >= 15) summaryParts.push('familiar with required systems')
    if (experienceFit >= 12) summaryParts.push('meets experience requirements')

    return {
      job_id: job.id,
      job_title: job.title,
      employer_name: job.employer_name,
      match_score: matchScore,
      factors,
      summary: summaryParts.length > 0
        ? `Good fit based on ${summaryParts.join(', ')}.`
        : `Limited match — review factors for potential gaps.`,
    }
  }

  private arrayOverlapScore(
    candidateArr: string[],
    requiredArr: string[],
    maxScore: number
  ): number {
    if (requiredArr.length === 0) return maxScore
    const overlap = candidateArr.filter((item) => requiredArr.includes(item)).length
    return Math.round((overlap / requiredArr.length) * maxScore)
  }
}
