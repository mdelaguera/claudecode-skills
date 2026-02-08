-- Seed 18 Onboarding Task Templates
-- These are the default tasks that will be generated for each new employee
-- Run this AFTER creating tables and setting up defaults

-- ============================================================================
-- CLEAR EXISTING TEMPLATES (Optional - uncomment if re-seeding)
-- ============================================================================

-- DELETE FROM onboarding_task_templates;

-- ============================================================================
-- HR TASKS (6 tasks)
-- ============================================================================

INSERT INTO onboarding_task_templates (
  id, "taskName", description, "assignedTo", "dueInDays", category, priority, "isRequired", "order"
) VALUES
(
  'template_hr_001',
  'Complete I-9 Employment Eligibility Verification',
  'Fill out and submit Form I-9 with required identification documents to HR.',
  'EMPLOYEE',
  1,
  'HR',
  'CRITICAL',
  true,
  1
),
(
  'template_hr_002',
  'Complete W-4 Tax Withholding Form',
  'Fill out federal and state tax withholding forms.',
  'EMPLOYEE',
  1,
  'HR',
  'CRITICAL',
  true,
  2
),
(
  'template_hr_003',
  'Enroll in Benefits (Health, Dental, Vision)',
  'Review benefit options and complete enrollment through the HR portal.',
  'EMPLOYEE',
  7,
  'HR',
  'HIGH',
  true,
  3
),
(
  'template_hr_004',
  'Review and Sign Employee Handbook',
  'Read the employee handbook and acknowledge receipt.',
  'EMPLOYEE',
  3,
  'HR',
  'HIGH',
  true,
  4
),
(
  'template_hr_005',
  'Set Up Direct Deposit',
  'Provide banking information for payroll direct deposit.',
  'EMPLOYEE',
  5,
  'HR',
  'MEDIUM',
  true,
  5
),
(
  'template_hr_006',
  'Complete Emergency Contact Information',
  'Provide emergency contact details in the HR system.',
  'EMPLOYEE',
  3,
  'HR',
  'MEDIUM',
  true,
  6
);

-- ============================================================================
-- IT TASKS (4 tasks)
-- ============================================================================

INSERT INTO onboarding_task_templates (
  id, "taskName", description, "assignedTo", "dueInDays", category, priority, "isRequired", "order"
) VALUES
(
  'template_it_001',
  'Set Up Email Account and Access',
  'Create company email account and provide login credentials.',
  'IT',
  0,
  'IT',
  'CRITICAL',
  true,
  7
),
(
  'template_it_002',
  'Assign Equipment (Laptop, Phone, Badge)',
  'Issue necessary equipment and access badges to new employee.',
  'IT',
  0,
  'IT',
  'CRITICAL',
  true,
  8
),
(
  'template_it_003',
  'Grant System Access and Permissions',
  'Set up access to required systems, databases, and applications.',
  'IT',
  1,
  'IT',
  'HIGH',
  true,
  9
),
(
  'template_it_004',
  'Complete IT Security Training',
  'Review IT security policies and complete required training modules.',
  'EMPLOYEE',
  7,
  'IT',
  'HIGH',
  true,
  10
);

-- ============================================================================
-- COMPLIANCE TASKS (4 tasks)
-- ============================================================================

INSERT INTO onboarding_task_templates (
  id, "taskName", description, "assignedTo", "dueInDays", category, priority, "isRequired", "order"
) VALUES
(
  'template_comp_001',
  'Complete HIPAA Training and Certification',
  'Complete mandatory HIPAA privacy and security training.',
  'EMPLOYEE',
  7,
  'Compliance',
  'CRITICAL',
  true,
  11
),
(
  'template_comp_002',
  'Review and Sign Confidentiality Agreement',
  'Read and sign the confidentiality and non-disclosure agreement.',
  'EMPLOYEE',
  3,
  'Compliance',
  'CRITICAL',
  true,
  12
),
(
  'template_comp_003',
  'Complete Background Check Process',
  'Provide necessary information for background check completion.',
  'HR',
  0,
  'Compliance',
  'HIGH',
  true,
  13
),
(
  'template_comp_004',
  'Complete Workplace Safety Training',
  'Review workplace safety procedures and emergency protocols.',
  'EMPLOYEE',
  7,
  'Compliance',
  'HIGH',
  true,
  14
);

-- ============================================================================
-- TRAINING TASKS (4 tasks)
-- ============================================================================

INSERT INTO onboarding_task_templates (
  id, "taskName", description, "assignedTo", "dueInDays", category, priority, "isRequired", "order"
) VALUES
(
  'template_train_001',
  'Attend New Employee Orientation',
  'Attend the company-wide new employee orientation session.',
  'EMPLOYEE',
  3,
  'Training',
  'HIGH',
  true,
  15
),
(
  'template_train_002',
  'Schedule Meeting with Direct Manager',
  'Set up initial one-on-one meeting with your direct supervisor.',
  'MANAGER',
  1,
  'Training',
  'HIGH',
  true,
  16
),
(
  'template_train_003',
  'Complete Department-Specific Training',
  'Complete training modules specific to your department and role.',
  'EMPLOYEE',
  14,
  'Training',
  'MEDIUM',
  true,
  17
),
(
  'template_train_004',
  'Meet with Team Members',
  'Schedule introductory meetings with key team members and stakeholders.',
  'EMPLOYEE',
  7,
  'Training',
  'MEDIUM',
  false,
  18
);

-- ============================================================================
-- VERIFY TEMPLATES WERE INSERTED
-- ============================================================================

-- Check that all 18 templates were created
SELECT 
  category,
  COUNT(*) as task_count,
  STRING_AGG("taskName", ', ' ORDER BY "order") as tasks
FROM onboarding_task_templates
GROUP BY category
ORDER BY category;

-- Show summary
SELECT 
  COUNT(*) as total_templates,
  COUNT(CASE WHEN "isRequired" = true THEN 1 END) as required_tasks,
  COUNT(CASE WHEN priority = 'CRITICAL' THEN 1 END) as critical_tasks,
  COUNT(CASE WHEN priority = 'HIGH' THEN 1 END) as high_priority_tasks
FROM onboarding_task_templates;

-- ============================================================================
-- COMPLETE!
-- ============================================================================

-- 18 onboarding task templates have been created!
-- These will be used by the n8n workflow to generate personalized tasks for each new employee.
--
-- Task Breakdown:
-- - HR: 6 tasks (I-9, W-4, Benefits, Handbook, Direct Deposit, Emergency Contacts)
-- - IT: 4 tasks (Email, Equipment, System Access, Security Training)
-- - Compliance: 4 tasks (HIPAA, Confidentiality, Background Check, Safety)
-- - Training: 4 tasks (Orientation, Manager Meeting, Dept Training, Team Meetings)
