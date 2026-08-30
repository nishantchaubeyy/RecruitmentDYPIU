import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/common/Logo';
import { RoleSwitcherBar } from '../components/common/RoleSwitcherBar';
import {
  LayoutDashboard,
  FileCheck2,
  User,
  FolderLock,
  Bell,
  Settings,
  LogOut,
  Briefcase,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';
import { StorageService } from '../services/storageService';

export const ApplicantLayout: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const notifications = StorageService.getNotifications().filter(
    n => n.userId === currentUser.id && n.recipientRole === 'applicant' && !n.isRead
  );

  const navItems = [
    { label: 'Dashboard', path: '/applicant/dashboard', icon: LayoutDashboard },
    { label: 'My Applications', path: '/applicant/applications', icon: FileCheck2 },
    { label: 'Candidate Profile', path: '/applicant/profile', icon: User },
    { label: 'Document Center', path: '/applicant/documents', icon: FolderLock },
    { label: 'Notifications', path: '/applicant/notifications', icon: Bell, badge: notifications.length },
    { label: 'Account Settings', path: '/applicant/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => {
    if (path === '/applicant/dashboard') return location.pathname === '/applicant/dashboard';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      <RoleSwitcherBar />

      {/* Top Header */}
      <header className="bg-white border-b border-[#DCE3EA] sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Logo linkTo="/applicant/dashboard" />
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/careers"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#007D82] bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Browse Open Vacancies</span>
            </Link>

            <Link
              to="/applicant/notifications"
              className="relative p-2 rounded-md text-gray-500 hover:text-[#123A63] hover:bg-gray-100 transition"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#E8892E] rounded-full ring-2 ring-white"></span>
              )}
            </Link>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-gray-200">
              <div className="w-8 h-8 rounded-full bg-[#123A63] text-white flex items-center justify-center font-bold text-xs">
                {currentUser.name.charAt(0)}
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#123A63] leading-none">{currentUser.name}</div>
                <div className="text-[10px] text-[#5F6B7A]">{currentUser.email}</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace with Sidebar */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-1 space-y-4">
            <div className="bg-white rounded-xl border border-[#DCE3EA] p-4 shadow-xs sticky top-24 space-y-4">
              {/* User Snapshot */}
              <div className="p-3 bg-[#F0F5FA] rounded-lg border border-[#B4CCE4]/60 space-y-1">
                <div className="text-[11px] uppercase font-bold text-[#5F6B7A] tracking-wider">
                  Applicant Workspace
                </div>
                <div className="text-sm font-bold text-[#123A63] truncate">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-[#5F6B7A] truncate">
                  {currentUser.email}
                </div>
                <div className="pt-1.5 flex items-center gap-1 text-[10px] font-semibold text-[#279B63]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Applicant Account</span>
                </div>
              </div>

              {/* Navigation Menu */}
              <nav className="space-y-1">
                {navItems.map(item => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition ${
                        active
                          ? 'bg-[#123A63] text-white shadow-xs'
                          : 'text-[#5F6B7A] hover:text-[#123A63] hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-gray-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && item.badge > 0 ? (
                        <span className="px-1.5 py-0.2 rounded-full bg-[#E8892E] text-white text-[10px] font-bold">
                          {item.badge}
                        </span>
                      ) : (
                        <ChevronRight className={`w-3.5 h-3.5 opacity-50 ${active ? 'text-white' : ''}`} />
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* External Public Link */}
              <div className="pt-2 border-t border-gray-100">
                <Link
                  to="/careers"
                  className="flex items-center justify-between px-3 py-2 text-xs font-medium text-[#007D82] hover:bg-teal-50 rounded-md transition"
                >
                  <span className="flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5" />
                    Browse Vacancies
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              {/* Logout */}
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

          {/* Mobile Drawer */}
          {mobileNavOpen && (
            <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMobileNavOpen(false)}>
              <div
                className="bg-white w-72 h-full p-5 space-y-4"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                  <Logo variant="compact" />
                  <button onClick={() => setMobileNavOpen(false)} className="p-1 text-gray-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {navItems.map(item => {
                    const Icon = item.icon;
                    const active = isActive(item.path);
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileNavOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold ${
                          active
                            ? 'bg-[#123A63] text-white font-bold'
                            : 'text-[#5F6B7A] hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>
                      </Link>
                    );
                  })}
                </nav>

                <div className="pt-4 border-t border-gray-200 space-y-2">
                  <Link
                    to="/careers"
                    onClick={() => setMobileNavOpen(false)}
                    className="btn-teal w-full text-xs py-2 text-center"
                  >
                    View Open Vacancies
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-red-600 bg-red-50 rounded"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Pane */}
          <main className="lg:col-span-3">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
