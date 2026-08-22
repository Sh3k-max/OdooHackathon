-- ============================================================================
-- File: 04_reset_data.sql
-- Project: Human Resource Management System (HRMS)
-- Database Engine: MySQL 8.0+
-- Description: Safely truncates all 16 HRMS tables without triggering MySQL
--              Workbench Error 1175 (safe update mode) and resets auto-increments.
-- ============================================================================

USE `hrms_db`;

-- Disable foreign key checks for clean truncation
SET FOREIGN_KEY_CHECKS = 0;

-- Truncate child and transactional tables first
TRUNCATE TABLE `payroll_runs`;
TRUNCATE TABLE `time_off_requests`;
TRUNCATE TABLE `time_off_allocations`;
TRUNCATE TABLE `time_off_types`;
TRUNCATE TABLE `attendance`;
TRUNCATE TABLE `employee_salary_components`;
TRUNCATE TABLE `salary_structures`;
TRUNCATE TABLE `salary_components`;
TRUNCATE TABLE `employee_certifications`;
TRUNCATE TABLE `employee_skills`;
TRUNCATE TABLE `user_credentials`;
TRUNCATE TABLE `employees`;
TRUNCATE TABLE `work_locations`;
TRUNCATE TABLE `designations`;
TRUNCATE TABLE `departments`;
TRUNCATE TABLE `companies`;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

SELECT 'All 16 HRMS tables successfully truncated and auto-increments reset.' AS status;
