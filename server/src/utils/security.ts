import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import type { JwtUserPayload } from '../types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'odoo-hrms-hackathon-secure-jwt-key-2026-xyz!';
const JWT_EXPIRES_IN = '7d';

/**
 * Hash password securely with bcrypt
 */
export const hashPassword = async (plainText: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainText, salt);
};

/**
 * Compare plain text password with hashed password
 */
export const comparePassword = async (plainText: string, hashed: string): Promise<boolean> => {
  return bcrypt.compare(plainText, hashed);
};

/**
 * Generate a JWT token for an authenticated user
 */
export const generateToken = (payload: JwtUserPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

/**
 * Verify and decode a JWT token
 */
export const verifyToken = (token: string): JwtUserPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtUserPayload;
  } catch {
    return null;
  }
};

/**
 * Generate a secure 6-digit numeric OTP code
 */
export const generateOTPCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Generate a temporary password (e.g. Abc#1234)
 */
export const generateTempPassword = (): string => {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const numbers = '23456789';
  const all = letters + numbers;
  
  let pwd = '';
  pwd += letters.charAt(Math.floor(Math.random() * letters.length)).toUpperCase();
  pwd += letters.charAt(Math.floor(Math.random() * letters.length)).toLowerCase();
  pwd += numbers.charAt(Math.floor(Math.random() * numbers.length));
  
  for (let i = 3; i < 8; i++) {
    pwd += all.charAt(Math.floor(Math.random() * all.length));
  }
  
  return pwd.split('').sort(() => 0.5 - Math.random()).join('');
};

/**
 * Helper to parse Company Name into a 2-letter prefix
 */
export const getCompanyPrefix = (name: string): string => {
  if (!name) return 'OI';
  if (name.toLowerCase().includes('odoo') && name.toLowerCase().includes('india')) {
    return 'OI';
  }
  const clean = name.trim().toUpperCase().replace(/[^A-Z0-9\s]/g, '');
  const words = clean.split(/\s+/);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).substring(0, 2);
  }
  return clean.substring(0, 2).padEnd(2, 'X');
};

/**
 * Helper to parse First and Last name into 4-letter employee code (2 letters from each name)
 */
export const getEmployeeNameCode = (first: string, last: string): string => {
  const f = (first || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
  const l = (last || '').trim().toUpperCase().replace(/[^A-Z]/g, '');

  const firstPart = f.substring(0, 2).padEnd(2, 'X');
  const lastPart = l 
    ? l.substring(0, 2).padEnd(2, 'X') 
    : f.substring(2, 4).padEnd(2, 'X');

  return firstPart + lastPart;
};

/**
 * Generate standard Login ID: [Prefix][NameCode][Year][4-Digit Serial]
 */
export const buildLoginId = (
  prefix: string,
  firstName: string,
  lastName: string,
  year: number,
  serial: number
): string => {
  const nameCode = getEmployeeNameCode(firstName, lastName);
  const serialStr = String(serial).padStart(4, '0');
  return `${prefix}${nameCode}${year}${serialStr}`;
};

/**
 * Validation Regex patterns for verification
 */
export const VerificationValidators = {
  isValidPAN: (pan: string): boolean => {
    return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.trim().toUpperCase());
  },
  isValidIFSC: (ifsc: string): boolean => {
    return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.trim().toUpperCase());
  },
  isValidUAN: (uan: string): boolean => {
    return /^[0-9]{12}$/.test(uan.trim());
  },
  isValidEmail: (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim().toLowerCase());
  },
  isValidPhone: (phone: string): boolean => {
    const clean = phone.replace(/[^0-9]/g, '');
    return clean.length >= 10 && clean.length <= 15;
  },
  isValidLoginId: (loginId: string): boolean => {
    // Format: 2 letters prefix + 4 letters name code + 4 digits year + 4 digits serial = 14 chars
    return /^[A-Z0-9]{2}[A-Z]{4}\d{4}\d{4}$/.test(loginId.trim().toUpperCase());
  }
};
