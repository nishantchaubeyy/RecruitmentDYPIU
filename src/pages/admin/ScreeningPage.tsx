import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { Application, ApplicationStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Search,
  Filter,
  Users
} from 'lucide-react';

export const ScreeningPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [applications, setApplications] = useState<Application[]>([]);
  const currentStage = searchParams.get('status') || 'Under Review';

  useEffect(() => {
    setApplications(StorageService.getApplications());
  }, [currentStage]);

  const filteredApps = applications.filter(a => a.status === currentStage);

  const handleBulkAction = (newStatus: ApplicationStatus) => {
    let updated = 0;
    let skipped = 0;
    filteredApps.forEach(app => {
      try {
        StorageService.updateApplicationStatus(
          app.id,
          newStatus,
          `Batch transition to ${newStatus} by ${currentUser.name}`,
          currentUser,
          true
        );
        updated++;
      } catch {
        skipped++; // invalid transition for this dossier's current stage
      }
    });
    showToast(
      `Updated ${updated} dossier(s) to ${newStatus}${skipped ? ` — ${skipped} skipped (invalid transition)` : ''}`,
      skipped ? 'warning' : 'success'
    );
    setApplications(StorageService.getApplications());
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#123A63]">Candidate Screening & Shortlisting</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Stage-specific screening queues for academic and administrative scrutiny committees.
          </p>
        </div>

        {filteredApps.length > 0 && currentStage === 'Under Review' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkAction('Shortlisted')}
              className="btn-teal text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Bulk Shortlist All ({filteredApps.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* Stage Navigation Pills */}
      <div className="flex gap-2">
        {['Under Review', 'Shortlisted', 'Rejected'].map(st => (
          <button
            key={st}
            onClick={() => setSearchParams({ status: st })}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition shadow-xs ${
              currentStage === st
                ? 'bg-[#123A63] text-white'
                : 'bg-white border border-[#DCE3EA] text-[#5F6B7A] hover:bg-gray-50'
            }`}
          >
            {st} ({applications.filter(a => a.status === st).length})
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        {filteredApps.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Clock className="w-10 h-10 text-gray-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#123A63]">No dossiers currently in "{currentStage}" stage</h3>
            <p className="text-xs text-[#5F6B7A]">Select another stage above or view all applications.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F9FC] text-[#5F6B7A] uppercase text-[10px] font-bold border-b border-[#DCE3EA]">
                <tr>
                  <th className="px-6 py-3">Candidate</th>
                  <th className="px-4 py-3">Position</th>
                  <th className="px-4 py-3">Institute</th>
                  <th className="px-4 py-3">Scrutiny Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EA]">
                {filteredApps.map(app => (
                  <tr key={app.id} className="hover:bg-[#F0F5FA]/40 transition">
                    <td className="px-6 py-3.5">
                      <div className="font-bold text-[#123A63]">{app.applicantName}</div>
                      <div className="text-[10px] text-[#5F6B7A] font-mono">{app.referenceNumber}</div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#172033]">{app.jobTitle}</td>
                    <td className="px-4 py-3.5 text-[#5F6B7A]">{app.institute}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={app.status} size="sm" />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/admin/applications/${app.id}`}
                        className="btn-secondary text-[11px] py-1 px-3 inline-flex items-center gap-1 font-semibold"
                      >
                        <Eye className="w-3 h-3 text-[#007D82]" />
                        <span>Examine Dossier</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
