const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const employeeRoutes = require('./employeeRoutes');
const departmentRoutes = require('./departmentRoutes');
const designationRoutes = require('./designationRoutes');
const locationRoutes = require('./locationRoutes');
const attendanceRoutes = require('./attendanceRoutes');
const timeOffRoutes = require('./timeOffRoutes');
const salaryRoutes = require('./salaryRoutes');
const payrollRoutes = require('./payrollRoutes');

// API Root Status
router.get('/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'HRMS REST API Engine',
    database: 'hrms_db (MySQL 8+)'
  });
});

// Route Modules
router.use('/auth', authRoutes);
router.use('/employees', employeeRoutes);
router.use('/departments', departmentRoutes);
router.use('/designations', designationRoutes);
router.use('/work-locations', locationRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/time-off', timeOffRoutes);
router.use('/salary', salaryRoutes);
router.use('/payroll', payrollRoutes);

module.exports = router;
