import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Settings,
  Lock,
  Bell,
  Shield,
  Save,
  CheckCircle2,
  Trash2
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [passwordState, setPasswordState] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [statusDigest, setStatusDigest] = useState(true);

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordState.newPassword !== passwordState.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    showToast('Account password updated securely.', 'success');
    setPasswordState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Notification and privacy preferences saved.', 'success');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs">
        <h1 className="text-xl font-bold text-[#123A63]">Account Settings</h1>
        <p className="text-xs text-[#5F6B7A] mt-0.5">
          Manage your credentials, password security, and DPDP communication preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Security & Password */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
          <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
            <Lock className="w-4 h-4 text-[#007D82]" />
            Change Password
          </h2>

          <form onSubmit={handlePasswordUpdate} className="space-y-3">
            <div>
              <label className="form-label">Current Password</label>
              <input
                type="password"
                required
                value={passwordState.currentPassword}
                onChange={e => setPasswordState({ ...passwordState, currentPassword: e.target.value })}
                className="form-input text-xs"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="form-label">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={passwordState.newPassword}
                onChange={e => setPasswordState({ ...passwordState, newPassword: e.target.value })}
                className="form-input text-xs"
                placeholder="Min. 8 characters"
              />
            </div>

            <div>
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={passwordState.confirmPassword}
                onChange={e => setPasswordState({ ...passwordState, confirmPassword: e.target.value })}
                className="form-input text-xs"
                placeholder="Re-type new password"
              />
            </div>

            <button
              type="submit"
              className="btn-primary w-full text-xs py-2 font-bold mt-2"
            >
              Update Password
            </button>
          </form>
        </div>

        {/* Preferences & Privacy */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
          <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
            <Bell className="w-4 h-4 text-[#007D82]" />
            Recruitment Comms & Privacy
          </h2>

          <form onSubmit={handleSavePreferences} className="space-y-4">
            <div className="space-y-3 text-xs">
              <label className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={e => setEmailAlerts(e.target.checked)}
                  className="mt-0.5 rounded text-[#007D82] focus:ring-[#007D82]"
                />
                <div>
                  <div className="font-semibold text-[#123A63]">Transactional Email Alerts</div>
                  <div className="text-[11px] text-[#5F6B7A]">Receive immediate notification when your application status is updated.</div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={statusDigest}
                  onChange={e => setStatusDigest(e.target.checked)}
                  className="mt-0.5 rounded text-[#007D82] focus:ring-[#007D82]"
                />
                <div>
                  <div className="font-semibold text-[#123A63]">Upcoming Vacancy Digest</div>
                  <div className="text-[11px] text-[#5F6B7A]">Receive bi-weekly notices about new openings matching your academic profile.</div>
                </div>
              </label>
            </div>

            <button
              type="submit"
              className="btn-secondary w-full text-xs py-2 font-bold flex items-center justify-center gap-2"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Notification Preferences</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
