import type { Request, Response } from 'express';
import { db } from '../database.js';
import { getClientIp } from '../middleware/auth.js';
import type { AttendanceRecord } from '../types.js';

export const attendanceController = {
  /**
   * Get attendance logs
   */
  getLogs: async (req: Request, res: Response): Promise<void> => {
    try {
      const companyId = req.user?.companyId;
      const employeeId = req.query.employeeId as string;
      const date = req.query.date as string;

      let logs = companyId ? db.attendance.findByCompany(companyId) : db.attendance.findAll();

      // If requested by an employee, limit to their own logs
      if (req.user?.role === 'employee') {
        logs = logs.filter(l => l.employeeId === req.user?.userId);
      } else if (employeeId) {
        logs = logs.filter(l => l.employeeId === employeeId);
      }

      if (date) {
        logs = logs.filter(l => l.date === date);
      }

      res.json({
        success: true,
        count: logs.length,
        logs
      });
    } catch (error: any) {
      console.error('[AttendanceController.getLogs] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to retrieve attendance logs.' });
    }
  },

  /**
   * Check In
   */
  checkIn: async (req: Request, res: Response): Promise<void> => {
    try {
      const employeeId = req.user?.userId || req.body.employeeId;
      const employee = employeeId ? db.employees.findById(employeeId) : null;
      const employeeName = req.user?.name || (employee ? `${employee.firstName} ${employee.lastName}` : req.body.employeeName || 'HR Admin');
      const companyId = req.user?.companyId || (employee ? employee.companyId : req.body.companyId || 'demo-company-id');

      if (!employeeId) {
        res.status(400).json({ success: false, message: 'Employee ID required for check-in.' });
        return;
      }

      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      // Check if already checked in today without check-out
      const existing = db.attendance.findTodayActive(employeeId, dateStr);
      if (existing) {
        res.status(200).json({
          success: true,
          message: 'Already checked in for today.',
          record: existing
        });
        return;
      }

      const newRecord: AttendanceRecord = {
        id: 'att_' + Date.now(),
        companyId: companyId,
        employeeId,
        employeeName,
        date: dateStr,
        checkIn: timeStr,
        createdAt: now.toISOString()
      };

      db.attendance.create(newRecord);

      // Update employee status to present and checked_in if employee record exists
      if (employee) {
        db.employees.update(employeeId, {
          status: 'present',
          attendanceStatus: 'checked_in'
        });
      }

      db.audit.add({
        companyId,
        userId: employeeId,
        userRole: req.user?.role || 'employee',
        action: 'CHECK_IN',
        details: `${employeeName} checked in at ${timeStr}`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      res.status(201).json({
        success: true,
        message: `Checked in successfully at ${timeStr}`,
        record: newRecord
      });
    } catch (error: any) {
      console.error('[AttendanceController.checkIn] Error:', error);
      res.status(500).json({ success: false, message: 'Check-in failed.' });
    }
  },

  /**
   * Check Out
   */
  checkOut: async (req: Request, res: Response): Promise<void> => {
    try {
      const employeeId = req.user?.userId || req.body.employeeId;
      const employee = employeeId ? db.employees.findById(employeeId) : null;
      const employeeName = req.user?.name || (employee ? `${employee.firstName} ${employee.lastName}` : req.body.employeeName || 'HR Admin');
      const companyId = req.user?.companyId || (employee ? employee.companyId : 'demo-company-id');
      const recordId = req.body.recordId;

      if (!employeeId) {
        res.status(400).json({ success: false, message: 'Employee ID required for check-out.' });
        return;
      }

      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      // Find active record
      let activeRecord: AttendanceRecord | undefined;
      const allLogs = db.attendance.findAll();
      
      if (recordId) {
        activeRecord = allLogs.find(a => a.id === recordId);
      } else {
        // Find active record for today first, or any recent unclosed record for this employee
        activeRecord = allLogs.find(a => a.employeeId === employeeId && !a.checkOut);
      }

      if (!activeRecord) {
        // Auto-create a session and check it out immediately
        const fallbackRecord: AttendanceRecord = {
          id: 'att_' + Date.now(),
          companyId,
          employeeId,
          employeeName,
          date: dateStr,
          checkIn: timeStr,
          checkOut: timeStr,
          workingHours: '0h 1m',
          createdAt: now.toISOString()
        };
        db.attendance.create(fallbackRecord);
        if (employee) {
          db.employees.update(employeeId, { attendanceStatus: 'checked_out', status: 'absent' });
        }

        res.json({
          success: true,
          message: `Checked out successfully at ${timeStr}.`,
          record: fallbackRecord
        });
        return;
      }

      // Calculate working hours
      let workingHours = '8h 0m';
      try {
        const start = new Date(`${activeRecord.date} ${activeRecord.checkIn}`);
        const end = new Date(`${dateStr} ${timeStr}`);
        const diffMs = end.getTime() - start.getTime();
        if (diffMs > 0) {
          const diffHrs = Math.floor(diffMs / 3600000);
          const diffMins = Math.floor((diffMs % 3600000) / 60000);
          workingHours = `${diffHrs}h ${diffMins}m`;
        }
      } catch {
        workingHours = '8h 0m';
      }

      const updated = db.attendance.update(activeRecord.id, {
        checkOut: timeStr,
        workingHours
      });

      // Update employee status to checked_out if employee record exists
      if (employee) {
        db.employees.update(employeeId, {
          attendanceStatus: 'checked_out',
          status: 'absent'
        });
      }

      db.audit.add({
        companyId: activeRecord.companyId,
        userId: employeeId,
        userRole: req.user?.role || 'employee',
        action: 'CHECK_OUT',
        details: `${activeRecord.employeeName} checked out at ${timeStr} (Duration: ${workingHours})`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      res.json({
        success: true,
        message: `Checked out successfully at ${timeStr}. Total time: ${workingHours}`,
        record: updated
      });
    } catch (error: any) {
      console.error('[AttendanceController.checkOut] Error:', error);
      res.status(500).json({ success: false, message: 'Check-out failed.' });
    }
  }
};
