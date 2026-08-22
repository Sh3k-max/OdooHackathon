const express = require('express');
const router = express.Router();
const timeOffController = require('../controllers/timeOffController');

router.get('/types', timeOffController.getTimeOffTypes);
router.get('/allocations', timeOffController.getTimeOffAllocations);
router.get('/requests', timeOffController.getTimeOffRequests);
router.post('/requests', timeOffController.createTimeOffRequest);
router.put('/requests/:id/approve', timeOffController.approveTimeOffRequest);
router.put('/requests/:id/reject', timeOffController.rejectTimeOffRequest);

module.exports = router;
