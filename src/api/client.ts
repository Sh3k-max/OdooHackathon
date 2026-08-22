import type { Company, Employee, AttendanceRecord, TimeOffRequest } from '../types';

const API_BASE = (import.meta.env.VITE_API_URL as string) || 'http://localhost:5000/api';

/**
 * Helper to get saved JWT Token
 */
export const getToken = (): string | null => {
  return localStorage.getItem('hrms_jwt_token');
};

/**
 * Helper to set JWT Token
 */
export const setToken = (token: string | null): void => {
  if (token) {
    localStorage.setItem('hrms_jwt_token', token);
  } else {
    localStorage.removeItem('hrms_jwt_token');
  }
};

/**
 * Generic API request wrapper with auth header injection
 */
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API request failed.');
  }

  return data;
}

// -------------------------------------------------------------
// Authentication & Verification APIs
// -------------------------------------------------------------
export const authAPI = {
  login: async (loginIdOrEmail: string, password: string, role?: 'hr' | 'employee') => {
    const data = await request<{
      success: boolean;
      message: string;
      token: string;
      requiresPasswordChange?: boolean;
      session: {
        role: 'hr' | 'employee';
        id: string;
        name: string;
        email: string;
        loginId?: string;
        companyId: string;
        companyName: string;
        isTempPassword?: boolean;
      };
      employee?: Employee;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ loginIdOrEmail, password, role }),
    });

    if (data.token) {
      setToken(data.token);
    }
    return data;
  },

  registerCompany: async (payload: {
    companyName: string;
    email: string;
    phone: string;
    password: string;
    logo?: string;
  }) => {
    return request<{
      success: boolean;
      message: string;
      company: Company;
      verification: {
        identifier: string;
        otpCode: string;
        expiresInMinutes: number;
      };
    }>('/auth/register-company', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  verifyRegistration: async (email: string, otpCode: string) => {
    const data = await request<{
      success: boolean;
      message: string;
      token: string;
      session: {
        role: 'hr';
        id: string;
        name: string;
        email: string;
        companyId: string;
        companyName: string;
      };
    }>('/auth/verify-registration', {
      method: 'POST',
      body: JSON.stringify({ email, otpCode }),
    });

    if (data.token) {
      setToken(data.token);
    }
    return data;
  },

  changeTempPassword: async (loginId: string, newPassword: string, employeeId?: string) => {
    const data = await request<{
      success: boolean;
      message: string;
      token: string;
      session: {
        role: 'employee';
        id: string;
        name: string;
        email: string;
        loginId: string;
        companyId: string;
        companyName: string;
        isTempPassword: boolean;
      };
      employee: Employee;
    }>('/auth/change-temp-password', {
      method: 'POST',
      body: JSON.stringify({ loginId, newPassword, employeeId }),
    });

    if (data.token) {
      setToken(data.token);
    }
    return data;
  },

  sendOTP: async (identifier: string, purpose: string = 'PASSWORD_RESET') => {
    return request<{
      success: boolean;
      message: string;
      verification: {
        identifier: string;
        otpCode: string;
        expiresInMinutes: number;
      };
    }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ identifier, purpose }),
    });
  },

  verifyOTP: async (identifier: string, otpCode: string, purpose: string = 'PASSWORD_RESET') => {
    return request<{ success: boolean; message: string }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ identifier, otpCode, purpose }),
    });
  },

  resetPassword: async (identifier: string, otpCode: string, newPassword: string) => {
    return request<{ success: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ identifier, otpCode, newPassword }),
    });
  },

  getMe: async () => {
    return request<{
      success: boolean;
      session: {
        role: 'hr' | 'employee';
        id: string;
        name: string;
        email: string;
        loginId?: string;
        companyId: string;
        companyName: string;
        isTempPassword?: boolean;
      };
      company?: Company;
      employee?: Employee;
    }>('/auth/me');
  },

  logout: () => {
    setToken(null);
  },
};

// -------------------------------------------------------------
// Employee Management APIs
// -------------------------------------------------------------
export const employeeAPI = {
  getAll: async (params?: { search?: string; department?: string; status?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    const endpoint = query ? `/employees?${query}` : '/employees';
    const res = await request<{ success: boolean; count: number; employees: Employee[] }>(endpoint);
    return res.employees;
  },

  getById: async (id: string) => {
    const res = await request<{ success: boolean; employee: Employee }>(`/employees/${id}`);
    return res.employee;
  },

  create: async (employeeData: Partial<Employee> & { firstName: string; lastName: string }) => {
    return request<{
      success: boolean;
      message: string;
      employee: Employee;
      credentials: {
        loginId: string;
        temporaryPassword: string;
        email: string;
      };
    }>('/employees', {
      method: 'POST',
      body: JSON.stringify(employeeData),
    });
  },

  update: async (id: string, updates: Partial<Employee>) => {
    return request<{
      success: boolean;
      message: string;
      employee: Employee;
    }>(`/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  delete: async (id: string) => {
    return request<{ success: boolean; message: string }>(`/employees/${id}`, {
      method: 'DELETE',
    });
  },
};

// -------------------------------------------------------------
// Attendance APIs
// -------------------------------------------------------------
export const attendanceAPI = {
  getLogs: async (params?: { employeeId?: string; date?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    const endpoint = query ? `/attendance?${query}` : '/attendance';
    const res = await request<{ success: boolean; count: number; logs: AttendanceRecord[] }>(endpoint);
    return res.logs;
  },

  checkIn: async (payload?: { employeeId?: string; employeeName?: string; companyId?: string }) => {
    return request<{
      success: boolean;
      message: string;
      record: AttendanceRecord;
    }>('/attendance/check-in', {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    });
  },

  checkOut: async (payload?: { employeeId?: string; recordId?: string }) => {
    return request<{
      success: boolean;
      message: string;
      record: AttendanceRecord;
    }>('/attendance/check-out', {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    });
  },
};

// -------------------------------------------------------------
// Time-off APIs
// -------------------------------------------------------------
export const timeoffAPI = {
  getAll: async (params?: { status?: string }) => {
    const query = new URLSearchParams(params as any).toString();
    const endpoint = query ? `/timeoff?${query}` : '/timeoff';
    const res = await request<{ success: boolean; count: number; requests: TimeOffRequest[] }>(endpoint);
    return res.requests;
  },

  create: async (payload: { startDate: string; endDate: string; reason: string; employeeId?: string; employeeName?: string }) => {
    return request<{
      success: boolean;
      message: string;
      request: TimeOffRequest;
    }>('/timeoff', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateStatus: async (id: string, status: 'approved' | 'rejected' | 'pending') => {
    return request<{
      success: boolean;
      message: string;
      request: TimeOffRequest;
    }>(`/timeoff/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

// -------------------------------------------------------------
// Verification & Audit APIs
// -------------------------------------------------------------
export interface AuditLogEntry {
  id: string;
  companyId?: string;
  userId?: string;
  userRole?: string;
  action: string;
  details: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

export const verificationAPI = {
  validateLoginId: async (data: {
    loginId?: string;
    companyPrefix?: string;
    firstName?: string;
    lastName?: string;
    year?: number;
    serial?: number;
  }) => {
    return request<{
      success: boolean;
      validation: {
        raw?: string;
        computedLoginId?: string;
        validFormat: boolean;
        isAvailable?: boolean;
        isAllocated?: boolean;
        employeeName?: string | null;
      };
    }>('/verification/validate-login-id', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  verifyDocument: async (type: 'pan' | 'ifsc' | 'uan' | 'bank_account' | 'email' | 'phone', value: string) => {
    return request<{
      success: boolean;
      type: string;
      value: string;
      isValid: boolean;
      details: string;
    }>('/verification/verify-document', {
      method: 'POST',
      body: JSON.stringify({ type, value }),
    });
  },

  getAuditLogs: async (limit = 100) => {
    const res = await request<{
      success: boolean;
      count: number;
      logs: AuditLogEntry[];
    }>(`/verification/audit-logs?limit=${limit}`);
    return res.logs;
  },
};

// -------------------------------------------------------------
// Company APIs & Health
// -------------------------------------------------------------
export const companyAPI = {
  getAll: async () => {
    const res = await request<{ success: boolean; companies: Company[] }>('/companies');
    return res.companies;
  },

  getCurrent: async () => {
    const res = await request<{ success: boolean; company: Company }>('/companies/current');
    return res.company;
  },

  update: async (updates: Partial<Company>) => {
    return request<{ success: boolean; message: string; company: Company }>('/companies/current', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  checkHealth: async (): Promise<boolean> => {
    try {
      const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
      return res.ok;
    } catch {
      return false;
    }
  },
};
