import React, { useState, useRef } from 'react';
import { Eye, EyeOff, Upload, CheckCircle, ArrowLeft } from 'lucide-react';
import type { Company } from '../types';
import { getCompanyPrefix } from '../utils/storage';

interface SignupCardProps {
  onSwitchToLogin: () => void;
  onSignupSuccess: () => void;
  onRegisterCompany: (company: Company) => void;
  onBackToLanding?: () => void;
}

export const SignupCard: React.FC<SignupCardProps> = ({
  onSwitchToLogin,
  onSignupSuccess,
  onRegisterCompany,
  onBackToLanding,
}) => {
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [logoBase64, setLogoBase64] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Logo image must be under 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!companyName.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password should be at least 6 characters.');
      return;
    }

    const prefix = getCompanyPrefix(companyName);
    const newCompany: Company = {
      id: 'company_' + Date.now(),
      name: companyName,
      logo: logoBase64 || '',
      prefix: prefix,
      hrEmail: email,
    };

    const hrCredentials = {
      email: email,
      password: password,
    };
    localStorage.setItem('hrms_hr_credentials', JSON.stringify(hrCredentials));

    onRegisterCompany(newCompany);
    setSuccess(true);

    setTimeout(() => {
      onSignupSuccess();
    }, 1500);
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

      <div className="flex justify-center mb-6">
        <img src="/logo.png" alt="Odoo Logo" className="h-16 w-auto object-contain mx-auto" />
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-xs text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-100 flex items-center gap-2 text-xs text-green-800">
          <CheckCircle className="w-4 h-4 shrink-0 text-green-600" />
          <span>Registered successfully! Redirecting to login...</span>
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-3.5 text-left">
        <div>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="companyName">
                Company Name
              </label>
              <input
                id="companyName"
                type="text"
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] transition-all placeholder:text-gray-400 text-gray-800 bg-white"
                placeholder="Enter Company Name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            <div
              onClick={triggerFileInput}
              className="h-[34px] w-[34px] flex items-center justify-center border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer shrink-0 animate-pulse-slow"
              title="Upload Logo"
            >
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleLogoUpload}
              />
              {logoBase64 ? (
                <img
                  src={logoBase64}
                  alt="Logo Preview"
                  className="w-full h-full object-contain rounded-lg p-0.5"
                />
              ) : (
                <Upload className="w-4 h-4 text-[#604058]" />
              )}
            </div>
          </div>
          <p className="text-[9px] text-gray-400 mt-1 font-medium leading-none">
            Logo should be horizontal (e.g. 200x50px, matching default layout).
          </p>
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="email">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] transition-all placeholder:text-gray-400 text-gray-800 bg-white"
            placeholder="Enter your Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Phone */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="phone">
            Phone Number
          </label>
          <input
            id="phone"
            type="tel"
            className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] transition-all placeholder:text-gray-400 text-gray-800 bg-white"
            placeholder="Enter your Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className="w-full pl-3 pr-10 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] transition-all placeholder:text-gray-400 text-gray-800 bg-white"
              placeholder="Enter your Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="confirmPassword">
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              className="w-full pl-3 pr-10 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] transition-all placeholder:text-gray-400 text-gray-800 bg-white"
              placeholder="Re-enter your Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-xs tracking-wider rounded-lg transition-all shadow-md mt-2 uppercase"
        >
          SIGN UP
        </button>
      </form>

      <div className="mt-5 text-center text-xs text-gray-500">
        Already have an account?{' '}
        <button
          onClick={onSwitchToLogin}
          className="font-semibold text-[#604058] hover:underline focus:outline-none cursor-pointer"
        >
          Sign in
        </button>
      </div>
    </div>
  );
};
export default SignupCard;
