-- Migration 004: Agent Memory & AI Processing Tables
-- Supports the self-orchestrating agent system (Phase 2)

-- ═══════════════════════════════════════════════════════════════
-- Agent Memory Table — stores agent outputs, corrections, and
-- learning data for self-improvement loops
-- ═══════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS annmar_recr_agent_memory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  agent_type TEXT NOT NULL,                    -- 'resume-parser', 'screening', 'vetting-memo', 'matching', 'quality'
  event_type TEXT NOT NULL,                    -- 'success', 'failure', 'correction'
  input_hash TEXT NOT NULL,                    -- Hash for deduplication
  output_snapshot JSONB NOT NULL DEFAULT '{}', -- Full agent output for replay
  feedback TEXT,                               -- Admin correction feedback
  confidence DECIMAL(3,2) DEFAULT 0.00,        -- 0.00-1.00 confidence score
  task_id TEXT,                                -- Reference to AgentTask.id
  candidate_id UUID REFERENCES annmar_recr_candidate_profiles(id) ON DELETE SET NULL,
  job_id UUID REFERENCES annmar_recr_job_openings(id) ON DELETE SET NULL,
  model_used TEXT,                             -- 'gemini-1.5-flash', 'gemini-1.5-pro'
  token_usage JSONB,                           -- { prompt: N, completion: N }
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_annmar_recr_agent_memory_type
  ON annmar_recr_agent_memory (agent_type, event_type);

CREATE INDEX IF NOT EXISTS idx_annmar_recr_agent_memory_hash
  ON annmar_recr_agent_memory (input_hash);

CREATE INDEX IF NOT EXISTS idx_annmar_recr_agent_memory_created
  ON annmar_recr_agent_memory (created_at DESC);

-- ═══════════════════════════════════════════════════════════════
-- RLS Policies — admins only
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE annmar_recr_agent_memory ENABLE ROW LEVEL SECURITY;

-- Admins can read all agent memory
CREATE POLICY "annmar_recr_agent_memory_admin_read"
  ON annmar_recr_agent_memory FOR SELECT
  TO authenticated
  USING (annmar_recr_is_admin());

-- Service role (API routes) can insert
CREATE POLICY "annmar_recr_agent_memory_service_insert"
  ON annmar_recr_agent_memory FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Admins can update (for corrections)
CREATE POLICY "annmar_recr_agent_memory_admin_update"
  ON annmar_recr_agent_memory FOR UPDATE
  TO authenticated
  USING (annmar_recr_is_admin());
