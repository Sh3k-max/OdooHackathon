import type { Company, Employee, AttendanceRecord, TimeOffRequest } from '../types';

// Storage Keys
const COMPANIES_KEY = 'hrms_companies';
const EMPLOYEES_KEY = 'hrms_employees';
const ATTENDANCE_KEY = 'hrms_attendance_logs';
const TIMEOFF_KEY = 'hrms_timeoff_requests';

// Helper to parse Company Name into a 2-letter prefix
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

// Helper to parse First and Last name into 4-letter employee code (2 letters from each name)
export const getEmployeeNameCode = (first: string, last: string): string => {
  const f = (first || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
  const l = (last || '').trim().toUpperCase().replace(/[^A-Z]/g, '');

  const firstPart = f.substring(0, 2).padEnd(2, 'X');
  const lastPart = l 
    ? l.substring(0, 2).padEnd(2, 'X') 
    : f.substring(2, 4).padEnd(2, 'X');

  return firstPart + lastPart;
};

// Generate final Login ID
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

// Generate temporary password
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

// LocalStorage helpers
export const getCompanies = (): Company[] => {
  const data = localStorage.getItem(COMPANIES_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

export const saveCompanies = (companies: Company[]) => {
  localStorage.setItem(COMPANIES_KEY, JSON.stringify(companies));
};

export const getEmployees = (): Employee[] => {
  const data = localStorage.getItem(EMPLOYEES_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

export const saveEmployees = (employees: Employee[]) => {
  localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(employees));
};

export const getAttendanceLogs = (): AttendanceRecord[] => {
  const data = localStorage.getItem(ATTENDANCE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

export const saveAttendanceLogs = (logs: AttendanceRecord[]) => {
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(logs));
};

export const getTimeOffRequests = (): TimeOffRequest[] => {
  const data = localStorage.getItem(TIMEOFF_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

export const saveTimeOffRequests = (requests: TimeOffRequest[]) => {
  localStorage.setItem(TIMEOFF_KEY, JSON.stringify(requests));
};

// Seed initial demo data if empty
export const seedInitialData = () => {
  const companies = getCompanies();
  const employees = getEmployees();
  const attendance = getAttendanceLogs();
  const timeOff = getTimeOffRequests();

  if (companies.length === 0) {
    const demoCompany: Company = {
      id: 'demo-company-id',
      name: 'Odoo India',
      logo: '', 
      prefix: 'OI',
      hrEmail: 'hr@odooindia.com'
    };
    saveCompanies([demoCompany]);

    if (employees.length === 0) {
      const demoEmployees: Employee[] = [
        {
          id: 'demo-employee-id',
          loginId: 'OIJODO20220001',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@odooindia.com',
          phone: '9876543210',
          yearOfJoining: 2022,
          serialNo: 1,
          password: 'tempPassword123',
          isTempPassword: true, 
          companyId: 'demo-company-id',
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
          
          // Private Details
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

          salaryInfo: {
            monthWage: 50000,
            workingDays: 5,
            workingHours: 40,
            breakTime: 1
          }
        },
        {
          id: 'emp-2',
          loginId: 'OIMASH20230002',
          firstName: 'Marc',
          lastName: 'Shadow',
          email: 'marc.shadow@odooindia.com',
          phone: '9123456789',
          yearOfJoining: 2023,
          serialNo: 2,
          password: 'userpass123',
          isTempPassword: false,
          companyId: 'demo-company-id',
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
          
          // Private Details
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

          salaryInfo: {
            monthWage: 120000,
            workingDays: 5,
            workingHours: 40,
            breakTime: 1
          }
        },
        {
          id: 'emp-3',
          loginId: 'OIALAL20240003',
          firstName: 'Alice',
          lastName: 'Albon',
          email: 'alice.albon@odooindia.com',
          phone: '9988776655',
          yearOfJoining: 2024,
          serialNo: 3,
          password: 'userpass123',
          isTempPassword: false,
          companyId: 'demo-company-id',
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
          
          // Private Details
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

          salaryInfo: {
            monthWage: 45000,
            workingDays: 5,
            workingHours: 40,
            breakTime: 1
          }
        }
      ];
      saveEmployees(demoEmployees);
    }

    if (attendance.length === 0) {
      const demoAttendance: AttendanceRecord[] = [
        {
          id: 'att-1',
          employeeId: 'demo-employee-id',
          employeeName: 'John Doe',
          date: '2026-08-21',
          checkIn: '09:15:30 AM',
          checkOut: '06:05:12 PM',
          workingHours: '8h 49m'
        },
        {
          id: 'att-2',
          employeeId: 'emp-2',
          employeeName: 'Marc Shadow',
          date: '2026-08-20',
          checkIn: '08:58:00 AM',
          checkOut: '05:30:00 PM',
          workingHours: '8h 32m'
        }
      ];
      saveAttendanceLogs(demoAttendance);
    }

    if (timeOff.length === 0) {
      const demoTimeOff: TimeOffRequest[] = [
        {
          id: 'to-1',
          employeeId: 'emp-2',
          employeeName: 'Marc Shadow',
          startDate: '2026-08-22',
          endDate: '2026-08-25',
          reason: 'Medical checkup and recovery',
          status: 'approved'
        },
        {
          id: 'to-2',
          employeeId: 'emp-3',
          employeeName: 'Alice Albon',
          startDate: '2026-09-01',
          endDate: '2026-09-03',
          reason: 'Family event trip',
          status: 'pending'
        }
      ];
      saveTimeOffRequests(demoTimeOff);
    }
  }
};

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const getBusinessDaysInMonth = (year: number, month: number): number => {
  let count = 0;
  const date = new Date(year, month, 1);
  while (date.getMonth() === month) {
    const day = date.getDay();
    if (day !== 0 && day !== 6) { // Not Sunday (0) or Saturday (6)
      count++;
    }
    date.setDate(date.getDate() + 1);
  }
  return count;
};

export const getCalendarDaysInMonth = (year: number, month: number): Date[] => {
  const list: Date[] = [];
  const date = new Date(year, month, 1);
  while (date.getMonth() === month) {
    list.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return list;
};
