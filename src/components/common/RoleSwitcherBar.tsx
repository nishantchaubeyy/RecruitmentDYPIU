import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { ShieldCheck, UserCheck, Users, GraduationCap, ArrowRight, Sparkles, ChevronDown } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export const RoleSwitcherBar: React.FC = () => {
  const { currentUser, switchUserRole, isSandbox } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Persona switching is a sandbox-only affordance; hidden in normal builds.
  if (!isSandbox) return null;

  const roles: { role: UserRole; label: string; icon: React.ComponentType<{ className?: string }>; desc: string }[] = [
    { role: 'applicant', label: 'Applicant Candidate', icon: GraduationCap, desc: 'Browse, Apply, Self-Service Workspace' },
    { role: 'hr_admin', label: 'HR Recruitment Admin', icon: UserCheck, desc: 'Manage Vacancies, Screen Candidates, Statuses' },
    { role: 'selection_committee', label: 'Selection Committee', icon: Users, desc: 'Evaluation Rubrics & Technical Reviews' },
    { role: 'super_admin', label: 'Super Administrator', icon: ShieldCheck, desc: 'Full System Control, RBAC & Audit Trail' },
  ];

  const handleRoleSelect = (role: UserRole) => {
    switchUserRole(role);
    setIsOpen(false);
    
    // Auto route if switching to/from admin vs applicant
    if (role === 'applicant' && location.pathname.startsWith('/admin')) {
      navigate('/applicant/dashboard');
    } else if (role !== 'applicant' && (location.pathname.startsWith('/applicant') || location.pathname === '/login')) {
      navigate('/admin/dashboard');
    }
  };

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'super_admin': return 'bg-purple-900 text-purple-200 border-purple-700';
      case 'hr_admin': return 'bg-[#123A63] text-blue-200 border-blue-600';
      case 'selection_committee': return 'bg-[#007D82] text-teal-200 border-teal-600';
      case 'applicant': return 'bg-emerald-800 text-emerald-200 border-emerald-600';
    }
  };

  return (
    <div className="bg-[#0B233D] text-white border-b border-[#123A63] px-3 py-1.5 text-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-[#16A6B6] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Recruitment Sandbox:</span>
          </div>
          <span className="text-gray-300">Active View:</span>
          <div className="relative">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border font-medium ${getRoleBadgeColor(currentUser.role)} hover:brightness-110 transition`}
            >
              <span>{roles.find(r => r.role === currentUser.role)?.label}</span>
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>

            {isOpen && (
              <div className="absolute left-0 mt-1.5 w-72 bg-white text-[#172033] rounded-lg shadow-xl border border-[#DCE3EA] py-1.5 z-50">
                <div className="px-3 py-1.5 border-b border-gray-100 text-[11px] font-semibold text-[#5F6B7A] uppercase tracking-wider">
                  Switch Persona / Access Level
                </div>
                {roles.map(item => {
                  const Icon = item.icon;
                  const isSelected = currentUser.role === item.role;
                  return (
                    <button
                      key={item.role}
                      onClick={() => handleRoleSelect(item.role)}
                      className={`w-full text-left px-3 py-2 flex items-start gap-2.5 hover:bg-[#F0F5FA] transition ${
                        isSelected ? 'bg-blue-50/70' : ''
                      }`}
                    >
                      <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isSelected ? 'text-[#123A63]' : 'text-gray-500'}`} />
                      <div>
                        <div className="font-semibold text-xs text-[#123A63] flex items-center gap-1.5">
                          {item.label}
                          {isSelected && <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded">Active</span>}
                        </div>
                        <div className="text-[11px] text-[#5F6B7A]">{item.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Quick Jump Links */}
        <div className="flex items-center gap-3 text-[11px] text-gray-300">
          <Link to="/" className="hover:text-white transition">Public Portal</Link>
          <span className="text-gray-600">•</span>
          <Link to="/applicant/dashboard" className="hover:text-white transition">Applicant Workspace</Link>
          <span className="text-gray-600">•</span>
          <Link to="/admin/dashboard" className="hover:text-white font-medium text-[#16A6B6] flex items-center gap-1 transition">
            HR Admin Portal
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};
