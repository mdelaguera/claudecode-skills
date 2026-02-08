-- Fix ID Default Values for n8n Compatibility
-- This sets up automatic ID generation using gen_random_uuid()
-- Run this AFTER creating the tables with database-schema.sql

-- ============================================================================
-- ENABLE UUID EXTENSION
-- ============================================================================

-- Enable the pgcrypto extension for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- SET DEFAULT VALUES FOR ID COLUMNS
-- ============================================================================

-- Users table: Generate random text ID
ALTER TABLE users 
  ALTER COLUMN id SET DEFAULT 'user_' || encode(gen_random_bytes(8), 'hex');

-- Onboarding Task Templates table: Generate random text ID
ALTER TABLE onboarding_task_templates 
  ALTER COLUMN id SET DEFAULT 'template_' || encode(gen_random_bytes(8), 'hex');

-- Onboarding Tasks table: Generate random text ID
ALTER TABLE onboarding_tasks 
  ALTER COLUMN id SET DEFAULT 'task_' || encode(gen_random_bytes(8), 'hex');

-- ============================================================================
-- VERIFY DEFAULTS ARE SET
-- ============================================================================

-- Check that defaults are now set
SELECT 
  table_name,
  column_name,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('users', 'onboarding_task_templates', 'onboarding_tasks')
  AND column_name = 'id'
ORDER BY table_name;

-- ============================================================================
-- TEST ID GENERATION (Optional)
-- ============================================================================

-- Uncomment to test that IDs are generated automatically:
-- INSERT INTO users (email, name, role) VALUES ('test@example.com', 'Test User', 'STAFF');
-- SELECT id, email, name FROM users WHERE email = 'test@example.com';
-- DELETE FROM users WHERE email = 'test@example.com';

-- ============================================================================
-- COMPLETE!
-- ============================================================================

-- Your tables now have automatic ID generation!
-- When n8n creates records without specifying an ID, one will be generated automatically.
