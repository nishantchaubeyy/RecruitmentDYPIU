import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/storageService';
import {
  Settings,
  ShieldCheck,
  Save,
  Server,
  Lock,
  Mail,
  HardDrive,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const { currentUser } = useAuth();
  const saved = StorageService.getSettings();
  const [retentionMonths, setRetentionMonths] = useState(saved.retentionMonths);
  const [maxUploadSizeMB, setMaxUploadSizeMB] = useState(saved.maxUploadSizeMB);
  const [autoCloseDeadlines, setAutoCloseDeadlines] = useState(saved.autoCloseDeadlines);
  const [emailDigestFrequency, setEmailDigestFrequency] = useState(saved.emailDigestFrequency);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.saveSettings(
      { retentionMonths, maxUploadSizeMB, autoCloseDeadlines, emailDigestFrequency },
      currentUser
    );
    showToast('Recruitment portal operational configuration saved.', 'success');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs">
        <h1 className="text-xl font-bold text-[#123A63]">Recruitment Portal System Settings</h1>
        <p className="text-xs text-[#5F6B7A] mt-0.5">
          Configure recruitment lifecycle parameters, document retention policies, and institutional email notifications.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Retention & DPDP Parameters */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
          <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
            <ShieldCheck className="w-4 h-4 text-[#007D82]" />
            Data Protection & Retention Policy (DPDP Act 2023)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="form-label">Rejected Dossiers Retention Period (Months) *</label>
              <input
                type="number"
                min={1}
                max={36}
                value={retentionMonths}
                onChange={e => setRetentionMonths(parseInt(e.target.value) || 12)}
                className="form-input text-xs"
              />
              <span className="text-[10px] text-[#5F6B7A] mt-1 block">
                After this timeframe, candidate personal documents and transcripts are automatically purged.
              </span>
            </div>

            <div>
              <label className="form-label">Maximum Upload Size per File (MB) *</label>
              <input
                type="number"
                min={1}
                max={25}
                value={maxUploadSizeMB}
                onChange={e => setMaxUploadSizeMB(parseInt(e.target.value) || 5)}
                className="form-input text-xs"
              />
              <span className="text-[10px] text-[#5F6B7A] mt-1 block">
                Default limit: 5 MB per certificate / publication reprint.
              </span>
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2.5 text-xs text-[#172033] font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={autoCloseDeadlines}
                onChange={e => setAutoCloseDeadlines(e.target.checked)}
                className="rounded text-[#007D82]"
              />
              <span>
                Automatically disable public application submissions at 23:59:59 IST on posting deadline date.
              </span>
            </label>
          </div>
        </div>

        {/* Server & Notifications Configuration */}
        <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-card space-y-4">
          <h2 className="text-sm font-bold text-[#123A63] uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3">
            <Mail className="w-4 h-4 text-[#007D82]" />
            HR Notifications & College Server Deployment
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="form-label">HR Candidate Volume Digest Frequency</label>
              <select
                value={emailDigestFrequency}
                onChange={e => setEmailDigestFrequency(e.target.value)}
                className="form-input text-xs"
              >
                <option value="Daily at 08:00 AM">Daily Morning Digest (08:00 AM IST)</option>
                <option value="Twice Daily">Twice Daily (08:00 AM & 06:00 PM)</option>
                <option value="Instant Notification">Instant (Every candidate submission)</option>
              </select>
            </div>

            <div>
              <label className="form-label">College Server File Storage Volume</label>
              <input
                type="text"
                disabled
                value="/var/dypiu_portal/storage/secure_uploads"
                className="form-input text-xs bg-gray-100 text-gray-500 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Save CTA */}
        <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-[#DCE3EA] shadow-2xs">
          <div className="text-xs text-[#5F6B7A] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#279B63]" />
            <span>Settings apply university-wide</span>
          </div>
          <button
            type="submit"
            className="btn-primary text-xs py-2.5 px-6 font-bold flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save System Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};
