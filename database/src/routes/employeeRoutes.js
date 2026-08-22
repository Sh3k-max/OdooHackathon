const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');

// Master Employee CRUD
router.get('/', employeeController.getAllEmployees);
router.get('/:id', employeeController.getEmployeeById);
router.post('/', employeeController.createEmployee);
router.put('/:id', employeeController.updateEmployee);
router.delete('/:id', employeeController.deleteEmployee);

// Employee Skills
router.get('/:id/skills', employeeController.getEmployeeSkills);
router.post('/:id/skills', employeeController.addEmployeeSkill);
router.delete('/:id/skills/:skillId', employeeController.deleteEmployeeSkill);

// Employee Certifications
router.get('/:id/certifications', employeeController.getEmployeeCertifications);
router.post('/:id/certifications', employeeController.addEmployeeCertification);
router.delete('/:id/certifications/:certId', employeeController.deleteEmployeeCertification);

module.exports = router;
