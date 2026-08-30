import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { StorageService } from '../../services/storageService';
import { Application, ApplicationStatus, JobCategory } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { INSTITUTES_AND_DEPARTMENTS } from '../../data/mockData';
import {
  FileCheck2,
  Search,
  Filter,
  Download,
  Eye,
  Building,
  Calendar,
  User,
  GraduationCap,
  Briefcase,
  XCircle,
  FileSpreadsheet
} from 'lucide-react';

export const ApplicationsListPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') || 'All');
  const [categoryFilter, setCategoryFilter] = useState<string>(searchParams.get('category') || 'All');
  const [instituteFilter, setInstituteFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setApplications(StorageService.getApplications());
  }, []);

  const handleExportCSV = () => {
    const headers = ['ReferenceNumber,CandidateName,Email,Phone,Position,Category,Institute,Status,AppliedDate'];
    const rows = filteredApps.map(a =>
      `"${a.referenceNumber}","${a.applicantName}","${a.applicantEmail}","${a.applicantPhone}","${a.jobTitle}","${a.jobCategory}","${a.institute}","${a.status}","${a.appliedAt}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `DYPIU_Recruitment_Applications_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Exported filtered candidate list to CSV', 'success');
  };

  const filteredApps = applications.filter(app => {
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || app.jobCategory === categoryFilter;
    const matchesInstitute = instituteFilter === 'All' || app.institute === instituteFilter;
    const matchesSearch =
      app.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicantEmail.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesCategory && matchesInstitute && matchesSearch;
  });

  const statuses = ['All', 'Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-[#DCE3EA] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#123A63]">Candidate Dossiers & Applications</h1>
          <p className="text-xs text-[#5F6B7A] mt-0.5">
            Review applicant qualifications, verify uploaded certificates, and assign scrutiny committee members.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="btn-secondary text-xs py-2 px-3.5 flex items-center gap-1.5 self-start sm:self-auto font-semibold"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-[#279B63]" />
          <span>Export to CSV</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#DCE3EA] shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1">
            {statuses.map(st => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                  statusFilter === st
                    ? 'bg-[#123A63] text-white'
                    : 'bg-gray-100 text-[#5F6B7A] hover:bg-gray-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Additional Filter Selects */}
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1 bg-gray-50 border border-[#DCE3EA] rounded text-xs font-semibold text-[#172033]"
            >
              <option value="All">All Categories</option>
              <option value="Teaching">Teaching</option>
              <option value="Non-Teaching">Non-Teaching</option>
            </select>

            <select
              value={instituteFilter}
              onChange={e => setInstituteFilter(e.target.value)}
              className="px-2.5 py-1 bg-gray-50 border border-[#DCE3EA] rounded text-xs font-semibold text-[#172033] max-w-[180px]"
            >
              <option value="All">All Institutes</option>
              {Object.keys(INSTITUTES_AND_DEPARTMENTS).map(inst => (
                <option key={inst} value={inst}>{inst}</option>
              ))}
            </select>

            <div className="relative w-48 sm:w-56">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search candidate name or ref..."
                className="w-full pl-8 pr-3 py-1 bg-gray-50 border border-[#DCE3EA] rounded text-xs text-[#172033] focus:outline-none focus:ring-1 focus:ring-[#007D82]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-xl border border-[#DCE3EA] shadow-card overflow-hidden">
        {filteredApps.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileCheck2 className="w-10 h-10 text-gray-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#123A63]">No candidate dossiers match filters</h3>
            <p className="text-xs text-[#5F6B7A]">Try resetting your search query or status filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F9FC] text-[#5F6B7A] uppercase text-[10px] font-bold border-b border-[#DCE3EA]">
                <tr>
                  <th className="px-6 py-3">Candidate & Ref</th>
                  <th className="px-4 py-3">Applied Position</th>
                  <th className="px-4 py-3">School / Institute</th>
                  <th className="px-4 py-3">Top Qualification</th>
                  <th className="px-4 py-3">Applied Date</th>
                  <th className="px-4 py-3">Current Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3EA]">
                {filteredApps.map(app => {
                  const topDegree = app.education[0]?.degree || 'Graduate Degree';
                  return (
                    <tr key={app.id} className="hover:bg-[#F0F5FA]/40 transition">
                      <td className="px-6 py-3.5">
                        <div className="font-bold text-[#123A63]">{app.applicantName}</div>
                        <div className="text-[10px] text-[#5F6B7A] font-mono">{app.referenceNumber}</div>
                        <div className="text-[10px] text-gray-400">{app.applicantEmail}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-[#172033] line-clamp-1">{app.jobTitle}</div>
                        <div className="text-[10px] text-[#007D82] font-semibold">{app.jobCategory}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-[#172033] truncate max-w-[160px]">{app.institute}</div>
                        <div className="text-[10px] text-[#5F6B7A]">{app.department}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-[#172033] line-clamp-1">{topDegree}</span>
                      </td>
                      <td className="px-4 py-3.5 text-[#5F6B7A]">
                        {app.appliedAt}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={app.status} size="sm" />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          to={`/admin/applications/${app.id}`}
                          className="btn-primary text-[11px] py-1 px-3 inline-flex items-center gap-1 font-semibold"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Review Dossier</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
