/**
 * Agent system entry point.
 * Registers all agents and re-exports the public API.
 */

import { registerAgent, executeAgent, listRegisteredAgents, getAgent } from './registry'
import { ResumeParserAgent } from './resume-parser'
import { ScreeningAgent } from './screening-agent'
import { VettingMemoAgent } from './vetting-memo-agent'
import { MatchingAgent } from './matching-agent'
import type { BaseAgent } from './types'

// Register all agents on first import
let initialized = false

export function initializeAgents(): void {
  if (initialized) return
  registerAgent('resume-parser', () => new ResumeParserAgent() as BaseAgent<unknown, unknown>)
  registerAgent('screening', () => new ScreeningAgent() as BaseAgent<unknown, unknown>)
  registerAgent('vetting-memo', () => new VettingMemoAgent() as BaseAgent<unknown, unknown>)
  registerAgent('matching', () => new MatchingAgent() as BaseAgent<unknown, unknown>)
  initialized = true
}

// Auto-initialize when imported
initializeAgents()

// Re-exports
export { executeAgent, listRegisteredAgents, getAgent }
export type {
  AgentType,
  AgentTask,
  AgentResult,
  ResumeParserInput,
  ParsedResume,
  ScreeningInput,
  ScreeningResult,
  VettingMemoInput,
  VettingMemoResult,
  MatchingInput,
  MatchResult,
  CandidateJobMatch,
  ValidationResult,
} from './types'
