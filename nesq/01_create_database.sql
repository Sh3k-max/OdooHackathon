-- ============================================================================
-- File: 01_create_database.sql
-- Project: Human Resource Management System (HRMS)
-- Database Engine: MySQL 8.0+
-- Description: Safely creates the hrms_db database with utf8mb4 encoding.
-- ============================================================================

-- Disable foreign key checks during database setup
SET @OLD_FOREIGN_KEY_CHECKS = @@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS = 0;
SET @OLD_SQL_MODE = @@SQL_MODE, SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- Create Database if not exists
CREATE DATABASE IF NOT EXISTS `hrms_db`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

-- Switch to the HRMS database
USE `hrms_db`;

-- Restore settings
SET FOREIGN_KEY_CHECKS = @OLD_FOREIGN_KEY_CHECKS;
SET SQL_MODE = @OLD_SQL_MODE;

SELECT 'Database hrms_db initialized successfully with utf8mb4 character set.' AS status;
