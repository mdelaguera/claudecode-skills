export const EDC_CTMS_SYSTEMS = [
  'Medidata Rave',
  'Veeva Vault',
  'Oracle Inform',
  'Oracle Siebel CTMS',
  'Medrio',
  'Castor EDC',
  'REDCap',
  'OpenClinica',
  'Clario',
  'Signant Health',
  'Florence eBinders',
] as const

export type EdcCtmsSystem = (typeof EDC_CTMS_SYSTEMS)[number]

export const CERTIFICATIONS = [
  'GCP',
  'CCRC',
  'CCRA',
  'ACRP-CP',
  'SOCRA CCRP',
  'RAC',
  'CQA',
] as const

export type Certification = (typeof CERTIFICATIONS)[number]
