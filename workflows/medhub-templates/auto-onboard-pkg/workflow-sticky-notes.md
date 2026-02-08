# n8n Workflow Sticky Notes

Copy these notes into Sticky Notes in your n8n workflow for quick reference.

---

## 📌 STICKY NOTE 1: Quick Setup Guide

```
🚀 EMPLOYEE ONBOARDING WORKFLOW
================================

⚙️ SETUP CHECKLIST:
□ Supabase credentials configured (service_role key)
□ Gmail credentials connected
□ Task templates seeded (18 templates)
□ Database defaults set (ID & timestamps)
□ Webhook activated

🔑 REQUIRED CREDENTIALS:
• Supabase: service_role key (NOT anon key!)
• Gmail: OAuth2 or Service Account

📊 WORKFLOW: 7 Nodes
1. Webhook → 2. Create User → 3. Query Templates
4. Generate Tasks → 5. Create Tasks → 6. Aggregate
7. Prepare HTML → 8. Send Email

⚠️ COMMON ISSUES:
• "Permission denied" = Wrong API key (use service_role)
• "null value in id" = Run fix-id-defaults.sql
• "null value in updatedAt" = Run fix-timestamp-defaults.sql
• 18 emails sent = Missing Aggregate node

📧 SUPPORT: See workflow-package-guide.md
```

---

## 📌 STICKY NOTE 2: Node 1 - Webhook

```
📥 NEW EMPLOYEE WEBHOOK
=======================

PURPOSE: Receives form data

SETTINGS:
• HTTP Method: POST
• Path: new-employee
• Response: When Last Node Finishes

REQUIRED FIELDS:
• userId (unique ID)
• name
• email
• role (ADMIN/PROVIDER/STAFF)
• department
• position
• hireDate (YYYY-MM-DD)

OPTIONAL FIELDS:
• dateOfBirth, phone, address
• city, state, zip
• emergencyContact, emergencyPhone

TEST: Click "Listen for Test Event"
URL: Copy webhook URL for your form
```

---

## 📌 STICKY NOTE 3: Node 2 - Create User

```
👤 CREATE USER
==============

PURPOSE: Insert user into database

CREDENTIALS: Supabase (service_role)

SETTINGS:
• Resource: Row
• Operation: Create
• Table: users
• Data: Define Below for Each Column

IMPORTANT:
❌ DO NOT include: id, createdAt, updatedAt
❌ DO NOT include: managerId (causes FK error)
✅ Include all form fields

FIELDS TO MAP:
id → {{ $json.body.userId }}
email → {{ $json.body.email }}
name → {{ $json.body.name }}
role → {{ $json.body.role }}
department → {{ $json.body.department }}
position → {{ $json.body.position }}
hireDate → {{ $json.body.hireDate }}
(+ all contact fields)
```

---

## 📌 STICKY NOTE 4: Node 3 - Query Templates

```
📋 QUERY ONBOARDING TASK TEMPLATES
===================================

PURPOSE: Fetch all task templates

CREDENTIALS: Supabase (service_role)

SETTINGS:
• Resource: Row
• Operation: Get All
• Table: onboarding_task_templates
• Return All: true

NO FILTERS NEEDED

OUTPUT: 18 task templates
(HR, IT, Compliance, Training)

TROUBLESHOOTING:
• No output? Run seed-task-templates.sql
• Check table has 18 rows in Supabase
```

---

## 📌 STICKY NOTE 5: Node 4 - Generate Tasks

```
⚙️ GENERATE TASKS WITH DUE DATES
=================================

PURPOSE: Calculate due dates for tasks

TYPE: Code (JavaScript)
MODE: Run Once for All Items

WHAT IT DOES:
• Gets user data from Create User node
• Gets templates from previous node
• Calculates due dates (hireDate + dueInDays)
• Assigns tasks to employee/manager/HR/IT
• Outputs 18 task objects

KEY VARIABLES:
• userData = $('Create user').item.json
• templates = $input.all()
• dueDate = hireDate + template.dueInDays

OUTPUT: Array of 18 tasks with:
userId, taskName, description, assignedTo,
dueDate, status, category, priority
```

---

## 📌 STICKY NOTE 6: Node 5 - Create Tasks

```
✅ CREATE ONBOARDING TASKS
==========================

PURPOSE: Insert tasks into database

CREDENTIALS: Supabase (service_role)

SETTINGS:
• Resource: Row
• Operation: Create
• Table: onboarding_tasks
• Data: Define Below for Each Column

FIELDS TO MAP:
userId → {{ $json.userId }}
taskName → {{ $json.taskName }}
description → {{ $json.description }}
assignedTo → {{ $json.assignedTo }}
assignedToUserId → {{ $json.assignedToUserId }}
dueDate → {{ $json.dueDate }}
status → {{ $json.status }}
category → {{ $json.category }}
priority → {{ $json.priority }}

IMPORTANT:
❌ DO NOT include: id, createdAt, updatedAt
❌ DO NOT include: completedDate, notes

OUTPUT: 18 created tasks
```

---

## 📌 STICKY NOTE 7: Node 6 - Aggregate Tasks

```
📦 AGGREGATE TASKS
==================

PURPOSE: Combine 18 tasks into 1 item
(Prevents 18 duplicate emails!)

TYPE: Item Lists

SETTINGS:
• Operation: Aggregate Items
• Aggregate: All Items Data (Into a List)
• Put Output in Field: data

WHY NEEDED:
Without this, the email node executes
18 times (once per task).

With this, email node executes once
with all tasks in $json.data array.

OUTPUT: Single item with:
{ data: [task1, task2, ... task18] }
```

---

## 📌 STICKY NOTE 8: Node 7 - Prepare HTML

```
🎨 PREPARE EMAIL HTML
=====================

PURPOSE: Generate dynamic email HTML

TYPE: Code (JavaScript)
MODE: Run Once for All Items

WHAT IT DOES:
• Gets user data from Create User
• Gets aggregated tasks from previous node
• Filters top 4 CRITICAL tasks
• Formats dates as MM-DD-YYYY
• Generates beautiful HTML email

KEY FUNCTIONS:
• formatDate() - Formats as MM-DD-YYYY
• taskHTML - Loops through top 4 tasks
• emailHTML - Complete email template

OUTPUT:
{
  email: user email,
  subject: "Welcome to MedStaff Connect!",
  html: complete HTML string,
  taskCount: 18
}

CUSTOMIZE:
• Change .slice(0, 4) to show more/less tasks
• Edit emailHTML template for branding
```

---

## 📌 STICKY NOTE 9: Node 8 - Send Email

```
📧 SEND WELCOME EMAIL
=====================

PURPOSE: Send email to new employee

CREDENTIALS: Gmail (OAuth2)

SETTINGS:
• Resource: Message
• Operation: Send

FIELDS:
To → {{ $json.email }}
Subject → {{ $json.subject }}
Message (HTML) → {{ $json.html }}
CC → michael@nuworldagency.com (optional)

IMPORTANT:
• Email uses pre-generated HTML from Node 7
• Shows top 4 CRITICAL tasks
• Includes sign-in instructions
• Links to dashboard

TROUBLESHOOTING:
• No email? Check spam folder
• Check Gmail credentials connected
• Verify email address in test data
```

---

## 📌 STICKY NOTE 10: Troubleshooting

```
🐛 QUICK TROUBLESHOOTING
========================

ERROR: "permission denied for schema public"
FIX: Use service_role key (not anon key)

ERROR: "null value in column id"
FIX: Run fix-id-defaults.sql in Supabase

ERROR: "null value in column updatedAt"
FIX: Run fix-timestamp-defaults.sql

ERROR: "violates foreign key constraint managerId"
FIX: Remove managerId field from Create User

ERROR: "Referenced node doesn't exist"
FIX: Use $node[0].json or exact node name

ERROR: "No items to process"
FIX: Check previous node executed successfully

ERROR: 18 emails sent
FIX: Add Aggregate Tasks node before email

ERROR: "No output data returned" (Query Templates)
FIX: Run seed-task-templates.sql (18 templates)

📚 FULL GUIDE: workflow-package-guide.md
```

---

## 📌 STICKY NOTE 11: Database Schema

```
🗄️ DATABASE TABLES
==================

USERS TABLE:
• id (TEXT, PK, auto-generated)
• email (TEXT, unique)
• name (TEXT)
• role (ENUM: ADMIN/PROVIDER/STAFF)
• department, position, hireDate
• dateOfBirth, phone, address
• city, state, zip
• emergencyContact, emergencyPhone
• createdAt, updatedAt (auto)

ONBOARDING_TASKS TABLE:
• id (TEXT, PK, auto-generated)
• userId (FK to users.id)
• taskName, description
• assignedTo (ENUM)
• assignedToUserId
• dueDate, completedDate
• status (ENUM: PENDING/IN_PROGRESS/COMPLETED)
• category, priority
• notes
• createdAt, updatedAt (auto)

ONBOARDING_TASK_TEMPLATES:
• id, taskName, description
• assignedTo, dueInDays
• category, priority
• isRequired, order
```

---

## 📌 STICKY NOTE 12: Testing Checklist

```
✅ TESTING CHECKLIST
====================

BEFORE GOING LIVE:

□ Webhook URL copied and saved
□ Test form submission works
□ User created in Supabase users table
□ 18 tasks created in onboarding_tasks
□ Welcome email received (only 1)
□ Email shows 4 critical tasks
□ Dates formatted as MM-DD-YYYY
□ Dashboard link works
□ No errors in execution log

TEST DATA:
userId: user_test123
name: Test Employee
email: your-test-email@gmail.com
role: STAFF
department: Medical
position: Test Position
hireDate: 2025-10-15
(+ all other fields)

VERIFY IN SUPABASE:
• Table Editor → users (1 new row)
• Table Editor → onboarding_tasks (18 rows)

VERIFY IN GMAIL:
• Check inbox for welcome email
• Verify 4 tasks displayed
• Check dates are MM-DD-YYYY
```

---

## 📌 STICKY NOTE 13: Customization Tips

```
🎨 CUSTOMIZATION QUICK TIPS
===========================

CHANGE TASK TEMPLATES:
→ Supabase → onboarding_task_templates
→ Edit rows or add new ones

CHANGE EMAIL CONTENT:
→ Node 7: Prepare Email HTML
→ Edit emailHTML variable

CHANGE NUMBER OF TASKS IN EMAIL:
→ Node 7: Line with .slice(0, 4)
→ Change 4 to your number
→ Update: tasks.length - 4

CHANGE EMAIL SENDER:
→ Node 8: Send Welcome Email
→ Update From Name field

CHANGE DATE FORMAT:
→ Node 7: formatDate() function
→ Modify return statement

ADD MORE FIELDS:
→ Node 2: Create User
→ Add new field mappings
→ Update database schema first

CHANGE PRIORITY FILTER:
→ Node 7: .filter(t => t.priority === 'CRITICAL')
→ Change to HIGH, MEDIUM, or remove filter
```

---

## How to Use These Sticky Notes

1. **In n8n workflow editor:**
   - Right-click on canvas
   - Select "Add Sticky Note"
   - Copy/paste the content from above
   - Position near relevant nodes

2. **Recommended layout:**
   - Sticky Note 1 (Quick Setup) - Top left corner
   - Sticky Notes 2-9 - Next to each corresponding node
   - Sticky Note 10 (Troubleshooting) - Bottom left
   - Sticky Note 11 (Database) - Bottom center
   - Sticky Note 12 (Testing) - Bottom right
   - Sticky Note 13 (Customization) - Top right

3. **Color coding (optional):**
   - Setup/Config notes: Blue
   - Node instructions: Yellow
   - Troubleshooting: Red
   - Reference info: Green
