import type { Request, Response } from 'express';
import { db } from '../database.js';
import {
  hashPassword,
  comparePassword,
  generateToken,
  generateOTPCode,
  getCompanyPrefix,
  VerificationValidators
} from '../utils/security.js';
import { getClientIp } from '../middleware/auth.js';
import type { Company, VerificationOTP } from '../types.js';
import { sendSignupOTPEmail } from '../utils/mailer.js';

export const authController = {
  /**
   * Register a new Company + HR Admin
   * Generates a 6-digit verification OTP code
   */
  registerCompany: async (req: Request, res: Response): Promise<void> => {
    try {
      const { companyName, email, phone, password, logo } = req.body;

      if (!companyName || !email || !password) {
        res.status(400).json({
          success: false,
          message: 'Company name, email, and password are required.'
        });
        return;
      }

      if (!VerificationValidators.isValidEmail(email)) {
        res.status(400).json({
          success: false,
          message: 'Invalid email address format.'
        });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long.'
        });
        return;
      }

      // Check if HR email already registered
      const existing = db.companies.findByEmail(email);
      let companyId: string;
      const now = new Date().toISOString();

      if (existing) {
        if (existing.isVerified) {
          res.status(409).json({
            success: false,
            message: 'A verified company with this HR email already exists. Please sign in.'
          });
          return;
        }
        // Unverified company re-submitting details: update and send fresh OTP
        companyId = existing.id;
        const passwordHash = await hashPassword(password);
        db.companies.update(companyId, {
          name: companyName.trim(),
          logo: logo || existing.logo,
          prefix: getCompanyPrefix(companyName),
          hrPasswordHash: passwordHash,
          phone: phone ? phone.trim() : existing.phone,
          updatedAt: now
        });
      } else {
        const prefix = getCompanyPrefix(companyName);
        const passwordHash = await hashPassword(password);
        companyId = 'comp_' + Date.now();
        const newCompany: Company = {
          id: companyId,
          name: companyName.trim(),
          logo: logo || '',
          prefix,
          hrEmail: email.trim().toLowerCase(),
          hrPasswordHash: passwordHash,
          phone: phone ? phone.trim() : '',
          isVerified: false,
          createdAt: now,
          updatedAt: now
        };
        db.companies.create(newCompany);
      }

      // Generate 6-digit OTP (expires in 10 minutes)
      const otpCode = generateOTPCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      const otpRecord: VerificationOTP = {
        id: 'otp_' + Date.now(),
        identifier: email.trim().toLowerCase(),
        otpCode,
        purpose: 'COMPANY_SIGNUP',
        expiresAt,
        isUsed: false,
        metadata: { companyId },
        createdAt: now
      };

      db.verifications.create(otpRecord);

      // Audit Log
      db.audit.add({
        companyId,
        userId: 'anonymous',
        userRole: 'anonymous',
        action: 'COMPANY_REGISTERED',
        details: `Company "${companyName}" registered by ${email}. OTP generated.`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      // Send SMTP or simulator mail
      await sendSignupOTPEmail(email.trim().toLowerCase(), otpCode, companyName.trim()).catch(err => {
        console.error('Failed to send registration OTP email:', err);
      });

      console.log(`\n========================================`);
      console.log(`[VERIFICATION OTP] For: ${email}`);
      console.log(`[OTP CODE]: ${otpCode} (Valid for 10 min)`);
      console.log(`========================================\n`);

      const savedCompany = db.companies.findById(companyId);

      res.status(201).json({
        success: true,
        message: 'Company registered successfully. Verification code sent.',
        company: savedCompany ? {
          id: savedCompany.id,
          name: savedCompany.name,
          prefix: savedCompany.prefix,
          hrEmail: savedCompany.hrEmail,
          logo: savedCompany.logo
        } : undefined,
        // Return metadata for verification context
        verification: {
          identifier: email,
          expiresInMinutes: 10
        }
      });
    } catch (error: any) {
      console.error('[AuthController.registerCompany] Error:', error);
      res.status(500).json({ success: false, message: 'Internal server error during registration.' });
    }
  },

  /**
   * Verify Company registration OTP
   */
  verifyCompanyRegistration: async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, otpCode } = req.body;

      if (!email || !otpCode) {
        res.status(400).json({
          success: false,
          message: 'Email and OTP code are required.'
        });
        return;
      }

      const validOtp = db.verifications.findValid(email, otpCode, 'COMPANY_SIGNUP');
      if (!validOtp) {
        res.status(400).json({
          success: false,
          message: 'Invalid or expired verification code.'
        });
        return;
      }

      const company = db.companies.findByEmail(email);
      if (!company) {
        res.status(404).json({
          success: false,
          message: 'Company not found.'
        });
        return;
      }

      // Mark OTP used and company verified
      db.verifications.markUsed(validOtp.id);
      db.companies.update(company.id, { isVerified: true });

      // Generate JWT Token
      const token = generateToken({
        userId: 'hr-' + company.id,
        role: 'hr',
        companyId: company.id,
        email: company.hrEmail,
        name: `${company.name} Admin`
      });

      db.audit.add({
        companyId: company.id,
        userId: 'hr-' + company.id,
        userRole: 'hr',
        action: 'COMPANY_VERIFIED',
        details: `Company "${company.name}" successfully verified with OTP.`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      res.json({
        success: true,
        message: 'Account verified successfully.',
        token,
        session: {
          role: 'hr',
          id: 'hr-' + company.id,
          name: `${company.name} Admin`,
          email: company.hrEmail,
          companyId: company.id,
          companyName: company.name
        }
      });
    } catch (error: any) {
      console.error('[AuthController.verifyCompanyRegistration] Error:', error);
      res.status(500).json({ success: false, message: 'Verification failed.' });
    }
  },

  /**
   * Unified Login Endpoint (HR Admin or Employee)
   */
  login: async (req: Request, res: Response): Promise<void> => {
    try {
      const { loginIdOrEmail, password, role } = req.body;

      if (!loginIdOrEmail || !password) {
        res.status(400).json({
          success: false,
          message: 'Please provide email/login ID and password.'
        });
        return;
      }

      const input = loginIdOrEmail.trim().toLowerCase();

      // 1. Attempt HR Login
      const matchedCompany = db.companies.find(
        c => c.hrEmail.toLowerCase() === input
      );

      if (matchedCompany && (!role || role === 'hr')) {
        const isMatch = await comparePassword(password, matchedCompany.hrPasswordHash);
        if (isMatch) {
          const token = generateToken({
            userId: 'hr-' + matchedCompany.id,
            role: 'hr',
            companyId: matchedCompany.id,
            email: matchedCompany.hrEmail,
            name: `${matchedCompany.name} Admin`
          });

          db.audit.add({
            companyId: matchedCompany.id,
            userId: 'hr-' + matchedCompany.id,
            userRole: 'hr',
            action: 'LOGIN_SUCCESS',
            details: `HR Admin logged in: ${matchedCompany.hrEmail}`,
            ipAddress: getClientIp(req),
            userAgent: req.headers['user-agent']
          });

          res.json({
            success: true,
            message: 'Login successful.',
            token,
            session: {
              role: 'hr',
              id: 'hr-' + matchedCompany.id,
              name: `${matchedCompany.name} Admin`,
              email: matchedCompany.hrEmail,
              companyId: matchedCompany.id,
              companyName: matchedCompany.name
            }
          });
          return;
        } else {
          db.audit.add({
            companyId: matchedCompany.id,
            userRole: 'hr',
            action: 'LOGIN_FAILED',
            details: `Failed HR login attempt for ${matchedCompany.hrEmail}: Incorrect password`,
            ipAddress: getClientIp(req),
            userAgent: req.headers['user-agent']
          });

          res.status(401).json({
            success: false,
            message: 'Incorrect password.'
          });
          return;
        }
      }

      // 2. Attempt Employee Login (by Login ID or Email)
      const matchedEmployee = db.employees.find(
        e => e.loginId.toLowerCase() === input || e.email.toLowerCase() === input
      );

      if (matchedEmployee && (!role || role === 'employee')) {
        const isMatch = await comparePassword(password, matchedEmployee.passwordHash);
        if (isMatch) {
          const company = db.companies.findById(matchedEmployee.companyId);
          const companyName = company ? company.name : 'HRMS';

          const token = generateToken({
            userId: matchedEmployee.id,
            role: 'employee',
            companyId: matchedEmployee.companyId,
            email: matchedEmployee.email,
            loginId: matchedEmployee.loginId,
            name: `${matchedEmployee.firstName} ${matchedEmployee.lastName}`,
            isTempPassword: matchedEmployee.isTempPassword
          });

          db.audit.add({
            companyId: matchedEmployee.companyId,
            userId: matchedEmployee.id,
            userRole: 'employee',
            action: 'LOGIN_SUCCESS',
            details: `Employee logged in: ${matchedEmployee.loginId} (${matchedEmployee.firstName} ${matchedEmployee.lastName})${matchedEmployee.isTempPassword ? ' [Requires Password Reset]' : ''}`,
            ipAddress: getClientIp(req),
            userAgent: req.headers['user-agent']
          });

          res.json({
            success: true,
            message: matchedEmployee.isTempPassword
              ? 'Temporary password detected. Password change required.'
              : 'Login successful.',
            token,
            requiresPasswordChange: !!matchedEmployee.isTempPassword,
            employee: {
              id: matchedEmployee.id,
              loginId: matchedEmployee.loginId,
              firstName: matchedEmployee.firstName,
              lastName: matchedEmployee.lastName,
              email: matchedEmployee.email,
              isTempPassword: matchedEmployee.isTempPassword
            },
            session: {
              role: 'employee',
              id: matchedEmployee.id,
              name: `${matchedEmployee.firstName} ${matchedEmployee.lastName}`,
              email: matchedEmployee.email,
              loginId: matchedEmployee.loginId,
              companyId: matchedEmployee.companyId,
              companyName: companyName,
              isTempPassword: matchedEmployee.isTempPassword
            }
          });
          return;
        } else {
          db.audit.add({
            companyId: matchedEmployee.companyId,
            userId: matchedEmployee.id,
            userRole: 'employee',
            action: 'LOGIN_FAILED',
            details: `Failed Employee login attempt for ${matchedEmployee.loginId}: Incorrect password`,
            ipAddress: getClientIp(req),
            userAgent: req.headers['user-agent']
          });

          res.status(401).json({
            success: false,
            message: 'Incorrect password.'
          });
          return;
        }
      }

      // No match found
      db.audit.add({
        userRole: 'anonymous',
        action: 'LOGIN_FAILED',
        details: `Failed login attempt for nonexistent user: ${input}`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      res.status(404).json({
        success: false,
        message: 'Account not found. Please check your credentials or sign up.'
      });
    } catch (error: any) {
      console.error('[AuthController.login] Error:', error);
      res.status(500).json({ success: false, message: 'Internal server error during login.' });
    }
  },

  /**
   * Change Temporary Password
   */
  changeTempPassword: async (req: Request, res: Response): Promise<void> => {
    try {
      const { employeeId, loginId, newPassword } = req.body;

      if (!newPassword || newPassword.length < 6) {
        res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters long.'
        });
        return;
      }

      let employee = null;
      if (employeeId) {
        employee = db.employees.findById(employeeId);
      } else if (loginId) {
        employee = db.employees.findByLoginId(loginId);
      } else if (req.user) {
        employee = db.employees.findById(req.user.userId);
      }

      if (!employee) {
        res.status(404).json({
          success: false,
          message: 'Employee record not found.'
        });
        return;
      }

      // Check if new password is same as old temporary password
      const isSame = await comparePassword(newPassword, employee.passwordHash);
      if (isSame) {
        res.status(400).json({
          success: false,
          message: 'New password cannot be identical to the temporary password.'
        });
        return;
      }

      const newHash = await hashPassword(newPassword);
      const updated = db.employees.update(employee.id, {
        passwordHash: newHash,
        isTempPassword: false
      });

      const company = db.companies.findById(employee.companyId);
      const token = generateToken({
        userId: employee.id,
        role: 'employee',
        companyId: employee.companyId,
        email: employee.email,
        loginId: employee.loginId,
        name: `${employee.firstName} ${employee.lastName}`,
        isTempPassword: false
      });

      db.audit.add({
        companyId: employee.companyId,
        userId: employee.id,
        userRole: 'employee',
        action: 'TEMP_PASSWORD_RESET',
        details: `Employee ${employee.loginId} successfully changed their temporary password.`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      res.json({
        success: true,
        message: 'Password updated successfully.',
        token,
        session: {
          role: 'employee',
          id: employee.id,
          name: `${employee.firstName} ${employee.lastName}`,
          email: employee.email,
          loginId: employee.loginId,
          companyId: employee.companyId,
          companyName: company ? company.name : 'HRMS',
          isTempPassword: false
        },
        employee: updated
      });
    } catch (error: any) {
      console.error('[AuthController.changeTempPassword] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to update password.' });
    }
  },

  /**
   * Request OTP for Forgot Password / Verification
   */
  sendOTP: async (req: Request, res: Response): Promise<void> => {
    try {
      const { identifier, purpose = 'PASSWORD_RESET' } = req.body;

      if (!identifier) {
        res.status(400).json({
          success: false,
          message: 'Identifier (Email or Login ID) is required.'
        });
        return;
      }

      const otpCode = generateOTPCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      const otpRecord: VerificationOTP = {
        id: 'otp_' + Date.now(),
        identifier: identifier.trim().toLowerCase(),
        otpCode,
        purpose: purpose as any,
        expiresAt,
        isUsed: false,
        createdAt: new Date().toISOString()
      };

      db.verifications.create(otpRecord);

      db.audit.add({
        userRole: 'anonymous',
        action: 'OTP_SENT',
        details: `OTP code generated for ${identifier} with purpose: ${purpose}`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      // Dispatch email if identifier is an email address or employee login ID
      let targetEmail = identifier.trim().toLowerCase();
      if (!targetEmail.includes('@')) {
        const emp = db.employees.findByLoginId(identifier.trim());
        if (emp?.email) {
          targetEmail = emp.email;
        }
      }

      if (targetEmail.includes('@')) {
        await sendSignupOTPEmail(targetEmail, otpCode, 'DayFlow HRMS').catch(err => {
          console.error('Failed to send OTP email:', err);
        });
      }

      console.log(`\n========================================`);
      console.log(`[OTP SENT] To: ${identifier} (${targetEmail})`);
      console.log(`[PURPOSE]: ${purpose}`);
      console.log(`[CODE]: ${otpCode} (Valid 10 min)`);
      console.log(`========================================\n`);

      res.json({
        success: true,
        message: `Verification code sent to ${identifier}.`,
        verification: {
          identifier,
          expiresInMinutes: 10
        }
      });
    } catch (error: any) {
      console.error('[AuthController.sendOTP] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to send OTP.' });
    }
  },

  /**
   * Verify an OTP Code
   */
  verifyOTP: async (req: Request, res: Response): Promise<void> => {
    try {
      const { identifier, otpCode, purpose = 'PASSWORD_RESET' } = req.body;

      if (!identifier || !otpCode) {
        res.status(400).json({
          success: false,
          message: 'Identifier and OTP code are required.'
        });
        return;
      }

      const validOtp = db.verifications.findValid(identifier, otpCode, purpose);
      if (!validOtp) {
        res.status(400).json({
          success: false,
          message: 'Invalid or expired OTP code.'
        });
        return;
      }

      db.verifications.markUsed(validOtp.id);

      db.audit.add({
        userRole: 'anonymous',
        action: 'OTP_VERIFIED',
        details: `OTP successfully verified for ${identifier}`,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']
      });

      res.json({
        success: true,
        message: 'OTP verified successfully.'
      });
    } catch (error: any) {
      console.error('[AuthController.verifyOTP] Error:', error);
      res.status(500).json({ success: false, message: 'Verification error.' });
    }
  },

  /**
   * Reset password with valid OTP
   */
  resetPassword: async (req: Request, res: Response): Promise<void> => {
    try {
      const { identifier, otpCode, newPassword } = req.body;

      if (!identifier || !otpCode || !newPassword) {
        res.status(400).json({
          success: false,
          message: 'Identifier, OTP code, and new password are required.'
        });
        return;
      }

      if (newPassword.length < 6) {
        res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters long.'
        });
        return;
      }

      const validOtp = db.verifications.findValid(identifier, otpCode, 'PASSWORD_RESET');
      if (!validOtp) {
        res.status(400).json({
          success: false,
          message: 'Invalid or expired OTP code.'
        });
        return;
      }

      const newHash = await hashPassword(newPassword);

      // Check if HR company email
      const company = db.companies.findByEmail(identifier);
      if (company) {
        db.companies.update(company.id, { hrPasswordHash: newHash });
        db.verifications.markUsed(validOtp.id);

        db.audit.add({
          companyId: company.id,
          userId: 'hr-' + company.id,
          userRole: 'hr',
          action: 'PASSWORD_CHANGED',
          details: `HR Admin password reset via OTP for ${company.hrEmail}`,
          ipAddress: getClientIp(req),
          userAgent: req.headers['user-agent']
        });

        res.json({
          success: true,
          message: 'HR password reset successfully. You can now log in.'
        });
        return;
      }

      // Check if Employee (by email or login ID)
      const employee = db.employees.find(
        e => e.email.toLowerCase() === identifier.toLowerCase() || e.loginId.toLowerCase() === identifier.toLowerCase()
      );

      if (employee) {
        db.employees.update(employee.id, {
          passwordHash: newHash,
          isTempPassword: false
        });
        db.verifications.markUsed(validOtp.id);

        db.audit.add({
          companyId: employee.companyId,
          userId: employee.id,
          userRole: 'employee',
          action: 'PASSWORD_CHANGED',
          details: `Employee password reset via OTP for ${employee.loginId}`,
          ipAddress: getClientIp(req),
          userAgent: req.headers['user-agent']
        });

        res.json({
          success: true,
          message: 'Password reset successfully. You can now log in.'
        });
        return;
      }

      res.status(404).json({
        success: false,
        message: 'Account associated with identifier not found.'
      });
    } catch (error: any) {
      console.error('[AuthController.resetPassword] Error:', error);
      res.status(500).json({ success: false, message: 'Password reset failed.' });
    }
  },

  /**
   * Get Current Authenticated Profile
   */
  getMe: async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const company = db.companies.findById(req.user.companyId);

      if (req.user.role === 'hr') {
        res.json({
          success: true,
          session: {
            role: 'hr',
            id: req.user.userId,
            name: req.user.name,
            email: req.user.email,
            companyId: req.user.companyId,
            companyName: company ? company.name : 'Company'
          },
          company: company
            ? {
                id: company.id,
                name: company.name,
                logo: company.logo,
                prefix: company.prefix,
                hrEmail: company.hrEmail
              }
            : null
        });
        return;
      }

      // Employee profile
      const employee = db.employees.findById(req.user.userId);
      if (!employee) {
        res.status(404).json({ success: false, message: 'Employee profile not found.' });
        return;
      }

      // Exclude password hash from response
      const { passwordHash, ...safeEmployee } = employee;

      res.json({
        success: true,
        session: {
          role: 'employee',
          id: employee.id,
          name: `${employee.firstName} ${employee.lastName}`,
          email: employee.email,
          loginId: employee.loginId,
          companyId: employee.companyId,
          companyName: company ? company.name : 'Company',
          isTempPassword: employee.isTempPassword
        },
        employee: safeEmployee,
        company: company
          ? {
              id: company.id,
              name: company.name,
              logo: company.logo,
              prefix: company.prefix
            }
          : null
      });
    } catch (error: any) {
      console.error('[AuthController.getMe] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
    }
  }
};
