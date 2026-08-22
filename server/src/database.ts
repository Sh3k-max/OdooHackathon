import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  Company,
  Employee,
  VerificationOTP,
  AttendanceRecord,
  TimeOffRequest,
  AuditLog
} from './types.js';
import { hashPassword } from './utils/security.js';

interface DatabaseSchema {
  companies: Company[];
  employees: Employee[];
  verifications: VerificationOTP[];
  attendanceLogs: AttendanceRecord[];
  timeOffRequests: TimeOffRequest[];
  auditLogs: AuditLog[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

// In-memory cache for ultra-fast query and synchronous consistency
let dbCache: DatabaseSchema = {
  companies: [],
  employees: [],
  verifications: [],
  attendanceLogs: [],
  timeOffRequests: [],
  auditLogs: []
};

// Lock for safe writes
let isWriting = false;

/**
 * Ensure data directory and database file exist
 */
const initFileStructure = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
};

/**
 * Save in-memory database to disk atomically
 */
const saveToDisk = () => {
  if (isWriting) return;
  isWriting = true;
  try {
    initFileStructure();
    const tempFile = `${DB_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(dbCache, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (error) {
    console.error('[DB] Failed to save database to disk:', error);
  } finally {
    isWriting = false;
  }
};

/**
 * Load database from disk into memory
 */
const loadFromDisk = () => {
  initFileStructure();
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      dbCache = JSON.parse(data);
      return;
    } catch (error) {
      console.error('[DB] Error parsing database file, will seed fallback:', error);
    }
  }
};

/**
 * Seed initial hackathon demo data if empty
 */
export const seedInitialData = async () => {
  loadFromDisk();

  if (!dbCache.companies || dbCache.companies.length === 0) {
    console.log('[DB] Seeding initial HRMS demo data...');
    const now = new Date().toISOString();

    const hrPasswordHash = await hashPassword('adminPassword123');
    const demoCompany: Company = {
      id: 'demo-company-id',
      name: 'Odoo India',
      logo: '',
      prefix: 'OI',
      hrEmail: 'hr@odooindia.com',
      hrPasswordHash: hrPasswordHash,
      phone: '9876543210',
      isVerified: true,
      createdAt: now,
      updatedAt: now
    };

    const tempPasswordHash = await hashPassword('tempPassword123');
    const userPassHash = await hashPassword('userpass123');

    const demoEmployees: Employee[] = [
      {
        id: 'demo-employee-id',
        companyId: 'demo-company-id',
        loginId: 'OIJODO20220001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@odooindia.com',
        phone: '9876543210',
        yearOfJoining: 2022,
        serialNo: 1,
        passwordHash: tempPasswordHash,
        isTempPassword: true, // Needs password change on first login
        status: 'present',
        attendanceStatus: 'checked_in',
        department: 'R&D / Customization',
        manager: 'Marc Shadow',
        location: 'Gandhinagar, India',
        about: 'Experienced technical support specialist. Passionate about solving Odoo customization challenges.',
        jobLove: 'I love helping clients streamline their operations and working with a collaborative development team.',
        interests: 'Playing chess, reading technology blogs, and coding open-source widgets.',
        skills: ['Odoo Framework', 'Python', 'React', 'JavaScript', 'PostgreSQL'],
        certifications: ['Odoo Certified v16 Developer', 'AWS Cloud Practitioner'],
        
        // Private details
        dob: '1995-04-12',
        residingAddress: 'Flat 402, Sunshine Heights, Gandhinagar, Gujarat',
        nationality: 'Indian',
        personalEmail: 'john.doe.personal@gmail.com',
        gender: 'Male',
        maritalStatus: 'Single',
        bankAccount: '50100492817281',
        bankName: 'HDFC Bank',
        ifscCode: 'HDFC0000123',
        panNo: 'ABCDE1234F',
        uanNo: '100123456789',
        empCode: 'EMP001',
        isEmailVerified: true,
        isPhoneVerified: true,
        isIdentityVerified: true,

        salaryInfo: {
          monthWage: 50000,
          workingDays: 5,
          workingHours: 40,
          breakTime: 1
        },
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'emp-2',
        companyId: 'demo-company-id',
        loginId: 'OIMASH20230002',
        firstName: 'Marc',
        lastName: 'Shadow',
        email: 'marc.shadow@odooindia.com',
        phone: '9123456789',
        yearOfJoining: 2023,
        serialNo: 2,
        passwordHash: userPassHash,
        isTempPassword: false,
        status: 'leave',
        attendanceStatus: 'checked_out',
        department: 'Engineering Management',
        manager: 'HR Admin',
        location: 'Mumbai, India',
        about: 'Senior lead engineer specializing in ERP integration and modular database systems.',
        jobLove: 'I enjoy designing scalable APIs and mentoring junior developer teams.',
        interests: 'Photography, hiking, and building mechanical keyboards.',
        skills: ['System Architecture', 'Python', 'SQL Optimization', 'Docker', 'Kubernetes'],
        certifications: ['Odoo Certified v17 Expert', 'Scrum Master Certified'],
        
        dob: '1988-08-20',
        residingAddress: '12-A, Marine Drive Towers, Mumbai, Maharashtra',
        nationality: 'Indian',
        personalEmail: 'marc.shadow.personal@gmail.com',
        gender: 'Male',
        maritalStatus: 'Married',
        bankAccount: '000491827163',
        bankName: 'ICICI Bank',
        ifscCode: 'ICIC0000456',
        panNo: 'FGHIJ5678K',
        uanNo: '100987654321',
        empCode: 'EMP002',
        isEmailVerified: true,
        isPhoneVerified: true,
        isIdentityVerified: true,

        salaryInfo: {
          monthWage: 120000,
          workingDays: 5,
          workingHours: 40,
          breakTime: 1
        },
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'emp-3',
        companyId: 'demo-company-id',
        loginId: 'OIALAL20240003',
        firstName: 'Alice',
        lastName: 'Albon',
        email: 'alice.albon@odooindia.com',
        phone: '9988776655',
        yearOfJoining: 2024,
        serialNo: 3,
        passwordHash: userPassHash,
        isTempPassword: false,
        status: 'absent',
        attendanceStatus: 'checked_out',
        department: 'Human Resources / Operations',
        manager: 'HR Admin',
        location: 'Gandhinagar, India',
        about: 'HR specialist managing employee onboarding, relations, and operations registry.',
        jobLove: 'Connecting with people, helping team members grow, and building a great company culture.',
        interests: 'Yoga, watercolor painting, and volunteer work.',
        skills: ['Employee Relations', 'Recruiting', 'Conflict Resolution', 'Excel'],
        certifications: ['SHRM Certified Professional'],
        
        dob: '1992-11-05',
        residingAddress: 'Sector 21, Shivalik Apartments, Gandhinagar, Gujarat',
        nationality: 'Indian',
        personalEmail: 'alice.albon.personal@gmail.com',
        gender: 'Female',
        maritalStatus: 'Married',
        bankAccount: '20491827361',
        bankName: 'State Bank of India',
        ifscCode: 'SBIN0000789',
        panNo: 'LMNOP9012Q',
        uanNo: '100654321098',
        empCode: 'EMP003',
        isEmailVerified: true,
        isPhoneVerified: true,
        isIdentityVerified: true,

        salaryInfo: {
          monthWage: 45000,
          workingDays: 5,
          workingHours: 40,
          breakTime: 1
        },
        createdAt: now,
        updatedAt: now
      }
    ];

    const demoAttendance: AttendanceRecord[] = [
      {
        id: 'att-1',
        companyId: 'demo-company-id',
        employeeId: 'demo-employee-id',
        employeeName: 'John Doe',
        date: '2026-08-21',
        checkIn: '09:15:30 AM',
        checkOut: '06:05:12 PM',
        workingHours: '8h 49m',
        createdAt: now
      },
      {
        id: 'att-2',
        companyId: 'demo-company-id',
        employeeId: 'emp-2',
        employeeName: 'Marc Shadow',
        date: '2026-08-20',
        checkIn: '08:58:00 AM',
        checkOut: '05:30:00 PM',
        workingHours: '8h 32m',
        createdAt: now
      }
    ];

    const demoTimeOff: TimeOffRequest[] = [
      {
        id: 'to-1',
        companyId: 'demo-company-id',
        employeeId: 'emp-2',
        employeeName: 'Marc Shadow',
        startDate: '2026-08-22',
        endDate: '2026-08-25',
        reason: 'Medical checkup and recovery',
        status: 'approved',
        reviewedBy: 'hr-admin',
        reviewedAt: now,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'to-2',
        companyId: 'demo-company-id',
        employeeId: 'emp-3',
        employeeName: 'Alice Albon',
        startDate: '2026-09-01',
        endDate: '2026-09-03',
        reason: 'Family event trip',
        status: 'pending',
        createdAt: now,
        updatedAt: now
      }
    ];

    const demoAuditLogs: AuditLog[] = [
      {
        id: 'log-1',
        companyId: 'demo-company-id',
        userId: 'system',
        userRole: 'system',
        action: 'COMPANY_REGISTERED',
        details: 'Initial company system initialized with Odoo India credentials',
        timestamp: now
      }
    ];

    dbCache = {
      companies: [demoCompany],
      employees: demoEmployees,
      verifications: [],
      attendanceLogs: demoAttendance,
      timeOffRequests: demoTimeOff,
      auditLogs: demoAuditLogs
    };

    saveToDisk();
    console.log('[DB] Seeding completed successfully.');
  }
};

// -------------------------------------------------------------
// Database Repositories
// -------------------------------------------------------------

export const db = {
  // Companies
  companies: {
    find: (predicate: (c: Company) => boolean): Company | undefined => {
      return dbCache.companies.find(predicate);
    },
    findAll: (): Company[] => {
      return [...dbCache.companies];
    },
    findById: (id: string): Company | undefined => {
      return dbCache.companies.find(c => c.id === id);
    },
    findByEmail: (email: string): Company | undefined => {
      return dbCache.companies.find(c => c.hrEmail.toLowerCase() === email.trim().toLowerCase());
    },
    create: (company: Company): Company => {
      dbCache.companies.push(company);
      saveToDisk();
      return company;
    },
    update: (id: string, updates: Partial<Company>): Company | null => {
      const idx = dbCache.companies.findIndex(c => c.id === id);
      if (idx === -1) return null;
      dbCache.companies[idx] = {
        ...dbCache.companies[idx],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      saveToDisk();
      return dbCache.companies[idx];
    }
  },

  // Employees
  employees: {
    find: (predicate: (e: Employee) => boolean): Employee | undefined => {
      return dbCache.employees.find(predicate);
    },
    filter: (predicate: (e: Employee) => boolean): Employee[] => {
      return dbCache.employees.filter(predicate);
    },
    findAll: (): Employee[] => {
      return [...dbCache.employees];
    },
    findById: (id: string): Employee | undefined => {
      return dbCache.employees.find(e => e.id === id);
    },
    findByLoginId: (loginId: string): Employee | undefined => {
      return dbCache.employees.find(e => e.loginId.toUpperCase() === loginId.trim().toUpperCase());
    },
    findByEmail: (email: string): Employee | undefined => {
      return dbCache.employees.find(e => e.email.toLowerCase() === email.trim().toLowerCase());
    },
    findByCompany: (companyId: string): Employee[] => {
      return dbCache.employees.filter(e => e.companyId === companyId);
    },
    create: (employee: Employee): Employee => {
      dbCache.employees.push(employee);
      saveToDisk();
      return employee;
    },
    update: (id: string, updates: Partial<Employee>): Employee | null => {
      const idx = dbCache.employees.findIndex(e => e.id === id);
      if (idx === -1) return null;
      dbCache.employees[idx] = {
        ...dbCache.employees[idx],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      saveToDisk();
      return dbCache.employees[idx];
    },
    delete: (id: string): boolean => {
      const initialLen = dbCache.employees.length;
      dbCache.employees = dbCache.employees.filter(e => e.id !== id);
      if (dbCache.employees.length !== initialLen) {
        saveToDisk();
        return true;
      }
      return false;
    }
  },

  // Verifications & OTPs
  verifications: {
    create: (otp: VerificationOTP): VerificationOTP => {
      dbCache.verifications.push(otp);
      saveToDisk();
      return otp;
    },
    findValid: (identifier: string, code: string, purpose: string): VerificationOTP | undefined => {
      const now = new Date().toISOString();
      return dbCache.verifications.find(
        v =>
          v.identifier.toLowerCase() === identifier.trim().toLowerCase() &&
          v.otpCode === code.trim() &&
          v.purpose === purpose &&
          !v.isUsed &&
          v.expiresAt > now
      );
    },
    markUsed: (id: string): void => {
      const item = dbCache.verifications.find(v => v.id === id);
      if (item) {
        item.isUsed = true;
        saveToDisk();
      }
    },
    cleanExpired: (): void => {
      const now = new Date().toISOString();
      dbCache.verifications = dbCache.verifications.filter(v => v.expiresAt > now || !v.isUsed);
      saveToDisk();
    }
  },

  // Attendance Logs
  attendance: {
    filter: (predicate: (a: AttendanceRecord) => boolean): AttendanceRecord[] => {
      return dbCache.attendanceLogs.filter(predicate);
    },
    findAll: (): AttendanceRecord[] => {
      return [...dbCache.attendanceLogs];
    },
    findByCompany: (companyId: string): AttendanceRecord[] => {
      return dbCache.attendanceLogs.filter(a => a.companyId === companyId);
    },
    findByEmployee: (employeeId: string): AttendanceRecord[] => {
      return dbCache.attendanceLogs.filter(a => a.employeeId === employeeId);
    },
    findTodayActive: (employeeId: string, dateStr: string): AttendanceRecord | undefined => {
      return dbCache.attendanceLogs.find(
        a => a.employeeId === employeeId && a.date === dateStr && !a.checkOut
      );
    },
    create: (record: AttendanceRecord): AttendanceRecord => {
      dbCache.attendanceLogs.unshift(record);
      saveToDisk();
      return record;
    },
    update: (id: string, updates: Partial<AttendanceRecord>): AttendanceRecord | null => {
      const idx = dbCache.attendanceLogs.findIndex(a => a.id === id);
      if (idx === -1) return null;
      dbCache.attendanceLogs[idx] = {
        ...dbCache.attendanceLogs[idx],
        ...updates
      };
      saveToDisk();
      return dbCache.attendanceLogs[idx];
    }
  },

  // Time Off Requests
  timeOff: {
    filter: (predicate: (t: TimeOffRequest) => boolean): TimeOffRequest[] => {
      return dbCache.timeOffRequests.filter(predicate);
    },
    findAll: (): TimeOffRequest[] => {
      return [...dbCache.timeOffRequests];
    },
    findByCompany: (companyId: string): TimeOffRequest[] => {
      return dbCache.timeOffRequests.filter(t => t.companyId === companyId);
    },
    findByEmployee: (employeeId: string): TimeOffRequest[] => {
      return dbCache.timeOffRequests.filter(t => t.employeeId === employeeId);
    },
    findById: (id: string): TimeOffRequest | undefined => {
      return dbCache.timeOffRequests.find(t => t.id === id);
    },
    create: (request: TimeOffRequest): TimeOffRequest => {
      dbCache.timeOffRequests.unshift(request);
      saveToDisk();
      return request;
    },
    update: (id: string, updates: Partial<TimeOffRequest>): TimeOffRequest | null => {
      const idx = dbCache.timeOffRequests.findIndex(t => t.id === id);
      if (idx === -1) return null;
      dbCache.timeOffRequests[idx] = {
        ...dbCache.timeOffRequests[idx],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      saveToDisk();
      return dbCache.timeOffRequests[idx];
    }
  },

  // Audit Logs
  audit: {
    add: (log: Omit<AuditLog, 'id' | 'timestamp'>): AuditLog => {
      const fullLog: AuditLog = {
        id: 'audit_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        ...log,
        timestamp: new Date().toISOString()
      };
      dbCache.auditLogs.unshift(fullLog);
      // Cap audit logs at 1000 entries
      if (dbCache.auditLogs.length > 1000) {
        dbCache.auditLogs = dbCache.auditLogs.slice(0, 1000);
      }
      saveToDisk();
      return fullLog;
    },
    findAll: (limit = 100): AuditLog[] => {
      return dbCache.auditLogs.slice(0, limit);
    },
    findByCompany: (companyId: string, limit = 100): AuditLog[] => {
      return dbCache.auditLogs
        .filter(l => !l.companyId || l.companyId === companyId)
        .slice(0, limit);
    }
  }
};
