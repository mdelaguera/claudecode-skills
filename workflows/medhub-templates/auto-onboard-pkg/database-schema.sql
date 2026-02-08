-- MedHub Employee Onboarding - Database Schema
-- For Supabase PostgreSQL
-- Version: 1.0.0

-- ============================================================================
-- USERS TABLE (Consolidated User + Employee)
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'STAFF',
  
  -- Staff/Employee fields
  department TEXT,
  position TEXT,
  "hireDate" TIMESTAMP,
  "managerId" TEXT,
  
  -- Contact fields
  "dateOfBirth" TIMESTAMP,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,
  "emergencyContact" TEXT,
  "emergencyPhone" TEXT,
  
  -- Timestamps
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  
  -- Foreign keys
  CONSTRAINT "users_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for users table
CREATE INDEX IF NOT EXISTS "users_email_idx" ON users(email);
CREATE INDEX IF NOT EXISTS "users_role_idx" ON users(role);
CREATE INDEX IF NOT EXISTS "users_managerId_idx" ON users("managerId");
CREATE INDEX IF NOT EXISTS "users_department_idx" ON users(department);

-- ============================================================================
-- ONBOARDING TASK TEMPLATES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS onboarding_task_templates (
  id TEXT PRIMARY KEY,
  "taskName" TEXT NOT NULL,
  description TEXT,
  "assignedTo" TEXT NOT NULL,
  "dueInDays" INTEGER NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'MEDIUM',
  "isRequired" BOOLEAN NOT NULL DEFAULT true,
  "order" INTEGER NOT NULL DEFAULT 0,
  
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes for onboarding_task_templates
CREATE INDEX IF NOT EXISTS "onboarding_task_templates_category_idx" ON onboarding_task_templates(category);
CREATE INDEX IF NOT EXISTS "onboarding_task_templates_assignedTo_idx" ON onboarding_task_templates("assignedTo");

-- ============================================================================
-- ONBOARDING TASKS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS onboarding_tasks (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "taskName" TEXT NOT NULL,
  description TEXT,
  "assignedTo" TEXT NOT NULL,
  "assignedToUserId" TEXT,
  "dueDate" TIMESTAMP NOT NULL,
  "completedDate" TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'PENDING',
  category TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'MEDIUM',
  notes TEXT,
  
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  
  -- Foreign keys
  CONSTRAINT "onboarding_tasks_userId_fkey" FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for onboarding_tasks
CREATE INDEX IF NOT EXISTS "onboarding_tasks_userId_idx" ON onboarding_tasks("userId");
CREATE INDEX IF NOT EXISTS "onboarding_tasks_status_idx" ON onboarding_tasks(status);
CREATE INDEX IF NOT EXISTS "onboarding_tasks_dueDate_idx" ON onboarding_tasks("dueDate");

-- ============================================================================
-- ENUMS (Implemented as CHECK constraints)
-- ============================================================================

-- User Role constraint
ALTER TABLE users ADD CONSTRAINT "users_role_check" 
  CHECK (role IN ('ADMIN', 'PROVIDER', 'STAFF', 'PATIENT'));

-- Onboarding Task Assignee constraint
ALTER TABLE onboarding_task_templates ADD CONSTRAINT "onboarding_task_templates_assignedTo_check"
  CHECK ("assignedTo" IN ('EMPLOYEE', 'MANAGER', 'HR', 'IT', 'ADMIN'));

ALTER TABLE onboarding_tasks ADD CONSTRAINT "onboarding_tasks_assignedTo_check"
  CHECK ("assignedTo" IN ('EMPLOYEE', 'MANAGER', 'HR', 'IT', 'ADMIN'));

-- Task Priority constraint
ALTER TABLE onboarding_task_templates ADD CONSTRAINT "onboarding_task_templates_priority_check"
  CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'));

ALTER TABLE onboarding_tasks ADD CONSTRAINT "onboarding_tasks_priority_check"
  CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'));

-- Onboarding Task Status constraint
ALTER TABLE onboarding_tasks ADD CONSTRAINT "onboarding_tasks_status_check"
  CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED', 'OVERDUE'));

-- ============================================================================
-- TRIGGER FOR UPDATED_AT
-- ============================================================================

-- Function to update updatedAt timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to users table
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to onboarding_task_templates table
CREATE TRIGGER update_onboarding_task_templates_updated_at
  BEFORE UPDATE ON onboarding_task_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to onboarding_tasks table
CREATE TRIGGER update_onboarding_tasks_updated_at
  BEFORE UPDATE ON onboarding_tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- COMPLETE!
-- ============================================================================

-- Verify tables were created
SELECT 
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
  AND table_name IN ('users', 'onboarding_task_templates', 'onboarding_tasks')
ORDER BY table_name;
