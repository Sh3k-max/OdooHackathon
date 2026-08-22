import type { Company, Employee } from '../types';

// Storage Keys
const COMPANIES_KEY = 'hrms_companies';
const EMPLOYEES_KEY = 'hrms_employees';

// Helper to parse Company Name into a 2-letter prefix
export const getCompanyPrefix = (name: string): string => {
  if (!name) return 'OI';
  // If the company name is Odoo India, return OI specifically to match the example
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
  // If last name is not provided, use the next 2 letters of first name or pad with 'X'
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
  
  // Make sure it contains at least one uppercase, lowercase and digit
  let pwd = '';
  pwd += letters.charAt(Math.floor(Math.random() * letters.length)).toUpperCase();
  pwd += letters.charAt(Math.floor(Math.random() * letters.length)).toLowerCase();
  pwd += numbers.charAt(Math.floor(Math.random() * numbers.length));
  
  for (let i = 3; i < 8; i++) {
    pwd += all.charAt(Math.floor(Math.random() * all.length));
  }
  
  // Shuffle password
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

// Seed initial demo data if empty
export const seedInitialData = () => {
  let companies = getCompanies();
  let employees = getEmployees();

  // If no companies exist, let's seed a default company "Odoo India" and a sample employee
  if (companies.length === 0) {
    const demoCompany: Company = {
      id: 'demo-company-id',
      name: 'Odoo India',
      logo: '', // Use built-in placeholder or custom SVG
      prefix: 'OI',
      hrEmail: 'abesheksriramn011@gmail.com'
    };
    companies = [demoCompany];
    saveCompanies(companies);

    if (employees.length === 0) {
      const demoEmployee: Employee = {
        id: 'demo-employee-id',
        loginId: 'OIJODO20220001', // Example from wireframe
        firstName: 'John',
        lastName: 'Doe',
        email: 'abesheksriramn011@gmail.com',
        phone: '9876543210',
        yearOfJoining: 2022,
        serialNo: 1,
        password: 'tempPassword123',
        isTempPassword: true, // Forces password change on login
        companyId: 'demo-company-id'
      };
      employees = [demoEmployee];
      saveEmployees(employees);
    }
  }

  // Force-update existing storage for user convenience
  const hasAbeshekCompany = companies.some(c => c.hrEmail.toLowerCase() === 'abesheksriramn011@gmail.com');
  const hasAbeshekEmployee = employees.some(e => e.email.toLowerCase() === 'abesheksriramn011@gmail.com');

  if (!hasAbeshekCompany && companies.length > 0) {
    companies[0].hrEmail = 'abesheksriramn011@gmail.com';
    saveCompanies(companies);
  }

  if (!hasAbeshekEmployee && employees.length > 0) {
    employees[0].email = 'abesheksriramn011@gmail.com';
    saveEmployees(employees);
  }
};
