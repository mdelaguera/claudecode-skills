-- Fix Timestamp Default Values for n8n Compatibility
-- This ensures createdAt and updatedAt are automatically set
-- Run this AFTER creating the tables with database-schema.sql

-- ============================================================================
-- SET DEFAULT VALUES FOR TIMESTAMP COLUMNS
-- ============================================================================

-- Users table: Set timestamp defaults
ALTER TABLE users 
  ALTER COLUMN "createdAt" SET DEFAULT NOW();

ALTER TABLE users 
  ALTER COLUMN "updatedAt" SET DEFAULT NOW();

-- Onboarding Task Templates table: Set timestamp defaults
ALTER TABLE onboarding_task_templates 
  ALTER COLUMN "createdAt" SET DEFAULT NOW();

ALTER TABLE onboarding_task_templates 
  ALTER COLUMN "updatedAt" SET DEFAULT NOW();

-- Onboarding Tasks table: Set timestamp defaults
ALTER TABLE onboarding_tasks 
  ALTER COLUMN "createdAt" SET DEFAULT NOW();

ALTER TABLE onboarding_tasks 
  ALTER COLUMN "updatedAt" SET DEFAULT NOW();

-- ============================================================================
-- VERIFY DEFAULTS ARE SET
-- ============================================================================

-- Check that timestamp defaults are now set
SELECT 
  table_name,
  column_name,
  column_default,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('users', 'onboarding_task_templates', 'onboarding_tasks')
  AND column_name IN ('createdAt', 'updatedAt')
ORDER BY table_name, column_name;

-- ============================================================================
-- TEST TIMESTAMP GENERATION (Optional)
-- ============================================================================

-- Uncomment to test that timestamps are generated automatically:
-- INSERT INTO users (id, email, name, role) 
-- VALUES ('test_123', 'timestamp-test@example.com', 'Timestamp Test', 'STAFF');
-- 
-- SELECT id, email, "createdAt", "updatedAt" 
-- FROM users 
-- WHERE email = 'timestamp-test@example.com';
-- 
-- DELETE FROM users WHERE email = 'timestamp-test@example.com';

-- ============================================================================
-- COMPLETE!
-- ============================================================================

-- Your tables now have automatic timestamp generation!
-- When n8n creates records, createdAt and updatedAt will be set automatically.
-- The updatedAt trigger (from database-schema.sql) will update this field on every UPDATE.
