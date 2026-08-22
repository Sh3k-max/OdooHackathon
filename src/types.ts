export interface Company {
  id: string;
  name: string;
  logo: string; // Base64 data URL or placeholder SVG
  prefix: string; // The generated code prefix, e.g. "OI" for "Odoo India"
  hrEmail: string;
}

export interface Employee {
  id: string;
  loginId: string; // Generated using prefix + first 2 of first & last name + year + serial
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  yearOfJoining: number;
  serialNo: number; // For serial formatting (e.g. 0001)
  password: string;
  isTempPassword: boolean;
  companyId: string;
}
