import type { Request, Response } from 'express';
import { db } from '../database.js';
import { getClientIp } from '../middleware/auth.js';
import type { TimeOffRequest } from '../types.js';

export const timeoffController = {
  /**
   * Get all time off requests
   */
  getAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const companyId = req.user?.companyId;
      const status = req.query.status as string;

      let requests = companyId ? db.timeOff.findByCompany(companyId) : db.timeOff.findAll();

      // If employee, only their own requests
      if (req.user?.role === 'employee') {
        requests = requests.filter(r => r.employeeId === req.user?.userId);
      }

      if (status && status !== 'all') {
        requests = requests.filter(r => r.status === status);
      }

      res.json({
        success: true,
        count: requests.length,
        requests
      });
    } catch (error: any) {
      console.error('[TimeOffController.getAll] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch time off requests.' });
    }
  },

  /**
   * Submit a new time off request
   */
  create: async (req: Request, res: Response): Promise<void> => {
    try {
      const { startDate, endDate, reason } = req.body;
      const employeeId = req.user?.userId || req.body.employeeId;
      const employeeName = req.user?.name || req.body.employeeName;
      const companyId = req.user?.companyId || req.body.companyId || 'demo-company-id';

      if (!startDate || !endDate || !reason) {
        res.status(400).json({
          success: false,
          message: 'Start Date, End Date, and Reason are required.'
        });
        return;
      }

      const now = new Date().toISOString();
      const employee = employeeId ? db.employees.findById(employeeId) : null;
      const targetEmpName = employee ? `${employee.firstName} ${employee.lastName}` : (employeeName || 'HR Admin');

      const newRequest: TimeOffRequest = {
        id: 'to_' + Date.now(),
        companyId,
        employeeId: employeeId || 'emp_' + Date.now(),
        employeeName: targetEmpName,
        startDate,
        endDate,
        reason: reason.trim(),
        status: 'pending',
        createdAt: now,
        updatedAt: now
      };

      db.timeOff.create(newRequest);

      db.audit.add({
        companyId,
        userId: employeeId,
        userRole: req.user?.role || 'employee',
        action: 'TIMEOFF_REQUESTED',
        details: `${targetEmpName} requested time-off from ${startDate} to ${endDate} (${reason})`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      res.status(201).json({
        success: true,
        message: 'Time-off request submitted successfully.',
        request: newRequest
      });
    } catch (error: any) {
      console.error('[TimeOffController.create] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to submit time-off request.' });
    }
  },

  /**
   * Approve or Reject Time-off request (HR Admin only)
   */
  updateStatus: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['approved', 'rejected', 'pending'].includes(status)) {
        res.status(400).json({
          success: false,
          message: 'Status must be approved, rejected, or pending.'
        });
        return;
      }

      const request = db.timeOff.findById(id);
      if (!request) {
        res.status(404).json({ success: false, message: 'Time off request not found.' });
        return;
      }

      const updated = db.timeOff.update(id, {
        status,
        reviewedBy: req.user?.userId || 'hr-admin',
        reviewedAt: new Date().toISOString()
      });

      // If approved, update employee status badge to 'leave'
      const emp = db.employees.findById(request.employeeId);
      if (status === 'approved') {
        if (emp) {
          db.employees.update(request.employeeId, { status: 'leave' });
        }
      } else if (status === 'rejected') {
        // Restore to present/absent if currently leave
        if (emp && emp.status === 'leave') {
          db.employees.update(request.employeeId, { status: 'present' });
        }
      }

      db.audit.add({
        companyId: request.companyId,
        userId: req.user?.userId || 'hr-admin',
        userRole: 'hr',
        action: 'TIMEOFF_STATUS_UPDATED',
        details: `Time-off request for ${request.employeeName} was marked as ${status.toUpperCase()} by HR`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      res.json({
        success: true,
        message: `Time-off request has been ${status}.`,
        request: updated
      });
    } catch (error: any) {
      console.error('[TimeOffController.updateStatus] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to update time-off status.' });
    }
  }
};
