import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/common/Logo';
import { RoleSwitcherBar } from '../components/common/RoleSwitcherBar';
import {
  LayoutDashboard,
  Briefcase,
  PlusCircle,
  FileCheck2,
  Users,
  Calendar,
  BarChart3,
  Bell,
  ShieldCheck,
  History,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Search,
  Lock,
  ExternalLink
} from 'lucide-react';
import { StorageService } from '../services/storageService';

export const AdminLayout: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [recruitmentOpen, setRecruitmentOpen] = useState(true);
  const [applicationsOpen, setApplicationsOpen] = useState(true);
  const [screeningOpen, setScreeningOpen] = useState(true);

  const notifications = StorageService.getNotifications().filter(
    n =>
      (n.userId === 'all' ||
        n.recipientRole === 'hr_admin' ||
        n.recipientRole === 'super_admin' ||
        n.recipientRole === 'selection_committee') && !n.isRead
  );

  const isSuperAdmin = currentUser.role === 'super_admin';

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isActive = (path: string) => {
    if (path === '/admin/dashboard') return location.pathname === '/admin/dashboard';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <RoleSwitcherBar />

      {/* Admin Global Header */}
      <header className="bg-[#123A63] text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded text-white hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Logo variant="white" linkTo="/admin/dashboard" />
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Link to create vacancy */}
            <Link
              to="/admin/jobs/create"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#007D82] hover:bg-[#00656A] rounded-md shadow-xs transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create Vacancy</span>
            </Link>

            <Link
              to="/admin/notifications"
              className="relative p-2 rounded text-white/80 hover:text-white hover:bg-white/10 transition"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#E8892E] rounded-full ring-2 ring-[#123A63]"></span>
              )}
            </Link>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/20">
              <div className="w-8 h-8 rounded-full bg-[#007D82] text-white flex items-center justify-center font-bold text-xs border border-white/30">
                {currentUser.name.charAt(0)}
              </div>
              <div className="text-left text-xs">
                <div className="font-bold text-white leading-none">{currentUser.name}</div>
                <div className="text-[10px] text-[#C2EFF1] uppercase tracking-wider mt-0.5">
                  {currentUser.role.replace('_', ' ')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container with Sticky Sidebar */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Desktop Sidebar Navigation */}
          <aside className="hidden lg:block lg:col-span-1 space-y-4">
            <div className="bg-white rounded-xl border border-[#DCE3EA] p-4 shadow-xs sticky top-24 space-y-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
              {/* Role Indicator Banner */}
              <div className="p-3 bg-[#F0F5FA] rounded-lg border border-[#B4CCE4] space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6B7A]">
                  Operational Portal
                </div>
                <div className="text-xs font-bold text-[#123A63]">
                  {currentUser.role === 'super_admin'
                    ? 'Super Administrator'
                    : currentUser.role === 'hr_admin'
                    ? 'HR Recruitment Admin'
                    : 'Selection Committee Member'}
                </div>
                <div className="text-[10px] text-[#5F6B7A] truncate">
                  {currentUser.department || 'Central Recruitment'}
                </div>
              </div>

              {/* Navigation Links Grouped */}
              <nav className="space-y-1 text-xs">
                {/* 1. Dashboard */}
                <Link
                  to="/admin/dashboard"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold transition ${
                    isActive('/admin/dashboard') && location.pathname === '/admin/dashboard'
                      ? 'bg-[#123A63] text-white font-bold shadow-xs'
                      : 'text-[#5F6B7A] hover:text-[#123A63] hover:bg-gray-50'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Overview Dashboard</span>
                </Link>

                {/* 2. Vacancies */}
                <div className="pt-2">
                  <div
                    onClick={() => setRecruitmentOpen(!recruitmentOpen)}
                    className="flex items-center justify-between px-3 py-1.5 text-[11px] font-bold text-[#5F6B7A] uppercase tracking-wider cursor-pointer hover:text-[#123A63]"
                  >
                    <span>Recruitment Vacancies</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${recruitmentOpen ? '' : '-rotate-90'}`} />
                  </div>
                  {recruitmentOpen && (
                    <div className="space-y-0.5 pl-2 mt-1">
                      <Link
                        to="/admin/jobs"
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs transition ${
                          location.pathname === '/admin/jobs'
                            ? 'bg-[#123A63]/10 text-[#123A63] font-bold'
                            : 'text-[#5F6B7A] hover:bg-gray-50'
                        }`}
                      >
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>All Vacancies</span>
                      </Link>
                      <Link
                        to="/admin/jobs/create"
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs transition ${
                          location.pathname === '/admin/jobs/create'
                            ? 'bg-[#123A63]/10 text-[#123A63] font-bold'
                            : 'text-[#5F6B7A] hover:bg-gray-50'
                        }`}
                      >
                        <PlusCircle className="w-3.5 h-3.5 text-[#007D82]" />
                        <span>Create Vacancy</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* 3. Applications */}
                <div className="pt-2">
                  <div
                    onClick={() => setApplicationsOpen(!applicationsOpen)}
                    className="flex items-center justify-between px-3 py-1.5 text-[11px] font-bold text-[#5F6B7A] uppercase tracking-wider cursor-pointer hover:text-[#123A63]"
                  >
                    <span>Candidate Applications</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${applicationsOpen ? '' : '-rotate-90'}`} />
                  </div>
                  {applicationsOpen && (
                    <div className="space-y-0.5 pl-2 mt-1">
                      <Link
                        to="/admin/applications"
                        className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs transition ${
                          location.pathname === '/admin/applications'
                            ? 'bg-[#123A63]/10 text-[#123A63] font-bold'
                            : 'text-[#5F6B7A] hover:bg-gray-50'
                        }`}
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>All Applications</span>
                      </Link>
                      <Link
                        to="/admin/applications?category=Teaching"
                        className="flex items-center gap-2 px-3 py-1.5 rounded text-xs text-[#5F6B7A] hover:bg-gray-50"
                      >
                        <span>Teaching Dossiers</span>
                      </Link>
                      <Link
                        to="/admin/applications?category=Non-Teaching"
                        className="flex items-center gap-2 px-3 py-1.5 rounded text-xs text-[#5F6B7A] hover:bg-gray-50"
                      >
                        <span>Non-Teaching Dossiers</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* 4. Screening Workflows */}
                <div className="pt-2">
                  <div
                    onClick={() => setScreeningOpen(!screeningOpen)}
                    className="flex items-center justify-between px-3 py-1.5 text-[11px] font-bold text-[#5F6B7A] uppercase tracking-wider cursor-pointer hover:text-[#123A63]"
                  >
                    <span>Screening & Shortlist</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${screeningOpen ? '' : '-rotate-90'}`} />
                  </div>
                  {screeningOpen && (
                    <div className="space-y-0.5 pl-2 mt-1">
                      <Link
                        to="/admin/screening?status=Under%20Review"
                        className="flex items-center gap-2 px-3 py-1.5 rounded text-xs text-[#5F6B7A] hover:bg-gray-50"
                      >
                        <span>Under Review</span>
                      </Link>
                      <Link
                        to="/admin/screening?status=Shortlisted"
                        className="flex items-center gap-2 px-3 py-1.5 rounded text-xs text-[#5F6B7A] hover:bg-gray-50"
                      >
                        <span>Shortlisted</span>
                      </Link>
                      <Link
                        to="/admin/screening?status=Rejected"
                        className="flex items-center gap-2 px-3 py-1.5 rounded text-xs text-[#5F6B7A] hover:bg-gray-50"
                      >
                        <span>Rejected / Ineligible</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* 5. Interviews */}
                <Link
                  to="/admin/interviews"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold transition ${
                    isActive('/admin/interviews')
                      ? 'bg-[#123A63] text-white font-bold shadow-xs'
                      : 'text-[#5F6B7A] hover:text-[#123A63] hover:bg-gray-50'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Interview Management</span>
                </Link>

                {/* 6. Reports & Analytics */}
                <Link
                  to="/admin/reports"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold transition ${
                    isActive('/admin/reports')
                      ? 'bg-[#123A63] text-white font-bold shadow-xs'
                      : 'text-[#5F6B7A] hover:text-[#123A63] hover:bg-gray-50'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Reports & Analytics</span>
                </Link>

                {/* 7. Notifications */}
                <Link
                  to="/admin/notifications"
                  className={`flex items-center justify-between px-3 py-2 rounded-lg font-semibold transition ${
                    isActive('/admin/notifications')
                      ? 'bg-[#123A63] text-white font-bold shadow-xs'
                      : 'text-[#5F6B7A] hover:text-[#123A63] hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Bell className="w-4 h-4" />
                    <span>Notifications Digest</span>
                  </div>
                  {notifications.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#E8892E] text-white text-[10px] font-bold">
                      {notifications.length}
                    </span>
                  )}
                </Link>

                {/* 8. Super Admin User & Role Management */}
                {isSuperAdmin && (
                  <Link
                    to="/admin/users"
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold transition ${
                      isActive('/admin/users')
                        ? 'bg-[#123A63] text-white font-bold shadow-xs'
                        : 'text-[#5F6B7A] hover:text-[#123A63] hover:bg-gray-50'
                    }`}
                  >
                    <Users className="w-4 h-4 text-purple-600" />
                    <span>User & Role Management</span>
                  </Link>
                )}

                {/* 9. Audit Logs */}
                <Link
                  to="/admin/audit-logs"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold transition ${
                    isActive('/admin/audit-logs')
                      ? 'bg-[#123A63] text-white font-bold shadow-xs'
                      : 'text-[#5F6B7A] hover:text-[#123A63] hover:bg-gray-50'
                  }`}
                >
                  <History className="w-4 h-4 text-[#007D82]" />
                  <span>DPDP Audit Logs</span>
                </Link>

                {/* 10. Settings */}
                <Link
                  to="/admin/settings"
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold transition ${
                    isActive('/admin/settings')
                      ? 'bg-[#123A63] text-white font-bold shadow-xs'
                      : 'text-[#5F6B7A] hover:text-[#123A63] hover:bg-gray-50'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  <span>Portal Settings</span>
                </Link>
              </nav>

              {/* Bottom Logout */}
              <div className="pt-2 border-t border-gray-100">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#C94949] hover:bg-red-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Operational Canvas */}
          <main className="lg:col-span-3">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
