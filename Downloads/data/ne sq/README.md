# Human Resource Management System (HRMS) — Backend & MySQL 8+ Database

A complete, production-grade **Human Resource Management System (HRMS)** backend foundation built with **MySQL 8+** (`mysql2`) and **Node.js + Express.js**.

```
HRMS Frontend
      ↓
Node.js + Express REST API (Port 5000)
      ↓
mysql2 (Connection Pooling)
      ↓
MySQL 8+ Engine
      ↓
hrms_db
      ├── companies
      ├── departments
      ├── designations
      ├── work_locations
      ├── employees
      ├── user_credentials
      ├── employee_skills
      ├── employee_certifications
      ├── salary_components
      ├── salary_structures
      ├── employee_salary_components
      ├── attendance
      ├── time_off_types
      ├── time_off_allocations
      ├── time_off_requests
      └── payroll_runs
```

---

## 📋 Table of Contents

1. [Environment & Prerequisites](#environment--prerequisites)
2. [Project File Structure](#project-file-structure)
3. [MySQL Database Setup (Workbench / CLI)](#mysql-database-setup-workbench--cli)
4. [Node.js & Express REST API Setup](#nodejs--express-rest-api-setup)
5. [Database Architecture & Entity Relationships](#database-architecture--entity-relationships)
6. [Core Table Schemas & Foreign Key Cascade Rules](#core-table-schemas--foreign-key-cascade-rules)
7. [Salary & Payroll Mathematical Model](#salary--payroll-mathematical-model)
8. [Seeded Dataset & Expected Record Counts](#seeded-dataset--expected-record-counts)
9. [REST API Endpoint Catalog](#rest-api-endpoint-catalog)
10. [Data Integrity & Validation Suite](#data-integrity--validation-suite)

---

## 🛠 Environment & Prerequisites

- **Database**: MySQL 8.0+ / MySQL 8.4 LTS
- **Backend Runtime**: Node.js (v18+ or v22+)
- **Backend Framework**: Express.js 4.x
- **Database Driver**: `mysql2` (Connection Pool with Promise API)
- **Character Set**: `utf8mb4`
- **Collation**: `utf8mb4_unicode_ci`

---

## 📂 Project File Structure

```
├── 01_create_database.sql        # Database initialization with utf8mb4
├── 02_schema.sql                 # 16 Core tables, FKs, indexes & 5 views
├── 03_seed_data.sql              # Atomic transaction with realistic Indian demo data
├── 04_reset_data.sql             # Safe truncation (resets AUTO_INCREMENT, no safe-update error)
├── 05_validation.sql             # 32-point integrity check & backend query validation
├── package.json                  # Node.js dependencies (express, mysql2, cors, bcryptjs, morgan, dotenv)
├── .env.example                  # Environment template
├── .env                          # Local database & server configuration
├── server.js                     # Express server entry point
├── src/
│   ├── config/
│   │   └── db.js                 # mysql2 connection pool
│   ├── middleware/
│   │   └── errorHandler.js       # Centralized error handler (MySQL constraint mapping)
│   ├── controllers/
│   │   ├── authController.js     # User login & credential authentication
│   │   ├── employeeController.js # CRUD, cards, 360° profile, skills, certs
│   │   ├── departmentController.js # Departments with headcount
│   │   ├── designationController.js # Job titles by department
│   │   ├── locationController.js # Office campuses & branches
│   │   ├── attendanceController.js # Check-in/out, biometric logs, summaries
│   │   ├── timeOffController.js  # Leave types, allocations, requests, approvals
│   │   ├── salaryController.js   # Components, structures, 6-part calculations
│   │   └── payrollController.js  # Monthly payroll runs, summaries, payslips
│   └── routes/
│       ├── authRoutes.js
│       ├── employeeRoutes.js
│       ├── departmentRoutes.js
│       ├── designationRoutes.js
│       ├── locationRoutes.js
│       ├── attendanceRoutes.js
│       ├── timeOffRoutes.js
│       ├── salaryRoutes.js
│       ├── payrollRoutes.js
│       └── index.js              # Aggregated router (/api)
└── README.md                     # Documentation
```

---

## 🗄 MySQL Database Setup (Workbench / CLI)

### Method A: MySQL Workbench

1. Open **MySQL Workbench** and connect to your MySQL 8+ server.
2. Execute the SQL scripts in strict numerical order:
   - Run [`01_create_database.sql`](file:///c:/Users/Abishek/Downloads/ne%20sq/01_create_database.sql)
   - Run [`02_schema.sql`](file:///c:/Users/Abishek/Downloads/ne%20sq/02_schema.sql)
   - Run [`03_seed_data.sql`](file:///c:/Users/Abishek/Downloads/ne%20sq/03_seed_data.sql)
   - Run [`05_validation.sql`](file:///c:/Users/Abishek/Downloads/ne%20sq/05_validation.sql) to inspect the 32 automated verification results in the Result Grid.

### Method B: MySQL Command Line (CLI)

```bash
# 1. Initialize Database
mysql -u root -p < 01_create_database.sql

# 2. Build Schema, Tables, Constraints & Views
mysql -u root -p hrms_db < 02_schema.sql

# 3. Seed Dataset
mysql -u root -p hrms_db < 03_seed_data.sql

# 4. Run Test & Validation Suite
mysql -u root -p hrms_db < 05_validation.sql
```

### To Reset Data at Any Time:
```bash
mysql -u root -p hrms_db < 04_reset_data.sql
```

---

## 🚀 Node.js & Express REST API Setup

### 1. Configure Environment

Review or edit [`.env`](file:///c:/Users/Abishek/Downloads/ne%20sq/.env):

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=hrms_db
DB_CONNECTION_LIMIT=10
```

### 2. Start Backend Server

```bash
# Install dependencies (already initialized)
npm install

# Start Express REST API
npm start

# Or with live auto-reload
npm run dev
```

Server starts at: **`http://localhost:5000`**
Health check endpoint: **`http://localhost:5000/api/health`**

---

## 🏛 Database Architecture & Entity Relationships

```mermaid
erDiagram
    companies ||--o{ departments : "has"
    companies ||--o{ work_locations : "has"
    companies ||--o{ employees : "employs"
    departments ||--o{ designations : "defines"
    departments ||--o{ employees : "assigns"
    designations ||--o{ employees : "assigns"
    work_locations ||--o{ employees : "located at"
    employees ||--o{ employees : "manages (manager_id)"
    employees ||--|| user_credentials : "authenticates"
    employees ||--o{ employee_skills : "possesses"
    employees ||--o{ employee_certifications : "holds"
    employees ||--o{ salary_structures : "contracted"
    salary_structures ||--o{ employee_salary_components : "contains"
    salary_components ||--o{ employee_salary_components : "referenced in"
    employees ||--o{ attendance : "logs"
    time_off_types ||--o{ time_off_allocations : "categorizes"
    employees ||--o{ time_off_allocations : "allocated"
    time_off_types ||--o{ time_off_requests : "type of"
    employees ||--o{ time_off_requests : "submits"
    employees ||--o{ time_off_requests : "approves (approver_id)"
    employees ||--o{ payroll_runs : "receives"
    salary_structures ||--o{ payroll_runs : "calculated from"
```

---

## 📑 Core Table Schemas & Foreign Key Cascade Rules

| # | Table Name | Description | Key Foreign Key References & Actions |
|---|---|---|---|
| **1** | `companies` | Corporate enterprise master | None |
| **2** | `departments` | Functional divisions | `company_id` -> `companies(id)` [RESTRICT / CASCADE] |
| **3** | `designations` | Job roles / titles | `department_id` -> `departments(id)` [RESTRICT / CASCADE] |
| **4** | `work_locations` | Office branches / campuses | `company_id` -> `companies(id)` [RESTRICT / CASCADE] |
| **5** | `employees` | Demographic & employment master | `company_id`, `department_id`, `designation_id`, `location_id` [RESTRICT / CASCADE], `manager_id` -> `employees(id)` [SET NULL / CASCADE] |
| **6** | `user_credentials` | Login credentials (bcrypt hash, role) | `employee_id` -> `employees(id)` [CASCADE / CASCADE] |
| **7** | `employee_skills` | Skills, proficiencies, experience | `employee_id` -> `employees(id)` [CASCADE / CASCADE] |
| **8** | `employee_certifications`| Credentials, licenses, expiry | `employee_id` -> `employees(id)` [CASCADE / CASCADE] |
| **9** | `salary_components` | Basic, HRA, Allowance, Bonus, PF, PT | None |
| **10**| `salary_structures` | Monthly/yearly gross & net CTC | `employee_id` -> `employees(id)` [CASCADE / CASCADE] |
| **11**| `employee_salary_components`| Itemized calculations per structure | `salary_structure_id` -> `salary_structures(id)` [CASCADE], `salary_component_id` -> `salary_components(id)` [RESTRICT] |
| **12**| `attendance` | Daily check-in/out & work hours | `employee_id` -> `employees(id)` [RESTRICT / CASCADE] |
| **13**| `time_off_types` | PTO, Sick, Unpaid, WFH policies | None |
| **14**| `time_off_allocations` | Annual quota and balance tracking | `employee_id` -> `employees(id)` [CASCADE], `time_off_type_id` -> `time_off_types(id)` [RESTRICT] |
| **15**| `time_off_requests` | Applications, approver notes, status | `employee_id` -> `employees(id)` [RESTRICT], `time_off_type_id` -> `time_off_types(id)` [RESTRICT], `approver_id` -> `employees(id)` [SET NULL] |
| **16**| `payroll_runs` | Monthly payroll disbursements | `employee_id` -> `employees(id)` [RESTRICT], `salary_structure_id` -> `salary_structures(id)` [RESTRICT] |

---

## 💵 Salary & Payroll Mathematical Model

$$\begin{aligned}
\text{Basic Salary (Earning)} &= 50.00\% \times W \\
\text{HRA (Earning)} &= 40.00\% \times \text{Basic} = 20.00\% \times W \\
\text{Special Allowance (Earning)} &= 25.00\% \times W \\
\text{Performance Bonus (Earning)} &= 5.00\% \times W \\
\hline
\mathbf{\text{Gross Monthly Wage}} &= \mathbf{100.00\% \times W} \\
\\
\text{Provident Fund (PF) (Deduction)} &= 12.00\% \times \text{Basic} = 6.00\% \times W \\
\text{Professional Tax (Deduction)} &= ₹200.00 \\
\hline
\mathbf{\text{Total Deductions}} &= \mathbf{(0.06 \times W) + ₹200.00} \\
\mathbf{\text{Net In-Hand Salary}} &= \mathbf{\text{Gross Monthly Wage} - \text{Total Deductions}}
\end{aligned}$$

---

## 📊 Seeded Dataset & Expected Record Counts

| Table Name | Minimum Required | Seeded Count | Integrity Status |
| :--- | :--- | :--- | :--- |
| `companies` | 1+ | **1** | ✅ Exact match |
| `departments` | 6+ | **6** | ✅ Exact match |
| `designations` | 10+ | **10** | ✅ Exact match |
| `work_locations` | 4+ | **4** | ✅ Exact match |
| `employees` | 30 | **30** | ✅ Exact match |
| `user_credentials` | 30 | **30** | ✅ Exact match |
| `employee_skills` | 60+ | **88** | ✅ Exceeds requirement |
| `employee_certifications` | 15+ | **18** | ✅ Exceeds requirement |
| `salary_components` | 6 | **6** | ✅ Exact match |
| `salary_structures` | 30 | **30** | ✅ Exact match |
| `employee_salary_components` | 180 | **180** | ✅ Exact match (30 x 6) |
| `attendance` | 900 | **900** | ✅ Exact match (30 x 30) |
| `time_off_types` | 4 | **4** | ✅ Exact match |
| `time_off_allocations` | 120 | **120** | ✅ Exact match (30 x 4) |
| `time_off_requests` | 20+ | **25** | ✅ Exceeds requirement |
| `payroll_runs` | 30 | **30** | ✅ Exact match |

---

## 🔌 REST API Endpoint Catalog

### 1. Authentication & Session
- `POST /api/auth/login`: Authenticate with `login_id` + `password`
- `GET /api/auth/me/:employeeId`: Fetch active user profile

### 2. Employees Module
- `GET /api/employees`: List employee cards with filtering (`department_id`, `designation_id`, `location_id`, `employment_status`, `search`)
- `GET /api/employees/:id`: Complete 360° profile (demographics, manager, skills, certs, salary, leave balance, recent attendance)
- `POST /api/employees`: Create new employee (automatically provisions credentials and leave quotas)
- `PUT /api/employees/:id`: Update employee details
- `DELETE /api/employees/:id`: Delete employee record

### 3. Employee Skills & Certifications
- `GET /api/employees/:id/skills`: List employee skills
- `POST /api/employees/:id/skills`: Add skill
- `DELETE /api/employees/:id/skills/:skillId`: Remove skill
- `GET /api/employees/:id/certifications`: List certifications
- `POST /api/employees/:id/certifications`: Add certification
- `DELETE /api/employees/:id/certifications/:certId`: Remove certification

### 4. Organization Structure
- `GET /api/departments`: List all departments with headcount
- `GET /api/departments/:id`: Get department details
- `GET /api/designations`: List designations (supports `?department_id=`)
- `GET /api/designations/:id`: Get designation details
- `GET /api/work-locations`: List office branches and locations
- `GET /api/work-locations/:id`: Get location details

### 5. Attendance & Biometrics
- `GET /api/attendance`: Filter attendance logs by date, range, employee, or department
- `GET /api/attendance/summary`: Monthly metrics (present, absent, half-day, leave, total hours, overtime)
- `POST /api/attendance/check-in`: Biometric / web check-in
- `POST /api/attendance/check-out`: Check-out (automatically computes `work_hours` and `extra_hours`)
- `POST /api/attendance/mark`: Admin manual attendance update

### 6. Time-Off / Leave Management
- `GET /api/time-off/types`: List active leave policies (PTO, Sick, Unpaid, WFH)
- `GET /api/time-off/allocations`: Live leave balances per employee/year
- `GET /api/time-off/requests`: List leave requests with filters
- `POST /api/time-off/requests`: Submit leave request
- `PUT /api/time-off/requests/:id/approve`: Approve leave request (automatically updates allocation balance)
- `PUT /api/time-off/requests/:id/reject`: Reject leave request

### 7. Salary & Compensation
- `GET /api/salary/components`: List master salary components
- `GET /api/salary/structures`: List employee salary structures
- `POST /api/salary/structures`: Create/assign salary structure (automatically calculates the 6 statutory component breakdowns)

### 8. Payroll Processing
- `GET /api/payroll`: Monthly payroll disbursements (supports `?month=10&year=2025`)
- `GET /api/payroll/summary`: High-level payroll metrics (total gross, deductions, net)
- `GET /api/payroll/:id`: Full payslip breakdown with itemized earnings & deductions
- `POST /api/payroll/generate`: Run batch payroll for all active employees

---

## 🔒 Default Seed Credentials

- **Demo Password**: `Hrms@2025`
- **Super Admin**: `emp001` (Arjun Kumar - Project Manager)
- **HR Manager**: `emp002` (Priya Sharma - HR Manager)
- **Employee**: `emp006` (Ananya Rao - Senior Software Engineer)
