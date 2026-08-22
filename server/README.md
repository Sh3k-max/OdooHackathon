# HRMS Backend API - Authentication, Verification & Management

Enterprise-grade Backend Service built for the Odoo Hackathon HR Management System.

## 🚀 Key Highlights & Architecture

- **Stack**: Express.js + TypeScript + Node.js (Port 5000)
- **Authentication**: JWT Bearer Tokens + `bcryptjs` password hashing + Role-Based Access Control (RBAC: `hr` vs `employee`).
- **Verification Engine**:
  - 6-digit OTP verification for Company HR registration & Password Recovery.
  - Government and Banking Document Validation (Indian PAN `[A-Z]{5}[0-9]{4}[A-Z]`, IFSC `[A-Z]{4}0[A-Z0-9]{6}`, 12-digit UAN, Bank Accounts).
  - Standardized Employee Login ID format builder & validator (`[Prefix][NameCode][Year][Serial]`).
  - Real-time Security & Authentication Audit Logs with IP, timestamps, and event categorization.
- **Pre-seeded Hackathon Demo Data**:
  - Company: **Odoo India** (Prefix: `OI`)
  - HR Admin: `hr@odooindia.com` / `adminPassword123`
  - Employee: `OIJODO20220001` (John Doe) / `tempPassword123` (Triggers first-login password change flow)
  - Preloaded Attendance Logs & Time-off Requests.

---

## 📡 API Endpoints Reference

### 1. Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register-company` | Register new Company + HR, generates 6-digit OTP | No |
| `POST` | `/api/auth/verify-registration` | Verify 6-digit OTP to activate company account | No |
| `POST` | `/api/auth/login` | Unified login (HR Email or Employee Login ID) | No |
| `POST` | `/api/auth/change-temp-password` | Enforce password reset on first employee login | No / Yes |
| `POST` | `/api/auth/send-otp` | Generate & send verification OTP for email/reset | No |
| `POST` | `/api/auth/verify-otp` | Validate 6-digit OTP code | No |
| `POST` | `/api/auth/reset-password` | Reset password using verified OTP | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile & permissions | `Bearer Token` |

### 2. Verification & Audit Trail (`/api/verification`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/verification/validate-login-id` | Validate Login ID format or compute standard ID | No |
| `POST` | `/api/verification/verify-document` | Validate PAN, IFSC, UAN, Bank Account format | No / Yes |
| `GET` | `/api/verification/audit-logs` | Retrieve live security audit log trail | `HR Admin` |

### 3. Employee Management (`/api/employees`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/employees` | List company employees (search, department filter) | No / Yes |
| `GET` | `/api/employees/:id` | Get employee profile details | `Bearer Token` |
| `POST` | `/api/employees` | Onboard employee (auto-generates Login ID & temp pass) | `HR Admin` |
| `PUT` | `/api/employees/:id` | Update profile / salary / private information | `Bearer Token` |
| `DELETE` | `/api/employees/:id` | Delete employee record | `HR Admin` |

### 4. Attendance Systray (`/api/attendance`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/attendance` | Get attendance logs | No / Yes |
| `POST` | `/api/attendance/check-in` | Record employee check-in time | `Bearer Token` |
| `POST` | `/api/attendance/check-out` | Record employee check-out & compute working duration | `Bearer Token` |

### 5. Time-Off & Leaves (`/api/timeoff`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/timeoff` | List leave requests | No / Yes |
| `POST` | `/api/timeoff` | Submit new leave application | `Bearer Token` |
| `PATCH` | `/api/timeoff/:id/status` | Approve or Reject leave request | `HR Admin` |

---

## 🏃 Running the Application

### Start Backend Server:
```bash
cd server
npm run dev
# or from project root:
npm run server
```

### Run Automated Backend Test Suite (23 Tests):
```bash
cd server
npm run test:api
# or from project root:
npm run test:backend
```

### Start Frontend Dashboard:
```bash
npm run dev
```
Front-end will be live at `http://localhost:5173`.
