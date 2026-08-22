import { useState, useEffect } from 'react';
import { Eye, EyeOff, ShieldAlert, ArrowLeft } from 'lucide-react';
import type { Employee, Company } from '../types';

interface LoginCardProps {
  onSwitchToSignup: () => void;
  onLoginSuccess: (session: { role: 'hr' | 'employee'; id: string; name: string }) => void;
  onRequirePasswordChange: (employee: Employee) => void;
  employees: Employee[];
  companies: Company[];
  onBackToLanding?: () => void;
}

export const LoginCard: React.FC<LoginCardProps> = ({
  onSwitchToSignup,
  onLoginSuccess,
  onRequirePasswordChange,
  employees,
  companies,
  onBackToLanding,
}) => {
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

  const handleSubmit = (e: React.FormEvent) => {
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

  return (
    <div className="w-full max-w-[420px] bg-white border border-gray-200 rounded-xl shadow-lg p-6 md:p-8 relative">
      {onBackToLanding && (
        <button
          type="button"
          onClick={onBackToLanding}
          className="absolute top-4 left-4 p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-all focus:outline-none cursor-pointer z-20"
          title="Back to Landing Page"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      )}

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

        {/* Password Field */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-sm font-semibold text-gray-700" htmlFor="password">
              Password
            </label>
          </div>
          
          {/* Split Password Input Container */}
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

        {/* Action Button */}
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

      {/* Toggle View Link */}
      <div className="mt-6 text-center text-xs text-gray-500">
        Don't have an account?{' '}
        <button
          onClick={onSwitchToSignup}
          className="font-semibold text-[#604058] hover:underline focus:outline-none cursor-pointer"
        >
          Sign Up
        </button>
      </div>

      {/* Demo helper credentials
      <div className="mt-6 p-3 rounded-lg bg-amber-50 border border-amber-100 text-[10px] text-amber-800 text-left">
        <span className="font-bold">Test Credentials (Verify Captcha first):</span>
        <div className="mt-1">
          <span className="font-semibold">HR:</span> hr@odooindia.com / adminPassword123
        </div>
        <div>
          <span className="font-semibold">Employee ID:</span> OIJODO20220001 / tempPassword123
        </div>
      </div> */}
    </div>
  );
};
export default LoginCard;
