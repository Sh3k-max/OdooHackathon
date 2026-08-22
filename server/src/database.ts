import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import type {
  Company,
  Employee,
  VerificationOTP,
  AttendanceRecord,
  TimeOffRequest,
  AuditLog
} from './types.js';
import { hashPassword } from './utils/security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'hrms.db');

/**
 * Ensure data directory exists
 */
const initFileStructure = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
};

initFileStructure();
const sqlDb = new Database(DB_FILE);
sqlDb.pragma('foreign_keys = ON');

// Initialize database schema tables if not exist
sqlDb.exec(`
  CREATE TABLE IF NOT EXISTS companies (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    logo TEXT,
    prefix TEXT NOT NULL,
    hrEmail TEXT UNIQUE NOT NULL,
    hrPasswordHash TEXT NOT NULL,
    phone TEXT,
    isVerified INTEGER NOT NULL,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS employees (
    id TEXT PRIMARY KEY,
    companyId TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    loginId TEXT UNIQUE NOT NULL,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    yearOfJoining INTEGER NOT NULL,
    serialNo INTEGER NOT NULL,
    passwordHash TEXT NOT NULL,
    isTempPassword INTEGER NOT NULL,
    status TEXT NOT NULL,
    attendanceStatus TEXT NOT NULL,
    avatar TEXT,
    department TEXT,
    manager TEXT,
    location TEXT,
    about TEXT,
    jobLove TEXT,
    interests TEXT,
    skills TEXT,
    certifications TEXT,
    dob TEXT,
    residingAddress TEXT,
    nationality TEXT,
    personalEmail TEXT,
    gender TEXT,
    maritalStatus TEXT,
    bankAccount TEXT,
    bankName TEXT,
    ifscCode TEXT,
    panNo TEXT,
    uanNo TEXT,
    empCode TEXT,
    isEmailVerified INTEGER,
    isPhoneVerified INTEGER,
    isIdentityVerified INTEGER,
    salaryInfo TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS verifications (
    id TEXT PRIMARY KEY,
    identifier TEXT NOT NULL,
    otpCode TEXT NOT NULL,
    purpose TEXT NOT NULL,
    expiresAt TEXT NOT NULL,
    isUsed INTEGER NOT NULL,
    metadata TEXT,
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS attendanceLogs (
    id TEXT PRIMARY KEY,
    companyId TEXT NOT NULL,
    employeeId TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    employeeName TEXT NOT NULL,
    date TEXT NOT NULL,
    checkIn TEXT NOT NULL,
    checkOut TEXT,
    workingHours TEXT,
    createdAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS timeOffRequests (
    id TEXT PRIMARY KEY,
    companyId TEXT NOT NULL,
    employeeId TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    employeeName TEXT NOT NULL,
    startDate TEXT NOT NULL,
    endDate TEXT NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL,
    reviewedBy TEXT,
    reviewedAt TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS auditLogs (
    id TEXT PRIMARY KEY,
    companyId TEXT,
    userId TEXT,
    userRole TEXT,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    ipAddress TEXT,
    userAgent TEXT,
    timestamp TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_employees_login ON employees(loginId);
  CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
  CREATE INDEX IF NOT EXISTS idx_companies_hr_email ON companies(hrEmail);
  CREATE INDEX IF NOT EXISTS idx_verifications_identifier ON verifications(identifier);
`);

// -------------------------------------------------------------
// Database Mapping Helpers
// -------------------------------------------------------------

const toBool = (val: any) => {
  if (val === null || val === undefined) return undefined;
  return val === 1;
};

const fromBool = (val: any) => {
  if (val === null || val === undefined) return null;
  return val ? 1 : 0;
};

function cleanRecord<T extends object>(record: T, optionalFields: string[]): any {
  const result: any = { ...record };
  for (const field of optionalFields) {
    if (result[field] === undefined || result[field] === null) {
      result[field] = null;
    }
  }
  return result;
}

function mapCompanyFromDb(row: any): Company {
  if (!row) return row;
  return {
    ...row,
    isVerified: row.isVerified === 1
  };
}

function mapCompanyToDb(c: Company): any {
  const result: any = {
    ...c,
    isVerified: c.isVerified ? 1 : 0
  };
  if (result.phone === undefined) result.phone = null;
  if (result.logo === undefined) result.logo = null;
  return result;
}

function mapEmployeeFromDb(row: any): Employee {
  if (!row) return row;
  return {
    ...row,
    isTempPassword: row.isTempPassword === 1,
    isEmailVerified: toBool(row.isEmailVerified),
    isPhoneVerified: toBool(row.isPhoneVerified),
    isIdentityVerified: toBool(row.isIdentityVerified),
    skills: row.skills ? JSON.parse(row.skills) : [],
    certifications: row.certifications ? JSON.parse(row.certifications) : [],
    salaryInfo: row.salaryInfo ? JSON.parse(row.salaryInfo) : {
      monthWage: 45000,
      workingDays: 5,
      workingHours: 40,
      breakTime: 1
    }
  };
}

function mapEmployeeToDb(emp: Employee): any {
  const result: any = {
    ...emp,
    isTempPassword: emp.isTempPassword ? 1 : 0,
    isEmailVerified: fromBool(emp.isEmailVerified),
    isPhoneVerified: fromBool(emp.isPhoneVerified),
    isIdentityVerified: fromBool(emp.isIdentityVerified),
    skills: emp.skills ? JSON.stringify(emp.skills) : '[]',
    certifications: emp.certifications ? JSON.stringify(emp.certifications) : '[]',
    salaryInfo: emp.salaryInfo ? JSON.stringify(emp.salaryInfo) : null
  };

  const allFields = [
    'avatar', 'department', 'manager', 'location', 'about', 'jobLove', 'interests',
    'dob', 'residingAddress', 'nationality', 'personalEmail', 'gender', 'maritalStatus',
    'bankAccount', 'bankName', 'ifscCode', 'panNo', 'uanNo', 'empCode'
  ];
  for (const field of allFields) {
    if (result[field] === undefined || result[field] === null) {
      result[field] = null;
    }
  }
  return result;
}

function mapVerificationFromDb(row: any): VerificationOTP {
  if (!row) return row;
  return {
    ...row,
    isUsed: row.isUsed === 1,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined
  };
}

function mapVerificationToDb(v: VerificationOTP): any {
  const result: any = {
    ...v,
    isUsed: v.isUsed ? 1 : 0,
    metadata: v.metadata ? JSON.stringify(v.metadata) : null
  };
  if (result.metadata === undefined) result.metadata = null;
  return result;
}

/**
 * Seed initial hackathon demo data if empty
 */
export const seedInitialData = async () => {
  const compCount = sqlDb.prepare('SELECT COUNT(*) as count FROM companies').get() as { count: number };
  if (compCount.count === 0) {
    console.log('[DB] Seeding initial HRMS demo data into SQLite...');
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

    db.companies.create(demoCompany);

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
        about: 'Experienced technical support specialist. Passionate about Odoo customization challenges.',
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

    for (const emp of demoEmployees) {
      db.employees.create(emp);
    }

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

    for (const att of demoAttendance) {
      db.attendance.create(att);
    }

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

    for (const to of demoTimeOff) {
      db.timeOff.create(to);
    }

    const demoAuditLogs: Omit<AuditLog, 'id' | 'timestamp'>[] = [
      {
        companyId: 'demo-company-id',
        userId: 'system',
        userRole: 'system',
        action: 'COMPANY_REGISTERED',
        details: 'Initial company system initialized with Odoo India credentials'
      }
    ];

    for (const log of demoAuditLogs) {
      db.audit.add(log);
    }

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
      return db.companies.findAll().find(predicate);
    },
    findAll: (): Company[] => {
      const rows = sqlDb.prepare('SELECT * FROM companies').all();
      return rows.map(mapCompanyFromDb);
    },
    findById: (id: string): Company | undefined => {
      const row = sqlDb.prepare('SELECT * FROM companies WHERE id = ?').get(id);
      return row ? mapCompanyFromDb(row) : undefined;
    },
    findByEmail: (email: string): Company | undefined => {
      const row = sqlDb.prepare('SELECT * FROM companies WHERE LOWER(hrEmail) = LOWER(?)').get(email);
      return row ? mapCompanyFromDb(row) : undefined;
    },
    create: (company: Company): Company => {
      const dbComp = mapCompanyToDb(company);
      const cleaned = cleanRecord(dbComp, ['logo', 'phone']);
      sqlDb.prepare(`
        INSERT INTO companies (id, name, logo, prefix, hrEmail, hrPasswordHash, phone, isVerified, createdAt, updatedAt)
        VALUES (@id, @name, @logo, @prefix, @hrEmail, @hrPasswordHash, @phone, @isVerified, @createdAt, @updatedAt)
      `).run(cleaned);
      return company;
    },
    update: (id: string, updates: Partial<Company>): Company | null => {
      const current = db.companies.findById(id);
      if (!current) return null;
      const merged = { ...current, ...updates, updatedAt: new Date().toISOString() };
      const dbComp = mapCompanyToDb(merged);
      const cleaned = cleanRecord(dbComp, ['logo', 'phone']);
      sqlDb.prepare(`
        UPDATE companies SET
          name = @name, logo = @logo, prefix = @prefix, hrEmail = @hrEmail,
          hrPasswordHash = @hrPasswordHash, phone = @phone, isVerified = @isVerified,
          updatedAt = @updatedAt
        WHERE id = @id
      `).run(cleaned);
      return merged;
    }
  },

  // Employees
  employees: {
    find: (predicate: (e: Employee) => boolean): Employee | undefined => {
      return db.employees.findAll().find(predicate);
    },
    filter: (predicate: (e: Employee) => boolean): Employee[] => {
      return db.employees.findAll().filter(predicate);
    },
    findAll: (): Employee[] => {
      const rows = sqlDb.prepare('SELECT * FROM employees').all();
      return rows.map(mapEmployeeFromDb);
    },
    findById: (id: string): Employee | undefined => {
      const row = sqlDb.prepare('SELECT * FROM employees WHERE id = ?').get(id);
      return row ? mapEmployeeFromDb(row) : undefined;
    },
    findByLoginId: (loginId: string): Employee | undefined => {
      const row = sqlDb.prepare('SELECT * FROM employees WHERE UPPER(loginId) = UPPER(?)').get(loginId);
      return row ? mapEmployeeFromDb(row) : undefined;
    },
    findByEmail: (email: string): Employee | undefined => {
      const row = sqlDb.prepare('SELECT * FROM employees WHERE LOWER(email) = LOWER(?)').get(email);
      return row ? mapEmployeeFromDb(row) : undefined;
    },
    findByCompany: (companyId: string): Employee[] => {
      const rows = sqlDb.prepare('SELECT * FROM employees WHERE companyId = ?').all(companyId);
      return rows.map(mapEmployeeFromDb);
    },
    create: (employee: Employee): Employee => {
      const dbEmp = mapEmployeeToDb(employee);
      sqlDb.prepare(`
        INSERT INTO employees (
          id, companyId, loginId, firstName, lastName, email, phone, yearOfJoining, serialNo,
          passwordHash, isTempPassword, status, attendanceStatus, avatar, department, manager,
          location, about, jobLove, interests, skills, certifications, dob, residingAddress,
          nationality, personalEmail, gender, maritalStatus, bankAccount, bankName, ifscCode,
          panNo, uanNo, empCode, isEmailVerified, isPhoneVerified, isIdentityVerified, salaryInfo,
          createdAt, updatedAt
        ) VALUES (
          @id, @companyId, @loginId, @firstName, @lastName, @email, @phone, @yearOfJoining, @serialNo,
          @passwordHash, @isTempPassword, @status, @attendanceStatus, @avatar, @department, @manager,
          @location, @about, @jobLove, @interests, @skills, @certifications, @dob, @residingAddress,
          @nationality, @personalEmail, @gender, @maritalStatus, @bankAccount, @bankName, @ifscCode,
          @panNo, @uanNo, @empCode, @isEmailVerified, @isPhoneVerified, @isIdentityVerified, @salaryInfo,
          @createdAt, @updatedAt
        )
      `).run(dbEmp);
      return employee;
    },
    update: (id: string, updates: Partial<Employee>): Employee | null => {
      const current = db.employees.findById(id);
      if (!current) return null;
      const merged = { ...current, ...updates, updatedAt: new Date().toISOString() };
      const dbEmp = mapEmployeeToDb(merged);
      sqlDb.prepare(`
        UPDATE employees SET
          companyId = @companyId, loginId = @loginId, firstName = @firstName, lastName = @lastName,
          email = @email, phone = @phone, yearOfJoining = @yearOfJoining, serialNo = @serialNo,
          passwordHash = @passwordHash, isTempPassword = @isTempPassword, status = @status,
          attendanceStatus = @attendanceStatus, avatar = @avatar, department = @department,
          manager = @manager, location = @location, about = @about, jobLove = @jobLove,
          interests = @interests, skills = @skills, certifications = @certifications, dob = @dob,
          residingAddress = @residingAddress, nationality = @nationality, personalEmail = @personalEmail,
          gender = @gender, maritalStatus = @maritalStatus, bankAccount = @bankAccount, bankName = @bankName,
          ifscCode = @ifscCode, panNo = @panNo, uanNo = @uanNo, empCode = @empCode,
          isEmailVerified = @isEmailVerified, isPhoneVerified = @isPhoneVerified,
          isIdentityVerified = @isIdentityVerified, salaryInfo = @salaryInfo, updatedAt = @updatedAt
        WHERE id = @id
      `).run(dbEmp);
      return merged;
    },
    delete: (id: string): boolean => {
      const res = sqlDb.prepare('DELETE FROM employees WHERE id = ?').run(id);
      return res.changes > 0;
    }
  },

  // Verifications & OTPs
  verifications: {
    create: (otp: VerificationOTP): VerificationOTP => {
      const dbOtp = mapVerificationToDb(otp);
      const cleaned = cleanRecord(dbOtp, ['metadata']);
      sqlDb.prepare(`
        INSERT INTO verifications (id, identifier, otpCode, purpose, expiresAt, isUsed, metadata, createdAt)
        VALUES (@id, @identifier, @otpCode, @purpose, @expiresAt, @isUsed, @metadata, @createdAt)
      `).run(cleaned);
      return otp;
    },
    findValid: (identifier: string, code: string, purpose: string): VerificationOTP | undefined => {
      const now = new Date().toISOString();
      const row = sqlDb.prepare(`
        SELECT * FROM verifications
        WHERE LOWER(identifier) = LOWER(?) AND otpCode = ? AND purpose = ? AND isUsed = 0 AND expiresAt > ?
      `).get(identifier, code, purpose, now);
      return row ? mapVerificationFromDb(row) : undefined;
    },
    markUsed: (id: string): void => {
      sqlDb.prepare('UPDATE verifications SET isUsed = 1 WHERE id = ?').run(id);
    },
    cleanExpired: (): void => {
      const now = new Date().toISOString();
      sqlDb.prepare('DELETE FROM verifications WHERE expiresAt <= ? OR isUsed = 1').run(now);
    }
  },

  // Attendance Logs
  attendance: {
    filter: (predicate: (a: AttendanceRecord) => boolean): AttendanceRecord[] => {
      return db.attendance.findAll().filter(predicate);
    },
    findAll: (): AttendanceRecord[] => {
      const rows = sqlDb.prepare('SELECT * FROM attendanceLogs ORDER BY createdAt DESC').all();
      return rows as AttendanceRecord[];
    },
    findByCompany: (companyId: string): AttendanceRecord[] => {
      const rows = sqlDb.prepare('SELECT * FROM attendanceLogs WHERE companyId = ? ORDER BY createdAt DESC').all(companyId);
      return rows as AttendanceRecord[];
    },
    findByEmployee: (employeeId: string): AttendanceRecord[] => {
      const rows = sqlDb.prepare('SELECT * FROM attendanceLogs WHERE employeeId = ? ORDER BY createdAt DESC').all(employeeId);
      return rows as AttendanceRecord[];
    },
    findTodayActive: (employeeId: string, dateStr: string): AttendanceRecord | undefined => {
      const row = sqlDb.prepare('SELECT * FROM attendanceLogs WHERE employeeId = ? AND date = ? AND checkOut IS NULL').get(employeeId, dateStr);
      return row as AttendanceRecord | undefined;
    },
    create: (record: AttendanceRecord): AttendanceRecord => {
      const cleaned = cleanRecord(record, ['checkOut', 'workingHours']);
      sqlDb.prepare(`
        INSERT INTO attendanceLogs (id, companyId, employeeId, employeeName, date, checkIn, checkOut, workingHours, createdAt)
        VALUES (@id, @companyId, @employeeId, @employeeName, @date, @checkIn, @checkOut, @workingHours, @createdAt)
      `).run(cleaned);
      return record;
    },
    update: (id: string, updates: Partial<AttendanceRecord>): AttendanceRecord | null => {
      const row = sqlDb.prepare('SELECT * FROM attendanceLogs WHERE id = ?').get(id);
      if (!row) return null;
      const merged = { ...(row as AttendanceRecord), ...updates };
      const cleaned = cleanRecord(merged, ['checkOut', 'workingHours']);
      sqlDb.prepare(`
        UPDATE attendanceLogs SET
          companyId = @companyId, employeeId = @employeeId, employeeName = @employeeName,
          date = @date, checkIn = @checkIn, checkOut = @checkOut, workingHours = @workingHours
        WHERE id = @id
      `).run(cleaned);
      return merged;
    }
  },

  // Time Off Requests
  timeOff: {
    filter: (predicate: (t: TimeOffRequest) => boolean): TimeOffRequest[] => {
      return db.timeOff.findAll().filter(predicate);
    },
    findAll: (): TimeOffRequest[] => {
      const rows = sqlDb.prepare('SELECT * FROM timeOffRequests ORDER BY createdAt DESC').all();
      return rows as TimeOffRequest[];
    },
    findByCompany: (companyId: string): TimeOffRequest[] => {
      const rows = sqlDb.prepare('SELECT * FROM timeOffRequests WHERE companyId = ? ORDER BY createdAt DESC').all(companyId);
      return rows as TimeOffRequest[];
    },
    findByEmployee: (employeeId: string): TimeOffRequest[] => {
      const rows = sqlDb.prepare('SELECT * FROM timeOffRequests WHERE employeeId = ? ORDER BY createdAt DESC').all(employeeId);
      return rows as TimeOffRequest[];
    },
    findById: (id: string): TimeOffRequest | undefined => {
      const row = sqlDb.prepare('SELECT * FROM timeOffRequests WHERE id = ?').get(id);
      return (row as TimeOffRequest) || undefined;
    },
    create: (request: TimeOffRequest): TimeOffRequest => {
      const cleaned = cleanRecord(request, ['reviewedBy', 'reviewedAt']);
      sqlDb.prepare(`
        INSERT INTO timeOffRequests (id, companyId, employeeId, employeeName, startDate, endDate, reason, status, reviewedBy, reviewedAt, createdAt, updatedAt)
        VALUES (@id, @companyId, @employeeId, @employeeName, @startDate, @endDate, @reason, @status, @reviewedBy, @reviewedAt, @createdAt, @updatedAt)
      `).run(cleaned);
      return request;
    },
    update: (id: string, updates: Partial<TimeOffRequest>): TimeOffRequest | null => {
      const row = sqlDb.prepare('SELECT * FROM timeOffRequests WHERE id = ?').get(id);
      if (!row) return null;
      const merged = { ...(row as TimeOffRequest), ...updates, updatedAt: new Date().toISOString() };
      const cleaned = cleanRecord(merged, ['reviewedBy', 'reviewedAt']);
      sqlDb.prepare(`
        UPDATE timeOffRequests SET
          companyId = @companyId, employeeId = @employeeId, employeeName = @employeeName,
          startDate = @startDate, endDate = @endDate, reason = @reason, status = @status,
          reviewedBy = @reviewedBy, reviewedAt = @reviewedAt, updatedAt = @updatedAt
        WHERE id = @id
      `).run(cleaned);
      return merged;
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
      const cleaned = cleanRecord(fullLog, ['companyId', 'userId', 'userRole', 'ipAddress', 'userAgent']);
      sqlDb.prepare(`
        INSERT INTO auditLogs (id, companyId, userId, userRole, action, details, ipAddress, userAgent, timestamp)
        VALUES (@id, @companyId, @userId, @userRole, @action, @details, @ipAddress, @userAgent, @timestamp)
      `).run(cleaned);
      
      const countRes = sqlDb.prepare('SELECT COUNT(*) as count FROM auditLogs').get() as { count: number };
      if (countRes.count > 1000) {
        const oldestToDelete = countRes.count - 1000;
        sqlDb.prepare(`
          DELETE FROM auditLogs WHERE id IN (
            SELECT id FROM auditLogs ORDER BY timestamp ASC LIMIT ?
          )
        `).run(oldestToDelete);
      }
      return fullLog;
    },
    findAll: (limit = 100): AuditLog[] => {
      const rows = sqlDb.prepare('SELECT * FROM auditLogs ORDER BY timestamp DESC LIMIT ?').all(limit);
      return rows as AuditLog[];
    },
    findByCompany: (companyId: string, limit = 100): AuditLog[] => {
      const rows = sqlDb.prepare('SELECT * FROM auditLogs WHERE companyId IS NULL OR companyId = ? ORDER BY timestamp DESC LIMIT ?').all(companyId, limit);
      return rows as AuditLog[];
    }
  }
};
