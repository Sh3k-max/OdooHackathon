const express = require('express');
const router = express.Router();
const salaryController = require('../controllers/salaryController');

router.get('/components', salaryController.getSalaryComponents);
router.get('/structures', salaryController.getSalaryStructures);
router.post('/structures', salaryController.createSalaryStructure);

module.exports = router;
