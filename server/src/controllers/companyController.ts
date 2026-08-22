import type { Request, Response } from 'express';
import { db } from '../database.js';

export const companyController = {
  /**
   * Get all companies (public listing for dropdowns or selection)
   */
  getAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const companies = db.companies.findAll().map(c => ({
        id: c.id,
        name: c.name,
        logo: c.logo,
        prefix: c.prefix,
        hrEmail: c.hrEmail,
        isVerified: c.isVerified
      }));

      res.json({
        success: true,
        companies
      });
    } catch (error: any) {
      console.error('[CompanyController.getAll] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to retrieve companies.' });
    }
  },

  /**
   * Get current company
   */
  getCurrent: async (req: Request, res: Response): Promise<void> => {
    try {
      const companyId = req.user?.companyId || req.query.companyId as string || 'demo-company-id';
      const company = db.companies.findById(companyId);

      if (!company) {
        res.status(404).json({ success: false, message: 'Company not found.' });
        return;
      }

      res.json({
        success: true,
        company: {
          id: company.id,
          name: company.name,
          logo: company.logo,
          prefix: company.prefix,
          hrEmail: company.hrEmail,
          phone: company.phone,
          isVerified: company.isVerified
        }
      });
    } catch (error: any) {
      console.error('[CompanyController.getCurrent] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to retrieve company.' });
    }
  },

  /**
   * Update company details (HR only)
   */
  update: async (req: Request, res: Response): Promise<void> => {
    try {
      const companyId = req.user?.companyId;
      if (!companyId) {
        res.status(400).json({ success: false, message: 'Company ID is missing.' });
        return;
      }

      const { name, logo, prefix, phone } = req.body;
      const updates: any = {};
      if (name) updates.name = name.trim();
      if (logo !== undefined) updates.logo = logo;
      if (prefix) updates.prefix = prefix.trim().toUpperCase();
      if (phone !== undefined) updates.phone = phone;

      const updated = db.companies.update(companyId, updates);

      res.json({
        success: true,
        message: 'Company profile updated.',
        company: updated
      });
    } catch (error: any) {
      console.error('[CompanyController.update] Error:', error);
      res.status(500).json({ success: false, message: 'Failed to update company.' });
    }
  }
};
