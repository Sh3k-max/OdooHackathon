import { useState, useEffect } from 'react';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import type { Employee, Company } from '../types';

interface LoginCardProps {
  onSwitchToSignup: () => void;
  onLoginSuccess: (session: { role: 'hr' | 'employee'; id: string; name: string }) => void;
  onRequirePasswordChange: (employee: Employee) => void;
  employees: Employee[];
  companies: Company[];
}

export const LoginCard: React.FC<LoginCardProps> = ({
  onSwitchToSignup,
  onLoginSuccess,
  onRequirePasswordChange,
  employees,
  companies,
}) => {
  // Navigation View: 'login' | 'forgot' | 'verify' | 'reset'
  const [cardView, setCardView] = useState<'login' | 'forgot' | 'verify' | 'reset'>('login');
  
  // Login Form States
  const [loginIdOrEmail, setLoginIdOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'hr' | 'employee'>('hr');

  useEffect(() => {
    // Initial autofill for testing
    setLoginIdOrEmail('hr@odooindia.com');
    setPassword('adminPassword123');
  }, []);

  const handleRoleChange = (role: 'hr' | 'employee') => {
    setSelectedRole(role);
    setError('');
    if (role === 'hr') {
      setLoginIdOrEmail('hr@odooindia.com');
      setPassword('adminPassword123');
    } else {
      setLoginIdOrEmail('OIJODO20220001');
      setPassword('tempPassword123');
    }
  };

  // Forgot / OTP / Reset States
  const [resetEmail, setResetEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [otpDebug, setOtpDebug] = useState('');

  // Handle Login Submit
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!loginIdOrEmail.trim() || !password.trim()) {
      setError('Please fill in both email and password.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const input = loginIdOrEmail.trim().toLowerCase();

      // 1. Check if Company HR Login
      const matchedCompany = companies.find(
        (c) => c.hrEmail.toLowerCase() === input
      );

      const hrCredsRaw = localStorage.getItem('hrms_hr_credentials');
      let hrCreds = { email: 'hr@odooindia.com', password: 'adminPassword123' };
      if (hrCredsRaw) {
        try {
          hrCreds = JSON.parse(hrCredsRaw);
        } catch {
          // ignore
        }
      }

      if (input === hrCreds.email.toLowerCase()) {
        if (password === hrCreds.password) {
          onLoginSuccess({
            role: 'hr',
            id: 'hr-admin',
            name: matchedCompany ? `${matchedCompany.name} Admin` : 'HR Officer',
          });
          return;
        } else {
          setError('Incorrect password.');
          return;
        }
      }

      // 2. Check if Employee Login (ID or Email)
      const matchedEmployee = employees.find(
        (emp) =>
          emp.loginId.toLowerCase() === input || emp.email.toLowerCase() === input
      );

      if (matchedEmployee) {
        if (matchedEmployee.password === password) {
          if (matchedEmployee.isTempPassword) {
            onRequirePasswordChange(matchedEmployee);
          } else {
            onLoginSuccess({
              role: 'employee',
              id: matchedEmployee.id,
              name: `${matchedEmployee.firstName} ${matchedEmployee.lastName}`,
            });
          }
          return;
        } else {
          setError('Incorrect password.');
          return;
        }
      }

      setError('Access denied. Invalid credentials.');
    }, 800);
  };

  // Handle Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setOtpDebug('');

    const targetEmail = resetEmail.trim().toLowerCase();
    if (!targetEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    // Verify user exists in localStorage
    const hrCredsRaw = localStorage.getItem('hrms_hr_credentials');
    let hrEmail = 'hr@odooindia.com';
    if (hrCredsRaw) {
      try {
        hrEmail = JSON.parse(hrCredsRaw).email;
      } catch {}
    }

    const isHr = targetEmail === hrEmail.toLowerCase();
    const isEmployee = employees.some((emp) => emp.email.toLowerCase() === targetEmail);

    if (!isHr && !isEmployee) {
      setError('No registered account found with this email.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP verification email');
      }

      setSuccessMsg(data.message);
      if (data.otpDebug) {
        setOtpDebug(data.otpDebug);
        setOtpCode(data.otpDebug); // Prefill for easy local testing
      }

      setTimeout(() => {
        setCardView('verify');
        setError('');
        setSuccessMsg('');
      }, data.otpDebug ? 4000 : 1500);

    } catch (err: any) {
      setError(err.message || 'Error contacting email dispatch server.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (otpCode.length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail.trim().toLowerCase(), otp: otpCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Invalid verification code');
      }

      setSuccessMsg('OTP Code verified successfully!');
      setTimeout(() => {
        setCardView('reset');
        setError('');
        setSuccessMsg('');
      }, 1200);

    } catch (err: any) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Reset Password Submit
  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const targetEmail = resetEmail.trim().toLowerCase();

      // Check if updating Company HR Admin
      const hrCredsRaw = localStorage.getItem('hrms_hr_credentials');
      let hrEmail = 'hr@odooindia.com';
      if (hrCredsRaw) {
        try {
          hrEmail = JSON.parse(hrCredsRaw).email;
        } catch {}
      }

      if (targetEmail === hrEmail.toLowerCase()) {
        localStorage.setItem('hrms_hr_credentials', JSON.stringify({ email: hrEmail, password: newPassword }));
        setSuccessMsg('Admin password updated successfully!');
        setTimeout(() => {
          setCardView('login');
          setResetEmail('');
          setOtpCode('');
          setNewPassword('');
          setConfirmPassword('');
          setSuccessMsg('');
        }, 1500);
        return;
      }

      // Check if updating Employee
      const employeesRaw = localStorage.getItem('hrms_employees');
      if (employeesRaw) {
        try {
          const emps = JSON.parse(employeesRaw) as Employee[];
          const idx = emps.findIndex((emp) => emp.email.toLowerCase() === targetEmail);
          if (idx !== -1) {
            emps[idx].password = newPassword;
            emps[idx].isTempPassword = false; // Disable temp status on reset
            localStorage.setItem('hrms_employees', JSON.stringify(emps));
            
            setSuccessMsg('Password updated successfully!');
            setTimeout(() => {
              // Reload page or force state update to refresh employees list
              window.location.reload();
            }, 1500);
            return;
          }
        } catch (err) {
          setError('Failed to update employee credentials database.');
        }
      }

      setError('User record not found to update.');
    }, 1000);
  };

  // Render Logic
  return (
    <div className="w-full max-w-[420px] bg-white border border-gray-200 rounded-xl shadow-lg p-6 md:p-8">
      {/* Brand Logo Header */}
      <div className="flex justify-center mb-6">
        <img src="/logo.png" alt="Odoo Logo" className="h-16 w-auto object-contain mx-auto" />
      </div>

      {/* Role Selection Tabs */}
      <div className="flex border border-gray-200 rounded-lg p-1 bg-gray-50 mb-5 text-xs font-bold select-none">
        <button
          type="button"
          onClick={() => handleRoleChange('hr')}
          className={`flex-1 py-1.5 rounded-md transition-all ${
            selectedRole === 'hr'
              ? 'bg-[#604058] text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          HR ADMIN
        </button>
        <button
          type="button"
          onClick={() => handleRoleChange('employee')}
          className={`flex-1 py-1.5 rounded-md transition-all ${
            selectedRole === 'employee'
              ? 'bg-[#604058] text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          EMPLOYEE
        </button>
      </div>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-xs text-red-700 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        {/* Email or Login ID Field */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor="loginId">
            {selectedRole === 'hr' ? 'Email' : 'Login ID'}
          </label>
          <input
            id="loginId"
            type="text"
            className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] transition-all placeholder:text-gray-400 text-gray-800 bg-white"
            placeholder={selectedRole === 'hr' ? 'Enter your email' : 'Enter your Login ID'}
            value={loginIdOrEmail}
            onChange={(e) => setLoginIdOrEmail(e.target.value)}
          />
        </div>
      )}

      {/* VIEW: LOGIN FORM */}
      {cardView === 'login' && (
        <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor="loginId">
              Email
            </label>
            <input
              id="loginId"
              type="text"
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] transition-all placeholder:text-gray-400 text-gray-800 bg-white"
              placeholder="Enter your email or Login ID"
              value={loginIdOrEmail}
              onChange={(e) => setLoginIdOrEmail(e.target.value)}
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-sm font-semibold text-gray-700" htmlFor="password">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setCardView('forgot');
                  setError('');
                  setSuccessMsg('');
                }}
                className="text-xs font-semibold text-[#604058] hover:underline focus:outline-none"
              >
                Forgot Password?
              </button>
            </div>
            
            <div className="flex border border-gray-300 rounded-lg overflow-hidden focus-within:border-[#604058] focus-within:ring-1 focus-within:ring-[#604058] transition-all bg-white">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="flex-1 px-3 py-2.5 text-sm outline-none text-gray-800 placeholder:text-gray-400"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="px-3.5 border-l border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors focus:outline-none"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-sm tracking-wide rounded-lg transition-all shadow-md active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed uppercase"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
            ) : (
              'SIGN IN'
            )}
          </button>
        </form>
      )}

      {/* VIEW: FORGOT PASSWORD */}
      {cardView === 'forgot' && (
        <form onSubmit={handleRequestOtp} className="space-y-4 text-left">
          <div className="text-center mb-2">
            <h2 className="text-md font-bold text-gray-800">Forgot Password</h2>
            <p className="text-xs text-gray-500">We will mail a verification code to reset your password.</p>
          </div>

          {otpDebug && (
            <div className="p-3 bg-amber-50 border border-amber-100 text-[10px] text-amber-800 rounded-lg">
              <strong>Local Debug:</strong> OTP sent to console. Test Code: <strong>{otpDebug}</strong>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor="forgotEmail">
              Registered Email
            </label>
            <input
              id="forgotEmail"
              type="email"
              required
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] transition-all text-gray-800 bg-white"
              placeholder="e.g. employee@company.com"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-sm tracking-wide rounded-lg transition-all"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
            ) : (
              'SEND OTP CODE'
            )}
          </button>

          <div className="text-center mt-3">
            <button
              type="button"
              onClick={() => setCardView('login')}
              className="text-xs font-semibold text-[#604058] hover:underline"
            >
              Back to Login
            </button>
          </div>
        </form>
      )}

      {/* VIEW: VERIFY OTP */}
      {cardView === 'verify' && (
        <form onSubmit={handleVerifyOtp} className="space-y-4 text-left">
          <div className="text-center mb-2">
            <h2 className="text-md font-bold text-gray-800">Verification Code</h2>
            <p className="text-xs text-gray-500">Please enter the 6-digit OTP sent to {resetEmail}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor="otpCode">
              Verification OTP
            </label>
            <input
              id="otpCode"
              type="text"
              maxLength={6}
              required
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] text-center font-mono text-lg tracking-[8px] text-gray-800 bg-white"
              placeholder="123456"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-sm tracking-wide rounded-lg transition-all"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
            ) : (
              'VERIFY CODE'
            )}
          </button>

          <div className="flex justify-between items-center mt-3 px-1 text-xs">
            <button
              type="button"
              onClick={() => setCardView('forgot')}
              className="text-[#604058] hover:underline font-semibold"
            >
              Change Email
            </button>
            <button
              type="button"
              onClick={handleRequestOtp}
              className="text-[#604058] hover:underline font-semibold"
            >
              Resend OTP
            </button>
          </div>
        </form>
      )}

      {/* VIEW: RESET PASSWORD */}
      {cardView === 'reset' && (
        <form onSubmit={handleResetSubmit} className="space-y-4 text-left">
          <div className="text-center mb-2">
            <h2 className="text-md font-bold text-gray-800">Set New Password</h2>
            <p className="text-xs text-gray-500">Provide a secure new password for your portal access.</p>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-sm font-semibold text-gray-700" htmlFor="newResetPwd">
                New Password
              </label>
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="text-xs font-semibold text-[#604058] hover:underline"
              >
                {showNewPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="newResetPwd"
              type={showNewPassword ? 'text' : 'password'}
              required
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] text-gray-800 bg-white"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor="confirmResetPwd">
              Confirm New Password
            </label>
            <input
              id="confirmResetPwd"
              type={showNewPassword ? 'text' : 'password'}
              required
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] text-gray-800 bg-white"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-sm tracking-wide rounded-lg transition-all"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
            ) : (
              'SAVE PASSWORD'
            )}
          </button>
        </form>
      )}

      {/* Toggle View Link */}
      {cardView === 'login' && (
        <div className="mt-6 text-center text-xs text-gray-500">
          Don't have an account?{' '}
          <button
            onClick={onSwitchToSignup}
            className="font-semibold text-[#604058] hover:underline focus:outline-none"
          >
            Sign Up
          </button>
        </div>
      )}
    </div>
  );
};
export default LoginCard;
