import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import {
  User,
  Mail,
  Phone,
  Lock,
  ShieldCheck,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState('7K9P2');

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const refreshCaptcha = () => {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      showToast('Passwords do not match. Please re-enter.', 'error');
      return;
    }

    if (!consentAgreed) {
      showToast('Please accept the data processing and privacy terms to register.', 'warning');
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      showToast('Incorrect security verification code (CAPTCHA).', 'error');
      refreshCaptcha();
      return;
    }

    const result = register({
      name: `${firstName.trim()} ${lastName.trim()}`.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password
    });

    if (!result.ok) {
      showToast(result.reason || 'Registration failed.', 'error');
      return;
    }

    // TODO(backend): send the verification code by email instead of surfacing it.
    showToast('Account created. Enter the verification code shown to continue.', 'success');
    navigate('/verify-email', { state: { email, demoCode: result.verificationCode } });
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl space-y-4 text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123A63]">
          Create Applicant Account
        </h2>
        <p className="text-xs text-[#5F6B7A] max-w-md mx-auto">
          Register to apply for Teaching & Non-Teaching vacancies, upload credentials, and receive recruitment notifications.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-xl border border-[#DCE3EA] shadow-card space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">First Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    placeholder="e.g. Ramesh"
                    className="form-input pl-9 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Last Name *</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  placeholder="e.g. Kulkarni"
                  className="form-input text-xs"
                />
              </div>
            </div>

            {/* Contact Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Email Address (Username) *</label>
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
                <label className="form-label">Mobile Number *</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 98230 00000"
                    className="form-input pl-9 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Password Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="form-input pl-9 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Confirm Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Re-type password"
                    className="form-input pl-9 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Bot-Mitigation / CAPTCHA */}
            <div className="p-3 bg-gray-50 rounded-lg border border-[#DCE3EA] space-y-2">
              <label className="form-label mb-0">Security Verification (CAPTCHA) *</label>
              <div className="flex items-center gap-3">
                <div className="bg-[#123A63] text-[#C2EFF1] px-4 py-2 rounded font-mono font-bold text-base tracking-widest select-none line-through">
                  {captchaCode}
                </div>
                <button
                  type="button"
                  onClick={refreshCaptcha}
                  className="p-2 text-gray-500 hover:text-[#123A63] rounded border border-gray-200 bg-white"
                  title="Generate new code"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  required
                  value={captchaInput}
                  onChange={e => setCaptchaInput(e.target.value)}
                  placeholder="Enter 5 characters"
                  className="form-input uppercase font-mono text-xs flex-1"
                />
              </div>
            </div>

            {/* DPDP Consent Checkbox */}
            <div className="pt-1">
              <label className="flex items-start gap-2.5 text-xs text-[#5F6B7A] cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={consentAgreed}
                  onChange={e => setConsentAgreed(e.target.checked)}
                  className="mt-0.5 rounded text-[#007D82] focus:ring-[#007D82]"
                />
                <span className="leading-relaxed">
                  I consent to the collection, verification, and processing of my personal, educational, and employment credentials by DYPIU strictly for recruitment evaluation in accordance with India's <strong>Digital Personal Data Protection Act (DPDP Act 2023)</strong> and University recruitment regulations.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="btn-teal w-full py-2.5 text-xs font-bold shadow-sm"
            >
              Create Account & Proceed
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-[#5F6B7A]">
            Already have an applicant account?{' '}
            <Link to="/login" className="font-bold text-[#123A63] hover:underline">
              Sign In Here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
