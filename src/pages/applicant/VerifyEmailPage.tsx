import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import { MailCheck, ArrowRight, RefreshCw, CheckCircle2 } from 'lucide-react';

export const VerifyEmailPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const email = (location.state as { email?: string })?.email || 'candidate@example.com';
  const [otp, setOtp] = useState(['', '', '', '', '', '']);

  const handleOtpChange = (idx: number, val: string) => {
    if (val.length > 1) val = val.slice(-1);
    const updated = [...otp];
    updated[idx] = val;
    setOtp(updated);

    // Auto-focus next input
    if (val && idx < 5) {
      const nextInput = document.getElementById(`otp-${idx + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Email address verified successfully. Welcome to DYPIU Recruitment Portal!', 'success');
    navigate('/applicant/dashboard');
  };

  const handleResend = () => {
    showToast('A fresh verification code has been dispatched to your email.', 'info');
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4 text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="w-12 h-12 rounded-full bg-teal-50 border border-teal-200 text-[#007D82] flex items-center justify-center mx-auto">
          <MailCheck className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#123A63]">
          Verify Your Email Address
        </h2>
        <p className="text-xs text-[#5F6B7A] max-w-sm mx-auto">
          We've sent a 6-digit verification code to <span className="font-semibold text-[#123A63]">{email}</span>.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-xl border border-[#DCE3EA] shadow-card space-y-6">
          <form onSubmit={handleVerify} className="space-y-6">
            <div>
              <label className="form-label text-center block mb-3">Enter 6-Digit OTP</label>
              <div className="flex justify-center gap-2 sm:gap-3">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-${idx}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(idx, e.target.value)}
                    className="w-10 h-12 sm:w-11 sm:h-12 text-center text-lg font-mono font-bold bg-gray-50 border border-[#DCE3EA] rounded-md focus:ring-2 focus:ring-[#007D82] focus:bg-white text-[#123A63]"
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary w-full py-2.5 text-xs font-bold shadow-sm flex items-center justify-center gap-2"
            >
              <span>Verify & Continue to Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-[#5F6B7A] space-y-2">
            <div>
              Didn't receive the verification email?{' '}
              <button
                type="button"
                onClick={handleResend}
                className="font-bold text-[#007D82] hover:underline inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Resend Code
              </button>
            </div>
            <div>
              <Link to="/login" className="text-gray-400 hover:text-gray-600">
                Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
