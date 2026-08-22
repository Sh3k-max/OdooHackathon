import type { Request, Response } from 'express';
import { db } from '../database.js';
import { VerificationValidators, buildLoginId, getEmployeeNameCode } from '../utils/security.js';
import { getClientIp } from '../middleware/auth.js';

export const verificationController = {
  /**
   * Validate Employee Login ID format and breakdown
   */
  validateLoginId: async (req: Request, res: Response): Promise<void> => {
    try {
      const { loginId, companyPrefix, firstName, lastName, year, serial } = req.body;

      if (!loginId && (!companyPrefix || !firstName || !lastName || !year || !serial)) {
        res.status(400).json({
          success: false,
          message: 'Provide either loginId or (companyPrefix, firstName, lastName, year, serial).'
        });
        return;
      }

      if (loginId) {
        const isValid = VerificationValidators.isValidLoginId(loginId);
        const parsed = {
          raw: loginId,
          validFormat: isValid,
          companyPrefix: loginId.substring(0, 2),
          nameCode: loginId.substring(2, 6),
          year: loginId.substring(6, 10),
          serialNumber: loginId.substring(10, 14)
        };

        const existingEmp = db.employees.findByLoginId(loginId);

        res.json({
          success: true,
          validation: {
            ...parsed,
            isAllocated: !!existingEmp,
            employeeName: existingEmp ? `${existingEmp.firstName} ${existingEmp.lastName}` : null
          }
        });
        return;
      }

      // Compute standard ID
      const computedId = buildLoginId(
        companyPrefix,
        firstName,
        lastName,
        Number(year),
        Number(serial)
      );

      const isTaken = !!db.employees.findByLoginId(computedId);

      res.json({
        success: true,
        validation: {
          computedLoginId: computedId,
          nameCode: getEmployeeNameCode(firstName, lastName),
          isAvailable: !isTaken,
          validFormat: VerificationValidators.isValidLoginId(computedId)
        }
      });
    } catch (error: any) {
      console.error('[VerificationController.validateLoginId] Error:', error);
      res.status(500).json({ success: false, message: 'Login ID validation error.' });
    }
  },

  /**
   * Verify government identity documents & banking details (PAN, IFSC, UAN, Bank Account)
   */
  verifyDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { type, value } = req.body;

      if (!type || !value) {
        res.status(400).json({
          success: false,
          message: 'Document type and value are required.'
        });
        return;
      }

      const cleanVal = String(value).trim().toUpperCase();
      let isValid = false;
      let details = '';

      switch (type.toLowerCase()) {
        case 'pan':
          isValid = VerificationValidators.isValidPAN(cleanVal);
          details = isValid
            ? `Valid Indian PAN Card format (Category: ${cleanVal[3]}, Holder initial: ${cleanVal[4]})`
            : 'Invalid PAN format. Must match [A-Z]{5}[0-9]{4}[A-Z] (e.g. ABCDE1234F).';
          break;

        case 'ifsc':
          isValid = VerificationValidators.isValidIFSC(cleanVal);
          details = isValid
            ? `Valid Indian Financial System Code format (Bank: ${cleanVal.substring(0, 4)})`
            : 'Invalid IFSC format. Must match 4 letters, zero, and 6 alphanumeric chars (e.g. HDFC0000123).';
          break;

        case 'uan':
          isValid = VerificationValidators.isValidUAN(cleanVal);
          details = isValid
            ? 'Valid Universal Account Number (12-digit EPFO).'
            : 'Invalid UAN. Must be exactly 12 numerical digits.';
          break;

        case 'bank_account':
          const digitsOnly = cleanVal.replace(/[^0-9]/g, '');
          isValid = digitsOnly.length >= 9 && digitsOnly.length <= 18;
          details = isValid
            ? `Valid Bank Account Number format (${digitsOnly.length} digits).`
            : 'Invalid Bank Account number. Must contain between 9 and 18 digits.';
          break;

        case 'email':
          isValid = VerificationValidators.isValidEmail(cleanVal);
          details = isValid ? 'Valid Email format.' : 'Invalid Email format.';
          break;

        case 'phone':
          isValid = VerificationValidators.isValidPhone(cleanVal);
          details = isValid ? 'Valid Phone format.' : 'Invalid Phone number format (must be 10-15 digits).';
          break;

        default:
          res.status(400).json({
            success: false,
            message: `Unsupported document type: ${type}. Supported: pan, ifsc, uan, bank_account, email, phone.`
          });
          return;
      }

      if (req.user) {
        db.audit.add({
          companyId: req.user.companyId,
          userId: req.user.userId,
          userRole: req.user.role,
          action: 'DOCUMENT_VERIFIED',
          details: `Document verification executed for ${type.toUpperCase()}: ${isValid ? 'VERIFIED' : 'FAILED'}`,
          ipAddress: getClientIp(req),
          userAgent: req.headers['user-agent']
        });
      }

      res.json({
        success: true,
        type: type.toLowerCase(),
        value: cleanVal,
        isValid,
        details
      });
    } catch (error: any) {
      console.error('[VerificationController.verifyDocument] Error:', error);
      res.status(500).json({ success: false, message: 'Document verification error.' });
    }
  },

  /**
   * Get Security and Authentication Audit Logs (HR Admin only)
   */
  getAuditLogs: async (req: Request, res: Response): Promise<void> => {
    try {
      const companyId = req.user?.companyId;
      const limit = Number(req.query.limit) || 100;
      const actionFilter = req.query.action as string;

      let logs = companyId ? db.audit.findByCompany(companyId, limit * 2) : db.audit.findAll(limit * 2);

      if (actionFilter) {
        logs = logs.filter(l => l.action.toLowerCase() === actionFilter.toLowerCase());
      }

      res.json({
        success: true,
        count: logs.length,
        logs: logs.slice(0, limit)
      });
    } catch (error: any) {
      console.error('[VerificationController.getAuditLogs] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to retrieve audit logs.' });
    }
  }
};
