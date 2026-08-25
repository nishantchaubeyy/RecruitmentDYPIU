import React, { useState, useEffect } from 'react';
import { StorageService } from '../../services/storageService';
import { AuditLog } from '../../types';
import { useToast } from '../../context/ToastContext';
import { AuditBanner } from '../../components/common/AuditBanner';
import {
  History,
  ShieldCheck,
  Search,
  Download,
  Filter,
  Lock,
  FileSpreadsheet
} from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const { showToast } = useToast();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('All');

  useEffect(() => {
    setLogs(StorageService.getAuditLogs());
  }, []);

  const handleExport = () => {
    const headers = ['Timestamp,User,Role,Action,Resource,ResourceID,IPAddress,Details'];
    const rows = filteredLogs.map(l =>
      `"${l.timestamp}","${l.userName}","${l.userRole}","${l.action}","${l.resource}","${l.resourceId}","${l.ipAddress}","${l.details.replace(/"/g, '""')}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `DYPIU_DPDP_Audit_Logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Exported DPDP compliance audit log to CSV', 'success');
  };

  const filteredLogs = logs.filter(l => {
    const matchAction = actionFilter === 'All' || l.action === actionFilter;
    const matchQuery =
      l.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.resourceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.action.toLowerCase().includes(searchQuery.toLowerCase());
    return matchAction && matchQuery;
  });

  const distinctActions = ['All', 'USER_LOGIN', 'VACANCY_CREATED', 'VACANCY_UPDATED', 'APPLICATION_SUBMITTED', 'APPLICATION_STATUS_UPDATE', 'DOCUMENT_VIEW', 'HR_COMMENT_ADDED', 'INTERVIEW_SCHEDULED', 'INTERVIEW_EVALUATED'];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#007D82]">
            DPDP Act 2023 Compliance & Security
          </div>
          <h1 className="text-xl font-bold text-[#123A63]">System Audit Logs & Access Trail</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Immutable log of all user logins, status modifications, and candidate document access events.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="btn-secondary text-xs py-2 px-3.5 flex items-center gap-1.5 font-semibold self-start sm:self-auto"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-[#279B63]" />
          <span>Export Audit CSV</span>
        </button>
      </div>

      <AuditBanner actionText="All administrative activities, dossier reviews, and document downloads are permanently retained for regulatory inspection." />

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <label className="font-bold text-[#5F6B7A] uppercase">Event Action:</label>
          <select
            value={actionFilter}
            onChange={e => setActionFilter(e.target.value)}
            className="bg-gray-50 border border-[#DCE3EA] rounded px-2.5 py-1 text-xs text-[#172033]"
          >
            {distinctActions.map(act => (
              <option key={act} value={act}>{act}</option>
            ))}
          </select>
        </div>

        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search audit trail..."
            className="w-full pl-8 pr-3 py-1 bg-gray-50 border border-[#DCE3EA] rounded text-xs text-[#172033] focus:ring-1 focus:ring-[#007D82]"
          />
        </div>
      </div>

      {/* Audit Table */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#F7F9FC] text-[#5F6B7A] uppercase text-[10px] font-bold border-b border-[#DCE3EA] font-sans">
              <tr>
                <th className="px-6 py-3">Timestamp</th>
                <th className="px-4 py-3">User & Role</th>
                <th className="px-4 py-3">Action Type</th>
                <th className="px-4 py-3">Resource & ID</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-6 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE3EA]">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-[#F0F5FA]/40 transition text-[11px]">
                  <td className="px-6 py-3 text-[#5F6B7A] whitespace-nowrap">{log.timestamp}</td>
                  <td className="px-4 py-3 font-sans">
                    <span className="font-bold text-[#123A63]">{log.userName}</span>
                    <span className="text-[10px] text-[#5F6B7A] block">({log.userRole})</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-50 text-[#123A63] px-2 py-0.5 rounded text-[10px] font-bold border border-blue-200">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#007D82] font-semibold">
                    {log.resource}: {log.resourceId}
                  </td>
                  <td className="px-4 py-3 text-[#5F6B7A]">{log.ipAddress}</td>
                  <td className="px-6 py-3 text-[#172033] font-sans max-w-xs truncate" title={log.details}>
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
