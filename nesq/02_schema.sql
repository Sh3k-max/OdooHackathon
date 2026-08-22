-- ============================================================================
-- File: 02_schema.sql
-- Project: Human Resource Management System (HRMS)
-- Database Engine: MySQL 8.0+
-- Description: Complete production schema creation with all 16 core tables,
--              constraints, foreign keys, indexes, and backend-ready views.
-- ============================================================================

USE `hrms_db`;

-- ----------------------------------------------------------------------------
-- 1. DROP EXISTING VIEWS (In reverse dependency order)
-- ----------------------------------------------------------------------------
DROP VIEW IF EXISTS `vw_leave_balances`;
DROP VIEW IF EXISTS `vw_payroll_summary`;
DROP VIEW IF EXISTS `vw_attendance_summary`;
DROP VIEW IF EXISTS `vw_employee_profiles`;
DROP VIEW IF EXISTS `vw_employee_cards`;

-- ----------------------------------------------------------------------------
-- 2. DROP EXISTING TABLES (In reverse dependency order to avoid FK errors)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `payroll_runs`;
DROP TABLE IF EXISTS `time_off_requests`;
DROP TABLE IF EXISTS `time_off_allocations`;
DROP TABLE IF EXISTS `time_off_types`;
DROP TABLE IF EXISTS `attendance`;
DROP TABLE IF EXISTS `employee_salary_components`;
DROP TABLE IF EXISTS `salary_structures`;
DROP TABLE IF EXISTS `salary_components`;
DROP TABLE IF EXISTS `employee_certifications`;
DROP TABLE IF EXISTS `employee_skills`;
DROP TABLE IF EXISTS `user_credentials`;
DROP TABLE IF EXISTS `employees`;
DROP TABLE IF EXISTS `work_locations`;
DROP TABLE IF EXISTS `designations`;
DROP TABLE IF EXISTS `departments`;
DROP TABLE IF EXISTS `companies`;

-- ----------------------------------------------------------------------------
-- Table 1: companies
-- Core enterprise entity holding corporate information and settings.
-- ----------------------------------------------------------------------------
CREATE TABLE `companies` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `company_code` VARCHAR(50) NOT NULL,
    `company_name` VARCHAR(150) NOT NULL,
    `legal_name` VARCHAR(200) NULL,
    `tax_id` VARCHAR(50) NULL COMMENT 'GSTIN / PAN / Corporate Tax ID',
    `website` VARCHAR(255) NULL,
    `email` VARCHAR(150) NULL,
    `phone` VARCHAR(30) NULL,
    `address_line1` VARCHAR(255) NULL,
    `address_line2` VARCHAR(255) NULL,
    `city` VARCHAR(100) NULL,
    `state` VARCHAR(100) NULL,
    `country` VARCHAR(100) NOT NULL DEFAULT 'India',
    `postal_code` VARCHAR(20) NULL,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_companies_code` UNIQUE (`company_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Companies/Organisations in the HRMS system';

-- ----------------------------------------------------------------------------
-- Table 2: departments
-- Functional departments within a company (e.g. Engineering, HR, Sales).
-- ----------------------------------------------------------------------------
CREATE TABLE `departments` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `company_id` INT NOT NULL,
    `department_code` VARCHAR(50) NOT NULL,
    `department_name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_departments_company_code` UNIQUE (`company_id`, `department_code`),
    INDEX `idx_departments_company` (`company_id`),
    INDEX `idx_departments_active` (`is_active`),
    CONSTRAINT `fk_departments_company` FOREIGN KEY (`company_id`)
        REFERENCES `companies` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Company functional departments';

-- ----------------------------------------------------------------------------
-- Table 3: designations
-- Official job roles/titles belonging to departments.
-- ----------------------------------------------------------------------------
CREATE TABLE `designations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `department_id` INT NOT NULL,
    `designation_code` VARCHAR(50) NOT NULL,
    `designation_name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_designations_dept_code` UNIQUE (`department_id`, `designation_code`),
    INDEX `idx_designations_department` (`department_id`),
    INDEX `idx_designations_active` (`is_active`),
    CONSTRAINT `fk_designations_department` FOREIGN KEY (`department_id`)
        REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Job titles and designations';

-- ----------------------------------------------------------------------------
-- Table 4: work_locations
-- Physical office campuses and branches for employee assignment.
-- ----------------------------------------------------------------------------
CREATE TABLE `work_locations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `company_id` INT NOT NULL,
    `location_code` VARCHAR(50) NOT NULL,
    `location_name` VARCHAR(100) NOT NULL,
    `address_line1` VARCHAR(255) NOT NULL,
    `address_line2` VARCHAR(255) NULL,
    `city` VARCHAR(100) NOT NULL,
    `state` VARCHAR(100) NOT NULL,
    `country` VARCHAR(100) NOT NULL DEFAULT 'India',
    `postal_code` VARCHAR(20) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_work_locations_company_code` UNIQUE (`company_id`, `location_code`),
    INDEX `idx_work_locations_company` (`company_id`),
    INDEX `idx_work_locations_city` (`city`),
    CONSTRAINT `fk_work_locations_company` FOREIGN KEY (`company_id`)
        REFERENCES `companies` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Work offices and branch locations';

-- ----------------------------------------------------------------------------
-- Table 5: employees
-- Master employee table storing demographic, organizational, and contact details.
-- ----------------------------------------------------------------------------
CREATE TABLE `employees` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_code` VARCHAR(50) NOT NULL,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(30) NOT NULL,
    `gender` ENUM('Male', 'Female', 'Other', 'Prefer Not to Say') NOT NULL DEFAULT 'Prefer Not to Say',
    `date_of_birth` DATE NULL,
    `date_of_joining` DATE NOT NULL,
    `company_id` INT NOT NULL,
    `department_id` INT NOT NULL,
    `designation_id` INT NOT NULL,
    `location_id` INT NOT NULL,
    `manager_id` INT NULL COMMENT 'Direct reporting manager (self-reference)',
    `employment_type` ENUM('Full-Time', 'Part-Time', 'Contract', 'Intern') NOT NULL DEFAULT 'Full-Time',
    `employment_status` ENUM('Active', 'Probation', 'Notice Period', 'Terminated', 'Resigned') NOT NULL DEFAULT 'Active',
    `avatar_url` VARCHAR(255) NULL,
    `bio` TEXT NULL,
    `emergency_contact_name` VARCHAR(100) NULL,
    `emergency_contact_phone` VARCHAR(30) NULL,
    `blood_group` VARCHAR(10) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_employees_code` UNIQUE (`employee_code`),
    CONSTRAINT `uk_employees_email` UNIQUE (`email`),
    CONSTRAINT `uk_employees_phone` UNIQUE (`phone`),
    INDEX `idx_employees_company` (`company_id`),
    INDEX `idx_employees_department` (`department_id`),
    INDEX `idx_employees_designation` (`designation_id`),
    INDEX `idx_employees_location` (`location_id`),
    INDEX `idx_employees_manager` (`manager_id`),
    INDEX `idx_employees_status` (`employment_status`),
    INDEX `idx_employees_doj` (`date_of_joining`),
    INDEX `idx_employees_name` (`first_name`, `last_name`),
    CONSTRAINT `fk_employees_company` FOREIGN KEY (`company_id`)
        REFERENCES `companies` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_employees_department` FOREIGN KEY (`department_id`)
        REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_employees_designation` FOREIGN KEY (`designation_id`)
        REFERENCES `designations` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_employees_location` FOREIGN KEY (`location_id`)
        REFERENCES `work_locations` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_employees_manager` FOREIGN KEY (`manager_id`)
        REFERENCES `employees` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Master employee records';

-- ----------------------------------------------------------------------------
-- Table 6: user_credentials
-- Authentication, hashed passwords, roles, and login security tracking.
-- ----------------------------------------------------------------------------
CREATE TABLE `user_credentials` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_id` INT NOT NULL,
    `login_id` VARCHAR(100) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` ENUM('Super Admin', 'Admin', 'HR Manager', 'Employee') NOT NULL DEFAULT 'Employee',
    `is_temporary_password` BOOLEAN NOT NULL DEFAULT FALSE,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `last_password_change` DATETIME NULL,
    `last_login_at` DATETIME NULL,
    `failed_login_attempts` INT NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_credentials_employee` UNIQUE (`employee_id`),
    CONSTRAINT `uk_credentials_login_id` UNIQUE (`login_id`),
    INDEX `idx_credentials_role` (`role`),
    INDEX `idx_credentials_active` (`is_active`),
    CONSTRAINT `fk_credentials_employee` FOREIGN KEY (`employee_id`)
        REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='User login authentication and role authorization';

-- ----------------------------------------------------------------------------
-- Table 7: employee_skills
-- Professional skills and proficiencies associated with employees.
-- ----------------------------------------------------------------------------
CREATE TABLE `employee_skills` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_id` INT NOT NULL,
    `skill_name` VARCHAR(100) NOT NULL,
    `skill_category` VARCHAR(50) NOT NULL DEFAULT 'Technical',
    `proficiency_level` ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert') NOT NULL DEFAULT 'Intermediate',
    `years_of_experience` DECIMAL(4, 1) NOT NULL DEFAULT 1.0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_emp_skills_skill` UNIQUE (`employee_id`, `skill_name`),
    INDEX `idx_skills_employee` (`employee_id`),
    INDEX `idx_skills_name` (`skill_name`),
    INDEX `idx_skills_category` (`skill_category`),
    CONSTRAINT `fk_skills_employee` FOREIGN KEY (`employee_id`)
        REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Employee skills mapping';

-- ----------------------------------------------------------------------------
-- Table 8: employee_certifications
-- Verified credentials, licenses, and professional certifications.
-- ----------------------------------------------------------------------------
CREATE TABLE `employee_certifications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_id` INT NOT NULL,
    `certification_name` VARCHAR(150) NOT NULL,
    `issuing_organization` VARCHAR(150) NOT NULL,
    `issue_date` DATE NOT NULL,
    `expiry_date` DATE NULL,
    `credential_id` VARCHAR(100) NULL,
    `credential_url` VARCHAR(255) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_certifications_employee` (`employee_id`),
    INDEX `idx_certifications_org` (`issuing_organization`),
    CONSTRAINT `fk_certifications_employee` FOREIGN KEY (`employee_id`)
        REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Employee professional certifications';

-- ----------------------------------------------------------------------------
-- Table 9: salary_components
-- Master definition of earnings and deductions (Basic, HRA, PF, PT, etc.).
-- ----------------------------------------------------------------------------
CREATE TABLE `salary_components` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `component_code` VARCHAR(50) NOT NULL,
    `component_name` VARCHAR(100) NOT NULL,
    `component_type` ENUM('Earning', 'Deduction') NOT NULL,
    `calculation_type` ENUM('Fixed', 'Percentage') NOT NULL,
    `default_value` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `percentage_basis` VARCHAR(50) NULL COMMENT 'Reference basis e.g. CTC, Basic Salary',
    `is_taxable` BOOLEAN NOT NULL DEFAULT TRUE,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_salary_components_code` UNIQUE (`component_code`),
    INDEX `idx_salary_components_type` (`component_type`),
    INDEX `idx_salary_components_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Master salary component types';

-- ----------------------------------------------------------------------------
-- Table 10: salary_structures
-- Contractual salary packages linked to individual employees.
-- ----------------------------------------------------------------------------
CREATE TABLE `salary_structures` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_id` INT NOT NULL,
    `structure_name` VARCHAR(100) NOT NULL,
    `monthly_gross_wage` DECIMAL(12, 2) NOT NULL,
    `yearly_gross_wage` DECIMAL(12, 2) NOT NULL,
    `monthly_deductions` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `monthly_net_wage` DECIMAL(12, 2) NOT NULL,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
    `effective_from` DATE NOT NULL,
    `effective_to` DATE NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_salary_structures_employee` (`employee_id`),
    INDEX `idx_salary_structures_active` (`is_active`),
    CONSTRAINT `fk_salary_structures_employee` FOREIGN KEY (`employee_id`)
        REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Employee salary contract structures';

-- ----------------------------------------------------------------------------
-- Table 11: employee_salary_components
-- Itemized monthly breakdown of earnings and deductions for each salary structure.
-- ----------------------------------------------------------------------------
CREATE TABLE `employee_salary_components` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `salary_structure_id` INT NOT NULL,
    `salary_component_id` INT NOT NULL,
    `component_type` ENUM('Earning', 'Deduction') NOT NULL,
    `calculation_type` ENUM('Fixed', 'Percentage') NOT NULL,
    `rate_or_percentage` DECIMAL(10, 2) NOT NULL,
    `calculated_amount` DECIMAL(12, 2) NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_structure_component` UNIQUE (`salary_structure_id`, `salary_component_id`),
    INDEX `idx_emp_salary_comp_structure` (`salary_structure_id`),
    INDEX `idx_emp_salary_comp_component` (`salary_component_id`),
    CONSTRAINT `fk_emp_salary_comp_structure` FOREIGN KEY (`salary_structure_id`)
        REFERENCES `salary_structures` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_emp_salary_comp_component` FOREIGN KEY (`salary_component_id`)
        REFERENCES `salary_components` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Breakdown of components for each salary structure';

-- ----------------------------------------------------------------------------
-- Table 12: attendance
-- Daily attendance logs, check-in/out stamps, work hours and statuses.
-- ----------------------------------------------------------------------------
CREATE TABLE `attendance` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_id` INT NOT NULL,
    `work_date` DATE NOT NULL,
    `check_in_time` TIME NULL,
    `check_out_time` TIME NULL,
    `work_hours` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    `extra_hours` DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    `status` ENUM('Present', 'Absent', 'Half Day', 'Leave') NOT NULL DEFAULT 'Present',
    `notes` VARCHAR(255) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_attendance_emp_date` UNIQUE (`employee_id`, `work_date`),
    INDEX `idx_attendance_employee` (`employee_id`),
    INDEX `idx_attendance_work_date` (`work_date`),
    INDEX `idx_attendance_status` (`status`),
    INDEX `idx_attendance_emp_month` (`employee_id`, `work_date`),
    CONSTRAINT `fk_attendance_employee` FOREIGN KEY (`employee_id`)
        REFERENCES `employees` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Daily employee attendance and biometric logs';

-- ----------------------------------------------------------------------------
-- Table 13: time_off_types
-- Master catalogue of leave and time-off policies (PTO, Sick, Unpaid, WFH).
-- ----------------------------------------------------------------------------
CREATE TABLE `time_off_types` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `type_code` VARCHAR(50) NOT NULL,
    `type_name` VARCHAR(100) NOT NULL,
    `is_paid` BOOLEAN NOT NULL DEFAULT TRUE,
    `requires_attachment` BOOLEAN NOT NULL DEFAULT FALSE,
    `default_days_per_year` DECIMAL(5, 1) NOT NULL DEFAULT 12.0,
    `description` VARCHAR(255) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_time_off_types_code` UNIQUE (`type_code`),
    INDEX `idx_time_off_types_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Leave and time off policy types';

-- ----------------------------------------------------------------------------
-- Table 14: time_off_allocations
-- Annual quota allocations and usage tracking per employee and leave type.
-- ----------------------------------------------------------------------------
CREATE TABLE `time_off_allocations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_id` INT NOT NULL,
    `time_off_type_id` INT NOT NULL,
    `allocation_year` INT NOT NULL,
    `total_days` DECIMAL(5, 1) NOT NULL,
    `used_days` DECIMAL(5, 1) NOT NULL DEFAULT 0.0,
    `available_days` DECIMAL(5, 1) NOT NULL DEFAULT 0.0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_emp_leave_year` UNIQUE (`employee_id`, `time_off_type_id`, `allocation_year`),
    INDEX `idx_time_off_alloc_employee` (`employee_id`),
    INDEX `idx_time_off_alloc_type` (`time_off_type_id`),
    INDEX `idx_time_off_alloc_year` (`allocation_year`),
    CONSTRAINT `fk_time_off_alloc_employee` FOREIGN KEY (`employee_id`)
        REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_time_off_alloc_type` FOREIGN KEY (`time_off_type_id`)
        REFERENCES `time_off_types` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Annual leave quotas and balance tracking';

-- ----------------------------------------------------------------------------
-- Table 15: time_off_requests
-- Employee leave applications, approval lifecycle, and supporting attachments.
-- ----------------------------------------------------------------------------
CREATE TABLE `time_off_requests` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_id` INT NOT NULL,
    `time_off_type_id` INT NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `number_of_days` DECIMAL(4, 1) NOT NULL,
    `reason` TEXT NOT NULL,
    `status` ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
    `approver_id` INT NULL COMMENT 'Manager or HR who approved/rejected the request',
    `approval_notes` VARCHAR(255) NULL,
    `approved_at` DATETIME NULL,
    `attachment_url` VARCHAR(255) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_time_off_req_employee` (`employee_id`),
    INDEX `idx_time_off_req_type` (`time_off_type_id`),
    INDEX `idx_time_off_req_status` (`status`),
    INDEX `idx_time_off_req_dates` (`start_date`, `end_date`),
    INDEX `idx_time_off_req_approver` (`approver_id`),
    CONSTRAINT `fk_time_off_req_employee` FOREIGN KEY (`employee_id`)
        REFERENCES `employees` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_time_off_req_type` FOREIGN KEY (`time_off_type_id`)
        REFERENCES `time_off_types` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_time_off_req_approver` FOREIGN KEY (`approver_id`)
        REFERENCES `employees` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Time off applications and approval history';

-- ----------------------------------------------------------------------------
-- Table 16: payroll_runs
-- Monthly payroll disbursement records, payable days, deductions and net pay.
-- ----------------------------------------------------------------------------
CREATE TABLE `payroll_runs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_id` INT NOT NULL,
    `salary_structure_id` INT NOT NULL,
    `pay_month` TINYINT NOT NULL COMMENT '1 to 12',
    `pay_year` INT NOT NULL COMMENT 'e.g. 2025',
    `total_working_days` DECIMAL(4, 1) NOT NULL DEFAULT 30.0,
    `payable_days` DECIMAL(4, 1) NOT NULL DEFAULT 30.0,
    `gross_salary` DECIMAL(12, 2) NOT NULL,
    `total_deductions` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `net_salary` DECIMAL(12, 2) NOT NULL,
    `payment_status` ENUM('Draft', 'Processing', 'Paid', 'Failed') NOT NULL DEFAULT 'Paid',
    `payment_method` ENUM('Bank Transfer', 'Cheque', 'Cash') NOT NULL DEFAULT 'Bank Transfer',
    `payment_date` DATE NULL,
    `remarks` VARCHAR(255) NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `uk_payroll_emp_period` UNIQUE (`employee_id`, `pay_month`, `pay_year`),
    INDEX `idx_payroll_employee` (`employee_id`),
    INDEX `idx_payroll_structure` (`salary_structure_id`),
    INDEX `idx_payroll_period` (`pay_year`, `pay_month`),
    INDEX `idx_payroll_status` (`payment_status`),
    CONSTRAINT `fk_payroll_employee` FOREIGN KEY (`employee_id`)
        REFERENCES `employees` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_payroll_structure` FOREIGN KEY (`salary_structure_id`)
        REFERENCES `salary_structures` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Monthly payroll run records';

-- ============================================================================
-- 3. BACKEND-READY SQL VIEWS
-- Optimized for Frontend Dashboards and REST API Endpoints
-- ============================================================================

-- ----------------------------------------------------------------------------
-- View 1: vw_employee_cards
-- Powers the main HRMS Employee Directory / Card listing page.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `vw_employee_cards` AS
SELECT 
    e.id AS employee_id,
    e.employee_code,
    e.first_name,
    e.last_name,
    CONCAT(e.first_name, ' ', e.last_name) AS full_name,
    e.email,
    e.phone,
    e.gender,
    e.avatar_url,
    c.company_name,
    d.department_name,
    des.designation_name,
    loc.location_name,
    loc.city,
    e.date_of_joining,
    e.employment_status,
    COALESCE(
        (SELECT a.status 
         FROM attendance a 
         WHERE a.employee_id = e.id 
           AND a.work_date = '2025-10-30'
         LIMIT 1),
        'Not Marked'
    ) AS latest_attendance_status
FROM employees e
JOIN companies c ON e.company_id = c.id
JOIN departments d ON e.department_id = d.id
JOIN designations des ON e.designation_id = des.id
JOIN work_locations loc ON e.location_id = loc.id;

-- ----------------------------------------------------------------------------
-- View 2: vw_employee_profiles
-- Powers the comprehensive 360-degree Employee Profile Page.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `vw_employee_profiles` AS
SELECT 
    e.id AS employee_id,
    e.employee_code,
    e.first_name,
    e.last_name,
    CONCAT(e.first_name, ' ', e.last_name) AS full_name,
    e.email,
    e.phone,
    e.gender,
    e.date_of_birth,
    e.date_of_joining,
    e.employment_type,
    e.employment_status,
    e.avatar_url,
    e.bio,
    e.emergency_contact_name,
    e.emergency_contact_phone,
    e.blood_group,
    c.id AS company_id,
    c.company_name,
    d.id AS department_id,
    d.department_name,
    des.id AS designation_id,
    des.designation_name,
    loc.id AS location_id,
    loc.location_name,
    loc.city,
    loc.state,
    loc.country,
    m.id AS manager_id,
    CONCAT(m.first_name, ' ', m.last_name) AS manager_name,
    uc.login_id,
    uc.role AS user_role,
    uc.last_login_at,
    ss.id AS current_salary_structure_id,
    ss.monthly_gross_wage,
    ss.monthly_net_wage
FROM employees e
JOIN companies c ON e.company_id = c.id
JOIN departments d ON e.department_id = d.id
JOIN designations des ON e.designation_id = des.id
JOIN work_locations loc ON e.location_id = loc.id
LEFT JOIN employees m ON e.manager_id = m.id
LEFT JOIN user_credentials uc ON e.id = uc.employee_id
LEFT JOIN salary_structures ss ON e.id = ss.employee_id AND ss.is_active = TRUE;

-- ----------------------------------------------------------------------------
-- View 3: vw_attendance_summary
-- Powers the Admin & Employee Attendance Analytics & Monthly Summaries.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `vw_attendance_summary` AS
SELECT 
    a.employee_id,
    e.employee_code,
    CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
    d.department_name,
    YEAR(a.work_date) AS attendance_year,
    MONTH(a.work_date) AS attendance_month,
    COUNT(a.id) AS total_days_recorded,
    SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) AS present_days,
    SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) AS absent_days,
    SUM(CASE WHEN a.status = 'Half Day' THEN 1 ELSE 0 END) AS half_days,
    SUM(CASE WHEN a.status = 'Leave' THEN 1 ELSE 0 END) AS leave_days,
    SUM(a.work_hours) AS total_work_hours,
    SUM(a.extra_hours) AS total_extra_hours
FROM attendance a
JOIN employees e ON a.employee_id = e.id
JOIN departments d ON e.department_id = d.id
GROUP BY a.employee_id, e.employee_code, e.first_name, e.last_name, d.department_name, YEAR(a.work_date), MONTH(a.work_date);

-- ----------------------------------------------------------------------------
-- View 4: vw_payroll_summary
-- Powers the Payroll Dashboard, payslip generation, and disbursement history.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `vw_payroll_summary` AS
SELECT 
    pr.id AS payroll_id,
    pr.employee_id,
    e.employee_code,
    CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
    e.email AS employee_email,
    d.department_name,
    des.designation_name,
    pr.pay_month,
    pr.pay_year,
    pr.total_working_days,
    pr.payable_days,
    pr.gross_salary,
    pr.total_deductions,
    pr.net_salary,
    pr.payment_status,
    pr.payment_method,
    pr.payment_date
FROM payroll_runs pr
JOIN employees e ON pr.employee_id = e.id
JOIN departments d ON e.department_id = d.id
JOIN designations des ON e.designation_id = des.id;

-- ----------------------------------------------------------------------------
-- View 5: vw_leave_balances
-- Powers the Time-Off / Leave Balance Widget for employees and HR.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW `vw_leave_balances` AS
SELECT 
    tfa.employee_id,
    e.employee_code,
    CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
    d.department_name,
    tfa.allocation_year,
    tot.id AS time_off_type_id,
    tot.type_name,
    tot.is_paid,
    tfa.total_days,
    tfa.used_days,
    tfa.available_days
FROM time_off_allocations tfa
JOIN employees e ON tfa.employee_id = e.id
JOIN departments d ON e.department_id = d.id
JOIN time_off_types tot ON tfa.time_off_type_id = tot.id;

SELECT 'Schema created successfully with 16 core tables and 5 analytical views.' AS status;
