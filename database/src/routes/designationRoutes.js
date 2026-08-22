const express = require('express');
const router = express.Router();
const designationController = require('../controllers/designationController');

router.get('/', designationController.getAllDesignations);
router.get('/:id', designationController.getDesignationById);

module.exports = router;
