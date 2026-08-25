import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import { Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    showToast('Password reset link dispatched to your email.', 'info');
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4 text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h2 className="text-2xl font-extrabold text-[#123A63]">
          Reset Your Password
        </h2>
        <p className="text-xs text-[#5F6B7A]">
          Enter your registered email address to receive password reset instructions.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-xl border border-[#DCE3EA] shadow-card space-y-6">
          {sent ? (
            <div className="text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#279B63] mx-auto" />
              <h3 className="text-base font-bold text-[#123A63]">Reset Instructions Sent</h3>
              <p className="text-xs text-[#5F6B7A]">
                We have emailed secure password reset instructions to <span className="font-semibold">{email}</span>. Please check your inbox and spam folder.
              </p>
              <Link to="/login" className="btn-primary w-full text-xs py-2.5 mt-4 inline-block text-center">
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Registered Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="candidate@example.com"
                    className="form-input pl-9 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary w-full py-2.5 text-xs font-bold shadow-sm flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Send Reset Link</span>
              </button>

              <div className="pt-2 text-center">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-[#007D82] hover:underline inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Applicant Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
