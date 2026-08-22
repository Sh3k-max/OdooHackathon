import React, { useState } from 'react';
import { ShieldCheck, ArrowLeft, KeyRound, Eye, EyeOff } from 'lucide-react';
import { authAPI } from '../api/client';

interface ForgotPasswordCardProps {
  onCancel: () => void;
  onSuccess: () => void;
}

export const ForgotPasswordCard: React.FC<ForgotPasswordCardProps> = ({
  onCancel,
  onSuccess,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [identifier, setIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoOtp, setDemoOtp] = useState('');

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError('Please enter your email or Login ID.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await authAPI.sendOTP(identifier.trim());
      setIsLoading(false);
      
      if (res.success) {
        if (res.verification && res.verification.otpCode) {
          setDemoOtp(res.verification.otpCode);
        }
        setStep(2);
      } else {
        setError(res.message || 'Failed to send verification code.');
      }
    } catch (apiError: any) {
      setIsLoading(false);
      setError(apiError.message || 'Failed to connect to recovery service.');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!otpCode.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setError('Please fill in all verification and password fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await authAPI.resetPassword(identifier.trim(), otpCode.trim(), newPassword);
      setIsLoading(false);

      if (res.success) {
        onSuccess();
      } else {
        setError(res.message || 'Password reset failed.');
      }
    } catch (apiError: any) {
      setIsLoading(false);
      setError(apiError.message || 'Reset request failed.');
    }
  };

  return (
    <div className="w-full max-w-[420px] bg-white border border-gray-200 rounded-xl shadow-lg p-6 md:p-8 animate-scaleIn text-left">
      <div className="flex justify-center mb-6">
        <img src="/logo.png" alt="Odoo Logo" className="h-12 w-auto object-contain mx-auto" />
      </div>

      {step === 1 ? (
        <>
          <div className="text-center mb-6">
            <div className="inline-flex p-2.5 rounded-full bg-purple-50 text-[#604058] mb-2.5">
              <KeyRound className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-gray-900">Forgot Password</h1>
            <p className="text-xs text-gray-500 mt-1">
              Enter your HR Admin email or Employee Login ID/email to receive a 6-digit verification code.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSendOTP} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor="identifier">
                Email or Login ID
              </label>
              <input
                id="identifier"
                type="text"
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-800"
                placeholder="Enter email or employee login ID"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-sm rounded-lg transition-all shadow-md uppercase"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
              ) : (
                'SEND VERIFICATION CODE'
              )}
            </button>
          </form>
        </>
      ) : (
        <>
          <div className="text-center mb-6">
            <div className="inline-flex p-2.5 rounded-full bg-purple-50 text-[#604058] mb-2.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-gray-900">Verify Code & Reset</h1>
            <p className="text-xs text-gray-500 mt-1">
              Set your new permanent password by verifying the OTP.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-xs text-red-700">
              {error}
            </div>
          )}

          {demoOtp && (
            <div className="mb-4 p-3 rounded-lg bg-purple-50 border border-purple-100 text-xs text-[#604058]">
              <span className="font-bold">Demo Mode:</span> Your OTP code is <span className="font-extrabold text-sm">{demoOtp}</span> (printed also to backend console).
            </div>
          )}

          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor="otpCode">
                6-Digit Verification Code
              </label>
              <input
                id="otpCode"
                type="text"
                maxLength={6}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-800 text-center tracking-widest font-bold"
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor="newPassword">
                New Password
              </label>
              <div className="flex border border-gray-300 rounded-lg overflow-hidden focus-within:border-[#604058] focus-within:ring-1 focus-within:ring-[#604058] bg-white">
                <input
                  id="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  className="flex-1 px-3 py-2.5 text-sm outline-none text-gray-800"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="px-3 border-l border-gray-200 bg-gray-50 text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-[#604058] focus:ring-1 focus:ring-[#604058] bg-white text-gray-800"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-[#604058] hover:bg-[#4d3346] text-white font-bold text-sm rounded-lg transition-all shadow-md uppercase"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
              ) : (
                'RESET PASSWORD'
              )}
            </button>
          </form>
        </>
      )}

      {/* Back to Login Link */}
      <button
        onClick={onCancel}
        className="mt-6 w-full flex items-center justify-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-700 focus:outline-none"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Sign In
      </button>
    </div>
  );
};

export default ForgotPasswordCard;
