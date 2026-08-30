import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import { Mail, Lock, ShieldCheck, ArrowRight, UserCheck, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = (location.state as { from?: string })?.from || '/applicant/dashboard';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both your email address and password', 'error');
      return;
    }

    const result = login(email, password, 'applicant');
    if (!result.ok) {
      showToast(result.reason || 'Sign in failed.', 'error');
      return;
    }
    showToast(`Welcome back, ${result.user?.name || email}`, 'success');
    navigate(redirectPath);
  };

  const handleDemoCandidateLogin = () => {
    setEmail('rajesh.sharma@example.com');
    setPassword('DemoPass@2026');
    const result = login('rajesh.sharma@example.com', 'DemoPass@2026', 'applicant');
    if (!result.ok) {
      showToast(result.reason || 'Sign in failed.', 'error');
      return;
    }
    showToast('Logged in as Demo Candidate (Dr. Rajesh Sharma)', 'success');
    navigate('/applicant/dashboard');
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4 text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h2 className="text-2xl font-extrabold text-[#123A63]">
          Applicant Account Login
        </h2>
        <p className="text-xs text-[#5F6B7A]">
          Access your applicant dashboard, complete submissions, and track recruitment progress.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-xl border border-[#DCE3EA] shadow-card space-y-6">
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

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="form-label mb-0">Password</label>
                <Link to="/forgot-password" className="text-[11px] font-semibold text-[#007D82] hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-input pl-9 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-[#5F6B7A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  className="rounded text-[#007D82] focus:ring-[#007D82]"
                />
                <span>Remember this device</span>
              </label>
            </div>

            <button
              type="submit"
              className="btn-primary w-full py-2.5 text-xs font-bold shadow-sm"
            >
              Sign In to Applicant Workspace
            </button>
          </form>

          {/* Demo Login Shortcut */}
          <div className="pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={handleDemoCandidateLogin}
              className="w-full py-2 px-3 bg-teal-50 border border-teal-200 text-[#007D82] rounded-md text-xs font-semibold hover:bg-teal-100 transition flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>1-Click Demo Login (Pre-filled Candidate)</span>
            </button>
          </div>

          <div className="pt-2 text-center text-xs text-[#5F6B7A]">
            Don't have an applicant account?{' '}
            <Link to="/register" className="font-bold text-[#007D82] hover:underline">
              Create an Account
            </Link>
          </div>

          {/* Secure Platform Banner */}
          <div className="p-3 bg-[#F7F9FC] rounded-lg border border-[#DCE3EA] text-[11px] text-[#5F6B7A] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#279B63] flex-shrink-0" />
            <span>Your application data and supporting documents are securely managed under DPDP Act 2023 standards.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
