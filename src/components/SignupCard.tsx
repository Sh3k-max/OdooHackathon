import React, { useState, useRef } from 'react';
import { Eye, EyeOff, Upload, CheckCircle, ShieldCheck, ArrowLeft, KeyRound, Sparkles } from 'lucide-react';
import type { Company } from '../types';
import { getCompanyPrefix } from '../utils/storage';
import { authAPI } from '../api/client';

interface SignupCardProps {
  onSwitchToLogin: () => void;
  onSignupSuccess: () => void;
  onRegisterCompany: (company: Company) => void;
}

export const SignupCard: React.FC<SignupCardProps> = ({
  onSwitchToLogin,
  onSignupSuccess,
  onRegisterCompany,
}) => {
  // Step 1: Form details, Step 2: OTP Verification
  const [step, setStep] = useState<'form' | 'otp'>('form');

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
  const [isLoading, setIsLoading] = useState(false);

  // OTP Verification state
  const [otpCode, setOtpCode] = useState('');
  const [receivedOtpDemo, setReceivedOtpDemo] = useState<string | null>(null);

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

  const handleInitialSignup = async (e: React.FormEvent) => {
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

    setIsLoading(true);

    try {
      // Call Backend API to register company and generate 6-digit OTP
      const res = await authAPI.registerCompany({
        companyName: companyName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password: password,
        logo: logoBase64 || '',
      });

      setIsLoading(false);
      if (res.verification?.otpCode) {
        setReceivedOtpDemo(res.verification.otpCode);
        // Do not auto-fill otpCode for production/real flow
      }

      // Transition to OTP verification step
      setStep('otp');
    } catch (apiError: any) {
      setIsLoading(false);

      // If this is an API validation error (server responded with an error message),
      // show it to the user — do NOT fall through to the local offline fallback.
      if (apiError.message) {
        // Special case: if the company already exists (user went back and re-submitted),
        // just go to the OTP step again instead of re-registering.
        if (apiError.message.toLowerCase().includes('already exists')) {
          setError('');
          setStep('otp');
          return;
        }
        setError(apiError.message);
        return;
      }

      // True network failure — use local offline fallback
      console.warn('[SignupCard] Backend unreachable, using offline fallback.');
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
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!otpCode.trim() || otpCode.trim().length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await authAPI.verifyRegistration(email.trim(), otpCode.trim());
      setIsLoading(false);
      setSuccess(true);

      const prefix = getCompanyPrefix(companyName);
      const newCompany: Company = {
        id: res.session.companyId || 'company_' + Date.now(),
        name: companyName,
        logo: logoBase64 || '',
        prefix: prefix,
        hrEmail: email,
      };
      onRegisterCompany(newCompany);

      setTimeout(() => {
        onSignupSuccess();
      }, 1200);
    } catch (apiError: any) {
      setIsLoading(false);
      setError(apiError.message || 'Invalid or expired verification code.');
    }
  };

  return (
    <div className="w-full max-w-[420px] bg-white border border-gray-200 rounded-xl shadow-lg p-6 md:p-8 text-left animate-scaleIn">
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
          <CheckCircle className="w-4 h-4 shrink-0 text-green-600 animate-bounce" />
          <span>Account verified & registered! Redirecting to login...</span>
        </div>
      )}

      {step === 'form' ? (
        <form onSubmit={handleInitialSignup} className="space-y-3.5">
          {/* Company Name and Logo Upload Inline */}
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
              className="h-[34px] w-[34px] flex items-center justify-center border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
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

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1" htmlFor="email">
              HR Email Address
            </label>
            <input
              id="email"
              type="email"
              className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] transition-all placeholder:text-gray-400 text-gray-800 bg-white"
              placeholder="Enter HR Email (e.g. hr@company.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <p className="text-[9px] text-gray-400 mt-1 font-medium leading-none">
              Logo should be horizontal (e.g. 200x50px, matching default Odoo layout).
            </p>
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
              placeholder="Enter Phone Number"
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
                placeholder="Enter Password"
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
                placeholder="Re-enter Password"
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
            disabled={isLoading}
            className="w-full py-2.5 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-xs tracking-wider rounded-lg transition-all shadow-md mt-2 uppercase disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
            ) : (
              'CONTINUE TO VERIFY'
            )}
          </button>
        </form>
      ) : (
        /* Step 2: 6-Digit OTP Verification Screen */
        <div className="space-y-4">
          <div className="text-center">
            <div className="inline-flex p-2.5 rounded-full bg-purple-50 text-[#604058] mb-2">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-gray-900">Verify HR Email</h2>
            <p className="text-xs text-gray-500 mt-1">
              A 6-digit verification code was sent to <br />
              <span className="font-semibold text-gray-800">{email}</span>
            </p>
          </div>

          {receivedOtpDemo && (
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-medium">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Verification OTP:</span>
                <span className="font-mono font-bold tracking-widest text-[#604058]">{receivedOtpDemo}</span>
              </div>
              <button
                type="button"
                onClick={() => setOtpCode(receivedOtpDemo)}
                className="text-[10px] font-bold underline text-[#604058] hover:text-[#4d3346]"
              >
                Auto-fill
              </button>
            </div>
          )}

          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5" htmlFor="otp">
                Enter 6-Digit Code
              </label>
              <div className="relative">
                <input
                  id="otp"
                  type="text"
                  maxLength={6}
                  className="w-full px-3 py-2.5 text-center tracking-[0.4em] font-mono text-base font-bold rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] text-gray-800"
                  placeholder="------"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                />
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || otpCode.length !== 6}
              className="w-full py-2.5 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-xs tracking-wider rounded-lg transition-all shadow-md uppercase disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
              ) : (
                'VERIFY & COMPLETE SIGNUP'
              )}
            </button>

            <button
              type="button"
              onClick={() => setStep('form')}
              className="w-full text-center text-xs text-gray-500 hover:text-gray-700 font-medium flex items-center justify-center gap-1 mt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Edit Details
            </button>
          </form>
        </div>
      )}

      <div className="mt-5 text-center text-xs text-gray-500">
        Already have an account?{' '}
        <button
          onClick={onSwitchToLogin}
          className="font-semibold text-[#604058] hover:underline focus:outline-none"
        >
          Sign in
        </button>
      </div>
    </div>
  );
};

export default SignupCard;
