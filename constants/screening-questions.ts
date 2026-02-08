export const SCREENING_DIMENSIONS = {
  technical_regulatory: {
    label: 'Technical & Regulatory Competency',
    maxScore: 25,
    questions: [
      'Can you describe a time you identified a potential protocol deviation and how you handled it from a documentation and reporting standpoint?',
      'Which therapeutic areas do you feel most comfortable in, and which Phase (I-IV) do you have the most experience managing?',
      'On a scale of 1-10, how comfortable are you with Essential Document collection and maintaining the Trial Master File (TMF/eTMF)?',
    ],
    keywords: ['ALCOA-C', 'protocol deviation', 'SAE reporting', 'GCP', 'essential documents', 'TMF', 'eTMF'],
  },
  operational_systems: {
    label: 'Operational & Systems Vetting',
    maxScore: 25,
    questions: [
      'Which EDCs (e.g., Medidata, Veeva, Inform) and CTMS systems have you used in the last 24 months? How long does it typically take you to clear queries?',
      'Have you been involved in site initiation visits (SIVs)? What do you believe is the most critical factor in ensuring a site is "ready" for its first patient?',
    ],
    keywords: ['EDC', 'CTMS', 'Medidata', 'Veeva', 'Inform', 'SIV', 'query resolution'],
  },
  soft_skills: {
    label: 'Soft Skills of Research',
    maxScore: 25,
    questions: [
      'Principal Investigators are busy. How do you ensure you get the face-time and signatures needed from a PI without disrupting their clinical flow?',
      'Tell me about a time a study was behind on enrollment. What specific tactics did you use to find and screen eligible participants?',
    ],
    keywords: ['PI relationship', 'enrollment', 'patient screening', 'collaboration'],
  },
  logistics: {
    label: 'Logistics & Motivation',
    maxScore: 25,
    questions: [
      'Why are you looking to leave your current site? Are you looking for more stability, a different therapeutic focus, or a leadership path?',
      'What is your target base salary? Are you looking for a sign-on bonus or relocation assistance?',
      'If offered, how much notice do you need to give your current employer to ensure a clean handoff of your current protocols?',
    ],
    keywords: ['salary', 'notice period', 'relocation', 'motivation'],
  },
} as const

export type ScreeningDimension = keyof typeof SCREENING_DIMENSIONS
