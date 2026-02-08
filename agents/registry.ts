/**
 * Agent Registry — manages agent lifecycle, execution, and validation.
 * Central orchestration point for all AI agents.
 */

import { randomUUID } from 'crypto'
import type {
  AgentType,
  AgentTask,
  AgentResult,
  BaseAgent,
  ValidationResult,
} from './types'
import { recordAgentEvent, hashInput } from './memory'
import {
  validateResumeParseOutput,
  validateScreeningResult,
  validateVettingMemo,
  validateMatchScore,
} from './validator'

const MAX_ATTEMPTS = 3

// ─── Registry ─────────────────────────────────────────────────

type AgentFactory = () => BaseAgent<unknown, unknown>

const agentFactories = new Map<AgentType, AgentFactory>()

export function registerAgent(type: AgentType, factory: AgentFactory): void {
  agentFactories.set(type, factory)
}

export function getAgent(type: AgentType): BaseAgent<unknown, unknown> {
  const factory = agentFactories.get(type)
  if (!factory) {
    throw new Error(`No agent registered for type: ${type}`)
  }
  return factory()
}

export function listRegisteredAgents(): AgentType[] {
  return Array.from(agentFactories.keys())
}

// ─── Validator Dispatch ───────────────────────────────────────

function getValidator(agentType: AgentType): ((data: unknown) => ValidationResult) | null {
  switch (agentType) {
    case 'resume-parser':
      return validateResumeParseOutput
    case 'screening':
      return validateScreeningResult
    case 'vetting-memo':
      return validateVettingMemo
    case 'matching':
      return validateMatchScore
    default:
      return null
  }
}

// ─── Execute with Validation Loop ─────────────────────────────

/**
 * Execute an agent task with automatic validation and retry.
 *
 * Flow:
 * 1. Agent produces output
 * 2. Validator checks output
 * 3. If invalid: retry with feedback (up to MAX_ATTEMPTS)
 * 4. If valid: persist to memory + return result
 */
export async function executeAgent<TInput, TOutput>(
  agentType: AgentType,
  input: TInput
): Promise<AgentTask<TInput, TOutput>> {
  const agent = getAgent(agentType)
  const validator = getValidator(agentType)
  const inputHash = hashInput(input)

  const task: AgentTask<TInput, TOutput> = {
    id: randomUUID(),
    agentType,
    status: 'running',
    input,
    attempts: 0,
    maxAttempts: MAX_ATTEMPTS,
    startedAt: new Date().toISOString(),
  }

  let lastResult: AgentResult<TOutput> | null = null
  let lastValidation: ValidationResult | null = null

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    task.attempts = attempt

    try {
      lastResult = await agent.execute(input) as AgentResult<TOutput>

      if (!lastResult.success) {
        task.status = 'retrying'
        continue
      }

      // Validate if we have a validator
      if (validator && lastResult.data) {
        lastValidation = validator(lastResult.data)

        if (!lastValidation.valid) {
          task.status = 'retrying'
          // Record failure for learning
          await recordAgentEvent({
            agent_type: agentType,
            event_type: 'failure',
            input_hash: inputHash,
            output_snapshot: lastResult.data as Record<string, unknown>,
            feedback: `Validation errors: ${lastValidation.errors.join('; ')}`,
            confidence: 0,
          })
          continue
        }

        task.confidence = lastValidation.confidence
      } else {
        task.confidence = lastResult.confidence
      }

      // Success
      task.status = 'completed'
      task.output = lastResult.data
      task.completedAt = new Date().toISOString()

      // Record success
      await recordAgentEvent({
        agent_type: agentType,
        event_type: 'success',
        input_hash: inputHash,
        output_snapshot: (lastResult.data || {}) as Record<string, unknown>,
        confidence: task.confidence || lastResult.confidence,
      })

      return task
    } catch (err) {
      task.error = err instanceof Error ? err.message : String(err)
      task.status = 'retrying'
    }
  }

  // All attempts failed
  task.status = 'failed'
  task.completedAt = new Date().toISOString()
  task.error = task.error ||
    (lastValidation ? `Validation failed: ${lastValidation.errors.join('; ')}` : 'Unknown error')

  await recordAgentEvent({
    agent_type: agentType,
    event_type: 'failure',
    input_hash: inputHash,
    output_snapshot: { error: task.error },
    confidence: 0,
  })

  return task
}
