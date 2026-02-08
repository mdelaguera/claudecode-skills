/**
 * Agent memory system for self-improvement.
 * Stores successful patterns, failures, and admin corrections
 * so agents can learn from past interactions.
 */

import { createAdminClient } from '@/lib/supabase/admin'
import { TABLE } from '@/lib/supabase/tables'
import type { AgentType, AgentMemoryEntry } from './types'

const MEMORY_TABLE = TABLE.agent_memory

/**
 * Record an agent event (success, failure, or correction).
 */
export async function recordAgentEvent(entry: AgentMemoryEntry): Promise<void> {
  try {
    const admin = createAdminClient()
    await admin.from(MEMORY_TABLE).insert({
      agent_type: entry.agent_type,
      event_type: entry.event_type,
      input_hash: entry.input_hash,
      output_snapshot: entry.output_snapshot,
      feedback: entry.feedback,
      confidence: entry.confidence,
    })
  } catch (err) {
    // Non-blocking — don't fail the agent if memory write fails
    console.error('[AgentMemory] Failed to record event:', err)
  }
}

/**
 * Retrieve past corrections for a given agent type.
 * Used to provide context for improved future outputs.
 */
export async function getRelevantCorrections(
  agentType: AgentType,
  limit = 5
): Promise<AgentMemoryEntry[]> {
  try {
    const admin = createAdminClient()
    const { data, error } = await admin
      .from(MEMORY_TABLE)
      .select('*')
      .eq('event_type', 'correction')
      .eq('agent_type', agentType)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error || !data) return []

    return data.map((row: Record<string, unknown>) => ({
      agent_type: agentType,
      event_type: 'correction' as const,
      input_hash: (row.input_hash as string) || '',
      output_snapshot: (row.output_snapshot as Record<string, unknown>) || {},
      feedback: row.feedback as string | undefined,
      confidence: (row.confidence as number) || 0,
      created_at: row.created_at as string,
    }))
  } catch {
    return []
  }
}

/**
 * Get agent performance stats (success rate, avg confidence).
 */
export async function getAgentStats(agentType: AgentType): Promise<{
  totalEvents: number
  successRate: number
  avgConfidence: number
}> {
  try {
    const admin = createAdminClient()

    const [{ count: totalCount }, { count: successCount }] = await Promise.all([
      admin
        .from(MEMORY_TABLE)
        .select('*', { count: 'exact', head: true })
        .eq('agent_type', agentType),
      admin
        .from(MEMORY_TABLE)
        .select('*', { count: 'exact', head: true })
        .eq('event_type', 'success')
        .eq('agent_type', agentType),
    ])

    const total = totalCount || 0
    const successes = successCount || 0

    return {
      totalEvents: total,
      successRate: total > 0 ? successes / total : 0,
      avgConfidence: 0,
    }
  } catch {
    return { totalEvents: 0, successRate: 0, avgConfidence: 0 }
  }
}

/**
 * Simple hash for input deduplication.
 */
export function hashInput(input: unknown): string {
  const str = JSON.stringify(input)
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const chr = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + chr
    hash |= 0
  }
  return `inp_${Math.abs(hash).toString(36)}`
}
