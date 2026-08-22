import type { Request, Response } from 'express';
import { db } from '../database.js';
import {
  hashPassword,
  generateTempPassword,
  buildLoginId,
  VerificationValidators
} from '../utils/security.js';
import { getClientIp } from '../middleware/auth.js';
import type { Employee } from '../types.js';
import { sendOnboardingEmail } from '../utils/mailer.js';

export const employeeController = {
  /**
   * Get all employees for the authenticated company
   */
  getAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const companyId = req.user?.companyId;
      const search = (req.query.search as string || '').toLowerCase().trim();
      const department = req.query.department as string;
      const status = req.query.status as string;

      let employees = companyId ? db.employees.findByCompany(companyId) : db.employees.findAll();

      if (search) {
        employees = employees.filter(
          e =>
            e.firstName.toLowerCase().includes(search) ||
            e.lastName.toLowerCase().includes(search) ||
            e.loginId.toLowerCase().includes(search) ||
            e.email.toLowerCase().includes(search) ||
            (e.department && e.department.toLowerCase().includes(search)) ||
            (e.location && e.location.toLowerCase().includes(search))
        );
      }

      if (department && department !== 'All') {
        employees = employees.filter(e => e.department?.toLowerCase() === department.toLowerCase());
      }

      if (status && status !== 'all') {
        employees = employees.filter(e => e.status === status);
      }

      // Map out sensitive passwordHash
      const sanitized = employees.map(({ passwordHash, ...safe }) => safe);

      res.json({
        success: true,
        count: sanitized.length,
        employees: sanitized
      });
    } catch (error: any) {
      console.error('[EmployeeController.getAll] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to retrieve employees.' });
    }
  },

  /**
   * Get a single employee by ID
   */
  getById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const employee = db.employees.findById(id);

      if (!employee) {
        res.status(404).json({ success: false, message: 'Employee not found.' });
        return;
      }

      // Ensure HR or employee themselves
      if (req.user?.role === 'employee' && req.user.userId !== employee.id) {
        res.status(403).json({ success: false, message: 'Access denied to this employee record.' });
        return;
      }

      const { passwordHash, ...safe } = employee;
      res.json({ success: true, employee: safe });
    } catch (error: any) {
      console.error('[EmployeeController.getById] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to fetch employee.' });
    }
  },

  /**
   * Create a new Employee (HR Admin only)
   * Auto-generates unique Login ID and Temporary Password
   */
  create: async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        firstName,
        lastName,
        email,
        phone,
        yearOfJoining,
        department,
        manager,
        location,
        status = 'absent',
        salaryInfo,
        customEmail,
        customPhone,
        ...restFields
      } = req.body;

      if (!firstName || !lastName) {
        res.status(400).json({
          success: false,
          message: 'First Name and Last Name are required.'
        });
        return;
      }

      const companyId = req.user?.companyId || req.body.companyId;
      const company = db.companies.findById(companyId);
      if (!company) {
        res.status(404).json({ success: false, message: 'Associated company not found.' });
        return;
      }

      const year = Number(yearOfJoining) || new Date().getFullYear();

      // Compute next serial number for this company and year
      const existingInYear = db.employees.filter(
        e => e.companyId === company.id && e.yearOfJoining === year
      );
      let nextSerial = existingInYear.length + 1;

      // Auto-generate standard Login ID (guaranteed unique)
      let candidateLoginId = buildLoginId(company.prefix, firstName, lastName, year, nextSerial);
      while (db.employees.findByLoginId(candidateLoginId)) {
        nextSerial++;
        candidateLoginId = buildLoginId(company.prefix, firstName, lastName, year, nextSerial);
      }
      const generatedLoginId = candidateLoginId;

      // Auto-generate temporary password
      const tempPassword = generateTempPassword();
      const passwordHash = await hashPassword(tempPassword);

      // Determine work email and guarantee uniqueness
      const providedEmail = (customEmail || email || '').trim().toLowerCase();
      let employeeEmail: string;

      if (providedEmail) {
        const existingWithEmail = db.employees.findByEmail(providedEmail);
        if (existingWithEmail) {
          res.status(409).json({
            success: false,
            message: `An employee with email "${providedEmail}" is already registered.`
          });
          return;
        }
        employeeEmail = providedEmail;
      } else {
        // Auto-generate unique work email: first.last@company.com or first.last.2@company.com
        const cleanCompName = (company.name || 'company').toLowerCase().replace(/[^a-z0-9]/g, '');
        const baseUsername = `${firstName.trim().toLowerCase()}.${lastName.trim().toLowerCase()}`.replace(/[^a-z0-9.]/g, '');
        let candidateEmail = `${baseUsername}@${cleanCompName}.com`;
        let counter = 1;
        while (db.employees.findByEmail(candidateEmail)) {
          counter++;
          candidateEmail = `${baseUsername}.${counter}@${cleanCompName}.com`;
        }
        employeeEmail = candidateEmail;
      }

      const providedPhone = (customPhone || phone || '').trim();
      const randomPhone = '9' + Math.floor(100000000 + Math.random() * 900000000);
      const employeePhone = providedPhone || randomPhone;

      const now = new Date().toISOString();
      const employeeId = 'emp_' + Date.now();

      const newEmployee: Employee = {
        id: employeeId,
        companyId: company.id,
        loginId: generatedLoginId,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: employeeEmail,
        phone: employeePhone,
        yearOfJoining: year,
        serialNo: nextSerial,
        passwordHash,
        isTempPassword: true,
        status: status as any,
        attendanceStatus: 'checked_out',
        department: department || 'General',
        manager: manager || `${company.name} Admin`,
        location: location || 'Headquarters',
        about: restFields.about || '',
        jobLove: restFields.jobLove || '',
        interests: restFields.interests || '',
        skills: restFields.skills || [],
        certifications: restFields.certifications || [],
        dob: restFields.dob || '',
        residingAddress: restFields.residingAddress || '',
        nationality: restFields.nationality || 'Indian',
        personalEmail: restFields.personalEmail || '',
        gender: restFields.gender || '',
        maritalStatus: restFields.maritalStatus || '',
        bankAccount: restFields.bankAccount || '',
        bankName: restFields.bankName || '',
        ifscCode: restFields.ifscCode || '',
        panNo: restFields.panNo || '',
        uanNo: restFields.uanNo || '',
        empCode: restFields.empCode || `EMP${String(nextSerial).padStart(3, '0')}`,
        isEmailVerified: false,
        isPhoneVerified: false,
        isIdentityVerified: false,
        salaryInfo: salaryInfo || {
          monthWage: 45000,
          workingDays: 5,
          workingHours: 40,
          breakTime: 1
        },
        createdAt: now,
        updatedAt: now
      };

      db.employees.create(newEmployee);

      // Async email dispatch - send credentials to the personal email
      const targetPersonalEmail = newEmployee.personalEmail || newEmployee.email;
      sendOnboardingEmail(
        targetPersonalEmail,
        generatedLoginId,
        employeeEmail,
        tempPassword,
        newEmployee.firstName,
        company.name
      ).catch(err => {
        console.error('Failed to trigger async onboarding email:', err);
      });

      // Audit Log
      db.audit.add({
        companyId: company.id,
        userId: req.user?.userId || 'hr-admin',
        userRole: 'hr',
        action: 'EMPLOYEE_CREATED',
        details: `Created new employee: ${newEmployee.firstName} ${newEmployee.lastName} with Login ID: ${generatedLoginId}`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      console.log(`\n========================================`);
      console.log(`[NEW EMPLOYEE ONBOARDED]`);
      console.log(`Name: ${newEmployee.firstName} ${newEmployee.lastName}`);
      console.log(`Login ID: ${generatedLoginId}`);
      console.log(`Temporary Password: ${tempPassword}`);
      console.log(`========================================\n`);

      const { passwordHash: _, ...safeEmployee } = newEmployee;

      res.status(201).json({
        success: true,
        message: 'Employee registered successfully.',
        employee: safeEmployee,
        credentials: {
          loginId: generatedLoginId,
          temporaryPassword: tempPassword,
          email: employeeEmail
        }
      });
    } catch (error: any) {
      console.error('[EmployeeController.create] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to create employee.' });
    }
  },

  /**
   * Update Employee Profile (HR or Self)
   */
  update: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const employee = db.employees.findById(id);
      if (!employee) {
        res.status(404).json({ success: false, message: 'Employee not found.' });
        return;
      }

      // Permissions: Employees can update their own personal info/skills; HR can update everything including salary
      if (req.user?.role === 'employee' && req.user.userId !== employee.id) {
        res.status(403).json({ success: false, message: 'Forbidden to update this employee.' });
        return;
      }

      // Prevent unauthorized modification of passwordHash through this general endpoint
      delete updates.passwordHash;
      delete updates.id;
      delete updates.companyId;

      // If non-HR tries to update salaryInfo, ignore or block
      if (req.user?.role !== 'hr' && updates.salaryInfo) {
        delete updates.salaryInfo;
      }

      if (updates.email && updates.email !== employee.email) {
        const conflicting = db.employees.findByEmail(updates.email.trim().toLowerCase());
        if (conflicting && conflicting.id !== id) {
          res.status(409).json({
            success: false,
            message: `Email address "${updates.email}" is already in use by another employee.`
          });
          return;
        }
      }

      const updated = db.employees.update(id, updates);

      if (req.user) {
        db.audit.add({
          companyId: employee.companyId,
          userId: req.user.userId,
          userRole: req.user.role,
          action: 'EMPLOYEE_UPDATED',
          details: `Updated profile details for employee: ${employee.loginId} (${employee.firstName} ${employee.lastName})`,
          ipAddress: getClientIp(req),
          userAgent: req.headers['user-agent']
        });
      }

      const { passwordHash: _, ...safeEmployee } = updated!;
      res.json({
        success: true,
        message: 'Employee details updated.',
        employee: safeEmployee
      });
    } catch (error: any) {
      console.error('[EmployeeController.update] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to update employee.' });
    }
  },

  /**
   * Delete an Employee (HR Admin only)
   */
  delete: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const employee = db.employees.findById(id);

      if (!employee) {
        res.status(404).json({ success: false, message: 'Employee not found.' });
        return;
      }

      db.employees.delete(id);

      db.audit.add({
        companyId: employee.companyId,
        userId: req.user?.userId || 'hr-admin',
        userRole: 'hr',
        action: 'EMPLOYEE_DELETED',
        details: `Deleted employee record: ${employee.loginId} (${employee.firstName} ${employee.lastName})`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      res.json({
        success: true,
        message: `Employee ${employee.firstName} ${employee.lastName} removed.`
      });
    } catch (error: any) {
      console.error('[EmployeeController.delete] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to delete employee.' });
    }
  }
};
