export interface Company {
  id: string;
  name: string;
  logo: string; // Base64 data URL
  prefix: string; // e.g. "OI"
  hrEmail: string;
}

export interface Employee {
  id: string;
  loginId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  yearOfJoining: number;
  serialNo: number;
  password: string;
  isTempPassword: boolean;
  companyId: string;
  status: 'present' | 'leave' | 'absent'; // For status badges in registry
  attendanceStatus: 'checked_in' | 'checked_out'; // Check-in status
  avatar?: string; // Base64 data URL for profile photo
  department?: string;
  manager?: string;
  location?: string;
  about?: string;
  jobLove?: string;
  interests?: string;
  skills?: string[];
  certifications?: string[];
  
  // Private Info Fields
  dob?: string;
  residingAddress?: string;
  nationality?: string;
  personalEmail?: string;
  gender?: string;
  maritalStatus?: string;
  bankAccount?: string;
  bankName?: string;
  ifscCode?: string;
  panNo?: string;
  uanNo?: string;
  empCode?: string;

  salaryInfo?: {
    monthWage: number;
    workingDays: number;
    workingHours: number;
    breakTime: number;
  };
  documents?: Array<{
    id: string;
    name: string;
    fileUrl: string; // base64
    uploadedAt: string;
  }>;
  issuedPayslips?: Array<{
    id: string;
    month: number; // 0-indexed
    year: number;
    baseSalary: number;
    netPaidDays: number;
    finalPayout: number;
    issuedAt: string;
  }>;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  checkIn: string; // HH:MM:SS AM/PM
  checkOut?: string;
  workingHours?: string;
}

export interface TimeOffRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  type?: 'paid' | 'sick' | 'unpaid';
  attachment?: string; // base64 sick leave certificate
  adminComment?: string;
}
