import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/common/Logo';
import { UserRole } from '../../types';
import {
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  Users,
  Building,
  KeyRound
} from 'lucide-react';

export const AdminLoginPage: React.FC = () => {
  const [email, setEmail] = useState('admin@dypiu.ac.in');
  const [password, setPassword] = useState('UniversitySecure@2026');
  const [selectedRole, setSelectedRole] = useState<UserRole>('super_admin');
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const result = login(email, password, selectedRole);
    if (!result.ok) {
      showToast(result.reason || 'Sign in failed.', 'error');
      return;
    }
    showToast(`Logged into HR Administration as ${selectedRole.replace('_', ' ').toUpperCase()}`, 'success');
    navigate('/admin/dashboard');
  };

  // Demo personas use the shared demo password for their real account.
  const handleFastLogin = (role: UserRole, emailAddr: string) => {
    setEmail(emailAddr);
    setSelectedRole(role);
    const result = login(emailAddr, 'UniversitySecure@2026', role);
    if (!result.ok) {
      showToast(result.reason || 'Sign in failed.', 'error');
      return;
    }
    showToast(`Logged into HR Portal as ${role.replace('_', ' ').toUpperCase()}`, 'success');
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0B233D] text-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4 text-center">
        <div className="flex justify-center">
          <Logo variant="white" linkTo="/" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-[#C2EFF1]">
          <ShieldCheck className="w-4 h-4 text-[#16A6B6]" />
          <span>Internal HR & Scrutiny Portal</span>
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Recruitment Administration Sign In
        </h2>
        <p className="text-xs text-gray-300">
          Authorized personnel only. All access and dossier reviews are logged.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white text-[#172033] py-8 px-6 sm:px-10 rounded-xl border border-[#DCE3EA] shadow-2xl space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="form-label">Administrative Role *</label>
              <select
                value={selectedRole}
                onChange={e => setSelectedRole(e.target.value as UserRole)}
                className="form-input text-xs font-semibold text-[#123A63]"
              >
                <option value="super_admin">Super Administrator (Registrar Office)</option>
                <option value="hr_admin">HR Recruitment Admin (HR Department)</option>
                <option value="selection_committee">Selection Committee / Scrutiny Member</option>
              </select>
            </div>

            <div>
              <label className="form-label">University Email (LDAP / Staff ID) *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="form-input pl-9 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="form-input pl-9 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary w-full py-2.5 text-xs font-bold shadow-sm"
            >
              Sign In to HR Control Centre
            </button>
          </form>

          {/* 1-Click Evaluation Personas */}
          <div className="pt-4 border-t border-gray-200 space-y-2">
            <div className="text-[11px] font-bold text-[#5F6B7A] uppercase tracking-wider text-center">
              1-Click Demo Personas
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleFastLogin('super_admin', 'admin@dypiu.ac.in')}
                className="p-2.5 rounded bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-950 text-left flex items-center justify-between transition"
              >
                <div>
                  <div className="font-bold">Dr. Suresh Patil</div>
                  <div className="text-[10px] text-purple-700">Super Admin (Registrar)</div>
                </div>
                <KeyRound className="w-4 h-4 text-purple-600" />
              </button>

              <button
                type="button"
                onClick={() => handleFastLogin('hr_admin', 'hr@dypiu.ac.in')}
                className="p-2.5 rounded bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#123A63] text-left flex items-center justify-between transition"
              >
                <div>
                  <div className="font-bold">Pooja Kulkarni</div>
                  <div className="text-[10px] text-[#007D82]">HR Admin (Recruiter)</div>
                </div>
                <UserCheck className="w-4 h-4 text-[#007D82]" />
              </button>

              <button
                type="button"
                onClick={() => handleFastLogin('selection_committee', 'selection.engg@dypiu.ac.in')}
                className="p-2.5 rounded bg-teal-50 hover:bg-teal-100 border border-teal-200 text-[#004F53] text-left flex items-center justify-between transition"
              >
                <div>
                  <div className="font-bold">Prof. Arvind Deshmukh</div>
                  <div className="text-[10px] text-teal-700">Selection Committee (Engg)</div>
                </div>
                <Users className="w-4 h-4 text-[#007D82]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
