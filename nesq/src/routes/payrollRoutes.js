const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payrollController');

router.get('/', payrollController.getAllPayrollRuns);
router.get('/summary', payrollController.getPayrollSummary);
router.get('/:id', payrollController.getPayrollById);
router.post('/generate', payrollController.generateMonthlyPayroll);

module.exports = router;
