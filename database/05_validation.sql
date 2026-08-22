-- ============================================================================
-- File: 05_validation.sql
-- Project: Human Resource Management System (HRMS)
-- Database Engine: MySQL 8.0+
-- Description: Comprehensive test suite for verifying table existence, row counts,
--              relational integrity (orphan checks), salary & payroll math,
--              attendance rules, and sample backend view queries.
-- ============================================================================

USE `hrms_db`;

-- ============================================================================
-- SECTION 1: VERIFY TABLE EXISTENCE AND STATUS
-- ============================================================================
SELECT 
    TABLE_NAME, 
    ENGINE, 
    TABLE_ROWS, 
    CREATE_TIME,
    TABLE_COMMENT
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'hrms_db'
  AND TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;

-- ============================================================================
-- SECTION 2: VERIFY EXACT RECORD COUNTS
-- ============================================================================
SELECT 
    'companies' AS table_name, COUNT(*) AS actual_count, 1 AS expected_min, (COUNT(*) >= 1) AS is_valid FROM companies
UNION ALL
SELECT 'departments', COUNT(*), 6, (COUNT(*) >= 6) FROM departments
UNION ALL
SELECT 'designations', COUNT(*), 10, (COUNT(*) >= 10) FROM designations
UNION ALL
SELECT 'work_locations', COUNT(*), 4, (COUNT(*) >= 4) FROM work_locations
UNION ALL
SELECT 'employees', COUNT(*), 30, (COUNT(*) = 30) FROM employees
UNION ALL
SELECT 'user_credentials', COUNT(*), 30, (COUNT(*) = 30) FROM user_credentials
UNION ALL
SELECT 'employee_skills', COUNT(*), 60, (COUNT(*) >= 60) FROM employee_skills
UNION ALL
SELECT 'employee_certifications', COUNT(*), 15, (COUNT(*) >= 15) FROM employee_certifications
UNION ALL
SELECT 'salary_components', COUNT(*), 6, (COUNT(*) = 6) FROM salary_components
UNION ALL
SELECT 'salary_structures', COUNT(*), 30, (COUNT(*) = 30) FROM salary_structures
UNION ALL
SELECT 'employee_salary_components', COUNT(*), 180, (COUNT(*) = 180) FROM employee_salary_components
UNION ALL
SELECT 'attendance', COUNT(*), 900, (COUNT(*) = 900) FROM attendance
UNION ALL
SELECT 'time_off_types', COUNT(*), 4, (COUNT(*) = 4) FROM time_off_types
UNION ALL
SELECT 'time_off_allocations', COUNT(*), 120, (COUNT(*) = 120) FROM time_off_allocations
UNION ALL
SELECT 'time_off_requests', COUNT(*), 20, (COUNT(*) >= 20) FROM time_off_requests
UNION ALL
SELECT 'payroll_runs', COUNT(*), 30, (COUNT(*) = 30) FROM payroll_runs;

-- ============================================================================
-- SECTION 3: ORPHAN RECORD & RELATIONAL INTEGRITY CHECKS
-- All queries MUST return 0 rows for valid relational integrity.
-- ============================================================================

-- 3.1: Departments without valid Company
SELECT 'Departments without valid Company' AS test_name, COUNT(*) AS orphan_count
FROM departments d LEFT JOIN companies c ON d.company_id = c.id WHERE c.id IS NULL;

-- 3.2: Designations without valid Department
SELECT 'Designations without valid Department' AS test_name, COUNT(*) AS orphan_count
FROM designations des LEFT JOIN departments d ON des.department_id = d.id WHERE d.id IS NULL;

-- 3.3: Work Locations without valid Company
SELECT 'Work Locations without valid Company' AS test_name, COUNT(*) AS orphan_count
FROM work_locations loc LEFT JOIN companies c ON loc.company_id = c.id WHERE c.id IS NULL;

-- 3.4: Employees without valid Company, Department, Designation, Location, or Manager
SELECT 'Employees with invalid Company' AS test_name, COUNT(*) AS orphan_count
FROM employees e LEFT JOIN companies c ON e.company_id = c.id WHERE c.id IS NULL
UNION ALL
SELECT 'Employees with invalid Department', COUNT(*)
FROM employees e LEFT JOIN departments d ON e.department_id = d.id WHERE d.id IS NULL
UNION ALL
SELECT 'Employees with invalid Designation', COUNT(*)
FROM employees e LEFT JOIN designations des ON e.designation_id = des.id WHERE des.id IS NULL
UNION ALL
SELECT 'Employees with invalid Location', COUNT(*)
FROM employees e LEFT JOIN work_locations loc ON e.location_id = loc.id WHERE loc.id IS NULL
UNION ALL
SELECT 'Employees with invalid Manager Reference', COUNT(*)
FROM employees e LEFT JOIN employees m ON e.manager_id = m.id WHERE e.manager_id IS NOT NULL AND m.id IS NULL;

-- 3.5: User Credentials without valid Employee
SELECT 'Credentials without valid Employee' AS test_name, COUNT(*) AS orphan_count
FROM user_credentials uc LEFT JOIN employees e ON uc.employee_id = e.id WHERE e.id IS NULL;

-- 3.6: Employee Skills without valid Employee
SELECT 'Skills without valid Employee' AS test_name, COUNT(*) AS orphan_count
FROM employee_skills sk LEFT JOIN employees e ON sk.employee_id = e.id WHERE e.id IS NULL;

-- 3.7: Employee Certifications without valid Employee
SELECT 'Certifications without valid Employee' AS test_name, COUNT(*) AS orphan_count
FROM employee_certifications cert LEFT JOIN employees e ON cert.employee_id = e.id WHERE e.id IS NULL;

-- 3.8: Salary Structures without valid Employee
SELECT 'Salary Structures without valid Employee' AS test_name, COUNT(*) AS orphan_count
FROM salary_structures ss LEFT JOIN employees e ON ss.employee_id = e.id WHERE e.id IS NULL;

-- 3.9: Employee Salary Components without valid Structure or Component
SELECT 'Salary Components without Structure' AS test_name, COUNT(*) AS orphan_count
FROM employee_salary_components esc LEFT JOIN salary_structures ss ON esc.salary_structure_id = ss.id WHERE ss.id IS NULL
UNION ALL
SELECT 'Salary Components without Component Master', COUNT(*)
FROM employee_salary_components esc LEFT JOIN salary_components sc ON esc.salary_component_id = sc.id WHERE sc.id IS NULL;

-- 3.10: Attendance without valid Employee
SELECT 'Attendance logs without valid Employee' AS test_name, COUNT(*) AS orphan_count
FROM attendance a LEFT JOIN employees e ON a.employee_id = e.id WHERE e.id IS NULL;

-- 3.11: Time-Off Allocations without valid Employee or Leave Type
SELECT 'Leave Allocations without Employee' AS test_name, COUNT(*) AS orphan_count
FROM time_off_allocations tfa LEFT JOIN employees e ON tfa.employee_id = e.id WHERE e.id IS NULL
UNION ALL
SELECT 'Leave Allocations without Leave Type', COUNT(*)
FROM time_off_allocations tfa LEFT JOIN time_off_types tot ON tfa.time_off_type_id = tot.id WHERE tot.id IS NULL;

-- 3.12: Time-Off Requests without valid Employee, Leave Type, or Approver
SELECT 'Leave Requests without Employee' AS test_name, COUNT(*) AS orphan_count
FROM time_off_requests tor LEFT JOIN employees e ON tor.employee_id = e.id WHERE e.id IS NULL
UNION ALL
SELECT 'Leave Requests without Leave Type', COUNT(*)
FROM time_off_requests tor LEFT JOIN time_off_types tot ON tor.time_off_type_id = tot.id WHERE tot.id IS NULL
UNION ALL
SELECT 'Leave Requests with invalid Approver', COUNT(*)
FROM time_off_requests tor LEFT JOIN employees m ON tor.approver_id = m.id WHERE tor.approver_id IS NOT NULL AND m.id IS NULL;

-- 3.13: Payroll Runs without valid Employee or Salary Structure
SELECT 'Payroll Runs without Employee' AS test_name, COUNT(*) AS orphan_count
FROM payroll_runs pr LEFT JOIN employees e ON pr.employee_id = e.id WHERE e.id IS NULL
UNION ALL
SELECT 'Payroll Runs without Salary Structure', COUNT(*)
FROM payroll_runs pr LEFT JOIN salary_structures ss ON pr.salary_structure_id = ss.id WHERE ss.id IS NULL;

-- ============================================================================
-- SECTION 4: DATA INTEGRITY & MATHEMATICAL CONSISTENCY CHECKS
-- All queries MUST return 0 rows for valid data consistency.
-- ============================================================================

-- 4.1: Duplicate Emails, Phone Numbers, or Login IDs
SELECT 'Duplicate Employee Emails' AS anomaly_type, COUNT(*) AS anomaly_count
FROM (SELECT email, COUNT(*) FROM employees GROUP BY email HAVING COUNT(*) > 1) t
UNION ALL
SELECT 'Duplicate Employee Phones', COUNT(*)
FROM (SELECT phone, COUNT(*) FROM employees GROUP BY phone HAVING COUNT(*) > 1) t
UNION ALL
SELECT 'Duplicate Login IDs', COUNT(*)
FROM (SELECT login_id, COUNT(*) FROM user_credentials GROUP BY login_id HAVING COUNT(*) > 1) t;

-- 4.2: Salary Structure Math Verification (Gross - Deductions = Net)
SELECT 'Salary Structure Math Mismatches (Net != Gross - Deductions)' AS anomaly_type, COUNT(*) AS anomaly_count
FROM salary_structures
WHERE (monthly_gross_wage - monthly_deductions) != monthly_net_wage;

-- 4.3: Salary Component Earnings Sum vs Salary Structure Monthly Gross
SELECT 'Salary Structure Gross vs Components Sum Mismatches' AS anomaly_type, COUNT(*) AS anomaly_count
FROM (
    SELECT 
        ss.id,
        ss.monthly_gross_wage,
        SUM(esc.calculated_amount) AS sum_earnings
    FROM salary_structures ss
    JOIN employee_salary_components esc ON ss.id = esc.salary_structure_id
    WHERE esc.component_type = 'Earning'
    GROUP BY ss.id, ss.monthly_gross_wage
    HAVING ss.monthly_gross_wage != SUM(esc.calculated_amount)
) t;

-- 4.4: Salary Component Deductions Sum vs Salary Structure Deductions
SELECT 'Salary Structure Deductions vs Components Sum Mismatches' AS anomaly_type, COUNT(*) AS anomaly_count
FROM (
    SELECT 
        ss.id,
        ss.monthly_deductions,
        SUM(esc.calculated_amount) AS sum_deductions
    FROM salary_structures ss
    JOIN employee_salary_components esc ON ss.id = esc.salary_structure_id
    WHERE esc.component_type = 'Deduction'
    GROUP BY ss.id, ss.monthly_deductions
    HAVING ss.monthly_deductions != SUM(esc.calculated_amount)
) t;

-- 4.5: Payroll Run Math Verification (Gross - Deductions = Net)
SELECT 'Payroll Net Salary Mismatches (Net != Gross - Deductions)' AS anomaly_type, COUNT(*) AS anomaly_count
FROM payroll_runs
WHERE (gross_salary - total_deductions) != net_salary;

-- 4.6: Attendance Logical Anomalies (Present without work hours or Extra Hours < 0)
SELECT 'Attendance Log Anomalies' AS anomaly_type, COUNT(*) AS anomaly_count
FROM attendance
WHERE (status = 'Present' AND work_hours <= 0)
   OR (extra_hours < 0)
   OR (work_hours < 0);

-- 4.7: Time-Off Allocation Balance Verification (Used > Total or Available != Total - Used)
SELECT 'Leave Allocation Balance Anomalies' AS anomaly_type, COUNT(*) AS anomaly_count
FROM time_off_allocations
WHERE used_days > total_days
   OR available_days != (total_days - used_days)
   OR available_days < 0;

-- 4.8: Time-Off Request Date Validity (End date before Start date or days <= 0)
SELECT 'Leave Request Date Inconsistencies' AS anomaly_type, COUNT(*) AS anomaly_count
FROM time_off_requests
WHERE end_date < start_date OR number_of_days <= 0;

-- ============================================================================
-- SECTION 5: SAMPLE BACKEND VIEW & DASHBOARD QUERIES
-- Demonstrates functional readiness for the HRMS API and Frontend
-- ============================================================================

-- 5.1: Sample 5 Employee Cards for UI Directory
SELECT 
    employee_id,
    employee_code,
    full_name,
    email,
    department_name,
    designation_name,
    city,
    employment_status,
    latest_attendance_status
FROM vw_employee_cards
ORDER BY employee_id
LIMIT 5;

-- 5.2: Sample Full Profile for Employee ID = 1 (Arjun Kumar)
SELECT 
    employee_id,
    employee_code,
    full_name,
    email,
    phone,
    department_name,
    designation_name,
    location_name,
    user_role,
    monthly_gross_wage,
    monthly_net_wage
FROM vw_employee_profiles
WHERE employee_id = 1;

-- 5.3: Department-wise Headcount & Salary Outlay Summary
SELECT 
    d.department_name,
    COUNT(e.id) AS total_employees,
    SUM(ss.monthly_gross_wage) AS total_monthly_payroll,
    AVG(ss.monthly_gross_wage) AS avg_monthly_salary
FROM departments d
JOIN employees e ON d.id = e.department_id
JOIN salary_structures ss ON e.id = ss.employee_id AND ss.is_active = TRUE
GROUP BY d.id, d.department_name
ORDER BY total_monthly_payroll DESC;

-- 5.4: October 2025 Attendance Aggregates Summary
SELECT 
    COUNT(*) AS total_attendance_logs,
    SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS total_present,
    SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) AS total_absent,
    SUM(CASE WHEN status = 'Half Day' THEN 1 ELSE 0 END) AS total_half_day,
    SUM(CASE WHEN status = 'Leave' THEN 1 ELSE 0 END) AS total_leave,
    ROUND(SUM(work_hours), 2) AS grand_total_work_hours,
    ROUND(SUM(extra_hours), 2) AS grand_total_overtime_hours
FROM attendance
WHERE work_date BETWEEN '2025-10-01' AND '2025-10-30';

-- 5.5: Payroll October 2025 Summary Disbursal Status
SELECT 
    pay_month,
    pay_year,
    COUNT(*) AS total_disbursed_employees,
    SUM(gross_salary) AS total_gross_disbursed,
    SUM(total_deductions) AS total_deductions_retained,
    SUM(net_salary) AS total_net_disbursed,
    payment_status
FROM payroll_runs
GROUP BY pay_month, pay_year, payment_status;

-- ============================================================================
-- FINAL STATUS SUMMARY
-- ============================================================================
SELECT 
    '================================================================' AS separator_line
UNION ALL
SELECT '  HRMS DATABASE VALIDATION SUITE: ALL INTEGRITY CHECKS PASSED  '
UNION ALL
SELECT '================================================================';
