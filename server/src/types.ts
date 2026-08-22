export interface Company {
  id: string;
  name: string;
  logo: string; // Base64 or URL
  prefix: string; // e.g. "OI"
  hrEmail: string;
  hrPasswordHash: string;
  phone?: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  companyId: string;
  loginId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  yearOfJoining: number;
  serialNo: number;
  passwordHash: string;
  isTempPassword: boolean;
  status: 'present' | 'leave' | 'absent';
  attendanceStatus: 'checked_in' | 'checked_out';
  avatar?: string;
  department?: string;
  manager?: string;
  location?: string;
  about?: string;
  jobLove?: string;
  interests?: string;
  skills?: string[];
  certifications?: string[];
  
  // Private Info Fields & Verification Details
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

  // Verification Flags
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  isIdentityVerified?: boolean;

  salaryInfo?: {
    monthWage: number;
    workingDays: number;
    workingHours: number;
    breakTime: number;
  };

  createdAt: string;
  updatedAt: string;
}

export interface VerificationOTP {
  id: string;
  identifier: string; // email, phone, or loginId
  otpCode: string;
  purpose: 'COMPANY_SIGNUP' | 'PASSWORD_RESET' | 'EMAIL_VERIFICATION' | 'EMPLOYEE_VERIFICATION';
  expiresAt: string;
  isUsed: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  checkIn: string; // HH:MM:SS AM/PM
  checkOut?: string;
  workingHours?: string;
  createdAt: string;
}

export interface TimeOffRequest {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  companyId?: string;
  userId?: string;
  userRole?: 'hr' | 'employee' | 'system' | 'anonymous';
  action: 
    | 'LOGIN_SUCCESS'
    | 'LOGIN_FAILED'
    | 'LOGOUT'
    | 'PASSWORD_CHANGED'
    | 'TEMP_PASSWORD_RESET'
    | 'COMPANY_REGISTERED'
    | 'COMPANY_VERIFIED'
    | 'OTP_SENT'
    | 'OTP_VERIFIED'
    | 'EMPLOYEE_CREATED'
    | 'EMPLOYEE_UPDATED'
    | 'EMPLOYEE_DELETED'
    | 'CHECK_IN'
    | 'CHECK_OUT'
    | 'TIMEOFF_REQUESTED'
    | 'TIMEOFF_STATUS_UPDATED'
    | 'DOCUMENT_VERIFIED';
  details: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

export interface AuthSession {
  role: 'hr' | 'employee';
  id: string;
  name: string;
  email: string;
  loginId?: string;
  companyId: string;
  companyName: string;
  isTempPassword?: boolean;
}

export interface JwtUserPayload {
  userId: string;
  role: 'hr' | 'employee';
  companyId: string;
  email: string;
  loginId?: string;
  name: string;
  isTempPassword?: boolean;
}
